'use strict';
// „Kakskeelne tuvastus (et + ru)” and „Tunni kaitse” (2026-12-21): language notes on transcript lines, the learner's
// speaking time per language, the warm whisper servers, the live routing and the lesson guard.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { EventEmitter } = require('node:events');
const { languageNote, speakingTime, mergeDialogue } = require('./lib');
const { learnerSpeech, learnerSentences } = require('./analysis');
const { profileLines } = require('./speechProfile');
const { multipart, serverToCli, parseDetection, createWhisperServer, postInference } = require('./whisperServer');
const { liveTranscribe } = require('./liveAsr');
const { checkLine, createLiveWorker, languageFields } = require('./liveTranscript');
const { activeLessons, createLessonGuard, fileFlag, flagActive } = require('./lessonGuard');

test('russianVerdict / languageNote: Russian only when the detector AND the Russian reading are sure', () => {
  const { russianVerdict, meanWordP } = require('./lib');
  assert.equal(russianVerdict(0.999, 0.92), 'ru');
  assert.equal(russianVerdict(0.99, 0.83), 'doubt');   // „Reklaamid võivad rääkida.” — Estonian, half-sure Russian reading
  assert.equal(russianVerdict(0.98, 0.65), 'et');      // „Paljud inimesed töötavad.”
  assert.equal(russianVerdict(0.9, 0.99), 'et');       // the detector not sure enough
  assert.equal(russianVerdict(NaN, 0.99), 'et');
  assert.equal(russianVerdict(0.99, NaN), 'doubt');
  assert.equal(russianVerdict(0.99, 0.8, { conf: 0.75 }), 'ru');
  assert.ok(Math.abs(meanWordP({ transcription: [{ tokens: [{ text: ' Под', p: 0.5 }, { text: 'ожд', p: 0.9 }, { text: ' я', p: 0.9 }, { text: '[_TT_1]', p: 0.1 }, { text: ',', p: 0.95 }] }] }) - 0.7) < 1e-9);
  assert.ok(Number.isNaN(meanWordP({})));
  assert.deepEqual(languageNote('ru', 0.987), { langP: 0.99 });
  assert.deepEqual(languageNote('doubt', 0.99), { langUnsure: true, langP: 0.99 });
  assert.deepEqual(languageNote('et', 0.99), {});
  assert.deepEqual(languageNote('doubt', NaN), { langUnsure: true });
});

test('speakingTime: the learner\'s time per language; a mixed line is not counted twice', () => {
  const t = speakingTime([
    { speaker: 'student', startMs: 0, endMs: 3000, text: 'Ma lähen koju.', lang: 'et' },
    { speaker: 'student', startMs: 4000, endMs: 5000, text: 'Подождите.', lang: 'ru' },
    { speaker: 'student', startMs: 4001, endMs: 5000, text: 'koju', lang: 'et', mixed: true },
    { speaker: 'student', startMs: 6000, endMs: 7000, text: 'Ok', lang: 'en' },
    { speaker: 'student', startMs: 8000, endMs: 9000, text: 'Vana rida' }, // no lang, Latin letters: Estonian (old lines)
    { speaker: 'teacher', startMs: 0, endMs: 60000, text: 'Tere!', lang: 'et' },
  ]);
  assert.deepEqual(t, { ms: { et: 4000, ru: 1000, other: 1000 }, share: 67 });
  assert.deepEqual(speakingTime([]), { ms: { et: 0, ru: 0, other: 0 }, share: 0 });
});

test('mergeDialogue keeps langP / langUnsure and does not join a doubtful line with a sure one', () => {
  const out = mergeDialogue([
    { speaker: 'student', startMs: 0, endMs: 1000, text: 'Подождите.', lang: 'ru', langP: 0.97 },
    { speaker: 'student', startMs: 1200, endMs: 2000, text: 'Я не понял.', lang: 'ru', langP: 0.91 },
    { speaker: 'student', startMs: 2100, endMs: 3000, text: 'Ma mõtlen.', lang: 'et', langUnsure: true, langP: 0.6 },
    { speaker: 'student', startMs: 3100, endMs: 4000, text: 'See on hea.', lang: 'et' },
  ]);
  assert.deepEqual(out.map((l) => [l.text, l.lang, l.langP, l.langUnsure]), [
    ['Подождите. Я не понял.', 'ru', 0.91, undefined],
    ['Ma mõtlen.', 'et', 0.6, true],
    ['See on hea.', 'et', undefined, undefined],
  ]);
});

test('analysis: a langUnsure line is „kontrolli”, speech gets the time per language; the profile doubts all its words', () => {
  const transcript = [
    { speaker: 'student', startMs: 0, endMs: 4000, text: 'Mina lähen homme kooli ja siis koju.', lang: 'et', langUnsure: true, langP: 0.6 },
    { speaker: 'student', startMs: 5000, endMs: 9000, text: 'Mina lähen homme kooli ja siis koju.', lang: 'et' },
    { speaker: 'student', startMs: 10000, endMs: 12000, text: 'Подождите, я не понял.', lang: 'ru', langP: 0.99 },
  ];
  const s = learnerSentences(transcript, 'et');
  assert.equal(s.length >= 1, true);
  assert.equal(s.find((x) => x.startMs === 0)?.unsure, true);
  assert.equal(s.find((x) => x.startMs === 5000)?.unsure, false);
  const speech = learnerSpeech(transcript, 'et');
  assert.deepEqual(speech.langMs, { et: 8000, ru: 2000, other: 0 });
  assert.equal(speech.langTimeShare, 80);
  const lines = profileLines(transcript, 'et');
  assert.deepEqual(lines[0].doubt, transcript[0].text.split(' '));
  assert.equal(lines[1].doubt, undefined);
});

test('whisperServer: multipart body, the server answer in whisper-cli shape, the detection', () => {
  const { body, type } = multipart({ language: 'et', beam_size: 5, skip: undefined }, Buffer.from('RIFF'), 'B');
  assert.equal(type, 'multipart/form-data; boundary=B');
  const text = body.toString();
  assert.match(text, /name="language"\r\n\r\net\r\n/);
  assert.match(text, /name="beam_size"\r\n\r\n5\r\n/);
  assert.doesNotMatch(text, /skip/);
  assert.match(text, /filename="audio.wav"[\s\S]*RIFF\r\n--B--\r\n$/);

  // a segment ending inside a word („koost” | „ööd.”) is glued back
  const cli = serverToCli({ segments: [
    { text: ' Ja koost', start: 0.69, end: 7.05, words: [{ word: ' Ja', start: 0.05, end: 0.21, probability: 0.37 }, { word: ' koost', start: 0.3, end: 7.0, probability: 0.9 }] },
    { text: 'ööd.', start: 7.05, end: 7.77, words: [{ word: 'ööd', start: 7.05, end: 7.5, probability: 0.95 }, { word: '.', start: 7.5, end: 7.77, probability: 0.99 }] },
    { text: '  ', start: 8, end: 8.1, words: [] },
  ] });
  assert.equal(cli.transcription.length, 1);
  assert.equal(cli.transcription[0].text, ' Ja koostööd.');
  assert.deepEqual(cli.transcription[0].offsets, { from: 690, to: 7770 });
  assert.equal(cli.transcription[0].tokens.length, 4);
  assert.deepEqual(cli.transcription[0].tokens[0], { text: ' Ja', p: 0.37, offsets: { from: 50, to: 210 } });

  assert.deepEqual(parseDetection({ detected_language: 'russian', detected_language_probability: 0.22, language_probabilities: { ru: 0.22, lt: 0.17, et: 0.009 } }),
    { lang: 'ru', p: 0.22, ru: 0.22, et: 0.009, probs: { ru: 0.22, lt: 0.17, et: 0.009 } });
  assert.equal(parseDetection({ detected_language: 'english', detected_language_probability: 0.46, language_probabilities: { en: 0.46, ru: 0.15 } }).ru, 0.15);
  assert.equal(parseDetection({ detected_language: 'icelandic', detected_language_probability: 0.68, language_probabilities: { is: 0.68 } }).lang, 'is');
  assert.equal(parseDetection({}), null);
});

test('whisperServer: postInference sends one buffer with a length and rejects a non-200', async () => {
  const fake = (status, payload) => (opts, cb) => {
    const req = new EventEmitter();
    req.setTimeout = () => {};
    req.end = (body) => {
      assert.equal(opts.headers['Content-Length'], body.length);
      const res = new EventEmitter(); res.statusCode = status;
      cb(res); res.emit('data', Buffer.from(payload)); res.emit('end');
    };
    return req;
  };
  assert.deepEqual(await postInference({ port: 1, fields: { a: 1 }, file: Buffer.from('x'), request: fake(200, '{"text":"tere"}') }), { text: 'tere' });
  await assert.rejects(postInference({ port: 1, fields: {}, file: Buffer.from('x'), request: fake(500, 'boom') }), /whisper-server 500/);
});

test('whisperServer: started once, ready on /health, restarted after a crash, stopped when idle', async () => {
  let t = 0;
  const spawned = [];
  const spawn = (bin, args) => { const p = new EventEmitter(); p.kill = () => { p.killed = true; p.emit('exit', 0); }; p.args = args; spawned.push(p); return p; };
  let healthy = 0;
  const sv = createWhisperServer({ bin: 'whisper-server', model: 'm.bin', port: 9, args: ['-nlp'], spawn, now: () => t, wait: async () => { t += 250; },
    health: async () => (healthy += 1) >= 3, post: async ({ fields }) => ({ ok: fields.language }), read: () => Buffer.from('w') });
  const [a, b] = await Promise.all([sv.ensure(), sv.ensure()]);
  assert.equal(a, true); assert.equal(b, true);
  assert.equal(spawned.length, 1);
  assert.deepEqual(spawned[0].args, ['-m', 'm.bin', '--host', '127.0.0.1', '--port', '9', '-nlp']);
  assert.deepEqual(await sv.infer({ language: 'et' }, 'x.wav'), { ok: 'et' });
  spawned[0].emit('exit', 1); // crash
  assert.equal(sv.running, false);
  await sv.ensure();
  assert.equal(spawned.length, 2);
  sv.stop();
  assert.equal(spawned[1].killed, true);
  assert.equal(sv.running, false);
  // a server that never gets healthy: killed, and not tried again for a minute
  const bad = createWhisperServer({ bin: 'b', model: 'm', port: 9, spawn, now: () => t, wait: async () => { t += 10000; }, health: async () => false, startTimeoutMs: 30000 });
  await assert.rejects(bad.ensure(), /did not start/);
  await assert.rejects(bad.ensure(), /failed recently/);
});

test('liveTranscribe: sure Russian → Cyrillic line, half sure → Estonian langUnsure, detector < 0.95 → Estonian, server down → cli', async () => {
  const det = (ru, lang = 'russian') => ({ detected_language: lang, detected_language_probability: lang === 'russian' ? ru : 0.5, language_probabilities: { ru } });
  const words = (text, p) => text.split(' ').map((w) => ({ word: ` ${w}`, start: 0.3, end: 1.8, probability: p }));
  const ruJson = (text, p) => ({ segments: [{ text: ` ${text}`, start: 0.3, end: 1.8, words: words(text, p) }] });
  const etJson = { segments: [{ text: ' Ma lähen koju.', start: 0.2, end: 1.5, words: [{ word: ' Ma', start: 0.2, end: 0.4, probability: 0.9 }, { word: ' lähen', start: 0.4, end: 0.9, probability: 0.2 }, { word: ' koju', start: 0.9, end: 1.4, probability: 0.9 }, { word: '.', start: 1.4, end: 1.5, probability: 0.9 }] }] };
  const calls = [];
  const server = (answers) => ({ infer: async (fields) => { calls.push(fields.language); const a = answers[fields.language]; if (a instanceof Error) throw a; return a; } });
  const cli = async () => [{ speaker: 'student', startMs: 1000, endMs: 2000, text: 'cli rida' }];

  const ru = await liveTranscribe('w.wav', { startMs: 1000, lid: server({ auto: det(0.999), ru: ruJson('Подождите, я не понял.', 0.95) }), et: server({}), cli });
  assert.deepEqual(ru.lines, [{ speaker: 'student', startMs: 1300, endMs: 2800, text: 'Подождите, я не понял.' }]);
  assert.equal(ru.lang, 'ru'); assert.equal(ru.langP, 1); assert.equal(ru.via, 'server');
  assert.deepEqual(calls, ['auto', 'ru']);

  const doubt = await liveTranscribe('w.wav', { startMs: 1000, lid: server({ auto: det(0.99), ru: ruJson('Реклама, твои в атаке.', 0.8) }), et: server({ et: etJson }), cli });
  assert.equal(doubt.lang, 'et'); assert.equal(doubt.langUnsure, true); assert.equal(doubt.langP, 0.99);
  assert.deepEqual(doubt.lines, [{ speaker: 'student', startMs: 1200, endMs: 2500, text: 'Ma lähen koju.', unsure: [1] }]);

  const accent = await liveTranscribe('w.wav', { startMs: 1000, lid: server({ auto: det(0.98), ru: ruJson('Польют иними сет.', 0.6) }), et: server({ et: etJson }), cli });
  assert.equal(accent.lang, 'et'); assert.equal(accent.langUnsure, undefined);

  calls.length = 0;
  const low = await liveTranscribe('w.wav', { startMs: 1000, lid: server({ auto: det(0.9) }), et: server({ et: etJson }), cli });
  assert.equal(low.lang, 'et'); assert.equal(low.langUnsure, undefined);
  assert.deepEqual(calls, ['auto', 'et'], 'no Russian reading under 0.95');

  // no servers (or both fail): the old whisper-cli line, not language-checked
  const logs = [];
  const down = await liveTranscribe('w.wav', { lid: server({ auto: new Error('ECONNREFUSED') }), et: server({ et: new Error('ECONNREFUSED') }), cli, log: (...a) => logs.push(a.join(' ')) });
  assert.equal(down.via, 'cli'); assert.equal(down.lines[0].text, 'cli rida'); assert.equal(down.lang, 'et');
  assert.equal(logs.length, 2);
  assert.equal((await liveTranscribe('w.wav', { lid: null, et: null, cli })).via, 'cli');
  // the Russian reading fails: Estonian, marked doubtful
  const ruFail = await liveTranscribe('w.wav', { lid: server({ auto: det(0.99), ru: new Error('x') }), et: server({ et: etJson }), cli, log: () => {} });
  assert.equal(ruFail.lang, 'et'); assert.equal(ruFail.langUnsure, true);
});

test('live worker: a Russian line is written in Cyrillic, marked foreign and never sent to the GEC', async () => {
  assert.deepEqual(languageFields({ lang: 'ru', langP: 0.98 }), { lang: 'ru', langP: 0.98 });
  assert.deepEqual(languageFields({ lang: 'et', langUnsure: true, langP: 0.6 }), { langUnsure: true, langP: 0.6 });
  assert.deepEqual(languageFields({ lang: 'et' }), {});
  assert.deepEqual(languageFields([]), {});

  const gecCalls = [];
  const gec = async (s) => { gecCalls.push(s); return s; };
  const ruLine = await checkLine({ seq: 1, startMs: 0, endMs: 1000, text: 'Подождите, я не понял, что это.', lang: 'ru' }, null, { gec });
  assert.equal(ruLine.line.filter, 'foreign');
  const doubt = await checkLine({ seq: 2, startMs: 0, endMs: 1000, text: 'Ma ei tea mis see on.', langUnsure: true }, null, { gec });
  assert.equal(doubt.line.filter, 'foreign');
  assert.equal(gecCalls.length, 0);

  const written = [];
  let t = 100000;
  const worker = createLiveWorker({
    now: () => t,
    listLessons: async () => [{ id: 'r1', language: 'et', startedAt: '2026-12-21T10:00:00Z' }],
    listFiles: async () => [{ name: 'live-000001-5000.webm', createdMs: 99000 }],
    transcribe: async () => ({ lines: [{ speaker: 'student', startMs: 5000, endMs: 7000, text: 'Подождите, я не понял.' }], lang: 'ru', langP: 0.99, via: 'server', ms: { lid: 700, asr: 400 } }),
    gec,
    writeLine: async (id, seq, data) => { written.push(data); },
  });
  await worker.step();
  const done = written.filter((l) => l.status === 'done');
  assert.equal(done.length, 1);
  assert.equal(done[0].lang, 'ru'); assert.equal(done[0].langP, 0.99); assert.equal(done[0].filter, 'foreign');
  assert.equal(done[0].text, 'Подождите, я не понял.');
  assert.equal(gecCalls.length, 0);
});

test('lesson guard: running lessons only, on / off logged, the flag file kept in step, gives up after the cap', () => {
  const now = Date.parse('2026-12-21T10:30:00Z');
  assert.deepEqual(activeLessons([
    { id: 'a', status: 'recording', updatedAt: '2026-12-21T10:28:00Z' },
    { id: 'b', status: 'recording', updatedAt: '2026-12-21T09:00:00Z' }, // a tab closed long ago
    { id: 'c', status: 'recording', startedAt: '2026-12-21T10:25:00Z' },
    { id: 'd', status: 'uploaded', updatedAt: '2026-12-21T10:29:00Z' },
  ], { now }), ['a', 'c']);

  let ids = [];
  let t = now;
  const logs = []; const flags = [];
  const guard = createLessonGuard({ lessons: () => ids, log: (...a) => logs.push(a.join(' ')), now: () => t, maxGuardMs: 60 * 60 * 1000,
    flag: { write: (d) => flags.push(['w', d.lessons]), remove: () => flags.push(['rm']) } });
  assert.equal(guard.check(), false);
  ids = ['a'];
  assert.equal(guard.check(), true);
  guard.held('analysis'); guard.held('analysis');
  t += 30 * 60 * 1000;
  assert.equal(guard.check(), true);
  t += 31 * 60 * 1000;
  assert.equal(guard.check(), false, 'over the cap: the jobs run');
  ids = [];
  assert.equal(guard.check(), false);
  assert.deepEqual(flags, [['w', 1], ['w', 1], ['rm'], ['rm']]);
  assert.match(logs[0], /lesson guard on 1 lesson/);
  assert.match(logs.find((l) => l.startsWith('lesson guard: waits')), /analysis/);
  assert.match(logs[logs.length - 1], /lesson guard off 61 min analysis ×2/);
  // switched off: never guards
  const off = createLessonGuard({ lessons: () => ['a'], enabled: false });
  assert.equal(off.check(), false);
});

test('lesson guard flag file: written atomically, fresh only for 2 minutes, removed', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guard-'));
  const file = path.join(dir, 'lesson-active.json');
  const flag = fileFlag(file);
  flag.write({ lessons: 1 });
  assert.deepEqual(JSON.parse(fs.readFileSync(file, 'utf8')), { lessons: 1 });
  assert.equal(flagActive(file), true);
  assert.equal(flagActive(file, { now: Date.now() + 3 * 60 * 1000 }), false);
  flag.remove();
  assert.equal(flagActive(file), false);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('whisperServer.detect: the plain answer + the probability from the server\'s own log line, verbose_json when it does not come', async () => {
  let proc;
  const spawn = () => { proc = new EventEmitter(); proc.stderr = new EventEmitter(); proc.kill = () => {}; return proc; };
  const asked = [];
  let printLine = true;
  const post = async ({ fields }) => {
    asked.push(fields.response_format);
    if (fields.response_format === 'json') {
      // whisper.cpp prints the line in pieces, before it answers
      if (printLine) { proc.stderr.emit('data', Buffer.from('whisper_full_with_state: auto-detected lang')); proc.stderr.emit('data', Buffer.from('uage: ru (p = 0.981234)\nother line\n')); }
      return { text: '', language: 'russian' };
    }
    return { detected_language: 'russian', detected_language_probability: 0.42, language_probabilities: { ru: 0.42, lt: 0.2 } };
  };
  const sv = createWhisperServer({ bin: 'b', model: 'm', port: 9, spawn, health: async () => true, post, read: () => Buffer.from('w'), wait: async () => {} });
  assert.deepEqual(await sv.detect('x.wav'), { lang: 'ru', p: 0.981234, ru: 0.981234, et: 0, probs: { ru: 0.981234 } });
  assert.deepEqual(asked, ['json']);
  printLine = false;
  const slow = await sv.detect('x.wav');
  assert.equal(slow.ru, 0.42);
  assert.deepEqual(asked, ['json', 'json', 'verbose_json']);
});
