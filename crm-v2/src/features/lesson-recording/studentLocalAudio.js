/* global setTimeout */
// „Õpilase oma heli” (2026-12-22, docs/LESSON_RECORDING.md): while the learner's lesson is being recorded — the same
// recording the teacher's room makes, which the learner already sees as „Tundi salvestatakse” (RecordingIndicator.jsx)
// — the learner's own browser also records its microphone in standalone 1-minute files and uploads them to
// `lessonRecordings/{recordingId}/studentLocal_{startMs}.{ext}`. It is the very track the learner sends into the call
// (after the browser's echo cancelling, so the teacher's voice from the speakers stays out), but before the network:
// no packet loss concealment, no bitrate drops, no second Opus coding. The school Mac uses it instead of the teacher's
// `student_NNN` files where it matches (tools/lesson-transcriber/studentLocal.js); the teacher's files stay as the fallback.
//
// No new UI, no new recording: nothing runs without the running recording the indicator shows. The call comes first:
// one file at a time, a pause between uploads, and on a slow or saving connection (or when uploads fall behind) the
// learner's side stops recording and the teacher's files are used.
import { useEffect } from 'react';
import { TrackRecorder } from './trackRecorder.js';

// switch for the whole feature (the Mac also has ASR_STUDENT_LOCAL=off)
export const STUDENT_LOCAL_AUDIO = true;
export const LOCAL_BITS = 64000;           // Opus mono, plenty for speech; ~480 KB a minute
export const LOCAL_SEGMENT_MS = 60 * 1000; // short files: small uploads, at most a minute lost when a tab closes
export const LOCAL_UPLOAD = Object.freeze({
  gapMs: 2000,          // pause after each upload
  maxBacklog: 4,        // more files waiting than this → the connection cannot keep up: stop recording
  slowRatio: 0.5,       // an upload taking more than half the file's length → too slow: stop recording
  retryMs: [5000, 15000, 45000],
});

// a connection that should carry only the call: data saver on, or a 2G/3G estimate (Chrome's Network Information API)
export function localAudioAllowed({ nav = globalThis.navigator, recorder = globalThis.MediaRecorder } = {}) {
  if (typeof recorder === 'undefined' || !recorder) return false;
  const connection = nav?.connection;
  if (connection?.saveData) return false;
  if (['slow-2g', '2g', '3g'].includes(connection?.effectiveType)) return false;
  return true;
}

const denied = (error) => ['storage/unauthorized', 'storage/unauthenticated'].includes(error?.code);

// Uploads one file at a time with a pause after each; a refused upload (rules) stops all further ones, other errors
// are tried again a few times. `onWeak(reason)` when the uploads cannot keep up with the recording.
export class PacedUploader {
  constructor({ upload, onWeak = () => {}, options = LOCAL_UPLOAD, now = () => Date.now(), wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) }) {
    this.upload = upload; this.onWeak = onWeak; this.options = { ...LOCAL_UPLOAD, ...options }; this.now = now; this.wait = wait;
    this.queue = []; this.running = null; this.closed = false; this.weak = '';
  }
  push(item) {
    if (this.closed) return;
    this.queue.push(item);
    if (this.queue.length > this.options.maxBacklog) this.markWeak('backlog');
    if (!this.running) this.running = this.pump();
  }
  markWeak(reason) {
    if (this.weak) return;
    this.weak = reason;
    this.onWeak(reason);
  }
  async pump() {
    try {
      while (this.queue.length && !this.closed) {
        await this.send(this.queue.shift());
        if (this.queue.length) await this.wait(this.options.gapMs);
      }
    } finally { this.running = null; }
  }
  async send(item) {
    const retries = this.options.retryMs || [];
    for (let attempt = 0; ; attempt += 1) {
      const started = this.now();
      try {
        await this.upload(item);
        if (item.durationMs > 0 && this.now() - started > this.options.slowRatio * item.durationMs) this.markWeak('slow');
        return;
      } catch (error) {
        // the Storage rule refuses (not deployed yet, the recording already closed): nothing more is sent
        if (denied(error)) { this.closed = true; this.queue = []; return; }
        if (attempt >= retries.length) return;
        await this.wait(retries[attempt]);
      }
    }
  }
  // settles when everything queued is sent (or given up)
  async idle() {
    while (this.running) await this.running;
  }
}

// Starts the learner's own files for one running recording. `startedAt` (the recording's start, teacher's clock) is
// the files' time zero; a learner clock behind it starts at 0 — the Mac finds the exact offset from the audio itself.
export function startStudentLocalAudio({ recordingId, startedAt, stream, upload, segmentMs = LOCAL_SEGMENT_MS, bits = LOCAL_BITS, now = () => Date.now(), uploaderOptions } = {}) {
  const start = Date.parse(startedAt || '');
  const t0 = Number.isFinite(start) ? Math.min(start, now()) : now();
  let recorder = null;
  const uploader = new PacedUploader({
    upload: (item) => upload({ recordingId, ...item }),
    onWeak: () => { recorder?.stop(); },
    ...(uploaderOptions ? { options: uploaderOptions } : {}),
  });
  let seq = 0;
  recorder = new TrackRecorder({
    track: 'studentLocal', stream, t0, segmentMs, bits,
    nextSeq: () => { seq += 1; return seq - 1; },
    onSegment: ({ blob, startMs, durationMs }) => uploader.push({ blob, startMs, durationMs }),
    onFail: () => { /* the learner's microphone went away: the teacher's files cover the lesson */ },
  });
  return {
    uploader,
    // closes the open file and waits until the files are uploaded
    async stop() { await recorder.stop(); await uploader.idle(); },
  };
}

// The learner's side of the room: records while `recording` (the running recording the indicator shows) is set.
export function useStudentLocalAudio({ recording, stream, service, enabled = STUDENT_LOCAL_AUDIO }) {
  const recordingId = recording?.id || '';
  const startedAt = recording?.startedAt || '';
  const hasAudio = Boolean(stream?.getAudioTracks?.().length);
  useEffect(() => {
    if (!enabled || !recordingId || !hasAudio || typeof service?.uploadStudentLocal !== 'function' || !localAudioAllowed()) return undefined;
    let run = null;
    try {
      run = startStudentLocalAudio({ recordingId, startedAt, stream, upload: (item) => service.uploadStudentLocal(item) });
    } catch { return undefined; }
    return () => { run.stop().catch(() => {}); };
  }, [enabled, recordingId, startedAt, stream, hasAudio, service]);
}
