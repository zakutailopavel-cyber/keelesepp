import { createRoot } from 'react-dom/client';
import PriceTransitionPanel from '../../features/finance/PriceTransitionPanel.jsx';
import { DEFAULT_PRICE_LIST } from '../../features/finance/priceList.js';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build): „Üleminek 1.01.2027” (Hinnakiri 2027) on FAKE
// cards and plans, a fake service that writes nothing, no sign-in and no Firebase reads or writes. For screenshots:
//   /hinnad-lab.html      the transition list; „Rakenda alates …” opens the confirm step
const card = (id, name, extra = {}) => ({ id, name, subject: 'Eesti keel', active: true, parentEmail: `${id}@example.com`, ...extra });
const plan = (id, hourly, extra = {}) => ({ id, studentId: id, studentName: id, lessonPriceCents: hourly, lessonMinutes: 60, weeklyLessons: 2, priceTerms: 'general', hourlyRateCents: hourly, discountReason: '', validFrom: '2026-09-01', priceHistory: [], updatedAt: '2026-12-01T10:00:00.000Z', ...extra });
const soodus = (id, hourly, extra = {}) => plan(id, hourly, { priceTerms: 'discount', discountReason: 'Varasem kokkulepe', ...extra });

const students = [
  card('a', 'Õpilane A', { level: 'B1' }),
  card('b', 'Õpilane B', { linkedParentId: 'vanem-1', enrollments: [{ subject: 'Eesti keel', level: 'A2', active: true }, { subject: 'Matemaatika', level: '9. klass', active: true }] }),
  card('c', 'Õpilane C', { level: 'C1' }),
  card('d', 'Õpilane D'),
  card('e', 'Õpilane E', { level: 'B2' }),
  { id: 'f', name: 'Õpilane F', subject: 'Eesti keel', level: 'B2', active: true },
  card('g', 'Õpilane G', { linkedParentId: 'vanem-2', enrollments: [{ subject: 'Eesti keel', level: 'B1', active: true }, { subject: 'Inglise keel', level: 'A2', active: true }] }),
  card('h', 'Õpilane H', { linkedParentId: 'vanem-2', level: 'A2' }),
  card('i', 'Õpilane I', { level: 'A1' }),
];
const plans = [
  plan('a', 2500),
  soodus('b', 2000, { subjectPrices: { Matemaatika: { lessonPriceCents: 2000, lessonMinutes: 60 } } }),
  soodus('c', 1500),
  plan('d', 2500),
  soodus('e', 1800, { discountReason: 'Kooli kulul' }),
  plan('f', 2500),
  plan('g', 2500, { subjectPrices: { 'Inglise keel': { lessonPriceCents: 2500, lessonMinutes: 60 } } }),
  soodus('h', 2000),
  soodus('i', 1700, { discountReason: '' }),
];
const user = { uid: 'demo-admin', displayName: 'Demo', roles: ['admin'] };
// writes nothing: answers the way the real service does for rows it applied
const service = { apply: async ({ rows }) => rows.map((row, index) => ({ studentId: row.studentId, studentName: row.studentName, status: index === 1 ? 'changed' : 'applied', message: index === 1 ? 'muudetud vahepeal — vaata üle ja proovi uuesti' : 'rakendatud' })) };

createRoot(document.getElementById('root')).render(
  <main className="page-content" style={{ maxWidth: 860 }}>
    <PriceTransitionPanel students={students} plans={plans} priceList={DEFAULT_PRICE_LIST} user={user} service={service} download={() => {}} />
  </main>,
);
