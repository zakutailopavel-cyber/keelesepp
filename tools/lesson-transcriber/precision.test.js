'use strict';
// Precision check 22.12.2026 (docs/LESSON_RECORDING.md „Täpsus 2”): corrections of Estonian that was already right, or
// that change what the learner meant, are put back or dropped; real errors stay. Invented sentences only.
const test = require('node:test');
const assert = require('node:assert/strict');
const { gecNoise, judgeNoise, acceptedVariants, moodPair, fragmentOnly, inversion } = require('./gecNoise');
const { errorTopicKeys, errorTopics, withFocus, parseReview, applyReview, reviewBatches, teacherRecasts, REVIEW_BATCH } = require('./analysis');

const verdict = (said, corrected) => judgeNoise(said, corrected).verdict;

test('accepted variants: the learner\'s sentence was right — dropped', () => {
  assert.equal(verdict('Ma olen rahul sellega.', 'Ma olen sellega rahul, muidugi.'), 'drop');          // free order + word added at the end
  assert.equal(verdict('Me saime uued raamatud.', 'Me saime uued raamatuid.'), 'drop');               // plural total object
  assert.equal(verdict('Ega keegi tea seda.', 'Ega keegi ei tea seda.'), 'drop');                     // ega without ei
  assert.equal(verdict('Nagu me ei tea.', 'Nagu me ei teaks.'), 'drop');                              // the speaker's mood
  assert.equal(verdict('Lapsed ei tohiks seal mängida.', 'Lapsed ei tohi seal mängida.'), 'drop');
  assert.equal(verdict('Ma arvan nad.', 'Ma arvan neid.'), 'drop');                                   // cut: the pronoun starts the next clause
  assert.equal(verdict('Meil oli plaan olemas ja.', 'Meil oli plaan olemas.'), 'drop');               // a cut line's last „ja”
  assert.equal(verdict('Samuti esiteks võib juhtuda, et.', 'Samuti võib juhtuda, et.'), 'drop');      // a discourse word
  assert.equal(verdict('Ma tean, et seda teeksin nagu hästi.', 'Ma tean, et teeksin seda hästi.'), 'drop'); // „nagu” + free order
  assert.equal(verdict('See on üllatus pidu.', 'See on üllatuspidu.'), 'drop');                       // speech has no spaces
  assert.equal(verdict('Ma käin kinos sõpradega või vendadega.', 'Ma käin kinos sõprade või vendadega.'), 'drop'); // shared ending
});

test('a cut clause at the end is not completed by the model', () => {
  assert.equal(verdict('Ma olen rahul sellega, sest tihti internet.', 'Ma olen sellega rahul, sest tihti on internet.'), 'drop');
  // the conjunction of a cut tail is not swapped; the verb-second error before it stays
  const v = judgeNoise('Minu arvates see mäng on kasulik, sest kui koolis.', 'Minu arvates on see mäng kasulik, sest nagu koolis.');
  assert.equal(v.verdict, 'keep');
  assert.equal(v.corrected, 'Minu arvates on see mäng kasulik, sest kui koolis.');
});

test('the learner\'s own repair, restart or repeated word is not an error', () => {
  assert.equal(verdict('Neil on vaja puhkata, puhata rohkem.', 'Neil on vaja puhata, puhata rohkem.'), 'drop');
  assert.equal(verdict('Ta peab maksma ettemakse, ettemaksu igal kuul.', 'Ta peab maksma ettemaksu, ettemaksu igal kuul.'), 'drop');
  assert.equal(verdict('Kui lund sajab, vihma sajab, siis ma jään koju.', 'Kui vihma sajab, siis ma jään koju.'), 'drop');
  assert.equal(verdict('Nad saavad ka raha kuluta kulutada.', 'Nad saavad ka raha kulutada.'), 'drop');
});

test('meaning changes are put back; a correction that says one word twice is dropped', () => {
  // a modal verb for another: „ei pea” (need not) is not „ei tohi” (must not)
  assert.equal(verdict('Tund ei pea algama varem, sest lapsed on väsinud.', 'Tund ei tohi alata varem, sest lapsed on väsinud.'), 'drop');
  const v = judgeNoise('Siis ma olin kodus ja ma nägin palju autot.', 'Siis ma olen kodus ja ma nägin palju autosid.');
  assert.equal(v.verdict, 'keep');
  assert.equal(v.corrected, 'Siis ma olin kodus ja ma nägin palju autosid.');                         // olin → olen put back
  assert.deepEqual(v.reverted, ['ajavorm muutus (tähendus)']);
  const dup = judgeNoise('Ma sain aru sinult või sinust.', 'Ma sain aru sinust või sinust.');
  assert.equal(dup.verdict, 'drop');
  assert.match(dup.why, /sinust või sinust/);
});

test('real errors stay (and keep their correction)', () => {
  assert.equal(verdict('Need asjad segavad neil.', 'Need asjad segavad neid.'), 'keep');
  assert.equal(verdict('Õpilased on palju vabadust.', 'Õpilastel on palju vabadust.'), 'keep');
  assert.equal(verdict('Pikad kodutööd segab mind.', 'Pikad kodutööd segavad mind.'), 'keep');
  assert.equal(verdict('Mulle meeldib vaadata filmid.', 'Mulle meeldib vaadata filme.'), 'keep');      // not after a finished action
  assert.equal(verdict('Ta ei saa tulla, et me saame minna.', 'Ta ei saa tulla, et me saaksime minna.'), 'keep'); // conditional in an et-clause
  // verb-second after a two-word front and after a clause in front
  assert.equal(verdict('Minu arvates see film on huvitav.', 'Minu arvates on see film huvitav.'), 'keep');
  assert.equal(verdict('Pärast trenni ma lei, leian aega puhkamiseks.', 'Pärast trenni leian ma aega puhkamiseks.'), 'keep');
  assert.equal(verdict('Kui ilm on ilus, lapsed mängivad õues.', 'Kui ilm on ilus, mängivad lapsed õues.'), 'keep');
  // a hesitation is put back, the real ending error stays
  const v = judgeNoise('Kinnis, kinnisvara hinnad on liiga kõrge.', 'Kinnisvara hinnad on liiga kõrged.');
  assert.equal(v.verdict, 'keep');
  assert.equal(v.corrected, 'Kinnis, kinnisvara hinnad on liiga kõrged.');
  // a word moved and changed is not „added at the end”
  assert.equal(acceptedVariants('Siin võiks reeglid olla natuke.', 'Siin võiks olla natuke reegleid.').reverted.length, 0);
});

test('helpers', () => {
  assert.ok(moodPair('tea', 'teaks'));
  assert.ok(moodPair('peab', 'peaks'));
  assert.ok(moodPair('saame', 'saaksime'));
  assert.ok(!moodPair('tegi', 'teeks'));
  assert.ok(fragmentOnly('Pildistada metsas.'));
  assert.ok(fragmentOnly('Korra päev.'));
  assert.ok(!fragmentOnly('Õpilane puudub tunnist.'));
  assert.ok(!fragmentOnly('Ma tulen.'));
  assert.ok(!inversion(['ma', 'olen', 'rahul', 'sellega'], ['ma', 'olen', 'sellega', 'rahul']));
});

test('gecNoise: a fragment, a cleaned correction with its kind made again', () => {
  const out = gecNoise([
    { startMs: 1, said: 'Pildistada metsas.', corrected: 'Pildistamine metsas.', kind: 'vorm', unsure: true },
    { startMs: 2, said: 'Pildistada metsas.', corrected: 'Pildistamine metsas.', kind: 'vorm' },
    { startMs: 3, said: 'Siis ma olin kodus ja ma nägin palju autot.', corrected: 'Siis ma olen kodus ja ma nägin palju autosid.', kind: 'vorm' },
    { startMs: 4, said: 'Ma olen rahul sellega.', corrected: 'Ma olen sellega rahul, muidugi.', kind: 'sõnajärg, sõna puudu', source: 'teacher' },
  ]);
  assert.equal(out.errors.length, 2);
  assert.equal(out.errors[0].unsure, true);
  assert.equal(out.errors[0].guard, 'lühike lõik ilma aluseta, kontrolli');
  assert.equal(out.errors[1].corrected, 'Siis ma olin kodus ja ma nägin palju autosid.');
  assert.equal(out.errors[1].kind, 'vorm');
  assert.equal(out.noise.trimmed, 1);
  assert.deepEqual(out.noise.dropped.map((x) => x.source), ['gec', 'teacher']);
});

test('topics by what changed; only sure errors are counted; „raske” does not say a topic twice', () => {
  const e = (said, corrected, extra = {}) => ({ said, corrected, kind: 'vorm', ...extra });
  assert.deepEqual(errorTopicKeys(e('Need segavad neil.', 'Need segavad neid.')), ['cases']);
  assert.deepEqual(errorTopicKeys(e('Kui inimesed tahab.', 'Kui inimesed tahavad.')), ['verb']);
  assert.deepEqual(errorTopicKeys(e('Neil on palju kodutööd.', 'Neil on palju kodutöid.')), ['form']);
  assert.deepEqual(errorTopicKeys(e('Ma ei jõu.', 'Ma ei jõua.')), ['verb']);
  assert.deepEqual(errorTopicKeys(e('Me läheme koolis.', 'Me läheme kooli.')), ['cases']);
  assert.deepEqual(errorTopicKeys(e('Mul on vaja puhkata.', 'Mul on vaja puhata.')), ['verb']);
  const errors = [
    e('Need segavad neil.', 'Need segavad neid.'), e('Ma räägin temal.', 'Ma räägin temaga.'),
    e('Kui inimesed tahab.', 'Kui inimesed tahavad.', { unsure: true }), e('Nad tuleb homme.', 'Nad tulevad homme.', { unsure: true }),
  ];
  const topics = errorTopics(errors);
  assert.deepEqual(topics.map((t) => [t.key, t.count]), [['cases', 2]]);
  const summary = withFocus({ kokkuvote: 'x', meeldis: [], raske: ['Ошибки в падежах местоимений [3:10]', 'Мало говорил по-эстонски'], jargmiseks: [] }, topics);
  assert.equal(summary.raske.length, 2);
  assert.match(summary.raske[0], /Падеж после глагола.*2 раз/);
  assert.equal(summary.raske[1], 'Мало говорил по-эстонски');
});

test('second look: batches, a broken answer read item by item, long „noise” kept as „kontrolli”', () => {
  assert.equal(REVIEW_BATCH, 15);
  assert.deepEqual(reviewBatches([1, 2, 3, 4, 5], 2), [[1, 2], [3, 4], [5]]);
  // a quote inside „why” breaks the JSON; the items are still read
  const v = parseReview('{"items":[{"n":1,"verdict":"noise","why":"слово "x" не то"},{"n":2,"verdict":"correct","why":"верно"},{"n":3,"verdict":"noise","why":"обрывок"},{"n":4,"verdict":"real"', 4);
  assert.deepEqual([...v.keys()], [1, 2, 3, 4]);
  const shortNoise = { said: 'Auv kord.', corrected: 'Auväärne kord.' };
  const right = { said: 'Ta ei taha töötada.', corrected: 'Töötada ta ei taha.' };
  const longNoise = { said: 'Kui mul on aega, ma, mulle meeldib tegema sporti metsas.', corrected: 'Kui mul on aega, meeldib mulle teha sporti metsas.' };
  const real = { said: 'Ma teen spordi.', corrected: 'Ma teen sporti.' };
  const sent = [shortNoise, right, longNoise, real];
  const out = applyReview(sent, sent, v);
  assert.deepEqual(out.dropped.map((x) => x.said), ['Auv kord.', 'Ta ei taha töötada.']);
  assert.match(out.dropped[1].why, /^õige: /);
  assert.equal(out.errors.length, 2);
  assert.equal(out.errors[0].unsure, true);
  assert.equal(out.errors[0].said, longNoise.said);
  assert.equal(out.errors[1], real);
});

test('a teacher naming the base of the learner\'s word is not a recast', () => {
  const t = [
    { speaker: 'student', startMs: 0, endMs: 2000, text: 'Pühapäevane turg on hea.', lang: 'et' },
    { speaker: 'teacher', startMs: 4000, endMs: 5000, text: 'Pühapäev.', lang: 'et' },
    { speaker: 'student', startMs: 60000, endMs: 62000, text: 'Ma lähen raamatukogu.', lang: 'et' },
    { speaker: 'teacher', startMs: 63000, endMs: 64000, text: 'Raamatukokku.', lang: 'et' },
  ];
  assert.deepEqual(teacherRecasts(t).map((e) => e.corrected), ['Ma lähen raamatukokku.']);
});

test('errorPipeline: the night analysis and reanalyze.js run the same steps (fake models)', async () => {
  const { lessonErrors } = require('./errorPipeline');
  const line = (startMs, text, speaker = 'student') => ({ speaker, startMs, endMs: startMs + 3000, text, lang: 'et', asr2: true });
  const transcript = [
    line(0, 'Pikad kodutööd segab mind.'),
    line(10000, 'Ega keegi tea seda.'),
    line(20000, 'Ma lähen raamatukogu.'), line(22000, 'Raamatukokku.', 'teacher'),
    line(40000, 'Kui mul on aega, ma lähen jalutama metsa ja vaatan linde.'),
  ];
  const fixes = {
    'Pikad kodutööd segab mind.': 'Pikad kodutööd segavad mind.',
    'Ega keegi tea seda.': 'Ega keegi ei tea seda.',
    'Ma lähen raamatukokku.': 'Ma lähen raamatukokku.',
    'Kui mul on aega, ma lähen jalutama metsa ja vaatan linde.': 'Kui mul on aega, lähen ma metsa jalutama ja vaatan linde.',
  };
  const asked = [];
  const out = await lessonErrors({
    transcript, level: 'B1',
    gec: async (text) => fixes[text] || text,
    review: async (prompt) => { asked.push(prompt); return '{"items":[{"n":1,"verdict":"real"},{"n":2,"verdict":"noise","why":"x"}]}'; },
    reviewModel: 'fake',
  });
  assert.deepEqual(out.errors.map((e) => e.said), ['Ma lähen raamatukogu.', 'Pikad kodutööd segab mind.', 'Kui mul on aega, ma lähen jalutama metsa ja vaatan linde.']);
  assert.equal(out.errors[0].source, 'teacher');
  assert.equal(out.errors[2].unsure, true);                          // the second look's „noise” on a long sentence: „kontrolli”
  assert.deepEqual(out.noise.dropped.map((x) => x.said), ['Ega keegi tea seda.']);
  assert.equal(out.checked, 4);
  assert.equal(asked.length, 1);
  assert.deepEqual(out.review, { model: 'fake', checked: 2, answered: 2, dropped: [], doubtful: 1 });
});
