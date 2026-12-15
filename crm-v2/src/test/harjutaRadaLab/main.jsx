/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import StudentPracticePage from '../../features/students/StudentPracticePage.jsx';
import { localDate } from '../../utils/localDate.js';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build): the „Harjuta” tab in the style „Rada” (owner's
// mockup 2026-12-14) with a FICTIONAL card and fake repositories — no sign-in, no Firebase reads, nothing saved.
//   /harjuta-rada-lab.html?case=0     nothing done yet: 0/3, the first step is the big one
//   /harjuta-rada-lab.html?case=1     the words are done: 1/3, „Jätka”
//   /harjuta-rada-lab.html?case=done  all three done: „Tehtud · homme jälle”, the pet is fed
//   /harjuta-rada-lab.html?case=nopet no pet (opted out): no blue block; two steps (a student with a teacher)
//   &theme=dark                       the dark theme
const params = new URLSearchParams(globalThis.location.search);
if (params.get('theme')) document.documentElement.dataset.theme = params.get('theme');
const kind = ['0', '1', 'done', 'nopet'].includes(params.get('case')) ? params.get('case') : '0';
const today = localDate();
const shift = (days) => localDate(new Date(Date.parse(`${today}T12:00:00`) + days * 86400000));
const ago = (days) => new Date(Date.now() - days * 86400000).toISOString();
const dueWords = (count) => Array.from({ length: count }, (_, index) => ({ id: `w${index}`, word: `sõna${index + 1}`, translation: `слово ${index + 1}`, box: 1, reviews: 2, dueAt: ago(1), reviewedAt: ago(4) }));

const done = { 0: [], 1: ['words'], done: ['words', 'sentences', 'course'], nopet: [] }[kind];
const xpToday = { 0: 0, 1: 9, done: 24, nopet: 0 }[kind];
const learnDays = [...(done.length ? [0] : []), -1, -2, -3, -4, -6].map(shift);
const uid = `demo-rada-${kind}`;
const practice = { learnDays, xp: 320 + xpToday, ...(done.length ? { today: { date: today, day: 1, done, xp: xpToday } } : {}) };
try { globalThis.localStorage.removeItem(`ks-tana-${uid}`); globalThis.sessionStorage.clear(); } catch { /* private mode */ }
const user = { uid, displayName: 'Mari Tamm', roles: ['student'], profile: { practice } };
const card = { id: 'demo-card', name: 'Mari Tamm', subject: 'Eesti keel', level: 'A2', targetLevel: 'B1', isSelfStudent: kind !== 'nopet' };
const pet = kind === 'nopet' ? { optedOut: true } : { kind: 'draakon', name: 'Draakon', owned: [], wearing: {}, playedAt: ago(1) };
const homework = [{ id: 'hw-1', studentId: 'demo-card', studentName: 'Mari Tamm', task: 'Kirjuta 6 lauset oma kodutänavast', status: 'Ootel', due: shift(3), date: shift(-1) }];

createRoot(document.getElementById('root')).render(<MemoryRouter initialEntries={['/student/harjuta']}>
  <AuthContext.Provider value={{ user }}>
    <main style={{ minHeight: '100vh', background: 'var(--app-bg)' }}>
      <StudentPracticePage
        studentRepository={{ listSelf: async () => [card], getById: async () => card }}
        homeworkRepository={{ listByStudentIds: async () => homework, listSubmissionsByStudentIds: async () => [], listWorksheetAssignmentsByStudentIds: async () => [] }}
        scheduleRepository={{ listByStudent: async () => [] }} lessonRepository={{ listByStudent: async () => [] }}
        petRepository={{ get: async () => pet, lessonStats: async () => [], publish: async () => null }}
        monologueRepository={null} practiceService={{ saveToday: async () => null }}
        wordsService={{ subscribeForStudent: (id, onData) => { onData(kind === 'done' ? [] : dueWords(kind === '1' ? 0 : 12)); return () => {}; }, rate: async () => null }} />
    </main>
  </AuthContext.Provider>
</MemoryRouter>);
