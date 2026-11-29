import { describe, expect, it } from 'vitest';
import { aggregateItemStats, assignmentItems, formatItemStatsMarkdown } from './itemStats.js';

const doc = { blocks: [
  { id: 'g', type: 'gaps', data: { title: 'Lüngad', sentences: 'Ma [elan] Tallinnas.\nTa [õpib] koolis.' } },
  { id: 'c', type: 'choice', data: { questions: [{ q: 'Kus?', options: 'Tartus\n*Tallinnas' }] } },
  { id: 'u', type: 'gaps', ungraded: true, data: { sentences: 'Ma [olen] kodus.' } },
] };
const rec = (student, answers, extra = {}) => ({ lessonId: 'b1-001', phase: 'practice', level: 'B1', title: 'Elukoht', student, doc, answers, ...extra });

describe('assignmentItems: every scored, answered item of one sheet', () => {
  it('rescored with the sheet key; ungraded and unanswered blocks are left out; a pick is shown as its option', () => {
    const rows = assignmentItems(doc, { 'g:0.0': 'elan', 'g:1.0': 'õpin', 'c:0': 0, 'u:0.0': 'vale' });
    expect(rows.map((r) => [r.blockId, r.key, r.ok, r.given])).toEqual([['g', '0.0', true, 'elan'], ['g', '1.0', false, 'õpin'], ['c', '0', false, 'Tartus']]);
    expect(rows[1].right).toBe('õpib');
    expect(assignmentItems(doc, { 'g:0.0': 'elan' }).filter((r) => r.blockId === 'c')).toEqual([]);
  });
});

describe('the prompt belongs to its item', () => {
  it('a categorize task: the key lists words by group, the score alphabetically — no wrong prompt is borrowed', () => {
    const cat = { blocks: [{ id: 'k', type: 'categorize', data: { groups: [{ name: 'Osastav', words: 'tass kohvi, kolm kasti' }, { name: 'Omastav', words: 'Kadri ema' }] } }] };
    const rows = assignmentItems(cat, { 'k:w0': '1', 'k:w1': '0', 'k:w2': '0' });
    rows.forEach((r) => expect(r.prompt === '' || r.right.startsWith(r.prompt)).toBe(true));
    expect(rows.map((r) => r.right)).toEqual(['Kadri ema → Omastav', 'kolm kasti → Osastav', 'tass kohvi → Osastav']);
    expect(rows.every((r) => r.ok)).toBe(true);
  });

  it('a gaps task keeps its sentence as the prompt when the key matches', () => {
    const rows = assignmentItems(doc, { 'g:0.0': 'elan', 'g:1.0': 'õpib' });
    expect(rows.map((r) => r.right)).toEqual(['elan', 'õpib']);
  });
});

describe('aggregateItemStats: shares, frequent wrong answers and flags', () => {
  const records = [
    rec('s1', { 'g:0.0': 'elan', 'g:1.0': 'õpin', 'c:0': 1 }),
    rec('s2', { 'g:0.0': 'elan', 'g:1.0': 'õpin', 'c:0': 1 }),
    rec('s3', { 'g:0.0': 'elan', 'g:1.0': 'õpin', 'c:0': 1 }),
    rec('s4', { 'g:0.0': 'elan', 'g:1.0': 'opib', 'c:0': 1 }),
    rec('s5', { 'g:0.0': 'Elan.', 'g:1.0': 'opib', 'c:0': 0 }),
    rec('s6', { 'g:0.0': 'elan', 'g:1.0': 'minu oma lause Mari Maasikas', 'c:0': 1 }),
    { lessonId: '', doc, answers: {} },
  ];
  const report = aggregateItemStats(records);
  const item = (block, key) => report.items.find((it) => it.blockId === block && it.key === key);

  it('counts answers and the share of right ones per item', () => {
    expect(item('g', '0.0')).toMatchObject({ n: 6, ok: 6, share: 1 });
    expect(item('c', '0')).toMatchObject({ n: 6, ok: 5 });
    expect(report.skipped).toBe(1);
    expect(report.lessons).toEqual([expect.objectContaining({ lessonId: 'b1-001', phase: 'practice', assignments: 6, students: 6, items: 3, answers: 18 })]);
  });

  it('flags an item everyone solves and a key that rejects a frequent answer', () => {
    // „Elan.” is right: the key forgives capitals and the full stop
    expect(item('g', '0.0').flags).toEqual(['easy']);
    // „õpin” 3 times of 6: a key-error candidate (here a real mistake — the teacher decides)
    expect(item('g', '1.0').flags).toEqual(['hard', 'key']);
    expect(item('c', '0').flags).toEqual([]);
  });

  it('shows a wrong answer only when several learners gave it (one learner\'s own sentence stays private)', () => {
    expect(item('g', '1.0').wrong).toEqual([{ text: 'õpin', count: 3 }, { text: 'opib', count: 2 }]);
    const md = formatItemStatsMarkdown(report, { date: '2026-11-29', read: 7, used: 6, skipped: 1 });
    expect(md).toContain('„õpin” ×3');
    expect(md).not.toContain('Maasikas');
    expect(md).not.toContain('s1');
    expect(md).toContain('| b1-001 | Elukoht | B1 | Harjuta | 6 | 6 | 3 | 18 |');
  });

  it('hides the title of a lesson that only one learner got', () => {
    expect(aggregateItemStats([rec('s1', { 'g:0.0': 'elan' }, { title: 'Mari tund' })]).lessons[0].title).toBe('');
  });

  it('does not judge an item from fewer answers than the minimum', () => {
    const few = aggregateItemStats(records.slice(0, 3));
    expect(few.items.every((it) => !it.flags.includes('easy') && !it.flags.includes('hard'))).toBe(true);
  });
});
