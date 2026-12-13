'use strict';
// Voice separation for „kontaktitund” (diarize.js): only the pure parts, with made-up vectors and times.
const test = require('node:test');
const assert = require('node:assert/strict');
const d = require('./diarize');
const { summaryPrompt } = require('./analysis');

// made-up 4-dimensional „voices”: the teacher, the learner, and the same voices slightly changed
const TEACHER = d.normalize([1, 0.1, 0, 0]);
const LEARNER = d.normalize([0, 0.1, 1, 0.2]);
const near = (v, k = 0.1) => d.normalize(v.map((x, i) => x + (i === 3 ? k : 0)));

test('vectors: cosine, normalize and mean', () => {
  assert.equal(Math.round(d.cosine([1, 0], [1, 0]) * 1000), 1000);
  assert.equal(d.cosine([1, 0], [0, 1]), 0);
  assert.equal(d.cosine([1, 0], [1, 0, 0]), 0); // different lengths are no match
  assert.equal(d.cosine(null, [1]), 0);
  const m = d.meanVector([[2, 0], [0, 3]]);
  assert.ok(Math.abs(m[0] - m[1]) < 1e-9, 'each embedding counts once, whatever its length');
  assert.equal(d.meanVector([]), null);
});

test('turns: seconds → ms, one speaker close together joined, broken rows dropped', () => {
  const turns = d.turnsFromDiarization([
    { start: 1.2, end: 1.0, speaker: 0 }, // end before start
    { start: 0, end: 2, speaker: 0 },
    { start: 2.1, end: 3, speaker: 0 },
    { start: 3.5, end: 5, speaker: 1 },
    { start: 6, end: 7, speaker: 0 },
  ]);
  assert.deepEqual(turns, [
    { startMs: 0, endMs: 3000, cluster: 0 },
    { startMs: 3500, endMs: 5000, cluster: 1 },
    { startMs: 6000, endMs: 7000, cluster: 0 },
  ]);
  assert.deepEqual(d.talkTime(turns), { 0: 4000, 1: 1500 });
});

test('labels with the teacher profile: his clusters → teacher, the rest → student, high confidence', () => {
  const r = d.labelClusters({
    teacherProfile: TEACHER,
    clusters: [
      { cluster: 0, embedding: LEARNER, talkMs: 120000 }, // the learner talks more — the profile still wins
      { cluster: 1, embedding: TEACHER, talkMs: 60000 },
      { cluster: 2, embedding: near(TEACHER), talkMs: 8000 }, // the teacher's voice split in two
      { cluster: 3, embedding: near(LEARNER), talkMs: 3000 },
      { cluster: 4, embedding: null, talkMs: 400 }, // too short to tell
    ],
  });
  assert.deepEqual(r.speakers, { 0: 'student', 1: 'teacher', 2: 'teacher', 3: 'student', 4: 'student' });
  assert.equal(r.speakerConfidence, 'high');
  assert.equal(r.method, 'profile');
});

test('labels: a profile learned from this recording is never „high”', () => {
  const r = d.labelClusters({ teacherProfile: TEACHER, profileSource: 'recording', clusters: [{ cluster: 0, embedding: TEACHER, talkMs: 1 }, { cluster: 1, embedding: LEARNER, talkMs: 9 }] });
  assert.equal(r.speakers[0], 'teacher');
  assert.equal(r.speakerConfidence, 'low');
  assert.equal(r.method, 'recording');
});

test('labels without a profile (or nobody like it): most talk = teacher, confidence low', () => {
  const clusters = [
    { cluster: 0, embedding: LEARNER, talkMs: 30000 },
    { cluster: 1, embedding: TEACHER, talkMs: 90000 },
    { cluster: 2, embedding: near(TEACHER), talkMs: 2000 },
  ];
  const r = d.labelClusters({ clusters });
  assert.deepEqual(r.speakers, { 0: 'student', 1: 'teacher', 2: 'teacher' });
  assert.equal(r.speakerConfidence, 'low');
  assert.equal(r.method, 'talkTime');
  const stranger = d.labelClusters({ clusters, teacherProfile: d.normalize([0, 0, 0, 1]) });
  assert.equal(stranger.method, 'talkTime');
  assert.equal(stranger.speakers[1], 'teacher');
});

test('labels: nothing heard → no speakers', () => {
  assert.deepEqual(d.labelClusters({ clusters: [] }), { speakers: {}, speakerConfidence: 'low', method: 'none', scores: {} });
});

test('chunks: one speaker each, close speech joined, padding never crosses into the other speaker', () => {
  const turns = [
    { startMs: 1000, endMs: 4000, cluster: 1 },
    { startMs: 4500, endMs: 6000, cluster: 1 },
    { startMs: 5800, endMs: 9000, cluster: 0 }, // starts inside the teacher's turn (overlap)
    { startMs: 9100, endMs: 9200, cluster: 1 }, // 100 ms: dropped
    { startMs: 20000, endMs: 22000, cluster: 1 },
  ];
  const chunks = d.speakerChunks(turns, { 0: 'student', 1: 'teacher' }, { totalMs: 21000 });
  assert.deepEqual(chunks, [
    { speaker: 'teacher', startMs: 850, endMs: 6000 },
    { speaker: 'student', startMs: 6000, endMs: 9150 },
    { speaker: 'teacher', startMs: 19850, endMs: 21000 },
  ]);
  // a long monologue is cut at maxMs
  const long = d.speakerChunks([{ startMs: 0, endMs: 20000, cluster: 0 }, { startMs: 20500, endMs: 40000, cluster: 0 }], { 0: 'teacher' }, { maxMs: 25000, padMs: 0 });
  assert.equal(long.length, 2);
});

test('sample pieces: the longest turns of one cluster, at most maxMs; only short turns → all if enough', () => {
  const turns = [
    { startMs: 0, endMs: 500, cluster: 0 }, { startMs: 1000, endMs: 4000, cluster: 0 },
    { startMs: 5000, endMs: 7000, cluster: 0 }, { startMs: 8000, endMs: 9000, cluster: 1 },
    { startMs: 10000, endMs: 10400, cluster: 2 }, { startMs: 11000, endMs: 11500, cluster: 2 },
  ];
  assert.deepEqual(d.clusterSamplePieces(turns, 0, { maxMs: 4000 }).map((t) => t.startMs), [1000, 5000]);
  assert.equal(d.clusterSamplePieces(turns, 2).length, 2);
  assert.equal(d.clusterSamplePieces(turns, 2, { minMs: 2000 }).length, 0);
});

test('recording summary: parts by file, a redone part replaces its note, the worst confidence wins', () => {
  const first = d.diarizationSummary(null, [{ path: 'a/room_001.webm', startMs: 300000, speakerConfidence: 'high' }, { path: 'a/room_000.webm', startMs: 0, speakerConfidence: 'high' }], 'm.onnx');
  assert.equal(first.speakerConfidence, 'high');
  assert.deepEqual(first.parts.map((p) => p.path), ['a/room_000.webm', 'a/room_001.webm']);
  const second = d.diarizationSummary(first, [{ path: 'a/room_002.webm', startMs: 600000, speakerConfidence: 'low' }], 'm.onnx');
  assert.equal(second.speakerConfidence, 'low');
  assert.equal(second.parts.length, 3);
  const redone = d.diarizationSummary(second, [{ path: 'a/room_002.webm', startMs: 600000, speakerConfidence: 'none' }], 'm.onnx');
  assert.equal(redone.parts.length, 3);
  assert.equal(redone.speakerConfidence, 'none');
  assert.equal(d.worseConfidence('high', 'low'), 'low');
  assert.equal(d.worseConfidence(null, 'high'), 'high');
});

test('part note: talk time per speaker in ms, no audio or text', () => {
  const note = d.partNote({ method: 'profile', speakerConfidence: 'high', clusters: [{}, {}], scores: { 0: 0.8, 1: 0.1 } },
    [{ speaker: 'teacher', startMs: 0, endMs: 3000 }, { speaker: 'student', startMs: 3000, endMs: 4000 }]);
  assert.deepEqual(note, { method: 'profile', speakerConfidence: 'high', clusters: 2, teacherMs: 3000, studentMs: 1000, bestScore: 0.8 });
});

test('summary prompt: undivided room speech is „Klass”, never the learner', () => {
  const p = summaryPrompt([{ speaker: 'room', startMs: 0, text: 'Tere kõigile' }, { speaker: 'student', startMs: 2000, text: 'Tere' }]);
  assert.match(p, /Klass: Tere kõigile/);
  assert.match(p, /«Klass»/);
  assert.doesNotMatch(summaryPrompt([{ speaker: 'student', startMs: 0, text: 'Tere' }]), /«Klass»/);
});

test('diarizationAvailable is false when the model files are missing', () => {
  assert.equal(d.diarizationAvailable(() => false), false);
});
