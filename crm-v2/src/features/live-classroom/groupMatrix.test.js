import { describe, expect, it } from 'vitest';
import { cellState, commonErrors, explainText, groupMatrix, groupSheets, harjutaCard } from './groupMatrix.js';

// invented sheet and names (public repo)
const doc = () => ({ meta: {}, blocks: [
  { id: 't', type: 'text', data: { text: 'Loe.' } },
  { id: 'g', type: 'gaps', data: { title: 'Kuhu?', sentences: 'Ma lähen [poodi].\nTa läks [kooli].' } },
  { id: 'h', type: 'gaps', data: { title: 'Kus?', sentences: 'Ma olen [kodus].' } },
] });
const copy = (id, studentId, answers, at = '2026-12-21T10:00:00Z') => ({ id, studentId, title: 'Kaupluses', phase: 'practice', worksheetDoc: doc(), answers, liveOpenedAt: at });
const members = [{ studentId: 's1', name: 'Mari' }, { studentId: 's2', name: 'Jaan' }, { studentId: 's3', name: 'Anna' }, { studentId: 's4', name: 'Karl' }];

describe('group sheets and the matrix', () => {
  const byStudent = {
    s1: [copy('a1', 's1', { 'g:0.0': 'poodi', 'g:1.0': 'kooli', 'h:0.0': 'kodus' })],
    s2: [copy('a2', 's2', { 'g:0.0': 'poes', 'g:1.0': 'kooli' })],
    s3: [copy('a3', 's3', { 'g:0.0': 'Poes ', 'g:1.0': 'koolis' })],
    // Karl has not opened anything yet
  };
  const [sheet] = groupSheets(byStudent);

  it('one sheet across the members (same board page), with each member’s copy', () => {
    expect(groupSheets(byStudent)).toHaveLength(1);
    expect(sheet.title).toBe('Kaupluses · Harjuta');
    expect(Object.keys(sheet.copies).sort()).toEqual(['s1', 's2', 's3']);
  });

  it('students × tasks: ok / paranda / vajab abi / alustamata / lehte pole', () => {
    const matrix = groupMatrix(sheet, members);
    expect(matrix.tasks.map((task) => task.id)).toEqual(['g', 'h']);
    const row = (id) => matrix.rows.find((item) => item.studentId === id).cells;
    expect(row('s1')).toEqual({ g: 'ok', h: 'ok' });
    expect(row('s2')).toEqual({ g: 'wrong', h: 'idle' });
    expect(row('s3')).toEqual({ g: 'help', h: 'idle' });
    expect(row('s4')).toEqual({ g: 'none', h: 'none' });
    expect(matrix.done).toBe(1);
    expect(matrix.total).toBe(4);
  });

  it('the same wrong answer by 2+ students is one common error (case and spaces do not matter)', () => {
    const errors = commonErrors(sheet, members);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toEqual(expect.objectContaining({ blockId: 'g', num: 1, said: 'poes', right: 'poodi' }));
    expect(errors[0].students.map((item) => item.name)).toEqual(['Jaan', 'Anna']);
    // „koolis” is wrong once only: no common error
    expect(errors.some((error) => error.said === 'koolis')).toBe(false);
  });

  it('a newer copy of the same sheet replaces the older one; the newest sheet comes first', () => {
    const sheets = groupSheets({
      s1: [copy('old', 's1', {}, '2026-12-21T09:00:00Z'), copy('new', 's1', {}, '2026-12-21T09:30:00Z'), { ...copy('k', 's1', {}, '2026-12-21T09:40:00Z'), phase: 'transfer' }],
    });
    expect(sheets.map((item) => item.title)).toEqual(['Kaupluses · Kasuta', 'Kaupluses · Harjuta']);
    expect(sheets[1].copies.s1.id).toBe('new');
  });

  it('a speaking / writing task without gaps counts as done once answered', () => {
    expect(cellState({ total: 0, answered: 1, tone: 'open' })).toBe('ok');
    expect(cellState({ total: 0, answered: 0, tone: 'open' })).toBe('idle');
    expect(cellState({ total: 3, answered: 1, ok: 1, wrong: 0 })).toBe('partial');
  });

  it('the board line and the Harjuta card of a common error', () => {
    const error = { num: 2, said: 'poes', right: 'poodi / kauplusse' };
    expect(explainText(error)).toBe('Ülesanne 2: „poes” → „poodi / kauplusse”');
    expect(harjutaCard(error)).toEqual({ word: 'poodi', translation: 'Sinu lause: poes' });
    expect(harjutaCard({ said: 'x', right: '' })).toBeNull();
  });
});
