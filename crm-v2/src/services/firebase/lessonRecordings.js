import { arrayUnion, collection, deleteField, doc, getDoc, getDocs, onSnapshot, query, serverTimestamp, setDoc, updateDoc, where, writeBatch } from 'firebase/firestore';
import { getBytes, getDownloadURL, getMetadata, ref, uploadBytes, uploadBytesResumable } from 'firebase/storage';
import './storageClient.js';
import { requireFirebaseClient } from './client.js';
import { localDate } from '../../utils/localDate.js';
import { confirmKey, confirmationEntry, dismissalEntry, errorKey, feedbackEntry } from '../../features/lesson-recording/errorReview.js';

// Lesson recordings from the Live Classroom room.
// The teacher's browser records two audio tracks (teacher microphone, student's incoming audio) in 5-minute
// segments and uploads them to Storage `lessonRecordings/{recordingId}/`. A worker on the school Mac transcribes
// them for free (whisper.cpp) and writes the dialogue back; the lesson audio is deleted after 60 days, short name-free
// learner clips are kept up to 5 years (tools/lesson-transcriber/retention.js), the text stays.
// Recording is on by the service contract (owner 2026-12-20): only `recordingConsent === false` on the card („Ei
// salvesta”, set by staff) stops it (consentModel.js). NOTE: firestore.rules still requires `recordingConsent == true`
// to create a recording — a card with no value is refused there until the rules follow.

export const RECORDING_STATUS = Object.freeze({
  recording: 'recording', uploaded: 'uploaded', transcribing: 'transcribing', done: 'done', failed: 'failed',
});
export const SEGMENT_MS = 5 * 60 * 1000;
const MAX_SEGMENT_BYTES = 19 * 1024 * 1024;

export function recordingLanguage(subject = '') {
  return /inglise|english/i.test(subject) ? 'en' : 'et';
}

// „Õpilane räägib · otse”: a short live file of the learner's track (tools/lesson-transcriber/liveTranscript.js reads it)
export const liveChunkName = (seq, startMs, ext = 'webm') => `live-${String(Math.max(0, seq)).padStart(6, '0')}-${Math.max(0, Math.round(startMs))}.${ext}`;

export const LIVE_LINES_FILE = 'live-lines.json';

// „Õpilase oma heli” (2026-12-22): one 1-minute file of the learner's own microphone, recorded in the learner's browser
// (features/lesson-recording/studentLocalAudio.js); `startMs` = ms from the recording's start on the learner's clock.
// storage.rules lets only the recording's own learner create it (never overwrite); tools/lesson-transcriber/studentLocal.js reads it.
export const studentLocalName = (startMs, ext = 'webm') => `studentLocal_${String(Math.max(0, Math.round(Number(startMs) || 0))).padStart(8, '0')}.${ext}`;
export const STUDENT_LOCAL_MAX_BYTES = 5 * 1024 * 1024;

// a classroom recording's id: never the pattern of a Live one (`<invitationId>_<ms>`), checked by the rules
export const classroomRecordingId = (studentId, now = Date.now()) => `class_${studentId}_${now}`;

export function normalizeRecording(id, data = {}) {
  return {
    id,
    ...data,
    segments: Array.isArray(data.segments) ? data.segments : [],
    transcript: Array.isArray(data.transcript) ? data.transcript : [],
    status: data.status || RECORDING_STATUS.recording,
  };
}

export const lessonRecordingsService = {
  async start({ invitation, user, subject = '' }) {
    if (!invitation?.id || !invitation.studentId) throw new Error('Tund puudub.');
    const { db } = requireFirebaseClient();
    const startedAt = new Date().toISOString();
    const id = `${invitation.id}_${Date.now()}`;
    const record = {
      invitationId: invitation.id,
      teacherUid: user.uid,
      teacherName: user.displayName || invitation.teacherName || '',
      studentId: invitation.studentId,
      studentUid: invitation.studentUid || '',
      studentName: invitation.studentName || '',
      title: invitation.title || '',
      language: recordingLanguage(subject),
      status: RECORDING_STATUS.recording,
      segments: [],
      startedAt,
      updatedAt: startedAt,
      // the lesson's day (2026-12-13): the mark dialog finds the recording of a calendar lesson by it (findForLesson);
      // the rules already allow the key on any recording
      occurrenceDate: localDate(new Date(startedAt)),
    };
    await setDoc(doc(db, 'lessonRecordings', id), record);
    return { id, ...record };
  },

  // „Salvesta tund klassis” (owner 2026-12-11): a lesson in the classroom, recorded by the teacher's own device — one
  // track `room` (the Mac's transcriber separates the voices later). Tied to the calendar lesson like a Live invitation
  // (`scheduleId` + `occurrenceDate`). `studentUid` stays empty: the student and the parent never read it (rules).
  // „Salvesta Meet-tund” (owner 2026-12-15): `mode: 'meet'` — the same document with two tracks, `teacher` (own
  // microphone) and `student` (the Meet tab's sound), transcribed by the Mac like a Live lesson.
  async startClassroom({ student, lesson = {}, user, subject = '', mode = 'classroom' }) {
    if (!student?.id) throw new Error('Õpilane puudub.');
    const { db } = requireFirebaseClient();
    const startedAt = new Date().toISOString();
    const id = classroomRecordingId(student.id);
    const occurrenceDate = /^\d{4}-\d{2}-\d{2}$/.test(lesson.occurrenceDate || '') ? lesson.occurrenceDate : '';
    const record = {
      mode: mode === 'meet' ? 'meet' : 'classroom',
      tracks: mode === 'meet' ? ['teacher', 'student'] : ['room'],
      teacherUid: user.uid,
      teacherName: user.displayName || '',
      studentId: student.id,
      studentUid: '',
      studentName: student.name || '',
      title: String(lesson.title || subject || 'Tund klassis').slice(0, 200),
      language: recordingLanguage(subject || student.subject || ''),
      status: RECORDING_STATUS.recording,
      segments: [],
      startedAt,
      updatedAt: startedAt,
      ...(lesson.scheduleId && occurrenceDate ? { scheduleId: String(lesson.scheduleId).slice(0, 200), occurrenceDate } : {}),
    };
    await setDoc(doc(db, 'lessonRecordings', id), record);
    return { id, ...record };
  },

  async uploadSegment({ recordingId, track, seq, blob, startMs, durationMs }) {
    if (!blob?.size) return null;
    if (blob.size > MAX_SEGMENT_BYTES) throw new Error('Salvestuse osa on liiga suur.');
    const { db, storage } = requireFirebaseClient();
    const type = String(blob.type || 'audio/webm').split(';')[0];
    const ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
    const path = `lessonRecordings/${recordingId}/${track}_${String(seq).padStart(3, '0')}.${ext}`;
    const storageRef = ref(storage, path);
    await new Promise((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, blob, { contentType: type });
      task.on('state_changed', null, reject, resolve);
    });
    const segment = { track, seq, path, startMs: Math.round(startMs), durationMs: Math.round(durationMs) };
    await updateDoc(doc(db, 'lessonRecordings', recordingId), { segments: arrayUnion(segment), updatedAt: new Date().toISOString() });
    return segment;
  },

  // „Õpilane räägib · otse” (2026-12-20): one short file of the learner's track for the school Mac's live text
  // (liveChunker.js). Storage only, in the recording's own folder (same rule as the 5-minute files); no Firestore write.
  async uploadLiveChunk({ recordingId, seq, blob, startMs, ext = 'webm' }) {
    if (!recordingId || !blob?.size || blob.size > MAX_SEGMENT_BYTES) return null;
    const { storage } = requireFirebaseClient();
    const type = String(blob.type || 'audio/webm').split(';')[0];
    const path = `lessonRecordings/${recordingId}/${liveChunkName(seq, startMs, ext)}`;
    await new Promise((resolve, reject) => {
      const task = uploadBytesResumable(ref(storage, path), blob, { contentType: type });
      task.on('state_changed', null, reject, resolve);
    });
    return path;
  },
  // the learner's own 1-minute file (learner side, studentLocalAudio.js): one plain request — a small file, no growing
  // resumable chunks — with its length as custom metadata for the Mac
  async uploadStudentLocal({ recordingId, blob, startMs, durationMs }) {
    if (!recordingId || !blob?.size || blob.size > STUDENT_LOCAL_MAX_BYTES) return null;
    const { storage } = requireFirebaseClient();
    const type = String(blob.type || 'audio/webm').split(';')[0];
    const ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
    const path = `lessonRecordings/${recordingId}/${studentLocalName(startMs, ext)}`;
    await uploadBytes(ref(storage, path), blob, { contentType: type, customMetadata: { durationMs: String(Math.max(0, Math.round(Number(durationMs) || 0))) } });
    return path;
  },
  // the live lines the Mac writes into `lessonRecordings/{recordingId}/live-lines.json` (Storage: the recording's teacher
  // and admins read it; no Firestore rule, and the learner — who reads the recording doc while it records — never gets
  // it). Polled: the file's metadata every `everyMs`, the file itself only when it changed. Returns stop().
  subscribeLiveLines(recordingId, onData, onError, { everyMs = 1500 } = {}) {
    const { storage } = requireFirebaseClient();
    const fileRef = ref(storage, `lessonRecordings/${recordingId}/${LIVE_LINES_FILE}`);
    let stopped = false; let seen = ''; let timer = 0; let misses = 0;
    const poll = async () => {
      if (stopped) return;
      try {
        const meta = await getMetadata(fileRef);
        misses = 0;
        const version = `${meta.generation || ''}:${meta.updated || ''}`;
        if (version !== seen) {
          const data = JSON.parse(new globalThis.TextDecoder().decode(await getBytes(fileRef)));
          seen = version;
          // Abiline v2 (2026-12-21): the second argument is the whole file (hints, summary); old files have only lines
          if (!stopped) onData(Array.isArray(data?.lines) ? data.lines : [], data && typeof data === 'object' ? data : {});
        }
      } catch (error) {
        // not there yet (the learner has not spoken): wait longer; anything else is told once and polling goes on
        if (error?.code === 'storage/object-not-found') misses += 1;
        else if (!seen) onError?.(error);
      }
      if (!stopped) timer = globalThis.setTimeout(poll, misses > 20 ? everyMs * 3 : everyMs);
    };
    poll();
    return () => { stopped = true; globalThis.clearTimeout(timer); };
  },

  // „Tekst kohe”: the teacher asks for the text of what was just said (the recorder closes its files first); the
  // transcriber on the school Mac takes this recording before anything else
  async requestText(recordingId) {
    const { db } = requireFirebaseClient();
    const at = new Date().toISOString();
    await updateDoc(doc(db, 'lessonRecordings', recordingId), { textRequestedAt: at });
    return at;
  },
  // the recording as it is now (its transcript grows during the lesson)
  subscribeRecording(recordingId, onData, onError) {
    const { db } = requireFirebaseClient();
    return onSnapshot(doc(db, 'lessonRecordings', recordingId), (snapshot) => onData(snapshot.exists() ? normalizeRecording(snapshot.id, snapshot.data()) : null), (error) => onError?.(error));
  },

  async finish(recordingId) {
    const { db } = requireFirebaseClient();
    const endedAt = new Date().toISOString();
    await updateDoc(doc(db, 'lessonRecordings', recordingId), { status: RECORDING_STATUS.uploaded, endedAt, updatedAt: endedAt });
    return endedAt;
  },

  // student side: is this room being recorded right now?
  subscribeForStudent({ uid, invitationId }, onData, onError) {
    const { db } = requireFirebaseClient();
    // rules let the student read only a recording that is running (status 'recording'); the query must say so
    const q = query(collection(db, 'lessonRecordings'), where('studentUid', '==', uid), where('invitationId', '==', invitationId), where('status', '==', RECORDING_STATUS.recording));
    return onSnapshot(q, (snapshot) => onData(snapshot.docs.map((d) => normalizeRecording(d.id, d.data()))), (error) => onError?.(error));
  },

  // staff: recordings of one student (a teacher sees the ones they recorded; an admin sees all)
  async listForStudent({ studentId, user, isAdmin = false }) {
    const { db } = requireFirebaseClient();
    const filters = [where('studentId', '==', studentId)];
    if (!isAdmin) filters.push(where('teacherUid', '==', user.uid));
    const snapshot = await getDocs(query(collection(db, 'lessonRecordings'), ...filters));
    return snapshot.docs.map((d) => normalizeRecording(d.id, d.data()))
      .sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt)));
  },

  // staff: the recordings of one calendar lesson — the learner's recordings of that day (`occurrenceDate`: classroom
  // recordings since 2026-12-11, Live ones since 2026-12-13; older Live recordings have no day and are not found).
  // Equality filters only: no index, and only that day's documents are read (a recording carries its whole text).
  async findForLesson({ studentId, date, user, isAdmin = false }) {
    if (!studentId || !/^\d{4}-\d{2}-\d{2}$/.test(date || '')) return [];
    const { db } = requireFirebaseClient();
    const filters = [where('studentId', '==', studentId), where('occurrenceDate', '==', date)];
    if (!isAdmin) filters.push(where('teacherUid', '==', user.uid));
    const snapshot = await getDocs(query(collection(db, 'lessonRecordings'), ...filters));
    return snapshot.docs.map((d) => normalizeRecording(d.id, d.data()))
      .sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
  },

  // staff: consent for recording lives on the student card (students cannot change it)
  async setConsent({ studentId, value, user }) {
    const { db } = requireFirebaseClient();
    const now = new Date().toISOString();
    await updateDoc(doc(db, 'students', studentId), {
      recordingConsent: Boolean(value),
      recordingConsentAt: now,
      recordingConsentBy: user?.displayName || user?.email || user?.uid || '',
    });
    return { recordingConsent: Boolean(value), recordingConsentAt: now };
  },

  // student or linked parent: their own answer to the one-time consent question (rules require their own uid)
  async answerConsent({ studentId, value, user }) {
    const { db } = requireFirebaseClient();
    const now = new Date().toISOString();
    await updateDoc(doc(db, 'students', studentId), {
      recordingConsent: Boolean(value),
      recordingConsentAt: now,
      recordingConsentBy: String(user?.displayName || user?.email || '').slice(0, 200),
      recordingConsentByUid: user.uid,
    });
    return { recordingConsent: Boolean(value), recordingConsentAt: now };
  },

  // admin („Tundide tekst” on the home page): the lessons still waiting for text or failed, and those transcribed in
  // the last two days (their analysis may still be coming). Two live queries; each list replaces its half.
  subscribeQueue(onData, onError, { now = Date.now() } = {}) {
    const { db } = requireFirebaseClient();
    const since = new Date(now - 2 * 24 * 60 * 60 * 1000).toISOString();
    const halves = { open: [], recent: [] };
    const emit = () => {
      const seen = new Map();
      [...halves.open, ...halves.recent].forEach((r) => seen.set(r.id, r));
      onData([...seen.values()]);
    };
    const pick = (key) => (snapshot) => { halves[key] = snapshot.docs.map((d) => normalizeRecording(d.id, d.data())); emit(); };
    const stopOpen = onSnapshot(query(collection(db, 'lessonRecordings'), where('status', 'in', ['recording', 'uploaded', 'transcribing', 'failed'])), pick('open'), (error) => onError?.(error));
    const stopRecent = onSnapshot(query(collection(db, 'lessonRecordings'), where('transcribedAt', '>=', since)), pick('recent'), (error) => onError?.(error));
    return () => { stopOpen(); stopRecent(); };
  },

  // staff: heartbeat of the transcriber on the school Mac (written by the worker with the Admin SDK)
  subscribeTranscribers(onData, onError) {
    const { db } = requireFirebaseClient();
    return onSnapshot(collection(db, 'transcriberStatus'), (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))), (error) => onError?.(error));
  },

  // „Pole viga”: the teacher (of the recording) or an admin marks a flagged error as not an error; the mark goes on
  // the lesson's first recording and a copy to `analyzerFeedback` for the school Mac, in one batch
  async dismissError({ recording, error, reason = '', user }) {
    if (!recording?.id || !error) throw new Error('Viga puudub.');
    const { db } = requireFirebaseClient();
    const key = errorKey(error);
    const entry = dismissalEntry({ error, reason, user });
    const batch = writeBatch(db);
    batch.update(doc(db, 'lessonRecordings', recording.id), { [`errorReview.${key}`]: entry });
    batch.set(doc(db, 'analyzerFeedback', `${recording.id}_${key}`), feedbackEntry({ entry, recording }));
    await batch.commit();
    // „Pole viga” also turns the sentence off in the learner's Harjuta (owner 2026-12-09); the lesson may have no such
    // sentence or no pet stats at all — the mark itself is saved either way
    try {
      const stats = await getDoc(doc(db, 'petLessonStats', recording.id));
      const listed = stats.exists() && (stats.data().practice || []).some((item) => item?.key === key);
      if (listed && !stats.data().hidden?.[key]) await updateDoc(stats.ref, { [`hidden.${key}`]: { byUid: user?.uid || '', at: serverTimestamp() } });
    } catch { /* not the lesson's teacher (rules) or offline: the switch in „Harjutusse lähevad” stays */ }
    return { key, entry };
  },

  // „Harjutusse lähevad” (owner 2026-12-09): the learner's own sentences of one lesson in Harjuta (petLessonStats/{first
  // part id}, written by the school Mac); null when the lesson has none
  async lessonPractice(recordingId) {
    if (!recordingId) return null;
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, 'petLessonStats', recordingId));
    return snapshot.exists() ? { id: snapshot.id, ...snapshot.data() } : null;
  },
  // the lesson's teacher or an admin turns sentences off (`hidden.<key>` = { byUid, at: serverTimestamp() }) or back
  // on (the key is deleted); the rules allow only this field, ≤ 10 keys
  async setPracticeHidden({ id, keys = [], hidden = true, user }) {
    const clean = [...new Set(keys)].filter((key) => /^[a-z0-9]{1,40}$/.test(key));
    if (!id || !clean.length || !user?.uid) throw new Error('Lauset ei leitud.');
    const { db } = requireFirebaseClient();
    const value = () => (hidden ? { byUid: user.uid, at: serverTimestamp() } : deleteField());
    await updateDoc(doc(db, 'petLessonStats', id), Object.fromEntries(clean.map((key) => [`hidden.${key}`, value()])));
    return clean;
  },

  // undo: the mark stays with who and when undid it; the copy for the Mac is removed
  // „Viga” (owner 2026-12-11): an unsure error („kontrolli salvestisest”) confirmed after listening — only the
  // `errorReview` map, as „Pole viga” (firestore.rules allow it), under `c<key>` (errorReview.js confirmKey)
  async confirmError({ recording, error, user }) {
    if (!recording?.id || !error) throw new Error('Viga puudub.');
    const { db } = requireFirebaseClient();
    const key = confirmKey(errorKey(error));
    const entry = confirmationEntry({ user });
    await updateDoc(doc(db, 'lessonRecordings', recording.id), { [`errorReview.${key}`]: entry });
    return { key, entry };
  },

  async restoreError({ recording, key, user }) {
    if (!recording?.id || !key) throw new Error('Viga puudub.');
    const { db } = requireFirebaseClient();
    const undoneAt = new Date().toISOString();
    const batch = writeBatch(db);
    batch.update(doc(db, 'lessonRecordings', recording.id), {
      [`errorReview.${key}.undoneAt`]: undoneAt,
      [`errorReview.${key}.undoneByUid`]: user?.uid || '',
      [`errorReview.${key}.undoneByName`]: String(user?.displayName || user?.email || '').slice(0, 160),
    });
    batch.delete(doc(db, 'analyzerFeedback', `${recording.id}_${key}`));
    await batch.commit();
    return { key, undoneAt };
  },

  async audioUrl(path) {
    const { storage } = requireFirebaseClient();
    return getDownloadURL(ref(storage, path));
  },
};
