'use strict';
// Fictional data only (the repository is public). No Firestore: a small fake with transactions.
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseArgs, isCandidate, backfillOne } = require('./profile-backfill');

const v1 = { version: 1, words: 120, sentenceLength: { avg: 3.1 }, caseKinds: 9, tenseKinds: 3, vocabulary: { levels: { '—': 100 } } };
const v2 = { version: 2, words: 100, sentenceLength: { avg: 5.2 }, caseKinds: 6, tenseKinds: 2, vocabulary: { levels: { A1: 80, A2: 10 }, aboveA1: 11.1 }, readAloud: { sentences: 3 } };

function fakeDb(docs) {
  const store = new Map(Object.entries(JSON.parse(JSON.stringify(docs))));
  const ref = (id) => ({ id, get: async () => snap(id) });
  const snap = (id) => ({ id, exists: store.has(id), data: () => JSON.parse(JSON.stringify(store.get(id))), get: (k) => store.get(id)?.[k], ref: ref(id) });
  const setPath = (obj, p, v) => { const ks = p.split('.'); let o = obj; ks.slice(0, -1).forEach((k) => { o[k] = o[k] || {}; o = o[k]; }); o[ks[ks.length - 1]] = v; };
  return {
    store,
    collection: (name) => (name === 'lessonRecordings' ? { doc: ref } : name === 'liveLessonInvitations'
      ? { doc: () => ({ get: async () => ({ exists: false, get: () => undefined }) }) }
      : { where: () => ({ get: async () => ({ docs: [] }) }) }),
    runTransaction: async (fn) => fn({ get: async (r) => snap(r.id), update: (r, data) => { const d = store.get(r.id); for (const [k, v] of Object.entries(data)) setPath(d, k, v); } }),
  };
}

const lesson = () => ({
  'inv1_1': { status: 'done', language: 'et', studentId: 's1', invitationId: 'inv1', startedAt: '2026-12-01T10:00:00Z',
    transcript: [{ speaker: 'student', startMs: 0, text: 'Ma elan Tartus.' }],
    analysis: { version: 7, parts: ['inv1_1'], analyzedAt: '2026-12-01T12:00:00Z', errors: [{ said: 'x', corrected: 'y' }], summary: { kokkuvote: 'ok' }, profile: v1 } },
});

test('parseArgs: dry run by default', () => {
  assert.deepEqual(parseArgs([]), { write: false, force: false, limit: Infinity, id: '' });
  assert.equal(parseArgs(['--write', '--limit', '5']).limit, 5);
});

test('isCandidate: first part, Estonian, analysed, profile older than v2', () => {
  const rec = { id: 'a', language: 'et', analysis: { parts: ['a'], profile: v1 } };
  assert.equal(isCandidate(rec), true);
  assert.equal(isCandidate({ ...rec, analysis: { parts: ['b', 'a'] } }), false);
  assert.equal(isCandidate({ ...rec, language: 'en' }), false);
  assert.equal(isCandidate({ ...rec, analysis: { parts: ['a'], error: 'x' } }), false);
  assert.equal(isCandidate({ ...rec, analysis: { parts: ['a'], profile: v2 } }), false);
  assert.equal(isCandidate({ ...rec, analysis: { parts: ['a'], profile: v2 } }, { force: true }), true);
  assert.equal(isCandidate({ ...rec, analysis: { parts: ['a'] } }), true); // no profile yet
});

test('dry run writes nothing', async () => {
  const db = fakeDb(lesson());
  const r = await backfillOne(db, { id: 'inv1_1', ...db.store.get('inv1_1') }, { compute: async () => v2 });
  assert.equal(r.result, 'dry-run');
  assert.equal(r.old.v, 1); assert.equal(r.next.v, 2); assert.equal(r.old.aboveA1, null);
  assert.deepEqual(db.store.get('inv1_1').analysis.profile, v1);
});

test('write replaces only analysis.profile and keeps the old one in the backup', async () => {
  const db = fakeDb(lesson());
  const before = JSON.parse(JSON.stringify(db.store.get('inv1_1')));
  const backups = [];
  const r = await backfillOne(db, { id: 'inv1_1', ...before }, { write: true, compute: async () => v2, backup: (row) => backups.push(row) });
  assert.equal(r.result, 'written');
  const after = db.store.get('inv1_1');
  assert.equal(after.analysis.profile.version, 2);
  assert.equal(after.analysis.profile.replacedVersion, 1);
  assert.ok(after.analysis.profile.backfilledAt);
  const { profile: _p, ...restAfter } = after.analysis;
  const { profile: _q, ...restBefore } = before.analysis;
  assert.deepEqual(restAfter, restBefore);
  assert.deepEqual(after.transcript, before.transcript);
  assert.deepEqual(backups[0].old, v1);
});

test('a lesson analysed again meanwhile is not overwritten', async () => {
  const db = fakeDb(lesson());
  const rec = { id: 'inv1_1', ...db.store.get('inv1_1') };
  const compute = async () => { db.store.get('inv1_1').analysis.analyzedAt = '2026-12-09T01:00:00Z'; return v2; };
  const r = await backfillOne(db, rec, { write: true, compute });
  assert.equal(r.result, 'skip: analysed again meanwhile');
  assert.equal(db.store.get('inv1_1').analysis.profile.version, 1);
});

test('too little speech → skipped, nothing written', async () => {
  const db = fakeDb(lesson());
  const r = await backfillOne(db, { id: 'inv1_1', ...db.store.get('inv1_1') }, { write: true, compute: async () => null });
  assert.equal(r.result, 'skip: no profile');
  assert.equal(db.store.get('inv1_1').analysis.profile.version, 1);
});
