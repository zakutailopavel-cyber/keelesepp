'use strict';
// fluency-backfill.js: which lessons get `analysis.profile.fluency` (fictional records only)
const test = require('node:test');
const assert = require('node:assert/strict');
const { isCandidate, brief, parseArgs, FLUENCY_VERSION } = require('./fluency-backfill');
const { profileLines } = require('./speechProfile');

const NOW = Date.parse('2026-12-20T12:00:00Z');
const rec = (over = {}) => ({ id: 'r1', language: 'et', startedAt: '2026-12-18T10:00:00Z',
  analysis: { parts: ['r1'], analyzedAt: 'x', profile: { version: 2 } }, ...over });

test('a profiled Estonian first part in the window without fluency is a candidate', () => {
  assert.equal(isCandidate(rec(), { now: NOW, days: 3 }), true);
  assert.equal(isCandidate(rec({ startedAt: '2026-12-10T10:00:00Z' }), { now: NOW, days: 3 }), false);
  assert.equal(isCandidate(rec({ language: 'en' }), { now: NOW }), false);
  assert.equal(isCandidate(rec({ analysis: { parts: ['r0', 'r1'], profile: { version: 2 } } }), { now: NOW }), false);
  assert.equal(isCandidate(rec({ analysis: { parts: ['r1'] } }), { now: NOW }), false);
});

test('the current fluency version is skipped unless forced', () => {
  const done = rec({ analysis: { parts: ['r1'], profile: { version: 2, fluency: { version: FLUENCY_VERSION } } } });
  assert.equal(isCandidate(done, { now: NOW }), false);
  assert.equal(isCandidate(done, { now: NOW, force: true }), true);
});

test('args and brief', () => {
  assert.deepEqual(parseArgs(['--write', '--days', '3']), { write: true, force: false, limit: Infinity, id: '', days: 3 });
  assert.equal(brief(null), null);
  assert.deepEqual(brief({ timedLines: 4, speechSec: 70, artRate: 3.1, mlr: 4.2, midPer100: 5, endPer100: 3, mattr: 0.7, efc: 60, coverage: 80, subShare: 20 }),
    { timed: 4, sec: 70, art: 3.1, mlr: 4.2, mid: 5, end: 3, mattr: 0.7, efc: 60, cov: 80, sub: 20 });
});

test('profileLines passes the learner line word times to profile.py', () => {
  const out = profileLines([{ speaker: 'student', text: 'Ma elan Tartus.', startMs: 1000, lang: 'et', wordMs: [0, 200, 250, 500, 600, 900] },
    { speaker: 'student', text: 'Ma töötan koolis.', startMs: 3000, lang: 'et' }], 'et');
  assert.deepEqual(out[0].wordMs, [0, 200, 250, 500, 600, 900]);
  assert.equal('wordMs' in out[1], false);
});
