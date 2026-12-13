import { describe, expect, it } from 'vitest';
import { COURSE_LOADERS } from '../worksheet-generator/admin/course/courseLoaders.js';
import { recordResults } from './grammarStats.js';
import { courseOfLessonId, heldPracticeCourse, loadCoursePool, loadStudentPractice, practiceCourseFor, sentencesAvailable } from './studentPractice.js';

// The shapes of real practice accounts on 2026-12-09 (names made up, ids of the real course files): the card's level
// and target say one course, the lessons held with the teacher are in another. Before the fix „Harjuta” loaded the
// card's course, found nothing held in it and the sentence lesson had no course item — `practice.grammar` stayed
// empty (points: 0) or was never written.
const held = (ids, from = '2026-11-01') => ids.map((topicLessonId, i) => ({ topicLessonId, status: 'Toimunud', date: `${from.slice(0, 8)}${String(10 + i).padStart(2, '0')}` }));
const SHAPES = [
  { name: 'Mari Tamm', student: { level: 'A1', targetLevel: 'B1', subject: 'Eesti keel' }, lessons: held(['a2b1-002', 'a2b1-013', 'a2b1-014', 'a2b1-015']), course: 'b1', card: 'a2' },
  { name: 'Jaan Kask', student: { level: 'A2', targetLevel: 'B1', subject: 'Eesti keel' }, lessons: held(['a2-001']), course: 'a2', card: 'b1' },
  { name: 'Liis Saar', student: { level: 'B1', targetLevel: 'B2', subject: 'Eesti keel' }, lessons: held(['a2b1-001', 'a2b1-002']), course: 'b1', card: 'b2' },
  { name: 'Peeter Mets', student: { level: 'B2', targetLevel: 'C1', subject: 'Eesti keel' }, lessons: held(['b1b2-009', 'b1b2-010', 'b1b2-011']), course: 'b2', card: 'c1' },
  { name: 'Kati Kuusk', student: { level: 'B1', targetLevel: 'B2', subject: 'Eesti keel' }, lessons: [...held(['a2b1-001', 'a2b1-002'], '2026-10-01'), ...held(['b1b2-001', 'b1b2-k03', 'b1b2-002'])], course: 'b2', card: 'b2' },
  { name: 'Toomas Pärn', student: { level: 'C1', targetLevel: 'C1', subject: 'Eesti keel' }, lessons: held(['a2-001', 'a2-002']), course: 'a2', card: 'c1' },
  { name: 'Anu Lepp', student: { level: 'A2', targetLevel: 'B1', subject: 'Eesti keel' }, lessons: held(['a2b1-036', 'a2-019', 'a2b1-037', 'a2-s03']), course: 'b1', card: 'b1' },
];

describe('the practice course follows the lessons held with the teacher', () => {
  it('knows the course of a course lesson id', () => {
    expect(['a2-001', 'a2-l02', 'a2b1-013', 'a2b1-s10', 'b1b2-k03', 'est-c1-004', 'en-b1-007', 'en-a2-002', 'LlxiaWOkb7DNINmkCapt', ''].map(courseOfLessonId))
      .toEqual(['a2', 'a2', 'b1', 'b1', 'b2', 'c1', '', '', '', '']);
  });

  it('majority of the newest main-line lessons; one lesson elsewhere does not move a card that has its own; nothing held → the card', () => {
    expect(heldPracticeCourse(held(['a2b1-001', 'a2b1-002', 'b1b2-001']), 'b2')).toBe('b1');
    expect(heldPracticeCourse(held(['b1b2-001', 'b1b2-002', 'a2-001']), 'a2')).toBe('b2');
    expect(heldPracticeCourse(held(['a2b1-001', 'b1b2-001']), 'b2')).toBe('b2'); // a tie, and only one lesson of each
    expect(heldPracticeCourse(held(['b1b2-k01', 'b1b2-k02']), 'b1')).toBe('b2'); // only side lessons: their course
    expect(heldPracticeCourse([{ topicLessonId: 'a2b1-001', status: 'Planeeritud' }], 'a2')).toBe('');
    expect(heldPracticeCourse(held(['en-b1-001', 'en-b1-002']), 'b1')).toBe('');
    expect(practiceCourseFor({ level: 'B1', targetLevel: 'B2' }, [])).toBe('b2');
    expect(practiceCourseFor({ level: 'A2', subject: 'Inglise keel' }, held(['a2b1-001', 'a2b1-002']))).toBe('');
    expect(practiceCourseFor({ subject: 'Eesti keel' }, held(['a2b1-001', 'a2b1-002']))).toBe('b1'); // no level on the card yet
  });

  it.each(SHAPES)('$name: course $course (card says $card), grammar items in the lesson, practice.grammar gets points', async ({ student, lessons, course, card }) => {
    expect(practiceCourseFor(student)).toBe(card);
    expect(practiceCourseFor(student, lessons)).toBe(course);
    expect(sentencesAvailable({ student, lessons }).available).toBe(true);
    const { pool } = await loadCoursePool({ student, lessons, loaders: COURSE_LOADERS });
    expect(pool.length).toBeGreaterThan(0);
    const heldIds = new Set(lessons.map((lesson) => lesson.topicLessonId));
    expect(pool.some((item) => heldIds.has(item.lessonId))).toBe(true);
    const result = await loadStudentPractice({ student, lessons, loaders: COURSE_LOADERS, seed: 'test', today: '2026-12-09', loadMeanings: async () => ({}), loadScenes: async () => ({ visualsFor: () => [], visualSrc: () => '' }), loadForms: async () => null });
    const courseItems = result.items.filter((item) => item.course);
    expect(result.course).toBe(course);
    expect(courseItems.length).toBeGreaterThan(0);
    const grammar = recordResults(null, result.items.map((item) => ({ item, verdict: 'correct' })), { date: '2026-12-09', kind: 'lesson', types: result.types });
    expect(Object.keys(grammar.points).length).toBeGreaterThan(0);
    expect(grammar.seen.length).toBe(courseItems.length);
  });
});
