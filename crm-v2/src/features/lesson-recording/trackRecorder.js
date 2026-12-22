/* global MediaRecorder, MediaStream, Blob, setInterval, clearInterval */
// One audio track recorded in standalone 5-minute files — shared by the Live room (RoomRecorder.jsx: tracks `teacher`
// and `student`) and the classroom recorder (classroomRecorder.js: one track `room`, owner 2026-12-11). Kept apart from
// the room so the calendar does not load the room's code.
import { SEGMENT_MS } from '../../services/firebase/lessonRecordings.js';

function pickMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find((m) => MediaRecorder.isTypeSupported?.(m)) || '';
}

// speech needs far less than music: 32 kbit/s Opus keeps the transcript as good and the files ~4× smaller
export const AUDIO_BITS = 32000;
// the learner's incoming track on the teacher's side (2026-12-22): it already went through the call's own Opus coding,
// so the second coding gets more room — it is the fallback when the learner's own files (studentLocalAudio.js) are missing
export const STUDENT_TRACK_BITS = 48000;

// One audio track recorded in standalone 5-minute files (each file plays and transcribes on its own).
// `nextSeq` numbers the files per track across restarts (reconnect, another microphone), so a restarted track never
// overwrites an uploaded file (Storage allows overwrites while the recording is open).
export class TrackRecorder {
  // `segmentMs` / `bits`: the file length and the bitrate (the learner's own files: 1 minute, 64 kbit/s)
  constructor({ track, stream, t0, onSegment, nextSeq, onFail = () => {}, segmentMs = SEGMENT_MS, bits = AUDIO_BITS }) {
    this.track = track; this.t0 = t0; this.onSegment = onSegment; this.nextSeq = nextSeq; this.onFail = onFail; this.stopped = false;
    this.segmentMs = segmentMs; this.bits = bits;
    this.source = stream;
    this.mime = pickMime();
    if (this.next()) this.timer = setInterval(() => this.rotate(), this.segmentMs);
  }
  // clientErrors 2026-12 (45× „Failed to execute 'start' on 'MediaRecorder'”): every new file takes the source's audio
  // tracks as they are now — a microphone switched or reconnected meanwhile left the old copy with an ended track, and
  // starting on it throws. A refused start is tried once more with the browser's defaults; failing that, the track
  // stops and the room says so instead of throwing from the timer.
  next() {
    const live = (this.source?.getAudioTracks?.() || []).filter((item) => item.readyState !== 'ended');
    if (!live.length) { this.fail(new Error('no live audio track')); return false; }
    this.stream = new MediaStream(live);
    const chunks = [];
    const startMs = Date.now() - this.t0;
    const attempt = (options) => {
      const rec = new MediaRecorder(this.stream, options);
      rec.ondataavailable = (e) => { if (e.data?.size) chunks.push(e.data); };
      rec.start();
      return rec;
    };
    let rec;
    try { rec = attempt({ ...(this.mime ? { mimeType: this.mime } : {}), audioBitsPerSecond: this.bits }); } catch {
      try { rec = attempt(undefined); } catch (err) { this.fail(err); return false; }
    }
    const seq = this.nextSeq();
    rec.onstop = () => {
      const blob = new Blob(chunks, { type: rec.mimeType || this.mime || 'audio/webm' });
      this.onSegment({ track: this.track, seq, blob, startMs, durationMs: Date.now() - this.t0 - startMs });
    };
    this.rec = rec;
    return true;
  }
  fail(err) {
    if (this.stopped) return;
    this.stopped = true;
    clearInterval(this.timer);
    this.onFail(err);
  }
  rotate() {
    if (this.stopped) return;
    const old = this.rec;
    this.next();
    // the old file is closed (and uploaded) even when the next one could not start
    if (old?.state === 'recording') old.stop();
  }
  // „Tekst kohe”: close the current file now (and start the 5-minute clock again)
  cutNow() {
    if (this.stopped) return;
    clearInterval(this.timer);
    this.rotate();
    this.timer = setInterval(() => this.rotate(), this.segmentMs);
  }
  // returns a promise that settles when the last file is handed to onSegment (or at once when nothing records)
  stop() {
    this.stopped = true;
    clearInterval(this.timer);
    const rec = this.rec;
    if (rec?.state !== 'recording') return Promise.resolve();
    return new Promise((resolve) => {
      const done = rec.onstop;
      rec.onstop = (...args) => { try { done?.(...args); } finally { resolve(); } };
      rec.stop();
    });
  }
}

export { clock } from './classroomRecordingState.js';
