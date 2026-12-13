import { describe, expect, it } from 'vitest';
import { lessonProgress, nextLesson, openedCourse, progressMap } from './selfStudyModel.js';

const assignments = [
  { lessonId: 'a', phase: 'discover', status: 'done', score: { correct: 9, total: 10 } },
  { lessonId: 'a', worksheetDoc: { meta: { phase: 'practice' } }, status: 'new' },
  { lessonId: 'b', phase: 'discover', status: 'new' },
  { lessonId: 'b', phase: 'discover', status: 'done', completedAt: '2026-10-12', score: { pct: 70 } },
];

describe('Õpi ise progress', () => {
  it('a lesson\'s three sheets: done (with %), started, untouched', () => {
    const map = progressMap(assignments);
    expect(lessonProgress('a', map).phases.map((p) => [p.key, p.status, p.pct])).toEqual([['discover', 'done', 90], ['practice', 'started', null], ['transfer', 'none', null]]);
    expect(lessonProgress('b', map).phases[0]).toMatchObject({ status: 'done', pct: 70 });
  });
  it('goes on from the furthest lesson with a sheet done, else the first untouched one', () => {
    const map = progressMap(assignments);
    expect(nextLesson([{ id: 'a' }, { id: 'b' }, { id: 'c' }], map).id).toBe('b');
    const finished = progressMap(['discover', 'practice', 'transfer'].map((phase) => ({ lessonId: 'a', phase, status: 'done' })));
    expect(nextLesson([{ id: 'a' }, { id: 'c' }], finished).id).toBe('c');
  });
});

// a course of the main line (ids end in a number) and one side module (k01), as in Õppevara
const course = ['b1b2-001', 'b1b2-002', 'b1b2-003', 'b1b2-004', 'b1b2-005', 'b1b2-006', 'b1b2-007', 'b1b2-k01'].map((id) => ({ id }));
const sheet = (lessonId, phase, status) => ({ lessonId, phase, status });

describe('where to go on in the course (2026-12-10, real cases without names)', () => {
  it('lessons held with the teacher up to 006: lesson 007, not an old homework of module 1 he never opened', () => {
    const map = progressMap([sheet('b1b2-001', 'discover', 'new'), sheet('b1b2-002', 'transfer', 'done'), sheet('b1b2-k01', 'practice', 'new')]);
    const held = new Set(['b1b2-004', 'b1b2-005', 'b1b2-006']);
    expect(nextLesson(course, map, held).id).toBe('b1b2-007');
  });

  it('a sheet given from a far module (exam writing as extra) does not jump over the lessons held', () => {
    const map = progressMap([sheet('b1b2-007', 'transfer', 'in_progress')]);
    expect(nextLesson(course, map, new Set(['b1b2-001', 'b1b2-002'])).id).toBe('b1b2-003');
  });

  it('a side module („Käänete kordamine”) is never the next lesson of the course', () => {
    const map = progressMap([sheet('b1b2-k01', 'practice', 'in_progress')]);
    expect(nextLesson(course, map, new Set(['b1b2-001', 'b1b2-002', 'b1b2-003', 'b1b2-004', 'b1b2-005'])).id).toBe('b1b2-006');
  });

  it('after the furthest reached lesson the begun one wins over an untouched one', () => {
    const map = progressMap([sheet('b1b2-002', 'discover', 'done'), sheet('b1b2-004', 'practice', 'in_progress')]);
    expect(nextLesson(course, map).id).toBe('b1b2-004');
  });

  it('the furthest lesson the teacher gave (sheets not opened yet) is where he is, not lesson 1', () => {
    const map = progressMap(['b1b2-003', 'b1b2-005'].map((id) => sheet(id, 'discover', 'new')));
    expect(nextLesson(course, map).id).toBe('b1b2-005');
  });

  it('nothing held, given or begun → the course starts at lesson 1', () => {
    expect(nextLesson(course, {}).id).toBe('b1b2-001');
  });

  it('everything of the main line behind him → null (all done)', () => {
    const held = new Set(course.filter((lesson) => lesson.id !== 'b1b2-k01').map((lesson) => lesson.id));
    expect(nextLesson(course, {}, held)).toBe(null);
  });
});

describe('openedCourse (variant C, owner 2026-12-11)', () => {
  const modules = [
    { key: 'm1', lessons: [{ id: 'x-001' }, { id: 'x-002' }] },
    { key: 'm2', lessons: [{ id: 'x-003' }, { id: 'x-004' }] },
  ];
  it('keeps held, submitted and given lessons; drops the rest and empty modules', () => {
    const map = progressMap([{ lessonId: 'x-002', phase: 'transfer', status: 'done' }, { lessonId: 'x-003', phase: 'discover', status: 'new' }]);
    const view = openedCourse(modules, map, new Set(['x-001']), { id: 'x-004' });
    expect(view.modules.map((m) => m.lessons.map((l) => [l.id, l.passed]))).toEqual([[['x-001', true], ['x-002', true]], [['x-003', false]]]);
    expect(view.nextLocked).toBe(true);
  });
  it('the next lesson is not locked once the teacher gave its sheets; nothing opened → no modules', () => {
    expect(openedCourse(modules, progressMap([{ lessonId: 'x-001', phase: 'discover' }]), new Set(), { id: 'x-001' }).nextLocked).toBe(false);
    expect(openedCourse(modules, {}, new Set(), { id: 'x-001' })).toEqual({ modules: [], nextLocked: true });
    expect(openedCourse(modules, {}, new Set(), null).nextLocked).toBe(false);
  });
});
