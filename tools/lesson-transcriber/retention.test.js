'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { clipKeepDays, isKeptClip, retentionStep, keptFiles, strippedLines, analysisMarks, CLIP_KEEP_DAYS_DEFAULT } = require('./retention');
const { needsClip } = require('./studentClip');

const DAY = 24 * 60 * 60 * 1000;
const now = Date.parse('2026-12-20T12:00:00Z');
const ago = (days) => new Date(now - days * DAY).toISOString();
const rec = (days, extra = {}) => ({ studentId: 'st-1', endedAt: ago(days), ...extra });

test('short learner files are recognised by name; the full audio is not', () => {
  assert.equal(isKeptClip('lessonRecordings/abc_1/live-000012-63500.webm'), true);
  assert.equal(isKeptClip('live-000001-0.m4a'), true);
  assert.equal(isKeptClip('lessonRecordings/abc_1/live-lines.json'), true);
  assert.equal(isKeptClip('lessonRecordings/abc_1/student-clip.m4a'), true);
  for (const name of ['lessonRecordings/abc_1/teacher_000.webm', 'student_001.webm', 'room_000.webm', 'teacher-review.json', 'live-x.webm', 'Mari-live-000001-0.webm']) {
    assert.equal(isKeptClip(name), false, name);
  }
});

test('CLIP_KEEP_DAYS: 5 years by default, never shorter than the 60 audio days', () => {
  assert.equal(CLIP_KEEP_DAYS_DEFAULT, 1825);
  assert.equal(clipKeepDays(undefined), 1825);
  assert.equal(clipKeepDays('abc'), 1825);
  assert.equal(clipKeepDays('30'), 1825);
  assert.equal(clipKeepDays('365'), 365);
});

test('the full audio goes after 60 days, the training files stay (card unset = the contract)', () => {
  assert.equal(retentionStep(rec(59), { now }), 'none');
  assert.equal(retentionStep(rec(61), { now }), 'audio');
  assert.equal(retentionStep(rec(61), { now, consent: true }), 'audio');
  assert.equal(retentionStep(rec(61, { audioDeletedAt: ago(1), clipsKept: true }), { now }), 'none');
  assert.equal(retentionStep(rec(1824, { audioDeletedAt: ago(1), clipsKept: true }), { now }), 'none');
});

test('the kept files go after CLIP_KEEP_DAYS', () => {
  assert.equal(retentionStep(rec(1826, { audioDeletedAt: ago(1700), clipsKept: true }), { now }), 'clips');
  assert.equal(retentionStep(rec(400, { audioDeletedAt: ago(300), clipsKept: true }), { now, clipDays: 365 }), 'clips');
  assert.equal(retentionStep(rec(1826, { audioDeletedAt: ago(1700), clipsKept: true, clipsDeletedAt: ago(1) }), { now }), 'none');
  assert.equal(retentionStep(rec(2000), { now }), 'all'); // first cleaned after the clip time: everything at once
});

test('„Ei salvesta” (false): the short files go at the next run, the full audio at its 60 days', () => {
  assert.equal(retentionStep(rec(3), { now, consent: false }), 'clipsNow');
  assert.equal(retentionStep(rec(3, { clipsDeletedAt: ago(0) }), { now, consent: false }), 'none');
  assert.equal(retentionStep(rec(61, { clipsDeletedAt: ago(50) }), { now, consent: false }), 'all');
  assert.equal(retentionStep(rec(61), { now, consent: false }), 'all');
  assert.equal(retentionStep(rec(100, { audioDeletedAt: ago(40), clipsKept: true }), { now, consent: false }), 'clips');
  // no clip is cut again after that
  assert.equal(needsClip({ status: 'done', startedAt: ago(3), clipsDeletedAt: ago(0) }, now), false);
});

test('orphans (no learner, card gone) get no long retention', () => {
  assert.equal(retentionStep(rec(61, { studentId: '' }), { now }), 'all');
  assert.equal(retentionStep(rec(61), { now, consent: null }), 'all');
  assert.equal(retentionStep(rec(30), { now, consent: null }), 'none'); // the 60 days themselves are unchanged
  assert.equal(retentionStep(rec(100, { audioDeletedAt: ago(40), clipsKept: true }), { now, consent: null }), 'clips');
});

test('folders deleted whole before clips were kept are left alone', () => {
  assert.equal(retentionStep(rec(100, { audioDeletedAt: ago(40) }), { now }), 'none');
  assert.equal(retentionStep(rec(100, { audioDeletedAt: ago(40) }), { now, consent: false }), 'none');
  assert.equal(retentionStep({ studentId: 'st-1' }, { now }), 'none');
});

test('only files with a flagged error or a teacher action are kept; live-lines keeps only their lines', () => {
  const files = ['p/teacher_000.webm', 'p/live-000001-1000.webm', 'p/live-000002-5000.webm', 'p/live-000003-9000.webm', 'p/live-000004-14000.webm', 'p/live-lines.json', 'p/student-clip.m4a'];
  const lines = [
    { seq: 1, audio: 'live-000001-1000.webm', startMs: 1000, endMs: 4500, text: 'mina lähe kooli', errors: [{ from: 1, to: 2, fix: 'lähen' }] },
    { seq: 2, audio: 'live-000002-5000.webm', startMs: 5000, endMs: 8000, text: 'tere', errors: [] },
    { seq: 3, audio: 'live-000003-9000.webm', startMs: 9000, endMs: 13000, text: 'ma elan Tallinnas', errors: [] },
    { seq: 4, audio: 'live-000004-14000.webm', startMs: 14000, endMs: 17000, text: 'jah', errors: [] },
  ];
  // a teacher moment at 9 s (inside file 3); an analysis error at 30 s (outside every file)
  const keep = keptFiles({ files, lines, marksMs: [9000, 30000], clip: { fromMs: 20000, toMs: 40000 } });
  assert.deepEqual([...keep].sort(), ['live-000001-1000.webm', 'live-000003-9000.webm', 'student-clip.m4a']);
  assert.deepEqual(strippedLines(lines, keep).map((l) => l.seq), [1, 3]);
  // nothing flagged → nothing kept
  assert.equal(keptFiles({ files, lines: lines.map((l) => ({ ...l, errors: [] })), marksMs: [] }).size, 0);
  // a correction at the start of the last file (no line for it): the file runs 10 s
  assert.deepEqual([...keptFiles({ files: ['live-000009-60000.webm'], marksMs: [65000] })], ['live-000009-60000.webm']);
});

test('analysis errors count only on a single-part recording timeline', () => {
  assert.deepEqual(analysisMarks({ analysis: { errors: [{ startMs: 1200 }, { startMs: 'x' }] } }), [1200]);
  assert.deepEqual(analysisMarks({ analysis: { parts: ['a', 'b'], errors: [{ startMs: 1200 }] } }), []);
  assert.deepEqual(analysisMarks({ analysis: { partOf: 'a' } }), []);
  assert.deepEqual(analysisMarks({}), []);
});
