'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const sl = require('./studentLocal');

const RATE = sl.RATE;

// speech-like audio: bursts of noise (0.15–1.2 s) with pauses, seeded so every run is the same
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 2 ** 32; }; }
function speech(seconds, seed, { level = 8000 } = {}) {
  const r = rng(seed);
  const out = new Int16Array(Math.round(seconds * RATE));
  let i = 0;
  while (i < out.length) {
    const talk = Math.round((0.15 + r() * 1.05) * RATE);
    const pause = Math.round((0.1 + r() * 0.9) * RATE);
    for (let k = 0; k < talk && i < out.length; k += 1, i += 1) out[i] = Math.round((r() * 2 - 1) * level);
    i += pause;
  }
  return out;
}
const shifted = (src, shiftMs, length) => {
  const out = new Int16Array(length);
  const d = Math.round((shiftMs / 1000) * RATE);
  for (let i = 0; i < length; i += 1) { const j = i - d; out[i] = j >= 0 && j < src.length ? src[j] : 0; }
  return out;
};
const withNoise = (src, seed, level = 300) => { const r = rng(seed); return src.map((v) => Math.max(-32768, Math.min(32767, v + Math.round((r() * 2 - 1) * level)))); };

test('localPieces: names, metadata length, the next piece when metadata is missing', () => {
  const pieces = sl.localPieces([
    { name: 'lessonRecordings/r1/studentLocal_00060120.webm' },
    { name: 'lessonRecordings/r1/studentLocal_00000100.webm', metadata: { metadata: { durationMs: '60010' } } },
    { name: 'lessonRecordings/r1/student_000.webm' },
    'lessonRecordings/r1/studentLocal_00120500.m4a',
    { name: 'lessonRecordings/r1/live-000001-1200.webm' },
  ]);
  assert.deepEqual(pieces.map((p) => [p.startMs, p.durationMs]), [[100, 60010], [60120, 60380], [120500, sl.PIECE_MS_DEFAULT]]);
  assert.equal(sl.localName(1234.4), 'studentLocal_00001234.webm');
  assert.equal(sl.localName(-50, 'm4a'), 'studentLocal_00000000.m4a');
});

test('coverage and windowPlan: overlapping files are used once, gaps stay gaps', () => {
  const pieces = [{ path: 'a', startMs: 0, durationMs: 60500 }, { path: 'b', startMs: 60000, durationMs: 60000 }, { path: 'c', startMs: 150000, durationMs: 60000 }];
  assert.equal(sl.coverage(pieces, 0, 120000), 1);
  assert.equal(Math.round(sl.coverage(pieces, 0, 210000) * 100), 86); // 30 s gap
  const plan = sl.windowPlan(pieces, 30000, 170000);
  assert.deepEqual(plan.map((p) => [p.path, p.fromSec, p.toSec, p.atMs]), [['a', 30, 60.5, 0], ['b', 0.5, 60, 30500], ['c', 0, 20, 120000]]);
});

test('shouldWait: only while files that would cover the segment can still come', () => {
  const startedAt = '2026-12-22T10:00:00.000Z';
  const t0 = Date.parse(startedAt);
  const seg = { startMs: 0, durationMs: 300000 };
  const some = [{ startMs: 0, durationMs: 60000 }, { startMs: 60000, durationMs: 60000 }];
  const all = [0, 1, 2, 3, 4].map((k) => ({ startMs: k * 60000, durationMs: 60000 }));
  assert.equal(sl.shouldWait({ pieces: [], seg, startedAt, now: t0 + 300000, waitMs: 150000 }), false, 'learner records nothing');
  assert.equal(sl.shouldWait({ pieces: some, seg, startedAt, now: t0 + 310000, waitMs: 150000 }), true);
  assert.equal(sl.shouldWait({ pieces: some, seg, startedAt, now: t0 + 460000, waitMs: 150000 }), false, 'waited long enough');
  assert.equal(sl.shouldWait({ pieces: all, seg, startedAt, now: t0 + 301000, waitMs: 150000 }), false, 'already covered');
  assert.equal(sl.shouldWait({ pieces: some, seg, startedAt, textRequestedAt: '2026-12-22T10:05:01.000Z', now: t0 + 302000, waitMs: 150000 }), false, '„Tekst kohe”');
  assert.equal(sl.shouldWaitToClaim({ pieces: some, endedAt: '2026-12-22T11:00:00.000Z', now: Date.parse('2026-12-22T11:01:00.000Z'), waitMs: 150000 }), true);
  assert.equal(sl.shouldWaitToClaim({ pieces: some, endedAt: '2026-12-22T11:00:00.000Z', now: Date.parse('2026-12-22T11:03:00.000Z'), waitMs: 150000 }), false);
  assert.equal(sl.shouldWaitToClaim({ pieces: [], endedAt: '2026-12-22T11:00:00.000Z', now: Date.parse('2026-12-22T11:01:00.000Z'), waitMs: 150000 }), false);
});

test('wav round trip, also past an extra chunk before data', () => {
  const s = Int16Array.from([0, 1, -1, 32767, -32768]);
  assert.deepEqual(Array.from(sl.wavSamples(sl.wavFile(s))), Array.from(s));
  const plain = sl.wavFile(s);
  const list = Buffer.concat([Buffer.from('LIST'), Buffer.from([4, 0, 0, 0]), Buffer.from('INFO')]);
  const withList = Buffer.concat([plain.subarray(0, 36), list, plain.subarray(36)]);
  assert.deepEqual(Array.from(sl.wavSamples(withList)), Array.from(s));
});

// the teacher's timeline: the incoming segment (20 s) is the learner's speech 2.3 s later than the learner's clock says
// (clock difference + network); the learner's wide buffer starts MAX_SHIFT_MS before the segment
function scene({ lagMs = 2300, seconds = 20, gapFrom = -1, gapTo = -1 } = {}) {
  const voice = speech(seconds + 20, 7);
  const shiftMs = sl.MAX_SHIFT_MS;
  // learner's clock: the voice starts at 0 of the wide buffer's own window shifted by shiftMs
  const wideMs = seconds * 1000 + 2 * shiftMs;
  const local = shifted(voice, shiftMs, Math.round((wideMs / 1000) * RATE));
  const parts = [{ atMs: 0, samples: local }];
  const laid = sl.layPieces(parts, wideMs);
  if (gapFrom >= 0) { for (let f = Math.floor((gapFrom / 1000) * 50); f < Math.floor((gapTo / 1000) * 50); f += 1) laid.filled[f] = 0; }
  // incoming = voice delayed by lagMs, with network-ish noise
  const incoming = withNoise(shifted(voice, -0 + lagMs - 0, Math.round(seconds * RATE)), 3);
  return { incoming, ...laid, local };
}

test('substitute: finds the offset and returns the learner\'s own audio of the segment\'s length', () => {
  const { incoming, wide, filled } = scene({ lagMs: 2300 });
  const r = sl.substitute({ incoming, wide, filled });
  assert.equal(r.use, true);
  assert.equal(r.reason, 'match');
  // wide[i + shift + lag] pairs with incoming[i]: the voice is shiftMs into wide and lagMs into incoming → lag = −lagMs
  assert.equal(r.lagMs, -2300);
  assert.equal(r.samples.length, incoming.length);
  assert.ok(r.r > 0.8, `correlation ${r.r}`);
  // after the offset the samples are the clean local ones (no added noise)
  const i = Math.round(5 * RATE);
  assert.equal(r.samples[i], wide[i + Math.round(((sl.MAX_SHIFT_MS - 2300) / 1000) * RATE)]);
});

test('substitute: frames without a learner file keep the incoming audio', () => {
  const { incoming, wide, filled } = scene({ lagMs: 0, gapFrom: 12000, gapTo: 14000 });
  const r = sl.substitute({ incoming, wide, filled });
  assert.equal(r.use, true);
  // the gap is 4–6 s into the segment (wide starts 8 s earlier)
  const inGap = Math.round(5 * RATE);
  assert.equal(r.samples[inGap], incoming[inGap]);
  assert.ok(r.cover > 0.85 && r.cover < 0.95, `cover ${r.cover}`);
});

test('substitute: other audio is not used; silence on the teacher\'s side takes the learner\'s files at the clock offset', () => {
  const seconds = 20;
  const wideMs = seconds * 1000 + 2 * sl.MAX_SHIFT_MS;
  const other = sl.layPieces([{ atMs: 0, samples: speech(wideMs / 1000, 99) }], wideMs);
  const incoming = speech(seconds, 5);
  const r = sl.substitute({ incoming, wide: other.wide, filled: other.filled });
  assert.equal(r.use, false);
  assert.equal(r.reason, 'no match');
  const silent = withNoise(new Int16Array(seconds * RATE), 4, 20);
  const s = sl.substitute({ incoming: silent, wide: other.wide, filled: other.filled });
  assert.equal(s.use, true);
  assert.equal(s.reason, 'incoming silent');
  assert.equal(s.lagMs, 0);
});

test('substitute: too little of the segment covered → incoming as before', () => {
  const { incoming, wide, filled } = scene({ lagMs: 0, gapFrom: 8000, gapTo: 22000 });
  const r = sl.substitute({ incoming, wide, filled });
  assert.equal(r.use, false);
});

test('retention: the learner\'s own files go with the lesson audio after 60 days (never kept as clips)', () => {
  const { isKeptClip } = require('./retention');
  assert.equal(isKeptClip('lessonRecordings/r1/studentLocal_00060000.webm'), false);
});
