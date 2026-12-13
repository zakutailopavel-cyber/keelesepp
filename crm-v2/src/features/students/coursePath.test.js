import { describe, expect, it } from 'vitest';
import { coursePath, lessonLink } from './coursePath.js';

// a fictional course „B2” (B1→B2): module 1 = lessons 1–4, module 2 = lessons 5–8, and one side lesson
const lesson = (n, module) => ({ id: `b1b2-${String(n).padStart(3, '0')}`, title: `Teema ${n}`, number: n, level: 'B2', moduleKey: module });
const catalog = { levels: [{ key: 'B2', label: 'B2', modules: [
  { key: 'm1', label: 'Moodul 1', lessons: [1, 2, 3, 4].map((n) => lesson(n, 'm1')) },
  { key: 'm2', label: 'Moodul 2', lessons: [...[5, 6, 7, 8].map((n) => lesson(n, 'm2')), { id: 'b1b2-k01', title: 'Käänete kordamine', number: 0 }] },
] }] };
const id = (n) => `b1b2-${String(n).padStart(3, '0')}`;
const sheet = (n, phase, status, pct) => ({ id: `${n}-${phase}`, lessonId: id(n), phase, status, score: pct === undefined ? null : { pct }, answers: {} });
const full = (n, a = 90, b = 80) => [sheet(n, 'discover', 'done', a), sheet(n, 'practice', 'done', b), sheet(n, 'transfer', 'done')];
const held = (...numbers) => numbers.map((n) => ({ id: `l${n}`, topicLessonId: id(n), status: 'Toimunud', date: '2026-11-01' }));
const self = [{ id: 'c1', level: 'B1', targetLevel: 'B2', isSelfStudent: true }];
const taught = [{ id: 'c1', level: 'B1', targetLevel: 'B2' }];
const kinds = (path) => path.nodes.map((item) => `${item.kind}:${item.title}`);

describe('coursePath — „Rada” on the student\'s home (mockup B, 2026-12-13)', () => {
  it('no card or no course → null', () => {
    expect(coursePath({ students: [], catalog })).toBeNull();
    expect(coursePath({ students: self, catalog: null })).toBeNull();
    expect(coursePath({ students: self, catalog: { levels: [] } })).toBeNull();
  });

  it('a self-learner: the two last done lessons with their result, the open one, the locked ones of the module', () => {
    const path = coursePath({ students: self, catalog, assignments: [...full(1), ...full(2, 80, 72), ...full(3, 100, 76), ...full(4), ...full(5, 92, 84)] });
    expect(path).toMatchObject({ selfStudy: true, course: { key: 'B2', label: 'B2' }, total: 8, position: 6, allDone: false });
    expect(kinds(path)).toEqual(['done:4. Teema 4', 'done:5. Teema 5', 'current:6. Teema 6', 'locked:7. Teema 7', 'locked:8. Teema 8']);
    expect(path.nodes[1].pct).toBe(88);
    expect(path.nodes[2]).toMatchObject({ action: 'start', sheets: 3, to: lessonLink('b1b2-006') });
    expect(path.nodes[2].to).toBe('/student/kursus?tund=b1b2-006');
  });

  it('a self-learner at the start: lesson 1 open, no done nodes; near the module\'s end the trophy closes the path', () => {
    expect(kinds(coursePath({ students: self, catalog }))).toEqual(['current:1. Teema 1', 'locked:2. Teema 2', 'locked:3. Teema 3']);
    const end = coursePath({ students: self, catalog, assignments: [...full(1), ...full(2), sheet(3, 'discover', 'done', 90)] });
    expect(kinds(end)).toEqual(['done:1. Teema 1', 'done:2. Teema 2', 'current:3. Teema 3', 'locked:4. Teema 4', 'trophy:Mooduli lõpp']);
    expect(end.nodes[2]).toMatchObject({ action: 'continue', sheets: 2 });
    expect(end.nodes.at(-1).to).toBeUndefined();
  });

  it('a self-learner under 70 %: the lesson stays the current one with „retry” and the next stays locked', () => {
    const path = coursePath({ students: self, catalog, assignments: [...full(1), sheet(2, 'discover', 'done', 80), sheet(2, 'practice', 'done', 48), sheet(2, 'transfer', 'done')] });
    expect(path.nodes[1]).toMatchObject({ kind: 'current', action: 'retry', pct: 64, title: '2. Teema 2' });
    expect(path.nodes[2].kind).toBe('locked');
  });

  it('a self-learner: a later lesson the teacher gave out of order is open, not locked', () => {
    const path = coursePath({ students: self, catalog, assignments: [sheet(3, 'discover', 'new')] });
    expect(kinds(path)).toEqual(['current:1. Teema 1', 'locked:2. Teema 2', 'open:3. Teema 3']);
  });

  it('a self-learner with the course done: the last lessons and the course trophy', () => {
    const path = coursePath({ students: self, catalog, assignments: [1, 2, 3, 4, 5, 6, 7, 8].flatMap((n) => full(n)) });
    expect(path).toMatchObject({ allDone: true, position: 8 });
    expect(kinds(path)).toEqual(['done:7. Teema 7', 'done:8. Teema 8', 'trophy:Kursus on tehtud']);
  });

  it('a student with a teacher (variant C): passed lessons and ONE next lesson „waiting” — nothing after it is named', () => {
    const path = coursePath({ students: taught, catalog, lessons: held(1, 2, 3), assignments: full(3, 80, 72) });
    expect(path).toMatchObject({ selfStudy: false, position: 4, total: 8 });
    expect(kinds(path)).toEqual(['done:2. Teema 2', 'done:3. Teema 3', 'waiting:4. Teema 4']);
    expect(path.nodes[0].pct).toBeNull();
    expect(path.nodes[1].pct).toBe(76);
    expect(JSON.stringify(path.nodes)).not.toMatch(/Teema [5-8]|lock/);
  });

  it('a student with a teacher: the next lesson is open when the teacher gave its sheets', () => {
    const path = coursePath({ students: taught, catalog, lessons: held(1, 2, 3), assignments: [sheet(4, 'discover', 'new'), sheet(4, 'practice', 'new')] });
    expect(path.nodes.at(-1)).toMatchObject({ kind: 'current', action: 'start', sheets: 2, title: '4. Teema 4' });
    const begun = coursePath({ students: taught, catalog, lessons: held(1, 2, 3), assignments: [sheet(4, 'discover', 'done', 90), sheet(4, 'practice', 'new')] });
    expect(begun.nodes.at(-1)).toMatchObject({ kind: 'current', action: 'continue', sheets: 1 });
  });

  it('a new student with a teacher: only the next lesson, waiting', () => {
    expect(kinds(coursePath({ students: taught, catalog }))).toEqual(['waiting:1. Teema 1']);
  });
});
