import { describe, expect, it } from 'vitest';
import { PASS_PCT, lessonProgress, lessonResult, nextLesson, openedCourse, progressMap, selfStudyCourse } from './selfStudyModel.js';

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

// „Õpi ise” one lesson at a time (owner 2026-12-13)
const done = (lessonId, phase, score, extra = {}) => ({ lessonId, phase, status: 'done', score, ...extra });
const three = (lessonId, scores) => ['discover', 'practice', 'transfer'].map((phase, i) => done(lessonId, phase, scores[i]));

describe('lessonResult: done = three sheets in, scored mean ≥ 70 %', () => {
  it('the threshold is one constant, 70', () => expect(PASS_PCT).toBe(70));
  it('mean of the scored sheets only; an unscored writing sheet counts once submitted', () => {
    const map = progressMap(three('x-001', [{ pct: 80 }, { pct: 48 }, null]));
    expect(lessonResult('x-001', map)).toMatchObject({ submitted: true, pct: 64, passed: false, weakest: { key: 'practice' } });
    expect(lessonResult('x-002', progressMap(three('x-002', [{ pct: 90 }, { correct: 8, total: 10 }, null])))).toMatchObject({ pct: 85, passed: true });
  });
  it('no scored sheet → submitting the three is enough; two of three → not done', () => {
    expect(lessonResult('x-001', progressMap(three('x-001', [null, null, null])))).toMatchObject({ submitted: true, pct: null, passed: true });
    expect(lessonResult('x-001', progressMap(three('x-001', [{ pct: 100 }, { pct: 100 }]).slice(0, 2)))).toMatchObject({ submitted: false, passed: false });
  });
  it('a sheet done again: the BEST result counts, and an unfinished new try is the retry', () => {
    const map = progressMap([done('x-001', 'practice', { pct: 48 }), done('x-001', 'practice', { pct: 92 }), done('x-001', 'practice', { pct: 60 }),
      { lessonId: 'x-001', phase: 'practice', status: 'new', assignedAt: '2026-12-13T10:00:00Z', id: 'try' }]);
    expect(map['x-001|practice']).toMatchObject({ status: 'done', pct: 92, retry: { id: 'try' } });
  });
});

describe('selfStudyCourse: one lesson at a time', () => {
  const modules = [
    { key: 'm1', lessons: [{ id: 'x-001' }, { id: 'x-002' }, { id: 'x-003' }] },
    { key: 'm2', lessons: [{ id: 'x-004' }, { id: 'x-k01' }] },
  ];
  const state = (view) => view.modules.flatMap((m) => m.lessons.map((l) => `${l.id}:${l.locked ? 'lock' : l.done ? 'done' : 'open'}`));
  it('a new learner: lesson 1 open, the rest of the main line locked, a side module stays open', () => {
    const view = selfStudyCourse(modules, {}, new Set());
    expect(view.next.id).toBe('x-001');
    expect(state(view)).toEqual(['x-001:open', 'x-002:lock', 'x-003:lock', 'x-004:lock', 'x-k01:open']);
  });
  it('lesson 1 done ≥ 70 % → lesson 2 opens; under 70 % → lesson 1 stays the next, 2 locked', () => {
    expect(state(selfStudyCourse(modules, progressMap(three('x-001', [{ pct: 90 }, { pct: 70 }, null])), new Set()))).toEqual(['x-001:done', 'x-002:open', 'x-003:lock', 'x-004:lock', 'x-k01:open']);
    const low = selfStudyCourse(modules, progressMap(three('x-001', [{ pct: 80 }, { pct: 48 }, null])), new Set());
    expect(low.next.id).toBe('x-001');
    expect(state(low)).toEqual(['x-001:open', 'x-002:lock', 'x-003:lock', 'x-004:lock', 'x-k01:open']);
  });
  it('a sheet the teacher gave opens its lesson out of order; work begun before never closes; held lessons are done', () => {
    const map = progressMap([{ lessonId: 'x-004', phase: 'discover', status: 'new' }, { lessonId: 'x-003', phase: 'practice', status: 'in_progress' }]);
    const view = selfStudyCourse(modules, map, new Set(['x-001']));
    expect(view.next.id).toBe('x-002');
    expect(state(view)).toEqual(['x-001:done', 'x-002:open', 'x-003:open', 'x-004:open', 'x-k01:open']);
  });
  it('the whole main line done → no next lesson', () => {
    const held = new Set(['x-001', 'x-002', 'x-003', 'x-004']);
    expect(selfStudyCourse(modules, {}, held).next).toBe(null);
  });
});
