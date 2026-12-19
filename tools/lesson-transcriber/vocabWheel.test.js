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
  // an auto record whose teacher answer was not taken: the checked phrase only, with its quality
  const auto = intentsFor([{ sid: 'a', keep: true, date: '2026-12-02', source: 'auto', intent_ru: 'поздно', et_teacher: 'Tere, kuidas läheb.',
    et_model: 'On juba hilja.', et_source: 'tartunlp', quality: 'ok' }], 'a', '2026-10-01', '2026-12-18');
  assert.equal(auto[0].teacher, '');
  assert.equal(auto[0].model, 'On juba hilja.');
  assert.equal(auto[0].quality, 'ok');
});

test('toDoc: no names, the subject and the time', () => {
  const doc = toDoc('s1', { words: [] }, new Date('2026-12-18T02:00:00Z'));
  assert.deepEqual(doc, { studentId: 's1', subject: 'Eesti keel', words: [], updatedAt: '2026-12-18T02:00:00.000Z' });
});

test('export: words by sector with lessons and times, intents with time', () => {
  const { exportMarkdown } = require('./vocab-wheel-export');
  const md = exportMarkdown({ studentId: 'stu-test', from: '2026-11-01', to: '2026-12-18', lessons: [{ id: 'r1', date: '2026-11-02' }, { id: 'r2', date: '2026-11-10' }],
    wheel: { coverage: { lemmas: 2, active: 1, lemmasSectored: 1, activeSectored: 1 },
      detail: [{ w: 'arst', s: 'TERV', l: 'A2', active: '2026-11-10', occ: [{ date: '2026-11-02', lesson: 'r1', ms: 65000, text: 'Arst on hea.' }, { date: '2026-11-10', lesson: 'r2', ms: 1000, text: 'Arst.' }] },
        { w: 'olema', s: null, l: 'A2', active: null, occ: [{ date: '2026-11-02', lesson: 'r1', ms: 65000, unsure: true, text: 'Arst on hea.' }] }],
      intents: [{ s: 'REIS', ru: 'чемодан', et: 'Kohver.', date: '2026-11-10', lesson: 'r2', t: 125, conf: 'high' }] } });
  assert.match(md, /## Tervis ja keha — 1/);
  assert.match(md, /\*\*arst\*\* · A2 · aktiivne alates 2026-11-10 · 2 tundi — 2026-11-02 ▶ 1:05; 2026-11-10 ▶ 0:01/);
  assert.match(md, /olema.*\(ebakindel\)/);
  assert.match(md, /2026-11-10 ▶ 2:05 `r2` · Reisimine · „чемодан” → Kohver\. \(high\)/);
});
