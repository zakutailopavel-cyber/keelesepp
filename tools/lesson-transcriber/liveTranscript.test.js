'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { LIST_BACK, mergeLines, LINES_FILE, parseChunkName, chunkName, wordChanges, wholeChange, sentencesWithOffsets, lineErrors, joinLines, plan, createLiveWorker } = require('./liveTranscript');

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
  const writes = []; const listed = [];
  return {
    writes, listed, files, tick: (ms) => { clock += ms; },
    io: {
      now: () => clock,
      listLessons: async () => lessons,
      // like GCS startOffset: names from `live-<fromSeq>-` on (the kept files stay in the folder)
      listFiles: async (id, { fromSeq = 0 } = {}) => { listed.push(fromSeq); return (files[id] || []).filter((f) => f.name >= chunkName(fromSeq, 0).replace(/-0\.webm$/, '-')); },
      transcribe: async (item) => { clock += 800; return text ? [{ text, startMs: item.startMs + 400, endMs: item.startMs + 3000, unsure: [] }] : []; },
      gec: async (s) => { clock += 300; return s.replace('kool.', 'kooli.'); },
      writeLine: async (id, seq, data) => { writes.push({ id, seq, ...data }); },
    },
  };
}

test('worker: a file → a checking line, then the done line with errors and its kept audio file, latency kept', async () => {
  const f = fakeIo({ files: { r1: [{ name: chunkName(4, 12000), createdMs: 49000 }] } });
  const w = createLiveWorker(f.io);
  const r = await w.step();
  assert.equal(r.worked, 1);
  assert.deepEqual(f.writes.map((x) => x.status), ['checking', 'done']);
  const last = f.writes[1];
  assert.equal(last.seq, 4); assert.equal(last.startMs, 12000); assert.equal(last.text, 'Ma lähen kool.');
  assert.deepEqual(last.errors, [{ from: 2, to: 3, fix: 'kooli', kind: 'vorm' }]);
  assert.equal(last.lagMs, 2100);
  assert.equal(last.audio, chunkName(4, 12000));
  assert.equal(last.audioOffsetMs, 400);
  // the file is kept; listed again soon: nothing more to do, the listing starts near the newest handled seq
  f.tick(2000);
  assert.equal((await w.step()).worked, 0);
  assert.deepEqual(f.listed, [0, 0]);
  assert.equal(f.writes.length, 2);
});

test('worker: late files are skipped with a marker line; silence writes nothing; English lessons ignored', async () => {
  const late = fakeIo({ files: { r1: [{ name: chunkName(1, 0), createdMs: 1000 }] } });
  await createLiveWorker(late.io).step();
  assert.deepEqual(late.writes.map((x) => x.status), ['skipped']);
  assert.equal(late.writes[0].audio, chunkName(1, 0)); // the late file is kept too

  const quiet = fakeIo({ text: '', files: { r1: [{ name: chunkName(2, 0), createdMs: 49500 }] } });
  await createLiveWorker(quiet.io).step();
  assert.deepEqual(quiet.writes, []);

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

test('worker: kept files are not redone — later listings start near the newest seq, a restart reads live-lines.json', async () => {
  const names = Array.from({ length: 30 }, (_, i) => chunkName(i, i * 4000));
  const f = fakeIo({ files: { r1: names.map((name) => ({ name, createdMs: 49900 })) } });
  const w = createLiveWorker(f.io, { maxLagMs: 1e9 });
  await w.step();
  assert.equal(f.writes.filter((x) => x.status === 'done').length, 30);
  f.files.r1.push({ name: chunkName(30, 120000), createdMs: 60000 });
  f.tick(2000);
  assert.equal((await w.step()).worked, 1);
  assert.equal(f.listed.at(-1), 29 - LIST_BACK);

  // a new worker (the Mac restarted): seqs 0–29 are already lines, only 30 is new; nothing is marked „skipped”
  const again = fakeIo({ files: { r1: [...f.files.r1] } });
  again.io.handledSeqs = async () => Array.from({ length: 30 }, (_, i) => i);
  await createLiveWorker(again.io).step();
  assert.deepEqual(again.writes.map((x) => [x.seq, x.status]), [[30, 'checking'], [30, 'done']]);
  assert.equal(again.listed[0], 29 - LIST_BACK);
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

// ── Abiline v2 (2026-12-21) ──
const { checkLine, linesFiles, createSaver, ARCHIVE_FILE } = require('./liveTranscript');

test('checkLine: Russian and read-aloud lines skip the GEC; a lone fragment waits; a glued file checks both together', async () => {
  const asked = [];
  const gec = async (s) => { asked.push(s); return s.replace('ei tahavad', 'ei taha').replace('aega või väga', 'aega, väga'); };
  assert.equal((await checkLine({ seq: 1, startMs: 0, endMs: 1000, text: 'Nii zda, što kohan.' }, null, { gec })).line.filter, 'foreign');
  assert.equal((await checkLine({ seq: 1, startMs: 0, endMs: 1000, text: 'Noortel oodatakse üha enam.' }, null, { gec, isRead: () => true })).line.filter, 'reading');
  const frag = await checkLine({ seq: 1, startMs: 0, endMs: 1000, text: 'Nad ei.' }, null, { gec });
  assert.equal(frag.line.filter, 'fragment');
  assert.deepEqual(asked, []);
  // the previous file ended in the middle of the sentence: the error is found on the glued text, shown on this line
  const r = await checkLine({ seq: 2, startMs: 1500, endMs: 3000, text: '. Tahavad töötada.', unsure: [] }, frag.line, { gec: async (s) => { asked.push(s); return s.replace('ei tahavad', 'ei taha'); } });
  assert.deepEqual(asked, ['Nad ei tahavad töötada.']);
  assert.equal(r.line.glued, true);
  assert.equal(r.line.filter, '');
  // „. Tahavad” — the leading „.” stays in the line's words: the span is word 1
  assert.deepEqual(r.line.errors.map(({ from, to, fix }) => ({ from, to, fix })), [{ from: 1, to: 2, fix: 'taha' }]);
  // the previous line's „extra word at the cut” goes once the sentence is seen whole
  const prev = { seq: 4, startMs: 0, endMs: 2000, text: 'Meil ei ole vaba aega või.', errors: [{ from: 5, to: 6, fix: '', kind: 'liigne sõna' }], filter: '' };
  const g = await checkLine({ seq: 5, startMs: 2600, endMs: 4000, text: 'Väga vähe.' }, prev, { gec: async (s) => s });
  assert.deepEqual(g.prev.errors, []);
});

test('linesFiles: all lines kept — the newest stay in live-lines.json, older move to the archive in steps', () => {
  const lines = Array.from({ length: 301 }, (_, i) => ({ seq: i, startMs: i * 1000, text: 'Tere tere tere', errors: [], status: 'done' }));
  const first = linesFiles(lines.slice(0, 300));
  assert.equal(first.archive, null);
  assert.equal(first.live.lines.length, 300);
  assert.equal(first.live.v, 2);
  assert.ok(Array.isArray(first.live.hints));
  assert.equal(first.live.summary.total, 300);
  const moved = linesFiles(lines);
  assert.equal(moved.live.lines.length, 200);
  assert.equal(moved.archive.length, 101);
  assert.equal(moved.archivedUpTo, 100);
  assert.equal(moved.live.archivedUpTo, 100);
  // the next line: nothing moves, the archive is not written again
  const next = linesFiles([...lines, { seq: 301, startMs: 301000, text: 'Tere', status: 'done' }], { archivedUpTo: moved.archivedUpTo });
  assert.equal(next.archive, null);
  assert.equal(next.live.lines.length, 201);
  assert.equal(next.live.summary.total, 302);
  assert.equal(ARCHIVE_FILE, 'live-lines-archive.json');
});

test('createSaver: one save per key at a time, at most one per gap, the newest state saved last', async () => {
  let t = 0; const timers = [];
  const saved = [];
  let state = 'a';
  const saver = createSaver(async (key) => { saved.push(`${key}:${state}`); }, { gapMs: 1500, now: () => t, setTimer: (fn, ms) => { timers.push({ fn, at: t + ms }); return timers.length; } });
  saver.schedule('r1');
  saver.schedule('r1'); // coalesced
  assert.equal(timers.length, 1);
  state = 'b';
  await timers.shift().fn();
  assert.deepEqual(saved, ['r1:b']);
  t = 200; state = 'c';
  saver.schedule('r1');
  assert.equal(timers[0].at, 1500); // waits for the gap
  t = 1500; await timers.shift().fn();
  assert.deepEqual(saved, ['r1:b', 'r1:c']);
});

test('worker: lines carry the filter, short files are glued, the load is logged', async () => {
  const written = []; const logs = [];
  const texts = { 'live-000001-0.webm': 'Nad ei.', 'live-000002-1500.webm': 'Tahavad töötada.' };
  const worker = createLiveWorker({
    listLessons: async () => [{ id: 'r1', startedAt: '2026-12-21T10:00:00Z' }],
    listFiles: async () => Object.keys(texts).map((name) => ({ name, createdMs: 1000 })),
    transcribe: async (item) => {
      const start = item.startMs;
      return [{ text: texts[item.name], startMs: start, endMs: start + 1000 }];
    },
    gec: async (s) => s.replace('ei tahavad', 'ei taha'),
    writeLine: async (id, seq, data) => { written.push(data); },
    now: () => 2000, load: () => 3.25, log: (...a) => logs.push(a.join(' ')),
  });
  await worker.step();
  const done = written.filter((l) => l.status === 'done');
  assert.deepEqual(done.map((l) => [l.seq, l.filter, Boolean(l.glued), l.errors.length]), [[1, 'fragment', false, 0], [2, '', true, 1]]);
  assert.ok(logs.some((l) => /live line r1 2 .*glued load 3\.3/.test(l)));
});
