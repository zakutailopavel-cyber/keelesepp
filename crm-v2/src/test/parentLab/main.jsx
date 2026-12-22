/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import ParentDashboardPage from '../../features/parents/ParentDashboardPage.jsx';
import ProgressPointsCard from '../../features/progress-points/ProgressPointsCard.jsx';
import StudentProgressPage from '../../features/students/StudentProgressPage.jsx';
import { toIsoDate } from '../../features/calendar/calendarView.js';
import { demoFamily, demoRepositories } from './demoFamily.js';
import MonthlyReportCard from '../../features/learner/MonthlyReportCard.jsx';
import { PARENT_SPEECH_CHART, notesChanges, parentSpeechSnapshot, speechChanges } from '../../features/learner/parentSpeechReport.js';
import { speechGrowthRecordings } from '../kokkuvoteLab/speechGrowthFixture.js';
import { svgToPngBase64 } from '../../services/firebase/parentReportMail.js';
import LessonInvitationOverlay from '../../components/layout/LessonInvitationOverlay.jsx';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build): „Minu pere” with a FAKE demo family and fake
// repositories, no sign-in and no Firebase reads. For screenshots and a quick look:
//   /parent-lab.html?family=two | one | empty      the parent's page
//   /parent-lab.html?family=audit                  a child who has just begun + a lesson over today (audit 06, 19)
//   /parent-lab.html?view=staff                    the student card's „Keeleoskus tasemele” as the admin sees it
//   /parent-lab.html?view=student                  the student's own „Minu areng” (Artur)
//   /parent-lab.html?view=report&lang=ru|et        the admin's „Kuu kokkuvõte vanemale” with the speech preview
//   /parent-lab.html?ask=1                          the school collects times and the first child has none: the blue box
//   /parent-lab.html?live=1                         „Liitu tunniga (laps)” (2026-12-22): the teacher invited Artur (no login of
//                                                  his own), Sofia's lesson is on now; &popup=1 also the invitation popup
//   (tabs: add #tunniplaan, #areng, #arved, #tahvlid, #teated)
//   „Kõne” tab of the parent's page: the first child has a sent summary (November, Russian), the others too few lessons
//   (PARENT_SPEECH_CHART = false: the first child shows the teacher's two texts; ?chart=1 = the chart version of the report)
const params = new URLSearchParams(globalThis.location.search);
const family = params.get('family') || 'two';
const data = demoFamily(toIsoDate(), family);
const chart = params.get('chart') === '1' || PARENT_SPEECH_CHART;
// FICTIONAL recordings (speechGrowthFixture): the speech part of a sent November summary for the first child
const recordings = speechGrowthRecordings();
const sentSpeech = parentSpeechSnapshot(recordings, { month: '2026-11', target: { to: 'B1' } });
const speechService = { latestForStudents: async (ids) => {
  if (ids.includes(data.students[0]?.id)) return { studentId: ids[0], month: '2026-11', language: 'ru', speech: sentSpeech, sentAt: '2026-12-09T10:42:00Z',
    changes: chart ? speechChanges(sentSpeech, 'ru') : notesChanges({ better: 'Говорит смелее и более длинными предложениями, сам задаёт вопросы.', next: 'Порядок слов: после «Eile», «Siis» глагол идёт вторым. Тренируем на уроках и дома в Harjuta.' }) };
  return { studentId: ids[0], month: '2026-11', language: 'et', speech: { v: 1, month: '2026-11', thin: true, lessons: 3 }, changes: [], sentAt: '2026-12-09T10:42:00Z' };
} };
// FICTIONAL places: one lesson in a room, one online (the „Tunniplaan” tab shows them)
data.schedule.forEach((item, index) => { if (index === 0) item.roomName = 'Kabinet 2'; if (index === 1) item.online = true; });
const asking = params.get('ask') === '1';
const firstId = data.students[0]?.id;
const labTimes = { slots: ['Mon-15', 'Mon-16', 'Tue-15', 'Tue-16', 'Wed-16', 'Thu-15', 'Thu-16', 'Fri-15', 'Fri-16', 'Fri-17'].flatMap((key) => [`${key}:00`, `${key}:30`]), preferred: ['Tue-16:00', 'Tue-16:30'], changedAt: '2026-12-03T10:00:00Z', changedByName: 'Jelena Petrova', weeks: {}, perWeek: { 'eesti-keel': 2 } };
const availabilityService = { get: async (id) => (asking && id === firstId ? null : { studentId: id, ...labTimes }), save: async () => { throw new Error('Demo: ei salvesta.'); } };
const announcementService = { mine: async () => ({ pending: asking ? [{ announcement: { id: 'demo-ajad', title: 'Jaanuari tunniplaan', responseType: 'availability', activeFrom: toIsoDate(), activeTo: '2026-12-20', publishedAt: `${toIsoDate()}T08:00:00Z` }, target: { key: `c_${firstId}`, kind: 'parent', studentId: firstId, studentName: data.students[0]?.name }, response: null, active: true }] : [], past: [] }) };
// FICTIONAL live lesson: the server addressed Artur's invitation to the parent (viaParent); Sofia's lesson began 5 min ago
const live = params.get('live') === '1';
const liveInvitation = { id: 'demo-inv', teacherName: 'Kadri Õpetaja', studentName: 'Artur Petrov', studentId: data.students[0]?.id, studentUid: 'demo-parent', title: 'Eesti keel · 16:00', status: 'pending', roomKey: 'demo-inv', viaParent: true, createdAt: new Date(Date.now() - 60_000).toISOString(), expiresAt: new Date(Date.now() + 3600_000).toISOString() };
if (live && data.students[1]) {
  const at = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Tallinn', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(Date.now() - 5 * 60_000));
  data.schedule.push({ id: 'sch-sofia-now', studentId: data.students[1].id, studentName: data.students[1].name, teacher: 'Jaan Õpetaja', subject: 'Eesti keel', date: toIsoDate(), time: at, duration: 45, status: 'Planeeritud' });
}
const invitationService = { subscribeIncoming: (uid, onChange) => { onChange(live ? [liveInvitation] : []); return () => {}; }, respond: async () => { throw new Error('Demo: ei liitu.'); } };
const repositories = { ...demoRepositories(data), speechService, availabilityService, announcementService, invitationService, guestService: { joinAsParent: async () => { throw new Error('Demo: ei liitu.'); } } };
const reportRepository = {
  words: async () => [], assignments: async () => [], homework: async () => [], summaries: async () => [],
  lessons: async () => ['2026-11-03', '2026-11-05', '2026-11-10', '2026-11-12', '2026-11-17', '2026-11-24', '2026-11-26'].map((date, i) => ({ date, status: 'Toimunud', topic: ['Ostud ja hinnad', 'Nädalavahetuse plaanid', 'Lihtminevik'][i % 3] })),
  recordings: async () => recordings, reports: async () => [{ id: 'r0', month: '2026-10', sentAt: '2026-11-06T10:00:00Z', byName: 'Admin', channel: 'copy' }],
  markSent: async () => { throw new Error('Demo: ei salvesta.'); }, send: async () => { throw new Error('Demo: ei saada.'); },
  // „Saada vanemale”: fictional addresses; nothing leaves the page — the request is kept on window.__parentMail for a look
  mailRecipients: async () => [{ email: 'jaan.tamm@example.com', optOut: false }, { email: 'liis.tamm@example.com', optOut: true }],
  chartPng: (svg) => svgToPngBase64(svg),
  mail: async (input) => { globalThis.__parentMail = input; return { sent: input.to, failed: [], sentAt: '2026-12-09T10:42:00Z' }; },
};
const parent = { uid: 'demo-parent', displayName: 'Jelena Petrova', roles: ['parent'] };
const adminUser = { uid: 'demo-admin', displayName: 'Admin', roles: ['admin'] };
const noWrites = { ...repositories.pointsService, add: async () => { throw new Error('Demo: ei salvesta.'); }, update: async () => { throw new Error('Demo: ei salvesta.'); }, remove: async () => {} };

const student = { uid: 'demo-student', displayName: 'Artur Petrov', roles: ['student'] };
const studentPage = <MemoryRouter>
  <AuthContext.Provider value={{ user: student }}>
    <StudentProgressPage studentRepository={repositories.studentSelf} homeworkRepository={repositories.homeworkRepository}
      wordsService={repositories.wordsService} summaryService={repositories.summaryService}
      boardCopiesService={repositories.boardCopiesService} announcementService={repositories.announcementService} pointsService={repositories.pointsService} />
  </AuthContext.Provider>
</MemoryRouter>;

createRoot(document.getElementById('root')).render(
  params.get('view') === 'report'
    ? <main className="page-content" style={{ maxWidth: 1100 }}><MonthlyReportCard student={{ id: 'demo-s1', name: 'Mari Tamm', parentName: 'Jaan Tamm', preferredLanguage: params.get('lang') || 'ru', level: 'A2', targetLevel: 'B1', subject: 'Eesti keel' }} user={adminUser} repository={reportRepository} now={Date.parse('2026-12-09T12:00:00+02:00')} speechChart={chart} /></main>
  : params.get('view') === 'student' ? studentPage
  : params.get('view') === 'staff'
    ? <main className="page-content" style={{ maxWidth: 900 }}><ProgressPointsCard student={data.students[0]} user={adminUser} isAdmin service={noWrites} loadSheets={async (id) => data.assignments.filter((item) => item.studentId === id)} className="" /></main>
    : <MemoryRouter initialEntries={[`/parent${globalThis.location.hash}`]}>
      <AuthContext.Provider value={{ user: parent }}>
        <main className="parent-lab"><ParentDashboardPage {...repositories} /></main>
        {live && params.get('popup') === '1' ? <LessonInvitationOverlay service={invitationService} seenService={{ markSeenNow: async () => true }} /> : null}
      </AuthContext.Provider>
    </MemoryRouter>,
);
