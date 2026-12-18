'use strict';
// fictional data only (the repository is public)
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const x = require('./intent-bank-extract');

const line = (speaker, sec, text, lang) => ({ speaker, startMs: sec * 1000, endMs: sec * 1000 + 1500, text, lang: lang || (/[а-я]/i.test(text) ? 'ru' : 'et') });
const lesson = (transcript, extra = {}) => ({ id: 'rec-1', studentId: 'stu-1', startedAt: '2026-12-20T10:00:00.000Z', transcript, ...extra });

test('markerOf: „how to say” markers, receptive ones, exclusions', () => {
  assert.equal(x.markerOf('А как будет опоздать?').need, 'productive');
  assert.equal(x.markerOf('Как это сказать, ну, договор').group, 1);
  assert.equal(x.markerOf('Kuidas öelda, et ma jäin hiljaks?').group, 1);
  assert.equal(x.markerOf('Я забыла, как будет чемодан').group, 1);
  assert.equal(x.markerOf('Забыл слово, как его').group, 2);
  assert.equal(x.markerOf('Что значит kohver?').need, 'receptive');
  assert.equal(x.markerOf('Не знаю, какой ответ'), null);            // „какой” is not „как”
  assert.equal(x.markerOf('Как это?'), null);                         // surprise, not a search for a word
  assert.equal(x.markerOf('Как будет на русском это слово?'), null);  // looking for a Russian word
  assert.equal(x.markerOf('Не слышно, как будет связь?'), null);      // technique
  assert.equal(x.markerOf('Я забыл ключи дома.'), null);              // forgetting, but not a word
});

test('intentText: after the marker, else before it, else the neighbour line', () => {
  const t = (text, before, after) => x.intentText({ text }, x.markerOf(text), before, after);
  assert.equal(t('Ну а как будет опоздать на поезд?'), 'опоздать на поезд');
  assert.equal(t('Договор аренды, как это сказать?'), 'договор аренды');
  assert.equal(t('Как сказать?', { text: 'Арендовать квартиру' }), 'арендовать квартиру');
});

test('extractFromLesson: teacher answer within 20 s, stable id, merge of one place', () => {
  const recs = x.extractFromLesson(lesson([
    line('teacher', 10, 'Mida sa nädalavahetusel tegid?'),
    line('student', 14, 'Как будет рыбалка?'),
    line('student', 18, 'Ну, как сказать рыбалка'),
    line('teacher', 20, 'Kalapüük.'),
    line('student', 60, 'Ma käisin kalal.'),
    line('student', 100, 'Как сказать лодка?'),
    line('teacher', 125, 'Paat.'),                       // 25 s later: too late
  ]), { level: 'A2' });
  assert.equal(recs.length, 2);
  const [a, b] = recs;
  assert.equal(a.intent_ru, 'рыбалка');
  assert.equal(a.et_teacher, 'Kalapüük.');
  assert.equal(a.kind, 'explicit');
  assert.equal(a.confidence, 'medium');                  // A2: not „high”
  assert.equal(a.t, 14);
  assert.equal(a.date, '2026-12-20');
  assert.equal(a.sid, 'stu-1');
  assert.equal(a.id, x.intentId('rec-1', 14));
  assert.equal(b.et_teacher, null);
  assert.equal(b.et_model, null);
  assert.match(a.raw, / \/ Ну, как сказать рыбалка$/);
});

test('extractFromLesson: receptive is kept out of the wheel; implicit only on request', () => {
  const tr = [
    line('student', 5, 'Что значит kohver?'),
    line('teacher', 30, 'Kuhu sa suvel sõidad?'),
    line('student', 33, 'Я поеду к бабушке в деревню', 'ru'),
    line('student', 40, 'Ma sõidan maale.'),
    line('teacher', 42, 'Väga hea, maale vanaema juurde.'),
  ];
  const plain = x.extractFromLesson(lesson(tr), { implicit: false });
  assert.equal(plain.length, 1);
  assert.equal(plain[0].need, 'receptive');
  assert.equal(plain[0].keep, false);
  const withImplicit = x.extractFromLesson(lesson(tr), { implicit: true });
  assert.equal(withImplicit.length, 2);
  assert.equal(withImplicit[1].kind, 'implicit');
  assert.equal(withImplicit[1].confidence, 'low');
});

test('mergeBank: only adds, never changes old records, no duplicates (±10 s)', () => {
  const old = [{ id: 'I001', keep: false, rec: 'rec-1', t: 15, intent_ru: 'рыбалка', et_model: 'Ma käisin kalal.', sid: 'stu-1', date: '2026-12-19' }];
  const frozen = JSON.parse(JSON.stringify(old));
  const cands = [{ id: x.intentId('rec-1', 14), rec: 'rec-1', t: 14 }, { id: x.intentId('rec-1', 100), rec: 'rec-1', t: 100 }];
  const { bank, added } = x.mergeBank(old, cands);
  assert.equal(added.length, 1);
  assert.equal(bank.length, 2);
  assert.deepEqual(bank[0], frozen[0]);
  assert.equal(x.mergeBank(bank, cands).added.length, 0);   // a second run adds nothing
});

test('reviewedUntil: the last day of the hand-made records', () => {
  assert.equal(x.reviewedUntil([{ date: '2026-12-10' }, { date: '2026-12-16' }, { date: '2026-12-20', source: 'auto' }]), '2026-12-16');
  assert.equal(x.reviewedUntil([]), '');
});

test('evaluate: precision and recall by lesson and ±10 s', () => {
  const e = x.evaluate([{ rec: 'r', t: 10 }, { rec: 'r', t: 100 }], [{ rec: 'r', t: 18 }, { rec: 'q', t: 10 }]);
  assert.equal(e.precision, 0.5);
  assert.equal(e.recall, 0.5);
});

test('applyModel: a safe shape; a model that says „not an intent” turns keep off', () => {
  const c = { keep: true, et_model: null };
  assert.deepEqual(x.applyModel(c, null), c);
  const out = x.applyModel(c, { keep: false, et_model: '  Ma jäin hiljaks. ', construction: 'PAST_SIN', type: 'grammar', cefr: 'A2' });
  assert.equal(out.keep, false);
  assert.equal(out.et_model, 'Ma jäin hiljaks.');
  assert.equal(out.construction, 'PAST_SIN');
  assert.equal(x.applyModel(c, { construction: 'MADE_UP | LEX' }).construction, null);
  assert.match(x.modelPrompt({ intent_ru: 'опоздать', raw: 'как будет опоздать', level: 'A2' }), /опоздать/);
});

test('parseArgs and backupAndWrite: a backup first, the file replaced whole', () => {
  assert.deepEqual(x.parseArgs(['--bank', 'b.json', '--write', '--days', '7']), { bank: 'b.json', write: true, eval: false, model: true, refresh: false, translator: true, implicit: false, days: 7, until: '' });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ib-'));
  const file = path.join(dir, 'bank.json');
  fs.writeFileSync(file, '[{"id":"I001"}]');
  x.backupAndWrite(file, [{ id: 'I001' }, { id: 'A1' }], new Date('2026-12-20T07:20:00Z'));
  assert.equal(JSON.parse(fs.readFileSync(file, 'utf8')).length, 2);
  assert.deepEqual(fs.readdirSync(dir).filter((f) => f.includes('.bak-')), ['bank.json.bak-20261220-072000']);
  fs.rmSync(dir, { recursive: true });
});
