/* global MediaRecorder, MediaStream, Blob, setInterval, clearInterval */
// „Õpilane räägib · otse” (owner 2026-12-20): while the lesson is recorded (consent on the card), the learner's
// incoming track is ALSO cut into short standalone files for the school Mac's live text. The 5-minute recording
// (trackRecorder.js) is untouched. A file is cut at a pause after at least `minMs` of audio, or at `maxMs`; a file with
// (almost) no speech is thrown away in the browser, so the Mac never works on silence. Upload path:
// `lessonRecordings/{recordingId}/live-{seq}-{startMs}.{ext}` (tools/lesson-transcriber/liveTranscript.js).
import { createVad, rms, rmsBytes } from '../live-classroom/talkMeter.js';

export const LIVE_CHUNK = Object.freeze({
  minMs: 2500, // a file is never shorter than this (unless the lesson ends)
  maxMs: 8000, // and never longer: the text must come within seconds
  pauseMs: 600, // a pause this long after speech closes the file
  minSpeechMs: 400, // less speech than this → the file is dropped, not uploaded
  idleMs: 3000, // silence only for this long → the empty file is restarted (the next one starts near the speech)
});

/**
 * The cut decisions, without Web Audio: `step(speaking, dtMs)` → 'cut' (upload this file, start the next), 'drop'
 * (throw it away, start the next) or '' (go on). `speaking` is the VAD's state for this step.
 */
export function createChunkPlan(options = {}) {
  const o = { ...LIVE_CHUNK, ...options };
  let elapsed = 0; let speech = 0; let silence = 0;
  const reset = () => { elapsed = 0; speech = 0; silence = 0; };
  return {
    step(speaking, dtMs) {
      const dt = Math.max(0, Math.min(1000, Number(dtMs) || 0));
      elapsed += dt;
      if (speaking) { speech += dt; silence = 0; } else silence += dt;
      let out = '';
      if (!speech && elapsed >= o.idleMs) out = 'drop';
      else if (elapsed >= o.maxMs) out = speech >= o.minSpeechMs ? 'cut' : 'drop';
      else if (elapsed >= o.minMs && speech && silence >= o.pauseMs) out = speech >= o.minSpeechMs ? 'cut' : 'drop';
      if (out) reset();
      return out;
    },
    // the lesson ends / the track stops: is the open file worth uploading?
    flush() { const keep = speech >= o.minSpeechMs; reset(); return keep ? 'cut' : 'drop'; },
    get elapsed() { return elapsed; },
  };
}

function pickMime() {
  if (typeof MediaRecorder === 'undefined') return '';
  return ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg;codecs=opus'].find((m) => MediaRecorder.isTypeSupported?.(m)) || '';
}

// the level of one audio track (RMS 0…1) with an AnalyserNode that is never connected to the speakers
function trackLevel(stream) {
  const AudioCtx = globalThis.AudioContext || globalThis.webkitAudioContext;
  const track = stream?.getAudioTracks?.().find((item) => item.readyState !== 'ended');
  if (!AudioCtx || !track || typeof MediaStream !== 'function') return null;
  try {
    const context = new AudioCtx();
    const analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = 0;
    const source = context.createMediaStreamSource(new MediaStream([track]));
    source.connect(analyser);
    const float = typeof analyser.getFloatTimeDomainData === 'function';
    const data = float ? new Float32Array(analyser.fftSize) : new Uint8Array(analyser.fftSize);
    return {
      read() {
        if (context.state === 'suspended') context.resume?.().catch?.(() => {});
        if (float) { analyser.getFloatTimeDomainData(data); return rms(data); }
        analyser.getByteTimeDomainData(data);
        return rmsBytes(data);
      },
      close() { try { source.disconnect(); } catch { /* gone */ } context.close?.().catch?.(() => {}); },
    };
  } catch { return null; }
}

/**
 * Records `stream` (the learner's incoming audio) in short files. `onChunk({ seq, blob, startMs, durationMs, ext })`
 * gets every file worth uploading; `t0` is the recording's start (same clock as the 5-minute segments). `level` and
 * `now` are injectable for tests.
 */
export class LiveChunker {
  constructor({ stream, t0, onChunk, sampleMs = 100, level = null, now = () => Date.now(), plan = createChunkPlan() }) {
    this.stream = stream; this.t0 = t0; this.onChunk = onChunk; this.now = now; this.plan = plan;
    this.vad = createVad();
    this.meter = level ? { read: level, close() {} } : trackLevel(stream);
    this.mime = pickMime();
    this.seq = 0;
    this.stopped = !this.meter || typeof MediaRecorder === 'undefined';
    if (this.stopped) return;
    this.last = now();
    this.begin();
    this.timer = setInterval(() => this.tick(), sampleMs);
  }
  begin() {
    const live = (this.stream?.getAudioTracks?.() || []).filter((item) => item.readyState !== 'ended');
    if (!live.length) { this.stop(); return; }
    const parts = [];
    let rec;
    try { rec = new MediaRecorder(new MediaStream(live), this.mime ? { mimeType: this.mime, audioBitsPerSecond: 32000 } : undefined); } catch { this.stop(); return; }
    rec.ondataavailable = (e) => { if (e.data?.size) parts.push(e.data); };
    const file = { rec, parts, startMs: this.now() - this.t0, keep: false, seq: -1 };
    this.file = file;
    rec.onstop = () => {
      if (!file.keep || !parts.length) return;
      const type = rec.mimeType || this.mime || 'audio/webm';
      const ext = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
      this.onChunk?.({ seq: file.seq, blob: new Blob(parts, { type }), startMs: file.startMs, durationMs: this.now() - this.t0 - file.startMs, ext });
    };
    try { rec.start(); } catch { this.stop(); }
  }
  close(keep) {
    const file = this.file;
    if (!file) return;
    file.keep = keep;
    if (keep) { file.seq = this.seq; this.seq += 1; }
    this.file = null;
    if (file.rec.state === 'recording') file.rec.stop();
  }
  tick() {
    if (this.stopped) return;
    const at = this.now();
    const dt = at - this.last;
    this.last = at;
    this.vad.step(this.meter.read(), dt);
    const decision = this.plan.step(this.vad.speaking, dt);
    if (!decision) return;
    this.close(decision === 'cut');
    this.begin();
  }
  stop() {
    if (this.timer) clearInterval(this.timer);
    const wasRunning = !this.stopped;
    this.stopped = true;
    if (wasRunning && this.file) this.close(this.plan.flush() === 'cut');
    this.meter?.close();
  }
}
