// „Proovijad” lab (screenshots, docs/PROOVIMOODUL.md): proovijad-lab.html — made-up data only (Õppija 1…6).
import { createRoot } from 'react-dom/client';
import '../../styles/index.css';
import { AuthContext } from '../../app/AuthContext.jsx';
import TrialLearnersPage from '../../features/trial/TrialLearnersPage.jsx';
import { TRIAL_TRACKS } from '../../features/trial/trialModel.js';

const NOW = Date.parse('2030-01-20T12:00:00Z');
const ago = (n) => new Date(NOW - n * 86400000).toISOString();
const done = (track, n) => Object.fromEntries(TRIAL_TRACKS[track].lessons.slice(0, n).map((id) => [id, { at: ago(1), pct: 80 }]));
const row = (i, track, n, talks, goal, days, extra = {}) => ({ id: `u${i}`, uid: `u${i}`, name: `Õppija ${i}`, track, done: done(track, n), talksUsed: talks, goal, lastActiveAt: ago(days), ...extra });
const learners = [
  row(1, 'a2', 5, 3, 'too', 0), row(2, 'b1', 3, 1, 'eksam', 1), row(3, 'a2', 1, 0, 'igapaev', 6),
  row(4, 'b1', 5, 3, 'kodakondsus', 0), row(5, 'a2', 2, 1, 'kool', 3), row(6, 'b1', 0, 0, '', 9, { adminState: 'kontakteeritud' }),
];
const service = {
  list: async () => learners, getFlag: async () => ({ open: false }), getTesters: async () => ['testija@example.com'],
  setTesters: async (e) => e, setOpen: async () => {}, setAdminState: async () => {},
};
createRoot(document.getElementById('root')).render(<AuthContext.Provider value={{ user: { uid: 'a', email: 'admin@example.com', roles: ['admin'] } }}>
  <main style={{ padding: 16, background: '#fafafa', minHeight: '100vh' }}><TrialLearnersPage service={service} now={NOW} /></main>
</AuthContext.Provider>);
