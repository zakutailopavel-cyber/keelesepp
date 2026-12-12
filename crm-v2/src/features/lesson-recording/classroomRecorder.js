/* global MediaRecorder, setTimeout */
// „Salvesta tund klassis” (owner 2026-12-11): a lesson in the classroom is recorded with ONE button on the teacher's
// device. The student does nothing. One audio track `room` from this device's microphone, in the same standalone
// 5-minute files as the Live room (TrackRecorder, AUDIO_BITS), uploaded to `lessonRecordings/{id}/room_NNN.webm`;
// the document has `mode: 'classroom'`, `tracks: ['room']` (lessonRecordingsService.startClassroom). The school Mac
// transcribes it; separating the voices is its own task.
//
// The recording lives outside React: closing the lesson card or going to another page of the CRM does not stop it
// (the shell shows a pill with „Lõpeta”). Closing or reloading the tab asks first. The screen is kept on with the
// Wake Lock API where the browser has it (a locked phone may stop the microphone); otherwise the card says
// „hoia ekraan sees”.
import { lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import { classroomRecordingState, IDLE } from './classroomRecordingState.js';
import { TrackRecorder } from './trackRecorder.js';

// room sound for a transcript: the browser's echo cancelling is for calls and cuts a speaker further away; noise
// suppression and gain help a quiet voice across the table
export const ROOM_AUDIO = Object.freeze({ echoCancellation: false, noiseSuppression: true, autoGainControl: true });

export function createClassroomRecorder({
  service = lessonRecordingsService,
  store = classroomRecordingState,
  env = () => ({
    media: typeof navigator !== 'undefined' ? navigator.mediaDevices : null,
    wakeLock: typeof navigator !== 'undefined' ? navigator.wakeLock : null,
    doc: typeof document !== 'undefined' ? document : null,
    win: typeof window !== 'undefined' ? window : null,
  }),
  settleMs = 300,
} = {}) {
  let ctx = null;
  const set = (patch) => store.set(patch);

  async function keepAwake() {
    const c = ctx;
    const { wakeLock } = env();
    if (!c) return;
    if (!wakeLock?.request) { set({ awake: false }); return; }
    try {
      const lock = await wakeLock.request('screen');
      if (ctx !== c) { lock.release?.().catch?.(() => {}); return; }
      c.lock = lock;
      set({ awake: true });
      // the browser drops the lock when the tab is hidden; it is asked again when the tab is visible
      lock.addEventListener?.('release', () => { if (ctx === c) set({ awake: false }); });
    } catch { set({ awake: false }); }
  }
  const onVisible = () => {
    const { doc } = env();
    if (ctx && doc?.visibilityState === 'visible') keepAwake();
  };
  const onLeave = (event) => {
    if (!ctx) return;
    event.preventDefault();
    event.returnValue = '';
  };

  const upload = (seg) => {
    const c = ctx;
    if (!c) return;
    set({ pending: store.get().pending + 1 });
    const job = service.uploadSegment({ recordingId: c.id, ...seg })
      .catch((err) => set({ error: err?.message || 'Salvestuse üleslaadimine ebaõnnestus.' }))
      .finally(() => set({ pending: Math.max(0, store.get().pending - 1) }));
    c.uploads.push(job);
  };

  return {
    async start({ student, lesson = {}, user, subject = '' }) {
      if (store.get().status !== 'idle') return false;
      const { media, doc, win } = env();
      if (typeof MediaRecorder === 'undefined' || !media?.getUserMedia) {
        set({ error: 'See brauser ei oska salvestada. Proovi Chrome’i või Safari uuemat versiooni.' });
        return false;
      }
      set({ ...IDLE, status: 'starting', studentId: student?.id || '', studentName: student?.name || '', occurrenceId: lesson.occurrenceId || '' });
      let stream;
      try {
        stream = await media.getUserMedia({ audio: { ...ROOM_AUDIO } });
      } catch {
        set({ ...IDLE, error: 'Mikrofoni ei saanud kasutada. Luba brauseris mikrofon ja proovi uuesti.' });
        return false;
      }
      let rec;
      try {
        rec = await service.startClassroom({ student, lesson, user, subject });
      } catch (err) {
        stream.getTracks?.().forEach((t) => t.stop());
        set({ ...IDLE, error: err?.message || 'Salvestamist ei saanud alustada.' });
        return false;
      }
      const c = { id: rec.id, stream, uploads: [], seq: 0, t0: Date.now(), lock: null, rec: null };
      ctx = c;
      c.rec = new TrackRecorder({
        track: 'room', stream, t0: c.t0, onSegment: upload,
        nextSeq: () => { const value = c.seq; c.seq += 1; return value; },
        onFail: () => { if (ctx === c) set({ error: 'Salvestus katkes: mikrofon ei tööta. Vajuta „Lõpeta” ja alusta uuesti.' }); },
      });
      // a phone call or another app may take the microphone: say so at once, not only at the next 5-minute file
      stream.getAudioTracks?.().forEach((t) => t.addEventListener?.('ended', () => { if (ctx === c) set({ error: 'Mikrofon katkes. Vajuta „Lõpeta” — salvestatu jääb alles.' }); }));
      set({ status: 'recording', recordingId: rec.id, t0: c.t0 });
      doc?.addEventListener?.('visibilitychange', onVisible);
      win?.addEventListener?.('beforeunload', onLeave);
      await keepAwake();
      return true;
    },

    async stop() {
      const c = ctx;
      if (!c || store.get().status !== 'recording') return false;
      set({ status: 'stopping' });
      c.rec.stop();
      // let the last file's onstop queue its upload
      await new Promise((resolve) => setTimeout(resolve, settleMs));
      await Promise.allSettled(c.uploads);
      let error = store.get().error;
      try { await service.finish(c.id); } catch (err) { error = err?.message || 'Salvestust ei saanud lõpetada.'; }
      c.stream.getTracks?.().forEach((t) => t.stop());
      try { await c.lock?.release?.(); } catch { /* already released */ }
      const { doc, win } = env();
      doc?.removeEventListener?.('visibilitychange', onVisible);
      win?.removeEventListener?.('beforeunload', onLeave);
      const done = store.get().occurrenceId;
      ctx = null;
      set({ ...IDLE, error, doneOccurrenceId: error ? '' : done });
      return !error;
    },

    clearError() { set({ error: '' }); },
  };
}

export const classroomRecorder = createClassroomRecorder();
