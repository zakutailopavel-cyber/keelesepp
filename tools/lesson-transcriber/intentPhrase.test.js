'use strict';
// fictional data only (the repository is public); no network: the clients are stubs
const test = require('node:test');
const assert = require('node:assert/strict');
const p = require('./intentPhrase');
const { recastHolds } = require('./analysis');

// a tiny dictionary instead of TartuNLP; GEC returns the text as it is unless told otherwise
const MT = { 'уже поздно': 'On juba hilja.', поздно: 'Hilja', 'экономить деньги': 'Raha kokku hoida.', 'новый этап': 'See on uus etapp.' };
const BACK = { 'On juba hilja.': 'Уже поздно.', Hilja: 'Поздно', 'Raha kokku hoida.': 'Экономить деньги.', 'See on uus etapp.': 'Это новый этап.', 'See on uus etapp ka.': 'Это тоже новый этап.',
  'See on hiljem.': 'Это позже.', 'Kohver': 'Чемодан.', 'Tere, kuidas läheb.': 'Привет, как дела.', 'Ma hoian raha kokku.': 'Я экономлю деньги.' };
const stub = ({ model = null, gec = {} } = {}) => ({
  translate: async (ru) => MT[ru] || '',
  back: async (et) => BACK[et] || '',
  gec: async (et) => gec[et] || et,
  generate: async () => model,
});

test('meets / cleanTeacher / noisyIntent', () => {
  assert.equal(p.meets('Уже поздно.', 'поздно'), true);
  assert.equal(p.meets('Это позже.', 'поздно'), false);          // „See on hiljem.” does not come back as „поздно”
  assert.equal(p.cleanTeacher('. Kohver.'), 'Kohver');
  assert.equal(p.cleanTeacher('kohver on suur'), 'kohver on suur.');
  assert.equal(p.cleanTeacher('Да, чемодан'), null);
  assert.equal(p.noisyIntent('поздно'), false);
  assert.equal(p.noisyIntent(''), true);
  assert.equal(p.noisyIntent('после того как мы все вместе поехали туда на машине вчера'), true);
  assert.equal(p.groundedMeaning('уже поздно', 'как будет поздно'), 'уже поздно');
  assert.equal(p.groundedMeaning('я люблю кошек', 'как будет поздно'), '');   // invented, not near the line
});

test('1. the teacher answer when it is about the same thing', async () => {
  const out = await p.enrich({ intent_ru: 'чемодан', raw: 'Как будет чемодан?', et_teacher: 'Kohver', level: 'A2' }, stub());
  assert.equal(out.et_source, 'teacher');
  assert.equal(out.et_model, 'Kohver');
  assert.equal(out.quality, 'ok');
});

test('2. a teacher answer about something else gives way to the checked translation', async () => {
  const out = await p.enrich({ intent_ru: 'экономить деньги', raw: 'Как будет экономить деньги?', et_teacher: 'Tere, kuidas läheb.', level: 'B1' }, stub());
  assert.equal(out.et_source, 'tartunlp');
  assert.equal(out.et_model, 'Raha kokku hoida.');
  assert.equal(out.quality, 'ok');
});

test('2. GEC changes the translation: the corrected one, but „check”', async () => {
  const out = await p.enrich({ intent_ru: 'новый этап', raw: 'Как будет новый этап?', level: 'A2' }, stub({ gec: { 'See on uus etapp.': 'See on uus etapp ka.' } }));
  assert.equal(out.et_model, 'See on uus etapp ka.');
  assert.equal(out.quality, 'check');
  assert.ok(out.quality_why.includes('gec'));
});

test('3. a noisy intent: the model meaning is translated; the model sentence only when the translation fails', async () => {
  const model = { keep: true, meaning_ru: 'уже поздно', et_model: 'See on hiljem.', construction: 'TIME_EXPR', type: 'lexis', cefr: 'A1' };
  const out = await p.enrich({ intent_ru: 'ну короче там это самое как его ну поздно уже было вообще', raw: 'Как будет поздно уже было вообще', level: 'A1' }, stub({ model }));
  assert.equal(out.intent_ru, 'уже поздно');
  assert.equal(out.et_model, 'On juba hilja.');
  assert.equal(out.et_source, 'tartunlp');
  assert.equal(out.construction, 'TIME_EXPR');
  // no translator: the model sentence, and its meaning does not come back → „check”
  const alone = await p.enrich({ intent_ru: 'поздно', raw: 'Как будет поздно', level: 'A1' }, { ...stub({ model }), translate: null });
  assert.equal(alone.et_source, 'gemma4');
  assert.equal(alone.quality, 'check');
  assert.ok(alone.quality_why.includes('meaning'));
});

test('the model says „not an intent”: keep false, the phrase is still made', async () => {
  const out = await p.enrich({ intent_ru: 'поздно', raw: 'как будет поздно', level: 'B1' }, stub({ model: { keep: false } }));
  assert.equal(out.keep, false);
  assert.equal(out.et_model, 'Hilja');
});

test('nothing answers: et_model null, „check”', async () => {
  const out = await p.enrich({ intent_ru: 'поздно', raw: 'как будет поздно', level: 'B1' }, {});
  assert.equal(out.et_model, null);
  assert.equal(out.quality, 'check');
});

test('strictPrompt: the level, a word limit, three examples', () => {
  const t = p.strictPrompt({ raw: 'Как будет опоздать?', intent_ru: 'опоздать', level: 'A2' });
  assert.match(t, /tasemel A2/);
  assert.match(t, /kuni 7 sõna/);
  assert.equal((t.match(/→ \{/g) || []).length, 3);
});

test('recastHolds: the teacher\'s changed words must survive GEC', () => {
  const e = { said: 'Ta loeb raamatuid õhtul.', corrected: 'Ta lugemine raamatuid õhtul.' };
  assert.equal(recastHolds(e, 'Ta loeb raamatuid õhtul.'), false);   // GEC takes the teacher's word back out
  const ok = { said: 'Ma lähen raamatukogu.', corrected: 'Ma lähen raamatukokku.' };
  assert.equal(recastHolds(ok, 'Ma lähen raamatukokku.'), true);
  assert.equal(recastHolds(ok, ''), true);                             // no model: kept
});

test('a „how do you say” meaning is not used; such a phrase is „check”', async () => {
  assert.equal(p.groundedMeaning('как сказать про поздно', 'как будет поздно'), '');
  const r = await p.checkPhrase('Kuidas öeldakse hilja?', 'поздно', 'B1', {});
  assert.equal(r.quality, 'check');
  assert.ok(r.why.includes('meta'));
});
