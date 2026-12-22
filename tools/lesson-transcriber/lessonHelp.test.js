'use strict';
// „Kas tund aitas?” (lessonHelp.js, lessonHelpSources.js). Invented lessons only — no real learner or teacher.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  stemOf, hasWord, wordsSaid, practisedStructure, uptake, lessonMeasures, compare, correctedForms, retention, verdict, lessonHelp, MAX_PREVIOUS,
} = require('./lessonHelp');
const { lessonWords, markOf, previousLessons } = require('./lessonHelpSources');
const { buildReview, rebuildReview, reviewNumbers, REVIEW_VERSION } = require('./teacherReview');

const MIN = 60 * 1000;
const S = (speaker, startS, text, lang = 'et', len = 6) => ({ speaker, lang, startMs: startS * 1000, endMs: (startS + len) * 1000, text });

test('key words: stems, several-word entries, only the learner\'s own sentences', () => {
  assert.equal(stemOf('tutvustama'), 'tutvusta');
  assert.equal(stemOf('raamatukogu'), 'raamatuko');
  assert.equal(stemOf('nimi'), 'nimi');
  assert.equal(hasWord('aru saama', ['ma', 'saan', 'sellest', 'aru']), true);
  assert.equal(hasWord('aru saama', ['ma', 'saan']), false);
  assert.equal(hasWord('teema', ['see', 'teema', 'on', 'raske']), true);
  assert.equal(hasWord('puuduma', ['ma', 'puudusin', 'eile']), true);
  assert.equal(hasWord('nimi', ['nimetus']), false, 'a short word must match whole');
  const said = wordsSaid([{ et: 'teema' }, { et: 'aru saama' }, { et: 'kompromiss' }], [{ text: 'See teema on huvitav.' }, { text: 'Ma ei saa aru.' }]);
  assert.deepEqual(said, { total: 3, said: ['teema', 'aru saama'] });
});

// an invented 30-minute lesson: opinion + reason practised, one error early, correct later; three recasts
function lesson() {
  const t = [
    S('teacher', 10, 'Mis sa arvad koolipäevast?'),
    S('student', 20, 'Ma olen nõus, sest koolipäev on pikk.'),
    S('student', 60, 'Ma ei ole nõus sellega vastu.'),
    S('teacher', 66, 'Mitte vastu. Ma ei ole sellega nõus.', 'et', 3),
    S('student', 120, 'Inimesed tahab puhata.'),
    S('teacher', 124, 'Inimesed tahavad.', 'et', 2),
    S('student', 127, 'Tahavad puhata.', 'et', 3),
    S('student', 200, 'Ma vaatan videoid.'),
    S('teacher', 204, 'Videosid.', 'et', 2),
    S('student', 300, 'Ma arvan, et kodutöö on vajalik, sest me õpime.'),
    S('student', 420, 'Noored tahavad suvel tööd teha, sest raha on vaja.', 'et', 10),
    S('student', 520, 'Minu arvates on see hea mõte, sest õpilased tahavad puhata.', 'et', 10),
    S('student', 640, 'Ma ei ole nõus, sest kool on tähtis.'),
    S('student', 760, 'Ma olen nõus, sest teema on huvitav ja ma saan aru.'),
    S('teacher', 900, 'Hästi, aitäh.', 'et', 2),
    S('student', 910, 'Ma räägin pikalt oma koolipäevast ja sellest, mis mulle meeldib ja mis ei meeldi.', 'et', 45),
  ];
  const errors = [
    { startMs: 60000, said: 'Ma ei ole nõus sellega vastu.', corrected: 'Ma ei ole sellega nõus.', kind: 'liigne sõna', source: 'teacher' },
    { startMs: 120000, said: 'Inimesed tahab puhata.', corrected: 'Inimesed tahavad puhata.', kind: 'vorm', source: 'teacher' },
    { startMs: 200000, said: 'Ma vaatan videoid.', corrected: 'Ma vaatan videosid.', kind: 'vorm', source: 'teacher' },
    { startMs: 20000, said: 'Ma olen nõus sellega.', corrected: 'Ma olen sellega nõus.', kind: 'sõnajärg', source: 'teacher' }, // a variant
    { startMs: 300000, said: 'Ma arvan, et kodutöö on vajalik.', corrected: 'Ma arvan, et kodutöö on vajalik.', kind: 'vorm', unsure: true },
  ];
  return { transcript: t, errors };
}

test('the structure practised: opinion + reason, its error early and correct uses after it', () => {
  const { transcript, errors } = lesson();
  const { learnerSentences } = require('./analysis');
  const st = practisedStructure(learnerSentences(transcript, 'et'), errors);
  assert.equal(st.key, 'opinion');
  assert.equal(st.errors, 1);
  assert.equal(st.firstError.atMs, 60000);
  assert.ok(st.laterCorrect >= 3);
  assert.equal(st.trend, 'improved');
  assert.ok(st.uses.find((u) => u.label === 'sest').count >= 5);
  assert.ok(st.example.atMs > 60000);
  assert.equal(practisedStructure([{ text: 'Tere.', startMs: 0 }], []), null, 'too few uses: no structure');
});

test('uptake: the learner said the teacher\'s form right after (✓) and later herself; a variant is no recast', () => {
  const { transcript, errors } = lesson();
  const up = uptake(transcript, errors, 'et');
  // „nõus sellega vastu” → „sellega nõus” adds no word (nothing to repeat); the word-order variant is not a recast
  assert.equal(up.total, 2);
  const tahavad = up.items.find((x) => x.teacher === 'tahavad');
  assert.equal(tahavad.ok, true);
  assert.equal(tahavad.wrong, 'tahab');
  assert.match(tahavad.learner, /Tahavad/);
  assert.equal(tahavad.atMs, 124000, '▶ at the teacher\'s recast');
  assert.equal(tahavad.later, 2, 'two later own uses (≥ 2 min after)');
  assert.ok(tahavad.laterExamples.every((x) => /tahavad/i.test(x)));
  const videosid = up.items.find((x) => x.teacher === 'videosid');
  assert.equal(videosid.ok, false, 'the learner did not repeat it');
  assert.equal(up.taken, 1);
});

test('compare: today vs the median of earlier lessons; fewer errors is better; a 2-minute lesson\'s errors are not used', () => {
  const p = (day, speakMin, errorsPer100, subordinate) => ({ day, speakMs: speakMin * MIN, longestMs: 40000, longTurns: 2, lemmas: 100, errorsPer100, subordinate, reliable: speakMin >= 3 });
  const earlier = [p('2026-11-22', 4.9, 6.1, 32), p('2026-11-29', 2.0, 2.3, 41), p('2026-12-10', 8.2, 5.6, 9), p('2026-12-13', 10.6, 4.7, 16)];
  const today = { day: '', speakMs: 15.5 * MIN, longestMs: 197000, longTurns: 10, lemmas: 145, errorsPer100: 3.0, subordinate: 23, reliable: true };
  const c = compare(today, earlier);
  const row = (k) => c.rows.find((r) => r.key === k);
  assert.equal(row('speakMs').arrow, 'up');
  assert.equal(row('speakMs').better, true);
  assert.equal(row('errorsPer100').arrow, 'down');
  assert.equal(row('errorsPer100').better, true);
  assert.equal(row('errorsPer100').values[1], null, 'the 2-minute lesson\'s error rate is left out');
  assert.equal(row('errorsPer100').max, 6.1);
  assert.equal(row('subordinate').arrow, 'flat', '23 % vs median 24 %');
  assert.equal(c.better, 5);
  assert.deepEqual(c.unreliable.map((u) => u.day), ['2026-11-29']);
  assert.equal(compare(today, []), null);
});

test('measures of one lesson from the numbers and analysis.profile', () => {
  const numbers = reviewNumbers([S('student', 0, 'Tere.', 'et', 200), S('teacher', 200, 'Jah.', 'et', 10)], { lang: 'et' });
  const m = lessonMeasures({ numbers, analysis: { profile: { vocabulary: { lemmas: 80 }, errorsPer100: 4.2, subordinate: { share: 20 } } }, startedAt: '2026-12-13T10:00:00Z' });
  assert.equal(m.day, '2026-12-13');
  assert.equal(m.speakMs, 200000);
  assert.equal(m.lemmas, 80);
  assert.equal(m.errorsPer100, 4.2);
  assert.equal(m.reliable, true);
  const none = lessonMeasures({ numbers: { separated: false }, analysis: {} });
  assert.equal(none.speakMs, null);
  assert.equal(none.lemmas, null);
});

test('retention: the previous lesson\'s words and forms today, a topic three lessons in a row', () => {
  assert.deepEqual(correctedForms([{ said: 'Ma lähen ülikool.', corrected: 'Ma lähen ülikooli.' }, { said: 'x y', corrected: 'x y', unsure: true }]), ['ülikooli']);
  const sentences = [{ text: 'See teema on raske, aga ma saan aru.' }, { text: 'Täna ma lähen ülikooli.' }];
  const order = (n) => ({ key: 'order', count: n, examples: [{ said: 'Näiteks ma tegelen spordiga.', corrected: 'Näiteks tegelen ma spordiga.' }] });
  const kept = retention({
    previous: [
      { day: '2026-12-13', mark: { title: 'Õppimisprobleem' }, words: [{ et: 'teema' }, { et: 'aru saama' }, { et: 'puuduma' }], errors: [{ said: 'Ma lähen ülikool.', corrected: 'Ma lähen ülikooli.' }], focus: [order(3)] },
      { day: '2026-12-10', words: [], errors: [], focus: [order(1)] },
    ],
    sentences,
    todayFocus: [order(8)],
  });
  assert.deepEqual(kept.words, { total: 3, used: ['teema', 'aru saama'] });
  assert.deepEqual(kept.formsUsed, ['ülikooli']);
  assert.equal(kept.recurring.key, 'order');
  assert.deepEqual(kept.recurring.counts, [{ day: '2026-12-10', n: 1 }, { day: '2026-12-13', n: 3 }]);
  assert.equal(kept.recurring.today, 8);
  assert.equal(kept.little, false);
  assert.equal(retention({ previous: [], sentences }), null);
  assert.equal(retention({ previous: [{ day: 'd', words: [], errors: [], focus: [] }], sentences }).little, true);
});

test('verdict: „Pigem jah” with reasons; „Andmeid vähe” for a short lesson; the mark warning', () => {
  const trend = { days: ['a', 'b', 'c', 'd'], rows: [
    { key: 'speakMs', better: true, today: 15 * MIN }, { key: 'longestMs', better: true }, { key: 'errorsPer100', better: true, today: 3, max: 6.1, min: 2.3 },
  ] };
  const v = verdict({ name: 'Mari', lang: 'et', today: { speakMs: 15 * MIN }, trend, up: { total: 5, taken: 4 }, goal: { structure: null, mismatch: true, words: { said: [] } }, separated: true });
  assert.equal(v.label, 'Pigem jah');
  assert.equal(v.text, 'Mari rääkis eesti keeles rohkem ja pikemalt kui neljas eelmises tunnis, tegi vähem vigu (3 viga 100 sõna kohta, varem kuni 6,1) ja ütles 4 parandust 5-st kohe õigesti järele. Märgitud tunni sõnu tunnis ei olnud — kontrolli märget.');
  const little = verdict({ name: 'Mari', lang: 'et', today: { speakMs: 1.4 * MIN }, trend, up: { total: 0, taken: 0 }, goal: {}, separated: true });
  assert.equal(little.label, 'Andmeid vähe');
  assert.equal(little.text, 'Mari rääkis eesti keeles 1,4 min ja tunnis ei olnud ühtki parandust — selle tunni kohta ei saa öelda, kas see aitas.');
  const worse = verdict({ name: 'Mari', lang: 'et', today: { speakMs: 10 * MIN }, trend: { days: ['a'], rows: [{ key: 'speakMs', better: false }, { key: 'errorsPer100', better: false, today: 7, min: 3, max: 4 }] }, up: { total: 3, taken: 0 }, goal: {}, separated: true });
  assert.equal(worse.label, 'Pigem ei');
  assert.match(worse.text, /vähem kui ühes eelmises tunnis/);
  assert.match(worse.text, /ühtki parandust \(3\)/);
});

test('lessonHelp + buildReview: the block in a v2 review; no context = no block (old files render as before)', () => {
  const { transcript, errors } = lesson();
  const parts = [{ id: 'r9', teacherUid: 't1', studentName: 'Mari Tamm', startedAt: '2026-12-21T15:00:00Z', language: 'et', segments: [{ track: 'student', path: 'p', startMs: 0, durationMs: 30 * MIN }] }];
  const previous = [
    { startedAt: '2026-12-13T15:00:00Z', transcript: [S('student', 0, 'Ma räägin natuke.', 'et', 120)], analysis: { errors: [], profile: { errorsPer100: 6, vocabulary: { lemmas: 50 } } }, mark: { title: 'Eelmine', lessonId: 'a2b1-039' }, words: [{ et: 'teema' }] },
  ];
  const context = { mark: { title: 'Suits rõdult', level: 'B1', number: 40, lessonId: 'a2b1-040' }, words: Array.from({ length: 10 }, (_, i) => ({ et: `sõnavara${i}` })), previous };
  const now = new Date('2026-12-22T06:00:00Z');
  const review = buildReview({ parts, transcript, analysis: { errors, profile: { errorsPer100: 3, vocabulary: { lemmas: 70 } } }, now, context });
  assert.equal(review.v, REVIEW_VERSION);
  assert.equal(REVIEW_VERSION, 2);
  const h = review.help;
  assert.equal(h.name, 'Mari');
  assert.equal(h.compared, 1);
  assert.equal(h.goal.mismatch, true);
  assert.equal(h.goal.words.said.length, 0);
  assert.equal(h.goal.structure.key, 'opinion');
  assert.equal(h.uptake.total, 2);
  assert.equal(h.retention.words.used[0], 'teema');
  assert.equal(h.unsure, 1);
  assert.ok(['Pigem jah', 'Osaliselt', 'Pigem ei', 'Andmeid vähe'].includes(h.verdict.label));
  assert.ok(JSON.stringify(review).length < 60000, 'the file stays small');
  const plain = buildReview({ parts, transcript, analysis: { errors }, now });
  assert.equal(plain.help, undefined);
  const again = rebuildReview(review, { parts, transcript, analysis: { errors }, now, context });
  assert.ok(again.help);
  // a broken context never breaks the review
  const broken = buildReview({ parts, transcript, analysis: { errors }, now, context: { previous: [{ transcript: 'x' }] } });
  assert.equal(broken.recordingId, 'r9');
  assert.equal(lessonHelp({ transcript, analysis: {} }, {}), null, 'no numbers: nothing');
});

test('sources: the mark of the day (schedule first), course key words from the repository, earlier lessons', () => {
  const rec = { id: 'r9', studentId: 's1', startedAt: '2026-12-21T15:00:00Z', occurrenceDate: '2026-12-21', scheduleId: 'sch2' };
  const marks = [
    { studentId: 's1', date: '2026-12-21', status: 'Toimunud', scheduleId: 'sch1', topic: 'Muu', topicLessonId: 'a2b1-001' },
    { studentId: 's1', date: '2026-12-21', status: 'Toimunud', scheduleId: 'sch2', topic: 'Suits rõdult', topicLevel: 'B1', topicModule: 'Moodul 8', topicLessonId: 'a2b1-040', notes: 'Suulised harjutused' },
    { studentId: 's1', date: '2026-12-21', status: 'Ära jäänud', scheduleId: 'sch2', topicLessonId: 'a2b1-002' },
  ];
  const mark = markOf(rec, marks);
  assert.equal(mark.title, 'Suits rõdult');
  assert.equal(mark.number, 40);
  assert.equal(mark.note, 'Suulised harjutused');
  assert.equal(markOf({ ...rec, occurrenceDate: '2026-12-20' }, marks), null);
  assert.ok(lessonWords('a2b1-001').length >= 5, 'read from crm-v2/src/features/vocabulary/lessonWords');
  assert.deepEqual(lessonWords('xx-1'), []);
  const r = (id, startedAt, extra = {}) => ({ id, studentId: 's1', startedAt, language: 'et', transcript: [S('student', 0, 'Ma käisin eile poes ja ostsin leiba.')], ...extra });
  const all = [
    r('a', '2026-12-01T10:00:00Z', { analysis: { parts: ['a', 'a2'], errors: [], profile: { errorsPer100: 1 } } }),
    r('a2', '2026-12-01T10:30:00Z', { analysis: { partOf: 'a' } }),
    r('b', '2026-12-05T10:00:00Z', { analysis: { parts: ['b'], errors: [] } }),
    r('c', '2026-12-06T10:00:00Z', { language: 'en', analysis: { parts: ['c'], errors: [] } }),
    r('d', '2026-12-07T10:00:00Z'),
    r('e', '2026-12-25T10:00:00Z', { analysis: { parts: ['e'], errors: [] } }),
    r('r9', '2026-12-21T15:00:00Z', { analysis: { parts: ['r9'], errors: [] } }),
  ];
  const prev = previousLessons({ ...rec, language: 'et', analysis: { parts: ['r9'] } }, all, marks);
  assert.deepEqual(prev.map((p) => p.id), ['b', 'a'], 'newest first, same language, analysed, before this lesson');
  assert.equal(prev[1].transcript.length, 2, 'all parts joined');
  assert.ok(prev.length <= MAX_PREVIOUS);
});
