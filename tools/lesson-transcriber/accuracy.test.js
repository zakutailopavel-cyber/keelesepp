'use strict';
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { wordTokens, editDistance, lineErrors, levelKey, applyCorrections, pseudonyms, reviewCounts, accuracyReport } = require('./accuracy');
const { parseArgs, printable } = require('./accuracy-report');

test('WER/CER of one corrected line: punctuation and capitals are not errors', () => {
  assert.deepEqual(wordTokens('Ma lähen, poodi!'), ['ma', 'lähen', 'poodi']);
  assert.equal(editDistance(['a', 'b', 'c'], ['a', 'x', 'c', 'd']), 2);
  const e = lineErrors('Ma lähen pood.', 'Ma lähen poodi.');
  assert.equal(e.words, 3);
  assert.equal(e.wordErrors, 1);
  assert.equal(e.charErrors, 1);
  assert.equal(lineErrors('Tere!', 'tere').wordErrors, 0);
  assert.deepEqual([levelKey('A2.1'), levelKey('b1+'), levelKey(''), levelKey('D3')], ['A2', 'B1', '?', '?']);
});

test('applyCorrections: only the same recording, only while the line still has the corrected text', () => {
  const transcript = [
    { speaker: 'student', startMs: 0, text: 'Ma lähen pood.', unsure: [2] },
    { speaker: 'teacher', startMs: 5000, text: 'Kuhu?' },
    { speaker: 'student', startMs: 9000, text: 'hmm aiu' },
  ];
  const corrections = [
    { recordingId: 'r1', lineIdx: 0, original: 'Ma lähen pood.', corrected: 'Ma lähen poodi.' },
    { recordingId: 'r2', lineIdx: 1, original: 'Kuhu?', corrected: 'Kus?' },
    { recordingId: 'r1', lineIdx: 1, original: 'Kuhu sa?', corrected: 'Kuhu sa lähed?' },
    { recordingId: 'r1', lineIdx: 2, original: 'hmm aiu', corrected: '' },
    { recordingId: 'r1', lineIdx: 0, original: 'x', corrected: 'y', undoneAt: '2026-12-18' },
  ];
  const out = applyCorrections('r1', transcript, corrections);
  assert.deepEqual(out, [{ speaker: 'student', startMs: 0, text: 'Ma lähen poodi.', corrected: true }, { speaker: 'teacher', startMs: 5000, text: 'Kuhu?' }]);
  assert.equal(applyCorrections('r3', transcript, corrections), transcript);
});

test('a corrected line is judged, never „kontrolli”', () => {
  const { learnerSentences } = require('./analysis');
  const line = { speaker: 'student', startMs: 0, text: 'Mul on kaks vend.', lang: 'et', unsure: [3] };
  assert.equal(learnerSentences([line])[0].unsure, true);
  const fixed = applyCorrections('r', [line], [{ recordingId: 'r', lineIdx: 0, original: 'Mul on kaks vend.', corrected: 'Mul on kaks vend.' }]);
  assert.equal(learnerSentences(fixed)[0].unsure, false);
});

test('accuracyReport: WER per level and teacher (pseudonyms), false-error rate from „Pole viga” / „Viga”', () => {
  const corrections = [
    { recordingId: 'r1', lineIdx: 0, original: 'Ma lähen pood.', corrected: 'Ma lähen poodi.', level: 'A2', speaker: 'student' },
    { recordingId: 'r1', lineIdx: 3, original: 'Tere tulemast.', corrected: 'Tere tulemast.', level: 'A2', speaker: 'student' },
    { recordingId: 'r2', lineIdx: 1, original: 'aiu', corrected: 'Ma ei joo.', level: 'B1', speaker: 'student', teacherUid: 'uid-b' },
  ];
  const recordings = [
    { id: 'r1', teacherUid: 'uid-a', analysis: { errors: [{ said: 'a' }, { said: 'b', unsure: true }, { said: 'c' }] }, errorReview: {
      e1: { said: 'a', corrected: 'b', at: '2026-12-18' },
      e2: { said: 'x', corrected: 'y', at: '2026-12-18', undoneAt: '2026-12-18' },
      ce3: { confirmedAt: '2026-12-18', byUid: 'u' },
    } },
    { id: 'r2', teacherUid: 'uid-b', analysis: { errors: [] } },
  ];
  const r = accuracyReport({ corrections, recordings });
  assert.equal(r.corrections.lines, 3);
  assert.equal(r.corrections.lessons, 2);
  assert.equal(r.byLevel.A2.words, 5);
  assert.equal(r.byLevel.A2.wordErrors, 1);
  assert.equal(r.byLevel.A2.wer, 20);
  assert.equal(r.byLevel.B1.wordErrors, 3);
  assert.deepEqual(Object.keys(r.byTeacher), ['T-A', 'T-B']);
  assert.equal(r.byTeacher['T-A'].lines, 2);
  assert.deepEqual({ ...r.falseErrors }, { lessons: 1, errors: 3, unsure: 1, dismissed: 1, confirmed: 1, reviewed: 2, falseRate: 50, dismissedShare: 33.3 });
  assert.deepEqual(reviewCounts({}), { errors: 0, unsure: 0, dismissed: 0, confirmed: 0 });
  assert.deepEqual([...pseudonyms(['b', 'a', 'b'])], [['a', 'T-A'], ['b', 'T-B']]);
  const text = printable(r, '2026-11-15');
  assert.match(text, /A2 .* WER +20 %/);
  assert.doesNotMatch(text, /uid-a|poodi/, 'no uids, no sentences');
});

test('accuracy-report is read-only', () => {
  assert.throws(() => parseArgs(['--write']), /read-only/);
  assert.equal(parseArgs(['--since', '2026-11-15']).since, '2026-11-15');
  assert.throws(() => parseArgs(['--since', 'eile']));
});
