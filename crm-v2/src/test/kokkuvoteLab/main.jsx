/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import KokkuvoteTab from '../../features/students/KokkuvoteTab.jsx';
import LearnerSnapshotCard from '../../features/learner/LearnerSnapshotCard.jsx';
import '../../styles/index.css';
import '../../features/students/studentProfileTabs.css';
import { kokkuvoteFixture } from './fixture.js';
import { speechBoundaryRecordings, speechGrowthRecordings } from './speechGrowthFixture.js';

// A page outside the app (vite dev only, not in the production build): the „Kokkuvõte” tab of the student card on a
// FICTIONAL learner, fake reads, no sign-in and no Firebase. For screenshots:
//   /kokkuvote-lab.html              the tab with data
//   /kokkuvote-lab.html?view=empty   a learner with no data („andmeid pole”)
//   /kokkuvote-lab.html?view=new     a new learner with little data (2 lessons, 1 sheet): „Õpilase aju” esialgne pilt
//   /kokkuvote-lab.html?view=growth  + „Kõne areng” (admin pilot) on 24 fictional lessons with a speech profile
//     &lessons=4                       only the first 4 lessons („Kõne tase” usaldus esialgne, no time estimate)
//     &score=2.668                     instead: 6 lessons all at that exact level score (step start boundary A2+ / B1−)
//     &target=none                     a card without level / target („Kõne tase” without „Kursuse siht”)
//   /kokkuvote-lab.html?view=real    the shapes of the production data (kontrollija 2026-12-09): two subjects (Eesti +
//                                    Inglise keel), an English sheet stored with the main subject, a „Suuline osa” side
//                                    lesson held last, a card whose level does not lead to the course held (B1 → B2 card)
//   &card=A1-B1                        the card's level and target (with view=growth&score=2.5: the N2 scale to B1)
//   &role=teacher                      the tab as a teacher sees it (no „Kõne areng”, „Rääkimine” from the sheets only)
//   /kokkuvote-lab.html?view=snapshot „Õpilase pilt” (LearnerSnapshotCard) of the same learner: Harjuta days (learnDays)
const params = new URLSearchParams(globalThis.location.search);
const fx = kokkuvoteFixture();
const empty = params.get('view') === 'empty';
const growth = params.get('view') === 'growth';
const fresh = params.get('view') === 'new';
const real = params.get('view') === 'real';
const count = Number(params.get('lessons')) || 24;
const base = fresh ? fx.newStudent : real ? fx.realStudent : fx.student;
// &card=A1-B1: the card's level and target (N2: the scale to a target beyond the course step)
const card = /^([ABC][12])-([ABC][12])$/.exec(params.get('card') || '');
const student = params.get('target') === 'none' ? { ...base, level: '', targetLevel: '' } : card ? { ...base, level: card[1], targetLevel: card[2] } : base;
const repository = real ? fx.realRepository : fresh ? fx.newRepository : empty ? fx.emptyRepository : growth ? { ...fx.repository, recordings: async () => (params.get('score') ? speechBoundaryRecordings(Number(params.get('score'))) : [...(await fx.repository.recordings()), ...speechGrowthRecordings({ count })]) } : fx.repository;

const snapshotRepository = { words: fx.repository.words, assignments: fx.repository.assignments, homework: async () => [], lessons: async () => fx.lessons, presence: async () => ({ ...(await fx.repository.presence()), lastSeenAt: fx.now - 3 * 3600000 }) };
if (params.get('view') === 'snapshot') {
  createRoot(document.getElementById('root')).render(<MemoryRouter><main className="page-content" style={{ maxWidth: 720 }}>
    <LearnerSnapshotCard studentId={fx.student.id} studentName={fx.student.name} repository={snapshotRepository} />
  </main></MemoryRouter>);
} else createRoot(document.getElementById('root')).render(<MemoryRouter><main className="page-content" style={{ maxWidth: 1180 }}>
  <KokkuvoteTab student={student} lessons={empty ? [] : fresh ? fx.newLessons : real ? fx.realLessons : fx.lessons} schedule={empty ? [] : fx.schedule} user={{ uid: 't', displayName: 'Õpetaja' }} isAdmin={params.get('role') !== 'teacher'} repository={repository} now={fx.now} />
</main></MemoryRouter>);
