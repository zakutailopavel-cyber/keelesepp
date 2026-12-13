'use strict';
// gecGuard.js with a fake profile.py answer (the real one is tested in test_profile.py); fictional sentences only
const test = require('node:test');
const assert = require('node:assert/strict');
const { gecGuard } = require('./gecGuard');
const { applyReview, reviewPrompt } = require('./analysis');

const errors = () => [
  { said: 'Mul on kaks vend.', corrected: 'Mul on kaks venda.', source: 'teacher', kind: 'vorm' },
  { said: 'Ma tahan uusi probleeme.', corrected: 'Ma tahan uued probleemid.', kind: 'vorm' },
  { said: 'Teha uut pasikart.', corrected: 'Teha uus pasikart.', kind: 'vorm' },
  { said: 'Ühistu teavitab elanikute.', corrected: 'Ühistu teavitab elanike.', kind: 'vorm' },
  { said: 'Ma läksin kool.', corrected: 'Ma läksin kooli.', kind: 'vorm' },
];

test('drops, marks and keeps by profile.py verdicts; teacher recasts are not sent', async () => {
  let sent = null;
  const run = async (python, input) => {
    sent = JSON.parse(input);
    return JSON.stringify({ gec: [
      { verdict: 'drop', reason: 'osastav oli õige' },
      { verdict: 'check', reason: 'sõna pole sõnastikus' },
      { verdict: 'keep', lessonWord: { said: 'elanikute', sheet: 'elanikke' } },
      { verdict: 'keep' },
    ] });
  };
  const { errors: out, guard } = await gecGuard(errors(), { run, sources: ['Ühistu teavitab elanikke.'] });
  assert.equal(sent.gec.length, 4);
  assert.deepEqual(sent.sources, ['Ühistu teavitab elanikke.']);
  assert.equal(out.length, 4);
  assert.equal(out[0].source, 'teacher');
  assert.ok(!out.some((e) => e.said === 'Ma tahan uusi probleeme.'));
  const checked = out.find((e) => e.said === 'Teha uut pasikart.');
  assert.equal(checked.unsure, true);
  assert.equal(checked.guard, 'sõna pole sõnastikus');
  assert.deepEqual(out.find((e) => e.said.includes('elanikute')).lessonWord, { said: 'elanikute', sheet: 'elanikke' });
  assert.equal(out.find((e) => e.said === 'Ma läksin kool.').unsure, undefined);
  assert.deepEqual(guard, { checked: 4, dropped: [{ said: 'Ma tahan uusi probleeme.', corrected: 'Ma tahan uued probleemid.', why: 'osastav oli õige' }], marked: 1, lessonWords: 1 });
});

test('python missing or a wrong answer changes nothing', async () => {
  const logs = [];
  const fail = await gecGuard(errors(), { run: async () => { throw new Error('spawn python3 ENOENT'); }, log: (...a) => logs.push(a.join(' ')) });
  assert.equal(fail.errors.length, 5);
  assert.equal(fail.guard, null);
  const short = await gecGuard(errors(), { run: async () => JSON.stringify({ gec: [{ verdict: 'drop' }] }), log: (...a) => logs.push(a.join(' ')) });
  assert.equal(short.errors.length, 5);
  assert.equal(logs.length, 2);
  const none = await gecGuard([errors()[0]], { run: async () => { throw new Error('not called'); } });
  assert.equal(none.errors.length, 1);
});

test('the second look sees a worksheet word and never drops it as noise', () => {
  const lesson = { said: 'Ühistu teavitab elanikute.', corrected: 'Ühistu teavitab elanike.', lessonWord: { said: 'elanikute', sheet: 'elanikke' } };
  const garbage = { said: 'Kus olukusse.', corrected: 'Kus olukord?' };
  assert.match(reviewPrompt([lesson]), /слово из листа урока: «elanikke»/);
  const out = applyReview([lesson, garbage], [lesson, garbage], new Map([[1, { verdict: 'noise', why: 'x' }], [2, { verdict: 'noise', why: 'y' }]]));
  assert.equal(out.errors.length, 1);
  assert.equal(out.errors[0].unsure, true);
  assert.equal(out.dropped.length, 1);
  assert.equal(out.doubtful, 1);
});
