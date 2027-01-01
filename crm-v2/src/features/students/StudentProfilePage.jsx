import { isPlaceholderEmail } from '../../utils/placeholderEmail.js';
import { Archive, ArrowLeft, BookOpenCheck, CalendarDays, Combine, Eye, Layers, LogOut, Pencil, ReceiptText, PenLine, Plus, RotateCcw, Trash2 } from 'lucide-react';
import '../board/board.css';
import { Suspense, useCallback, useContext, useEffect, useState } from 'react';
import { lazyComponent } from '../../app/lazyComponent.js';
import MergeCardsModal from './MergeCardsModal.jsx';
import MergeHistoryCard from './MergeHistoryCard.jsx';
import EnrollmentManager from './EnrollmentManager.jsx';
import StudentDirectionsCard from './StudentDirectionsCard.jsx';
import StudentParentsCard from './StudentParentsCard.jsx';
import { useStudyDirections } from './useStudyDirections.js';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { parentCardIds } from '../parents/parentModel.js';
import { AuthContext, usePreviewNavigation } from '../../app/AuthContext.jsx';
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState, Modal } from '../../components/ui/index.js';
import { invoicesService } from '../../services/firebase/invoices.js';
import { lessonsService } from '../../services/firebase/lessons.js';
import { scheduleService } from '../../services/firebase/schedule.js';
import { groupsService } from '../../services/firebase/groups.js';
import { studentGroupEvents } from './studentGroupLessons.js';
import { studentAccess, studentsService } from '../../services/firebase/students.js';
import { firebaseErrorMessage } from '../../utils/firebaseErrors.js';
import { ROLES } from '../../utils/roles.js';
import { studentValueLabel } from '../../utils/studentPrivacy.js';
import { facebookContact, instagramContact } from '../../utils/socialLinks.js';
import { canonicalTeacherName, isSameTeacher } from '../../utils/teachers.js';
import StudentFinancePanel from './StudentFinancePanel.jsx';
import StudentLessonsPanel from './StudentLessonsPanel.jsx';
import SubjectSwitcher from './SubjectSwitcher.jsx';
import AvailabilityCard from '../availability-poll/AvailabilityCard.jsx';
import { onlySubject, subjectName, subjectsOf, teacherTracks } from './subjects.js';
import { homeworkService } from '../../services/firebase/homework.js';
import BillingSettingsCard from './BillingSettingsWithPricing.jsx';
import { revenuePlansService } from '../../services/firebase/revenuePlans.js';
import StudentForm from './StudentForm.jsx';
import StudentAccountCard from './StudentAccountCard.jsx';
import TermsAcceptanceCard from '../terms/TermsAcceptanceCard.jsx';
import LessonBalanceCard from './LessonBalanceCard.jsx';
import LessonTokensCard from './LessonTokensCard.jsx';
import StudentInvoiceIssuerCard from '../finance/fie/StudentInvoiceIssuerCard.jsx';
import { teacherChoices, useTeacherNames } from './useTeacherNames.js';
import './studentProfileTabs.css';
import { tutorPilotService } from '../../services/firebase/tutorSessions.js';
import StudentRecordingsPanel from '../lesson-recording/StudentRecordingsPanel.jsx';
import MonologuesCard from '../monologue/MonologuesCard.jsx';
import AutoSkillsCard from './AutoSkillsCard.jsx';
import LearnerSnapshotCard from '../learner/LearnerSnapshotCard.jsx';
import MonthlyReportCard from '../learner/MonthlyReportCard.jsx';
import SkillEstimateCard from './SkillEstimateCard.jsx';
import ProgressPointsCard from '../progress-points/ProgressPointsCard.jsx';
import LevelMeasureCard from '../level-measurement/LevelMeasureCard.jsx';
import StudentTopicsCard from '../vocabulary/StudentTopicsCard.jsx';
import TranslationLanguageCard from './TranslationLanguageCard.jsx';
import { lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import InitialAssessmentPanel from '../initial-assessment/InitialAssessmentPanel.jsx';
import PlacementCard from '../placement/PlacementCard.jsx';
import StudyPlanCard from './StudyPlanCard.jsx';
import EssayGrowthBlock from '../essay-growth/EssayGrowthBlock.jsx';
import ActivityFeedCard from '../learner/ActivityFeedCard.jsx';
import PetOverview from '../pet/PetOverview.jsx';
import { initialAssessmentsService } from '../../services/firebase/initialAssessments.js';
import { CardTrashDialog, CardTrashNotice } from '../trash/CardTrashDialog.jsx';

// Admin: the student's Facebook / Instagram with links to the profile and to a direct message
function SocialRow({ label, contact }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{contact ? <span className="student-social"><a href={contact.profileUrl} target="_blank" rel="noreferrer">{contact.label}</a><a className="button button--secondary student-social__write" href={contact.messageUrl} target="_blank" rel="noreferrer">Kirjuta</a></span> : '—'}</dd>
    </div>
  );
}

const PROFILE_TABS = [
  { id: 'overview', label: 'Ülevaade' },
  // „Profiil” (owner OK 2026-12-16): the former „Kokkuvõte” and „Keeleprofiil” in one tab — one level, six skill tiles,
  // a skill page with its errors and strengths. Admin and teachers only (a teacher only opens own learners).
  { id: 'summary', label: 'Profiil', staffOnly: true },
  { id: 'lessons', label: 'Tunnid' },
  { id: 'works', label: 'Tööd' },
  { id: 'plan', label: 'Õppeplaan' },
  { id: 'learning', label: 'Areng' },
  { id: 'assessment', label: 'Esmane hindamine' },
  { id: 'finance', label: 'Finantsid', financeOnly: true },
  // „Tunnistused” (owner 2026-12-18): state exam certificates (PDF), administrator only — not shown to anyone else
  { id: 'certificates', label: 'Tunnistused', adminOnly: true },
  // „AI-õpetaja” (owner OK 2026-12-22, docs/RAAGI_APP.md): the learner's sessions with Liis („Räägi” pilot). Admins
  // always (they switch the pilot on); a teacher of the card only when the card is in the pilot.
  { id: 'tutor', label: 'AI-õpetaja', staffOnly: true, pilotOnly: true },
];

// the works tab opens the sheet viewer: downloaded when the tab is opened, not with every card
const StudentWorksPanel = lazyComponent(() => import('./StudentWorksPanel.jsx'));
// „Kokkuvõte” loads its data and the course file only when the tab is opened
const KokkuvoteTab = lazyComponent(() => import('./KokkuvoteTab.jsx'));
const StudentLeaveWizard = lazyComponent(() => import('./leave/StudentLeaveWizard.jsx'));
const CertificatesTab = lazyComponent(() => import('../certificates/CertificatesTab.jsx'));
const AiTutorTab = lazyComponent(() => import('../raagi/staff/AiTutorTab.jsx'));
// old links to „Keeleprofiil” (?tab=keeleprofiil) open „Profiil”
const TAB_ALIAS = { keeleprofiil: 'summary' };

export default function StudentProfilePage({ parentApi, directionsApi, studentApi = studentsService, lessonApi = lessonsService, invoiceApi = invoicesService, scheduleApi = scheduleService, groupApi = groupsService, planApi = revenuePlansService, assessmentApi = initialAssessmentsService, homeworkApi = homeworkService, recordingApi = lessonRecordingsService, studyPlanApi, accountApi, tokensApi, petApi, monologueApi, teacherApi, topicsApi, actor, learnerRepository, placementApi, reportApi, trashApi, estimateApi, progressApi, measureApi, mergeApi, certificatesApi, tutorApi, termsApi, studentId: shownId = '', embedded = false }) {
  // `embedded` (owner 2026-11-09): the card opens in the side drawer over any page (EntityDrawer.jsx) — it gets the id
  // as a prop and keeps its tabs in its own state, so the page under the drawer keeps its address and filters
  const params = useParams();
  const studentId = shownId || params.studentId;
  const routedParams = useSearchParams();
  const [localParams, setLocalParams] = useState(() => new globalThis.URLSearchParams());
  const setLocal = useCallback((next) => setLocalParams((current) => new globalThis.URLSearchParams(typeof next === 'function' ? next(new globalThis.URLSearchParams(current)) : next)), []);
  const [searchParams, setSearchParams] = embedded ? [localParams, setLocal] : routedParams;
  const auth = useContext(AuthContext);
  const previewNavigation = usePreviewNavigation();
  const currentUser = actor || auth?.user || { roles: [ROLES.ADMIN], displayName: '' };
  const canAssignTeacher = currentUser.roles?.includes(ROLES.ADMIN);
  // /students/<id>?liida=<other card id> (from „Leitud ka” of the parent merge, 2026-12-22) opens „Liida kaardid” with that pair
  const [merging, setMerging] = useState(() => canAssignTeacher && Boolean(searchParams.get('liida')));
  // „Õppesuunad” right on the card (Oleksiy 2026-10-24): a second subject with its own teacher and level, no new card;
  // /students/<id>?enrollments=1 (from the duplicate warning of „Lisa õpilane”) opens it at once
  const [tracksOpen, setTracksOpen] = useState(() => searchParams.get('enrollments') === '1');
  const staffTeachers = useTeacherNames(canAssignTeacher, teacherApi);
  const directions = useStudyDirections(directionsApi);
  const canViewFinance = currentUser.roles?.some((role) => [ROLES.ADMIN, ROLES.FINANCE].includes(role));
  const isStaff = currentUser.roles?.some((role) => role === ROLES.ADMIN || role === ROLES.TEACHER);
  const teacherScope = canAssignTeacher ? '' : canonicalTeacherName(currentUser.displayName);
  const [state, setState] = useState({ loading: true, error: null, forbidden: false, student: null, lessons: [], invoices: [], schedule: [], groupSchedule: [], plan: null });
  const [editing, setEditing] = useState(() => searchParams.get('edit') === '1'); // the student menu „Muuda andmeid”
  // admin: archive (or restore) the student right from the card; the same action as in the list „Õpilased”
  const [archiveAsk, setArchiveAsk] = useState(false);
  // „Lõpeta õpe” (admin, 2026-12-25): the family leaves — calendar, settlement, refund, archive in one wizard
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [archiveError, setArchiveError] = useState('');
  const [notice, setNotice] = useState('');
  // „Kustuta” (administrator 2026-11-03): the card goes to the „Prügikast” for 7 days; the student menu opens it with ?kustuta=1
  const [trashOpen, setTrashOpen] = useState(() => searchParams.get('kustuta') === '1');
  // several subjects on one card (owner 2026-10-20): the lessons of one subject, or all
  const [subject, setSubject] = useState('');
  const [activeTab, setActiveTab] = useState(() => PROFILE_TABS.some((tab) => tab.id === searchParams.get('tab')) ? searchParams.get('tab') : 'overview');
  // is the card in the „Räägi” pilot (raagiPilot/{id})? Asked only for a teacher (admins see the tab anyway)
  const [tutorPilot, setTutorPilot] = useState(null); // null = not known yet
  useEffect(() => {
    let live = true;
    if (!isStaff || canAssignTeacher || !studentId) return undefined;
    Promise.resolve().then(() => (tutorApi?.pilot || tutorPilotService).isOn(studentId)).then((on) => { if (live) setTutorPilot(Boolean(on)); }).catch(() => { if (live) setTutorPilot(false); });
    return () => { live = false; };
  }, [isStaff, canAssignTeacher, studentId, tutorApi]);

  const load = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const student = await studentApi.getById(studentId);
      if (!student) {
        setState({ loading: false, error: null, forbidden: false, student: null, lessons: [], invoices: [], schedule: [] });
        return;
      }
      // a teacher of any subject of the card opens it (the second subject's teacher was refused before, owner 2026-10-20)
      if (!canAssignTeacher && !isSameTeacher(student.teacher, teacherScope) && !teacherTracks(student, currentUser).length) {
        setState({ loading: false, error: null, forbidden: true, student: null, lessons: [], invoices: [], schedule: [] });
        return;
      }
      const [lessons, schedule, invoices, plan, groups] = await Promise.all([
        // a teacher reads only their own lessons and schedule of the child (the rules allow nothing else)
        lessonApi.listByStudent(studentId, canAssignTeacher ? {} : { teacherUid: currentUser.uid }),
        scheduleApi.listByStudent(studentId, canAssignTeacher ? {} : { teacherUid: currentUser.uid }),
        canViewFinance ? invoiceApi.listByStudent(studentId) : Promise.resolve([]),
        canViewFinance ? planApi.get(studentId).catch(() => null) : Promise.resolve(null),
        // the group lessons the child is enrolled in („Tulevased tunnid”, owner 2026-12-02); no groups → the card as before
        groupApi?.list ? groupApi.list().catch(() => []) : Promise.resolve([]),
      ]);
      const groupSchedule = studentGroupEvents(groups, studentId, canAssignTeacher ? {} : { teacherUid: currentUser.uid });
      setState({ loading: false, error: null, forbidden: false, student, lessons, invoices, schedule, groupSchedule, plan });
    } catch (error) {
      setState((current) => ({ ...current, loading: false, error: new Error(firebaseErrorMessage(error)) }));
    }
  }, [canAssignTeacher, canViewFinance, currentUser, groupApi, invoiceApi, lessonApi, planApi, scheduleApi, studentApi, studentId, teacherScope]);

  useEffect(() => { load(); }, [load]);
  // after a study track changes: only the card is read again (a full load would close the open window)
  const refreshStudent = async () => {
    const fresh = await studentApi.getById(studentId);
    if (fresh) setState((current) => ({ ...current, student: fresh }));
  };
  // a link inside the card (e.g. „Ava Kokkuvõte” in „Tunni analüüs”) changes `?tab=`: the open tab follows it
  const tabParam = TAB_ALIAS[searchParams.get('tab')] || searchParams.get('tab');
  useEffect(() => {
    if (tabParam && PROFILE_TABS.some((tab) => tab.id === tabParam)) setActiveTab(tabParam);
  }, [tabParam]);
  useEffect(() => {
    if ((!canViewFinance && activeTab === 'finance') || (!isStaff && activeTab === 'summary') || (!canAssignTeacher && activeTab === 'certificates')
      || (activeTab === 'tutor' && !(isStaff && (canAssignTeacher || tutorPilot !== false)))) setActiveTab('overview');
  }, [activeTab, canViewFinance, isStaff, canAssignTeacher, tutorPilot]);

  const visibleTabs = PROFILE_TABS.filter((tab) => (!tab.financeOnly || canViewFinance) && (!tab.staffOnly || isStaff) && (!tab.adminOnly || canAssignTeacher) && (!tab.pilotOnly || canAssignTeacher || tutorPilot));

  if (state.loading) return <div className="page-content"><Card><LoadingState label="Laen õpilase profiili…" /></Card></div>;
  if (state.error) return <div className="page-content"><Card><ErrorState message={state.error.message} onRetry={load} /></Card></div>;
  if (state.forbidden) return <div className="page-content"><Card><ErrorState title="Ligipääs puudub" message="Õpilane ei ole määratud sinu õpetajakontole." /></Card></div>;
  if (!state.student) return <div className="page-content"><Card><EmptyState title="Õpilast ei leitud" action={<Link className="button button--secondary" to="/students">Tagasi nimekirja</Link>} /></Card></div>;

  const { student } = state;
  // a teacher sees only their own subjects of the child (owner 2026-10-20)
  const ownTracks = canAssignTeacher ? null : teacherTracks(student, currentUser);
  const tracks = (student.enrollments || []).filter((track) => track.active !== false && track.subject && (!ownTracks?.length || ownTracks.some((own) => own.subject === subjectName(track.subject))));
  const subjects = ownTracks?.length ? [...new Set(ownTracks.map((track) => track.subject))] : subjectsOf(student);
  const chosen = subjects.length > 1 ? subject : '';
  const subjectLessons = onlySubject(state.lessons, chosen, () => student);
  const subjectSchedule = onlySubject(state.schedule, chosen, () => student);
  const subjectGroupSchedule = onlySubject(state.groupSchedule || [], chosen, () => student);
  // a teacher of one subject of a shared child: only the works they gave or of their subject
  const ownSubjects = ownTracks?.length && subjectsOf(student).length > 1 ? new Set(ownTracks.map((track) => track.subject)) : null;
  const keepWork = ownSubjects ? (item) => { const by = item.assignedBy || item.teacherUid || ''; if (by) return by === currentUser.uid; const own = subjectName(item.subject); return !own || ownSubjects.has(own); } : null;
  // a teacher sees only the directions they teach
  const directionStudent = ownTracks?.length ? { ...student, enrollments: (student.enrollments || []).filter((track) => ownTracks.some((own) => own.subject === subjectName(track.subject))) } : student;
  const tabPanelId = `student-profile-panel-${activeTab}`;
  const trashed = Boolean(student.deletedAt || student.purgedAt);
  const trashProps = trashApi ? { service: trashApi } : {};
  const closeTrash = () => { setTrashOpen(false); if (searchParams.get('kustuta')) setSearchParams((current) => { current.delete('kustuta'); return current; }, { replace: true }); };
  const initials = String(student.name || '?').split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();

  return (
    <div className="page-content">
      {embedded ? null : <Link className="back-link" to="/students"><ArrowLeft size={17} /> Kõik õpilased</Link>}
      {notice ? <div className="success-notice" role="status">{notice}<button onClick={() => setNotice('')} aria-label="Sulge teade">×</button></div> : null}
      {canAssignTeacher ? <CardTrashNotice kind="student" card={student} {...trashProps} onRestored={async () => { await refreshStudent(); setNotice('Õpilase kaart on prügikastist taastatud.'); }} /> : null}
      <header className="student-profile-hero">
        <div className="student-profile-hero__identity"><i>{initials}</i><span><Badge tone={trashed ? 'danger' : student.active ? 'success' : 'neutral'}>{trashed ? (student.purgedAt ? 'Kustutatud' : 'Prügikastis') : student.active ? 'Aktiivne õpilane' : 'Arhiveeritud'}</Badge><h1>{student.name}</h1>{tracks.length > 1 || (ownTracks?.length && subjectsOf(student).length > 1) ? <p className="subject-tracks">{tracks.map((track) => <span key={track.id || track.subject}>{track.subject} · {canonicalTeacherName(track.teacher) || 'õpetaja määramata'}{track.level ? ` · ${track.level}` : ''}</span>)}</p> : <p>{student.subject || 'Õppeaine määramata'} · {student.level || 'tase määramata'} → {student.targetLevel || 'sihttase määramata'}</p>}</span></div>
        <div className="student-profile-hero__stats"><div><BookOpenCheck size={17} /><span><strong>{state.lessons.length}</strong><small>tundi</small></span></div><div><CalendarDays size={17} /><span><strong>{state.schedule.length}</strong><small>graafikus</small></span></div>{canViewFinance ? <div><ReceiptText size={17} /><span><strong>{state.invoices.length}</strong><small>arvet</small></span></div> : null}</div>
        <div className="student-profile-hero__actions"><Link className="button button--primary" to={`/students/${encodeURIComponent(student.id)}/worksheets/new`}><Plus size={17} /> Koosta tööleht</Link><Link className="button button--secondary" to={`/board/${student.id}`}><PenLine size={17} /> Ava tahvel</Link>{auth?.startPreview && !auth?.preview ? <Button variant="secondary" onClick={() => {
          // the student's own cabinet, read only: what he sees is what the teacher sees (owner 2026-10-27)
          previewNavigation.open({ user: { uid: student.studentUid || student.linkedUserId || `preview-student:${student.id}`, email: student.email || '', displayName: student.name || 'Õpilane', profile: student, roles: [ROLES.STUDENT] }, studentId: student.id, label: student.name || 'Õpilane' }, '/student');
        }}><Eye size={17} /> Vaata õpilase silmadega</Button> : null}<Button variant="secondary" onClick={() => setEditing(true)}><Pencil size={17} /> Muuda andmeid</Button>{canAssignTeacher ? <Button variant="secondary" onClick={() => setTracksOpen(true)}><Layers size={17} /> Õppesuunad</Button> : null}{canAssignTeacher ? <Button variant="secondary" onClick={() => setMerging(true)}><Combine size={17} /> Liida kaardid</Button> : null}{canAssignTeacher && !trashed && student.active ? <Button variant="secondary" onClick={() => setLeaveOpen(true)}><LogOut size={17} /> Lõpeta õpe</Button> : null}{canAssignTeacher && !trashed ? <Button variant={student.active ? 'secondary' : 'primary'} onClick={() => { setArchiveError(''); setArchiveAsk(true); }}>{student.active ? <><Archive size={17} /> Arhiveeri</> : <><RotateCcw size={17} /> Taasta</>}</Button> : null}{canAssignTeacher && !trashed ? <Button variant="secondary" onClick={() => setTrashOpen(true)}><Trash2 size={17} /> Kustuta</Button> : null}</div>
        {canAssignTeacher && !trashed ? <CardTrashDialog open={trashOpen} kind="student" id={student.id} name={student.name} {...trashProps} onClose={closeTrash} onDone={async () => { closeTrash(); await refreshStudent(); setNotice('Õpilase kaart on viidud prügikasti. 7 päeva jooksul saab selle taastada.'); }} /> : null}
        {canAssignTeacher && tracksOpen ? <EnrollmentManager student={student} directions={directions} teachers={teacherChoices(staffTeachers, [student.teacher])} service={studentApi}
          onClose={() => { setTracksOpen(false); if (searchParams.get('enrollments')) setSearchParams((current) => { current.delete('enrollments'); return current; }, { replace: true }); }}
          onChanged={refreshStudent}
          onAdded={(track) => setNotice(`Õppesuund lisatud: ${track.subject}${track.teacher ? ` · ${canonicalTeacherName(track.teacher)}` : ''}.${canViewFinance ? ' Tunnihinna saab määrata Finantsid → Arveldus (tühi = sama hind).' : ''}`)} /> : null}
        {merging ? <MergeCardsModal open student={student} initialSourceId={searchParams.get('liida') || ''} onClose={() => { setMerging(false); if (searchParams.get('liida')) setSearchParams((current) => { current.delete('liida'); return current; }, { replace: true }); }} onMerged={(result) => { setMerging(false); if (result?.keepId && result.keepId !== student.id) window.location.assign(`/students/${encodeURIComponent(result.keepId)}`); else window.location.reload(); }} /> : null}
        {leaveOpen ? <Suspense fallback={null}><StudentLeaveWizard open student={student} user={currentUser} onClose={() => setLeaveOpen(false)} onDone={load} /></Suspense> : null}
        <Modal open={archiveAsk} title={student.active ? 'Arhiveeri õpilane' : 'Taasta õpilane'} onClose={() => !archiving && setArchiveAsk(false)} footer={<><Button variant="secondary" disabled={archiving} onClick={() => setArchiveAsk(false)}>Loobu</Button><Button variant={student.active ? 'danger' : 'primary'} loading={archiving} onClick={async () => {
          setArchiving(true); setArchiveError('');
          try {
            const result = await (student.active ? studentApi.archive([student.id]) : studentApi.restore([student.id]));
            setState((current) => ({ ...current, student: { ...current.student, active: result?.active ?? !student.active } }));
            setArchiveAsk(false);
          } catch (error) { setArchiveError(firebaseErrorMessage(error)); } finally { setArchiving(false); }
        }}>{student.active ? 'Arhiveeri' : 'Taasta'}</Button></>}>
          <p>Kas {student.active ? 'arhiveerida' : 'taastada'} <strong>{student.name}</strong>? {student.active ? 'Arhiveeritud õpilane kaob aktiivsete nimekirjast ja kalendri valikutest; ID, tunnid, arved ja ajalugu säilivad ning teda saab hiljem taastada.' : 'Õpilane tuleb tagasi aktiivsete nimekirja.'}</p>
          {archiveError ? <p className="form-error" role="alert">{archiveError}</p> : null}
        </Modal>
      </header>

      {/* „Ühendamised” + „Võta ühendamine tagasi” (2026-11-09): only on a card that was merged or took a merged card */}
      {canAssignTeacher ? <MergeHistoryCard student={student} students={studentApi} {...(mergeApi ? { service: mergeApi } : {})} onUnmerged={() => load()} /> : null}
      <SubjectSwitcher subjects={subjects} value={subject} onChange={setSubject} label="Õpilase õppeained" />
      <nav className="student-profile-tabs" role="tablist" aria-label="Õpilase profiili jaotised">
        {visibleTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`student-profile-tab-${tab.id}`}
            aria-selected={activeTab === tab.id}
            aria-controls={`student-profile-panel-${tab.id}`}
            className={activeTab === tab.id ? 'is-active' : ''}
            onClick={() => { setActiveTab(tab.id); setSearchParams(tab.id === 'overview' ? {} : { tab: tab.id }, { replace: true }); }}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      <div id={tabPanelId} role="tabpanel" aria-labelledby={`student-profile-tab-${activeTab}`} className="student-profile-tab-panel">
        {activeTab === 'overview' ? (
          <div className="profile-grid">
            {[student.parentEmail, student.email].some(isPlaceholderEmail) ? <p className="form-error profile-fake-email" role="note">E-post {[student.parentEmail, student.email].filter(isPlaceholderEmail).join(', ')} on välja mõeldud — sinna kirju ei saadeta. Paranda kaardil („Muuda”) või jäta tühjaks.</p> : null}
            <Card><h2>Põhiandmed</h2><dl className="detail-list"><div><dt>Lapsevanem</dt><dd>{studentValueLabel(student, 'parentName')}{parentCardIds(student).map((id, index, ids) => <Link key={id} className="profile-parent-link" to={`/parents?parent=${encodeURIComponent(id)}`}>{ids.length > 1 ? `Ava lapsevanema kaart ${index + 1}` : 'Ava lapsevanema kaart'}</Link>)}{!parentCardIds(student).length && (student.parentEmail || student.parentName) ? <Link className="profile-parent-link" to={`/parents?student=${encodeURIComponent(student.id)}`}>Ava lapsevanema kaart</Link> : null}</dd></div><div><dt>Makseviis</dt><dd>{student.payerMethod === 'cash' ? (canAssignTeacher ? <>Sularaha · <Link to={`/kassa?student=${encodeURIComponent(student.id)}`}>märgi saadud raha</Link></> : 'Sularaha') : 'Pangaülekanne'}</dd></div><div><dt>E-post</dt><dd>{studentValueLabel(student, 'email')}</dd></div><div><dt>Telefon</dt><dd>{studentValueLabel(student, 'phone')}</dd></div>{student.parentPhone ? <div><dt>Lapsevanema telefon</dt><dd>{studentValueLabel(student, 'parentPhone')}</dd></div> : null}<div><dt>{tracks.length > 1 ? 'Õppesuunad' : 'Õpetaja'}</dt><dd>{student.hiddenFields?.teacher ? 'Peidetud' : tracks.length > 1 ? tracks.map((track) => <span className="profile-track" key={track.id || track.subject}>{track.subject} — {canonicalTeacherName(track.teacher) || 'õpetaja määramata'}{track.level ? ` · ${track.level}` : ''}</span>) : canonicalTeacherName(student.teacher) || 'Määramata'}{canAssignTeacher ? <button type="button" className="profile-track-add" onClick={() => setTracksOpen(true)}>+ Lisa aine teise õpetajaga</button> : null}</dd></div><div><dt>Rühm</dt><dd>{student.group || '—'}</dd></div><div><dt>Klass</dt><dd>{student.grade || '—'}</dd></div>{canAssignTeacher ? <SocialRow label="Facebook" contact={facebookContact(student.facebook)} /> : null}{canAssignTeacher ? <SocialRow label="Instagram" contact={instagramContact(student.instagram)} /> : null}</dl></Card>
            {/* „Õppesuunad” (owner 2026-10-24): which directions the learner attends, teacher, level, price, lessons ahead */}
            <StudentDirectionsCard student={directionStudent} schedule={state.schedule} lessons={state.lessons} plan={state.plan} directions={directions} canEdit={canAssignTeacher} canViewFinance={canViewFinance} service={studentApi} onEdit={() => setTracksOpen(true)} onChanged={refreshStudent} />
            {canAssignTeacher ? <StudentParentsCard student={student} user={currentUser} {...(parentApi ? { service: parentApi } : {})} onChanged={refreshStudent} /> : null}
            {/* „Õpilase pilt” (owner 2026-10-23): practice, forgotten words, sheet errors, open homework */}
            {/* „Kuu kokkuvõte vanemale” (owner 2026-10-23 / 2026-11-04): drafted per month in the parent's language; the admin copies it and marks it sent */}
            {currentUser?.roles?.includes(ROLES.ADMIN) ? <MonthlyReportCard student={student} user={currentUser} {...(reportApi ? { repository: reportApi } : {})} /> : null}
            <LearnerSnapshotCard studentId={student.id} studentName={student.name} {...(learnerRepository ? { repository: learnerRepository } : {})} />
            {/* „Tasememõõt” (owner 2026-11-29): algus / keskel / lõpp, 4 × 0–5 points, staff only; the learner sees colours */}
            <LevelMeasureCard student={student} user={currentUser} subjects={chosen ? [chosen] : subjects} keep={keepWork} {...(measureApi ? { service: measureApi } : {})} />
            {/* „Teekond sihttasemeni” (owner 2026-11-04): admin only — an estimate per skill, not for teachers, students or parents */}
            {currentUser?.roles?.includes(ROLES.ADMIN) ? <SkillEstimateCard student={student} lessons={state.lessons} {...(estimateApi ? { repository: estimateApi } : {})} {...(progressApi ? { pointsService: progressApi } : {})} user={currentUser} /> : null}
            {/* „Keeleoskus tasemele” (owner 2026-11-04): measured points the student and parents see as a curve */}
            <ProgressPointsCard student={student} user={currentUser} isAdmin={Boolean(currentUser?.roles?.includes(ROLES.ADMIN))} {...(progressApi ? { service: progressApi } : {})} />
            <Card><h2>Õppeülevaade</h2><dl className="detail-list"><div><dt>Tase</dt><dd>{(ownTracks?.length === 1 ? ownTracks[0].level : student.level) || '—'}</dd></div><div><dt>Sihttase</dt><dd>{student.targetLevel || '—'}</dd></div><div><dt>Õppeaine</dt><dd>{tracks.length ? [...new Set(tracks.map((track) => subjectName(track.subject)))].join(', ') : student.subject || '—'}</dd></div><div><dt>Tunde kokku</dt><dd>{state.lessons.length}</dd></div><div><dt>Graafikukirjeid</dt><dd>{state.schedule.length}</dd></div></dl></Card>
            {canAssignTeacher ? <StudentAccountCard student={student} {...(accountApi ? { service: accountApi } : {})}
              onInvited={(data) => setState((current) => ({ ...current, student: { ...current.student, studentUid: data.uid, linkedUserId: data.uid, linkedUserIds: [data.uid], email: current.student.email || data.email } }))}
              onParentInvited={(data) => setState((current) => ({ ...current, student: { ...current.student, linkedParentIds: [...new Set([...(current.student.linkedParentIds || []), data.uid])], linkedParentId: current.student.linkedParentId || data.uid, parentEmail: current.student.parentEmail || data.email } }))} /> : null}
            {/* which terms version the card's accounts accepted (docs/TERMS_VERSIONS.md), admin only */}
            {canAssignTeacher ? <TermsAcceptanceCard studentId={student.id} {...(termsApi ? { service: termsApi } : {})} /> : null}
            {/* „Sobivad ajad” the student / parent marked (owner 2026-10-21): the admin edits and marks a change reviewed */}
            <AvailabilityCard studentId={student.id} user={currentUser} mode={canAssignTeacher ? 'admin' : 'view'} subjects={subjects} onlySubjects={Boolean(ownTracks?.length)} />
            <PetOverview studentIds={[student.id]} lessons={state.lessons} {...(petApi ? { repository: petApi } : {})} />
          </div>
        ) : null}

        {/* „Kirjandi areng” (owner OK 2026-12-21): mother-tongue learners (9. / 12. klass) only — renders nothing otherwise;
            it sits right under „Järgmine tund” (the next lesson first), see KokkuvoteTab `afterNext` */}
        {activeTab === 'summary' && isStaff ? (
          <Suspense fallback={<Card><LoadingState label="Koostan kokkuvõtet…" /></Card>}><KokkuvoteTab student={student} lessons={subjectLessons} schedule={subjectSchedule} subject={chosen || (subjects.length === 1 ? subjects[0] : '')} user={currentUser} isAdmin={canAssignTeacher} keep={keepWork} homeworkApi={homeworkApi} recordingApi={recordingApi}
            afterNext={<EssayGrowthBlock student={student} lessons={subjectLessons} user={currentUser} isAdmin={canAssignTeacher} />} /></Suspense>
        ) : null}


        {activeTab === 'lessons' ? (
          <StudentLessonsPanel
            student={student}
            lessons={subjectLessons}
            schedule={subjectSchedule}
            groupSchedule={subjectGroupSchedule}
            canManage={canAssignTeacher}
            lessonApi={lessonApi}
            user={currentUser}
            // the panel may hold one subject's lessons: the changed ones replace theirs, the other subjects stay
            onChanged={(lessons) => setState((current) => { const byId = new Map(lessons.map((lesson) => [lesson.id, lesson])); const shown = new Set(subjectLessons.map((lesson) => lesson.id)); return { ...current, lessons: current.lessons.filter((lesson) => !shown.has(lesson.id) || byId.has(lesson.id)).map((lesson) => byId.get(lesson.id) || lesson) }; })}
          />
        ) : null}

        {activeTab === 'works' ? (
          <div className="profile-grid">
            {studentAccess(student) === 'none' ? <p className="action-error" role="alert">Selle kaardiga pole seotud ühtegi kontot: õpilane ei näe siia määratud töid. Seo õpilase konto (Muuda → konto) või kontrolli, kas tal on teine sama nimega kaart.</p> : null}
            {/* „Õpilase tegevused” (owner 2026-10-27): everything the student did, so nothing stays unknown to the teacher */}
            <ActivityFeedCard studentId={student.id} {...(learnerRepository ? { repository: learnerRepository } : {})} />
            <Suspense fallback={<LoadingState label="Laen töid…" />}><StudentWorksPanel student={student} user={currentUser} homeworkApi={homeworkApi} keep={keepWork} onSkillMap={(skillMap) => setState((current) => ({ ...current, student: { ...current.student, skillMap } }))} /></Suspense>
          </div>
        ) : null}

        {/* „Õppeplaan” (owner 2026-10-27): the course and the lessons chosen for this student */}
        {activeTab === 'plan' ? <StudyPlanCard student={student} lessons={state.lessons} schedule={state.schedule} user={currentUser} canEdit={currentUser.roles?.some((role) => role === ROLES.ADMIN || role === ROLES.TEACHER)}
          {...(homeworkApi ? { homework: homeworkApi } : {})} {...(studyPlanApi || {})}
          onSaved={(studyPlan) => setState((current) => ({ ...current, student: { ...current.student, studyPlan } }))} /> : null}

        {activeTab === 'learning' ? (
          <div className="profile-grid">
            <AutoSkillsCard student={student} user={currentUser} isAdmin={canAssignTeacher} homeworkApi={homeworkApi} recordingApi={recordingApi} />
            <StudentRecordingsPanel student={student} user={currentUser} isAdmin={canAssignTeacher} service={recordingApi} />
            {/* „Kuu monoloog” (owner 2026-11-04): the monthly two-minute monologues, „Võrdle” plays two months side by side */}
            <MonologuesCard student={student} user={currentUser} className="profile-wide" {...(monologueApi ? { service: monologueApi } : {})} />
            {/* the student's „Sõnavara → Teemad”, read only; topicsApi: { catalogApi, wordsApi, loadWords } (tests) */}
            <StudentTopicsCard student={student} {...(topicsApi || {})} />
            <TranslationLanguageCard key={student.id} student={student} onChanged={refreshStudent} />
          </div>
        ) : null}

        {/* „Paigutustest” (owner 2026-10-23): a 15-minute test with an automatic level suggestion */}
        {activeTab === 'assessment' ? <PlacementCard student={student} user={currentUser} {...(placementApi ? { repository: placementApi } : {})} /> : null}
        {activeTab === 'assessment' ? <InitialAssessmentPanel student={student} user={currentUser} service={assessmentApi} /> : null}

        {activeTab === 'certificates' && canAssignTeacher ? <Suspense fallback={<Card><LoadingState label="Laen tunnistusi…" /></Card>}><CertificatesTab student={student} user={currentUser} {...(certificatesApi ? { repository: certificatesApi } : {})} /></Suspense> : null}

        {activeTab === 'tutor' && isStaff && (canAssignTeacher || tutorPilot) ? <Suspense fallback={<Card><LoadingState label="Laen Liisi märkmeid…" /></Card>}><AiTutorTab student={student} user={currentUser} isAdmin={canAssignTeacher} {...(tutorApi ? { pilotApi: tutorApi.pilot, sessionsApi: tutorApi.sessions } : {})} /></Suspense> : null}

        {activeTab === 'finance' && canViewFinance ? <>
          <BillingSettingsCard student={student} plan={state.plan} canEdit={canAssignTeacher} studentApi={studentApi} planApi={planApi}
            onSave={async (values) => { const plan = await planApi.save(student, values, currentUser, state.plan); setState((current) => ({ ...current, plan })); }} />
          <LessonBalanceCard student={student} plan={state.plan} invoices={state.invoices} lessons={state.lessons} />
          <LessonTokensCard student={student} canEdit={canAssignTeacher} lessons={state.lessons} plan={state.plan} {...(tokensApi ? { service: tokensApi } : {})} />
          <StudentInvoiceIssuerCard student={student} />
          <StudentFinancePanel student={student} invoices={state.invoices} />
        </> : null}
      </div>

      <StudentForm open={editing} student={student} teachers={teacherChoices(staffTeachers, [student.teacher])} canAssignTeacher={canAssignTeacher} defaultTeacher={teacherScope} showConsent onClose={() => setEditing(false)} onSubmit={async (values) => { const safeValues = canAssignTeacher ? values : { ...values, teacher: student.teacher || teacherScope }; await studentApi.update(student.id, safeValues); if (typeof student.recordingConsent !== 'boolean' || (values.recordingConsent !== false) !== (student.recordingConsent !== false)) await recordingApi.setConsent({ studentId: student.id, value: values.recordingConsent !== false, user: currentUser }); await load(); setNotice('Õpilase andmed on salvestatud.'); }} />
    </div>
  );
}
