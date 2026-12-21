/* global URLSearchParams */
// „Kirjandi areng” lab (screenshots, docs/KIRJANDI_ARENG.md): essay-lab.html?view=staff|parent|form — made-up data only.
import { createRoot } from 'react-dom/client';
import '../../styles/index.css';
import EssayEntryForm from '../../features/essay-growth/EssayEntryForm.jsx';
import EssayGrowthBlock from '../../features/essay-growth/EssayGrowthBlock.jsx';
import ParentEssayCard from '../../features/essay-growth/ParentEssayCard.jsx';
import { DEMO_LESSONS, DEMO_OBSERVATIONS, DEMO_RESULTS, DEMO_STUDENT } from '../../features/essay-growth/essayDemo.js';

const view = new URLSearchParams(globalThis.location.search).get('view') || 'staff';
const service = {
  listForStudent: async () => DEMO_RESULTS,
  listReleased: async () => DEMO_RESULTS.map((r) => ({ ...r, released: true })),
  add: async () => 'x', update: async () => {}, release: async () => {}, hide: async () => {},
};
const observationsApi = { subscribeForStudent: (_id, onData) => { onData(DEMO_OBSERVATIONS); return () => {}; } };
const page = view === 'parent'
  ? <ParentEssayCard records={[DEMO_STUDENT]} service={service} />
  : view === 'form'
    ? <EssayEntryForm student={DEMO_STUDENT} grade="9" lessons={DEMO_LESSONS} onSave={async () => {}} onClose={() => {}} />
    : <EssayGrowthBlock student={DEMO_STUDENT} lessons={DEMO_LESSONS} user={{ uid: 't1' }} isAdmin service={service} observationsApi={observationsApi} />;
createRoot(document.getElementById('root')).render(<main style={{ padding: 16, background: '#fafafa', minHeight: '100vh' }}>{page}</main>);
