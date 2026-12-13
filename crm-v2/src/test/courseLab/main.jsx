/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import StudentCoursePage from '../../features/self-study/StudentCoursePage.jsx';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build): the student's „Minu kursus” with a FICTIONAL card
// and fake repositories, no sign-in, no Firebase reads. The cases are real situations of 2026-12-10 without names:
//   /course-lab.html?case=held     card B1 → B2, lessons 4–6 held with the teacher, an old homework of lesson 1 never opened
//   /course-lab.html?case=b2       card B2 with target B1 (was sent back to the B1→B2 course; now B2→C1)
//   /course-lab.html?case=b1b1     card B1 with target B1 (was sent to A2→B1, „A2 lähtepunkt”; now B1→B2)
//   /course-lab.html?case=fresh    variant C (2026-12-11): a new student with a teacher, nothing held → only the next lesson, locked
//   /course-lab.html?case=given    variant C: lessons 4–6 held, the teacher already gave lesson 7's Avasta → lesson 7 open
//   /course-lab.html?case=self-new   „Õpi ise” (2026-12-13): a new self-learner → lesson 1 open, the rest locked
//   /course-lab.html?case=self-low   „Õpi ise”: lesson 1 done 86 %, lesson 2 all in but 64 % → the yellow box, „Tee uuesti”
//   /course-lab.html?case=self-given „Õpi ise”: lesson 1 done, the teacher gave lesson 5's Avasta → lesson 5 open out of order
const COURSES = [
  ['a2b1', 'B1', 'est-a2-b1-roadmap-v1', ['A2 lähtepunkt ja igapäevaelu', 'Kodu ja pere', 'Töö ja õpingud']],
  ['b1b2', 'B2', 'est-b1-b2-roadmap-v1', ['Igapäevaelu ja B1 lähtepunkt', 'Linn, teenused ja asjaajamine', 'Minevik ja kogemused']],
  ['est-c1', 'C1', 'est-c1-curriculum-240-v1', ['Eneseväljendus ja identiteet', 'Ühiskond ja meedia', 'Teadus ja tulevik']],
];
const curriculum = COURSES.flatMap(([prefix, level, curriculumId, modules]) => modules.flatMap((module, m) => [1, 2, 3].map((k) => {
  const n = m * 3 + k;
  const id = `${prefix}-${String(n).padStart(3, '0')}`;
  return { id, type: 'lesson', level, curriculumId, subject: 'Eesti keel', roadmapManaged: true, roadmapLessonId: id, roadmapModuleId: `${prefix}-module-0${m + 1}`,
    roadmapModuleNumber: m + 1, roadmapModuleTitle: module, topic: `0${m + 1}. ${module}`, roadmapLessonNumber: n, order: n, title: `${module} · tund ${n}` };
})));
const CASES = {
  held: { student: { level: 'B1', targetLevel: 'B2' }, held: ['b1b2-004', 'b1b2-005', 'b1b2-006'], sheets: [['b1b2-001', 'discover', 'new'], ['b1b2-002', 'transfer', 'done']] },
  b2: { student: { level: 'B2', targetLevel: 'B1' }, held: [], sheets: [] },
  b1b1: { student: { level: 'B1', targetLevel: 'B1' }, held: [], sheets: [] },
  fresh: { student: { level: 'B1', targetLevel: 'B2' }, held: [], sheets: [] },
  given: { student: { level: 'B1', targetLevel: 'B2' }, held: ['b1b2-004', 'b1b2-005', 'b1b2-006'], sheets: [['b1b2-004', 'discover', 'done'], ['b1b2-007', 'discover', 'new']] },
  'self-new': { student: { level: 'B1', targetLevel: 'B2', isSelfStudent: true }, held: [], sheets: [] },
  'self-low': { student: { level: 'B1', targetLevel: 'B2', isSelfStudent: true }, held: [], sheets: [['b1b2-001', 'discover', 'done', 90], ['b1b2-001', 'practice', 'done', 82], ['b1b2-001', 'transfer', 'done'],
    ['b1b2-002', 'discover', 'done', 80], ['b1b2-002', 'practice', 'done', 48], ['b1b2-002', 'transfer', 'done']] },
  'self-given': { student: { level: 'B1', targetLevel: 'B2', isSelfStudent: true }, held: [], sheets: [['b1b2-001', 'discover', 'done', 95], ['b1b2-001', 'practice', 'done', 88], ['b1b2-001', 'transfer', 'done'], ['b1b2-005', 'discover', 'new']] },
};
const scenario = CASES[new URLSearchParams(globalThis.location.search).get('case')] || CASES.held;
const user = { uid: 'demo-student', displayName: 'Mari Tamm', roles: ['student'] };
const repository = {
  students: async () => [{ id: 'demo-card', name: 'Mari Tamm', subject: 'Eesti keel', ...scenario.student }],
  curriculum: async () => curriculum,
  assignments: async () => scenario.sheets.map(([lessonId, phase, status, pct], i) => ({ id: `a${i}`, studentId: 'demo-card', lessonId, phase, status, score: pct === undefined ? null : { pct }, lessonTitle: lessonId, answers: {} })),
  lessons: async () => scenario.held.map((topicLessonId, i) => ({ id: `l${i}`, studentId: 'demo-card', topicLessonId, status: 'Toimunud', date: `2026-11-0${i + 1}` })),
  sheets: async () => [],
  start: async () => { throw new Error('Demo: ei salvesta.'); },
};

createRoot(globalThis.document.getElementById('root')).render(<MemoryRouter>
  <AuthContext.Provider value={{ user }}><StudentCoursePage repository={repository} /></AuthContext.Provider>
</MemoryRouter>);
