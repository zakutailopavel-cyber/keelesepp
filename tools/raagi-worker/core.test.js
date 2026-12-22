'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { processTurn, parseLlm } = require('./core');
const { loadEngine } = require('./engine');

const fakeHear = (text, lang = 'et') => async () => ({ text, lang, ms: { lid: 300, asr: 600 } });
const base = (engine, extra = {}) => ({ engine, download: async (p) => `/tmp/${p}`, toWav: async (f) => `${f}.wav`, now: Date.now, ...extra });

test('a recorded turn is heard, judged by the app rules and answered', async () => {
  const engine = await loadEngine();
  const out = await processTurn({ step: 'elan', attempt: 0, audioPath: 'homework/s/raagi_x.webm' }, base(engine, { hear: fakeHear('Ma elan Tallinna') }));
  assert.equal(out.status, 'done');
  assert.equal(out.heard, 'Ma elan Tallinna');
  assert.equal(out.judgement.verdict, 'error');
  assert.equal(out.judgement.corrected, 'Ma elan Tallinnas.');
  assert.equal(out.advance, false);
  assert.deepEqual(out.say, ['Peaaegu!', 'Kus sa elad? Ütle veel kord.']);
  assert.ok(out.ms.total >= 0 && out.ms.asr === 600);
});

test('typed text skips speech recognition; right answers move on', async () => {
  const engine = await loadEngine();
  let heard = 0;
  const out = await processTurn({ step: 'pere', attempt: 0, text: 'Mul on kaks last.' }, base(engine, { hear: async () => { heard += 1; return {}; } }));
  assert.equal(heard, 0);
  assert.equal(out.judgement.verdict, 'ok');
  assert.equal(out.advance, true);
});

test('silence → the learner chooses; Russian → coached in Estonian, then together', async () => {
  const engine = await loadEngine();
  const silent = await processTurn({ step: 'keeled', attempt: 0, audioPath: 'a.webm' }, base(engine, { hear: fakeHear('') }));
  assert.equal(silent.heard, '');
  assert.ok(silent.choices.length >= 3);
  const ru = await processTurn({ step: 'keeled', attempt: 0, audioPath: 'a.webm' }, base(engine, { hear: fakeHear('Я говорю по-русски', 'ru') }));
  assert.equal(ru.advance, false);
  assert.match(ru.reply.et, /eesti keeles/);
  const ru2 = await processTurn({ step: 'keeled', attempt: 1, audioPath: 'a.webm' }, base(engine, { hear: fakeHear('Я говорю по-русски', 'ru') }));
  assert.equal(ru2.advance, true);
  assert.equal(ru2.together, 'Ma räägin vene keelt ja natuke eesti keelt.');
});

test('outside the rules the local model decides; the rules always win when they know', async () => {
  const engine = await loadEngine();
  let asked = 0;
  const llm = async () => { asked += 1; return '{"ok": false, "corrected": "Ma töötan arstina."}'; };
  const known = await processTurn({ step: 'too', attempt: 0, text: 'Ma töötab poes' }, base(engine, { hear: fakeHear(''), llm }));
  assert.equal(asked, 0, 'a known error never goes to the model');
  assert.equal(known.judgement.corrected, 'Ma töötan poes.');
  const other = await processTurn({ step: 'too', attempt: 0, text: 'Mina arst töö' }, base(engine, { hear: fakeHear(''), llm, llmModel: 'gemma4:26b-a4b' }));
  assert.equal(asked, 1);
  assert.equal(other.judgement.verdict, 'error');
  assert.equal(other.judgement.corrected, 'Ma töötan arstina.');
  assert.equal(other.judgement.via, 'llm');
  assert.equal(other.advance, false);
  assert.equal(other.models.llm, 'gemma4:26b-a4b');
  const fine = await processTurn({ step: 'too', attempt: 0, text: 'Mul on oma väike firma' }, base(engine, { hear: fakeHear(''), llm: async () => '{"ok": true, "corrected": ""}' }));
  assert.equal(fine.judgement.verdict, 'ok');
  assert.equal(fine.advance, true);
  const broken = await processTurn({ step: 'too', attempt: 0, text: 'Mul on oma väike firma' }, base(engine, { hear: fakeHear(''), llm: async () => { throw new Error('timeout'); } }));
  assert.equal(broken.judgement.verdict, 'ok', 'model trouble on an error-free sentence → right, never unclear');
  assert.equal(broken.advance, true);
});

test('a „correction” that only adds content to a right sentence is not an error', async () => {
  const engine = await loadEngine();
  const out = await processTurn({ step: 'too', attempt: 0, text: 'Praegu ma olen kodus lastega' }, base(engine, { hear: fakeHear(''), llm: async () => '```json\n{"ok": false, "corrected": "Praegu ma olen kodus lastega, aga ma ei tööta."}\n```' }));
  assert.equal(out.judgement.verdict, 'ok');
});

test('parseLlm reads the JSON inside the answer', () => {
  assert.deepEqual(parseLlm('```json\n{"ok": false, "corrected": "Ma elan Narvas."}\n```'), { ok: false, corrected: 'Ma elan Narvas.' });
  assert.equal(parseLlm('ei tea'), null);
  assert.equal(parseLlm('{"corrected": "x"}'), null);
});

test('owner 22.12: right sentences are right at once — no model call; errors stay errors', async () => {
  const engine = await loadEngine();
  let asked = 0;
  const llm = async () => { asked += 1; return '{"ok": false, "corrected": "x"}'; };
  for (const [step, text] of [['too', 'Praegu ma olen kodus lastega.'], ['parit', 'Kust sa pärit oled?'], ['kysi', 'Kust sa pärit oled?'], ['pere', 'Jah, mul on kaks last.']]) {
    const out = await processTurn({ step, attempt: 0, text }, base(engine, { hear: fakeHear(''), llm }));
    assert.equal(out.judgement.verdict, 'ok', `${step}: ${text}`);
  }
  assert.equal(asked, 0, 'the model was not asked');
  for (const [step, text, right] of [['parit', 'Ma olen pärit Ukraina.', 'Ma olen pärit Ukrainast.'], ['pere', 'Mul on kaks lapsed.', 'Mul on kaks last.'], ['too', 'Ma töötab poes.', 'Ma töötan poes.']]) {
    const out = await processTurn({ step, attempt: 0, text }, base(engine, { hear: fakeHear(''), llm }));
    assert.equal(out.judgement.verdict, 'error');
    assert.equal(out.judgement.corrected, right);
  }
  const back = await processTurn({ step: 'parit', attempt: 0, text: 'Kust sa pärit oled?' }, base(engine, { hear: fakeHear(''), llm }));
  assert.equal(back.stay, true);
});
