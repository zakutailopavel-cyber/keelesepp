import { createRoot } from 'react-dom/client';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import '../../styles/index.css';
import '../../features/dashboard/calm.css';
import TeacherReviewHomeCard from '../../features/teacher-review/TeacherReviewHomeCard.jsx';
import TeacherReviewPage from '../../features/teacher-review/TeacherReviewPage.jsx';
import TeacherReviewsListPage from '../../features/teacher-review/TeacherReviewsListPage.jsx';
import { fictionalIndex, fictionalReview } from '../../features/teacher-review/reviewFixture.js';

// A page outside the app (vite dev only, not in the production build): „Tunni tagasiside õpetajale” on FICTIONAL data,
// no sign-in and no Firebase. For screenshots: /opetaja-tagasiside-lab.html (?owner = the owner's list)
const owner = /[?&]owner\b/.test(globalThis.location?.search || '');
const user = owner ? { uid: 'owner', email: 'zakutailo.pavel@gmail.com', displayName: 'Omanik', roles: ['admin'] } : { uid: 't-lab', email: 'teacher@example.com', displayName: 'Õpetaja Lab', roles: ['teacher'] };
const answers = { 'lab-rec_1': { status: 'read', at: '2026-12-20T06:10:00Z' }, 'lab-rec_2': { status: 'disagree', text: 'Grupp oli väsinud, rääkisime rohkem vene keeles meelega.', at: '2026-12-20T07:00:00Z' } };
const service = {
  myIndex: async () => fictionalIndex.filter((x) => x.teacherUid === 't-lab'),
  ownerIndex: async () => fictionalIndex,
  review: async () => fictionalReview,
  response: async (id) => answers[id] || null,
  saveResponse: async ({ status, text }) => ({ status, text, at: new Date().toISOString() }),
  recordingParts: async () => [],
  audioUrl: async () => { throw new Error('lab: no audio'); },
};
const now = () => new Date('2026-12-20T07:00:00Z');

createRoot(document.getElementById('root')).render(
  <AuthContext.Provider value={{ user }}>
    <MemoryRouter initialEntries={['/tagasiside/lab-rec_0']}>
      <div style={{ display: 'grid', gridTemplateColumns: owner ? '1fr' : '360px 1fr', gap: 20, padding: 20, alignItems: 'start' }}>
        {owner ? <TeacherReviewsListPage service={service} now={now} /> : <>
          <div data-lab="home"><TeacherReviewHomeCard uid="t-lab" service={service} now={now} /></div>
          <div data-lab="review"><Routes><Route path="/tagasiside/:recordingId" element={<TeacherReviewPage service={service} />} /></Routes></div>
        </>}
      </div>
    </MemoryRouter>
  </AuthContext.Provider>,
);
