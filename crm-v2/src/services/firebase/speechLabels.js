import { collection, doc, getDocs, limit, orderBy, query, setDoc, where } from 'firebase/firestore';
import { getBytes, getDownloadURL, ref } from 'firebase/storage';
import './storageClient.js';
import { requireFirebaseClient } from './client.js';
import { labelDoc, labelId } from '../../features/speech-labels/speechLabels.js';
import { LIVE_LINES_FILE, normalizeRecording } from './lessonRecordings.js';

// „Kõnevigade märgistus” (docs/LESSON_RECORDING.md): speechLabels/{recordingId}_{errorKey}. Written by the recording's
// teacher or an admin with their own uid (firestore.rules); read by admins and the recording's teacher; no delete —
// labelling again overwrites. Students and parents never.
export const speechLabelsService = {
  async save({ item, label, fixText = '', user }) {
    const entry = labelDoc({ item, label, fixText, user });
    if (!entry) throw new Error('Märgist ei saa salvestada.');
    if (!entry.byUid) throw new Error('Sisselogimine puudub.');
    const { db } = requireFirebaseClient();
    await setDoc(doc(db, 'speechLabels', labelId(entry.recordingId, entry.errorKey)), entry);
    return entry;
  },

  // a teacher's own lessons' labels (the rules need `teacherUid == uid` in the query), an admin's all
  async list({ user, isAdmin = false }) {
    if (!user?.uid) return [];
    const { db } = requireFirebaseClient();
    const filters = isAdmin ? [] : [where('teacherUid', '==', user.uid)];
    const snapshot = await getDocs(query(collection(db, 'speechLabels'), ...filters));
    return snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
  },

  // the newest recordings that can have flagged errors: an admin the school's newest `max`, a teacher the own newest
  // (one equality filter: no composite index — the repo's firestore.indexes.json does not manage indexes — sorted and
  // cut here, as listForStudent)
  async recentRecordings({ user, isAdmin = false, max = 40 }) {
    if (!user?.uid) return [];
    const { db } = requireFirebaseClient();
    const col = collection(db, 'lessonRecordings');
    const snapshot = await getDocs(isAdmin
      ? query(col, orderBy('startedAt', 'desc'), limit(max))
      : query(col, where('teacherUid', '==', user.uid)));
    return snapshot.docs.map((d) => normalizeRecording(d.id, d.data()))
      .sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt))).slice(0, max);
  },

  // one read of a recording's live lines (Storage, the recording's teacher and admins); [] when there are none
  async liveLines(recordingId) {
    const { storage } = requireFirebaseClient();
    try {
      const data = JSON.parse(new globalThis.TextDecoder().decode(await getBytes(ref(storage, `lessonRecordings/${recordingId}/${LIVE_LINES_FILE}`))));
      return Array.isArray(data?.lines) ? data.lines : [];
    } catch { return []; }
  },

  async audioUrl(path) {
    const { storage } = requireFirebaseClient();
    return getDownloadURL(ref(storage, path));
  },
};
