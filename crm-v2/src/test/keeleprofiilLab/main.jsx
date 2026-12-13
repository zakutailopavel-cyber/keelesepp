/* global URLSearchParams, fetch */
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import KeeleprofiilTab from '../../features/learner/KeeleprofiilTab.jsx';
import '../../styles/index.css';
import '../../features/students/studentProfileTabs.css';
import { fixtureFew } from '../../features/learner/keeleprofiilFixture.js';
import { skillDetailFixture } from '../../features/learner/skillDetailFixture.js';

// A page outside the app (vite dev only, not in the production build): the „Keeleprofiil” tab of the student card on a
// FICTIONAL learner, fake reads, no sign-in and no Firebase. For screenshots:
//   /keeleprofiil-lab.html             „räägib B2, kirjutab B1” (the mockup's second learner) as raw data, with lessons,
//                                      errors and texts for „Osaoskuse koond” (click a skill; skillDetailFixture.js)
//   /keeleprofiil-lab.html?view=few    a new learner: one sheet, two short lessons → „andmeid vähe”
//   /keeleprofiil-lab.html?view=empty  no data at all
//   /keeleprofiil-lab.html?data=/x.json  a local export { student, assignments, recordings, words, practice, now } (never
//                                      committed: real learners' data stays outside the public repository)
const params = new URLSearchParams(globalThis.location.search);
const NOW = Date.parse('2026-12-10T12:00:00Z');
const fictional = { id: 'lab-1', name: 'Jaan Kask', subject: 'Eesti keel', level: 'B1', targetLevel: 'B2' };
const lessons = Array.from({ length: 22 }, (_, i) => ({ id: `l${i}`, status: 'Toimunud' }));

async function load() {
  if (params.get('data')) {
    const d = await (await fetch(params.get('data'))).json();
    return { student: d.student, lessons: d.lessons || [], now: d.now || NOW, data: d };
  }
  const view = params.get('view');
  const data = view === 'empty' ? { assignments: [], recordings: [], words: [], practice: null } : view === 'few' ? fixtureFew(NOW) : skillDetailFixture(NOW);
  return { student: view === 'few' || view === 'empty' ? { ...fictional, name: 'Mari Tamm', level: 'A2', targetLevel: 'B1' } : fictional, lessons: view === 'empty' ? [] : view === 'few' ? lessons.slice(0, 2) : lessons, now: NOW, data };
}

load().then(({ student, lessons: held, now, data }) => {
  const repository = { assignments: async () => data.assignments || [], recordings: async () => data.recordings || [], words: async () => data.words || [],
    presence: async () => ({ practice: data.practice || null }), curriculum: async () => data.curriculum || [],
    // „▶ Kuula” shows; the fictional files do not exist, so a click says the audio cannot be opened
    audio: { audioUrl: async () => { throw new Error('fictional'); } } };
  createRoot(document.getElementById('root')).render(<MemoryRouter><main className="page-content" style={{ maxWidth: 1200 }}>
    <KeeleprofiilTab student={student} lessons={held} user={{ uid: 't', displayName: 'Õpetaja' }} isAdmin detail repository={repository} now={now} />
  </main></MemoryRouter>);
});
