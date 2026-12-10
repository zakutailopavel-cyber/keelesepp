'use strict';
// Fictional assignments only (Mari Tamm style data): no real learner text in the repository.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const W = require('./writing_profiles');

const LONG = Array.from({ length: 12 }, () => 'Mina elan Tallinnas ja töötan koolis, sest mulle meeldib lastega rääkida.').join('\n');
const doc = (over = {}) => ({
  id: 'a1', status: 'done', subject: 'Eesti keel', lessonId: 'b1b2-020', completedAt: '2026-12-01T10:00:00Z',
  worksheetDoc: { blocks: [{ id: 'w1', type: 'writing' }, { id: 'g1', type: 'gap' }, { id: 'x1', type: 'examwriting' }] },
  answers: { 'w1:text': LONG, 'g1:0': LONG, 'x1:text': 'liiga lühike tekst' },
  ...over,
});
const fakeProfile = async () => ({ version: 2, engine: 'test', words: 120, statements: { words: 110 }, sentenceLength: { avg: 9.1 },
  subordinate: { share: 30 }, caseKinds: 7, tenseKinds: 2, errorsPer100: 4.2, vocabulary: { aboveA1: 20 },
  info: { lexB1Share: 18.5, b2Connectors: 0.4 }, errors: [{ kind: 'v2', count: 2, examples: [{ said: 'Täna mina lähen' }] }], examples: [{ text: 'Mina elan Tallinnas.' }] });

test('writingTexts: only free-text blocks of ≥ 80 words in handed-in Estonian work', () => {
  const t = W.writingTexts(doc());
  assert.deepEqual(t.map((x) => [x.key, x.type, x.timed]), [['w1:text', 'writing', false]]);
  assert.equal(t[0].words >= 80, true);
  assert.deepEqual(W.writingTexts(doc({ status: 'in_progress' })), []); // work in progress is never touched
  assert.deepEqual(W.writingTexts(doc({ subject: 'Inglise keel' })), []);
  assert.deepEqual(W.writingTexts(doc({ answers: { 'w1:text': 'I live in Tallinn and I work at a school because I like children. '.repeat(10) } })), []);
});

test('timed work: an exam worksheet or an examwriting block', () => {
  assert.equal(W.writingTexts(doc({ lessonId: 'b2-proovieksam-kirjutamine-01' }))[0].timed, true);
  assert.equal(W.writingTexts(doc({ answers: { 'x1:text': LONG } }))[0].timed, true);
  assert.equal(W.timedWork({ lessonTitle: 'Kirjand: autod kesklinnas' }), false);
});

test('blockTypes reads worksheetDoc, older copies worksheetData', () => {
  assert.deepEqual(W.blockTypes({ worksheetData: { blocks: [{ id: 'b', type: 'guidedletter' }] } }), { b: 'guidedletter' });
});

test('buildWritingProfile keeps only numbers (no sentences) and a stable hash', async () => {
  const wp = await W.buildWritingProfile(doc(), { profile: fakeProfile, now: new Date('2026-12-09T00:00:00Z') });
  assert.equal(wp.version, W.WRITING_VERSION);
  assert.equal(wp.texts.length, 1);
  assert.deepEqual(wp.texts[0].m, { words: 120, stw: 110, len: 9.1, sub: 30, cas: 7, ten: 2, err: 4.2, voc: 20, lexB1: 18.5, conn: 0.4, errKinds: { v2: 2 } });
  assert.doesNotMatch(JSON.stringify(wp), /Tallinnas|Täna mina/);
  assert.equal(wp.hash, W.textsHash(W.writingTexts(doc())));
  assert.equal(await W.buildWritingProfile(doc({ answers: {} }), { profile: fakeProfile }), null);
});

function fakeDb(docs) {
  const store = new Map(docs.map((d) => [d.id, { ...d }]));
  const writes = [];
  const ref = (id) => ({ id, get: async () => ({ id, exists: store.has(id), data: () => store.get(id) }) });
  return {
    store, writes,
    collection: () => ({
      where: (f, op, v) => ({ select: () => ({ get: async () => ({ docs: [...store.values()].filter((d) => d[f] === v).map((d) => ({ id: d.id, data: () => d })) }) }) }),
      doc: ref,
    }),
    runTransaction: async (fn) => fn({ get: (r) => r.get(), update: (r, patch) => { writes.push({ id: r.id, patch }); store.set(r.id, { ...store.get(r.id), ...patch }); } }),
  };
}

test('work: dry run writes nothing; --write writes only writingProfile, guarded', async () => {
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp-test-'));
  const db = fakeDb([doc(), doc({ id: 'a2', status: 'in_progress' }), doc({ id: 'a3', answers: {} })]);
  const dry = await W.work(db, { profile: fakeProfile, stateDir });
  assert.deepEqual(dry.map((r) => [r.id, r.result]), [['a1', 'dry-run'], ['a3', 'no texts']]);
  assert.equal(db.writes.length, 0);
  assert.equal(fs.existsSync(path.join(stateDir, 'seen.json')), false);

  const wrote = await W.work(db, { write: true, profile: fakeProfile, stateDir });
  assert.deepEqual(wrote.map((r) => [r.id, r.result]), [['a1', 'written'], ['a3', 'no texts']]);
  assert.deepEqual(Object.keys(db.writes[0].patch), ['writingProfile']);
  // next day: nothing new to read (a1 has its profile, a3 is in the local seen list)
  assert.deepEqual(await W.work(db, { write: true, profile: fakeProfile, stateDir }), []);
});

test('work: texts changed between profile and write → skip', async () => {
  const stateDir = fs.mkdtempSync(path.join(os.tmpdir(), 'wp-test-'));
  const db = fakeDb([doc()]);
  const sneaky = async (t) => { db.store.set('a1', { ...db.store.get('a1'), answers: { 'w1:text': `${LONG}\nUus lause.` } }); return fakeProfile(t); };
  const res = await W.work(db, { write: true, profile: sneaky, stateDir });
  assert.equal(res[0].result, 'skip: texts changed');
  assert.equal(db.writes.length, 0);
});

test('needsLook: a work seen under an older profile version is profiled again', () => {
  const old = doc({ writingProfile: { version: W.WRITING_VERSION - 1, hash: 'x' } });
  assert.equal(W.needsLook(old, { a1: old.completedAt }), true); // the mark of a run before the version bump
  assert.equal(W.needsLook(old, { a1: W.seenMark(old) }), false);
});

test('parseArgs: dry run by default', () => {
  assert.deepEqual(W.parseArgs([]), { write: false, limit: Infinity, id: '' });
  assert.equal(W.parseArgs(['--write', '--limit', '5']).limit, 5);
});
