import { describe, expect, it } from 'vitest';
import { cleanRubricScores, examGroups, examPart, examWorks, rubricSummary, ruleText, withRubricAnswers } from './examResult.js';
import { E9_RULE } from '../worksheet-studio/engine/blocks/harnoScales.js';

const E9W = [{ name: 'Sisu', max: 5 }, { name: 'Keel', max: 5 }];
const writingDoc = {
  meta: { exam: 'E9' },
  blocks: [
    { id: 'h', type: 'exampart', data: { part: 'I osa · Kirjutamine', points: 20, exam: 'E9' } },
    { id: 'w1', type: 'examwriting', data: { title: '1. ülesanne. Vasta sõbra kirjale.' } },
    { id: 'r1', type: 'examrubric', data: { title: 'Hindamine.', criteria: E9W } },
    { id: 'w2', type: 'examwriting', data: { title: '2. ülesanne. Kirjuta arvamus.' } },
    { id: 'r2', type: 'examrubric', data: { title: 'Hindamine.', criteria: E9W } },
  ],
};
// a part checked automatically: the stored score; the header's points are the part's max
const listeningDoc = { blocks: [{ id: 'h', type: 'exampart', data: { part: 'II osa · Kuulamine', points: 20 } }] };
const readingDoc = { blocks: [{ id: 'h', type: 'exampart', data: { part: 'III osa · Lugemine', points: 40 } }] };
const at = (minutes) => new Date(Date.UTC(2026, 11, 20, 9, minutes)).toISOString();
const row = (id, phase, worksheetDoc, extra = {}) => ({ id, lessonId: 'exam-1', lessonTitle: `Proovieksam · ${phase}`, phase, assignedAt: at(0), status: 'done', worksheetDoc, answers: {}, score: null, ...extra });

describe('rubricSummary / cleanRubricScores', () => {
  it('names each rubric after the writing task above it and sums only marked criteria', () => {
    const summary = rubricSummary(writingDoc, { r1: [4, 3], r2: [null, 2] });
    expect(summary.tasks.map((task) => task.label)).toEqual(['1. ülesanne. Vasta sõbra kirjale', '2. ülesanne. Kirjuta arvamus']);
    expect(summary.tasks[0]).toMatchObject({ points: 7, max: 10, complete: true });
    expect(summary.tasks[1]).toMatchObject({ points: 2, complete: false });
    expect(summary).toMatchObject({ points: 9, max: 20, complete: false, scored: 1 });
  });
  it('reads points given on the live sheet (answers) when nothing is saved yet', () => {
    expect(rubricSummary(writingDoc, {}, { 'r1:0': 5, 'r1:1': 4 }).tasks[0]).toMatchObject({ points: 9, complete: true });
  });
  it('stores only whole points inside the range', () => {
    expect(cleanRubricScores(writingDoc, { r1: [6, 2.5], r2: [0, '3'], x: [1] })).toEqual({ r1: [null, null], r2: [0, 3] });
  });
  it('the teacher\'s preview gets the points as rubric answers', () => {
    expect(withRubricAnswers({ a: 1 }, { r1: [4, null] })).toEqual({ a: 1, 'r1:0': 4 });
  });
});

describe('examPart', () => {
  it('a writing part waits for marking until every criterion of every task is marked', () => {
    expect(examPart(row('w', 'discover', writingDoc, { rubricScores: { r1: [4, 3] } }))).toMatchObject({ state: 'pending', points: null, max: 20, label: 'I osa · Kirjutamine' });
  });
  it('a marked writing part: rubric points on the part\'s scale', () => {
    expect(examPart(row('w', 'discover', writingDoc, { rubricScores: { r1: [4, 3], r2: [4, 3] } }))).toMatchObject({ state: 'scored', points: 14, max: 20 });
    const half = { ...writingDoc, blocks: writingDoc.blocks.map((b) => (b.type === 'exampart' ? { ...b, data: { ...b.data, points: 40 } } : b)) };
    expect(examPart(row('w', 'discover', half, { rubricScores: { r1: [5, 5], r2: [5, 0] } }))).toMatchObject({ points: 30, max: 40 });
  });
  it('an auto-checked part: correct / total converted to the header\'s points', () => {
    expect(examPart(row('l', 'practice', listeningDoc, { score: { correct: 29, total: 35 } }))).toMatchObject({ state: 'scored', points: 16.6, max: 20, detail: '29 / 35 õiget' });
  });
  it('a part not handed in yet', () => {
    expect(examPart(row('l', 'practice', listeningDoc, { status: 'new' }))).toMatchObject({ state: 'missing', max: 20 });
  });
});

describe('examGroups', () => {
  const exam = [
    row('r', 'transfer', readingDoc, { score: { correct: 49, total: 65 }, assignedAt: at(2), reviewStatus: 'reviewed' }),
    row('w', 'discover', writingDoc, { rubricScores: {} }),
    row('l', 'practice', listeningDoc, { score: { correct: 29, total: 35 }, assignedAt: at(1) }),
  ];
  it('groups one lesson\'s sheets given together, in phase order, and waits for the writing', () => {
    const [group] = examGroups(exam);
    expect(group.parts.map((part) => part.id)).toEqual(['w', 'l', 'r']);
    expect(group).toMatchObject({ title: 'Proovieksam', assignedAt: '2026-12-20', complete: false, waiting: true, points: null, max: 80, scoredPoints: 46.8, scoredMax: 60 });
  });
  it('totals the parts once the writing is marked', () => {
    const marked = exam.map((item) => (item.id === 'w' ? { ...item, rubricScores: { r1: [4, 3], r2: [4, 3] } } : item));
    expect(examGroups(marked)[0]).toMatchObject({ complete: true, points: 60.8, max: 80, pct: 76, rule: E9_RULE });
  });
  it('a later try and a single sheet are not mixed in; ordinary lessons make no card', () => {
    const again = exam.map((item) => ({ ...item, id: `${item.id}2`, attempt: 2 }));
    expect(examGroups([...exam, ...again])).toHaveLength(2);
    const nextWeek = exam.map((item) => ({ ...item, id: `${item.id}3`, assignedAt: '2026-12-27T09:00:00.000Z' }));
    expect(examGroups([...exam, ...nextWeek])).toHaveLength(2);
    expect(examGroups([exam[0]])).toEqual([]);
    expect(examGroups(exam.map((item) => ({ ...item, worksheetDoc: { blocks: [{ id: 'x', type: 'text', data: {} }] } })))).toEqual([]);
    expect(examGroups(exam.map((item) => ({ ...item, status: 'new', reviewStatus: '' })))).toEqual([]);
  });
});

describe('examWorks and ruleText', () => {
  it('turns the card\'s lists into rows that know how to open', () => {
    const items = [{ id: 'a', submissionKind: 'worksheet', status: 'done', title: 'X · I', score: { correct: 1, total: 2 }, answers: {}, source: { lessonId: 'L', assignedAt: at(0), rubricScores: { r: [1] } } }, { id: 'e', submissionKind: 'exercise', source: {} }];
    const rows = examWorks(items, [{ id: 'b', lessonId: 'L', status: 'new' }, { id: 'c', status: 'new' }]);
    expect(rows.map((item) => [item.id, item.open.kind])).toEqual([['a', 'review'], ['b', 'live']]);
    expect(rows[0]).toMatchObject({ lessonId: 'L', rubricScores: { r: [1] }, score: { correct: 1, total: 2 } });
  });
  it('the 9th-grade e-exam rule in words', () => {
    expect(ruleText(E9_RULE)).toBe('B1: vähemalt 60 % kokku ja ükski osa ei tohi olla 0 punkti.');
    expect(ruleText(null)).toBe('');
  });
});
