/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import KokkuvoteTab from '../../features/students/KokkuvoteTab.jsx';
import '../../styles/index.css';
import '../../features/students/studentProfileTabs.css';
import { kokkuvoteFixture } from './fixture.js';
import { speechBoundaryRecordings, speechGrowthRecordings } from './speechGrowthFixture.js';

// A page outside the app (vite dev only, not in the production build): the „Kokkuvõte” tab of the student card on a
// FICTIONAL learner, fake reads, no sign-in and no Firebase. For screenshots:
//   /kokkuvote-lab.html              the tab with data
//   /kokkuvote-lab.html?view=empty   a learner with no data („andmeid pole”)
//   /kokkuvote-lab.html?view=growth  + „Kõne areng” (admin pilot) on 24 fictional lessons with a speech profile
//     &lessons=4                       only the first 4 lessons („Kõne tase” usaldus esialgne, no time estimate)
//     &score=2.668                     instead: 6 lessons all at that exact level score (step start boundary A2+ / B1−)
//     &target=none                     a card without level / target („Kõne tase” without „Kursuse siht”)
//   &role=teacher                      the tab as a teacher sees it (no „Kõne areng”, „Rääkimine” from the sheets only)
const params = new URLSearchParams(globalThis.location.search);
const fx = kokkuvoteFixture();
const empty = params.get('view') === 'empty';
const growth = params.get('view') === 'growth';
const count = Number(params.get('lessons')) || 24;
const student = params.get('target') === 'none' ? { ...fx.student, level: '', targetLevel: '' } : fx.student;
const repository = empty ? fx.emptyRepository : growth ? { ...fx.repository, recordings: async () => (params.get('score') ? speechBoundaryRecordings(Number(params.get('score'))) : speechGrowthRecordings({ count })) } : fx.repository;

createRoot(document.getElementById('root')).render(<MemoryRouter><main className="page-content" style={{ maxWidth: 1180 }}>
  <KokkuvoteTab student={student} lessons={empty ? [] : fx.lessons} user={{ uid: 't', displayName: 'Õpetaja' }} isAdmin={params.get('role') !== 'teacher'} repository={repository} now={fx.now} />
</main></MemoryRouter>);
