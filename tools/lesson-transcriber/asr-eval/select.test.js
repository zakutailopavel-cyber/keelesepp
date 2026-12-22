'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const sel = require('./select');

const rec = (over = {}) => ({
  id: 'inv1_1000', status: 'done', language: 'et',
  segments: [{ track: 'student', path: 'lessonRecordings/inv1_1000/student_000.webm', startMs: 2000, durationMs: 300000 },
    { track: 'teacher', path: 'lessonRecordings/inv1_1000/teacher_000.webm', startMs: 0, durationMs: 300000 }],
  transcript: [
    { speaker: 'teacher', startMs: 3000, endMs: 6000, text: 'Tere, kuidas läheb?' },
    { speaker: 'student', startMs: 7000, endMs: 10000, text: 'Mul läheb hästi.', lang: 'et', asr2: true },
    { speaker: 'student', startMs: 11000, endMs: 11800, text: 'Jah.', lang: 'et' },
    { speaker: 'student', startMs: 12000, endMs: 16000, text: 'Я не знаю как сказать', lang: 'ru' },
    { speaker: 'student', startMs: 299000, endMs: 305000, text: 'Üle faili piiri läheb.', lang: 'et' },
    { speaker: 'student', startMs: 20000, endMs: 24000, text: 'Ma käisin eile poes.', lang: 'et', unsure: [1] },
  ],
  ...over,
});

test('opt-out: default included, explicit flag or no recording consent excluded', () => {
  assert.equal(sel.cardAllowed({}), true);
  assert.equal(sel.cardAllowed({ recordingConsent: true }), true);
  assert.equal(sel.cardAllowed({ asrTrainingOptOut: true }), false);
  assert.equal(sel.cardAllowed({ asrTrainingOptOut: false }), true);
  assert.equal(sel.cardAllowed({ recordingConsent: false }), false);
  assert.equal(sel.cardAllowed(null), false);
  assert.equal(sel.OPT_OUT_FIELD, 'asrTrainingOptOut');
});

test('recordings: Estonian, transcribed, web lesson with a student track, audio not deleted', () => {
  assert.equal(sel.recordingUsable(rec()), true);
  assert.equal(sel.recordingUsable(rec({ status: 'uploaded' })), false);
  assert.equal(sel.recordingUsable(rec({ language: 'en' })), false);
  assert.equal(sel.recordingUsable(rec({ mode: 'classroom' })), false);
  assert.equal(sel.recordingUsable(rec({ audioDeletedAt: '2026-12-01' })), false);
  assert.equal(sel.recordingUsable(rec({ segments: [] })), false);
});

test('candidate lines: learner Estonian, 1.5–20 s, 2+ words, inside one file, padded', () => {
  const lines = sel.candidateLines(rec());
  assert.deepEqual(lines.map((l) => l.lineIdx), [1, 5]);
  const [a] = lines;
  assert.equal(a.file, 'lessonRecordings/inv1_1000/student_000.webm');
  assert.equal(a.fromMs, 7000 - 2000 - sel.PAD_MS);
  assert.equal(a.toMs, 10000 - 2000 + sel.PAD_MS);
  assert.equal(lines[1].unsure, 1);
});

test('a teacher correction replaces the text while the line is unchanged; empty = noise', () => {
  const corr = new Map([
    ['inv1_1000_1', { original: 'Mul läheb hästi.', corrected: 'Mul läheb väga hästi.' }],
    ['inv1_1000_5', { original: 'Ma käisin eile poes.', corrected: '' }],
  ]);
  const lines = sel.candidateLines(rec(), { corrections: corr });
  assert.deepEqual(lines.map((l) => [l.lineIdx, l.corrected]), [[1, 'Mul läheb väga hästi.']]);
  const stale = new Map([['inv1_1000_1', { original: 'Midagi muud.', corrected: 'X y.' }]]);
  assert.equal(sel.candidateLines(rec(), { corrections: stale })[0].corrected, undefined);
});

test('pickClips spreads over levels and lessons and stops at the target', () => {
  const mk = (lesson, level, n) => ({ lesson, recordingId: `${lesson}_1`, student: `S-${lesson}`, level,
    lines: Array.from({ length: n }, (_, i) => ({ lineIdx: i, fromMs: 0, toMs: 4000 })) });
  const pools = [mk('a', 'A1', 10), mk('b', 'A1', 10), mk('c', 'B1', 10)];
  const picked = sel.pickClips(pools, { targetMs: 6 * 4000, perLesson: 3, seed: 's' });
  assert.equal(picked.length, 6);
  const per = (k, v) => picked.filter((p) => p[k] === v).length;
  assert.equal(per('level', 'A1'), 3);
  assert.equal(per('level', 'B1'), 3);
  assert.ok(per('lesson', 'a') <= 3 && per('lesson', 'b') <= 3);
  assert.deepEqual(sel.pickClips(pools, { targetMs: 6 * 4000, perLesson: 3, seed: 's' }), picked); // deterministic
});

test('gold lines and their neighbours are kept out of training', () => {
  const idx = sel.nearIndex([{ recordingId: 'r1', lineIdx: 10, startMs: 100000 }, { recordingId: 'r2', lineIdx: 3 }]);
  assert.equal(sel.isNear(idx, 'r1', { lineIdx: 14, startMs: 400000 }), true);
  assert.equal(sel.isNear(idx, 'r1', { lineIdx: 40, startMs: 130000 }), true);
  assert.equal(sel.isNear(idx, 'r1', { lineIdx: 40, startMs: 400000 }), false);
  assert.equal(sel.isNear(idx, 'r3', { lineIdx: 10, startMs: 100000 }), false);
  assert.equal(sel.isNear(idx, 'r2', { lineIdx: 9, startMs: 0 }), true);
});

test('lessonOf and pseudonyms', () => {
  assert.equal(sel.lessonOf('abc_def_1797865702504'), 'abc_def');
  assert.match(sel.pseudo('S', 'student-1'), /^S-[0-9a-f]{8}$/);
  assert.equal(sel.pseudo('S', 'x'), sel.pseudo('S', 'x'));
});

test('opt-out sync drops only the opted-out learners\' clips', () => {
  const { droppedIds } = require('./optout-sync');
  const m = [{ id: 'c1', student: 'S-aaaa' }, { id: 'c2', student: 'S-bbbb' }, { id: 'c3', student: 'S-aaaa' }];
  assert.deepEqual([...droppedIds(m, new Set(['S-aaaa']))], ['c1', 'c3']);
  assert.equal(droppedIds(m, new Set()).size, 0);
});

test('adults only by positive evidence; minors and unknown are not trained on', () => {
  const now = new Date('2026-12-22');
  assert.equal(sel.isAdult({ grade: 'Täiskasvanu' }, now), true);
  assert.equal(sel.isAdult({ grade: '9. klass', parentName: 'x' }, now), false);
  assert.equal(sel.isAdult({ grade: '12. klass' }, now), false);
  assert.equal(sel.isAdult({ grade: 'Eelkool' }, now), false);
  assert.equal(sel.isAdult({}, now), false);
  assert.equal(sel.isAdult({ birthYear: '1986', grade: '9. klass' }, now), true);
  assert.equal(sel.isAdult({ birthYear: 2008 }, now), false);
  assert.equal(sel.isAdult({ parentAsStudent: true }, now), true);
});

test('learner split: minors to eval, two adults to eval, the rest train; nobody moves', () => {
  const L = [{ id: 'S-1', adult: false, level: 'A2' }, { id: 'S-2', adult: true, level: 'B1' }, { id: 'S-3', adult: true, level: 'B1' },
    { id: 'S-4', adult: true, level: 'A2' }, { id: 'S-5', adult: true, level: 'B1' }];
  const s = sel.splitLearners(L, { evalAdults: 2 });
  assert.equal(s['S-1'], 'eval');
  assert.deepEqual(['S-2', 'S-3', 'S-4', 'S-5'].map((k) => s[k]), ['eval', 'train', 'eval', 'train']); // one per level first
  const again = sel.splitLearners([...L, { id: 'S-6', adult: true, level: 'A1' }], { previous: s, evalAdults: 2 });
  assert.equal(again['S-6'], 'train');
  ['S-1', 'S-2', 'S-3', 'S-4', 'S-5'].forEach((k) => assert.equal(again[k], s[k]));
});

test('line errors: only a one-part lesson, inside the line, not the teacher\'s recasts', () => {
  const a = { errors: [{ startMs: 7200, said: 'ma läheb', corrected: 'ma lähen' }, { startMs: 7300, said: 'x y', corrected: 'x z', source: 'teacher' },
    { startMs: 30000, said: 'a b', corrected: 'a c' }] };
  assert.deepEqual(sel.lineErrors(a, { startMs: 7000, endMs: 10000 }), [{ said: 'ma läheb', corrected: 'ma lähen' }]);
  assert.deepEqual(sel.lineErrors({ ...a, parts: ['p1', 'p2'] }, { startMs: 7000, endMs: 10000 }), []);
  assert.deepEqual(sel.lineErrors(null, { startMs: 0, endMs: 1 }), []);
});

test('review items: the production reading pre-filled, the draft status, other readings aside, no learner', () => {
  const { reviewItems } = require('./review-upload');
  const items = reviewItems({
    manifest: [{ id: 'c-1', audio: 'clips/c-1.wav', level: 'A2', durMs: 2000, student: 'S-x', night: 'Ma läheb.' }, { id: 'c-2', audio: 'clips/c-2.wav', durMs: 1000 }],
    refs: [{ id: 'c-1', status: 'unclear' }],
    hyps: { taltech: { 'c-1': 'Ma läheb koju.' }, xlsr: { 'c-1': 'ma läheb koju' } },
  });
  assert.deepEqual(items[0], { id: 'c-1', audio: 'clips/c-1.m4a', level: 'A2', durMs: 2000, status: 'unclear', text: 'Ma läheb koju.', alts: { xlsr: 'ma läheb koju' } });
  assert.equal(items[1].level, '?');
  assert.equal(items[1].status, 'disputed');
  assert.equal(JSON.stringify(items).includes('S-x'), false);
});
