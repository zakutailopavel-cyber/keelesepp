'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { gecNoise, judgeNoise, sameStem, closeSound } = require('./gecNoise');
const { errorTopics } = require('./analysis');

const verdict = (said, corrected) => judgeNoise(said, corrected).verdict;

test('the owner\'s examples of nonsense corrections are dropped (2026-12-11)', () => {
  assert.equal(verdict('No nii et aitäh.', 'Ida, nii et.'), 'drop');
  assert.equal(verdict('Olukord, millega kokku puutun.', 'Olukord, millega tegeles taga.'), 'drop');
  assert.equal(verdict('Valisin vähe parkimiskohti kesklinnas Assamel.', 'Väheste parandamiskohtade kesklinna asemel.'), 'drop');
  assert.equal(verdict('Enne vaid.', 'Vaatame järgmist.'), 'drop');
});

test('more noise from the same lessons is dropped', () => {
  assert.equal(verdict('Ma tahan.', 'Ma tahan minna jalutuskäigule.'), 'drop'); // the teacher went on, not a repair
  assert.equal(verdict('See on vaatajate loodusest.', 'Vaadata loodust.'), 'drop');
  assert.equal(verdict('Palju on see andnud kooli, kus lapsed.', 'Palju on selge andnud kooli, kus lapsed.'), 'drop');
  assert.equal(verdict('See päästab nende rahu.', 'sest päästab nende rahu.'), 'drop');
  assert.equal(verdict('Mitte ainult mine, oota, aga.', 'Tõusin, mitte ainult mina.'), 'drop');
  assert.equal(verdict('Ümbertöötlemise keskust.', 'Okei, no keskuses, keskusest, keskusest.'), 'drop');
  assert.equal(verdict('Okei, jah.', 'Okei, jaa.'), 'drop');
  assert.equal(verdict('Mis väljendub.', 'Mis välja tuleb?'), 'drop');
});

test('real learner errors stay', () => {
  assert.equal(verdict('Tartu ja Ahhaa keskusse.', 'Tartu ja Ahhaa keskusesse.'), 'keep');
  assert.equal(verdict('Ma ei ole seda kõik.', 'Ma ei ole see kõik.'), 'keep');
  assert.equal(verdict('Erinevaid liitrid ja puu.', 'Erinevad liitrid ja puu.'), 'keep');
  assert.equal(verdict('Kadrioru parkis, minu arvates on kõik.', 'Kadrioru pargis on minu arvates kõik.'), 'keep');
  assert.equal(verdict('Siis ma panen kirja laused.', 'Siis panen ma kirja laused.'), 'keep'); // word order only
  assert.equal(verdict('Hommikul on väga palju vanad.', 'Hommikul on väga palju vanu.'), 'keep');
  assert.equal(verdict('Parkimiskohta kesklinnast.', 'Parkimiskoht kesklinnas.'), 'keep');
  assert.equal(verdict('mingi digitaalne süsteem, et me saame.', 'mingi digitaalne süsteem, et me saaksime.'), 'keep');
  assert.equal(verdict('Sa saad minna kunstimuuseumi.', 'Sa võid minna kunstimuuseumi.'), 'keep'); // saama / võima
  assert.equal(verdict('Kohe, kus saame.', 'Kohe, kui saame.'), 'keep'); // kus / kui
  assert.equal(verdict('Käivad koju tagasi ja.', 'Käivad kodus tagasi ja.'), 'keep');
  assert.equal(verdict('Ma lähen raamatukogu.', 'Ma lähen raamatukokku.'), 'keep');
});

test('„head uja” → „hea tuju”: kept, but unsure — „uja” is most likely the misheard „tuju”', () => {
  const v = judgeNoise('Mul on täna head uja.', 'Mul on täna hea tuju.');
  assert.equal(v.verdict, 'unsure');
  assert.match(v.why, /uja → tuju/);
});

test('one unrelated content word in a long sentence is kept as unsure, two are dropped', () => {
  assert.equal(verdict('Probleeme vähe, väheste parkimiskohtade asemel kesklinnas, sest mul pole autot.', 'Probleeme vähe, väheste parkimiskohtade tõttu kesklinnas, sest mul pole autot.'), 'unsure');
  assert.equal(verdict('Ma käisin eile poes ja ostsin palju kalu ning leiba.', 'Ma käisin eile pargis ja ostsin palju kalu ning saia.'), 'drop');
  // a grammar word for a grammar word in a long sentence is an ordinary repair
  assert.equal(verdict('Ma arvan et see on hea mõte sest kõik saavad aru.', 'Ma arvan, et see on hea mõte, kui kõik saavad aru.'), 'keep');
});

test('word helpers', () => {
  assert.ok(sameStem('keskusse', 'keskusesse'));
  assert.ok(sameStem('head', 'hea'));
  assert.ok(sameStem('parkis', 'pargis'));
  assert.ok(sameStem('sõitma', 'sõidab'));
  assert.ok(sameStem('seda', 'see'));
  assert.ok(!sameStem('kokku', 'tegeles'));
  assert.ok(!sameStem('see', 'sest'));
  assert.ok(closeSound('uja', 'tuju'));
  assert.ok(!closeSound('parkimiskohti', 'parandamiskohtade'));
});

test('gecNoise: dropped ones are listed and not counted in the topics; unsure ones are marked', () => {
  const errors = [
    { said: 'Enne vaid.', corrected: 'Vaatame järgmist.', kind: 'vorm, sõnavara', source: 'teacher' },
    { said: 'No nii et aitäh.', corrected: 'Ida, nii et.', kind: 'sõnavara', source: 'teacher' },
    { said: 'Tartu ja Ahhaa keskusse.', corrected: 'Tartu ja Ahhaa keskusesse.', kind: 'vorm', source: 'teacher' },
    { said: 'Mul on täna head uja.', corrected: 'Mul on täna hea tuju.', kind: 'vorm, sõnavara' },
    { said: 'Ma lähen raamatukogu.', corrected: 'Ma lähen raamatukokku.', kind: 'vorm' },
  ];
  const { errors: out, noise } = gecNoise(errors);
  assert.equal(out.length, 3);
  assert.equal(noise.checked, 5);
  assert.deepEqual(noise.dropped.map((x) => x.said), ['Enne vaid.', 'No nii et aitäh.']);
  assert.equal(noise.dropped[0].source, 'teacher');
  const tuju = out.find((e) => e.said.startsWith('Mul'));
  assert.equal(tuju.unsure, true);
  assert.match(tuju.guard, /valesti kuuldud/);
  const vocab = errorTopics(out).find((t) => t.key === 'vocab');
  assert.ok(!vocab || vocab.examples.every((x) => x.said !== 'Enne vaid.'));
  assert.ok(errorTopics(out).every((t) => t.examples.every((x) => !/Enne vaid|No nii/.test(x.said))));
  // an error that was already unsure keeps its own reason
  const kept = gecNoise([{ said: 'Mul on täna head uja.', corrected: 'Mul on täna hea tuju.', unsure: true, guard: 'vana' }]).errors[0];
  assert.equal(kept.guard, 'vana');
});

test('gecNoise: empty and odd input', () => {
  assert.deepEqual(gecNoise([]), { errors: [], noise: { checked: 0, dropped: [], marked: 0, trimmed: 0 } });
  assert.deepEqual(gecNoise(null).errors, []);
});

// brain check 18.12.2026: style, not an error (fictional sentences)
test('variant forms, word order only and a repeated word are not the learner\'s errors', () => {
  assert.equal(verdict('Mina ei usu, et.', 'Ma ei usu, et.'), 'drop');                         // long / short form
  assert.equal(verdict('Temal on väga pikk päev.', 'Tal on väga pikk päev.'), 'drop');
  assert.equal(verdict('Sest kõigil on oma arvamus.', 'Sest kõikidel on oma arvamus.'), 'drop');
  assert.equal(verdict('Tähtis on, et kõik oleksid rahul.', 'Tähtis on, et kõik oleks rahul.'), 'drop');
  assert.equal(verdict('Mis on tähtis teise inimese jaoks?', 'Mis on teise inimese jaoks tähtis?'), 'drop');
  assert.equal(verdict('Näiteks nad võiksid rentida bussi.', 'Näiteks võiksid nad rentida bussi.'), 'drop');
  assert.equal(verdict('Kõige raskem on täita lubadusi, mida sa annad, annad.', 'Kõige raskem on täita lubadusi, mida sa annad.'), 'drop');
  // the verb-second inversion after a fronted adverbial stays a real error
  assert.equal(verdict('Esmaspäeval ma mängisin jalgpalli.', 'Esmaspäeval mängisin ma jalgpalli.'), 'keep');
  assert.equal(verdict('Siis mõlemad teavad, mida teha.', 'Siis teavad mõlemad, mida teha.'), 'keep');
  // another person is not a variant
  assert.equal(verdict('Et ma oleksin seal.', 'Et ma oleks seal.'), 'keep');
});

test('one line that repeats a sentence gives one error', () => {
  const e = { startMs: 5000, said: 'Meil on kaks suur maja.', corrected: 'Meil on kaks suurt maja.', kind: 'vorm' };
  assert.equal(gecNoise([e, { ...e }]).errors.length, 1);
});

test('a short line with a word in no vocabulary is kept but unsure', () => {
  const known = (w) => ['teeb', 'väga', 'ta', 'loeb', 'raamatu', 'raamatut'].includes(w);
  const [e] = gecNoise([{ startMs: 1, said: 'Teedab väga.', corrected: 'Teeb väga.', kind: 'vorm' }], { known }).errors;
  assert.equal(e.unsure, true);
  assert.match(e.guard, /teedab/);
  const [f] = gecNoise([{ startMs: 2, said: 'Ta loeb raamatu.', corrected: 'Ta loeb raamatut.', kind: 'vorm' }], { known }).errors;
  assert.equal(f.unsure, undefined);                                   // a known word: a real error, counted
  assert.equal(gecNoise([{ startMs: 1, said: 'Teedab väga.', corrected: 'Teeb väga.' }]).errors[0].unsure, undefined); // no vocabulary
  // a piece without a subject or a finite verb (22.12.2026) → „kontrolli”, also without a vocabulary
  assert.equal(gecNoise([{ startMs: 1, said: 'Korra päev.', corrected: 'Korra päevas.' }]).errors[0].guard, 'lühike lõik ilma aluseta, kontrolli');
  assert.equal(gecNoise([{ startMs: 1, said: 'Ta loeb raamatu.', corrected: 'Ta loeb raamatut.' }]).errors[0].unsure, undefined);
});

// ── level gate (asrGate.js, 2026-12-18): anonymised examples of the ASR audit AUTO_LABEL.md ──
const { asrGate, cefrOf, endingOnly } = require('./asrGate');
const line = (startMs, text, extra = {}) => ({ speaker: 'student', startMs, endMs: startMs + 3000, text, lang: 'et', ...extra });
const err = (startMs, said, corrected, kind) => ({ startMs, said, corrected, kind, source: 'gec' });

test('level gate: the level and the ending-only check', () => {
  assert.equal(cefrOf('A2'), 'A2');
  assert.equal(cefrOf('a1 → A2'), 'A1');
  assert.equal(cefrOf('B1→B2'), 'B1');
  assert.equal(cefrOf(''), '');
  assert.equal(endingOnly('Ma ei jõu.', 'Ma ei jõua.'), true);
  assert.equal(endingOnly('Nüüd soovid nii lahkeks.', 'Nüüd soovid nii lahkelt.'), true);
  assert.equal(endingOnly('Hommikul ma söön pudru ja ei olnud teed.', 'Hommikul ma söön pudru ja ei joo teed.'), false, 'another word');
  assert.equal(endingOnly('Pärast lõunat me ei saa küll.', 'Pärast lõunat me küll ei saa.'), false, 'word order');
});

test('level gate rule 1: an A1/A2 error counts only when both readings agree', () => {
  // A2, „Ma ei jõu” — the second reading heard „Ma ei joo piima”: not counted (it was counted before)
  const t1 = [line(1000, 'Ma ei jõu.', { asr2: true, unsure: [2], asrIns: [3] })];
  // the sentence had no whisper-unsure word, so the error came without „unsure”
  const e1 = err(1000, 'Ma ei jõu.', 'Ma ei jõua.', 'vorm');
  const g1 = asrGate([e1], t1, { level: 'A2' });
  assert.equal(g1.errors[0].unsure, true);
  assert.match(g1.errors[0].asrGate, /nõrk tase/);
  // A1, „lahkeks” — only the first reading heard it
  const t2 = [line(2000, 'Nüüd soovid nii lahkeks.', { asr2: true, asrDel: [3] })];
  assert.equal(asrGate([err(2000, 'Nüüd soovid nii lahkeks.', 'Nüüd soovid nii lahkelt.', 'vorm')], t2, { level: 'A1' }).errors[0].unsure, true);
  // A1, both readings heard „Siis ma palus mind poodi linna”: a real error, counted
  const t3 = [line(3000, 'Siis ma palus mind poodi linna.', { asr2: true })];
  const real = err(3000, 'Siis ma palus mind poodi linna.', 'Siis palus mind linna poodi.', 'sõnajärg, liigne sõna');
  const g3 = asrGate([real], t3, { level: 'A1' });
  assert.equal(g3.errors[0], real, 'agreed: untouched');
  assert.equal(g3.gate.marked, 0);
  // A2 without a second reading (an older transcript, ASR_SECOND_PASS=off): not confirmed → not counted
  const g4 = asrGate([err(3000, 'Siis ma palus mind poodi linna.', 'Siis palus mind linna poodi.', 'sõnajärg')], [line(3000, 'Siis ma palus mind poodi linna.')], { level: 'A2' });
  assert.equal(g4.errors[0].asrGate, 'nõrk tase: teist lugemist pole');
});

test('level gate rule 1: a B1 who speaks mostly Russian is gated like A1/A2; a fluent B1 is not', () => {
  const ru = [line(0, 'Да, я не знаю, как это сказать по-эстонски вообще.', { lang: 'ru' }), line(4000, 'Ma ei tea.', { asr2: true, unsure: [2] })];
  const e = err(4000, 'Ma ei tea.', 'Ma ei teadnud.', 'vorm');
  const g = asrGate([e], ru, { level: 'B1' });
  assert.equal(g.gate.weak, true);
  assert.equal(g.errors[0].unsure, true);
  // fluent B1, the readings disagree on another word of a long sentence — rule 1 does not apply, rule 3 neither (not ending-only)
  const b1 = [line(5000, 'Kuidas reegleid kasutada oma kodutöös, sest õpetaja annab neil ülesanne seda teha iseseisvalt.', { asr2: true })];
  const real = err(5000, 'Kuidas reegleid kasutada oma kodutöös, sest õpetaja annab neil ülesanne seda teha iseseisvalt.', 'Kuidas reegleid kasutada oma kodutöös, sest õpetaja annab neile ülesande seda teha iseseisvalt.', 'vorm');
  assert.equal(asrGate([real], b1, { level: 'B1' }).errors[0], real, 'both readings agree: counted');
  // a mixed line (Estonian part of a Russian phrase) is gated at any level
  const mixed = [line(6000, 'see on neliteist päeva jooksul', { mixed: true, asr2: true, asrDel: [2] })];
  assert.equal(asrGate([err(6000, 'see on neliteist päeva jooksul', 'see on neljateist päeva jooksul', 'vorm')], mixed, { level: 'B2' }).errors[0].unsure, true);
});

test('level gate rule 2: word order with a lost word is not counted at any level', () => {
  // „Mul” lost: the second reading has one word more in the sentence
  const t = [line(7000, 'On kõik korras ja ma tunnen ka hästi, aga olen natukene väsinud.', { asr2: true, asrIns: [0] })];
  const e = err(7000, 'On kõik korras ja ma tunnen ka hästi, aga olen natukene väsinud.', 'Kõik on korras ja ma tunnen ka ennast hästi, aga olen natukene väsinud.', 'sõnajärg, sõna puudu');
  const g = asrGate([e], t, { level: 'B1' });
  assert.equal(g.errors[0].unsure, true);
  assert.match(g.errors[0].asrGate, /sõnajärg/);
  // the same word count in both readings: a word-order error stays counted for B1
  const same = [line(8000, 'Esmaspäeval ma mängisin jalgpalli sõpradega.', { asr2: true })];
  const order = err(8000, 'Esmaspäeval ma mängisin jalgpalli sõpradega.', 'Esmaspäeval mängisin ma jalgpalli sõpradega.', 'sõnajärg');
  assert.equal(asrGate([order], same, { level: 'B1' }).errors[0], order);
  // a substitution only (same count) does not trigger rule 2
  const sub = [line(9000, 'Esmaspäeval ma mängisin jalgpalli sõpradega.', { asr2: true, unsure: [4] })];
  assert.equal(asrGate([order], sub, { level: 'B1' }).errors[0].asrGate, undefined);
});

test('level gate rule 3: an ending-only error the readings disagree on → kontrolli at every level', () => {
  // B1, the readings differ by an extra word in the sentence (no word of the first reading changed)
  const t = [line(10000, 'Numbrid on kõigil.', { asr2: true, asrIns: [2] })];
  const e = err(10000, 'Numbrid on kõigil.', 'Numbrid on kõigel.', 'vorm');
  const g = asrGate([e], t, { level: 'B2' });
  assert.equal(g.errors[0].asrGate, 'ainult lõpp: kaks lugemist ei ühti');
  // the readings agree: counted
  assert.equal(asrGate([e], [line(10000, 'Numbrid on kõigil.', { asr2: true })], { level: 'B2' }).errors[0], e);
});

test('level gate: already unsure, teacher-corrected lines and errors without a sentence are left alone', () => {
  const t = [line(11000, 'Ma ei jõu.', { asr2: true, asrIns: [3], corrected: true })];
  const e = err(11000, 'Ma ei jõu.', 'Ma ei jõua.', 'vorm');
  assert.equal(asrGate([e], t, { level: 'A1' }).errors[0], e, 'a teacher-corrected line is ground truth');
  const u = { ...e, unsure: true };
  assert.equal(asrGate([u], [line(11000, 'Ma ei jõu.')], { level: 'A1' }).errors[0], u);
  const lost = err(99999, 'Seda lauset pole.', 'Seda lauset ei ole.', 'vorm');
  assert.equal(asrGate([lost], t, { level: 'A1' }).errors[0], lost);
  // the sentence is found inside a longer line by its word range
  const long = [line(12000, 'Kus tuli minu päev. On kõik korras.', { asr2: true, asrIns: [4] })];
  const g = asrGate([err(12000, 'On kõik korras.', 'Kõik on korras.', 'sõnajärg')], long, { level: 'C1' });
  assert.equal(g.errors[0].unsure, true);
  assert.deepEqual(g.gate.reasons, { 'sõnajärg: lugemistes eri arv sõnu (sõna kadunud?)': 1 });
});
