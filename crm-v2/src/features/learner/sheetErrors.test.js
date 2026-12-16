import { describe, expect, it } from 'vitest';
import { freeTexts, sheetErrorItems, sheetTopics } from './sheetErrors.js';
import { skillDetail } from './skillDetail.js';
import { skillPage } from './skillPage.js';

// fictional sheets in the sheet studio's shape (worksheetDoc + answers + errorLog {key, answer})
const gaps = { id: 'g1', type: 'gaps', data: { title: 'Ma- või da-vorm', sentences: 'Ta saab mind [aidata].\nMa pean [minema].\nKas sa oskad [ujuda]?', showBank: 'no' } };
const choice = { id: 'c1', type: 'choice', data: { title: 'Vali vorm', questions: [{ q: 'Ma elan …', options: '*Tallinnas\nTallinna' }] } };
const essay = { id: 'w1', type: 'writing', data: { title: 'Kiri sõbrale' } };
const sheet = (id, extra) => ({ id, status: 'done', completedAt: '2026-12-10T10:00:00Z', title: `Leht ${id}`, worksheetDoc: { blocks: [gaps, choice, essay] }, ...extra });
const assignments = [
  sheet('a1', { errorLog: [{ key: 'g1:0.0', answer: 'aitama' }, { key: 'g1:2.0', answer: 'ujuma' }, { key: 'c1:0', answer: '1' }], answers: { 'w1': 'Tere Mari! Ma elan nüüd Tartus ja käin koolis.' }, teacherFeedback: 'Tubli kiri!' }),
  sheet('a2', { completedAt: '2026-12-12T10:00:00Z', errorLog: [{ key: 'g1:1.0', answer: 'minna' }], answers: { w1: 'Jah' } }),
  { id: 'a3', status: 'in_progress', errorLog: [{ key: 'g1:0.0', answer: 'aitama' }], worksheetDoc: { blocks: [gaps] } },
  // an English course sheet: not Estonian grammar
  { id: 'en', status: 'done', completedAt: '2026-12-13T10:00:00Z', subject: 'Inglise keel', errorLog: [{ key: 'g1:0.0', answer: 'aitama' }], worksheetDoc: { meta: { language: 'en' }, blocks: [gaps, essay] }, answers: { w1: 'I live in Tartu and go to school.' } },
];

describe('sheetErrors (Profiil PR 2, owner 2026-12-16)', () => {
  it('reads the done sheets\' errorLog: what was written, the right answer, typed or picked', () => {
    const items = sheetErrorItems(assignments);
    expect(items.map((e) => [e.sheetId, e.said, e.correct, e.typed])).toEqual([
      ['a2', 'minna', 'minema', true],
      ['a1', 'aitama', 'aidata', true],
      ['a1', 'ujuma', 'ujuda', true],
      ['a1', 'Tallinna', 'Tallinnas', false],
    ]);
  });
  it('groups by the grammar rule when the change shows one, counts sheets', () => {
    const topics = sheetTopics(sheetErrorItems(assignments).filter((e) => e.typed));
    const ma = topics.find((t) => t.count === 3);
    expect(ma).toBeTruthy();
    expect(ma.key).toMatch(/^rule:/);
    expect(ma.where).toBe('2 lehel');
    expect(ma.examples).toHaveLength(2);
    expect(ma.rule).not.toBe('');
  });
  it('free written answers from 3 words, with the teacher\'s feedback', () => {
    expect(freeTexts(assignments)).toEqual([expect.objectContaining({ sheetId: 'a1', task: 'Kiri sõbrale', words: 9, feedback: 'Tubli kiri!', done: true })]);
  });
  it('Kirjutamine shows the written mistakes and the free texts; Grammatika every sheet mistake', () => {
    const writing = skillPage(skillDetail('kirjutamine', { assignments }));
    expect(writing.topics.reduce((n, t) => n + t.count, 0)).toBe(3);
    expect(writing.source).toMatch(/Töölehtedel 1 kirjutamisülesannet \(9 sõna\)/);
    const grammar = skillPage(skillDetail('grammatika', { assignments }));
    expect(grammar.counts.errors).toBe(4);
  });
});
