'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { parseWhisperJson, mergeDialogue, isAudioExpired, isAbandoned, cleanText, workerId, heartbeat } = require('./lib');

test('parses whisper output with the segment offset and drops invented lines', () => {
  const json = { transcription: [
    { offsets: { from: 0, to: 2000 }, text: ' Tere! Kuidas läheb?' },
    { offsets: { from: 2500, to: 4000 }, text: ' [MUSIC]' },
    { offsets: { from: 5000, to: 6000 }, text: 'Субтитры сделал DimaTorzok' },
  ] };
  assert.deepEqual(parseWhisperJson(json, { speaker: 'teacher', offsetMs: 300000 }), [
    { speaker: 'teacher', startMs: 300000, endMs: 302000, text: 'Tere! Kuidas läheb?' },
  ]);
  assert.equal(cleanText('  '), '');
});

test('merges both tracks into one dialogue in time order', () => {
  const lines = [
    { speaker: 'student', startMs: 2100, endMs: 3000, text: 'Hästi,' },
    { speaker: 'teacher', startMs: 0, endMs: 2000, text: 'Tere!' },
    { speaker: 'student', startMs: 3500, endMs: 4200, text: 'aitäh.' },
    { speaker: 'teacher', startMs: 5000, endMs: 6000, text: 'Mis kell sa ärkad?' },
    { speaker: 'teacher', startMs: 6100, endMs: 7000, text: 'Mis kell sa ärkad?' },
  ];
  assert.deepEqual(mergeDialogue(lines).map((l) => `${l.speaker}: ${l.text}`), [
    'teacher: Tere!',
    'student: Hästi, aitäh.',
    'teacher: Mis kell sa ärkad? Mis kell sa ärkad?',
  ]);
});

test('audio is deleted after 60 days; forgotten recordings are handed over after 3 hours', () => {
  const now = Date.parse('2026-12-01T00:00:00Z');
  assert.equal(isAudioExpired({ endedAt: '2026-09-29T10:00:00Z' }, now), true);
  assert.equal(isAudioExpired({ endedAt: '2026-11-20T10:00:00Z' }, now), false);
  assert.equal(isAudioExpired({ endedAt: '2026-09-29T10:00:00Z', audioDeletedAt: '2026-11-28' }, now), false);
  assert.equal(isAbandoned({ status: 'recording', updatedAt: '2026-11-30T20:00:00Z' }, now), true);
  assert.equal(isAbandoned({ status: 'recording', updatedAt: '2026-11-30T23:40:00Z' }, now), true);
  assert.equal(isAbandoned({ status: 'recording', updatedAt: '2026-11-30T23:50:00Z' }, now), false);
});

test('Estonian lessons use the TalTech Estonian model, others the general one', () => {
  const { pickModel } = require('./lib');
  const models = { et: '/m/ggml-taltech-et-verbatim-2604.bin', general: '/m/ggml-large-v3-turbo.bin' };
  assert.equal(pickModel('et', models), models.et);
  assert.equal(pickModel('en', models), models.general);
  assert.equal(pickModel('et', models, () => false), models.general, 'missing Estonian file falls back');
});

test('heartbeat doc for the lesson room', () => {
  assert.equal(workerId('Kooli-MacBook-Pro'), 'kooli-macbook-pro');
  assert.equal(workerId('Pavel’s Mac mini'), 'pavel-s-mac-mini');
  assert.equal(workerId(''), 'mac');
  const now = new Date('2026-10-04T10:00:00Z');
  assert.deepEqual(heartbeat({ host: 'Kooli-Mac', startedAt: 'x', now }),
    { host: 'Kooli-Mac', state: 'idle', recordingId: '', startedAt: 'x', lastSeenAt: '2026-10-04T10:00:00.000Z', hours: '' });
  assert.equal(heartbeat({ host: 'm', state: 'transcribing', recordingId: 'r1', now }).state, 'transcribing');
  // the site's progress card: night window, open now, parts done of all
  const busy = heartbeat({ host: 'm', state: 'transcribing', recordingId: 'r1', hours: '02-07', windowOpen: true, progress: { done: 9, total: 4 }, now });
  assert.equal(busy.hours, '02-07');
  assert.equal(busy.windowOpen, true);
  assert.deepEqual(busy.progress, { done: 4, total: 4 });
  assert.equal('progress' in heartbeat({ host: 'm', progress: { done: 0, total: 0 }, now }), false);
  // „Õpilane räägib · otse”: the live loop's state for the room
  assert.deepEqual(heartbeat({ host: 'm', live: { on: true, lessons: 2, lagMs: 4321.6 }, now }).live, { on: true, lessons: 2, lagMs: 4322 });
  assert.equal('live' in heartbeat({ host: 'm', now }), false);
});

test('a lesson a dead transcriber had taken goes back to the queue', () => {
  const { isStaleTranscribing } = require('./lib');
  const now = Date.parse('2026-10-09T16:00:00Z');
  const rec = { status: 'transcribing', transcriber: 'Mac', transcribeStartedAt: '2026-10-09T15:00:00Z' };
  assert.equal(isStaleTranscribing(rec, { host: 'Mac', startedAt: '2026-10-09T15:40:00Z', now }), true);
  assert.equal(isStaleTranscribing(rec, { host: 'Mac', startedAt: '2026-10-09T14:00:00Z', now }), false);
  assert.equal(isStaleTranscribing(rec, { host: 'Other', startedAt: '2026-10-09T15:40:00Z', now }), false);
  assert.equal(isStaleTranscribing({ ...rec, transcribeStartedAt: '2026-10-09T12:00:00Z' }, { host: 'Other', now }), true);
  assert.equal(isStaleTranscribing({ ...rec, status: 'done' }, { host: 'Mac', now }), false);
});

test('whisper loops are collapsed: a word or a group repeated three or more times stays once', () => {
  const { collapseRepeats, cleanText } = require('./lib');
  assert.equal(collapseRepeats('Ja, ja, ja, ja, ja tõesti, tõesti, tõesti. Da.'), 'Ja, tõesti, Da.');
  assert.equal(collapseRepeats("I'm going to be able to be able to be able to be able to go"), "I'm going to be able to go");
  assert.equal(collapseRepeats('ma ei tea, ma ei tea, ma ei tea, seda'), 'ma ei tea, seda');
  assert.equal(collapseRepeats('jah jah, see on hea'), 'jah jah, see on hea');
  assert.equal(cleanText('  võ võ võ võ  '), 'võ');
});

test('speech is cut into chunks and each chunk gets its own language', () => {
  const { parseVadSegments, groupChunks, parseDetectedLanguage, chooseLanguage } = require('./lib');
  const vad = parseVadSegments('Detected 3 speech segments:\nSpeech segment 0: start = 391.00, end = 502.00\nSpeech segment 1: start = 600.00, end = 768.00\nSpeech segment 2: start = 4333.00, end = 4374.00\n');
  assert.deepEqual(vad, [{ startMs: 3910, endMs: 5020 }, { startMs: 6000, endMs: 7680 }, { startMs: 43330, endMs: 43740 }]);
  assert.deepEqual(groupChunks(vad, { totalMs: 43800 }), [{ startMs: 3710, endMs: 7880 }, { startMs: 43130, endMs: 43800 }]);
  assert.equal(groupChunks([{ startMs: 0, endMs: 20000 }, { startMs: 20500, endMs: 30000 }], { padMs: 0 }).length, 2, 'a chunk stays under 25 s');
  assert.deepEqual(parseDetectedLanguage('whisper_full_with_state: auto-detected language: ru (p = 0.973476)'), { lang: 'ru', p: 0.973476 });
  assert.equal(parseDetectedLanguage('nothing'), null);
  assert.equal(chooseLanguage({ lang: 'ru', p: 0.97 }, 'et'), 'ru');
  assert.equal(chooseLanguage({ lang: 'fi', p: 0.9 }, 'et'), 'et');
  assert.equal(chooseLanguage({ lang: 'en', p: 0.3 }, 'et'), 'et');
  assert.equal(chooseLanguage(null, 'et'), 'et');
});

test('drops invented subtitle credits and English noise in an Estonian line (Monika 2026-10-11)', () => {
  const { isEnglishNoise } = require('./lib');
  assert.equal(cleanText('Редактор субтитров А.Семкин Корректор А.Егорова'), '');
  assert.equal(isEnglishNoise("I'm going to talk to you.", 'et'), true);
  assert.equal(isEnglishNoise('I just love it.', 'et'), true);
  assert.equal(isEnglishNoise('Ma lähen poodi.', 'et'), false);
  assert.equal(isEnglishNoise('Okei, tere.', 'et'), false);
  assert.equal(isEnglishNoise("I'm going to talk to you.", 'en'), false);
});

test('learner sentences leave out echoes and self-corrected attempts; corrections get a kind', () => {
  const { learnerSentences, judgeCorrection } = require('./analysis');
  const t = [
    { speaker: 'teacher', startMs: 0, endMs: 2000, text: 'Kui sul on halb tervis.', lang: 'et' },
    { speaker: 'student', startMs: 3000, endMs: 5000, text: 'Kui sul on halb tervis.', lang: 'et' },
    { speaker: 'student', startMs: 40000, endMs: 42000, text: 'Esimene ma valin pood.', lang: 'et' },
    { speaker: 'student', startMs: 46000, endMs: 48000, text: 'Esimeseks ma valin poe.', lang: 'et' },
    { speaker: 'student', startMs: 90000, endMs: 92000, text: 'Ma lähen raamatukogu.', lang: 'et' },
    { speaker: 'student', startMs: 95000, endMs: 97000, text: 'Ma lähen poodi.', lang: 'et' },
  ];
  assert.deepEqual(learnerSentences(t).map((s) => s.text), ['Esimeseks ma valin poe.', 'Ma lähen raamatukogu.', 'Ma lähen poodi.']);
  assert.equal(judgeCorrection('Ma lähen raamatukogu.', 'Ma lähen raamatukokku.').kind, 'vorm');
  assert.equal(judgeCorrection('Õhtuti ma teen süüa.', 'Õhtuti teen ma süüa.').kind, 'sõnajärg');
  assert.equal(judgeCorrection('Me peame sööma ja.', 'Me peame sööma.').kind, 'liigne sõna');
  assert.equal(judgeCorrection('Esimeseks ma valin pood.', 'Esiteks valin ma poe.').kind, 'sõnajärg, vorm');
  assert.equal(judgeCorrection('Ma lähin raamatu.', 'Ma lähen raamatukokku.').kind, 'vorm');
  assert.equal(judgeCorrection('Viimasel korral see oli.', 'Hiljuti juhtus midagi muud.'), null);
  assert.equal(judgeCorrection('Ma lähen poodi.', 'Ma lähen poodi!'), null);
});

test('a passing analysis failure is tried again, at most three times', () => {
  const { needsAnalysis, ANALYSIS_VERSION } = require('./analysis');
  const rec = (analysis) => ({ status: 'done', transcript: [{ text: 'Tere' }], analysis });
  assert.equal(needsAnalysis(rec(undefined)), true);
  assert.equal(needsAnalysis(rec({ version: ANALYSIS_VERSION, errors: [] })), false);
  assert.equal(needsAnalysis(rec({ version: ANALYSIS_VERSION, error: 'Ollama 500' })), true);
  assert.equal(needsAnalysis(rec({ version: ANALYSIS_VERSION, error: 'Ollama 500', attempts: 3 })), false);
  assert.equal(needsAnalysis(rec({ version: ANALYSIS_VERSION, error: 'Unexpected token' })), false);
});

test('the teacher\'s recasts become errors; the summary starts with counted topics', () => {
  const { teacherRecasts, errorTopics, withFocus } = require('./analysis');
  const t = [
    { speaker: 'student', startMs: 0, endMs: 2000, text: 'Okei, järgmisel ma valin.', lang: 'et' },
    { speaker: 'teacher', startMs: 9000, endMs: 10000, text: 'Järgmiseks.', lang: 'et' },
    { speaker: 'student', startMs: 60000, endMs: 62000, text: 'Õhtuti ma tavaliselt teen süüa kodus.', lang: 'et' },
    { speaker: 'teacher', startMs: 64000, endMs: 66000, text: 'Õhtuti teen ma tavaliselt süüa.', lang: 'et' },
    { speaker: 'student', startMs: 90000, endMs: 92000, text: 'Kuidas on vene keeles eesmärk?', lang: 'et' },
    { speaker: 'teacher', startMs: 95000, endMs: 96000, text: 'Mis on sinu eesmärk?', lang: 'et' },
  ];
  const recasts = teacherRecasts(t);
  assert.deepEqual(recasts.map((e) => e.corrected), ['Okei, järgmiseks ma valin.', 'Õhtuti teen ma tavaliselt süüa.']);
  assert.ok(recasts.every((e) => e.source === 'teacher'));
  const topics = errorTopics([...recasts, { said: 'Ma lähen raamatukogu.', corrected: 'Ma lähen raamatukokku.', kind: 'vorm' }]);
  assert.equal(topics[0].key, 'cases');
  assert.equal(topics[0].count, 2);
  const summary = withFocus({ kokkuvote: 'x', meeldis: [], raske: ['muu'], jargmiseks: [] }, topics);
  assert.match(summary.raske[0], /Падеж после глагола.*2 раз/);
  assert.equal(summary.raske.at(-1), 'muu');
});

test('night window: parse and check local hours', () => {
  const { parseHoursWindow, inHoursWindow } = require('./lib');
  const w = parseHoursWindow('02-07');
  assert.deepEqual(w, { from: 2, to: 7 });
  const at = (h) => new Date(2026, 10, 5, h, 30);
  assert.equal(inHoursWindow(at(1), w), false);
  assert.equal(inHoursWindow(at(2), w), true);
  assert.equal(inHoursWindow(at(6), w), true);
  assert.equal(inHoursWindow(at(7), w), false);
  assert.equal(inHoursWindow(at(15), w), false);
  const wrap = parseHoursWindow('22-06');
  assert.equal(inHoursWindow(at(23), wrap), true);
  assert.equal(inHoursWindow(at(5), wrap), true);
  assert.equal(inHoursWindow(at(12), wrap), false);
  assert.equal(parseHoursWindow(''), null);
  assert.equal(parseHoursWindow('abc'), null);
  assert.equal(parseHoursWindow('5-5'), null);
  assert.equal(inHoursWindow(at(15), null), true);
});

test('isBrokenAudio: an unreadable webm is skipped, other errors are not', () => {
  const { isBrokenAudio } = require('./lib');
  const ebml = new Error('Command failed: /opt/homebrew/bin/ffmpeg -y -loglevel error -i a.webm -ar 16000 a.wav\n[in#0 @ 0x1] 0x00 at pos 36 (0x24) invalid as first byte of an EBML number\nError opening input: End of file');
  assert.equal(isBrokenAudio(ebml), true);
  assert.equal(isBrokenAudio(new Error('Command failed: ffmpeg -i x.webm\nx.webm: Invalid data found when processing input')), true);
  assert.equal(isBrokenAudio(new Error('Command failed: whisper-cli -m model.bin')), false);
  assert.equal(isBrokenAudio(new Error('14 UNAVAILABLE: No connection established')), false);
  assert.equal(isBrokenAudio(null), false);
  assert.equal(isBrokenAudio(new Error('Command failed: ffmpeg -i a.webm\na.webm: Permission denied\nError opening input: End of file')), false);
  assert.equal(isBrokenAudio(new Error('Command failed: ffmpeg -i a.webm\nError opening input: No such file or directory')), false);
});

test('ASR audit 2026-12-18: the learner\'s slow speech stays in longer chunks', () => {
  const { groupChunks, STUDENT_CHUNKS } = require('./lib');
  // an A1 learner: 1–2 s of speech with 1.5 s pauses — one chunk for the learner, four scraps with the default
  const slow = [{ startMs: 0, endMs: 1500 }, { startMs: 3000, endMs: 4200 }, { startMs: 5700, endMs: 7500 }, { startMs: 9000, endMs: 10000 }];
  assert.equal(groupChunks(slow, { padMs: 0 }).length, 4);
  assert.deepEqual(groupChunks(slow, { padMs: 0, ...STUDENT_CHUNKS }), [{ startMs: 0, endMs: 10000 }]);
  // still under whisper's 30 s window, and a long pause still cuts
  assert.equal(groupChunks([{ startMs: 0, endMs: 20000 }, { startMs: 21000, endMs: 30000 }], { padMs: 0, ...STUDENT_CHUNKS }).length, 2);
  assert.equal(groupChunks([{ startMs: 0, endMs: 1000 }, { startMs: 3500, endMs: 4000 }], { padMs: 0, ...STUDENT_CHUNKS }).length, 2);
});

test('ASR audit: words the second pass heard differently are unsure', () => {
  const { unmatchedWords, markDisagreement } = require('./lib');
  assert.deepEqual(unmatchedWords(['Ma', 'ei', 'jõu.'], ['Ma', 'ei', 'joo.']), [2]);
  assert.deepEqual(unmatchedWords(['Ma', 'ei', 'joo', 'piima.'], ['ma', 'ei', 'joo', 'piima']), [], 'case and punctuation do not count');
  assert.deepEqual(unmatchedWords(['a', 'b', 'c'], ['a', 'c']), [1], 'a word the second pass did not hear');
  assert.deepEqual(unmatchedWords(['a', 'c'], ['a', 'b', 'c']), [], 'a word only the second pass heard marks nothing');
  const lines = [{ text: 'Pärast lõunat', unsure: [0] }, { text: 'me ei saa küll.' }];
  assert.deepEqual(markDisagreement(lines, 'Pärast lõunat me ei saanud.'), [
    { text: 'Pärast lõunat', unsure: [0], asr2: true },
    { text: 'me ei saa küll.', unsure: [2, 3], asrCheck: 2, asr2: true, asrDel: [2] },
  ]);
  assert.deepEqual(markDisagreement(lines, 'Pärast lõunat me ei saa küll'), lines.map((l) => ({ ...l, asr2: true })), 'the same text: nothing marked, but read twice');
});

test('level gate: the second reading also says which words were lost or extra (AUTO_LABEL 2026-12-18)', () => {
  const { alignWords, markDisagreement, mergeDialogue } = require('./lib');
  // a lost first word: only the second reading heard „Mul”
  assert.deepEqual(alignWords(['On', 'kõik', 'korras.'], ['Mul', 'on', 'kõik', 'korras']), { sub: [], del: [], ins: [0] });
  // a substitution and an extra word at the end („Ma ei jõu” vs „Ma ei joo piima”)
  assert.deepEqual(alignWords(['Ma', 'ei', 'jõu.'], ['Ma', 'ei', 'joo', 'piima']), { sub: [2], del: [], ins: [2] }, 'one word read differently, one extra inside the sentence');
  assert.deepEqual(alignWords(['a', 'b', 'c'], ['a', 'c']), { sub: [], del: [1], ins: [] });
  // an extra word between two lines goes to the later line; after the last word, to the last line
  const two = markDisagreement([{ text: 'Kus tuli minu päev.' }, { text: 'On kõik korras.' }], 'Kus tuli minu päev mul on kõik korras jah');
  assert.deepEqual(two[0], { text: 'Kus tuli minu päev.', asr2: true });
  assert.deepEqual(two[1], { text: 'On kõik korras.', asr2: true, asrIns: [0, 3] });
  // merging lines shifts the indexes like `unsure`; read twice only when both parts were
  const merged = mergeDialogue([
    { speaker: 'student', startMs: 0, endMs: 1000, text: 'Ma elan.', lang: 'et', asr2: true, asrDel: [1] },
    { speaker: 'student', startMs: 1100, endMs: 2000, text: 'On kõik korras.', lang: 'et', asr2: true, asrIns: [0] },
  ]);
  assert.deepEqual(merged[0], { speaker: 'student', startMs: 0, endMs: 2000, text: 'Ma elan. On kõik korras.', lang: 'et', asr2: true, asrDel: [1], asrIns: [2] });
  const half = mergeDialogue([
    { speaker: 'student', startMs: 0, endMs: 1000, text: 'Ma elan.', lang: 'et', asr2: true },
    { speaker: 'student', startMs: 1100, endMs: 2000, text: 'On kõik korras.', lang: 'et' },
  ]);
  assert.equal(half[0].asr2, undefined);
});

test('ASR audit: the Estonian part of a mixed phrase and invented English', () => {
  const { estonianRuns, isLongEnglish, markEnglish, mergeDialogue, mixedCandidate } = require('./lib');
  // only a doubtful Russian chunk is tried (the audit: clear Russian 0.98–1.0, the mixed ones 0.83 and 0.92)
  assert.equal(mixedCandidate({ lang: 'ru', p: 0.83 }, 'Может на протяжении четырнадцати дней.'), true);
  assert.equal(mixedCandidate({ lang: 'ru', p: 0.998 }, 'А я же могу нажимать?'), false);
  assert.equal(mixedCandidate({ lang: 'ru', p: 0.99 }, 'Это Tartu.'), true);
  const known = new Set(['ma', 'ei', 'joo', 'piima', 'see', 'on', 'neliteist', 'päeva', 'jooksul']);
  const isKnown = (w) => known.has(w);
  assert.deepEqual(estonianRuns('Ne pjom moloko. Ma ei joo piima.', isKnown), ['Ma ei joo piima.']);
  assert.deepEqual(estonianRuns('Kaubast see on neliteist päeva jooksul', isKnown), ['see on neliteist päeva jooksul']);
  assert.deepEqual(estonianRuns('see poist päeva', isKnown), ['see poist päeva'], 'one unknown word between known ones stays');
  assert.deepEqual(estonianRuns('ma on see', isKnown), [], 'short words are not enough');
  assert.deepEqual(estonianRuns('Ma ei joo.', isKnown), [], 'two words of 3+ letters are needed');
  assert.deepEqual(estonianRuns('Может на протяжении', isKnown), []);
  assert.equal(isLongEnglish("How many of the most found here to the one of the time? And then you can't be a little bit more."), true);
  assert.equal(isLongEnglish('Ma käisin poes ja ostsin leiba.'), false);
  assert.equal(isLongEnglish('I love it.'), false, 'short English is isEnglishNoise\'s');
  assert.deepEqual(markEnglish({ text: 'And then you can be a little bit more' }).unsure, [0, 1, 2, 3, 4, 5, 6, 7, 8]);
  // a mixed line keeps its mark and is never merged with a plain Estonian line
  const merged = mergeDialogue([
    { speaker: 'student', startMs: 0, endMs: 1000, text: 'Ma elan.', lang: 'et' },
    { speaker: 'student', startMs: 1001, endMs: 2000, text: 'Ma ei joo piima.', lang: 'et', mixed: true },
    { speaker: 'student', startMs: 2100, endMs: 3000, text: 'Aitäh.', lang: 'et', asrCheck: 1, unsure: [0] },
  ]);
  assert.deepEqual(merged.map((l) => [l.text, Boolean(l.mixed), l.asrCheck || 0]), [['Ma elan.', false, 0], ['Ma ei joo piima.', true, 0], ['Aitäh.', false, 1]]);
});

test('MEASURES_SPEC §7: the learner\'s word times, collapsed repeats and VAD intervals', () => {
  const { parseWhisperJson, mergeDialogue, collapseRepeatsCount, flatIntervals, fitWordTimes } = require('./lib');
  const tok = (text, from, to, p = 0.9) => ({ text, offsets: { from, to }, p });
  const json = { transcription: [{ offsets: { from: 20, to: 2000 }, text: ' Mul on kõik.', tokens: [tok('[_BEG_]', 0, 0), tok(' Mul', 20, 400), tok(' on', 600, 890), tok(' k', 900, 940), tok('õik', 940, 1620), tok('.', 1620, 1700)] }] };
  const [line] = parseWhisperJson(json, { speaker: 'student', offsetMs: 10000, wordTimes: true });
  assert.deepEqual(line, { speaker: 'student', startMs: 10020, endMs: 12000, text: 'Mul on kõik.', wordMs: [0, 380, 580, 870, 880, 1680] });
  assert.equal(parseWhisperJson(json, { speaker: 'teacher', offsetMs: 0 })[0].wordMs, undefined, 'only when asked (the learner\'s track)');
  assert.deepEqual(collapseRepeatsCount('eestlase eestlase eestlase eestlase ja'), { text: 'eestlase ja', repeats: 3 });
  assert.equal(parseWhisperJson({ transcription: [{ offsets: { from: 0, to: 1 }, text: 'ja ja ja ja' }] }, { speaker: 'student' })[0].repeats, 3);
  // merged lines: times shifted to the merged line's start; a part without times drops them (they would not match)
  const merged = mergeDialogue([
    { speaker: 'student', startMs: 1000, endMs: 2000, text: 'Ma elan', lang: 'et', wordMs: [0, 300, 400, 900], repeats: 1 },
    { speaker: 'student', startMs: 2500, endMs: 3000, text: 'Tartus.', lang: 'et', wordMs: [0, 500] },
  ]);
  assert.deepEqual(merged, [{ speaker: 'student', startMs: 1000, endMs: 3000, text: 'Ma elan Tartus.', lang: 'et', repeats: 1, wordMs: [0, 300, 400, 900, 1500, 2000] }]);
  assert.equal(mergeDialogue([{ ...merged[0], startMs: 0, endMs: 100 }, { speaker: 'student', startMs: 200, endMs: 300, text: 'Jah.', lang: 'et' }])[0].wordMs, undefined);
  assert.deepEqual(flatIntervals([{ startMs: 100, endMs: 900 }, { startMs: 1500, endMs: 2000 }], 300000), [300100, 300900, 301500, 302000]);
  // too big: word times go first from rawLines, then from the transcript
  const raw = [{ speaker: 'student', startMs: 0, endMs: 1, text: 'a b', wordMs: [0, 1, 2, 3] }];
  assert.deepEqual(fitWordTimes(raw).rawLines, raw);
  const small = fitWordTimes(raw, null, { budget: 140 });
  assert.equal(small.rawLines[0].wordMs, undefined);
  assert.deepEqual(small.transcript[0].wordMs, [0, 1, 2, 3]);
  assert.equal(fitWordTimes(raw, null, { budget: 10 }).transcript[0].wordMs, undefined);
});

test('unmatchedWords ends on words without letters (a dash, a lone comma)', () => {
  const { unmatchedWords } = require('./lib');
  assert.deepEqual(unmatchedWords(['–', 'Ma', '–', 'elan'], ['ma', 'elan']), []);
  assert.deepEqual(unmatchedWords(['–', 'x'], []), [1]);
  assert.deepEqual(unmatchedWords(['–', '–'], ['a']), []);
  for (let k = 0; k < 200; k += 1) {
    const pick = () => Array.from({ length: k % 7 }, (_, i) => ['–', 'a', 'b', ''][(k * 7 + i * 3) % 4]).filter((w) => w !== '');
    assert.ok(Array.isArray(unmatchedWords(pick(), pick().reverse())));
  }
});

test('withParts: the finer default chunks inside each learner chunk', () => {
  const { withParts, groupChunks, STUDENT_CHUNKS } = require('./lib');
  const speech = [{ startMs: 0, endMs: 1500 }, { startMs: 3000, endMs: 4200 }, { startMs: 9000, endMs: 10000 }];
  const got = withParts(groupChunks(speech, { padMs: 0, ...STUDENT_CHUNKS }), groupChunks(speech, { padMs: 0 }));
  assert.deepEqual(got, [
    { startMs: 0, endMs: 4200, parts: [{ startMs: 0, endMs: 1500 }, { startMs: 3000, endMs: 4200 }] },
    { startMs: 9000, endMs: 10000, parts: [{ startMs: 9000, endMs: 10000 }] },
  ]);
});
