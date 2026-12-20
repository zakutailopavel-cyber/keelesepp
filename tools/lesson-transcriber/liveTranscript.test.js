'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { mergeLines, LINES_FILE, parseChunkName, chunkName, wordChanges, wholeChange, sentencesWithOffsets, lineErrors, joinLines, plan, createLiveWorker } = require('./liveTranscript');

test('chunk names: written and read back, other files ignored', () => {
  assert.equal(chunkName(12, 63500), 'live-000012-63500.webm');
  assert.deepEqual(parseChunkName('lessonRecordings/r1/live-000012-63500.webm'), { seq: 12, startMs: 63500, ext: 'webm' });
  assert.deepEqual(parseChunkName(chunkName(3, 1200.4, 'm4a')), { seq: 3, startMs: 1200, ext: 'm4a' });
  assert.equal(parseChunkName('student_003.webm'), null);
  assert.equal(parseChunkName('student-clip.m4a'), null);
  assert.equal(parseChunkName('live-1-2.mp3'), null);
});

test('wordChanges: a changed form, a missing word, an extra word, punctuation only', () => {
  assert.deepEqual(wordChanges('Eile ma lähen trenni pärast kooli.', 'Eile läksin ma trenni pärast kooli.'),
    [{ from: 1, to: 1, fix: 'läksin' }, { from: 2, to: 3, fix: '' }]);
  assert.deepEqual(wordChanges('Mul on vaja rohkem jooksma.', 'Mul on vaja rohkem joosta.'), [{ from: 4, to: 5, fix: 'joosta' }]);
  assert.deepEqual(wordChanges('Ma lähen kool', 'Ma lähen kooli'), [{ from: 2, to: 3, fix: 'kooli' }]);
  assert.deepEqual(wordChanges('ma tahan minna', 'Ma tahan minna.'), []);
  assert.deepEqual(wordChanges('ma tahan', 'ma tahan minna'), [{ from: 2, to: 2, fix: 'minna' }]);
});

test('sentencesWithOffsets keeps word indexes of the whole line', () => {
  assert.deepEqual(sentencesWithOffsets('Tere. Ma lähen kool. Jah'), [
    { text: 'Tere.', first: 0, n: 1 }, { text: 'Ma lähen kool.', first: 1, n: 3 }, { text: 'Jah', first: 4, n: 1 }]);
});

test('lineErrors: GEC per sentence, spans in line words, unsure carried, short / Russian sentences skipped', async () => {
  const asked = [];
  const gec = async (s) => { asked.push(s); return s.replace('jooksma', 'joosta').replace('kool.', 'kooli.'); };
  const r = await lineErrors('Jah. Mul on vaja rohkem jooksma. Ma lähen kool. Это сложно сказать.', { unsure: [8], gec });
  assert.deepEqual(asked, ['Mul on vaja rohkem jooksma.', 'Ma lähen kool.']);
  assert.equal(r.checked, 2);
  assert.deepEqual(r.errors.map(({ from, to, fix, unsure }) => ({ from, to, fix, unsure: Boolean(unsure) })), [
    // gecNoise: jooksma → joosta sounds alike, so it may be misheard → „kontrolli”
    { from: 5, to: 6, fix: 'joosta', unsure: true },
    { from: 8, to: 9, fix: 'kooli', unsure: true },
  ]);
});

test('lineErrors: a GEC failure or a rewrite is not an error', async () => {
  assert.deepEqual((await lineErrors('Ma lähen poodi.', { gec: async () => { throw new Error('down'); } })).errors, []);
  assert.deepEqual((await lineErrors('Esimene ma saan pood täna.', { gec: async () => 'Kust ma saaksin homme raamatu?' })).errors, []);
});

test('joinLines shifts unsure indexes', () => {
  assert.deepEqual(joinLines([{ text: 'Ma lähen', unsure: [1], endMs: 5 }, { text: 'kooli täna', unsure: [0], endMs: 9 }], 1),
    { text: 'Ma lähen kooli täna', unsure: [1, 2], endMs: 9 });
});

test('plan: newest lessons first (max 3), late files skipped, done ones ignored, oldest file first', () => {
  const now = 100000;
  const lessons = ['a', 'b', 'c', 'd'].map((id, i) => ({ id, startedAt: `2026-12-20T10:0${i}`, files: [{ name: chunkName(1, 0), createdMs: now - 1000 * (i + 1) }] }));
  lessons[3].files.push({ name: chunkName(0, 0), createdMs: now - 40000 }, { name: 'student_000.webm', createdMs: now });
  const p = plan(lessons, { now, done: new Set() });
  assert.deepEqual(p.lessons, ['d', 'c', 'b']);
  assert.deepEqual(p.work.map((w) => w.recordingId), ['d', 'c', 'b']);
  assert.deepEqual(p.skip.map((w) => [w.recordingId, w.seq]), [['d', 0]]);
  assert.equal(plan(lessons, { now, done: new Set([chunkName(1, 0)]) }).work.length, 0);
});

function fakeIo({ files = {}, lessons = [{ id: 'r1', teacherUid: 't1', language: 'et', startedAt: 'x' }], text = 'Ma lähen kool.' } = {}) {
  let clock = 50000;
  const writes = []; const deleted = [];
  return {
    writes, deleted, tick: (ms) => { clock += ms; },
    io: {
      now: () => clock,
      listLessons: async () => lessons,
      listFiles: async (id) => (files[id] || []).filter((f) => !deleted.includes(f.name)),
      transcribe: async (item) => { clock += 800; return text ? [{ text, startMs: item.startMs, endMs: item.startMs + 3000, unsure: [] }] : []; },
      gec: async (s) => { clock += 300; return s.replace('kool.', 'kooli.'); },
      writeLine: async (id, seq, data) => { writes.push({ id, seq, ...data }); },
      deleteFile: async (id, name) => { deleted.push(name); },
    },
  };
}

test('worker: a file → a checking line, then the done line with errors, file deleted, latency kept', async () => {
  const f = fakeIo({ files: { r1: [{ name: chunkName(4, 12000), createdMs: 49000 }] } });
  const w = createLiveWorker(f.io);
  const r = await w.step();
  assert.equal(r.worked, 1);
  assert.deepEqual(f.writes.map((x) => x.status), ['checking', 'done']);
  const last = f.writes[1];
  assert.equal(last.seq, 4); assert.equal(last.startMs, 12000); assert.equal(last.text, 'Ma lähen kool.');
  assert.deepEqual(last.errors, [{ from: 2, to: 3, fix: 'kooli', kind: 'vorm' }]);
  assert.equal(last.lagMs, 2100);
  assert.deepEqual(f.deleted, [chunkName(4, 12000)]);
  // listed again soon: nothing more to do
  f.tick(2000);
  assert.equal((await w.step()).worked, 0);
});

test('worker: late files are skipped with a marker line; silence writes nothing; English lessons ignored', async () => {
  const late = fakeIo({ files: { r1: [{ name: chunkName(1, 0), createdMs: 1000 }] } });
  await createLiveWorker(late.io).step();
  assert.deepEqual(late.writes.map((x) => x.status), ['skipped']);
  assert.deepEqual(late.deleted, [chunkName(1, 0)]);

  const quiet = fakeIo({ text: '', files: { r1: [{ name: chunkName(2, 0), createdMs: 49500 }] } });
  await createLiveWorker(quiet.io).step();
  assert.deepEqual(quiet.writes, []);
  assert.deepEqual(quiet.deleted, [chunkName(2, 0)]);

  const en = fakeIo({ lessons: [{ id: 'r1', language: 'en' }], files: { r1: [{ name: chunkName(2, 0), createdMs: 49500 }] } });
  await createLiveWorker(en.io).step();
  assert.deepEqual(en.writes, []);
});

test('worker: a lesson without live files is listed rarely', async () => {
  const f = fakeIo();
  let lists = 0;
  const listFiles = f.io.listFiles;
  f.io.listFiles = async (id) => { lists += 1; return listFiles(id); };
  const w = createLiveWorker(f.io, { idleListMs: 10000, activeListMs: 1500 });
  await w.step(); f.tick(2000); await w.step(); f.tick(9000); await w.step();
  assert.equal(lists, 2);
});

test('mergeLines: a line replaces its own seq, order kept, only the last lines stay', () => {
  let list = [];
  list = mergeLines(list, { seq: 2, status: 'checking' });
  list = mergeLines(list, { seq: 1, status: 'done' });
  list = mergeLines(list, { seq: 2, status: 'done' });
  assert.deepEqual(list, [{ seq: 1, status: 'done' }, { seq: 2, status: 'done' }]);
  assert.deepEqual(mergeLines(list, { seq: 3 }, 2).map((l) => l.seq), [2, 3]);
  // the lines file is never taken for an audio chunk
  assert.equal(parseChunkName(LINES_FILE), null);
});

test('a word-order fix is one span over the changed part', async () => {
  assert.deepEqual(wholeChange('Eile ma lähen trenni pärast kooli.', 'Eile läksin ma pärast kooli trenni.'),
    { from: 1, to: 6, fix: 'läksin ma pärast kooli trenni.' });
  const r = await lineErrors('Eile ma lähen trenni pärast kooli.', { gec: async () => 'Eile läksin ma pärast kooli trenni.' });
  assert.equal(r.errors.length, 1);
  assert.deepEqual([r.errors[0].from, r.errors[0].to], [1, 6]);
});
