import { describe, expect, it } from 'vitest';
import { selfStudyNext } from './selfStudyNext.js';

const catalog = { levels: [{ key: 'B2', label: 'B2', modules: [{ key: 'm1', lessons: [{ id: 'b1b2-001', title: 'Tervitus', number: 1 }, { id: 'b1b2-002', title: 'Pere', number: 2 }] }] }] };
const three = (lessonId, pct) => ['discover', 'practice', 'transfer'].map((phase) => ({ lessonId, phase, status: 'done', score: { pct } }));

describe('selfStudyNext (the cabinet and „Minu kursus” agree)', () => {
  const self = { id: 's1', level: 'B1', isSelfStudent: true };
  it('only for a self-study card with a known course', () => {
    expect(selfStudyNext({ students: [{ id: 's2', level: 'B1' }], catalog })).toBe(undefined);
    expect(selfStudyNext({ students: [self], catalog: null })).toBe(undefined);
  });
  it('under 70 % the same lesson stays next; at 70 % the next one', () => {
    expect(selfStudyNext({ students: [self], catalog, assignments: three('b1b2-001', 60) })).toMatchObject({ id: 'b1b2-001', begun: true });
    expect(selfStudyNext({ students: [self], catalog, assignments: three('b1b2-001', 70) })).toMatchObject({ id: 'b1b2-002', title: 'Pere', begun: false });
    expect(selfStudyNext({ students: [self], catalog, assignments: [...three('b1b2-001', 70), ...three('b1b2-002', 100)] })).toBe(null);
  });
});
