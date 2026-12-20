/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import ConfirmHost from '../../components/ui/ConfirmHost.jsx';
import CoursePage from '../../features/course-builder/CoursePage.jsx';
import NewCourseDialog from '../../features/course-builder/NewCourseDialog.jsx';
import { addModule, buildLessonDoc, moduleLessons, moveModule, updateModule } from '../../features/course-builder/courseModel.js';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build): „Uus kursus” (docs/COURSE_BUILDER.md) with a
// FICTIONAL course kept in memory — no sign-in, no Firebase.
//   /kursus-lab.html              the course page (mockup 2026-12-20: module 1 with 3 lessons + 2 assistant drafts)
//   /kursus-lab.html?view=dialog  the „Uus kursus” dialog
const user = { uid: 'demo-teacher', displayName: 'Demo õpetaja', roles: ['teacher'] };
const done = { status: 'published', version: 1, publishedVersion: 1 };
const course = { id: 'kursus-demo-abc123', type: 'course', title: 'Eesti keel A2 → B1 · õhtugrupp', subject: 'et', levelFrom: 'A2', levelTo: 'B1', audience: 'adults', lessonMinutes: 60, plannedLessons: 40, lessonShape: 'three',
  modules: [{ id: 'm-1', title: 'Mina ja minu päev', goal: 'räägin oma päevast ja harjumustest · grammatika: olevik, kellaaeg, kus/kuhu', order: 1 }, { id: 'm-2', title: 'Kodu ja linn', goal: '', order: 2 }, { id: 'm-3', title: 'Pood ja raha', goal: '', order: 3 }], continueRequests: [] };
let lessons = [
  ['Tere, ma olen …', 'Tutvustamine · olema, -n/-d/-b', { discover: done, practice: done, transfer: done }],
  ['Minu hommik', 'Kellaaeg · tegusõnad olevikus', { discover: done, practice: done, transfer: done }],
  ['Kus sa käid?', 'Kohakäänded kus/kuhu', { discover: done }],
  ['Minu nädal', 'Nädalapäevad · -l (esmaspäeval) — tehtud sinu tundide 1–3 järgi', null, true],
  ['Kontroll: minu päev', 'Mooduli kontroll samas vormis nagu sinu lehed', null, true],
].map(([title, line, phases, draft], i) => ({ id: `${course.id}-t${i}`, ...buildLessonDoc(course, course.modules[0], { title, topicLine: line }, { order: i + 1, user, draft }), ...(phases ? { worksheetPhases: phases } : {}) }));
const repository = {
  load: async () => ({ course: { ...course }, lessons: [...lessons] }),
  addModule: async (c, form) => { course.modules = addModule(course.modules, form); return course.modules; },
  updateModule: async (c, l, id, changes) => { course.modules = updateModule(course.modules, id, changes); return course.modules; },
  moveModule: async (c, l, id, step) => { course.modules = moveModule(course.modules, id, step); return course.modules; },
  addLesson: async (c, module, l, form) => { const order = moduleLessons(lessons, module.id).length + 1; lessons = [...lessons, { id: `${course.id}-n${lessons.length}`, ...buildLessonDoc(course, module, form, { order, user }) }]; },
  updateLesson: async (id, form) => { lessons = lessons.map((lesson) => (lesson.id === id ? { ...lesson, title: form.title, languageFocus: form.topicLine } : lesson)); },
  deleteLesson: async (lesson) => { lessons = lessons.filter((entry) => entry.id !== lesson.id); },
  confirmDraft: async (id) => { lessons = lessons.map((lesson) => (lesson.id === id ? { ...lesson, courseDraft: false } : lesson)); },
  requestContinue: async (c, moduleId) => { course.continueRequests = [...course.continueRequests, { moduleId, at: new Date().toISOString(), byUid: user.uid, byName: user.displayName, status: 'pending', count: 2 }]; },
  create: async () => { throw new Error('Demo: ei salvesta.'); },
};
const view = new URLSearchParams(globalThis.location.search).get('view');

createRoot(globalThis.document.getElementById('root')).render(<MemoryRouter initialEntries={[`/library/courses/${course.id}`]}>
  <AuthContext.Provider value={{ user }}><ConfirmHost />
    {view === 'dialog'
      ? <NewCourseDialog repository={repository} user={user} onClose={() => {}} onCreated={() => {}} />
      : <Routes><Route path="/library/courses/:courseId" element={<CoursePage repository={repository} />} /><Route path="*" element={<p>Konstruktor (lab)</p>} /></Routes>}
  </AuthContext.Provider>
</MemoryRouter>);
