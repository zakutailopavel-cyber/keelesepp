'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { clipKeepDays, isKeptClip, retentionStep, CLIP_KEEP_DAYS_DEFAULT } = require('./retention');

const DAY = 24 * 60 * 60 * 1000;
const now = Date.parse('2026-12-20T12:00:00Z');
const ago = (days) => new Date(now - days * DAY).toISOString();
const rec = (days, extra = {}) => ({ studentId: 'st-1', endedAt: ago(days), ...extra });

test('short learner clips are recognised by name; the full audio is not', () => {
  assert.equal(isKeptClip('lessonRecordings/abc_1/live-000012-63500.webm'), true);
  assert.equal(isKeptClip('live-000001-0.m4a'), true);
  assert.equal(isKeptClip('lessonRecordings/abc_1/live-lines.json'), true);
  assert.equal(isKeptClip('lessonRecordings/abc_1/student-clip.m4a'), true);
  for (const name of ['lessonRecordings/abc_1/segment-000.webm', 'lessonRecordings/abc_1/teacher-0.webm', 'student-0.webm', 'teacher-review.json', 'live-x.webm', 'Mari-live-000001-0.webm']) {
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

test('the full audio goes after 60 days, the clips stay (consent unset = the contract)', () => {
  assert.equal(retentionStep(rec(59), { now }), 'none');
  assert.equal(retentionStep(rec(61), { now }), 'audio');
  assert.equal(retentionStep(rec(61), { now, consent: true }), 'audio');
  assert.equal(retentionStep(rec(61, { audioDeletedAt: ago(1), clipsKept: true }), { now }), 'none');
  assert.equal(retentionStep(rec(1824, { audioDeletedAt: ago(1), clipsKept: true }), { now }), 'none');
});

test('the clips go after CLIP_KEEP_DAYS', () => {
  assert.equal(retentionStep(rec(1826, { audioDeletedAt: ago(1700), clipsKept: true }), { now }), 'clips');
  assert.equal(retentionStep(rec(400, { audioDeletedAt: ago(300), clipsKept: true }), { now, clipDays: 365 }), 'clips');
  assert.equal(retentionStep(rec(1826, { audioDeletedAt: ago(1700), clipsKept: true, clipsDeletedAt: ago(1) }), { now }), 'none');
  // a lesson first cleaned after the clip time: everything at once
  assert.equal(retentionStep(rec(2000), { now }), 'all');
});

test('recordingConsent === false or no learner: nothing is kept', () => {
  assert.equal(retentionStep(rec(61), { now, consent: false }), 'all');
  assert.equal(retentionStep(rec(61, { studentId: '' }), { now }), 'all');
  assert.equal(retentionStep(rec(30), { now, consent: false }), 'none'); // the 60-day rule itself is unchanged
  assert.equal(retentionStep(rec(100, { audioDeletedAt: ago(40), clipsKept: true }), { now, consent: false }), 'clips');
});

test('folders deleted whole before clips were kept are left alone', () => {
  assert.equal(retentionStep(rec(100, { audioDeletedAt: ago(40) }), { now }), 'none');
  assert.equal(retentionStep(rec(100, { audioDeletedAt: ago(40) }), { now, consent: false }), 'none');
  assert.equal(retentionStep({ studentId: 'st-1' }, { now }), 'none');
});
