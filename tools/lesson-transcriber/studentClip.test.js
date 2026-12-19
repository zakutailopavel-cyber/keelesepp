'use strict';
// Fictional data only (the repository is public).
const test = require('node:test');
const assert = require('node:assert/strict');
const { planStudentClip, concatArgs, needsClip, learnerLines, CLIP_MAX_MS } = require('./studentClip');

const MIN = 60000;
const live = (transcript, extra = {}) => ({
  language: 'et',
  segments: [
    { path: 'lessonRecordings/r1/teacher-0.webm', track: 'teacher', startMs: 0, durationMs: 5 * MIN },
    { path: 'lessonRecordings/r1/student-0.webm', track: 'student', startMs: 0, durationMs: 5 * MIN },
    { path: 'lessonRecordings/r1/student-1.webm', track: 'student', startMs: 5 * MIN, durationMs: 5 * MIN },
  ],
  transcript,
  ...extra,
});
const line = (speaker, startMs, endMs, text, more = {}) => ({ speaker, startMs, endMs, text, ...more });

test('learnerLines: the learner only, the lesson language, three words or more', () => {
  const lines = learnerLines([
    line('teacher', 0, 3000, 'Mida sa eile tegid?'),
    line('student', 3000, 6000, 'Ma käisin poes eile.'),
    line('student', 6000, 7000, 'Jah.'),
    line('student', 7000, 9000, 'Я не знаю как сказать', { lang: 'ru' }),
    line('student', 9000, 12000, 'I went to the shop', { english: true }),
  ]);
  assert.deepEqual(lines.map((l) => l.text), ['Ma käisin poes eile.']);
});

test('planStudentClip: the last learner lines up to 20 s, in lesson order, from the learner track', () => {
  const plan = planStudentClip(live([
    line('student', 60000, 66000, 'Ma elan Tartus oma perega.'),
    line('teacher', 66000, 70000, 'Väga hea, ja kus sa töötad?'),
    line('student', 6 * MIN, 6 * MIN + 8000, 'Ma töötan koolis õpetajana juba kaks aastat.'),
    line('student', 7 * MIN, 7 * MIN + 9000, 'Eile ma käisin kinos ja vaatasin uut filmi.'),
    line('teacher', 8 * MIN, 8 * MIN + 2000, 'Head aega!'),
  ]));
  assert.ok(plan);
  assert.ok(plan.ms <= CLIP_MAX_MS && plan.ms >= 17000, `ms ${plan.ms}`);
  assert.deepEqual(plan.pieces.map((p) => p.path), ['lessonRecordings/r1/student-0.webm', 'lessonRecordings/r1/student-1.webm', 'lessonRecordings/r1/student-1.webm']);
  // in the second file the times are counted from that file's start
  assert.equal(plan.pieces[1].fromSec, 60 - 0.15);
  assert.ok(plan.pieces.every((p) => p.toSec > p.fromSec));
  assert.ok(plan.fromMs < plan.toMs);
});

test('planStudentClip: word times tighten a piece; a long line gives only its beginning', () => {
  const plan = planStudentClip(live([
    line('student', 10000, 50000, 'Ma räägin väga pikalt oma suvest ja reisist.', { wordMs: [2000, 2500, 2600, 38000] }),
  ]));
  assert.equal(plan.pieces.length, 1);
  assert.equal(plan.pieces[0].startMs, 12000 - 150);
  assert.equal(plan.ms, CLIP_MAX_MS);
});

test('planStudentClip: a classroom lesson uses the room track, only lines marked student', () => {
  const rec = { language: 'et', segments: [{ path: 'lessonRecordings/c1/room-0.webm', track: 'room', startMs: 0, durationMs: 5 * MIN }],
    transcript: [line('room', 0, 9000, 'Keegi räägib siin midagi.'), line('student', 10000, 16000, 'Minu nimi on Mari ja ma olen õpilane.')] };
  const plan = planStudentClip(rec);
  assert.equal(plan.pieces.length, 1);
  assert.equal(plan.pieces[0].path, 'lessonRecordings/c1/room-0.webm');
  assert.equal(planStudentClip({ ...rec, speakerConfidence: 'low' }), null, 'voices not surely apart');
});

test('planStudentClip: nothing when the audio is deleted, no learner track or too little speech', () => {
  const lines = [line('student', 1000, 9000, 'Ma käisin eile poes.')];
  assert.equal(planStudentClip(live(lines, { audioDeletedAt: '2026-12-01T00:00:00Z' })), null);
  assert.equal(planStudentClip({ ...live(lines), segments: [{ path: 'x', track: 'teacher', startMs: 0, durationMs: MIN }] }), null);
  assert.equal(planStudentClip(live([line('student', 1000, 2000, 'Ma olen siin.')])), null);
  assert.equal(planStudentClip(null), null);
});

test('concatArgs: every piece an input, one AAC output', () => {
  const args = concatArgs(['a.wav', 'b.wav'], 'out.m4a');
  assert.deepEqual(args.filter((a, i) => args[i - 1] === '-i'), ['a.wav', 'b.wav']);
  assert.ok(args.includes('[0:a][1:a]concat=n=2:v=0:a=1[a]'));
  assert.equal(args.at(-1), 'out.m4a');
});

test('needsClip: a done lesson of the last 60 days without a clip', () => {
  const now = Date.parse('2026-12-18T12:00:00Z');
  assert.equal(needsClip({ status: 'done', startedAt: '2026-12-10T10:00:00Z' }, now), true);
  assert.equal(needsClip({ status: 'done', startedAt: '2026-12-10T10:00:00Z', studentClip: { none: true } }, now), false);
  assert.equal(needsClip({ status: 'done', startedAt: '2026-09-01T10:00:00Z' }, now), false);
  assert.equal(needsClip({ status: 'uploaded', startedAt: '2026-12-10T10:00:00Z' }, now), false);
  assert.equal(needsClip({ status: 'done', startedAt: '2026-12-10T10:00:00Z', audioDeletedAt: 'x' }, now), false);
});
