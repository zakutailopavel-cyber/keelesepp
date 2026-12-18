'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { learnerSentences, isCorrection, parseSummary, needsAnalysis, failedAnalysisUpdate, summaryPrompt, ANALYSIS_VERSION, teacherRecasts, petLessonStats } = require('./analysis');

test('takes the learner\'s Estonian sentences only', () => {
  const transcript = [
    { speaker: 'teacher', startMs: 0, text: 'Kus sa elad?', lang: 'et' },
    { speaker: 'student', startMs: 1000, text: 'Ma elan Tallinnas koos minu ema. Majas.', lang: 'et', unsure: [3] },
    { speaker: 'student', startMs: 2000, text: 'Как сказать брат?', lang: 'ru' },
    { speaker: 'student', startMs: 3000, text: 'Mul on kaks vend.' }, // an older line without `lang`
    { speaker: 'student', startMs: 4000, text: 'Ну это Mul on' },
  ];
  // a sentence with one unsure word is judged, marked unsure (2026-12-10: was left out with its whole line)
  assert.deepEqual(learnerSentences(transcript), [
    { startMs: 1000, text: 'Ma elan Tallinnas koos minu ema.', unsure: true },
    { startMs: 3000, text: 'Mul on kaks vend.', unsure: false },
  ]);
});

test('unsure words are counted per sentence: a misheard sentence is left out, its sure neighbour is judged', () => {
  const line = (text, unsure) => ({ speaker: 'student', startMs: 0, text, lang: 'et', unsure });
  // words: 0 Tulla 1 meelde 2 kust 3 ma | 4 Ma 5 lähen 6 homme 7 pood.
  assert.deepEqual(learnerSentences([line('Tulla meelde kust ma. Ma lähen homme pood.', [0, 1, 3])]), [
    { startMs: 0, text: 'Ma lähen homme pood.', unsure: false },
  ]);
  // the unsure word is in the second sentence: only that one is marked
  assert.deepEqual(learnerSentences([line('Mul on kaks vend. Ma lähen homme pood.', [7])]).map((s) => s.unsure), [false, true]);
  // two unsure words of six (a third) is still judged; three of six is not
  assert.equal(learnerSentences([line('Eile ma käisin poes ja ostsin.', [1, 4])]).length, 1);
  assert.equal(learnerSentences([line('Eile ma käisin poes ja ostsin.', [1, 3, 4])]).length, 0);
});

test('a correction counts only when words changed', () => {
  assert.equal(isCorrection('Mul on kaks vend.', 'Mul on kaks venda.'), true);
  assert.equal(isCorrection('tere, minu nimi on Sofia', 'Tere! Minu nimi on Sofia.'), false);
  assert.equal(isCorrection('Mul on koer.', ''), false);
});

test('the summary is reduced to short strings; broken output gives nothing', () => {
  const s = parseSummary(JSON.stringify({ kokkuvote: ' Hea  tund. ', meeldis: ['joonistamine', 3, ''], raske: 'not a list', jargmiseks: ['a', 'b', 'c', 'd', 'e', 'f'], extra: 'x' }));
  assert.deepEqual(s, { kokkuvote: 'Hea tund.', meeldis: ['joonistamine', '3'], raske: [], jargmiseks: ['a', 'b', 'c', 'd', 'e'] });
  assert.equal(parseSummary('not json'), null);
  assert.equal(parseSummary('{}'), null);
});

test('gemma4 / qwen3 JSON in a ```json fence with words around it is read; gemma3 bare JSON as before', () => {
  const { jsonOf, parseSentences, parseReading } = require('./analysis');
  const body = { kokkuvote: 'Tund', meeldis: ['a'], raske: ['b'], jargmiseks: ['c'] };
  assert.deepEqual(parseSummary('```json\n' + JSON.stringify(body) + '\n```'), body);
  assert.deepEqual(parseSummary('Вот разбор:\n```json\n' + JSON.stringify(body) + '\n```\nНадеюсь, поможет.'), body);
  assert.deepEqual(parseSummary(JSON.stringify(body)), body);
  assert.equal(parseSummary('```json\n{"kokkuvote": "Tund", "meeldis": ['), null); // cut off mid-answer
  assert.equal(jsonOf(''), null);
  // a misspelt key (gemma4 wrote „jargmaks”) still lands in its place
  assert.deepEqual(parseSummary('```json\n{"kokkuvõte": "Tund", "meeldis": [], "raske": ["b"], "jargmaks": ["c"]}\n```'), { kokkuvote: 'Tund', meeldis: [], raske: ['b'], jargmiseks: ['c'] });
  assert.deepEqual(parseSummary('{"kokkuvote": "Tund", "järgmiseks": ["c"]}').jargmiseks, ['c']);
  assert.deepEqual(parseSentences('```json\n{"laused": ["Minu [ema] on õpetaja."]}\n```'), ['Minu [ema] on õpetaja.']);
  assert.deepEqual(parseSentences('```json\n["Mul on [koer]."]\n```'), ['Mul on [koer].']);
  // gemma4 adds a note and a second block after the first one: the first block is used
  const twice = '```json\n{"laused": ["Minu [ema] on õpetaja.", "Ta ütles: \\"tere {sõber}\\" [mulle]."]}\n```\n\n*Märkus: lünk {x} …*\n\n```json\n{"laused": ["See on [teine]."';
  assert.deepEqual(parseSentences(twice), ['Minu [ema] on õpetaja.', 'Ta ütles: "tere {sõber}" [mulle].']);
  assert.equal(parseReading('```json\n' + JSON.stringify({ pealkiri: 'P', tekst: 'Mari ärkab kell seitse. '.repeat(6), kysimused: [] }) + '\n```').title, 'P');
});

test('gemma3 is asked with format json, gemma4 / qwen3 without it and with thinking off', () => {
  const { jsonRequest } = require('./analysis');
  const body = { prompt: 'p', options: { temperature: 0.2 } };
  assert.deepEqual(jsonRequest('gemma3:12b', body), { model: 'gemma3:12b', prompt: 'p', options: { temperature: 0.2 }, format: 'json' });
  assert.deepEqual(jsonRequest('gemma4:26b-a4b', body), { model: 'gemma4:26b-a4b', prompt: 'p', options: { temperature: 0.2 }, think: false });
  assert.equal(jsonRequest('qwen3:14b', body).format, undefined);
  assert.equal(jsonRequest('qwen3:14b', body).think, false);
});

test('an incomplete or broken summary is asked once more; the better answer is kept', async () => {
  const { askSummary } = require('./analysis');
  const full = { kokkuvote: 'Tund', meeldis: [], raske: ['b'], jargmiseks: ['c'] };
  const noAdvice = { ...full, jargmiseks: [] };
  const run = async (answers) => { const asked = []; const s = await askSummary(async (n) => { asked.push(n); const a = answers[n]; if (a instanceof Error) throw a; return a; }); return { s, asked }; };
  // complete at once: one call
  assert.deepEqual(await run(['```json\n' + JSON.stringify(full) + '\n```']), { s: full, asked: [0] });
  // „jargmiseks” empty → second try fills it
  assert.deepEqual(await run([JSON.stringify(noAdvice), JSON.stringify(full)]), { s: full, asked: [0, 1] });
  // unparsable (cut off / empty) → second try
  assert.deepEqual(await run(['', JSON.stringify(full)]), { s: full, asked: [0, 1] });
  // both incomplete → the first one stays
  assert.deepEqual((await run([JSON.stringify(noAdvice), '{"kokkuvote": "Muu"}'])).s, noAdvice);
  // first broken, second incomplete → the second one
  assert.deepEqual((await run(['', JSON.stringify(noAdvice)])).s, noAdvice);
  // the second call fails → the first answer is kept, no throw
  assert.deepEqual((await run([JSON.stringify(noAdvice), new Error('Ollama 500')])).s, noAdvice);
  // both broken → null, never more than two calls
  assert.deepEqual(await run(['', 'x']), { s: null, asked: [0, 1] });
  // the first call failing throws as before
  await assert.rejects(() => run([new Error('Ollama 500')]));
});

test('only finished recordings with text and without this analysis version are analysed', () => {
  const done = { status: 'done', transcript: [{ speaker: 'student', text: 'Tere' }] };
  assert.equal(needsAnalysis(done), true);
  assert.equal(needsAnalysis({ ...done, analysis: { version: ANALYSIS_VERSION } }), false);
  assert.equal(needsAnalysis({ ...done, status: 'recording' }), false);
  assert.equal(needsAnalysis({ ...done, transcript: [] }), false);
  assert.match(summaryPrompt([{ speaker: 'student', startMs: 61000, text: 'Tere' }]), /\[1:01\] Õpilane: Tere/);
});

test('one lesson: the parts of one invitation on one day, joined in time order', () => {
  const { lessonParts, joinedTranscript, partsFinished } = require('./analysis');
  const all = [
    { id: 'b', invitationId: 'i', startedAt: '2026-10-09T15:38:00Z', status: 'done', transcript: [{ speaker: 'student', startMs: 500, endMs: 900, text: 'Kaks.' }] },
    { id: 'a', invitationId: 'i', startedAt: '2026-10-09T15:19:00Z', status: 'done', transcript: [{ speaker: 'teacher', startMs: 0, endMs: 400, text: 'Üks.' }] },
    { id: 'c', invitationId: 'i', startedAt: '2026-10-12T15:19:00Z', status: 'done', transcript: [] },
    { id: 'd', invitationId: 'other', startedAt: '2026-10-09T15:00:00Z', status: 'done', transcript: [] },
  ];
  const parts = lessonParts(all[0], all);
  assert.deepEqual(parts.map((p) => p.id), ['a', 'b']);
  assert.deepEqual(joinedTranscript(parts).map((l) => [l.text, l.startMs]), [['Üks.', 0], ['Kaks.', 1140500]]);
  assert.equal(partsFinished(parts), true);
  assert.equal(partsFinished([...parts, { status: 'transcribing' }]), false);
});

test('„Paku laused”: only sentences with exactly one gap, unique, at most the count', () => {
  const { parseSentences, withoutGap, sentencesPrompt } = require('./analysis');
  const raw = JSON.stringify({ laused: ['Minu [ema] on õpetaja.', 'Ilma lüngata lause.', 'Kaks [lünka] [siin].', 'minu [ema] on õpetaja.', '  Mul on kaks [venda].  '] });
  assert.deepEqual(parseSentences(raw, 5), ['Minu [ema] on õpetaja.', 'Mul on kaks [venda].']);
  assert.deepEqual(parseSentences('nonsense'), []);
  assert.equal(withoutGap('Mul on kaks [venda].'), 'Mul on kaks venda.');
  assert.match(sentencesPrompt({ topic: 'Minu pere', level: 'A2', grammar: 'osastav', count: 6 }), /Kirjuta 6 .*osastav/s);
});

test("the pet gets only simple numbers and the learner's own corrected sentences", () => {
  const { petLessonStats } = require('./analysis');
  const parts = [{ id: 'a', studentId: 's1', studentUid: 'u1', startedAt: '2026-10-09T15:00:00Z', endedAt: '2026-10-09T15:40:00Z' }];
  const transcript = [
    { speaker: 'student', text: 'Ma elan Tallinnas koos oma emaga.', lang: 'et' },
    { speaker: 'student', text: 'Как это сказать?', lang: 'ru' },
    { speaker: 'teacher', text: 'Väga hea!', lang: 'et' },
  ];
  const errors = [
    { startMs: 1000, said: 'Ma lähen pood täna.', corrected: 'Ma lähen poodi täna.', kind: 'vorm' },
    { startMs: 2000, said: 'Ma elan Tallinn.', corrected: 'Ma elan Tallinnas.', kind: 'vorm', unsure: true },
  ];
  const stats = petLessonStats({ parts, transcript, errors });
  assert.deepEqual(stats, {
    studentId: 's1', studentUid: 'u1', date: '2026-10-09T15:00:00Z', minutes: 40, studentWords: 9, estonianWords: 6, share: 67, longest: 6,
    practice: [{ said: 'Ma lähen pood täna.', corrected: 'Ma lähen poodi täna.', key: stats.practice[0].key, kind: 'vorm', topic: 'form', rule: 'forms', startMs: 1000, span: { said: [2, 3], corrected: [2, 3] } }],
    visibleFrom: '2026-10-10T05:00:00.000Z', lang: 'et',
  });
  assert.match(stats.practice[0].key, /^e[0-9a-z]+$/);
  assert.equal(petLessonStats({ parts: [{ ...parts[0], teacherUid: 't1' }], transcript, errors }).teacherUid, 't1');
  assert.equal(petLessonStats({ parts: [{ id: 'b' }], transcript }), null);
});

test('level filter: words above the level and the reading answer shape', async () => {
  const { loadDidactics, hardWords, parseReading, readingPrompt } = require('./analysis');
  const did = await loadDidactics();
  assert.ok(did && did.forms, 'the CRM didactics are found from the repository');
  assert.deepEqual(hardWords('Ma elan koos emaga Tallinnas. Keskkonnasõbralik tarbimine on oluline.', 'A2', did.forms), ['keskkonnasõbralik', 'tarbimine']);
  assert.deepEqual(hardWords('Keskkonnasõbralik tarbimine on oluline teema.', 'B2', did.forms), [], 'B2 knows these words');
  assert.ok(did.forms.B2 && did.forms.C1, 'B2 and C1 lists are loaded');
  const reading = parseReading(JSON.stringify({ pealkiri: 'Mari päev', tekst: 'Mari ärkab kell seitse. '.repeat(6), kysimused: [{ kysimus: 'Millal Mari ärkab?', vastus: 'kell [seitse]' }, { kysimus: '', vastus: 'x' }] }));
  assert.equal(reading.title, 'Mari päev');
  assert.deepEqual(reading.questions, [{ q: 'Millal Mari ärkab?', a: 'kell seitse' }]);
  assert.equal(parseReading('{"tekst": "liiga lühike"}'), null);
  assert.match(readingPrompt({ topic: 'Pere', norm: did.LEVELS.B1 }), /Miks/);
});

test('a -mine noun counts as its verb', async () => {
  const { loadDidactics, wordLevel } = require('./analysis');
  const did = await loadDidactics();
  assert.equal(wordLevel('raiskamisest', did.forms), wordLevel('raiskama', did.forms));
  assert.ok(wordLevel('õppimine', did.forms));
});

test('the EKI grammar profile gives the targets of a level and what is known before', async () => {
  const { loadDidactics, ekiGrammar } = require('./analysis');
  const did = await loadDidactics();
  assert.ok(did.grammarProfile, 'grammarProfile.json is found');
  const g = ekiGrammar(did.grammarProfile, 'B1-');
  assert.equal(g.level, 'B1');
  assert.ok(g.targets.length > 50 && g.known.length > 100);
});

test('EKI evaluation summary: levels, what is above the level, the highest forms used', () => {
  const { summarizeEvaluation, sentencesOf } = require('./analysis');
  const s = summarizeEvaluation({
    evaluatedText: [{ text: 'Ma', lemma: 'mina', pos: 'P', level: 'A1' }, { text: 'ostaksin', lemma: 'ostma', pos: 'V', level: 'A1' }, { text: '.', pos: 'Z', level: '' }],
    evaluatedGrammarText: [{ text: 'ostaksin', level: 'B1', formXinfo: 'tingiv kõneviis' }, { text: 'Ma', level: 'A1', formXinfo: 'ainsuse nimetav' }],
  }, 'A2');
  assert.equal(s.words, 2);
  assert.deepEqual(s.aboveForms, [{ text: 'ostaksin', lemma: undefined, level: 'B1', form: 'tingiv kõneviis' }]);
  assert.deepEqual(s.topForms[0], { text: 'ostaksin', level: 'B1', form: 'tingiv kõneviis' });
  assert.deepEqual(sentencesOf('Ma elan Tallinnas. Jah. Mul on koer!'), ['Ma elan Tallinnas.', 'Mul on koer!']);
});

test('foreign recognition noise and lists of one word\'s forms are not checked (owner 2026-10-10)', () => {
  const { looksEstonian, isFormList, learnerSpeech } = require('./analysis');
  const line = (text) => ({ speaker: 'student', startMs: 0, text, lang: 'et' });
  const transcript = ['The bovli out of the book.', 'Minera é sra do pojo.', "I'm still guys. Yeah.", 'Jõgi jõe jõge.', ', käsi, käe, kätt.', 'Ravi, ravimu, ravimud.', 'Olulik näitaja.', 'Minu sõber võttis kaasa väikese.'].map(line);
  assert.deepEqual(learnerSentences(transcript).map((s) => s.text), ['Olulik näitaja.', 'Minu sõber võttis kaasa väikese.']);
  assert.equal(looksEstonian('Ma elan Tallinnas.'), true);
  assert.equal(looksEstonian('See on minu maja ja me elame siin.'), true);
  assert.equal(looksEstonian('from the way you before.'), false);
  assert.equal(isFormList('Suur, suur, suurt.'), true);
  assert.equal(isFormList('Ma lähen koju.'), false);
  const speech = learnerSpeech([line('The bovli out of the book.'), line('Ma elan Tallinnas.'), { speaker: 'student', text: 'Я не знаю', lang: 'ru' }]);
  assert.deepEqual(speech, { words: 12, langWords: 3 });
});

test('„Pole viga”: a correction dismissed in two lessons is skipped, one dismissal is not enough', () => {
  const { dismissedPairs, isDismissed, feedbackPair, FEEDBACK_MIN } = require('./analysis');
  assert.equal(FEEDBACK_MIN, 2);
  assert.equal(feedbackPair('Ma lähen poodi.', 'Ma lähen  poodi!'), feedbackPair('ma lähen poodi', 'Ma lähen poodi'));
  const feedback = [
    { said: 'Mul on kaks vend.', corrected: 'Mul on kaks venda.', recordingId: 'a' },
    { said: 'mul on kaks vend', corrected: 'Mul on kaks venda!', recordingId: 'b' },
    // the same lesson twice counts once
    { said: 'Ta tuleb homme.', corrected: 'Ta tuleb homme ka.', recordingId: 'c' },
    { said: 'Ta tuleb homme.', corrected: 'Ta tuleb homme ka.', recordingId: 'c' },
    { said: '', corrected: 'x', recordingId: 'd' },
  ];
  const pairs = dismissedPairs(feedback);
  assert.equal(pairs.size, 1);
  assert.equal(isDismissed(pairs, 'Mul on kaks vend.', 'Mul on kaks venda.'), true);
  assert.equal(isDismissed(pairs, 'Ta tuleb homme.', 'Ta tuleb homme ka.'), false);
  assert.equal(isDismissed(pairs, 'Mul on kaks vend.', 'Mul on kaks vendi.'), false, 'another correction of the same sentence stays');
  assert.equal(isDismissed(new Set(), 'a b', 'a c'), false);
  assert.equal(isDismissed(undefined, 'a b', 'a c'), false);
});

// second look (owner 2026-12-03): noise out, doubtful marked unsure, no verdict = unchanged; teacher recasts untouched
test('applyReview drops noise, marks doubtful unsure and keeps the rest', () => {
  const { parseReview, applyReview, reviewPrompt } = require('./analysis');
  const teacher = { said: 'a', corrected: 'b', source: 'teacher' };
  const real = { said: 'Ma teeks palju.', corrected: 'Ma teeksin palju.' };
  const noise = { said: 'Tulla meelde, kust ma.', corrected: 'Tuleb nii kuus.' };
  const doubt = { said: 'Siis ma ei saa jala.', corrected: 'Siis ma ei saa jalga.' };
  const silent = { said: 'x', corrected: 'y' };
  const sent = [real, noise, doubt, silent];
  assert.match(reviewPrompt(sent), /4\. сказал\(а\): «x» → исправлено: «y»/);
  assert.match(reviewPrompt([{ said: 'Ma lähen pood.', corrected: 'Ma lähen poodi.', unsure: true }]), /«Ma lähen poodi\.» \(распознавание неуверенное\)/);
  const verdicts = parseReview('```json\n{"items":[{"n":1,"verdict":"real"},{"n":2,"verdict":"noise","why":"бессмыслица"},{"n":3,"verdict":"doubtful","why":"jalgsi"},{"n":9,"verdict":"noise"}]}\n```', sent.length);
  assert.equal(verdicts.size, 3);
  const out = applyReview([teacher, ...sent], sent, verdicts);
  assert.deepEqual(out.errors.map((e) => e.said), ['a', 'Ma teeks palju.', 'Siis ma ei saa jala.', 'x']);
  assert.equal(out.errors[2].unsure, true);
  assert.equal(out.errors[2].review, 'jalgsi');
  assert.deepEqual(out.dropped, [{ said: 'Tulla meelde, kust ma.', corrected: 'Tuleb nii kuus.', why: 'бессмыслица' }]);
  assert.equal(out.doubtful, 1);
  assert.equal(parseReview('not json', 3).size, 0);
});

test("Harjuta from the learner's own sentences: chosen like „Koosta kodutöö vigadest”", () => {
  const { petPractice, practiceProblem } = require('./analysis');
  const e = (said, corrected, extra = {}) => ({ said, corrected, kind: 'vorm', ...extra });
  assert.equal(practiceProblem(e('Ma lähen', 'Ma lähen ära')), 'short');
  assert.equal(practiceProblem(e(Array(23).fill('sõna').join(' '), `${Array(22).fill('sõna').join(' ')} veel`)), 'long');
  assert.equal(practiceProblem(e('Ma lähen pood täna.', 'Ma lähen poodi täna.', { unsure: true })), 'unsure');
  assert.equal(practiceProblem(e('Ma lähen pood täna.', 'Ma lähen poodi täna.', { unsure: ['pood'] })), 'unsure');
  assert.equal(practiceProblem(e('Ma lähen pood täna.', 'Ma lähen poodi täna.', { source: 'teacher' })), 'teacher');
  assert.equal(practiceProblem(e('Ma lähen pood täna.', 'Sina tuled koolist eile.')), 'rewrite');
  assert.equal(practiceProblem(e('Ma lähen poodi.', 'Ma lähen poodi!')), 'same');
  assert.equal(practiceProblem(e('Ma lähen pood täna.', 'Ma lähen poodi täna.')), '');

  // at most 6, the main topic first, then back in lesson order; one sentence once
  const many = [
    e('Mina elan suur maja.', 'Mina elan suures majas.', { startMs: 100 }),
    e('Täna ma lähen kooli.', 'Täna lähen ma kooli.', { kind: 'sõnajärg', startMs: 200 }),
    e('Eile ma käisin poes.', 'Eile käisin ma poes.', { kind: 'sõnajärg', startMs: 300 }),
    e('Täna ma lähen kooli.', 'Täna lähen ma kooli.', { kind: 'sõnajärg', startMs: 350 }),
    e('Mul on palju sõbrad.', 'Mul on palju sõpru.', { startMs: 400 }),
    e('Ma ostan kaks leib.', 'Ma ostan kaks leiba.', { startMs: 500 }),
    e('Ma joon kohv hommikul.', 'Ma joon kohvi hommikul.', { startMs: 600 }),
    e('Homme ma sõidan Tartu.', 'Homme sõidan ma Tartusse.', { kind: 'sõnajärg, vorm', startMs: 700 }),
    e('Ma näen see film.', 'Ma näen seda filmi.', { startMs: 800 }),
  ];
  const list = petPractice(many, { topicKey: 'order' });
  assert.equal(list.length, 6);
  assert.deepEqual(list.filter((x) => x.topic === 'order').map((x) => x.startMs), [200, 300, 700]);
  assert.deepEqual(list.map((x) => x.startMs), [...list.map((x) => x.startMs)].sort((a, b) => a - b));
  assert.equal(list.filter((x) => x.corrected === 'Täna lähen ma kooli.').length, 1);
  assert.equal(list.find((x) => x.topic === 'order').rule, 'word-order');
  assert.deepEqual(list.find((x) => x.startMs === 200).span, { said: [1, 3], corrected: [1, 3] });

  // „Pole viga” (an active mark by key, or the same pair at another time) is left out; an undone mark is not
  const [a, b] = [many[0], many[4]];
  const { errorKey } = require('./analysis');
  const review = {
    [errorKey(a)]: { said: a.said, corrected: a.corrected, at: '2026-12-09T10:00:00Z' },
    x: { said: b.said, corrected: b.corrected, at: '2026-12-09T10:00:00Z', undoneAt: '2026-12-09T10:05:00Z' },
  };
  const kept = petPractice([a, b, { ...a, startMs: 9999 }], { review });
  assert.deepEqual(kept.map((x) => x.said), [b.said]);
});

test('Harjuta key is the CRM errorKey (the same id as „Pole viga”)', async () => {
  const { errorKey } = require('./analysis');
  const crm = await import('../../crm-v2/src/features/lesson-recording/errorReview.js');
  for (const x of [{}, { startMs: 1234.6, said: 'Ma lähen pood.', corrected: 'Ma lähen poodi.' }, { startMs: 0, said: 'Õhtul söön ma šokolaadi', corrected: 'Õhtul söön šokolaadi' }]) {
    assert.equal(errorKey(x), crm.errorKey(x));
  }
});

test('Harjuta shows the sentences the next morning at 8:00 Tallinn time', () => {
  const { visibleFrom } = require('./analysis');
  assert.equal(visibleFrom('2026-12-09T15:00:00Z'), '2026-12-10T06:00:00.000Z'); // winter, +2
  assert.equal(visibleFrom('2026-12-09T22:30:00Z'), '2026-12-11T06:00:00.000Z'); // already the 10th in Tallinn
  assert.equal(visibleFrom('2026-07-01T10:00:00Z'), '2026-07-02T05:00:00.000Z'); // summer, +3
  assert.equal(visibleFrom('2026-03-28T12:00:00Z'), '2026-03-29T05:00:00.000Z'); // summer time starts that night
  assert.equal(visibleFrom(''), '');
});

// SYSTEM_MAP fix 9: a failed re-run never wipes the analysis the CRM already shows
test('a failed re-analysis keeps the earlier analysis and notes the failure next to it', () => {
  const old = { version: ANALYSIS_VERSION - 1, errors: [{ said: 'Mul on kaks vend.', corrected: 'Mul on kaks venda.' }], summary: { raske: ['käänded'] }, analyzedAt: '2026-11-01T02:00:00Z' };
  const update = failedAnalysisUpdate(old, new Error('Ollama 503 busy'), '2026-12-10T02:00:00Z');
  assert.deepEqual(Object.keys(update), ['analysis.retry']);
  assert.deepEqual(update['analysis.retry'], { version: ANALYSIS_VERSION, error: 'Ollama 503 busy', attempts: 1, at: '2026-12-10T02:00:00Z' });
  // the kept analysis with its retry note: a passing failure is tried again, at most three times; a hard one is not
  const done = { status: 'done', transcript: [{ speaker: 'student', text: 'Tere.' }] };
  const kept = { ...old, retry: update['analysis.retry'] };
  assert.equal(needsAnalysis({ ...done, analysis: kept }), true);
  const second = failedAnalysisUpdate(kept, 'timeout', 'x')['analysis.retry'];
  assert.equal(second.attempts, 2);
  assert.equal(needsAnalysis({ ...done, analysis: { ...old, retry: { ...second, attempts: 3 } } }), false);
  assert.equal(needsAnalysis({ ...done, analysis: { ...old, retry: { version: ANALYSIS_VERSION, error: 'ffmpeg exited 1', attempts: 1 } } }), false);
  // a retry note of an older version does not stop a newer version from running
  assert.equal(needsAnalysis({ ...done, analysis: { ...old, retry: { version: ANALYSIS_VERSION - 1, error: 'ffmpeg', attempts: 3 } } }), true);
});

test('a failed first analysis is saved as the failure note, as before', () => {
  const first = failedAnalysisUpdate(null, new Error('timeout'), 't1');
  assert.deepEqual(first, { analysis: { version: ANALYSIS_VERSION, error: 'timeout', attempts: 1, analyzedAt: 't1' } });
  const again = failedAnalysisUpdate(first.analysis, new Error('timeout'), 't2');
  assert.equal(again.analysis.attempts, 2);
  // a later part's pointer is not a result either
  assert.ok(failedAnalysisUpdate({ version: ANALYSIS_VERSION - 1, partOf: 'rec-a' }, 'x').analysis);
});

test('review 2026-12-10: unsure sentences stay marked in recasts and out of „Pikim lause”', () => {
  const transcript = [
    { speaker: 'student', startMs: 0, lang: 'et', text: 'Ma lähen homme raamatukogu.', unsure: [3] },
    { speaker: 'teacher', startMs: 3000, lang: 'et', text: 'Ma lähen homme raamatukokku.' },
    { speaker: 'student', startMs: 60000, lang: 'et', text: 'Mul on suur pere.' },
  ];
  assert.equal(teacherRecasts(transcript)[0].unsure, true);
  const stats = petLessonStats({ parts: [{ studentUid: 'u', studentId: 's', startedAt: '2026-12-01T10:00:00Z' }], transcript, errors: [] });
  assert.equal(stats.longest, 4);
});

test('review 2026-12-10: sentences read aloud do not use up the sentence cap', () => {
  const read = Array.from({ length: 130 }, (_, i) => ({ speaker: 'student', startMs: i * 60000, lang: 'et', text: 'Ma loen seda teksti praegu.' }));
  const own = { speaker: 'student', startMs: 130 * 60000, lang: 'et', text: 'Mul on kaks vend.' };
  const out = learnerSentences([...read, own], 'et', null, { isRead: (t) => t.startsWith('Ma loen') });
  assert.deepEqual(out.map((s) => s.text), ['Mul on kaks vend.']);
});

test('ASR audit 2026-12-18: the Estonian part of a mixed phrase is judged only as „kontrolli”', () => {
  const { learnerSentences } = require('./analysis');
  const transcript = [
    { speaker: 'student', startMs: 0, endMs: 1000, text: 'Не пьём молоко.', lang: 'ru' },
    { speaker: 'student', startMs: 1, endMs: 2000, text: 'Ma ei joo piima.', lang: 'et', mixed: true },
    { speaker: 'student', startMs: 9000, endMs: 10000, text: 'Ma elan Tartus.', lang: 'et' },
  ];
  assert.deepEqual(learnerSentences(transcript, 'et').map((s) => [s.text, s.unsure]), [['Ma ei joo piima.', true], ['Ma elan Tartus.', false]]);
});

test('ASR audit 2026-12-18: weak learners\' sentences (2+ unknown words) go to „kontrolli”, not away; cap 200', () => {
  const { vocabularyCheck, MAX_SENTENCES } = require('./analysis');
  const forms = { A1: new Set(['ma', 'lähen', 'poodi', 'ja', 'ostan', 'leiba']) };
  assert.equal(MAX_SENTENCES, 200);
  assert.equal(vocabularyCheck('Ma lähen poodi.', forms), 'ok');
  assert.equal(vocabularyCheck('Ma lähen poodi ja ostan leibu.', forms), 'ok');
  assert.equal(vocabularyCheck('Ma lähän poodi ja ostan leibu.', forms), 'unsure');
  assert.equal(vocabularyCheck('Tolge pisud lähen.', forms), 'no');
  const line = (text, startMs = 0) => ({ speaker: 'student', startMs, text, lang: 'et' });
  const out = learnerSentences([line('Ma lähän poodi ja ostan leibu.'), line('Tolge pisud lähen.', 1000), line('Ma lähen poodi.', 2000)], 'et', forms);
  assert.deepEqual(out.map((s) => [s.text, s.unsure]), [['Ma lähän poodi ja ostan leibu.', true], ['Ma lähen poodi.', false]]);
  const many = Array.from({ length: 150 }, (_, i) => line(`Ma lähen poodi number ${i}.`, i * 60000));
  assert.equal(learnerSentences(many).length, 150);
});
