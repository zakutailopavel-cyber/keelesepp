/* global MediaRecorder, MediaStream, setTimeout, setInterval, clearInterval */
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
//
// „Salvesta Meet-tund” (owner 2026-12-15): a lesson held in Google Meet, recorded on the teacher's computer (Chrome /
// Edge) as TWO tracks like the Live room: `teacher` = this device's microphone, `student` = the sound of the Meet tab
// (getDisplayMedia, „Jaga ka vahelehe heli”). Only the sound is kept; the shared video track is never recorded. The
// document has `mode: 'meet'`, `tracks: ['teacher', 'student']`; the school Mac transcribes it like a Live lesson.
import { lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import { classroomRecordingState, IDLE } from './classroomRecordingState.js';
import { TrackRecorder } from './trackRecorder.js';

// room sound for a transcript: the browser's echo cancelling is for calls and cuts a speaker further away; noise
// suppression and gain help a quiet voice across the table
export const ROOM_AUDIO = Object.freeze({ echoCancellation: false, noiseSuppression: true, autoGainControl: true });
// Meet: the teacher's own microphone as in a call; the tab's sound untouched (it is already the call's clean audio)
export const MEET_MIC_AUDIO = Object.freeze({ echoCancellation: true, noiseSuppression: true, autoGainControl: true });
export const MEET_DISPLAY = Object.freeze({
  video: true, // Chrome shares a tab's sound only together with its picture; the picture is not recorded
  audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false, suppressLocalAudioPlayback: false },
  preferCurrentTab: false, selfBrowserSurface: 'exclude', surfaceSwitching: 'include', systemAudio: 'exclude', monitorTypeSurfaces: 'exclude',
});
export const NO_TAB_AUDIO = 'Meeti vahelehe heli puudub. Vajuta uuesti „Salvesta Meet-tund”, vali Meeti vaheleht ja märgi „Jaga ka vahelehe heli”.';
export const QUIET_MS = 45 * 1000; // no sound from Meet this long → „kas valisid õige vahelehe?”
// the browser can share a tab's sound: a computer with getDisplayMedia (Chrome / Edge); phones and Safari cannot
export function canRecordMeet(nav = typeof navigator !== 'undefined' ? navigator : null) {
  if (!nav?.mediaDevices?.getDisplayMedia) return false;
  return !/Mobi|Android|iPhone|iPad/i.test(nav.userAgent || '');
}

export function createClassroomRecorder({
  service = lessonRecordingsService,
  store = classroomRecordingState,
  env = () => ({
    media: typeof navigator !== 'undefined' ? navigator.mediaDevices : null,
    AudioContext: typeof window !== 'undefined' ? (window.AudioContext || window.webkitAudioContext) : null,
    wakeLock: typeof navigator !== 'undefined' ? navigator.wakeLock : null,
    doc: typeof document !== 'undefined' ? document : null,
    win: typeof window !== 'undefined' ? window : null,
  }),
  stopWaitMs = 3000,
} = {}) {
  let ctx = null;
  let pendingStart = null; // Meet start in progress: { streams, cancelled } — „Katkesta” stops what was opened so far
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

  // the recording a file belongs to is fixed when its recorder is made: a late last file of one lesson never lands
  // in the next lesson's recording
  const upload = (c, seg) => {
    if (!c) return;
    set({ pending: store.get().pending + 1 });
    const job = service.uploadSegment({ recordingId: c.id, ...seg })
      .catch((err) => set({ error: err?.message || 'Salvestuse üleslaadimine ebaõnnestus.' }))
      .finally(() => set({ pending: Math.max(0, store.get().pending - 1) }));
    c.uploads.push(job);
  };

  // two small loudness bars while a Meet lesson records (0–1); no Web Audio → no bars, recording still works
  function startMeters(c, sources) {
    const { AudioContext: Ctx } = env();
    if (!Ctx) return;
    try {
      const audio = new Ctx();
      const meters = Object.entries(sources).map(([name, stream]) => {
        const analyser = audio.createAnalyser();
        analyser.fftSize = 512;
        audio.createMediaStreamSource(stream).connect(analyser);
        return { name, analyser, data: new Uint8Array(analyser.fftSize) };
      });
      c.audio = audio;
      c.heardAt = Date.now();
      c.meterTimer = setInterval(() => {
        if (ctx !== c) return;
        const levels = {};
        meters.forEach(({ name, analyser, data }) => {
          analyser.getByteTimeDomainData(data);
          let peak = 0;
          for (let i = 0; i < data.length; i += 1) peak = Math.max(peak, Math.abs(data[i] - 128));
          levels[name] = Math.min(1, peak / 64);
        });
        if ((levels.student || 0) > 0.04) c.heardAt = Date.now();
        set({ levels, studentQuiet: Date.now() - c.heardAt > QUIET_MS });
      }, 250);
    } catch { /* no bars */ }
  }

  const newCtx = (id, extra = {}) => ({ id, uploads: [], seq: { room: 0, teacher: 0, student: 0 }, t0: Date.now(), lock: null, recs: {}, streams: [], ...extra });
  const recorderFor = (c, track, stream, failText) => new TrackRecorder({
    track, stream, t0: c.t0, onSegment: (seg) => upload(c, seg),
    nextSeq: () => { const value = c.seq[track]; c.seq[track] = value + 1; return value; },
    onFail: () => { if (ctx === c) set({ error: failText }); },
  });
  const listen = () => {
    const { doc, win } = env();
    doc?.addEventListener?.('visibilitychange', onVisible);
    win?.addEventListener?.('beforeunload', onLeave);
    return keepAwake();
  };

  return {
    // „Salvesta Meet-tund”: must be called straight from the click (the browser's share dialog needs the user's gesture)
    async startMeet({ student, lesson = {}, user, subject = '' }) {
      if (store.get().status !== 'idle') return false;
      const { media } = env();
      if (typeof MediaRecorder === 'undefined' || !media?.getDisplayMedia || !media?.getUserMedia) {
        set({ error: 'Meet-tunni salvestus töötab arvutis Chrome’is või Edge’is.' });
        return false;
      }
      set({ ...IDLE, mode: 'meet', status: 'starting', studentId: student?.id || '', studentName: student?.name || '', occurrenceId: lesson.occurrenceId || '' });
      const pending = { streams: [], cancelled: false };
      pendingStart = pending;
      const stopAll = (streams) => streams.forEach((item) => item?.getTracks?.().forEach((t) => t.stop()));
      const cancelled = () => {
        if (!pending.cancelled) return false;
        stopAll(pending.streams);
        if (pendingStart === pending) pendingStart = null;
        set({ ...IDLE, mode: 'meet' });
        return true;
      };
      const fail = (error, streams = []) => {
        stopAll(streams);
        if (pendingStart === pending) pendingStart = null;
        set({ ...IDLE, mode: 'meet', error });
        return false;
      };
      let display;
      try {
        display = await media.getDisplayMedia({ ...MEET_DISPLAY });
      } catch {
        if (cancelled()) return false;
        return fail('Jagamine katkestati. Vajuta uuesti ja vali Meeti vaheleht.');
      }
      pending.streams.push(display);
      if (cancelled()) return false;
      const tabAudio = display.getAudioTracks?.() || [];
      if (!tabAudio.length) return fail(NO_TAB_AUDIO, [display]);
      let mic;
      try {
        mic = await media.getUserMedia({ audio: { ...MEET_MIC_AUDIO } });
      } catch {
        if (cancelled()) return false;
        return fail('Mikrofoni ei saanud kasutada. Luba brauseris mikrofon ja proovi uuesti.', [display]);
      }
      pending.streams.push(mic);
      if (cancelled()) return false;
      let rec;
      try {
        rec = await service.startClassroom({ student, lesson: { ...lesson, title: lesson.title ? `${lesson.title} · Meet` : 'Meet-tund' }, user, subject, mode: 'meet' });
      } catch (err) {
        if (cancelled()) return false;
        return fail(err?.message || 'Salvestamist ei saanud alustada.', [display, mic]);
      }
      if (pendingStart === pending) pendingStart = null;
      if (pending.cancelled) {
        // the document exists already: close it as an empty recording
        stopAll([display, mic]);
        service.finish(rec.id).catch(() => {});
        set({ ...IDLE, mode: 'meet' });
        return false;
      }
      const studentStream = new MediaStream(tabAudio);
      const c = newCtx(rec.id, { streams: [display, mic] });
      ctx = c;
      c.recs.teacher = recorderFor(c, 'teacher', mic, 'Sinu mikrofoni salvestus katkes. Vajuta „Lõpeta” — salvestatu jääb alles.');
      c.recs.student = recorderFor(c, 'student', studentStream, 'Meeti heli salvestus katkes. Vajuta „Lõpeta” — salvestatu jääb alles.');
      // „Lõpeta jagamine” in Chrome ends the tab's sound: the student's voice is no longer recorded
      tabAudio.forEach((t) => t.addEventListener?.('ended', () => { if (ctx === c) set({ error: 'Meeti jagamine lõppes — õpilase heli enam ei salvestu. Vajuta „Lõpeta”.' }); }));
      mic.getAudioTracks?.().forEach((t) => t.addEventListener?.('ended', () => { if (ctx === c) set({ error: 'Mikrofon katkes. Vajuta „Lõpeta” — salvestatu jääb alles.' }); }));
      set({ status: 'recording', recordingId: rec.id, t0: c.t0 });
      startMeters(c, { teacher: mic, student: studentStream });
      await listen();
      return true;
    },

    async start({ student, lesson = {}, user, subject = '' }) {
      if (store.get().status !== 'idle') return false;
      const { media } = env();
      if (typeof MediaRecorder === 'undefined' || !media?.getUserMedia) {
        set({ error: 'See brauser ei oska salvestada. Proovi Chrome’i või Safari uuemat versiooni.' });
        return false;
      }
      set({ ...IDLE, mode: 'classroom', status: 'starting', studentId: student?.id || '', studentName: student?.name || '', occurrenceId: lesson.occurrenceId || '' });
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
      const c = newCtx(rec.id, { streams: [stream] });
      ctx = c;
      c.recs.room = recorderFor(c, 'room', stream, 'Salvestus katkes: mikrofon ei tööta. Vajuta „Lõpeta” ja alusta uuesti.');
      // a phone call or another app may take the microphone: say so at once, not only at the next 5-minute file
      stream.getAudioTracks?.().forEach((t) => t.addEventListener?.('ended', () => { if (ctx === c) set({ error: 'Mikrofon katkes. Vajuta „Lõpeta” — salvestatu jääb alles.' }); }));
      set({ status: 'recording', recordingId: rec.id, t0: c.t0 });
      await listen();
      return true;
    },

    async stop() {
      // a Meet start still waiting for the share dialog, the microphone or the first write: cancel it
      if (pendingStart && store.get().status === 'starting') {
        pendingStart.cancelled = true;
        pendingStart.streams.forEach((item) => item?.getTracks?.().forEach((t) => t.stop()));
        return false;
      }
      const c = ctx;
      if (!c || store.get().status !== 'recording') return false;
      set({ status: 'stopping' });
      clearInterval(c.meterTimer);
      // the last files are handed over (or the wait gives up), then the microphone and the shared tab are released at
      // once — not only after the uploads, which may hang without a connection
      await Promise.race([
        Promise.allSettled(Object.values(c.recs).map((item) => item.stop())),
        new Promise((resolve) => setTimeout(resolve, stopWaitMs)),
      ]);
      c.streams.forEach((item) => item?.getTracks?.().forEach((t) => t.stop()));
      try { await c.audio?.close?.(); } catch { /* closed */ }
      await Promise.allSettled(c.uploads);
      let error = store.get().error;
      try { await service.finish(c.id); } catch (err) { error = err?.message || 'Salvestust ei saanud lõpetada.'; }
      try { await c.lock?.release?.(); } catch { /* already released */ }
      const { doc, win } = env();
      doc?.removeEventListener?.('visibilitychange', onVisible);
      win?.removeEventListener?.('beforeunload', onLeave);
      const done = store.get().occurrenceId;
      ctx = null;
      set({ ...IDLE, mode: store.get().mode, error, doneOccurrenceId: error ? '' : done });
      return !error;
    },

    clearError() { set({ error: '' }); },
  };
}

export const classroomRecorder = createClassroomRecorder();
