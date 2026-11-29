/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import CourseGrowthCard from '../../features/level-measurement/CourseGrowthCard.jsx';
import LearnerGrowthCard from '../../features/level-measurement/LearnerGrowthCard.jsx';
import LevelMeasureCard from '../../features/level-measurement/LevelMeasureCard.jsx';
import MeasureDialog from '../../features/level-measurement/MeasureDialog.jsx';
import { normalizeMeasurement, normalizeSignal, signalOf } from '../../services/firebase/levelMeasurements.js';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build): „Tasememõõt” (docs/LEVEL_MEASUREMENT.md) on a
// FAKE card, fake services, no sign-in and no Firebase reads or writes. For screenshots:
//   /measure-lab.html                 „Õpilase pilt” → „Tasememõõt” (algus + keskel, lõpp empty, the curve)
//   /measure-lab.html?view=hinda      the „Hinda” window
//   /measure-lab.html?view=student    the learner's „Sinu areng”
//   /measure-lab.html?view=admin      the admin's „Kas kursus õpetab?”
const params = new URLSearchParams(globalThis.location.search);
const m = (id, studentId, level, point, date, scores) => normalizeMeasurement(id, { studentId, subject: 'Eesti keel', level, point, date, scores, by: 't', at: `${date}T10:00:00.000Z` });
const polina = [m('p1', 'demo', 'B1', 'algus', '2026-10-05', [3, 2, 2, 2]), m('p2', 'demo', 'B1', 'keskel', '2026-11-23', [4, 3, 3, 3])];
const sheet = { id: 'kt2', title: 'KT 2 · Kasuta', reviewedAt: '2026-10-28T10:00:00.000Z', answers: { 'r:0': 2, 'r:1': 2, 'r:2': 2, 'r:3': 1 }, worksheetDoc: { blocks: [{ id: 'r', type: 'examrubric', data: { criteria: [{ max: 3 }, { max: 3 }, { max: 3 }, { max: 3 }] } }] } };
const proov = { id: 'pr2', title: 'Proovieksam 2', reviewedAt: '2026-11-26T10:00:00.000Z', answers: { 'r:0': 3, 'r:1': 2, 'r:2': 3 }, worksheetDoc: { blocks: [{ id: 'r', type: 'examrubric', data: { criteria: [{ max: 4 }, { max: 4 }, { max: 4 }] } }] } };
const others = [
  ...[[2, 2, 2, 2, 3, 3, 3, 3], [2, 1, 2, 2, 3, 3, 3, 2], [3, 3, 2, 2, 4, 3, 3, 3]].flatMap((s, i) => [m(`b${i}a`, `b${i}`, 'B1', 'algus', '2026-10-01', s.slice(0, 4)), m(`b${i}k`, `b${i}`, 'B1', 'keskel', '2026-11-20', s.slice(4))]),
  ...[[3, 3, 2, 2, 3, 3, 2, 3], [2, 3, 2, 3, 3, 3, 2, 3]].flatMap((s, i) => [m(`c${i}a`, `c${i}`, 'B2', 'algus', '2026-10-01', s.slice(0, 4)), m(`c${i}k`, `c${i}`, 'B2', 'keskel', '2026-11-20', s.slice(4))]),
  ...[[1, 2, 2, 1], [2, 1, 1, 2]].map((s, i) => m(`a${i}a`, `a${i}`, 'A2', 'algus', '2026-11-02', s)),
];
const service = {
  listForStudent: async () => polina,
  listAll: async () => [...polina, ...others],
  listSignals: async () => [normalizeSignal('demo__eesti-keel', signalOf(polina, 'demo', 'Eesti keel'))],
  save: async () => { throw new Error('Demo: ei salvesta.'); },
};
const user = { uid: 't', displayName: 'Jelena' };
const view = params.get('view');

createRoot(document.getElementById('root')).render(<main className="page-content" style={{ maxWidth: 900, display: 'grid', gap: 16 }}>
  {view === 'hinda' ? <MeasureDialog open initial={{ point: 'lopp', level: 'B1', subject: 'Eesti keel', date: '2026-11-29', scores: [3, 4, 4, 3] }} subjects={['Eesti keel']} onClose={() => {}} onSave={async () => { throw new Error('Demo: ei salvesta.'); }} /> : null}
  {view === 'student' ? <LearnerGrowthCard studentIds={['demo']} service={service} /> : null}
  {view === 'admin' ? <CourseGrowthCard service={service} /> : null}
  {!view ? <LevelMeasureCard student={{ id: 'demo', name: 'Polina', targetLevel: 'B1' }} user={user} subjects={['Eesti keel']} service={service} loadSheets={async () => [sheet, proov]} /> : null}
</main>);
