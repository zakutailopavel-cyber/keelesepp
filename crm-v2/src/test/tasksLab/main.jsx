/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import HomeworkPage from '../../features/homework/HomeworkPage.jsx';
import PetPage from '../../features/pet/PetPage.jsx';
import StudentDashboardPage from '../../features/students/StudentDashboardPage.jsx';
import StudentPracticePage from '../../features/students/StudentPracticePage.jsx';
import StudentWorksPanel from '../../features/students/StudentWorksPanel.jsx';
import { localDate } from '../../utils/localDate.js';
import { COURSE_LOADERS } from '../../features/worksheet-generator/admin/course/courseLoaders.js';
import { demoTasks, shift } from './demoTasks.js';
import { grammarLab } from './grammarLab.js';
import '../../styles/index.css';
import '../../features/students/studentProfileTabs.css';

// A page outside the app (vite dev only, not in the production build): the student's „Ülesanded” and „Harjuta” with FAKE
// demo tasks (demoTasks.js), no sign-in and no Firebase. For screenshots and a quick look:
//   /tasks-lab.html                         „Ülesanded” as the student sees it
//   /tasks-lab.html?view=harjuta            „Harjuta” (its „Täna” steps)
//   /tasks-lab.html?view=harjuta&kaardid=hw-words-new   a word task opened from „Ülesanded” („Ava kaardid”)
//   /tasks-lab.html?fold=vanad | tehtud     „Ülesanded” with that fold open
//   /tasks-lab.html?scenario=repeats        one sheet given three times (audit 05: „+2 varasemat”)
//   /tasks-lab.html?view=harjuta&kursus=1   „Harjuta” whose „Laused ja grammatika” step loads the real course of the
//                                           demo card (a course lesson with scene pictures + picture items of his words);
//                                           without it the step has only the picture items of his words
//   /tasks-lab.html?view=lemmik&pet=1&kind=kakk   the pet page „Lemmik” (kind: siil, rebane, kakk, draakon)
//   /tasks-lab.html?view=home               the student's home „Täna” (one next step, the pet's request, the week)
//   &pet=1                                  with a demo pet („Miku”); &days=4 — that many learning days before today
//   /tasks-lab.html?view=harjuta&alusta=1   „Harjuta” started from home's „Alusta”: the full-screen session, then the finale
//   /tasks-lab.html?view=teacher            the teacher's „Tööd” of the same card: the queue, „Vahele jäänud”, „Määra uuesti”
//   &theme=dark                             the dark theme
//   &tolge=uk|en|none                       the demo card's translation language (home → „Kõik muu” → „Seaded”)
//   /tasks-lab.html?view=harjuta&grammatika=1   „Harjuta” with 12 held lessons of the real B1 course and FAKE grammar
//                                           results (grammarLab.js): „Minu vead”, the topics in order; &teema=<id> opens
//                                           one topic (e.g. negation)
const params = new URLSearchParams(globalThis.location.search);
if (params.get('theme')) document.documentElement.dataset.theme = params.get('theme');
const today = localDate();
const data = demoTasks(today, { repeats: params.get('scenario') === 'repeats' });
// &v7=1 — the newest lesson is V7 lesson 3 (home: „Meenuta oma otsust 2. tunnist”)
if (params.get('v7')) data.sheets.push({ id: 'b1v7-003-discover', studentId: 'demo-test', studentName: 'Test Õpilane', lessonId: 'b1v7-003', lessonTitle: 'Vestlus üürileandjaga', title: 'Vestlus üürileandjaga · Vali', phase: 'discover', subject: 'Eesti keel', source: 'learning_library', status: 'new', completedAt: '', answers: {}, assignedAt: new Date().toISOString(), dueDate: shift(today, 4), worksheetDoc: { meta: { title: 'Vestlus üürileandjaga', canDo: 'Ma oskan üürileandjalt tingimusi täpsustada.' }, blocks: [] } });
if (params.get('tolge')) data.student = { ...data.student, translationLanguage: params.get('tolge') };
const learnDays = Array.from({ length: Number(params.get('days')) || 0 }, (_, index) => shift(today, -(index + 1)));
const lab = params.get('grammatika') ? await grammarLab(today) : null;
const student = { uid: 'demo-student', displayName: 'Test Õpilane', roles: ['student'], profile: { practice: { learnDays, xp: learnDays.length * 9, ...(lab ? { grammar: lab.grammar } : {}) } } };
const demoPet = params.get('pet') ? { kind: params.get('kind') || 'rebane', name: 'Miku', owned: [], wearing: {} } : null;
const petRepository = { get: async () => demoPet, lessonStats: async () => [], publish: async () => null, updateOutfit: demoOnlyPet };
async function demoOnlyPet() { throw new Error('Demo: ei salvesta.'); }
// the next lesson: in three days at 16:00
// &tund=nyyd — the lesson started 10 minutes ago (home: „Tund käib praegu”); &tund=varsti — in 40 minutes
const now = new Date(); const hhmm = (d) => `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
const lessonAt = params.get('tund') === 'nyyd' ? { date: today, time: hhmm(new Date(now.getTime() - 10 * 60000)) }
  : params.get('tund') === 'varsti' ? { date: today, time: hhmm(new Date(now.getTime() + 40 * 60000)) } : { date: shift(today, 3), time: '16:00' };
const scheduleRepository = { listByStudent: async () => [{ id: 'demo-lesson', studentId: 'demo-test', studentName: 'Test Õpilane', teacher: 'Õpetaja Tiina', ...lessonAt, duration: 60, status: 'Planeeritud' }] };
const demoOnly = async () => { throw new Error('Demo: ei salvesta.'); };
const homeworkRepository = {
  listByStudentIds: async () => data.homework,
  listSubmissionsByStudentIds: async () => data.submissions,
  listWorksheetAssignmentsByStudentIds: async () => data.sheets,
  setStatus: demoOnly, submitAnswer: demoOnly,
};
// &viga=1 — loading fails (the error state with „Proovi uuesti”)
const failing = params.get('viga') ? async () => { throw new Error('Andmete laadimine ebaõnnestus. Kontrolli internetiühendust.'); } : null;
const studentRepository = { listOwned: async () => [data.student], listSelf: failing || (async () => [data.student]), getById: async () => data.student };
const wordsService = { subscribeForStudent: (id, onData) => { onData(data.words); return () => {}; }, rate: async () => null };
const practiceService = { saveToday: async () => null, saveGrammar: async () => null };

const view = params.get('view') || 'tasks';
const entry = view === 'home' ? '/student' : view === 'lemmik' ? '/student/lemmik' : view === 'harjuta' ? `/student/harjuta${params.get('kaardid') ? `?kaardid=${params.get('kaardid')}` : params.get('alusta') ? '?alusta=1' : params.get('teema') ? `?teema=${params.get('teema')}` : ''}` : `/homework${params.get('ava') ? `?ava=${params.get('ava')}` : ''}${params.get('fold') ? `#${params.get('fold')}` : ''}`;
const teacherApi = { ...homeworkRepository, setWorksheetDueDate: async (id, due) => { const sheet = data.sheets.find((item) => item.id === id); if (sheet) sheet.dueDate = due; } };
const page = view === 'teacher'
  ? <div className="profile-grid"><StudentWorksPanel student={data.student} user={{ uid: 'demo-teacher', roles: ['teacher'] }} homeworkApi={teacherApi} privateWorksheetApi={{ listDraftsByStudent: async () => [] }} /></div>
  : view === 'home'
  ? <StudentDashboardPage studentRepository={studentRepository} homeworkRepository={homeworkRepository} scheduleRepository={scheduleRepository}
    invoiceRepository={{ listByStudent: async () => [] }} lessonRepository={{ listByStudent: async () => [] }} petRepository={petRepository} monologueRepository={null}
    practiceService={practiceService} changeRequests={{ listForStudents: async () => [] }} announcementService={null} consentService={{}} wordsService={wordsService} paymentsApi={{ config: async () => ({ enabled: false }) }} />
  : view === 'lemmik'
  ? <PetPage studentRepository={studentRepository} homeworkRepository={homeworkRepository} scheduleRepository={scheduleRepository} lessonRepository={{ listByStudent: async () => [] }} petRepository={petRepository} wordsService={wordsService} />
  : view === 'harjuta'
  ? <StudentPracticePage studentRepository={studentRepository} homeworkRepository={homeworkRepository} scheduleRepository={{ listByStudent: async () => [] }}
    lessonRepository={{ listByStudent: async () => lab?.lessons || [] }} petRepository={petRepository} monologueRepository={null}
    wordsService={wordsService} practiceService={practiceService} courseLoaders={params.get('kursus') || lab ? COURSE_LOADERS : {}} />
  : <HomeworkPage repository={homeworkRepository} studentRepository={studentRepository} interactiveRepository={{ list: async () => [] }} monologueRepository={null} />;

createRoot(document.getElementById('root')).render(
  <MemoryRouter initialEntries={[entry]}>
    <AuthContext.Provider value={{ user: student }}>
      <main className="tasks-lab" style={{ padding: '16px', minHeight: '100vh', background: 'var(--app-bg)' }}>{page}</main>
    </AuthContext.Provider>
  </MemoryRouter>,
);
