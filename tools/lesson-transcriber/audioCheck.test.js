'use strict';
// audioCheck.js with fake audio_check.py answers (fictional sentences only). The real model is tried only by the
// optional integration test at the end (AUDIO_CHECK_IT=1 AUDIO_CHECK_PYTHON=<venv python with torch + the model>).
const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const { PassThrough } = require('node:stream');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { checkable, errorWords, lessonFiles, planAudioCheck, audioVerdict, applyAudioCheck, createAudioChecker } = require('./audioCheck');

const T0 = '2026-12-01T10:00:00.000Z';
const T1 = '2026-12-01T10:30:00.000Z';
const parts = () => [
  { id: 'p1', startedAt: T0, segments: [
    { path: 'lessonRecordings/p1/teacher-0.webm', track: 'teacher', startMs: 0, durationMs: 300000 },
    { path: 'lessonRecordings/p1/student-0.webm', track: 'student', startMs: 0, durationMs: 300000 },
    { path: 'lessonRecordings/p1/student-1.webm', track: 'student', startMs: 300000, durationMs: 300000 },
  ] },
  { id: 'p2', startedAt: T1, segments: [{ path: 'lessonRecordings/p2/student-0.webm', track: 'student', startMs: 0, durationMs: 300000 }] },
];
// joined transcript (p2 shifted by 30 min = 1 800 000 ms)
const transcript = () => [
  { speaker: 'teacher', text: 'Kuhu sa eile läksid?', startMs: 9000, endMs: 11000 },
  // two sentences; word times for 6 words: „Ma läksin kool. Seal oli tore.”
  { speaker: 'student', text: 'Ma läksin kool. Seal oli tore.', startMs: 12000, endMs: 16000, wordMs: [0, 300, 350, 800, 850, 1300, 2000, 2300, 2350, 2600, 2650, 3000] },
  { speaker: 'student', text: 'Mul on kaks vend.', startMs: 1800000 + 5000, endMs: 1800000 + 7000 },
  { speaker: 'student', text: 'Ta tuli koju hilja.', startMs: 400000, endMs: 402000, corrected: true },
  { speaker: 'student', text: 'See on väga pikk lause mis kestab kaua.', startMs: 500000, endMs: 520000 },
];
const errors = () => [
  { startMs: 12000, said: 'Ma läksin kool.', corrected: 'Ma läksin kooli.', kind: 'vorm' },
  { startMs: 1805000, said: 'Mul on kaks vend.', corrected: 'Mul on kaks venda.', kind: 'vorm', unsure: true, asrGate: 'nõrk tase: kaks lugemist ei ühti' },
  { startMs: 400000, said: 'Ta tuli koju hilja.', corrected: 'Ta tuli hilja koju.', kind: 'sõnajärg' },
  { startMs: 500000, said: 'See on väga pikk lause mis kestab kaua.', corrected: 'See on väga pikk lause, mis kestab kaua.', kind: 'vorm' },
  { startMs: 12000, said: 'Seal oli tore.', corrected: 'Seal oli toredam.', source: 'teacher' },
  { startMs: 12000, said: 'Seal oli tore.', corrected: 'Seal oli toredasti.', unsure: true },
];

test('checkable: the learner\'s own errors, counted or marked only by asrGate', () => {
  const e = errors();
  assert.equal(checkable(e[0]), true);
  assert.equal(checkable(e[1]), true);
  assert.equal(checkable(e[4]), false, 'teacher recast');
  assert.equal(checkable(e[5]), false, 'unsure for another reason');
  assert.equal(checkable({ ...e[0], unsure: true, asrGate: 'heli: x' }), false, 'already doubted by the audio check');
});

test('errorWords: the changed words of the learner\'s sentence', () => {
  assert.deepEqual(errorWords('Ma läksin kool.', 'Ma läksin kooli.'), ['kool']);
  assert.deepEqual(errorWords('Mul on kaks vend.', 'Mul on kaks venda.'), ['vend']);
  // only a word added → every word is listened for
  assert.deepEqual(errorWords('Ma tunnen hästi.', 'Ma tunnen ennast hästi.'), ['ma', 'tunnen', 'hästi']);
});

test('lessonFiles: parts on the joined time line, deleted audio left out', () => {
  const f = lessonFiles(parts());
  assert.equal(f.length, 4);
  assert.deepEqual(f.at(-1), { path: 'lessonRecordings/p2/student-0.webm', track: 'student', startMs: 1800000, durationMs: 300000 });
  assert.equal(lessonFiles([{ ...parts()[0], audioDeletedAt: '2027-01-30' }]).length, 0);
});

test('planAudioCheck: word times, padding, the right file, skips', () => {
  const { pieces, skipped } = planAudioCheck(errors(), transcript(), parts());
  assert.deepEqual(pieces.map((p) => p.index), [0, 1]);
  const [a, b] = pieces;
  // „Ma läksin kool.” = words 0–2 → 12 000 + 0 … 12 000 + 1 300, ± 250 ms
  assert.equal(a.path, 'lessonRecordings/p1/student-0.webm');
  assert.equal(a.fromSec, 11.75);
  assert.equal(a.toSec, 13.55);
  assert.deepEqual(a.words, ['kool']);
  assert.equal(a.id, 'e0');
  // no word times → the whole line; part 2's file, time from that file's start
  assert.equal(b.path, 'lessonRecordings/p2/student-0.webm');
  assert.equal(b.fromSec, 4.75);
  assert.equal(b.toSec, 7.25);
  // the teacher-corrected line is not checked, the 20 s line is too long
  assert.deepEqual(skipped, { 'liiga pikk': 1 });
});

test('planAudioCheck: a sentence across two files or outside the learner\'s files is skipped', () => {
  const t = [{ speaker: 'student', text: 'Ma läksin kool.', startMs: 299000, endMs: 301000 }];
  const e = [{ startMs: 299000, said: 'Ma läksin kool.', corrected: 'Ma läksin kooli.' }];
  assert.deepEqual(planAudioCheck(e, t, parts()).skipped, { 'helifail puudub': 1 });
  assert.deepEqual(planAudioCheck([{ ...e[0], said: 'Muu lause.' }], t, parts()).skipped, { 'lauset ei leitud': 1 });
});

test('audioVerdict: heard and clearly better → kinnitatud; else kontrolli with the reason', () => {
  const ok = audioVerdict({ id: 'e0', hyp: 'ma läksin kool', nllSaid: 40, nllFix: 48.5, heard: [1] });
  assert.equal(ok.verdict, 'kinnitatud');
  assert.equal(ok.scoreAsr, -40);
  assert.equal(ok.scoreFix, -48.5);
  assert.equal(ok.margin, 8.5);
  assert.equal(ok.heard, 1);
  assert.equal(ok.why, undefined);
  assert.equal(ok.text, 'ma läksin kool');
  const notHeard = audioVerdict({ nllSaid: 40, nllFix: 60, heard: [1, 0.55] });
  assert.equal(notHeard.verdict, 'kontrolli');
  assert.equal(notHeard.why, 'teine tuvastaja ei kuule vea sõnu');
  const fixFits = audioVerdict({ nllSaid: 50, nllFix: 41.8, heard: [0.83] });
  assert.equal(fixFits.verdict, 'kontrolli');
  assert.equal(fixFits.why, 'parandus sobib heliga sama hästi');
  // a margin under minMargin is not „clearly better”
  assert.equal(audioVerdict({ nllSaid: 40, nllFix: 41, heard: [1] }).verdict, 'kontrolli');
  assert.equal(audioVerdict({ nllSaid: 40, nllFix: 41, heard: [1] }, { minMargin: 0.5 }).verdict, 'kinnitatud');
  assert.equal(audioVerdict({ error: 'x' }), null);
  assert.equal(audioVerdict(null), null);
});

test('applyAudioCheck: doubts a counted error, restores an asrGate one, leaves the rest', () => {
  const e = errors();
  e.push({ startMs: 12000, said: 'Ma läksin kool.', corrected: 'Ma läksin kooli.', kind: 'vorm' });
  const pieces = [{ index: 0, id: 'e0' }, { index: 1, id: 'e1' }, { index: 6, id: 'e6' }];
  const results = [
    { id: 'e0', hyp: 'ma läksin koolis', nllSaid: 30, nllFix: 31, heard: [0.9] },
    { id: 'e1', hyp: 'mul on kaks vend', nllSaid: 20, nllFix: 29, heard: [1] },
    { id: 'e6', error: 'ValueError: audio shorter than 0.2 s' },
  ];
  const { errors: out, stats } = applyAudioCheck(e, pieces, results);
  assert.equal(out.length, e.length);
  assert.equal(out[0].unsure, true);
  assert.equal(out[0].asrGate, 'heli: parandus sobib heliga sama hästi');
  assert.equal(out[0].audioCheck.verdict, 'kontrolli');
  assert.equal(out[0].audioCheck.model, 'TalTechNLP/xls-r-300m-et');
  assert.equal(out[1].unsure, undefined);
  assert.equal(out[1].asrGate, undefined);
  assert.equal(out[1].asrGateWas, 'nõrk tase: kaks lugemist ei ühti');
  assert.equal(out[1].audioCheck.verdict, 'kinnitatud');
  assert.equal(out[6], e[6], 'no answer → unchanged');
  assert.equal(out[4], e[4]);
  assert.deepEqual(stats, { checked: 2, confirmed: 1, doubted: 1, restored: 1, failed: 1 });
});

test('applyAudioCheck: a kontrolli verdict on an asrGate error keeps its reason', () => {
  const e = errors();
  const { errors: out } = applyAudioCheck(e, [{ index: 1, id: 'e1' }], [{ id: 'e1', nllSaid: 20, nllFix: 21, heard: [1] }]);
  assert.equal(out[1].unsure, true);
  assert.equal(out[1].asrGate, 'nõrk tase: kaks lugemist ei ühti');
  assert.equal(out[1].audioCheck.verdict, 'kontrolli');
});

// a fake audio_check.py --serve: answers every request line with the given function
function fakeSpawn({ hello = { ready: true, model: 'm', loadSec: 1 }, answer = (req) => ({ results: req.items.map((i) => ({ id: i.id, nllSaid: 1, nllFix: 9, heard: [1] })) }), exitAtStart = null } = {}) {
  const calls = { spawned: 0, requests: [] };
  const spawnFn = () => {
    calls.spawned += 1;
    const child = new EventEmitter();
    child.stdin = new PassThrough(); child.stdout = new PassThrough(); child.stderr = new PassThrough();
    child.kill = () => { child.emit('close', null); };
    if (exitAtStart) {
      setImmediate(() => { child.stderr.write(exitAtStart); child.emit('close', 1); });
      return child;
    }
    setImmediate(() => child.stdout.write(`${JSON.stringify(hello)}\n`));
    if (hello.ready === false) setImmediate(() => setImmediate(() => child.emit('close', 3)));
    let buf = '';
    child.stdin.on('data', (d) => {
      buf += d;
      let i;
      while ((i = buf.indexOf('\n')) >= 0) {
        const req = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
        calls.requests.push(req);
        setImmediate(() => child.stdout.write(`${JSON.stringify(answer(req))}\n`));
      }
    });
    child.stdin.on('finish', () => setImmediate(() => child.emit('close', 0)));
    return child;
  };
  return { spawnFn, calls };
}

test('createAudioChecker: one process for several lessons, stopped when idle', async () => {
  const { spawnFn, calls } = fakeSpawn();
  const logs = [];
  const c = createAudioChecker({ spawnFn, idleMs: 30, log: (...a) => logs.push(a.join(' ')) });
  const r1 = await c.check([{ id: 'e0' }, { id: 'e1' }]);
  const r2 = await c.check([{ id: 'e0' }]);
  assert.deepEqual(r1.map((r) => r.id), ['e0', 'e1']);
  assert.equal(r2.length, 1);
  assert.equal(calls.spawned, 1);
  assert.equal(calls.requests.length, 2);
  assert.ok(logs.some((l) => l.startsWith('audio check ready')));
  assert.equal(c.running, true);
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(c.running, false);
  await c.check([{ id: 'e0' }]);
  assert.equal(calls.spawned, 2, 'started again for the next lesson');
  c.stop();
});

test('createAudioChecker: no model → off, logged once, retried later', async () => {
  let t = 0;
  const { spawnFn, calls } = fakeSpawn({ hello: { ready: false, error: 'OSError: TalTechNLP/xls-r-300m-et not in cache' } });
  const logs = [];
  const c = createAudioChecker({ spawnFn, log: (...a) => logs.push(a.join(' ')), now: () => t, retryMs: 1000 });
  assert.equal(await c.check([{ id: 'e0' }]), null);
  assert.equal(await c.check([{ id: 'e0' }]), null);
  assert.equal(calls.spawned, 1);
  assert.equal(c.canTry(), false);
  assert.match(c.reason, /not in cache/);
  assert.equal(logs.filter((l) => l.startsWith('audio check off')).length, 1);
  t = 2000;
  assert.equal(c.canTry(), true);
  assert.equal(await c.check([{ id: 'e0' }]), null);
  assert.equal(calls.spawned, 2);
  assert.equal(logs.filter((l) => l.startsWith('audio check off')).length, 1, 'still one log line');
});

test('createAudioChecker: python missing or crashing → null, never throws', async () => {
  const missing = createAudioChecker({ spawnFn: () => { const c = new EventEmitter(); c.stdin = new PassThrough(); c.stdout = new PassThrough(); c.stderr = new PassThrough(); setImmediate(() => c.emit('error', new Error('spawn python3 ENOENT'))); return c; } });
  assert.equal(await missing.check([{ id: 'e0' }]), null);
  assert.match(missing.reason, /ENOENT/);
  const { spawnFn } = fakeSpawn({ exitAtStart: 'ModuleNotFoundError: No module named torch\n' });
  const crash = createAudioChecker({ spawnFn });
  assert.equal(await crash.check([{ id: 'e0' }]), null);
  assert.match(crash.reason, /torch/);
});

test('createAudioChecker: an answer that never comes times out', async () => {
  const { spawnFn } = fakeSpawn({ answer: () => ({}) });
  const c = createAudioChecker({ spawnFn, timeoutMs: 50 });
  assert.equal(await c.check([{ id: 'e0' }]), null, 'an answer without results');
  const silent = fakeSpawn();
  const s = createAudioChecker({ spawnFn: (...a) => { const ch = silent.spawnFn(...a); const w = ch.stdin.write.bind(ch.stdin); let first = true; ch.stdin.write = (d) => { if (first) { first = false; return true; } return w(d); }; return ch; }, timeoutMs: 50 });
  assert.equal(await s.check([{ id: 'e0' }]), null);
  assert.match(s.reason, /timeout/);
  s.stop();
});

// ── optional: the real model on a synthetic tone (only checks the protocol; real speech = the dry run in the README) ──
const IT = process.env.AUDIO_CHECK_IT === '1';
test('integration: audio_check.py --serve with the real model', { skip: IT ? false : 'set AUDIO_CHECK_IT=1 and AUDIO_CHECK_PYTHON' }, async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ks-audiocheck-it-'));
  try {
    const wav = path.join(dir, 'tone.wav');
    const n = 16000; const buf = Buffer.alloc(44 + n * 2);
    buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 2, 4); buf.write('WAVEfmt ', 8); buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20);
    buf.writeUInt16LE(1, 22); buf.writeUInt32LE(16000, 24); buf.writeUInt32LE(32000, 28); buf.writeUInt16LE(2, 32); buf.writeUInt16LE(16, 34);
    buf.write('data', 36); buf.writeUInt32LE(n * 2, 40);
    for (let i = 0; i < n; i += 1) buf.writeInt16LE(Math.round(3000 * Math.sin(i / 8)), 44 + i * 2);
    fs.writeFileSync(wav, buf);
    const c = createAudioChecker({ python: process.env.AUDIO_CHECK_PYTHON || 'python3', log: console.log });
    const [r] = await c.check([{ id: 'e0', wav, said: 'Ma läksin kool.', corrected: 'Ma läksin kooli.', words: ['kool'] }]);
    c.stop();
    assert.equal(r.id, 'e0');
    assert.ok(Number.isFinite(r.nllSaid) && Number.isFinite(r.nllFix));
    assert.equal(r.heard.length, 1);
    assert.equal(typeof r.hyp, 'string');
  } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
