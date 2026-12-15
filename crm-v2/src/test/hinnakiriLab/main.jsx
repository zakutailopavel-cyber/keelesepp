/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import PriceListSettings from '../../features/finance/PriceListSettings.jsx';
import BillingSettingsCard from '../../features/students/BillingSettingsCard.jsx';
import { normalizePriceList } from '../../features/finance/priceList.js';
import '../../styles/index.css';
import '../../features/students/studentFinancePanel.css';
import '../../features/finance/financeSettings.css';

// A page outside the app (vite dev only, not in the production build): „Hinnakiri 2027” on FAKE data — invented people,
// a fake API, no sign-in and no Firebase reads or writes. For screenshots (docs/review/hinnad-2027/):
//   /hinnakiri-lab.html                  Seaded → Hinnakiri
//   /hinnakiri-lab.html?view=kaart       õpilase kaart → Arveldus: „hinnakirjast” + mitme kursuse soodustus
//   /hinnakiri-lab.html?view=erihind     õpilase kaart → Arveldus: „Erihind põhjusega”
//   /hinnakiri-lab.html?view=tase        õpilase kaart: tase muutus, hind ei vasta enam hinnakirjale
const view = new URLSearchParams(globalThis.location.search).get('view') || 'hinnakiri';
const priceList = normalizePriceList(null);
const api = { priceList: async () => ({ priceList, saved: true, updatedAt: '2026-12-13T16:00:00.000Z', updatedByName: 'Administraator' }), savePriceList: async () => ({}) };
const mari = { id: 'mari', name: 'Mari Kask', parentName: 'Lapsevanem Kask', linkedParentId: 'p1', subject: 'Eesti keel', active: true,
  enrollments: [{ subject: 'Eesti keel', level: 'B1', teacher: 'Õpetaja A', active: true }, { subject: 'Matemaatika', level: '9. klass', teacher: 'Õpetaja B', active: true }] };
const jaan = { id: 'jaan', name: 'Jaan Kask', linkedParentId: 'p1', subject: 'Eesti keel', level: 'A2', active: true };
const planOf = (more = {}) => ({ lessonPriceCents: 3000, lessonMinutes: 60, weeklyLessons: 2, billingMode: 'advance', chargeNoShow: true, priceTerms: 'general', hourlyRateCents: 3000, validFrom: '2027-01-01',
  subjectPrices: { Matemaatika: { lessonPriceCents: 2500, lessonMinutes: 60 } },
  priceHistory: [{ lessonPriceCents: 2000, lessonMinutes: 60, validFrom: '2026-09-01', validTo: '2027-01-01', priceTerms: 'discount', discountReason: 'Kaks last peres', subjectPrices: { Matemaatika: { lessonPriceCents: 2000, lessonMinutes: 60 } } }], ...more });
const payer = { cards: [jaan], plans: [{ studentId: 'jaan', lessonPriceCents: 2500, lessonMinutes: 60, priceTerms: 'general', validFrom: '2027-01-01' }] };
const onSave = async () => {};

function Lab() {
  if (view === 'kaart') return <BillingSettingsCard student={mari} plan={planOf()} canEdit onSave={onSave} priceList={priceList} payer={payer} />;
  if (view === 'erihind') {
    return <BillingSettingsCard student={jaan} canEdit onSave={onSave} priceList={priceList} payer={{ cards: [mari], plans: [{ studentId: 'mari', ...planOf() }] }}
      plan={{ lessonPriceCents: 1200, lessonMinutes: 60, weeklyLessons: 1, billingMode: 'advance', chargeNoShow: true, priceTerms: 'discount', hourlyRateCents: 1200, discountReason: 'Kooli kulul pool tunnitasust', validFrom: '2027-01-01', priceHistory: [] }} />;
  }
  if (view === 'tase') {
    return <BillingSettingsCard student={{ ...jaan, linkedParentId: '', level: 'B1' }} canEdit onSave={onSave} priceList={priceList} payer={{ cards: [], plans: [] }}
      plan={{ lessonPriceCents: 2500, lessonMinutes: 60, weeklyLessons: 1, billingMode: 'advance', chargeNoShow: true, priceTerms: 'general', hourlyRateCents: 2500, validFrom: '2027-01-01', priceHistory: [] }} />;
  }
  return <div className="finance-settings-page"><section className="finance-settings-content"><PriceListSettings api={api} /></section></div>;
}

createRoot(document.getElementById('root')).render(<main style={{ maxWidth: 980, margin: '0 auto', padding: 16 }}><Lab /></main>);
