'use strict';
// fictional data only (the repository is public)
const test = require('node:test');
const assert = require('node:assert/strict');
const { parseArgs, wheelLines, passiveLemmas, intentsFor, toDoc } = require('./vocab-wheel');

test('parseArgs: dry run by default', () => {
  assert.deepEqual(parseArgs([]), { write: false, student: '', days: 90 });
  assert.deepEqual(parseArgs(['--write', '--student', 's1', '--days', '30']), { write: true, student: 's1', days: 30 });
});

test('wheelLines: learner lines only, unsure word forms attached', () => {
  const lines = wheelLines([
    { speaker: 'teacher', text: 'Kuhu sa sõitsid?', startMs: 0, lang: 'et' },
    { speaker: 'student', text: 'Ma sõitsin rongiga Tartusse.', startMs: 1000, lang: 'et', unsure: [2] },
    { speaker: 'student', text: 'Да, поездом.', startMs: 2000, lang: 'ru' },
  ]);
  assert.equal(lines.length, 1);
  assert.deepEqual(lines[0].unsure, ['rongiga']);
  assert.equal(lines[0].prev, 'Kuhu sa sõitsid?');
});

test('passiveLemmas: opened or done sheets and Harjuta words, single words only', () => {
  const lw = { 'x-1': [{ et: 'pilet' }, { et: 'tere hommikust' }], 'x-2': [{ et: 'kohver' }] };
  const out = passiveLemmas([{ lessonId: 'x-1', liveOpenedAt: '2026-12-01' }, { lessonId: 'x-2' }], [{ word: 'Pilet' }, { word: 'arst' }], lw);
  assert.deepEqual(out, { pilet: 'harjuta', arst: 'harjuta' });
});

test('intentsFor: the learner, kept, in the window', () => {
  const bank = [
    { sid: 'a', keep: true, date: '2026-12-01', intent_ru: 'чемодан', et_teacher: 'Kohver.', confidence: 'high', student: 'X' },
    { sid: 'a', keep: false, date: '2026-12-01', intent_ru: 'x' },
    { sid: 'b', keep: true, date: '2026-12-01', intent_ru: 'y' },
    { sid: 'a', keep: true, date: '2026-09-01', intent_ru: 'z' },
  ];
  const out = intentsFor(bank, 'a', '2026-10-01', '2026-12-18');
  assert.equal(out.length, 1);
  assert.equal(out[0].teacher, 'Kohver.');
  assert.equal('student' in out[0], false);
});

test('toDoc: no names, the subject and the time', () => {
  const doc = toDoc('s1', { words: [] }, new Date('2026-12-18T02:00:00Z'));
  assert.deepEqual(doc, { studentId: 's1', subject: 'Eesti keel', words: [], updatedAt: '2026-12-18T02:00:00.000Z' });
});
