'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { transcribeChunks } = require('./asrPipeline');

// a fake whisper / ffmpeg: language detection and texts per model and beam, written where whisper-cli writes its JSON
function fakeRun(plan) {
  const calls = [];
  const run = async (bin, args) => {
    calls.push(args.join(' '));
    if (bin === 'ffmpeg') return { stdout: '' };
    const piece = args[args.indexOf('-f') + 1];
    const [, index, part] = /\.(\d+)(?:\.p(\d+))?\.wav$/.exec(piece);
    const p = plan[Number(index)];
    if (part !== undefined) {
      fs.writeFileSync(`${args[args.indexOf('-of') + 1]}.json`, JSON.stringify({ transcription: [{ offsets: { from: 0, to: 500 }, text: p.parts[Number(part)] }] }));
      return { stdout: '' };
    }
    if (args.includes('-dl')) return { stdout: '', stderr: `auto-detected language: ${p.det} (p = ${p.p})` };
    const lang = args[args.indexOf('-l') + 1];
    const text = args.includes('-bs') ? p.alt : lang === 'ru' ? p.ru : p.et;
    // the Russian reading's word probabilities (lib.js meanWordP → russianVerdict): `ruConf`, sure by default
    const conf = lang === 'ru' ? (p.ruConf ?? 0.95) : 0.95;
    const tokens = String(text || '').split(' ').filter(Boolean).map((w) => ({ text: ` ${w}`, p: conf }));
    fs.writeFileSync(`${args[args.indexOf('-of') + 1]}.json`, JSON.stringify({ transcription: [{ offsets: { from: 0, to: 1000 }, text, tokens }] }));
    return { stdout: '' };
  };
  return { run, calls };
}

test('the learner\'s Estonian chunk is run twice and a mixed chunk gets its Estonian part (ASR audit 2026-12-18)', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'asr-'));
  const wav = path.join(dir, 'student_000.wav');
  const plan = [
    { det: 'et', p: 0.9, et: 'Ma ei jõu.', alt: 'Ma ei joo.' },
    { det: 'ru', p: 0.85, ru: 'Не пьём молоко.', et: 'Ne pjom moloko. Ma ei joo piima.' },
  ];
  const { run, calls } = fakeRun(plan);
  const stats = {};
  const known = new Set(['ma', 'ei', 'joo', 'piima']);
  const cfg = { run, whisper: 'whisper', ffmpeg: 'ffmpeg', threads: '2', generalModel: 'turbo', modelFor: (l) => (l === 'et' ? 'taltech' : 'turbo'), isKnownEt: (w) => known.has(w), secondPass: true, mixed: true, stats };
  const chunks = [{ startMs: 0, endMs: 2000 }, { startMs: 5000, endMs: 8000 }];
  const lines = await transcribeChunks(wav, chunks, { speaker: 'student', lessonLang: 'et', offsetMs: 1000 }, cfg);
  assert.deepEqual(lines.map(({ wordMs, ...l }) => l), [
    { speaker: 'student', startMs: 1000, endMs: 2000, text: 'Ma ei jõu.', lang: 'et', unsure: [2], asrCheck: 1, asr2: true },
    { speaker: 'student', startMs: 6000, endMs: 7000, text: 'Не пьём молоко.', lang: 'ru', langP: 0.85 },
    { speaker: 'student', startMs: 6001, endMs: 9000, text: 'Ma ei joo piima.', lang: 'et', mixed: true },
  ]);
  assert.deepEqual(stats, { chunks: 2, ruChunks: 1, secondPass: 1, mixedTried: 1, mixedLines: 1, mixedWords: 4 });
  // the teacher's track: one pass, no Estonian try of a Russian chunk
  const t = fakeRun(plan);
  await transcribeChunks(wav, chunks, { speaker: 'teacher', lessonLang: 'et' }, { ...cfg, run: t.run, stats: {} });
  assert.equal(t.calls.filter((c) => c.includes('-ojf')).length, 2);
  // switched off: the learner too gets one pass
  const off = fakeRun(plan);
  await transcribeChunks(wav, chunks, { speaker: 'student', lessonLang: 'et' }, { ...cfg, run: off.run, secondPass: false, mixed: false, stats: {} });
  assert.equal(off.calls.filter((c) => c.includes('-ojf')).length, 2);
  assert.ok(calls.filter((c) => c.includes('-ojf')).length === 4);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('a chunk of several finer parts is read again part by part: words heard differently are unsure', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'asr-'));
  const wav = path.join(dir, 'student_001.wav');
  const plan = [{ det: 'et', p: 0.9, et: 'Pärast lõunat me ei saa küll.', parts: ['Pärast lõunat', 'me ei saanud.'] }];
  const { run, calls } = fakeRun(plan);
  const stats = {};
  const cfg = { run, whisper: 'whisper', ffmpeg: 'ffmpeg', threads: '2', generalModel: 'turbo', modelFor: () => 'taltech', isKnownEt: null, secondPass: true, mixed: true, stats };
  const chunks = [{ startMs: 0, endMs: 6000, parts: [{ startMs: 0, endMs: 2000 }, { startMs: 4000, endMs: 6000 }] }];
  const [line] = await transcribeChunks(wav, chunks, { speaker: 'student', lessonLang: 'et' }, cfg);
  assert.deepEqual(line.unsure, [4, 5]);
  assert.deepEqual(stats, { chunks: 1, secondPassCut: 1, secondPass: 1 });
  assert.equal(calls.filter((c) => c.includes('-bs')).length, 0, 'no beam pass when the parts were read');
  fs.rmSync(dir, { recursive: true, force: true });
});

test('Kakskeelne tuvastus: with ruConf the learner\'s chunk is Russian only when the detector AND the Russian reading are sure (2026-12-21)', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'asr-'));
  const wav = path.join(dir, 'student_002.wav');
  const plan = [
    { det: 'ru', p: 0.99, ruConf: 0.62, et: 'Reklaamid võivad rääkida.', ru: 'Реклама, твои в атаке, да.' }, // accented Estonian
    { det: 'ru', p: 0.99, ruConf: 0.8, et: 'Nii et vanemad.', ru: 'Нет, ладно, мы.' },                    // half sure
    { det: 'ru', p: 0.9, ruConf: 0.99, et: 'Huvitab ka väga.', ru: 'Вытопка.' },                          // detector not sure
    { det: 'ru', p: 0.999, ruConf: 0.95, et: 'Et saab kogu aeg.', ru: 'Вот когда берешь ипотеку.' },     // Russian
  ];
  const { run, calls } = fakeRun(plan);
  const stats = {};
  const cfg = { run, whisper: 'whisper', ffmpeg: 'ffmpeg', threads: '2', generalModel: 'turbo', modelFor: (l) => (l === 'et' ? 'taltech' : 'turbo'), isKnownEt: null, secondPass: false, mixed: false, stats, ruSure: 0.95, ruConf: 0.85 };
  const chunks = [0, 1, 2, 3].map((i) => ({ startMs: i * 3000, endMs: i * 3000 + 2000 }));
  const lines = await transcribeChunks(wav, chunks, { speaker: 'student', lessonLang: 'et' }, cfg);
  assert.deepEqual(lines.map((l) => [l.text, l.lang, l.langUnsure, l.langP]), [
    ['Reklaamid võivad rääkida.', 'et', undefined, undefined],
    ['Nii et vanemad.', 'et', true, 0.99],
    ['Huvitab ka väga.', 'et', undefined, undefined],
    ['Вот когда берешь ипотеку.', 'ru', undefined, 1],
  ]);
  assert.deepEqual(stats, { chunks: 4, ruToEt: 2, langUnsure: 1, ruChunks: 1 });
  assert.equal(calls.filter((c) => c.includes('-ojf') && c.includes('-l ru')).length, 3, 'the detector-sure chunks were read in Russian first');
  // the teacher: Russian from 0.5 and no reading check
  const t = fakeRun(plan);
  const teacher = await transcribeChunks(wav, chunks, { speaker: 'teacher', lessonLang: 'et' }, { ...cfg, run: t.run, stats: {} });
  assert.deepEqual(teacher.map((l) => [l.lang, l.langUnsure]), [['ru', undefined], ['ru', undefined], ['ru', undefined], ['ru', undefined]]);
  // without ruConf (the night's default): the detector rule, 0.8 — no Russian reading check, no extra decode
  const d = fakeRun(plan);
  const night = await transcribeChunks(wav, chunks, { speaker: 'student', lessonLang: 'et' }, { ...cfg, run: d.run, stats: {}, ruSure: undefined, ruConf: undefined });
  assert.deepEqual(night.map((l) => [l.lang, l.langUnsure, l.langP]), [['ru', undefined, 0.99], ['ru', undefined, 0.99], ['ru', undefined, 0.9], ['ru', undefined, 1]]);
  assert.equal(d.calls.filter((c) => c.includes('-ojf')).length, 4);
  fs.rmSync(dir, { recursive: true, force: true });
});
