import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { CheckCircle2, Clock3, GraduationCap, Search, Video, XCircle } from 'lucide-react';
import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { lazyComponent } from '../../app/lazyComponent.js';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { Badge, Button, Card, EmptyState, ErrorState, Input, LoadingState, PageHeader, Select } from '../../components/ui/index.js';
import { libraryService } from '../../services/firebase/library.js';
import { liveGuestService } from '../../services/firebase/liveGuest.js';
import { liveLessonCallSignalsService } from '../../services/firebase/liveLessonCallSignals.js';
import { liveLessonInvitationsService } from '../../services/firebase/liveLessonInvitations.js';
import { liveLessonPresenceService } from '../../services/firebase/liveLessonPresence.js';
import { messagesService } from '../../services/firebase/messages.js';
import { studentsService } from '../../services/firebase/students.js';
import { groupBoardService, studentBoardService } from '../../services/firebase/studentBoard.js';
import { MAX_GROUP_STUDENTS, liveGroupRoomsService } from '../../services/firebase/liveGroupRooms.js';
import { firebaseErrorMessage } from '../../utils/firebaseErrors.js';
import { INVITATION_STATUS, isInvitationRouteUsable, newestInvitation, normalizeInvitation, roomExitReason, serverNow, studentAccountUid, timestampMillis, workspaceStudents } from './invitationModel.js';
import { clientErrors } from '../client-errors/clientErrorReporter.js';
import { calendarPathAfterLesson } from './lessonLink.js';
import { loadLiveRoom } from './liveRoomPrefetch.js';
import RoomPartBoundary from './RoomPartBoundary.jsx';
import DeviceCheckNotice from '../device-check/DeviceCheckNotice.jsx';
import './liveClassroom.css';
import { recordingAllowed } from '../lesson-recording/consentModel.js';

// each view downloads when it is shown: a student does not load the teacher's workspace, the group room or the
// teacher's tools, and the 1:1 room starts downloading as soon as an invitation is in the address (see below)
const LiveRoom = lazyComponent(loadLiveRoom);
const STREAM_RETRIES = 5;
const GroupRoom = lazyComponent(() => import('./GroupRoom.jsx'));
const StudentWorkspace = lazyComponent(() => import('./StudentWorkspace.jsx'));
const TeacherWorkspace = lazyComponent(() => import('./TeacherWorkspace.jsx'));
const roomFallback = <div className="page-content"><LoadingState label="Laen tunniruumi…" /></div>;
const view = (node) => <RoomPartBoundary label="Tunniruumi"><Suspense fallback={roomFallback}>{node}</Suspense></RoomPartBoundary>;

const statusLabel = {
  [INVITATION_STATUS.PENDING]: 'Ootab vastust',
  [INVITATION_STATUS.ACCEPTED]: 'Õpilane liitus',
  [INVITATION_STATUS.DECLINED]: 'Õpilane keeldus',
  [INVITATION_STATUS.CANCELLED]: 'Tühistatud',
  [INVITATION_STATUS.CLOSED]: 'Suletud',
};

function WaitingRoom({ invitation, role }) {
  const accepted = invitation.status === INVITATION_STATUS.ACCEPTED;
  return <Card className="live-waiting-room">
    <div className={accepted ? 'live-waiting-room__icon is-ready' : 'live-waiting-room__icon'}>{accepted ? <CheckCircle2 size={34} /> : <Video size={34} />}</div>
    <span className="eyebrow">Live Classroom v2</span>
    <h2>{invitation.title}</h2>
    <p>{role === 'student' ? `${invitation.teacherName} valmistab tunniruumi ette.` : `${invitation.studentName} ${accepted ? 'võttis kutse vastu.' : 'pole veel vastanud.'}`}</p>
    <Badge tone={accepted ? 'success' : 'info'}>{statusLabel[invitation.status] || invitation.status}</Badge>
    <div className="live-waiting-room__next"><Clock3 size={18} /><span><strong>{accepted ? 'Privaatne ruum on valmis' : 'Kutse on saadetud'}</strong><small>{accepted ? 'Video ja mikrofon käivituvad allpool ainult osaleja enda nupuvajutusel.' : 'Kui õpilane võtab kutse vastu, avaneb sama ruum mõlemale.'}</small></span></div>
  </Card>;
}

export default function LiveClassroomPage({
  invitationService = liveLessonInvitationsService,
  studentRepository = studentsService,
  callSignalService = liveLessonCallSignalsService,
  callPresenceService = liveLessonPresenceService,
  boardService = studentBoardService,
  messagesRepository = messagesService,
  libraryRepository = libraryService,
  callMediaDevices,
  callPeerFactory,
  worksheetHomework,
  worksheetLibrary,
  recordingService,
  groupService = liveGroupRoomsService,
  groupBoard = groupBoardService,
  groupCallOptions,
  guestService = liveGuestService,
  deviceCheck,
}) {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const invitationId = searchParams.get('invitation') || '';
  const groupRoomId = searchParams.get('group') || '';
  const isStaff = user.roles?.some((role) => role === 'admin' || role === 'teacher');
  // a parent joins the lesson of a child without a login of their own (owner 2026-12-22): the invitation is addressed
  // to the parent's account (functions/live-guest.js) and the parent's session is the learner in the room — as the child
  const isParent = !isStaff && !user.roles?.includes('student') && user.roles?.includes('parent');
  const isStudent = user.roles?.includes('student') || isParent;
  // the room's code downloads while the invitation is read, not after it
  useEffect(() => { if (invitationId) loadLiveRoom().catch(() => {}); }, [invitationId]);
  const [studentsState, setStudentsState] = useState({ loading: isStaff, items: [], error: '' });
  const [invitations, setInvitations] = useState([]);
  const [streamReady, setStreamReady] = useState(false);
  const [streamError, setStreamError] = useState('');
  const [selectedId, setSelectedId] = useState('');
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState('');
  const [actionError, setActionError] = useState('');
  const [now, setNow] = useState(() => serverNow());
  const [callStreams, setCallStreams] = useState({ local: null, remote: null });
  const [roomStudent, setRoomStudent] = useState(null);
  const [deviceNoticeHidden, setDeviceNoticeHidden] = useState('');

  useEffect(() => {
    if (!isStaff) return undefined;
    let alive = true;
    studentRepository.list({ status: 'active', scopeTeacherUid: user.roles.includes('admin') ? '' : user.uid, pageSize: 500, exhaustive: true })
      .then((result) => { if (alive) setStudentsState({ loading: false, items: workspaceStudents(result.items), error: '' }); })
      .catch((error) => { if (alive) setStudentsState({ loading: false, items: [], error: firebaseErrorMessage(error) }); });
    return () => { alive = false; };
  }, [isStaff, studentRepository, user.roles, user.uid]);

  // A broken invitation listener used to end the lesson for good: the error unmounted the room (2026-12-07, a learner
  // thrown out three times). Now the listener is opened again (up to STREAM_RETRIES times, the room stays on the last
  // known invitations meanwhile); only a listener that never delivered, or keeps failing, shows the error.
  const [streamTry, setStreamTry] = useState(0);
  const streamDelivered = useRef(false);
  useEffect(() => {
    let retry = null;
    if (!streamTry) { streamDelivered.current = false; setStreamReady(false); }
    const subscribe = isStudent ? invitationService.subscribeIncoming : invitationService.subscribeOutgoing;
    const stop = subscribe.call(
      invitationService,
      user.uid,
      (items) => {
        streamDelivered.current = true;
        setInvitations(items);
        setStreamError('');
        setStreamReady(true);
      },
      (error) => {
        clientErrors.report('call', `invitation listener failed (${error?.code || 'error'}, try ${streamTry + 1})`);
        if (streamDelivered.current && streamTry < STREAM_RETRIES) {
          retry = globalThis.setTimeout(() => setStreamTry((value) => value + 1), 2000);
          return;
        }
        setStreamError(firebaseErrorMessage(error));
        setStreamReady(true);
      },
    );
    return () => { if (retry) globalThis.clearTimeout(retry); if (typeof stop === 'function') stop(); };
  }, [invitationService, isStudent, user.uid, streamTry]);

  const [openGroups, setOpenGroups] = useState([]);
  useEffect(() => {
    if (!isStaff || !groupService?.subscribeTeacherOpen) return undefined;
    try { return groupService.subscribeTeacherOpen(user.uid, setOpenGroups, () => setOpenGroups([])); } catch { return undefined; }
  }, [groupService, isStaff, user.uid]);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(serverNow()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const selectedStudent = studentsState.items.find((student) => student.id === selectedId);
  const allInvitations = useMemo(
    () => invitations.map((item) => normalizeInvitation(item.id, item, now)),
    [invitations, now],
  );
  // an invitation into a group lesson carries the group room id as roomKey; one-to-one lessons use their own id
  const isGroupInvitation = (item) => Boolean(item.roomKey && item.roomKey !== item.id);
  const normalizedInvitations = useMemo(() => (isStudent ? allInvitations : allInvitations.filter((item) => !isGroupInvitation(item))), [allInvitations, isStudent]);
  const requestedInvitation = normalizedInvitations.find((item) => item.id === invitationId);
  const routeInvitation = isInvitationRouteUsable(requestedInvitation) ? requestedInvitation : null;
  const fallbackInvitation = newestInvitation(normalizedInvitations, [INVITATION_STATUS.PENDING]);
  const activeInvitation = routeInvitation || fallbackInvitation;

  useEffect(() => {
    if (!streamReady || !invitationId || !requestedInvitation) return;
    if (!isInvitationRouteUsable(requestedInvitation)) {
      setSearchParams({}, { replace: true });
    }
  }, [invitationId, requestedInvitation, setSearchParams, streamReady]);

  const sendInvitation = async () => {
    if (!selectedStudent) { setActionError('Vali õpilane.'); return; }
    setSaving('create');
    setActionError('');
    try {
      // the same student invited again within a few hours: the open invitation goes on (no duplicates)
      const open = selectedStudent.testStudent === true ? null : await invitationService.findOpen?.(user.uid, studentAccountUid(selectedStudent)).catch(() => null);
      if (open) { setSearchParams({ invitation: open.id }, { replace: true }); return; }
      const created = await invitationService.create({ student: selectedStudent, title: title || selectedStudent.subject }, user);
      // a test student „joins” at once (the teacher tests the room with their own voice)
      if (selectedStudent.testStudent === true && invitationService.acceptForTestStudent) await invitationService.acceptForTestStudent(created.id);
      setSearchParams({ invitation: created.id }, { replace: true });
    } catch (error) {
      setActionError(firebaseErrorMessage(error));
    } finally {
      setSaving('');
    }
  };

  // a student without a login: a lesson link instead of an invitation (functions/live-guest.js); the pending
  // invitation shows the link to copy, and the room opens when the student opens it
  const createGuestLink = async () => {
    if (!selectedStudent) { setActionError('Vali õpilane.'); return; }
    setSaving('link');
    setActionError('');
    try {
      const created = await guestService.createLink({ studentId: selectedStudent.id, title: title || selectedStudent.subject });
      setSearchParams({ invitation: created.invitationId }, { replace: true });
    } catch (error) {
      setActionError(firebaseErrorMessage(error));
    } finally {
      setSaving('');
    }
  };

  const [groupIds, setGroupIds] = useState([]);
  const inviteGroup = async () => {
    const students = studentsState.items.filter((item) => groupIds.includes(item.id));
    setSaving('group');
    setActionError('');
    try {
      const created = await groupService.create({ students, title: title || 'Grupitund' }, user);
      setGroupIds([]);
      setSearchParams({ group: created.id }, { replace: true });
    } catch (error) {
      setActionError(firebaseErrorMessage(error));
    } finally {
      setSaving('');
    }
  };

  const cancel = async () => {
    if (!activeInvitation) return;
    setSaving('cancel');
    setActionError('');
    try {
      await invitationService.cancel(activeInvitation.id, user);
      setSearchParams({}, { replace: true });
    } catch (error) {
      setActionError(firebaseErrorMessage(error));
    } finally {
      setSaving('');
    }
  };

  // endMark: the end panel's „märgi tund toimunuks” → the server marks the calendar lesson (functions/live-auto-mark.js)
  const closeRoom = async (endMark = '') => {
    if (!activeInvitation) return;
    setSaving('close');
    setActionError('');
    try {
      if (endMark) await invitationService.close(activeInvitation.id, user, { endMark });
      else await invitationService.close(activeInvitation.id, user);
      // the lesson is over: open it in the calendar to mark it held (topic, homework) — the usual „Toimunud” flow
      if (isStaff) navigate(calendarPathAfterLesson(activeInvitation, timestampMillis(activeInvitation.respondedAt) || timestampMillis(activeInvitation.createdAt)), { replace: true });
      else setSearchParams({}, { replace: true });
    } catch (error) {
      setActionError(firebaseErrorMessage(error));
    } finally {
      setSaving('');
    }
  };

  // the room's student card: recording consent and subject (language) for the recorder
  const roomStudentId = isStaff && activeInvitation?.status === INVITATION_STATUS.ACCEPTED ? activeInvitation.studentId : '';
  useEffect(() => {
    if (!roomStudentId) return undefined;
    let alive = true;
    Promise.resolve().then(() => studentRepository.getById(roomStudentId))
      .then((student) => { if (alive) setRoomStudent(student || null); })
      .catch(() => { if (alive) setRoomStudent(null); });
    return () => { alive = false; };
  }, [roomStudentId, studentRepository]);

  // the learner left the room herself (her „Lahku” button): she is not taken back into it (see the return below)
  const leftByChoice = useRef(false);
  const leaveRoom = () => { leftByChoice.current = true; setSearchParams({}, { replace: true }); };
  // a teacher who stepped out of a running lesson (accepted in the last 6 hours, not closed) can go straight back
  const resumable = !activeInvitation
    ? normalizedInvitations.filter((item) => item.status === INVITATION_STATUS.ACCEPTED && now - (timestampMillis(item.respondedAt) || timestampMillis(item.createdAt)) < 6 * 3600_000)
      .sort((a, b) => (timestampMillis(b.respondedAt) || 0) - (timestampMillis(a.respondedAt) || 0))[0]
    : null;
  // the parent's session in the child's room: the child's name, no pet of the parent's own (RoomPet)
  const roomUser = isParent && activeInvitation ? { ...user, displayName: activeInvitation.studentName, actingParent: true } : user;
  const roomProps = (role) => ({
    invitation: activeInvitation,
    role,
    user: role === 'student' ? roomUser : user,
    student: role === 'teacher' ? roomStudent : null,
    callProps,
    boardService,
    messagesRepository,
    library: libraryRepository,
    worksheetProps,
    recordingService,
    streams: callStreams,
    onLeave: leaveRoom,
    // the room's „Tunni lõpp” drawer already asked (and saved the summary); other callers still confirm
    onEndLesson: async (options = {}) => { if (options.confirmed || (await askConfirm('Lõpetada tund? Tunniruum suletakse mõlemale ja kalendris avaneb tund märkimiseks.'))) closeRoom(options.endMark || ''); },
    ending: saving === 'close',
  });
  const worksheetProps = { ...(worksheetHomework ? { homework: worksheetHomework } : {}), ...(worksheetLibrary ? { library: worksheetLibrary } : {}) };
  const callProps = {
    onMediaStreams: setCallStreams,
    invitation: activeInvitation,
    user,
    signalService: callSignalService,
    presenceService: callPresenceService,
    ...(callMediaDevices ? { mediaDevices: callMediaDevices } : {}),
    ...(callPeerFactory ? { peerFactory: callPeerFactory } : {}),
  };

  // Why a learner's lesson room closed (2026-12-07: thrown out three times, no error reported): when the room an
  // accepted invitation opened is no longer shown, or the page itself goes away while it is, a report says why.
  const studentRoomId = isStudent && streamReady && !streamError && activeInvitation?.status === INVITATION_STATUS.ACCEPTED ? activeInvitation.id : '';
  const shownRoom = useRef('');
  const lastRoom = useRef('');
  useEffect(() => {
    const was = shownRoom.current;
    shownRoom.current = studentRoomId;
    if (studentRoomId) { lastRoom.current = studentRoomId; leftByChoice.current = false; }
    if (!was || was === studentRoomId) return;
    const before = allInvitations.find((item) => item.id === was);
    if (before && [INVITATION_STATUS.CLOSED, INVITATION_STATUS.CANCELLED].includes(before.status)) return;
    // her own „Lahku” is no error (2026-12-15: 11 of these reports in a week were „route lost ?invitation” — the
    // button clears the address on purpose, so the real losses were hidden among them)
    if (leftByChoice.current && !invitationId) return;
    clientErrors.report('call', `student room closed (${roomExitReason({ before, now: activeInvitation, streamError, routeId: invitationId })})`);
  }, [studentRoomId]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => {
    if (shownRoom.current) clientErrors.report('call', `student room closed (page left → ${globalThis.location?.pathname || '?'})`);
  }, []);
  // 2026-12-08: the reports showed „route lost ?invitation” — the address lost the room's id while the lesson went on,
  // and the learner saw the „Tagasi tundi” page instead of her lesson. A room she was in on this page, still running
  // (accepted, not closed), and not left by her own button is opened again by itself.
  const resumeId = isStudent && resumable ? resumable.id : '';
  useEffect(() => {
    if (!resumeId || invitationId || !streamReady || streamError || leftByChoice.current || resumeId !== lastRoom.current) return;
    clientErrors.report('call', 'student room restored (route lost ?invitation)');
    setSearchParams({ invitation: resumeId }, { replace: true });
  }, [resumeId, invitationId, streamReady, streamError, setSearchParams]);

  const groupProps = { user, service: groupService, boardService: groupBoard, library: libraryRepository, ...(groupCallOptions ? { callOptions: groupCallOptions } : {}), ...(deviceCheck ? { deviceCheck } : {}) };
  if (isStudent) {
    if (streamReady && !streamError && activeInvitation?.status === INVITATION_STATUS.ACCEPTED && isGroupInvitation(activeInvitation)) {
      return view(<GroupRoom key={activeInvitation.roomKey} roomId={activeInvitation.roomKey} role="student" turnInvitationId={activeInvitation.id} myInvitation={activeInvitation} recordingService={recordingService} onLeave={leaveRoom} {...groupProps} />);
    }
    if (streamReady && !streamError && activeInvitation?.status === INVITATION_STATUS.ACCEPTED) return view(<LiveRoom key={activeInvitation.id} {...roomProps('student')} />);
    if (!streamReady) return <div className="page-content"><LoadingState label="Laen tunnikutset…" /></div>;
    if (isParent) {
      return <div className="page-content"><Card className="live-waiting-room">
        <div className="live-waiting-room__icon"><Video size={34} /></div>
        <h2>{resumable ? `Tund käib: ${resumable.studentName}` : 'Tund ei ole veel alanud'}</h2>
        <p>{resumable ? 'Saad tundi tagasi minna.' : 'Kui õpetaja alustab tundi, näed avalehel nuppu „Liitu tunniga”.'} <span lang="ru">{resumable ? '· можно вернуться на урок' : '· когда учитель начнёт урок, на главной появится кнопка'}</span></p>
        {streamError ? <p className="form-error" role="alert">{streamError}</p> : null}
        <div className="live-waiting-room__actions">
          {resumable ? <Button onClick={() => setSearchParams({ invitation: resumable.id }, { replace: true })}><Video size={17} /> Tagasi tundi</Button> : null}
          <Button variant="secondary" onClick={() => navigate('/parent')}>Avalehele</Button>
        </div>
      </Card></div>;
    }
    return view(<StudentWorkspace
      user={user}
      studentRepository={studentRepository}
      boardService={boardService}
      resumable={resumable}
      onResume={() => setSearchParams({ invitation: resumable.id }, { replace: true })}
      onBack={() => navigate('/')}
      error={streamError}
    />);
  }

  if (groupRoomId) {
    const acceptedInRoom = allInvitations.filter((item) => item.roomKey === groupRoomId && item.status === INVITATION_STATUS.ACCEPTED);
    const accepted = acceptedInRoom[0];
    const groupRecordings = acceptedInRoom.map((invitation) => {
      const card = studentsState.items.find((item) => item.id === invitation.studentId);
      return { invitation, consent: card ? recordingAllowed(card) : null, subject: card?.subject || '' };
    });
    return view(<GroupRoom key={groupRoomId} roomId={groupRoomId} role="teacher" turnInvitationId={accepted?.id || ''} recordings={groupRecordings} invitations={allInvitations.filter((item) => item.roomKey === groupRoomId)} recordingService={recordingService} onLeave={() => setSearchParams({}, { replace: true })} onEnd={() => setSearchParams({}, { replace: true })} {...groupProps} />);
  }

  if (activeInvitation?.status === INVITATION_STATUS.ACCEPTED) {
    return <>
      {streamError || actionError ? <div className="action-error lr-page-error" role="alert">{streamError || actionError}</div> : null}
      {/* the student's last „Seadme kontroll” (or none before his first live lesson): until the call connects; in the
          room's left column over the board, so it never covers the video windows */}
      {view(<LiveRoom key={activeInvitation.id} {...roomProps('teacher')}
        stageNotice={!callStreams.remote && deviceNoticeHidden !== activeInvitation.id ? <DeviceCheckNotice className="dcn-room" viewer={user} studentId={activeInvitation.studentId} studentUid={activeInvitation.studentUid} onClose={() => setDeviceNoticeHidden(activeInvitation.id)} {...(deviceCheck ? { service: deviceCheck } : {})} /> : null} />)}
    </>;
  }

  const pending = activeInvitation?.status === INVITATION_STATUS.PENDING ? activeInvitation : null;
  return view(<TeacherWorkspace
    user={user}
    studentsState={studentsState}
    selectedId={selectedId}
    onSelect={(id) => { setSelectedId(id); const student = studentsState.items.find((item) => item.id === id); setTitle(student?.subject || ''); }}
    title={title}
    onTitle={setTitle}
    onInvite={sendInvitation}
    inviting={saving === 'create'}
    onGuestLink={createGuestLink}
    linking={saving === 'link'}
    pending={pending}
    onCancel={cancel}
    cancelling={saving === 'cancel'}
    resumable={resumable}
    onResume={() => setSearchParams({ invitation: resumable.id }, { replace: true })}
    onBack={() => navigate('/')}
    error={streamError || actionError}
    boardService={boardService}
    library={libraryRepository}
    groupIds={groupIds}
    onToggleGroup={(id) => setGroupIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : current.length >= MAX_GROUP_STUDENTS ? current : [...current, id]))}
    onInviteGroup={inviteGroup}
    invitingGroup={saving === 'group'}
    openGroups={openGroups}
    onOpenGroup={(id) => setSearchParams({ group: id }, { replace: true })}
  />);
}
