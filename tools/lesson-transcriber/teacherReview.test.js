'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fixture = require('./fixtures/teacher_review_lesson.json');
const { joinedTranscript } = require('./analysis');
const {
  parseClock, duration, studentTurns, reviewNumbers, lightOf, homeLine, ruleItems, ruleNext, reviewPrompt, parseReviewAnswer, knownFrom,
  reviewFocus, answerOf, rebuildReview, storageIo, RESPONSE_FILE,
  buildReview, makeReview, joinedSegments, shortName, mergeIndex, indexEntry, writeTeacherReview, isFresh, reviewPath, teacherIndexPath, OWNER_INDEX_PATH,
} = require('./teacherReview');

const MIN = 60 * 1000;
const line = (speaker, lang, startS, endS, text = lang === 'ru' ? 'Это пример.' : 'See on näide.') => ({ speaker, lang, startMs: startS * 1000, endMs: endS * 1000, text });

test('clock and duration helpers', () => {
  assert.equal(parseClock('23:40'), (23 * 60 + 40) * 1000);
  assert.equal(parseClock('1:02:03'), 3723000);
  assert.equal(parseClock('75:00'), 75 * MIN);
  assert.equal(parseClock('aeg'), null);
  assert.equal(parseClock(''), null);
  assert.equal(duration(90 * 1000), '1,5 min');
  assert.equal(duration(42 * 1000), '42 s');
  assert.equal(shortName('Mari Tamm'), 'Mari T.');
  assert.equal(shortName(''), 'Õpilane');
});

test('numbers: who spoke, in which language, scaled goal, the learner\'s turns', () => {
  const t = [
    line('teacher', 'ru', 0, 60),
    line('student', 'et', 60, 80),
    line('teacher', 'et', 80, 81), // backchannel: the turn goes on
    line('student', 'et', 81, 110),
    line('teacher', 'et', 110, 140),
    line('student', 'ru', 140, 150),
  ];
  const n = reviewNumbers(t, { lang: 'et', lessonMs: 30 * MIN });
  assert.equal(n.lessonMs, 30 * MIN);
  assert.equal(n.goalMs, 10 * MIN, '20 min per hour, scaled to 30 min');
  assert.equal(n.studentMs, 59000);
  assert.equal(n.studentTargetMs, 49000);
  assert.equal(n.teacherMs, 91000);
  assert.equal(n.teacherTargetMs, 31000);
  assert.ok(Math.abs(n.teacherTargetShare - 31 / 91) < 1e-9);
  assert.deepEqual(n.longestTurn, { startMs: 60000, ms: 50000 });
  assert.equal(n.longTurns, 1);
  assert.equal(n.timeline.length, 30);
  assert.equal(n.timeline[0], 'o', 'the first minute: the teacher in Russian');
  assert.equal(n.timeline[29], '-', 'nobody spoke at the end');
  assert.equal(n.otherTeacherMs, 0);
});

test('turns: a long teacher line or a pause ends the learner\'s turn', () => {
  const turns = studentTurns([line('student', 'et', 0, 10), line('teacher', 'et', 10, 15), line('student', 'et', 15, 20), line('student', 'et', 40, 45)], 'et');
  assert.deepEqual(turns.map((x) => x.ms), [10000, 5000, 5000]);
});

test('rules: little Estonian → „Räägi rohkem eesti keeles”, no feedback after a long turn → „Paranda 2–3 viga…”', () => {
  const t = [line('teacher', 'ru', 0, 600), line('student', 'et', 600, 660), line('teacher', 'ru', 660, 1200), line('student', 'ru', 1200, 1300)];
  const n = reviewNumbers(t, { lang: 'et', lessonMs: 40 * MIN });
  const { good, better } = ruleItems(n);
  assert.equal(better[0].key, 'more-target');
  assert.match(better[0].title, /Räägi rohkem eesti keeles/);
  assert.equal(better[0].atMs, 0, '▶ at the teacher\'s longest Russian stretch');
  assert.equal(better[1].key, 'feedback');
  assert.match(better[1].title, /Paranda 2–3 viga/);
  assert.equal(better[1].atMs, 660000, '▶ right after the turn');
  assert.equal(better.length, 3);
  assert.equal(good[0].key, 'long-turn');
  assert.match(good[0].text, /1 min järjest eesti keeles/);
  assert.equal(good.length, 3);
  for (const x of [...good, ...better]) assert.doesNotMatch(x.text, /[а-яё]/i);
  assert.equal(lightOf(n), 'red');
});

test('rules: a recast right after the long turn counts as feedback; a good lesson is green', () => {
  const t = [line('teacher', 'et', 0, 300), line('student', 'et', 300, 1500), line('teacher', 'et', 1500, 1600), line('student', 'et', 1600, 2400)];
  const errors = [{ source: 'teacher', startMs: 1520 * 1000, said: 'ma elan Tallinn', corrected: 'ma elan Tallinnas' }];
  const n = reviewNumbers(t, { lang: 'et', lessonMs: 45 * MIN, errors });
  assert.equal(n.correctedAfterLong, true);
  const { good, better } = ruleItems(n);
  assert.ok(!better.some((x) => x.key === 'feedback' || x.key === 'more-target'));
  assert.ok(good.some((x) => x.key === 'goal'));
  assert.ok(good.some((x) => x.key === 'teacher-target'));
  assert.equal(lightOf(n), 'green');
  assert.match(homeLine(n), /^Õpilane rääkis eesti keeles \d+ min/);
});

test('teacher talk ≥ 75 % → the home line says so; classroom without voices → grey', () => {
  const n = reviewNumbers([line('teacher', 'et', 0, 800), line('student', 'et', 800, 900)], { lang: 'et' });
  assert.match(homeLine(n), /^Õpetaja rääkis \d+ % kõneajast$/);
  const room = reviewNumbers([line('room', 'et', 0, 100), line('room', 'ru', 100, 120)], { lang: 'et' });
  assert.equal(room.separated, false);
  assert.equal(lightOf(room), 'grey');
  assert.match(homeLine(room), /Tunni kõnest 83 % eesti keeles/);
  const items = ruleItems(room);
  assert.ok(items.better.some((x) => x.key === 'voices'));
  assert.ok(!items.better.some((x) => x.key === 'more-target'));
});

test('ruleNext: only Estonian examples of the counted topics', () => {
  assert.deepEqual(ruleNext([{ key: 'form', count: 3, examples: [{ said: 'kaks päev', corrected: 'kaks päeva' }] }, { key: 'vocab', count: 1, examples: [{ said: 'x', corrected: 'это' }] }]), ['Korda: „kaks päev” → „kaks päeva” (sõnavorm: 3 viga tunnis).']);
});

const goodAnswer = JSON.stringify({
  hea: [{ aeg: '23:40', pealkiri: 'Pikk vastus', tekst: 'Õpilane rääkis oma päevast poolteist minutit järjest.' }, { aeg: '', pealkiri: 'Soe õhkkond', tekst: 'Tund algas rahulikult ja õpilane julges rääkida.' }, { aeg: '99:00', pealkiri: 'Küsimused', tekst: 'Õpilane küsis ise, kuidas sõna õigesti öelda.' }],
  teisiti: [{ aeg: '10:00', pealkiri: 'Räägi eesti keeles', tekst: 'Küsi lihtsaid küsimusi eesti keeles ja oota vastust.' }, { aeg: '24:10', pealkiri: 'Paranda vigu', tekst: 'Paranda kaks-kolm viga kohe pärast vastust.' }],
  järgmiseks: ['Korda kohakäändeid: Tallinnas, poes.'],
});

test('parseReviewAnswer: valid JSON in Estonian; a time outside the lesson is dropped; the misspelt key is found', () => {
  const a = parseReviewAnswer(`\`\`\`json\n${goodAnswer}\n\`\`\``, { lessonMs: 60 * MIN });
  assert.equal(a.good.length, 3);
  assert.equal(a.good[0].atMs, (23 * 60 + 40) * 1000);
  assert.equal(a.good[1].atMs, null);
  assert.equal(a.good[2].atMs, null, '99:00 is past the end of a 60-minute lesson');
  assert.equal(a.better.length, 2);
  assert.deepEqual(a.next, ['Korda kohakäändeid: Tallinnas, poes.']);
});

test('parseReviewAnswer: Russian, grades, English, too few items or no JSON → null (rules are used)', () => {
  assert.equal(parseReviewAnswer('no json here'), null);
  assert.equal(parseReviewAnswer('[]'), null);
  const ru = JSON.parse(goodAnswer); ru.hea = ru.hea.map((x) => ({ ...x, tekst: 'Ученик хорошо говорил весь урок.' }));
  assert.equal(parseReviewAnswer(JSON.stringify(ru), { lessonMs: 60 * MIN }), null);
  const graded = JSON.parse(goodAnswer); graded.teisiti = graded.teisiti.map((x) => ({ ...x, tekst: 'Sinu tund saab hinde 7/10, räägi rohkem.' }));
  assert.equal(parseReviewAnswer(JSON.stringify(graded), { lessonMs: 60 * MIN }), null);
  const english = JSON.parse(goodAnswer); english.hea = english.hea.map((x) => ({ ...x, tekst: 'The student and the teacher talked a lot.' }));
  assert.equal(parseReviewAnswer(JSON.stringify(english), { lessonMs: 60 * MIN }), null);
  const short = JSON.parse(goodAnswer); short.teisiti = short.teisiti.slice(0, 1);
  assert.equal(parseReviewAnswer(JSON.stringify(short), { lessonMs: 60 * MIN }), null);
});

test('prompt: the facts and the Estonian JSON contract are in it', () => {
  const transcript = joinedTranscript(fixture.parts);
  const numbers = reviewNumbers(transcript, { lang: 'et', errors: fixture.analysis.errors });
  const p = reviewPrompt({ transcript, numbers, summary: fixture.analysis.summary, focus: fixture.analysis.focus });
  assert.match(p, /ESTONIAN/);
  assert.match(p, /"hea": \[/);
  assert.match(p, /goal ≥ \d+ min/);
  assert.match(p, /Never grade the teacher/);
  assert.match(p, /\[\d+:\d{2}\] Õpetaja \(ru\)/);
});

test('the anonymised real lesson: review from rules and from a valid LLM answer', () => {
  const transcript = joinedTranscript(fixture.parts);
  const parts = fixture.parts.map((p) => ({ ...p, teacherUid: 't-lab', teacherName: 'Õpetaja Lab', studentName: 'Mari Tamm', title: 'Proovitund' }));
  const now = new Date('2026-12-20T06:00:00Z');
  const rules = buildReview({ parts, transcript, analysis: fixture.analysis, now });
  assert.equal(rules.source, 'rules');
  assert.equal(rules.recordingId, 'lab-rec_0');
  assert.equal(rules.studentLabel, 'Mari T.');
  assert.equal(rules.good.length, 3);
  assert.equal(rules.better.length, 3);
  assert.equal(rules.timeline.length, 30);
  assert.ok(rules.numbers.lessonMs > 30 * MIN && rules.numbers.lessonMs < 40 * MIN, 'the parts are joined on one time line');
  assert.ok(rules.numbers.teacherTargetShare < 0.5, 'the teacher spoke mostly Russian in this lesson');
  assert.equal(rules.better[0].key, 'more-target');
  assert.ok(['red', 'yellow'].includes(rules.light));
  assert.equal(rules.segments.length, 16);
  assert.ok(rules.segments.every((s) => s.path && Number.isFinite(s.startMs)));
  // the topics are counted again from the errors with today's rules (reviewFocus), the count is the topic's
  assert.deepEqual(rules.next, ['Korda: „kaks aasta” → „kaks aastat” (sõnavorm: 5 viga tunnis).', 'Korda: „ma elan Tallinn” → „ma elan Tallinnas” (käänded: 3 viga tunnis).']);
  const llm = buildReview({ parts, transcript, analysis: fixture.analysis, answer: parseReviewAnswer(goodAnswer, { lessonMs: rules.numbers.lessonMs }), model: 'gemma4:26b-a4b', now });
  assert.equal(llm.source, 'llm');
  assert.equal(llm.model, 'gemma4:26b-a4b');
  assert.equal(llm.better.length, 3, 'two from the model + one rule item');
  assert.equal(llm.better[2].key.startsWith('llm'), false);
  assert.deepEqual(llm.next, ['Korda kohakäändeid: Tallinnas, poes.']);
});

test('segments: joined like the transcript; deleted audio gives none', () => {
  const parts = [{ startedAt: '2026-12-19T10:00:00Z', segments: [{ track: 'teacher', path: 'a', startMs: 0, durationMs: 1000 }] }, { startedAt: '2026-12-19T10:05:00Z', segments: [{ track: 'student', path: 'b', startMs: 500, durationMs: 1000 }] }];
  assert.deepEqual(joinedSegments(parts).map((s) => s.startMs), [0, 300500]);
  assert.deepEqual(joinedSegments([{ ...parts[0], audioDeletedAt: 'x' }]), []);
});

test('index files: merged by recording, newest first, old ones dropped; writer saves review + teacher + owner index', async () => {
  const now = new Date('2026-12-20T06:00:00Z');
  const old = { recordingId: 'old', startedAt: '2026-08-01T10:00:00Z' };
  const prev = { recordingId: 'r1', startedAt: '2026-12-18T10:00:00Z', line: 'vana' };
  const entry = { recordingId: 'r1', startedAt: '2026-12-18T10:00:00Z', line: 'uus' };
  const other = { recordingId: 'r2', startedAt: '2026-12-19T10:00:00Z' };
  const merged = mergeIndex({ items: [old, prev, other] }, entry, { now });
  assert.deepEqual(merged.items.map((x) => [x.recordingId, x.line]), [['r2', undefined], ['r1', 'uus']]);

  const files = new Map();
  const io = { readJson: async (p) => files.get(p)?.data || null, saveJson: async (p, data, meta) => { files.set(p, { data, meta }); } };
  const review = { recordingId: 'r9', teacherUid: 't1', teacherName: 'T', startedAt: '2026-12-19T15:00:00Z', studentLabel: 'Mari T.', light: 'yellow', line: 'x', numbers: { lessonMs: 50 * MIN }, createdAt: now.toISOString() };
  const written = await writeTeacherReview(io, review, { now });
  assert.deepEqual(indexEntry(review), written);
  assert.deepEqual(files.get(reviewPath('r9')).meta, { teacherUid: 't1' }, 'the review carries the teacher for storage.rules');
  assert.equal(files.get(teacherIndexPath('t1')).data.items[0].lessonMin, 50);
  assert.deepEqual(files.get(teacherIndexPath('t1')).meta, { teacherUid: 't1' });
  assert.equal(files.get(OWNER_INDEX_PATH).data.items.length, 1);
  await assert.rejects(writeTeacherReview(io, { recordingId: 'x' }), /without/);
});

test('only fresh lessons get a review automatically', () => {
  const now = Date.parse('2026-12-20T06:00:00Z');
  assert.equal(isFresh('2026-12-19T15:00:00Z', now), true);
  assert.equal(isFresh('2026-12-01T15:00:00Z', now), false);
  assert.equal(isFresh('', now), false);
});

test('makeReview: a bad first answer is asked again, two bad answers → rules, a throwing model → rules', async () => {
  const transcript = joinedTranscript(fixture.parts);
  const parts = fixture.parts.map((p) => ({ ...p, teacherUid: 't-lab', studentName: 'Mari Tamm' }));
  const calls = [];
  const second = await makeReview({ parts, transcript, analysis: fixture.analysis, model: 'm', ask: async (prompt, attempt) => { calls.push(attempt); return attempt ? goodAnswer : 'sorry'; } });
  assert.deepEqual(calls, [0, 1]);
  assert.equal(second.source, 'llm');
  const bad = await makeReview({ parts, transcript, analysis: fixture.analysis, ask: async () => '{"hea": []}' });
  assert.equal(bad.source, 'rules');
  const thrown = await makeReview({ parts, transcript, analysis: fixture.analysis, ask: async () => { throw new Error('ollama down'); } });
  assert.equal(thrown.source, 'rules');
  const none = await makeReview({ parts, transcript, analysis: fixture.analysis });
  assert.equal(none.source, 'rules');
});

test('parseReviewAnswer with known words: made-up Estonian is dropped; two items about the same thing → one', () => {
  const known = (w) => !['kogustust', 'õidas', 'suurepäeva', 'kiidke'].includes(w);
  const answer = JSON.parse(goodAnswer);
  answer.hea[2] = { aeg: '', pealkiri: 'Kiidke progressi', tekst: 'Sa õidas õpilast ja andsid suurepäeva kogustust.' };
  answer.teisiti.push({ aeg: '', pealkiri: 'Räägi rohkem eesti keeles', tekst: 'Räägi rohkem eesti keeles kogu tunni jooksul.' });
  const a = parseReviewAnswer(JSON.stringify(answer), { lessonMs: 60 * MIN, known });
  assert.equal(a.good.length, 2);
  assert.ok(!a.good.some((x) => /õidas/.test(x.text)));
  assert.deepEqual(a.better.map((x) => x.title), ['Räägi eesti keeles', 'Paranda vigu']);
  // a learner's wrong words in quotes are fine
  const quoted = JSON.parse(goodAnswer);
  quoted.teisiti[1] = { aeg: '', pealkiri: 'Paranda vigu', tekst: 'Paranda kohe: „kogustust” → „kogust”.' };
  assert.equal(parseReviewAnswer(JSON.stringify(quoted), { lessonMs: 60 * MIN, known }).better.length, 2);
});

test('knownFrom: exact forms and compounds of two 4+ letter forms only', () => {
  const known = knownFrom({ A1: new Set(['õpilane', 'õpilasele', 'keele', 'kasutus', 'aega', 'tund']), B1: new Set(['kodu', 'töö']) });
  assert.equal(known('Õpilasele'), true);
  assert.equal(known('õpilisele'), false);
  assert.equal(known('keelekasutus'), true);
  assert.equal(known('kodutöö'), false, 'a 3-letter piece is not enough');
  assert.equal(knownFrom(null), null);
});

test('ruleNext: one line per example, no repeats, no whole long sentences', () => {
  const long = 'See on väga oluline eesmärk minu jaoks, sest see kogemus aitaks mulle saada uued oskused.';
  assert.deepEqual(ruleNext([
    { key: 'verb', count: 2, examples: [{ said: long, corrected: long }] },
    { key: 'form', count: 2, examples: [{ said: 'kaks päev', corrected: 'kaks päeva' }] },
    { key: 'form', count: 1, examples: [{ said: 'kaks päev', corrected: 'kaks päeva' }] },
  ]), ['Korda: „kaks päev” → „kaks päeva” (sõnavorm: 2 viga tunnis).']);
});

// 22.12.2026 (review check): the count is the topic's, not the example's; free word order is not an error; a pronoun's
// form is a case; a review is rebuilt after reanalyze.js --write
test('ruleNext: the count belongs to the topic („sõnajärg: 14 viga tunnis”), not to the one example', () => {
  const [line] = ruleNext([{ key: 'order', count: 14, examples: [{ said: 'Täna ma lähen kooli.', corrected: 'Täna lähen ma kooli.' }] }]);
  assert.equal(line, 'Korda: „Täna ma lähen kooli.” → „Täna lähen ma kooli.” (sõnajärg: 14 viga tunnis).');
  assert.doesNotMatch(line, /korda tunnis/);
  assert.match(ruleNext([{ key: 'cases', count: 1, examples: [{ said: 'Need segavad neil.', corrected: 'Need segavad neid.' }] }])[0], /\(käänded: 1 viga\)\.$/);
});

test('a correct word-order variant is not an error: no example, not counted, not a recast', () => {
  const variant = { startMs: 1000, said: 'Ma olen nõus sellega.', corrected: 'Ma olen sellega nõus.', kind: 'sõnajärg', source: 'teacher' };
  const real = { startMs: 5000, said: 'Need asjad segavad neil.', corrected: 'Need asjad segavad neid.', kind: 'vorm' };
  assert.deepEqual(ruleNext([{ key: 'order', count: 14, examples: [{ said: variant.said, corrected: variant.corrected }] }]), []);
  const focus = reviewFocus({ errors: [variant, variant, real] });
  assert.deepEqual(focus.map((t) => [t.key, t.count]), [['cases', 1]], 'the variant is out, „segavad neil → neid” is a case');
  // an old analysis' focus (topic and examples written before the fix) is recounted from its errors
  const stale = reviewFocus({ errors: [real], focus: [{ key: 'verb', count: 14, examples: [{ said: real.said, corrected: real.corrected }] }] });
  assert.deepEqual(stale.map((t) => [t.key, t.count]), [['cases', 1]]);
  // without errors the stored focus is used, minus its accepted-variant examples
  assert.deepEqual(reviewFocus({ focus: [{ key: 'order', count: 3, examples: [{ said: variant.said, corrected: variant.corrected }] }] })[0].examples, []);
  const parts = [{ id: 'r1', teacherUid: 't1', startedAt: '2026-12-19T10:00:00Z', language: 'et', segments: [] }];
  const transcript = [line('student', 'et', 0, 10, 'Ma olen nõus sellega.'), line('teacher', 'et', 10, 12, 'Ma olen sellega nõus.')];
  const review = buildReview({ parts, transcript, analysis: { errors: [variant] }, now: new Date('2026-12-20T00:00:00Z') });
  assert.equal(review.numbers.recasts, 0, 'the teacher\'s other word order is not a recast');
  assert.ok(!review.good.some((x) => x.key === 'recasts'));
  assert.deepEqual(review.next, []);
});

test('rebuildReview: new errors after reanalyze.js, the model\'s items kept, nothing made for a lesson without a review', async () => {
  const parts = fixture.parts.map((p) => ({ ...p, teacherUid: 't-lab' }));
  const transcript = joinedTranscript(parts);
  const now = new Date('2026-12-20T07:00:00Z');
  const old = buildReview({ parts, transcript, analysis: fixture.analysis, answer: parseReviewAnswer(goodAnswer, { lessonMs: 60 * MIN }), model: 'gemma4:26b-a4b', now });
  old.next = ['Korda: „vana” → „viga” (5 korda tunnis).'];
  assert.equal(answerOf(old).next.length, 0, 'a rule line in next is counted again');
  assert.ok(answerOf(old).good.every((x) => x.key.startsWith('llm-')));
  const later = new Date('2026-12-22T19:00:00Z');
  const errors = [{ startMs: 60000, said: 'Ma elan Tallinn.', corrected: 'Ma elan Tallinnas.', kind: 'vorm' }];
  const fresh = rebuildReview(old, { parts, transcript, analysis: { errors }, now: later });
  assert.equal(fresh.createdAt, old.createdAt);
  assert.equal(fresh.rebuiltAt, later.toISOString());
  assert.equal(fresh.source, 'llm');
  assert.deepEqual(fresh.good.filter((x) => x.key.startsWith('llm-')), old.good.filter((x) => x.key.startsWith('llm-')));
  assert.deepEqual(fresh.next, ['Korda: „Ma elan Tallinn.” → „Ma elan Tallinnas.” (käänded: 1 viga).']);
  assert.equal(rebuildReview(null, { parts, transcript, analysis: { errors } }), null);
  // the writer touches the review and the two index files only — never the teacher's answer
  const saved = [];
  await writeTeacherReview({ readJson: async () => null, saveJson: async (p) => { saved.push(p); } }, fresh, { now: later });
  assert.ok(!saved.some((p) => p.endsWith(RESPONSE_FILE)));
  assert.deepEqual(saved, [reviewPath(fresh.recordingId), teacherIndexPath(fresh.teacherUid), OWNER_INDEX_PATH]);
});

test('storageIo: a missing file is null, other errors are thrown, saves carry the teacher\'s uid', async () => {
  const calls = [];
  const bucket = { file: (p) => ({
    download: async () => { if (p === 'missing') throw Object.assign(new Error('no'), { code: 404 }); if (p === 'broken') throw Object.assign(new Error('x'), { code: 500 }); return [Buffer.from('{"a":1}')]; },
    save: async (body, opts) => { calls.push([p, body, opts]); },
  }) };
  const io = storageIo(bucket);
  assert.equal(await io.readJson('missing'), null);
  await assert.rejects(io.readJson('broken'));
  assert.deepEqual(await io.readJson('ok'), { a: 1 });
  await io.saveJson('x.json', { b: 2 }, { teacherUid: 't1' });
  assert.equal(calls[0][2].metadata.metadata.teacherUid, 't1');
});
