import { describe, expect, it } from 'vitest';
import { buildTopicCatalog } from '../calendar/lessonTopic.js';
import { practiceCourseFor } from '../practice/studentPractice.js';
import { courseChoice } from '../self-study/selfStudyModel.js';
import { learnerCourse } from './learnerCourse.js';
import { coursePosition } from './skillEstimate.js';
import { courseModules } from './studentSummary.js';

// docs/SYSTEM_MAP.md fix 3 (2026-12-10): „mis kursusel õpilane on” — Harjuta, „Kokkuvõte” / „Õpilase aju”, „Teekond
// sihttasemeni” and „Minu kursus” name the SAME course for the same learner. Made-up learners, ids of the course files.
const lesson = (id, level, module, n) => ({ id, title: `Tund ${n}`, level, roadmapModuleTitle: module, roadmapModuleNumber: 1, roadmapLessonNumber: n });
const CURRICULUM = [
  ...[1, 2, 3, 4].map((n) => lesson(`a2-00${n}`, 'A2', 'Mina', n)),
  ...[1, 2, 3, 4].map((n) => lesson(`a2b1-00${n}`, 'B1', 'Kodu', n)),
  lesson('a2b1-s01', 'B1', 'Suuline osa', 9),
  ...[1, 2, 3, 4].map((n) => lesson(`b1b2-00${n}`, 'B2', 'Töö', n)),
];
const PRACTICE_OF = { A2: 'a2', B1: 'b1', B2: 'b2' };
const held = (ids, from = 10) => ids.map((topicLessonId, i) => ({ topicLessonId, status: 'Toimunud', date: `2026-11-${String(from + i).padStart(2, '0')}` }));

const CASES = [
  { name: 'nothing held → the card', student: { level: 'A2', targetLevel: 'B1' }, lessons: [], course: 'B1' },
  { name: 'card A2→B1, teacher holds B1→B2', student: { level: 'A2', targetLevel: 'B1' }, lessons: held(['b1b2-001', 'b1b2-002', 'b1b2-003']), course: 'B2' },
  { name: 'card B1→B2, only A2 lessons held', student: { level: 'B1', targetLevel: 'B2' }, lessons: held(['a2-001', 'a2-002']), course: 'A2' },
  // before 2026-12-10: Harjuta took A2 here, „Kokkuvõte” the card's B1 — the same tab showed two courses
  { name: 'card A2→B1, one A2 lesson held (nothing in B1)', student: { level: 'A2', targetLevel: 'B1' }, lessons: held(['a2-001']), course: 'A2' },
  { name: 'one lesson elsewhere does not move a card that has its own', student: { level: 'A2', targetLevel: 'B1' }, lessons: held(['a2b1-001', 'b1b2-001']), course: 'B1' },
  { name: 'only side lessons held', student: { level: 'B1', targetLevel: 'B2' }, lessons: held(['a2b1-s01']), course: 'B1' },
  { name: 'moved on: old B1 lessons, newest B2', student: { level: 'A2', targetLevel: 'B1' }, lessons: [...held(['a2b1-001', 'a2b1-002', 'a2b1-003'], 1), ...held(['b1b2-001', 'b1b2-002'], 20)], course: 'B2' },
];

describe('one course for the learner everywhere (learnerCourse.js)', () => {
  it('the rule', () => {
    const courseOf = (id) => (id.startsWith('b1b2-') ? 'b2' : id.startsWith('a2b1-') ? 'b1' : id.startsWith('a2-') ? 'a2' : '');
    expect(learnerCourse([], { courseOf, cardKey: 'b1' })).toMatchObject({ key: 'b1', source: 'card', anyHeld: false });
    expect(learnerCourse(held(['b1b2-001', 'b1b2-002']), { courseOf, cardKey: 'b1' })).toMatchObject({ key: 'b2', source: 'held', count: 2 });
    expect(learnerCourse(held(['a2-001']), { courseOf, cardKey: 'b1' })).toMatchObject({ key: 'a2', source: 'newest' });
    expect(learnerCourse(held(['a2b1-001', 'b1b2-001']), { courseOf, cardKey: 'b2' })).toMatchObject({ key: 'b2', source: 'card' });
    expect(learnerCourse([{ topicLessonId: 'a2b1-001', status: 'Puudus_p' }], { courseOf })).toMatchObject({ key: '', source: '' });
  });

  it.each(CASES)('$name → $course in Harjuta, Kokkuvõte, Teekond and Minu kursus', ({ student, lessons, course }) => {
    const card = { ...student, subject: 'Eesti keel' };
    const catalog = buildTopicCatalog(CURRICULUM);
    const harjuta = practiceCourseFor(card, lessons);
    const kokkuvote = courseModules({ student: card, curriculum: CURRICULUM, lessons })?.key;
    const step = { A2: 'B1', B1: 'B2' }[student.level];
    const teekond = coursePosition({ curriculum: CURRICULUM, lessons, step })?.key;
    const minuKursus = courseChoice(card, catalog.levels, new Set(lessons.map((l) => l.topicLessonId)), lessons).current?.key;
    expect({ harjuta, kokkuvote, teekond, minuKursus }).toEqual({ harjuta: PRACTICE_OF[course], kokkuvote: course, teekond: course, minuKursus: course });
  });
});
