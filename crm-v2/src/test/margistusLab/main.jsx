import { createRoot } from 'react-dom/client';
import { AuthContext } from '../../app/AuthContext.jsx';
import '../../styles/index.css';
import SpeechLabelsPage from '../../features/speech-labels/SpeechLabelsPage.jsx';

// A page outside the app (vite dev only, not in the production build): „Kõnevigade märgistus” on FICTIONAL data, no
// sign-in and no Firebase. For screenshots: /margistus-lab.html (?admin = the admin's view with teacher names)
const admin = /[?&]admin\b/.test(globalThis.location?.search || '');
const user = admin ? { uid: 'a-lab', displayName: 'Admin Lab', roles: ['admin'] } : { uid: 't-lab', displayName: 'Õpetaja Lab', roles: ['teacher'] };
const seg = (id) => [{ path: `lessonRecordings/${id}/student-0.webm`, track: 'student', startMs: 0, durationMs: 300000 }];
const recordings = [
  { id: 'lab-a_1', invitationId: 'lab-a', teacherUid: 't-lab', teacherName: 'Õpetaja Lab', language: 'et', status: 'done', startedAt: '2026-12-20T15:00:00.000Z', segments: seg('lab-a_1'),
    analysis: { errors: [
      { startMs: 64000, said: 'Eile ma käisin pood ja ostsin leib.', corrected: 'Eile käisin ma poes ja ostsin leiba.', kind: 'vorm', source: 'gec', audioCheck: { verdict: 'kinnitatud' } },
      { startMs: 131000, said: 'Minu vend elab Tartus kaks aastat.', corrected: 'Minu vend on elanud Tartus kaks aastat.', kind: 'tegusõna', source: 'gec', unsure: true, audioCheck: { verdict: 'kontrolli' } },
    ] } },
  { id: 'lab-b_2', invitationId: 'lab-b', teacherUid: 't-lab', teacherName: 'Õpetaja Lab', language: 'et', status: 'done', startedAt: '2026-12-19T12:00:00.000Z', segments: seg('lab-b_2'),
    analysis: { errors: [{ startMs: 20000, said: 'Ma tahan minna kino.', corrected: 'Ma tahan minna kinno.', kind: 'vorm', source: 'gec' }] } },
];
const labels = [
  ...Array.from({ length: 31 }, (_, i) => ({ id: `x${i}`, label: 'correct', audioCheck: i < 22 ? 'kinnitatud' : i < 26 ? 'kontrolli' : '' })),
  ...Array.from({ length: 6 }, (_, i) => ({ id: `m${i}`, label: 'misheard', audioCheck: i < 1 ? 'kinnitatud' : i < 4 ? 'kontrolli' : '' })),
  ...Array.from({ length: 3 }, (_, i) => ({ id: `w${i}`, label: 'wrongFix', audioCheck: i < 1 ? 'kinnitatud' : '' })),
  { id: 'u0', label: 'unclear', audioCheck: '' }, { id: 'u1', label: 'unclear', audioCheck: 'kontrolli' },
];
const service = {
  recentRecordings: async () => recordings,
  list: async () => labels,
  liveLines: async () => [],
  audioUrl: async () => { throw new Error('lab: no audio'); },
  save: async () => ({}),
};

createRoot(document.getElementById('root')).render(
  <AuthContext.Provider value={{ user }}>
    <div style={{ padding: 20 }}><SpeechLabelsPage service={service} now={() => Date.parse('2026-12-21T10:00:00Z')} /></div>
  </AuthContext.Provider>,
);
