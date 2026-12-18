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
  assert.deepEqual(gecNoise([]), { errors: [], noise: { checked: 0, dropped: [], marked: 0 } });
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
});
