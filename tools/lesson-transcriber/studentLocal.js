'use strict';
// „Õpilase oma heli” (2026-12-22, docs/LESSON_RECORDING.md): while a Live lesson is recorded, the learner's own browser
// also records its microphone (the same track it sends into the call, after the browser's echo cancelling, before the
// network) in 1-minute files `lessonRecordings/{id}/studentLocal_{startMs 8 digits}.{webm|m4a|ogg}` (custom metadata
// `durationMs`). The teacher's `student_NNN` files hear the learner after the network (packet loss concealment, bitrate
// adaptation) and a second Opus encoding; the learner's own files do not. Only track selection lives here — the ASR,
// VAD and analysis read the 16 kHz WAV they get, as before.
//
// Per `student` segment: the learner's own files around the segment are laid on one wide 16 kHz buffer (their
// `startMs` comes from the learner's clock, so ± MAX_SHIFT_MS around it), the offset to the teacher's timeline is
// found by cross-correlating the loudness envelopes with the segment's own incoming audio, and the segment's WAV is
// replaced by the learner's audio at that offset. Frames the learner's files do not cover keep the incoming audio, so a
// lost or late file never loses speech. No match (other device, broken file) → the incoming file as before.

const LOCAL_FILE = /^studentLocal_(\d{8})\.(webm|m4a|ogg)$/;
const RATE = 16000;
const FRAME_MS = 20;
const FRAME = (RATE * FRAME_MS) / 1000;
const MAX_SHIFT_MS = 8000;      // learner's clock vs the teacher's + network delay, searched both ways
const MIN_CORR = 0.35;          // envelope correlation needed to trust the found offset
const MIN_USE_COVER = 0.5;      // below this share of the segment the learner's files are not worth mixing in
const FULL_COVER = 0.97;        // „complete”: no more waiting for this segment
const PIECE_MS_DEFAULT = 60000; // the browser's file length (crm-v2 studentLocalAudio.js LOCAL_SEGMENT_MS)
const PIECE_MS_MAX = 6 * 60000; // a duration claimed by metadata is never trusted beyond this

const localName = (startMs, ext = 'webm') => `studentLocal_${String(Math.max(0, Math.round(startMs))).padStart(8, '0')}.${ext}`;

// Storage files (`{ name, metadata: { metadata: { durationMs } } }` as @google-cloud/storage lists them, or plain names)
// → the learner's own pieces, oldest first: { path, startMs, durationMs }
function localPieces(files = []) {
  const items = [];
  for (const f of files) {
    const name = typeof f === 'string' ? f : f?.name;
    const m = LOCAL_FILE.exec(String(name || '').split('/').pop());
    if (!m) continue;
    const claimed = Number((typeof f === 'object' && f?.metadata?.metadata?.durationMs) || NaN);
    items.push({ path: name, startMs: Number(m[1]), durationMs: Number.isFinite(claimed) && claimed > 0 ? Math.min(claimed, PIECE_MS_MAX) : NaN });
  }
  items.sort((a, b) => a.startMs - b.startMs);
  // no metadata: up to the next piece (files follow each other), else the browser's default length
  items.forEach((p, i) => {
    if (Number.isFinite(p.durationMs)) return;
    const next = items[i + 1];
    p.durationMs = next ? Math.min(Math.max(0, next.startMs - p.startMs), PIECE_MS_MAX) : PIECE_MS_DEFAULT;
  });
  return items;
}

// share of [fromMs, toMs) covered by the pieces (their own clock; the offset is small next to a 5-minute segment)
function coverage(pieces, fromMs, toMs) {
  if (!(toMs > fromMs)) return 0;
  let covered = 0;
  let cursor = fromMs;
  for (const p of [...pieces].sort((a, b) => a.startMs - b.startMs)) {
    const s = Math.max(cursor, p.startMs);
    const e = Math.min(toMs, p.startMs + p.durationMs);
    if (e > s) { covered += e - s; cursor = e; }
  }
  return covered / (toMs - fromMs);
}

// The live pass (index.js liveWork): a `student` segment waits for the learner's files that would cover it while
// they can still come (`waitMs` after the segment's end on the wall clock). Never when the learner records nothing,
// when the files are already there, or when the teacher asked „Tekst kohe” for it.
function shouldWait({ pieces = [], seg, startedAt, textRequestedAt = '', now = Date.now(), waitMs }) {
  if (!pieces.length || !seg || !(waitMs > 0)) return false;
  const from = Number(seg.startMs) || 0;
  const to = from + (Number(seg.durationMs) || 0);
  if (coverage(pieces, from, to) >= FULL_COVER) return false;
  const start = Date.parse(startedAt || '');
  if (!Number.isFinite(start)) return false;
  const segEnd = start + to;
  const asked = Date.parse(textRequestedAt || '');
  if (Number.isFinite(asked) && asked >= segEnd - 5000) return false;
  return now < segEnd + waitMs;
}

// The final pass (index.js claim): a finished lesson whose learner recorded locally is taken only `waitMs` after its
// end, so the learner's last file (uploaded when the call ends) is there; the Storage rule takes it until then.
function shouldWaitToClaim({ pieces = [], endedAt, now = Date.now(), waitMs }) {
  if (!pieces.length || !(waitMs > 0)) return false;
  const end = Date.parse(endedAt || '');
  return Number.isFinite(end) && now < end + waitMs;
}

// the parts of the pieces that fill [fromMs, toMs), each part once (files overlap a little where the browser rotates
// them): { path, fromSec, toSec, atMs } — `atMs` from the window start
function windowPlan(pieces, fromMs, toMs) {
  const plan = [];
  let cursor = fromMs;
  for (const p of [...pieces].sort((a, b) => a.startMs - b.startMs)) {
    const s = Math.max(cursor, p.startMs);
    const e = Math.min(toMs, p.startMs + p.durationMs);
    if (e - s < FRAME_MS) continue;
    plan.push({ path: p.path, fromSec: (s - p.startMs) / 1000, toSec: (e - p.startMs) / 1000, atMs: s - fromMs });
    cursor = e;
  }
  return plan;
}

// 16-bit PCM of a WAV file (the samples of its `data` chunk, whatever chunks come before it)
function wavSamples(buf) {
  if (!buf || buf.length < 12 || buf.toString('ascii', 0, 4) !== 'RIFF') throw new Error('not a wav file');
  let at = 12;
  while (at + 8 <= buf.length) {
    const id = buf.toString('ascii', at, at + 4);
    const size = buf.readUInt32LE(at + 4);
    if (id === 'data') {
      const end = Math.min(buf.length, at + 8 + size);
      const bytes = buf.subarray(at + 8, end - ((end - at - 8) % 2));
      return new Int16Array(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.length));
    }
    at += 8 + size + (size % 2);
  }
  throw new Error('wav without data');
}

function wavFile(samples, rate = RATE) {
  const head = Buffer.alloc(44);
  const bytes = samples.length * 2;
  head.write('RIFF', 0, 'ascii'); head.writeUInt32LE(36 + bytes, 4); head.write('WAVE', 8, 'ascii');
  head.write('fmt ', 12, 'ascii'); head.writeUInt32LE(16, 16); head.writeUInt16LE(1, 20); head.writeUInt16LE(1, 22);
  head.writeUInt32LE(rate, 24); head.writeUInt32LE(rate * 2, 28); head.writeUInt16LE(2, 32); head.writeUInt16LE(16, 34);
  head.write('data', 36, 'ascii'); head.writeUInt32LE(bytes, 40);
  return Buffer.concat([head, Buffer.from(samples.buffer, samples.byteOffset, bytes)]);
}

// loudness per 20 ms frame, dB (full scale = 0)
function envelope(samples) {
  const out = new Float64Array(Math.floor(samples.length / FRAME));
  for (let f = 0; f < out.length; f += 1) {
    let sum = 0;
    for (let i = f * FRAME; i < (f + 1) * FRAME; i += 1) { const v = samples[i] / 32768; sum += v * v; }
    out[f] = 10 * Math.log10(sum / FRAME + 1e-10);
  }
  return out;
}

const percentile = (values, q) => {
  if (!values.length) return -100;
  const s = Array.from(values).sort((a, b) => a - b);
  return s[Math.floor(q * (s.length - 1))];
};

// share of frames with speech-like loudness: 15 dB above the frame's own quiet level and above −55 dBFS
function speechShare(env) {
  if (!env.length) return 0;
  const thr = Math.max(percentile(env, 0.1) + 15, -55);
  let n = 0;
  for (const v of env) if (v > thr) n += 1;
  return n / env.length;
}

// The offset (in frames) where the learner's wide envelope matches the incoming one best. `wide[i + shift + lag]`
// pairs with `inc[i]`; the envelopes are clipped at their quiet level and standardised, so only speech shapes count.
function bestLag(inc, wide, shiftFrames) {
  const prep = (env) => {
    const floor = percentile(env, 0.1);
    const v = Array.from(env, (x) => Math.max(x, floor));
    const mean = v.reduce((s, x) => s + x, 0) / (v.length || 1);
    const sd = Math.sqrt(v.reduce((s, x) => s + (x - mean) ** 2, 0) / (v.length || 1)) || 1;
    return v.map((x) => (x - mean) / sd);
  };
  const a = prep(inc);
  const b = prep(wide);
  let best = { lag: 0, r: -1 };
  for (let lag = -shiftFrames; lag <= shiftFrames; lag += 1) {
    let sum = 0; let n = 0;
    for (let i = 0; i < a.length; i += 1) {
      const j = i + shiftFrames + lag;
      if (j < 0 || j >= b.length) continue;
      sum += a[i] * b[j]; n += 1;
    }
    if (n < a.length * 0.5) continue;
    const r = sum / n;
    if (r > best.r) best = { lag, r };
  }
  return best;
}

// Decide one segment: { use, lagMs, r, cover, reason, samples? }.
//  incoming — the segment's own 16 kHz samples (teacher's timeline, starts at seg.startMs)
//  wide     — the learner's samples on [seg.startMs − MAX_SHIFT_MS, seg.startMs + length + MAX_SHIFT_MS) of the learner's
//             clock, silence where no file was; `filled` — 1 per wide frame that came from a file
function substitute({ incoming, wide, filled, shiftMs = MAX_SHIFT_MS }) {
  const shiftFrames = Math.round(shiftMs / FRAME_MS);
  const inc = envelope(incoming);
  const wideEnv = envelope(wide);
  if (!inc.length) return { use: false, reason: 'empty' };
  const found = bestLag(inc, wideEnv, shiftFrames);
  const incSpeech = speechShare(inc);
  const own = wideEnv.slice(shiftFrames, shiftFrames + inc.length);
  const ownSpeech = speechShare(own);
  let lag;
  let reason;
  if (found.r >= MIN_CORR) { lag = found.lag; reason = 'match'; }
  // the teacher heard (almost) nothing — a muted call or a lost incoming track — but the learner's own files have speech
  else if (incSpeech < 0.02 && ownSpeech >= 0.02) { lag = 0; reason = 'incoming silent'; }
  else return { use: false, r: round2(found.r), reason: 'no match' };
  const startFrame = shiftFrames + lag;
  let coveredFrames = 0;
  for (let f = 0; f < inc.length; f += 1) if (filled[startFrame + f]) coveredFrames += 1;
  const cover = coveredFrames / inc.length;
  if (cover < MIN_USE_COVER) return { use: false, r: round2(found.r), lagMs: lag * FRAME_MS, cover: round2(cover), reason: 'little coverage' };
  // the learner's audio where a file covers the frame, the incoming audio elsewhere (same length as the segment)
  const out = new Int16Array(incoming.length);
  const offset = startFrame * FRAME;
  for (let i = 0; i < out.length; i += 1) {
    const w = i + offset;
    out[i] = (w >= 0 && w < wide.length && filled[Math.floor(w / FRAME)]) ? wide[w] : incoming[i];
  }
  return { use: true, lagMs: lag * FRAME_MS, r: round2(found.r), cover: round2(cover), reason, samples: out };
}

const round2 = (x) => Math.round(x * 100) / 100;

// Lays decoded pieces (`{ atMs, samples }`, the windowPlan parts already cut) on one buffer of `lengthMs`.
function layPieces(parts, lengthMs) {
  const wide = new Int16Array(Math.round((lengthMs / 1000) * RATE));
  const filled = new Uint8Array(Math.ceil(wide.length / FRAME));
  for (const part of parts) {
    const at = Math.round((part.atMs / 1000) * RATE);
    const n = Math.min(part.samples.length, wide.length - at);
    if (n <= 0 || at < 0) continue;
    wide.set(part.samples.subarray(0, n), at);
    // only whole frames count as covered (a frame cut in half keeps the incoming audio)
    for (let f = Math.ceil(at / FRAME); (f + 1) * FRAME <= at + n; f += 1) filled[f] = 1;
  }
  return { wide, filled };
}

module.exports = {
  LOCAL_FILE, RATE, FRAME_MS, MAX_SHIFT_MS, MIN_CORR, FULL_COVER, MIN_USE_COVER, PIECE_MS_DEFAULT,
  localName, localPieces, coverage, shouldWait, shouldWaitToClaim, windowPlan, wavSamples, wavFile, envelope,
  speechShare, bestLag, substitute, layPieces,
};
