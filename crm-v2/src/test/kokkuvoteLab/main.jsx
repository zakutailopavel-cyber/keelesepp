/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import KokkuvoteTab from '../../features/students/KokkuvoteTab.jsx';
import '../../styles/index.css';
import '../../features/students/studentProfileTabs.css';
import { kokkuvoteFixture } from './fixture.js';

// A page outside the app (vite dev only, not in the production build): the „Kokkuvõte” tab of the student card on a
// FICTIONAL learner, fake reads, no sign-in and no Firebase. For screenshots:
//   /kokkuvote-lab.html              the tab with data
//   /kokkuvote-lab.html?view=empty   a learner with no data („andmeid pole”)
const params = new URLSearchParams(globalThis.location.search);
const fx = kokkuvoteFixture();
const empty = params.get('view') === 'empty';

createRoot(document.getElementById('root')).render(<main className="page-content" style={{ maxWidth: 1180 }}>
  <KokkuvoteTab student={fx.student} lessons={empty ? [] : fx.lessons} user={{ uid: 't', displayName: 'Õpetaja' }} isAdmin repository={empty ? fx.emptyRepository : fx.repository} now={fx.now} />
</main>);
