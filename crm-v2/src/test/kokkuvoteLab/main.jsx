/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import RoomGoals from '../../features/learner/RoomGoals.jsx';
import { MemoryRouter } from 'react-router-dom';
import KokkuvoteTab from '../../features/students/KokkuvoteTab.jsx';
import LearnerSnapshotCard from '../../features/learner/LearnerSnapshotCard.jsx';
import EssayGrowthBlock from '../../features/essay-growth/EssayGrowthBlock.jsx';
import { DEMO_LESSONS, DEMO_OBSERVATIONS, DEMO_RESULTS } from '../../features/essay-growth/essayDemo.js';
import '../../styles/index.css';
import '../../features/students/studentProfileTabs.css';
import { kokkuvoteFixture, writingSheets } from './fixture.js';
import { vocabWheelFixture } from './vocabWheelFixture.js';
import { speechBoundaryRecordings, speechGrowthRecordings } from './speechGrowthFixture.js';

// view=pilt: the growth lessons, the newest 5 with invented errors (word order, a case ending, a missing word) and audio
function pictureRecordings() {
  const recs = speechGrowthRecordings();
  const said = [
    { said: 'Õhtuti ma teen kodutööd', corrected: 'Õhtuti teen ma kodutööd', kind: 'sõnajärg' },
    { said: 'Ma elan Tallinn', corrected: 'Ma elan Tallinnas', kind: 'vorm' },
    { said: 'Eile ma käisin poes ja ostsin leib', corrected: 'Eile käisin ma poes ja ostsin leiba', kind: 'vorm' },
    { said: 'Ta väga tore', corrected: 'Ta on väga tore', kind: 'sõna puudu' },
  ];
  recs.filter((r) => r.id.startsWith('kr')).slice(-5).forEach((r, i) => {
    r.studentId = 'lab-student';
    r.analysis = { ...r.analysis, errors: said.slice(0, 2 + (i % 3)).map((e, k) => ({ ...e, startMs: 60000 * (k + 1) + i })) };
    r.segments = [{ path: `lab/${r.id}/student-0.webm`, track: 'student', startMs: 0 }];
  });
  return recs;
}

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
//   /kokkuvote-lab.html?view=pilt    „Õpilase pilt” on top with „Järgmises tunnis” errors + audio places (fictional)
//   &role=teacher                      the tab as a teacher sees it (no „Kõne areng”, „Rääkimine” from the sheets only)
//   (every view with data also shows „Sõnavararatas” on a fictional wheel, vocabWheelFixture.js)
//   &essay=1                           + „Kirjandi areng” (afterNext, made-up essays) under „Järgmine tund”
//   &sub=1                             + a substitute lesson in 3 days → „Üleandmiskaart” in „Järgmine tund”
//   /kokkuvote-lab.html?view=snapshot „Õpilase pilt” (LearnerSnapshotCard) of the same learner: Harjuta days (learnDays)
const params = new URLSearchParams(globalThis.location.search);
const fx = kokkuvoteFixture();
// „Eesmärgid” (pilot P2–P5): an in-memory observations service with one FICTIONAL goal due today and one note
const observationsLab = (() => {
  let list = [
    { id: 'g1', studentId: 'demo', skill: 'raakimine', said: 'Ma tahan ostma uue telefoni.', correct: 'Ma tahan osta uue telefoni.', ruleId: 'tahan-hakkan', ruleTitle: '',
      context: 'Vaba kõne ostlemisest', source: 'recording', help: 'hint', goal: true, status: 'open', checks: [{ at: '2026-12-01T10:00:00Z', result: 'hint', byName: 'Õpetaja' }], nextCheck: '2026-12-08', createdAt: '2026-12-01T10:00:00Z' },
    { id: 'g2', studentId: 'demo', skill: 'kirjutamine', said: 'Ma ei lõpetanud töö.', correct: 'Ma ei lõpetanud tööd.', ruleId: 'sihitis', goal: true, status: 'open', help: 'wrong', checks: [], nextCheck: '2026-12-10', createdAt: '2026-12-05T10:00:00Z' },
  ];
  const subs = new Set();
  const push = () => subs.forEach((f) => f(list));
  return {
    subscribeForStudent: (id, onData) => { subs.add(onData); onData(list); return () => subs.delete(onData); },
    add: async (r) => { list = [...list, { id: `n${list.length}`, ...r }]; push(); },
    update: async (id, patch) => { list = list.map((o) => (o.id === id ? { ...o, ...patch } : o)); push(); },
    remove: async (id) => { list = list.filter((o) => o.id !== id); push(); },
  };
})();
const empty = params.get('view') === 'empty';
const growth = params.get('view') === 'growth';
const fresh = params.get('view') === 'new';
const real = params.get('view') === 'real';
const pilt = params.get('view') === 'pilt';
const count = Number(params.get('lessons')) || 24;
const base = fresh ? fx.newStudent : real ? fx.realStudent : fx.student;
// &card=A1-B1: the card's level and target (N2: the scale to a target beyond the course step)
const card = /^([ABC][12])-([ABC][12])$/.exec(params.get('card') || '');
const student = params.get('target') === 'none' ? { ...base, level: '', targetLevel: '' } : card ? { ...base, level: card[1], targetLevel: card[2] } : base;
const repository = pilt ? { ...fx.repository, recordings: async () => [...(await fx.repository.recordings()), ...pictureRecordings()], assignments: async () => [...(await fx.repository.assignments()), ...writingSheets(fx.now)] } : real ? fx.realRepository : fresh ? fx.newRepository : empty ? fx.emptyRepository : growth ? { ...fx.repository, recordings: async () => (params.get('score') ? speechBoundaryRecordings(Number(params.get('score'))) : [...(await fx.repository.recordings()), ...speechGrowthRecordings({ count })]) } : fx.repository;

// „Üleandmiskaart”: in-memory cards; &sub=1 adds a fictional substitute lesson 3 days ahead
const handoverLab = { listForStudent: async () => [], save: async () => {}, update: async () => {} };
const subDate = new Date(fx.now + 3 * 86400000).toISOString().slice(0, 10);
const schedule = params.get('sub') === '1'
  ? [...fx.schedule, { id: 'sched-sub', recurring: false, date: subDate, time: '16:00', status: 'Planeeritud', subject: 'Eesti keel', studentId: student.id, teacher: 'Asendusõpetaja', substituteFor: { teacher: 'Õpetaja' } }]
  : fx.schedule;
const essayLab = { listForStudent: async () => DEMO_RESULTS, add: async () => 'x', update: async () => {}, release: async () => {}, hide: async () => {} };
const essay = params.get('essay') === '1'
  ? <EssayGrowthBlock student={{ ...student, level: '9. klass' }} lessons={DEMO_LESSONS} user={{ uid: 't' }} isAdmin service={essayLab}
    observationsApi={{ subscribeForStudent: (_id, onData) => { onData(DEMO_OBSERVATIONS); return () => {}; } }} />
  : null;

const snapshotRepository = { words: fx.repository.words, assignments: fx.repository.assignments, homework: async () => [], lessons: async () => fx.lessons, presence: async () => ({ ...(await fx.repository.presence()), lastSeenAt: fx.now - 3 * 3600000 }) };
if (params.get('view') === 'room') {
  // the goals tab of the lesson room's teacher panel (learner/RoomGoals.jsx), at the panel's width
  createRoot(document.getElementById('root')).render(<MemoryRouter><aside style={{ width: 340, padding: 12 }}>
    <RoomGoals studentId={fx.student.id} lesson="lab-lesson" service={observationsLab} end={params.get('end') === '1'} />
  </aside></MemoryRouter>);
} else if (params.get('view') === 'snapshot') {
  createRoot(document.getElementById('root')).render(<MemoryRouter><main className="page-content" style={{ maxWidth: 720 }}>
    <LearnerSnapshotCard studentId={fx.student.id} studentName={fx.student.name} repository={snapshotRepository} />
  </main></MemoryRouter>);
} else createRoot(document.getElementById('root')).render(<MemoryRouter><main className="page-content" style={{ maxWidth: 1180 }}>
  <KokkuvoteTab student={student} lessons={empty ? [] : fresh ? fx.newLessons : real ? fx.realLessons : fx.lessons} schedule={empty ? [] : schedule} user={{ uid: 't', displayName: 'Õpetaja' }} isAdmin={params.get('role') !== 'teacher'} repository={repository} now={fx.now} observationsApi={observationsLab} vocabWheelApi={{ get: async () => (empty ? null : vocabWheelFixture()) }} handoverApi={handoverLab} afterNext={essay} />
</main></MemoryRouter>);
