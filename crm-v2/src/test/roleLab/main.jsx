/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import { asStudentRole } from '../../app/studentRole.js';
import AppShell from '../../components/layout/AppShell.jsx';
import { liveLessonInvitationsService } from '../../services/firebase/liveLessonInvitations.js';
import { LATEST, markSeen } from '../../features/guide/whatsNew.js';
import { GUIDE_SEEN_KEY } from '../../features/guide/guideKeys.js';
import '../../styles/index.css';

// „Vaheta roll” outside the app (vite dev only, not in the production build): the side menu and the yellow bar with a
// FAKE teacher, no sign-in and no Firebase reads. For screenshots:
//   /role-lab.html?state=teacher   a teacher with his own student card: „Vaheta roll” in the menu
//   /role-lab.html?state=nocard    a teacher without a card: the item explains what the admin does
//   /role-lab.html?state=student   the same teacher in the student role: the student menu and the bar
// no Firebase here: the lesson invitation listens to nothing, the guide and „what's new” count as seen
liveLessonInvitationsService.subscribeIncoming = () => () => {};
markSeen('demo-teacher', LATEST.id);
try { globalThis.localStorage.setItem(GUIDE_SEEN_KEY, 'true'); } catch { /* storage blocked */ }
const state = new URLSearchParams(globalThis.location.search).get('state') || 'teacher';
const teacher = { uid: 'demo-teacher', displayName: 'Kati Kask', roles: ['teacher'] };
const studentRole = state === 'student';
const auth = {
  user: studentRole ? asStudentRole(teacher) : teacher, adminUser: teacher, studentRole, preview: null,
  signOut: () => {}, startStudentRole: () => {}, stopStudentRole: () => {},
};
const off = () => () => {};
const quiet = {
  approvals: {}, messages: {}, unmarked: {}, cashPending: { subscribePendingIncoming: off },
  ownCard: { hasOwnCard: async () => state !== 'nocard' },
};
const page = <main style={{ padding: 32 }}><h1 style={{ margin: 0 }}>{studentRole ? 'Täna' : 'Ülevaade'}</h1><p>Demo (role-lab): ainult menüü ja riba.</p></main>;

createRoot(document.getElementById('root')).render(
  <MemoryRouter initialEntries={[studentRole ? '/student' : '/']}>
    <AuthContext.Provider value={auth}>
      <Routes><Route path="*" element={<AppShell {...quiet} />}><Route path="*" element={page} /></Route></Routes>
    </AuthContext.Provider>
  </MemoryRouter>,
);
