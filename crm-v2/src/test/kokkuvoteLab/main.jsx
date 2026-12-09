/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import KokkuvoteTab from '../../features/students/KokkuvoteTab.jsx';
import '../../styles/index.css';
import '../../features/students/studentProfileTabs.css';
import { kokkuvoteFixture } from './fixture.js';
import { speechGrowthRecordings } from './speechGrowthFixture.js';

// A page outside the app (vite dev only, not in the production build): the „Kokkuvõte” tab of the student card on a
// FICTIONAL learner, fake reads, no sign-in and no Firebase. For screenshots:
//   /kokkuvote-lab.html              the tab with data
//   /kokkuvote-lab.html?view=empty   a learner with no data („andmeid pole”)
//   /kokkuvote-lab.html?view=growth  + „Kõne areng” (admin pilot) on 24 fictional lessons with a speech profile
const params = new URLSearchParams(globalThis.location.search);
const fx = kokkuvoteFixture();
const empty = params.get('view') === 'empty';
const growth = params.get('view') === 'growth';
const repository = empty ? fx.emptyRepository : growth ? { ...fx.repository, recordings: async () => speechGrowthRecordings() } : fx.repository;

createRoot(document.getElementById('root')).render(<MemoryRouter><main className="page-content" style={{ maxWidth: 1180 }}>
  <KokkuvoteTab student={fx.student} lessons={empty ? [] : fx.lessons} user={{ uid: 't', displayName: 'Õpetaja' }} isAdmin repository={repository} now={fx.now} />
</main></MemoryRouter>);
