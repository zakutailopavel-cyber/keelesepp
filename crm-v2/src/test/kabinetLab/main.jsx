/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import StudentDashboardPage from '../../features/students/StudentDashboardPage.jsx';
import { localDate } from '../../utils/localDate.js';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build): the student's home „Täna”, mockup B „Rada”
// (owner 2026-12-13), with a FICTIONAL card and fake repositories — no sign-in, no Firebase reads, nothing saved.
//   /kabinet-lab.html?case=self      a self-learner: lessons 10–11 done, 12 open, 13 locked, the module's end; words wait
//   /kabinet-lab.html?case=teacher   a student with a teacher: a task with a deadline (+2 more), the next lesson „Avaneb tunnis”
//   /kabinet-lab.html?case=done      the day's practice done: „Tehtud ✓ · homme jälle”, the pet thanks; lesson 12 begun
//   &theme=dark                      the dark theme
const params = new URLSearchParams(globalThis.location.search);
if (params.get('theme')) document.documentElement.dataset.theme = params.get('theme');
const kind = ['self', 'teacher', 'done'].includes(params.get('case')) ? params.get('case') : 'self';
const today = localDate();
const shift = (days) => localDate(new Date(Date.parse(`${today}T12:00:00`) + days * 86400000));
const ago = (days) => new Date(Date.now() - days * 86400000).toISOString();

const MODULES = [
  ['Igapäevaelu', ['Tutvumine', 'Minu päev', 'Pere ja sõbrad', 'Vaba aeg']],
  ['Töö ja õppimine', ['Minu töö', 'Koosolek', 'Kiri kolleegile', 'Õpin eesti keelt']],
  ['Linn ja teenused', ['Arsti juures', 'Pood ja raha', 'Teenused', 'Kodu ja ümbrus', 'Linn ja tee']],
  ['Reisimine', ['Bussiga ja rongiga', 'Hotellis', 'Ilm ja loodus', 'Reisilugu']],
];
let n = 0;
const curriculum = MODULES.flatMap(([module, titles], m) => titles.map((title) => {
  n += 1;
  const id = `b1b2-${String(n).padStart(3, '0')}`;
  return { id, type: 'lesson', level: 'B2', curriculumId: 'est-b1-b2-roadmap-v1', subject: 'Eesti keel', roadmapManaged: true, roadmapLessonId: id, roadmapModuleId: `b1b2-module-0${m + 1}`,
    roadmapModuleNumber: m + 1, roadmapModuleTitle: module, topic: `0${m + 1}. ${module}`, roadmapLessonNumber: n, order: n, title };
}));
const lessonId = (number) => `b1b2-${String(number).padStart(3, '0')}`;
const sheet = (number, phase, status, pct) => ({ id: `s-${number}-${phase}`, studentId: 'demo-card', lessonId: lessonId(number), phase, status, source: 'self_study', score: pct === undefined ? null : { pct },
  completedAt: status === 'done' ? ago(3) : '', assignedAt: ago(6), lessonTitle: curriculum[number - 1].title, title: curriculum[number - 1].title, answers: status === 'started' ? { a: 'x' } : {} });
const doneLesson = (number, a, b) => [sheet(number, 'discover', 'done', a), sheet(number, 'practice', 'done', b), sheet(number, 'transfer', 'done')];
const heldLessons = (numbers) => numbers.map((number, index) => ({ id: `l${number}`, studentId: 'demo-card', topicLessonId: lessonId(number), topic: curriculum[number - 1].title, status: 'Toimunud', date: shift(-3 * (numbers.length - index)), time: '16:00' }));
const dueWords = (count) => Array.from({ length: count }, (_, index) => ({ id: `w${index}`, word: `sõna${index + 1}`, translation: `слово ${index + 1}`, box: 1, reviews: 2, dueAt: ago(1), reviewedAt: ago(4) }));

const CASES = {
  self: {
    student: { isSelfStudent: true }, learnDays: [-1, -2, -3, -4, -5], words: dueWords(20), held: [],
    sheets: [...Array.from({ length: 9 }, (_, index) => doneLesson(index + 1, 90, 84)).flat(), ...doneLesson(10, 92, 84), ...doneLesson(11, 80, 72)],
    homework: [], schedule: [], practiceDone: false,
  },
  teacher: {
    student: { teacher: 'Kadri Kask' }, learnDays: [-1, -2, -4], words: dueWords(12), held: heldLessons([8, 9, 10, 11]),
    sheets: [...doneLesson(10, 92, 84), ...doneLesson(11, 80, 72)].map((item) => ({ ...item, source: 'learning_library' })),
    homework: [
      { id: 'hw-1', studentId: 'demo-card', studentName: 'Mari Tamm', task: 'Kirjuta 6 lauset oma kodutänavast', status: 'Ootel', due: shift(2), date: shift(-1) },
      { id: 'hw-2', studentId: 'demo-card', studentName: 'Mari Tamm', task: 'Loe tekst „Minu linnaosa” ja vasta küsimustele', status: 'Ootel', due: shift(4), date: shift(-1) },
      { id: 'hw-3', studentId: 'demo-card', studentName: 'Mari Tamm', task: 'Kuula dialoogi „Postkontoris”', status: 'Ootel', due: '', date: shift(-1) },
    ],
    schedule: [{ id: 'sch', studentId: 'demo-card', studentName: 'Mari Tamm', teacher: 'Kadri Kask', date: shift(2), time: '16:00', duration: 60, status: 'Planeeritud' }], practiceDone: false,
  },
  done: {
    student: { isSelfStudent: true }, learnDays: [0, -1, -2, -3, -4, -5], words: [], held: [],
    sheets: [...Array.from({ length: 9 }, (_, index) => doneLesson(index + 1, 90, 84)).flat(), ...doneLesson(10, 92, 84), ...doneLesson(11, 80, 72), sheet(12, 'discover', 'done', 88), sheet(12, 'practice', 'done', 74)],
    homework: [], schedule: [], practiceDone: true,
  },
};
const scenario = CASES[kind];
const uid = `demo-${kind}`;
const learnDays = scenario.learnDays.map(shift);
try {
  globalThis.localStorage.removeItem('ks-course-catalog-v1');
  if (scenario.practiceDone) globalThis.localStorage.setItem(`ks-tana-${uid}`, JSON.stringify({ today: { date: today, done: ['words', 'sentences'], xp: 20 }, learnDays, xp: 320 }));
  else globalThis.localStorage.removeItem(`ks-tana-${uid}`);
} catch { /* private mode */ }
const user = { uid, displayName: 'Mari Tamm', roles: ['student'], profile: { practice: { learnDays, xp: 320, ...(scenario.practiceDone ? { today: { date: today, done: ['words', 'sentences'], xp: 20 } } : {}) } } };
const card = { id: 'demo-card', name: 'Mari Tamm', subject: 'Eesti keel', level: 'B1', targetLevel: 'B2', recordingConsent: true, ...scenario.student };
const demoOnly = async () => { throw new Error('Demo: ei salvesta.'); };

createRoot(document.getElementById('root')).render(<MemoryRouter initialEntries={['/student']}>
  <AuthContext.Provider value={{ user }}>
    <main style={{ minHeight: '100vh', background: 'var(--app-bg)' }}>
      <StudentDashboardPage
        studentRepository={{ listSelf: async () => [card], getById: async () => card }}
        homeworkRepository={{ listByStudentIds: async () => scenario.homework, listSubmissionsByStudentIds: async () => [], listWorksheetAssignmentsByStudentIds: async () => scenario.sheets }}
        scheduleRepository={{ listByStudent: async () => scenario.schedule }}
        invoiceRepository={{ listByStudent: async () => [] }}
        lessonRepository={{ listByStudent: async () => scenario.held }}
        petRepository={{ get: async () => ({ kind: 'draakon', name: 'Draakon', owned: [], wearing: {}, playedAt: ago(1) }), lessonStats: async () => [], publish: async () => null, updateOutfit: demoOnly }}
        monologueRepository={null} practiceService={{ saveToday: async () => null }} changeRequests={{ listForStudents: async () => [] }} announcementService={null} consentService={{}}
        wordsService={{ subscribeForStudent: (id, onData) => { onData(scenario.words); return () => {}; }, rate: async () => null }}
        paymentsApi={{ config: async () => ({ enabled: false }) }} curriculumRepository={{ listCurriculum: async () => curriculum }} />
    </main>
  </AuthContext.Provider>
</MemoryRouter>);
