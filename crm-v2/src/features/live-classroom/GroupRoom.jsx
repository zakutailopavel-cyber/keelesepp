import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { ArrowLeft, ClipboardList, Columns2, Drama, LibraryBig, Rows2, MessageSquare, Mic, MicOff, MoreHorizontal, Phone, PhoneOff, Redo2, Send, Sparkles, Timer, Undo2, Users, Video, VideoOff, X } from 'lucide-react';
import { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { lazyComponent } from '../../app/lazyComponent.js';
import { LoadingState } from '../../components/ui/index.js';
import RoomPartBoundary from './RoomPartBoundary.jsx';
import GroupLessonLayer from './GroupLessonLayer.jsx';
import EndScreen from './EndScreen.jsx';
import { useGroupSheets } from './useGroupSheets.js';
import { groupSheets } from './groupMatrix.js';
import { RoomWorksheetContent } from '../worksheet-studio/RoomWorksheetPanel.jsx';
import { holdReloads } from '../../app/staleBuild.js';
import { CountdownBadge, CountdownControls } from './CountdownTimer.jsx';
import { useCountdown } from './useCountdown.js';
import { QuickPollCard, QuickPollPanel } from './QuickPoll.jsx';
import { useQuickPoll } from './useQuickPoll.js';
import Rollimang from './rollimang/Rollimang.jsx';
import { useRollimang } from './rollimang/useRollimang.js';
import { pageSelectionText } from '../board/selectionText.js';
import { saveGroupBoardCopies } from './groupBoardCopies.js';
import StudentBoard from '../board/StudentBoard.jsx';
import { imageSize } from '../board/boardModel.js';
import { groupBoardService } from '../../services/firebase/studentBoard.js';
import { liveGroupRoomsService } from '../../services/firebase/liveGroupRooms.js';
import MaterialsPanel from './MaterialsPanel.jsx';
import { fileKind } from './roomMaterials.js';
import { useGroupCall } from './useGroupCall.js';
import RoomRecorder from '../lesson-recording/RoomRecorder.jsx';
import RecordingIndicator from '../lesson-recording/RecordingIndicator.jsx';
import { transcriberLabel, useTranscriberStatus } from '../lesson-recording/transcriberStatus.js';
import LessonPlanPanel, { AttendanceList, LessonPlanPill } from './LessonPlanPanel.jsx';
import { useLessonPlan } from './useLessonPlan.js';
import { defaultPlanSteps } from './lessonPlan.js';
import { timestampMillis } from './invitationModel.js';
import FloatingWindow, { FloatingLayer } from './FloatingWindow.jsx';
import { stripCols, stripHeight } from './floatingLayout.js';
import MomentButton from './MomentButton.jsx';
import GroupTalkMeter from './GroupTalkMeter.jsx';
import GroupLessonHints from './GroupLessonHints.jsx';
import GroupDeviceCheckNotice from '../device-check/GroupDeviceCheckNotice.jsx';
import { groupRoomFoldSteps, useTopBarFit } from './topBarFit.js';
import './liveRoom.css';
import './teacherSidePanel.css';
import './liveLayers.css';
import './groupLayers.css';

// the teacher's sheet picker of a group („Tööleht kõigile”): its own chunk, loaded when the teacher opens it
const RoomWorksheetPicker = lazyComponent(() => import('../worksheet-studio/RoomWorksheetPanel.jsx').then((mod) => ({ default: mod.RoomWorksheetPicker })));

// the group's video tiles in one movable strip (owner 2026-11-04): a column on the right by default, or a row
const ORIENTATION_KEY = 'keelesepp.liveGroupStrip';
const readOrientation = () => { try { return globalThis.localStorage?.getItem(ORIENTATION_KEY) === 'row' ? 'row' : 'column'; } catch { return 'column'; } };
// the layer lies between the page tab bar and the tool dock (as in the 1:1 room), so the strip never covers them
const FLOAT_INSET = Object.freeze({ top: 52, bottom: 66 });
const columnDefault = (bounds) => ({ ax: 'right', ay: 'top', dx: 14, dy: 4, w: bounds.w < 700 ? 96 : 180, min: false });
// 5+ people: the column holds two tiles side by side, so it starts wider
const gridDefault = (bounds) => ({ ax: 'right', ay: 'top', dx: 14, dy: 4, w: bounds.w < 700 ? 180 : 300, min: false });
const rowDefault = (bounds) => ({ ax: 'left', ay: 'bottom', dx: 14, dy: 4, w: Math.min(bounds.w - 28, 760), min: false });

function RemoteTile({ tile }) {
  const ref = useRef(null);
  // phones block a video with sound until a tap: then the tile offers one
  const [needsPlay, setNeedsPlay] = useState(false);
  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    video.srcObject = tile.stream || null;
    const played = tile.stream ? video.play?.() : null;
    if (played?.catch) played.then(() => setNeedsPlay(false)).catch((error) => { if (error?.name === 'NotAllowedError') setNeedsPlay(true); });
  }, [tile.stream]);
  return <figure className={`lr-tile lg-tile ${tile.stream ? 'is-live' : ''}`}>
    <video ref={ref} autoPlay playsInline />
    {needsPlay ? <button type="button" className="lr-tap-play" onClick={() => ref.current?.play?.().then(() => setNeedsPlay(false)).catch(() => {})}>▶ Puuduta<span>Нажмите</span></button> : null}
    {!tile.stream ? <span className="lr-tile__avatar" aria-hidden="true">{String(tile.name || '?').charAt(0).toUpperCase()}</span> : null}
    <figcaption><span>{tile.name}</span><small>{tile.stream ? '' : tile.online ? ' · võrgus' : ' · pole võrgus'}</small></figcaption>
  </figure>;
}

function GroupChat({ messages, me, closed, onSend }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const listRef = useRef(null);
  useEffect(() => { listRef.current?.scrollTo?.({ top: listRef.current.scrollHeight }); }, [messages.length]);
  const send = async (event) => {
    event.preventDefault();
    if (!text.trim()) return;
    setError('');
    try { await onSend(text); setText(''); } catch (nextError) { setError(nextError?.message || 'Sõnumit ei saanud saata.'); }
  };
  return <div className="lr-chat">
    <div className="lr-chat__list" ref={listRef}>
      {messages.slice(-100).map((message) => <div key={message.id} className={`lr-chat__msg ${message.fromUid === me ? 'is-mine' : ''}`}><small>{message.fromName}</small><p>{message.text}</p></div>)}
      {!messages.length ? <p className="lr-muted">Grupi vestlus: kõik tunnis osalejad näevad sõnumeid.</p> : null}
    </div>
    {error ? <p className="lr-error" role="alert">{error}</p> : null}
    {closed ? <p className="lr-muted">Tund on lõppenud — vestlus jääb lugemiseks.</p> : <form className="lr-chat__form" onSubmit={send}>
      <input aria-label="Sõnum" placeholder="Kirjuta sõnum…" value={text} maxLength={2000} onChange={(event) => setText(event.target.value)} />
      <button type="submit" className="lr-icon" aria-label="Saada" disabled={!text.trim()}><Send size={17} /></button>
    </form>}
  </div>;
}

/**
 * A group lesson (owner, 2026-10-04): a teacher and up to 8 students (4 until 2026-12-20) on one group board, everyone sees everyone
 * (WebRTC mesh). The group board stays after the lesson; each student keeps their own board as well.
 */
export default function GroupRoom({
  roomId, role, user, onLeave, onEnd, turnInvitationId = '', service = liveGroupRoomsService, boardService = groupBoardService,
  library, callOptions = {}, recordings = [], myInvitation = null, recordingService, invitations = [], planService, countdownService, pollService, boardCopies,
  momentsService, deviceCheck, gameService, homework, sheetLibrary, wordsService,
}) {
  const teacher = role === 'teacher';
  // no page reload during the lesson (staleBuild.js): it would drop the call
  useEffect(() => holdReloads(), []);
  const [room, setRoom] = useState(null);
  const [error, setError] = useState('');
  const [panel, setPanel] = useState('');
  const [notice, setNotice] = useState('');
  const [history, setHistory] = useState({ canUndo: false, canRedo: false });
  const boardRef = useRef(null);
  useEffect(() => {
    try { return service.subscribe(roomId, setRoom, (nextError) => setError(nextError?.message || 'Grupitundi ei saanud avada.')); } catch (nextError) { globalThis.queueMicrotask(() => setError(nextError?.message || 'Grupitundi ei saanud avada.')); return undefined; }
  }, [roomId, service]);
  const call = useGroupCall({ room, role, user, turnInvitationId, service, ...callOptions });
  const [messages, setMessages] = useState([]);
  const transcriber = useTranscriberStatus({ ...(recordingService ? { service: recordingService } : {}), enabled: Boolean(teacher) });
  const [seen, setSeen] = useState(null);
  useEffect(() => {
    if (!service.subscribeMessages) return undefined;
    try {
      return service.subscribeMessages(roomId, (items) => { setMessages(items); setSeen((count) => (count === null ? items.length : count)); }, () => {});
    } catch { return undefined; }
  }, [roomId, service]);
  useEffect(() => { if (panel === 'chat') setSeen(messages.length); }, [messages.length, panel]);
  const unread = panel === 'chat' ? 0 : messages.slice(seen ?? messages.length).filter((message) => message.fromUid !== user.uid).length;
  const myName = teacher ? room?.teacherName : (room?.members || []).find((member) => member.studentUid === user.uid)?.studentName;
  const closed = room?.status === 'closed';
  // the teacher's countdown on the group room doc (`countdown`): every member reads it, only the teacher sets it
  const timer = useCountdown({ kind: 'group', id: roomId, user, teacher, enabled: Boolean(room) && !closed, ...(countdownService ? { service: countdownService } : {}) });
  // „Kiirküsimus” (livePolls/group_{roomId}): every member answers on a card, the teacher sees who answered what
  const members = useMemo(() => room?.members || [], [room]);
  const memberNames = useMemo(() => Object.fromEntries(members.map((member) => [member.studentUid, member.studentName])), [members]);
  const quick = useQuickPoll({
    kind: 'group', roomId, user, teacher, enabled: Boolean(room) && !closed, participantUids: room?.memberUids || [], timer,
    studentIdOf: (uid) => members.find((member) => member.studentUid === uid)?.studentId || '',
    ...(pollService ? { service: pollService } : {}),
  });
  // „Rollimäng” (liveGames/{roomId}): Maffia over the board; a student's screen gets only his own role
  const rm = useRollimang({ roomId, user, teacher, enabled: Boolean(room) && !closed, playerUids: room?.memberUids || [], timer, ...(gameService ? { service: gameService } : {}) });
  const gameLive = Boolean(rm.game && !['off', 'setup'].includes(rm.game.phase));
  const [gameOpen, setGameOpen] = useState(false);
  // a student's game screen opens by itself at every new phase; „Tahvel” hides it until the next one
  const [gameHiddenAt, setGameHiddenAt] = useState('');
  const gamePhaseKey = rm.game ? `${rm.game.game}:${rm.game.round}:${rm.game.phase}` : '';
  const gameShown = !closed && (teacher ? gameOpen : gameLive && gameHiddenAt !== gamePhaseKey);
  // -- the teacher's lesson plan and the members' attendance (liveLessonPlans/{roomId}, staff-only) --
  const defaultSteps = useMemo(() => defaultPlanSteps({ minutes: 60 }), []);
  const [presence, setPresence] = useState([]);
  useEffect(() => {
    if (!teacher || !service.subscribePresence) return undefined;
    try { return service.subscribePresence(roomId, setPresence, () => {}); } catch { return undefined; }
  }, [teacher, roomId, service]);
  const participants = (room?.members || []).map((member) => {
    const invitation = invitations.find((item) => item.studentId === member.studentId && item.status === 'accepted');
    const seen = presence.find((item) => item.uid === member.studentUid);
    return { studentId: member.studentId, name: member.studentName, joinedAt: invitation?.respondedAt || null, online: Boolean(seen?.online) };
  });
  // the clock starts by itself when the first member is in the room now (a fresh heartbeat — a closed tab can leave
  // `online: true` behind; useGroupCall beats every 20 s)
  const studentHere = (room?.members || []).some((member) => presence.some((item) => item.uid === member.studentUid && item.online
    && Date.now() - (Date.parse(String(item.lastSeenIso || '')) || 0) < 90_000));
  const planState = useLessonPlan({ roomKey: roomId, kind: 'group', user, enabled: teacher, defaultSteps, studentHere, ...(planService ? { service: planService } : {}) });
  const roomStart = timestampMillis(room?.createdAt) || 0;
  // recording (teacher): one recording per student — the teacher's microphone + that student's audio — on the
  // student's own invitation, so each student gets their own lesson analysis (consent from the student card)
  const [recState, setRecState] = useState({});
  const recordingCount = Object.values(recState).filter((item) => item?.recording).length;
  // „Hetk” (teacher): one press marks the moment for every student in the lesson, each on his own invitation and,
  // while his recording runs, at its place in it (so each student's lesson analysis plays it)
  const momentTargets = useMemo(() => invitations.filter((item) => item.status === 'accepted').map((invitation) => {
    const rec = recState[invitation.id];
    return { invitation, recording: rec?.recording && rec.recordingId ? { id: rec.recordingId, t0: rec.t0 } : null };
  }), [invitations, recState]);
  // the members' invitations into this room: „Täna harjutada” skips this lesson's own (unfinished) analysis
  const hintMembers = members.map((member) => ({ studentId: member.studentId, name: member.studentName, invitationId: invitations.find((item) => item.studentId === member.studentId)?.id || '' }));
  const [deviceNoticeHidden, setDeviceNoticeHidden] = useState(false);
  const anyoneConnected = call.tiles.some((tile) => tile.stream);

  // -- the group's sheets (owner 2026-12-21: layers for group lessons too): each member fills his own copy
  // (worksheetAssignments, liveRoomKey = this room); the teacher reads every member's copy, a student only his own --
  const myStudentId = members.find((member) => member.studentUid === user.uid)?.studentId || '';
  const sheetIds = useMemo(() => (teacher ? members.map((member) => member.studentId) : [myStudentId]), [teacher, members, myStudentId]);
  const groupSheetState = useGroupSheets({ roomId, studentIds: sheetIds, enabled: Boolean(room), ...(homework ? { homework } : {}) });
  const roomSheets = useMemo(() => groupSheets(groupSheetState.byStudent), [groupSheetState.byStudent]);
  const [sheetKey, setSheetKey] = useState('');
  const currentSheet = roomSheets.find((item) => item.key === sheetKey) || roomSheets[0] || null;
  // whose copy the teacher sees on the board (a name in the matrix); the first member with a copy until one is picked
  const [watching, setWatching] = useState('');
  const matrixMembers = useMemo(() => members.map((member) => ({ studentId: member.studentId, name: member.studentName })), [members]);
  const boardSheets = useMemo(() => roomSheets.map((item) => {
    const mine = teacher ? item.copies[watching] || matrixMembers.map((member) => item.copies[member.studentId]).find(Boolean) : item.copies[myStudentId];
    if (!mine) return null;
    return { id: `grp-${item.key}`, title: item.key, legacyTitle: item.key,
      content: <RoomWorksheetContent key={mine.id} current={mine} role={role} {...(homework ? { homework } : {})} /> };
  }).filter(Boolean), [roomSheets, teacher, watching, matrixMembers, myStudentId, role, homework]);
  // a new sheet becomes the matrix's sheet (the newest is first)
  const newestKey = roomSheets[0]?.key || '';
  useEffect(() => { if (newestKey) setSheetKey(newestKey); }, [newestKey]);

  // the layered group lesson (teacher, desktop / tablet): Kiht 1 „Tund” on the right, the room's tools behind „⋯ Rohkem”
  // (Kiht 2), the lesson's end on one screen (Kiht 3). Phones and students keep the room as it was.
  const [wide, setWide] = useState(() => Boolean(globalThis.matchMedia?.('(min-width: 761px)').matches));
  useEffect(() => {
    const query = globalThis.matchMedia?.('(min-width: 761px)');
    if (!query) return undefined;
    const change = () => setWide(query.matches);
    query.addEventListener?.('change', change);
    return () => query.removeEventListener?.('change', change);
  }, []);
  const layered = teacher && wide && !closed;
  const layerShown = layered && !panel;
  const [videoOpen, setVideoOpen] = useState(true);
  // the strip and the floating window hold different <video> elements: the own picture follows the one on screen
  useEffect(() => {
    const video = call.localVideoRef.current;
    if (video && call.localStream && video.srcObject !== call.localStream) video.srcObject = call.localStream;
  }, [layered, call.localStream, call.localVideoRef]);
  const explainOnBoard = useCallback(async (text) => {
    const id = await boardRef.current?.insertNote?.(text);
    if (!id) throw new Error('Tahvlile ei saanud kirjutada.');
    setNotice('Selgitus on tahvlil.');
  }, []);

  const place = async (file) => {
    const kind = fileKind(file);
    const size = kind === 'image' ? await imageSize(file.url) : { width: 1000, height: 1414 };
    const id = await boardRef.current?.insertFile({ url: file.url, name: file.name, kind, storagePath: file.storagePath || '', ...size });
    if (id) { setNotice(`„${file.name || 'Materjal'}” on tahvlil.`); setPanel(''); }
  };
  const [orientation, setOrientation] = useState(readOrientation);
  const flip = () => setOrientation((current) => {
    const next = current === 'row' ? 'column' : 'row';
    try { globalThis.localStorage?.setItem(ORIENTATION_KEY, next); } catch { /* private mode */ }
    return next;
  });
  const tileCount = 1 + call.tiles.length;
  const row = orientation === 'row';
  const grid = stripCols(tileCount, row) === 2;
  const heightFor = useCallback((w) => stripHeight(tileCount, row)(w), [tileCount, row]);
  const presets = row ? { s: 90 * tileCount, m: 150 * tileCount, l: 230 * tileCount } : grid ? { s: 220, m: 300, l: 440 } : { s: 120, m: 180, l: 280 };

  const end = async () => {
    if (!(await askConfirm('Lõpetada grupitund? Ruum suletakse kõigile, grupi tahvel jääb alles ja iga õpilane saab selle koopia („Tunni tahvlid”).'))) return;
    // „Tunni tahvlid”: a read-only copy of the group board on every member's own board
    try {
      await saveGroupBoardCopies({ roomId, room, user, boardService, ...(boardCopies ? { copies: boardCopies } : {}) });
    } catch (nextError) {
      if (!(await askConfirm(`${nextError?.message || 'Tahvli koopiat ei saanud salvestada.'} Lõpetada tund ikkagi (õpilased koopiat ei saa)?`))) return;
    }
    call.hangUp();
    try { await service.close(roomId); onEnd?.(); } catch (nextError) { setError(nextError?.message || 'Tundi ei saanud lõpetada.'); }
  };

  // one row in the top bar; what does not fit folds into „⋯” (topBarFit.js)
  const headerRef = useRef(null);
  const [menu, setMenu] = useState(false);
  const foldSteps = useMemo(() => groupRoomFoldSteps({ teacher, closed }), [teacher, closed]);
  const fitFold = useTopBarFit(headerRef, foldSteps, [call.hasLocalMedia, recordingCount > 0, transcriber.known && !transcriber.online].map(Number).join(''));
  // the layered room keeps only the lesson's essentials in the bar: everything that can fold lives in „⋯ Rohkem”
  const fold = useMemo(() => (layered ? new Set(foldSteps) : fitFold), [layered, foldSteps, fitFold]);
  const folded = (name) => fold.has(name);
  const menuItems = [...fold].filter((name) => name !== 'labels');
  const pick = (name) => { setMenu(false); setPanel(panel === name ? '' : name); };

  // the video tiles: in the floating window (phone, student, old room) or in the layer's strip (layered teacher)
  const videoTiles = <>
    <figure className={`lr-tile lr-tile--self lg-tile ${call.hasLocalMedia ? 'is-live' : ''}`}>
      <video ref={call.localVideoRef} autoPlay playsInline muted />
      {!call.hasLocalMedia ? <span className="lr-tile__avatar" aria-hidden="true">{String(user.displayName || '?').charAt(0).toUpperCase()}</span> : null}
      <figcaption><span>Sina</span></figcaption>
    </figure>
    {call.tiles.map((tile) => <RemoteTile key={tile.uid} tile={tile} />)}
  </>;

  return (
    <div className="lr lg" role="region" aria-label="Grupitund">
      <header className={`lr-top ${folded('labels') ? 'is-compact' : ''}`} ref={headerRef}>
        <div className="lr-top__group lr-top__left">
          <button type="button" className="lr-icon" aria-label="Lahku tunniruumist" onClick={() => { call.hangUp(); onLeave?.(); }}><ArrowLeft size={19} /></button>
          <div className="lr-title"><strong>{room?.title || 'Grupitund'}</strong><small><Users size={12} aria-hidden="true" /> {room ? `${room.teacherName} + ${(room.members || []).map((m) => m.studentName).join(', ')}` : 'Laen…'}</small></div>
          {!closed && !folded('history') ? <>
            <button type="button" aria-label="Võta tagasi" className="lr-icon" disabled={!history.canUndo} onClick={() => boardRef.current?.undo()}><Undo2 size={18} /></button>
            <button type="button" aria-label="Tee uuesti" className="lr-icon" disabled={!history.canRedo} onClick={() => boardRef.current?.redo()}><Redo2 size={18} /></button>
          </> : null}
        </div>
        <div className="lr-top__group lr-top__center">
          {!teacher && myInvitation ? <RecordingIndicator invitation={myInvitation} user={user} stream={call.localStream || null} {...(recordingService ? { service: recordingService } : {})} /> : null}
          {closed ? <span className="lr-pill">Tund on lõppenud — grupi tahvel jääb alles</span> : call.hasLocalMedia ? <>
            <button type="button" className={`lr-icon ${call.audioEnabled ? '' : 'is-active'}`} aria-label={call.audioEnabled ? 'Lülita mikrofon välja' : 'Lülita mikrofon sisse'} onClick={call.toggleAudio}>{call.audioEnabled ? <Mic size={18} /> : <MicOff size={18} />}</button>
            <button type="button" className={`lr-icon ${call.videoEnabled ? '' : 'is-active'}`} aria-label={call.videoEnabled ? 'Lülita kaamera välja' : 'Lülita kaamera sisse'} onClick={call.toggleVideo}>{call.videoEnabled ? <Video size={18} /> : <VideoOff size={18} />}</button>
            <button type="button" className="lr-icon is-danger" aria-label="Lõpeta kõne" onClick={call.hangUp}><PhoneOff size={19} /></button>
          </> : <button type="button" className="lr-call-start" disabled={call.busy || !room} onClick={call.start}><Phone size={17} /> {teacher ? 'Alusta kõnet' : 'Liitu kõnega'}</button>}
        </div>
        <div className="lr-top__group lr-top__right">
          {layered ? <button type="button" aria-label="Rohkem" title="Kõik tööriistad" className={`lr-more-text ${menu ? 'is-active' : ''}`} aria-expanded={menu} onClick={() => setMenu(!menu)}><MoreHorizontal size={18} aria-hidden="true" />Rohkem{unread ? <span className="lr-badge">{unread}</span> : null}</button>
            : menuItems.length ? <button type="button" className={`lr-icon ${menu ? 'is-active' : ''}`} aria-label="Rohkem" title="Rohkem" aria-expanded={menu} onClick={() => setMenu(!menu)}><MoreHorizontal size={19} /></button> : null}
          {!folded('chat') ? <button type="button" className={`lr-icon ${panel === 'chat' ? 'is-active' : ''}`} aria-label="Vestlus" title="Vestlus" onClick={() => setPanel(panel === 'chat' ? '' : 'chat')}><MessageSquare size={18} />{unread ? <span className="lr-badge">{unread}</span> : null}</button> : null}
          {teacher && !closed && !folded('timer') ? <button type="button" className={`lr-icon ${panel === 'timer' || timer.active ? 'is-active' : ''}`} aria-label="Taimer" title="Taimer" onClick={() => setPanel(panel === 'timer' ? '' : 'timer')}><Timer size={18} /></button> : null}
          {teacher && !closed && !folded('poll') ? <button type="button" className={`lr-icon ${panel === 'poll' || (quick.poll && quick.poll.status !== 'closed') ? 'is-active' : ''}`} aria-label="Kiirküsimus" title="Kiirküsimus" onClick={() => setPanel(panel === 'poll' ? '' : 'poll')}><Sparkles size={18} /></button> : null}
          {teacher && !closed && !folded('game') ? <button type="button" className={`lr-icon ${gameOpen || gameLive ? 'is-active' : ''}`} aria-label="Rollimäng" title="Rollimäng (Maffia, Punker)" onClick={() => setGameOpen(!gameOpen)}><Drama size={18} /></button> : null}
          {!teacher && !closed && gameLive && !gameShown ? <button type="button" className="lr-text-btn is-active" onClick={() => setGameHiddenAt('')}><Drama size={17} /><span className="lr-label">Mäng</span></button> : null}
          {teacher && !closed && !folded('materials') ? <button type="button" aria-label="Materjalid" title="Materjalid" className={`lr-text-btn ${panel === 'materials' ? 'is-active' : ''}`} onClick={() => setPanel(panel === 'materials' ? '' : 'materials')}><LibraryBig size={17} /><span className="lr-label">Materjalid</span></button> : null}
          {teacher && recordingCount ? <span className="lr-pill lr-rec" role="status"><span className="lr-rec__dot" aria-hidden="true" />Salvestan ({recordingCount})</span> : null}
          {teacher && recordingCount && transcriber.known && !transcriber.online ? <span className="lr-pill lr-rec is-off" title={transcriberLabel(transcriber)}>Mac ei transkribeeri</span> : null}
          {teacher && !closed ? <MomentButton targets={momentTargets} groupRoomId={roomId} user={user} {...(momentsService ? { service: momentsService } : {})} /> : null}
          {teacher && !closed ? <GroupTalkMeter local={call.localStream} remotes={call.tiles} members={members.map((member) => ({ id: member.studentUid, name: member.studentName }))} /> : null}
          {teacher && !folded('plan') ? <LessonPlanPill clock={planState.clock} active={panel === 'plan'} onClick={() => setPanel(panel === 'plan' ? '' : 'plan')} /> : null}
          {teacher && !closed ? <button type="button" className={layered ? 'lr-end lr-end--brand' : 'lr-text-btn is-danger'} onClick={layered ? () => { setMenu(false); setPanel('end'); } : end}>Lõpeta tund</button> : null}
        </div>
        {menu && (menuItems.length || layered) ? <div className="lr-menu" role="menu" aria-label="Rohkem">
          {layered ? <button type="button" role="menuitem" onClick={() => pick('sheet')}><ClipboardList size={16} aria-hidden="true" /> Tööleht kõigile</button> : null}
          {folded('history') && !closed ? <>
            <button type="button" role="menuitem" disabled={!history.canUndo} onClick={() => { setMenu(false); boardRef.current?.undo(); }}><Undo2 size={16} aria-hidden="true" /> Võta tagasi</button>
            <button type="button" role="menuitem" disabled={!history.canRedo} onClick={() => { setMenu(false); boardRef.current?.redo(); }}><Redo2 size={16} aria-hidden="true" /> Tee uuesti</button>
          </> : null}
          {folded('chat') ? <button type="button" role="menuitem" onClick={() => pick('chat')}><MessageSquare size={16} aria-hidden="true" /> Vestlus{unread ? ` (${unread} uut)` : ''}</button> : null}
          {teacher && folded('plan') ? <button type="button" role="menuitem" onClick={() => pick('plan')}>Tunniplaan ja kohalolu</button> : null}
          {teacher && !closed && folded('timer') ? <button type="button" role="menuitem" onClick={() => pick('timer')}><Timer size={16} aria-hidden="true" /> Taimer{timer.active ? ' · käib' : ''}</button> : null}
          {teacher && !closed && folded('poll') ? <button type="button" role="menuitem" onClick={() => pick('poll')}><Sparkles size={16} aria-hidden="true" /> Kiirküsimus</button> : null}
          {teacher && !closed && folded('game') ? <button type="button" role="menuitem" onClick={() => { setMenu(false); setGameOpen(!gameOpen); }}><Drama size={16} aria-hidden="true" /> Rollimäng</button> : null}
          {teacher && !closed && folded('materials') ? <button type="button" role="menuitem" onClick={() => pick('materials')}><LibraryBig size={16} aria-hidden="true" /> Materjalid</button> : null}
        </div> : null}
      </header>
      {teacher && !closed ? <div hidden aria-hidden="true">{recordings.map((item) => {
        const tile = call.tiles.find((candidate) => candidate.uid === item.invitation.studentUid);
        return <RoomRecorder key={item.invitation.id} auto invitation={item.invitation} user={user} consent={item.consent} subject={item.subject || ''}
          streams={{ local: call.localStream, remote: tile?.stream || null }}
          onStateChange={(state) => setRecState((current) => (current[item.invitation.id]?.recording === state.recording ? current : { ...current, [item.invitation.id]: state }))}
          {...(recordingService ? { service: recordingService } : {})} />;
      })}</div> : null}
      {/* the members' last „Seadme kontroll” (fail / warn / none saved): until someone's video is connected */}
      {error || call.error ? <p className="lr-toast lr-toast--error" role="alert">{error || call.error}</p> : null}
      {notice ? <p className="lr-toast" role="status">{notice}</p> : null}
      <div className={`lr-body lr-body--float${layered ? ' has-layer' : ''}`}>
        <main className="lr-stage">
          <StudentBoard studentId={roomId} user={user} staff={teacher} variant="room" controllerRef={boardRef} onHistoryChange={setHistory} newPageTitle={room?.title || 'Grupitund'} service={boardService}
            {...(boardSheets.length ? { worksheets: boardSheets } : {})} />
          {/* the left column over the board (as in the 1:1 room): countdown, device warning, „Täna harjutada” */}
          <div className="lr-stack">
            {!closed ? <CountdownBadge timer={timer} /> : null}
            {teacher && !closed && !anyoneConnected && !deviceNoticeHidden && members.length ? <GroupDeviceCheckNotice className="dcn-room" viewer={user}
              students={members.map((member) => ({ studentId: member.studentId, studentUid: member.studentUid, name: member.studentName }))}
              onClose={() => setDeviceNoticeHidden(true)} {...(deviceCheck ? { service: deviceCheck } : {})} /> : null}
            {teacher && !closed && !layerShown ? <GroupLessonHints members={hintMembers} user={user} {...(recordingService ? { service: recordingService } : {})} /> : null}
          </div>
          {!teacher && !closed ? <QuickPollCard quick={quick} timer={timer} /> : null}
          {gameShown ? <Rollimang rm={rm} teacher={teacher} user={user} room={room} timer={timer} onHide={() => (teacher ? setGameOpen(false) : setGameHiddenAt(gamePhaseKey))} /> : null}
        </main>
        {panel === 'end' && layered ? <EndScreen planState={planState} participants={participants} startMs={roomStart} summary={`${members.length} õpilast · ${roomSheets.length} ${roomSheets.length === 1 ? 'leht' : 'lehte'}`}
          onBack={() => setPanel('')} onHomework={() => setPanel('sheet')}
          renderEnd={({ done }) => <div className="lg-end">
            <section className="lg-end__col" aria-label="Mis tehti"><h3>1 · Mis tehti</h3>{done}
              <p className="vw-muted">Rühma lehed: {roomSheets.length ? roomSheets.map((item) => item.title).join(', ') : 'tunnis lehte ei olnud'}.</p></section>
            <section className="lg-end__col" aria-label="Kohalolu"><h3>2 · Kohalolu kõigile</h3><AttendanceList planState={planState} participants={participants} startMs={roomStart} />
              <p className="vw-muted">Grupiruum ei ole kalendri grupitunniga seotud: märked jäävad tunniplaani. Kalendri kohalolu märgi grupi tunnis kalendris.</p>
              <button type="button" className="ll-btn is-primary lg-end__close" onClick={end}>Lõpeta tund kõigile</button></section>
          </div>} /> : null}
        {layered ? <div className="lg-right">
          {/* the group's video in layer 1 (coordinator 2026-12-21): a compact strip above „Praegu”, never over the sheet */}
          <section className={`lg-vdock${videoOpen ? '' : ' is-closed'}`} aria-label="Grupi video">
            <button type="button" className="lg-vdock__toggle" aria-expanded={videoOpen} onClick={() => setVideoOpen(!videoOpen)}>{videoOpen ? '▾' : '▸'} Video ({tileCount})</button>
            <div className="lg-vdock__row" hidden={!videoOpen}>{videoTiles}</div>
          </section>
          {!panel ? <section className="lg-layer-panel" aria-label="Õpetaja paneel">
            <header className="lg-layer-panel__head"><h2>Tund</h2>
              <button type="button" className="lr-tpanel__more" onClick={() => setMenu(true)}>⋯ Rohkem</button>
            </header>
            <div className="lg-layer-panel__body" role="region" aria-label="Tund praegu">
              <GroupLessonLayer planState={planState} sheets={roomSheets} sheetKey={currentSheet?.key || ''} onSheet={setSheetKey} members={matrixMembers}
                watching={watching || matrixMembers.find((member) => currentSheet?.copies[member.studentId])?.studentId || ''} onWatch={setWatching} user={user}
                onExplain={explainOnBoard} onAddSheet={() => setPanel('sheet')} onMore={() => setMenu(true)} onEnd={() => setPanel('end')} {...(wordsService ? { words: wordsService } : {})} />
              {groupSheetState.error ? <p className="lr-error" role="alert">{groupSheetState.error}</p> : null}
            </div>
          </section> : null}
          <aside className={`lr-side lg-side ${panel && panel !== 'end' ? 'has-drawer' : ''}`} aria-label="Paneelid">
            {panel === 'sheet' && teacher ? <section className="lr-drawer lr-drawer--wide" aria-label="Tööleht kõigile">
              <header><strong>Tööleht kõigile</strong><button type="button" className="lr-icon" aria-label="Sulge" onClick={() => setPanel('')}><X size={18} /></button></header>
              <div className="lr-drawer__body"><p className="lr-muted">Iga õpilane saab oma koopia (ka tema ajalukku); „Tund” näitab kõigi vastuseid.</p>
                <RoomPartBoundary label="Töölehe valikut"><Suspense fallback={<LoadingState label="Laen…" />}>
                  <RoomWorksheetPicker studentId={members[0]?.studentId || ''} studentName={members[0]?.studentName || ''} students={members.map((member) => ({ id: member.studentId, name: member.studentName }))}
                    roomKey={roomId} note={room?.title ? `Grupitund: ${room.title}` : 'Grupitund'} user={user} {...(homework ? { homework } : {})} {...(sheetLibrary ? { library: sheetLibrary } : {})}
                    onOpened={() => { setNotice('Tööleht on kõigil.'); setPanel(''); }} />
                </Suspense></RoomPartBoundary></div>
            </section> : null}
            {panel === 'chat' ? <section className="lr-drawer" aria-label="Vestlus">
              <header><strong>Vestlus</strong><button type="button" className="lr-icon" aria-label="Sulge vestlus" onClick={() => setPanel('')}><X size={18} /></button></header>
              <div className="lr-drawer__body"><GroupChat messages={messages} me={user.uid} closed={closed} onSend={(text) => service.sendMessage(roomId, { text, user, name: myName })} /></div>
            </section> : null}
            {panel === 'plan' && teacher ? <section className="lr-drawer" aria-label="Tunniplaan">
              <header><strong>Tunniplaan</strong><button type="button" className="lr-icon" aria-label="Sulge tunniplaan" onClick={() => setPanel('')}><X size={18} /></button></header>
              <div className="lr-drawer__body"><LessonPlanPanel planState={planState} participants={participants} startMs={roomStart}
                attendanceNote="Grupiruum ei ole kalendri grupitunniga seotud: märked jäävad tunniplaani. Kalendri kohalolu (ja tunnid) märgi grupi tunnis kalendris." /></div>
            </section> : null}
            {panel === 'timer' && teacher ? <section className="lr-drawer" aria-label="Taimer">
              <header><strong>Taimer</strong><button type="button" className="lr-icon" aria-label="Sulge taimer" onClick={() => setPanel('')}><X size={18} /></button></header>
              <div className="lr-drawer__body"><CountdownControls timer={timer} /></div>
            </section> : null}
            {panel === 'poll' && teacher ? <section className="lr-drawer" aria-label="Kiirküsimus">
              <header><strong>Kiirküsimus</strong><button type="button" className="lr-icon" aria-label="Sulge kiirküsimus" onClick={() => setPanel('')}><X size={18} /></button></header>
              <div className="lr-drawer__body"><QuickPollPanel quick={quick} timer={timer} names={memberNames} pickText={() => boardRef.current?.selectedText?.() || pageSelectionText()} /></div>
            </section> : null}
            {panel === 'materials' && teacher ? <section className="lr-drawer" aria-label="Materjalid">
              <header><strong>Materjalid</strong><button type="button" className="lr-icon" aria-label="Sulge" onClick={() => setPanel('')}><X size={18} /></button></header>
              <div className="lr-drawer__body"><MaterialsPanel library={library} onPlace={place} /></div>
            </section> : null}
          </aside>
        </div> : <>
        <FloatingLayer inset={{ ...FLOAT_INSET, right: panel && panel !== 'end' ? 362 : 0 }}>
          <FloatingWindow key={`${orientation}${grid ? '-grid' : ''}`} id={`group-${orientation}${grid ? '-grid' : ''}`} label="Grupi video" heightFor={heightFor} presets={presets}
            defaultLayout={row ? rowDefault : grid ? gridDefault : columnDefault} minWidth={row ? 200 : grid ? 160 : 90} restoreContent={<span>Video ({tileCount})</span>}
            controls={<button type="button" aria-label={row ? 'Pildid veergu' : 'Pildid ritta'} title={row ? 'Pildid veergu' : 'Pildid ritta'} onClick={flip}>{row ? <Rows2 size={14} aria-hidden="true" /> : <Columns2 size={14} aria-hidden="true" />}</button>}>
            <div className={`lg-strip ${row ? 'is-row' : grid ? 'is-grid' : ''}`}>
              {videoTiles}
            </div>
          </FloatingWindow>
        </FloatingLayer>
        <aside className={`lr-side lg-side ${panel && panel !== 'end' ? 'has-drawer' : ''}`} aria-label="Paneelid">
          {panel === 'sheet' && teacher ? <section className="lr-drawer lr-drawer--wide" aria-label="Tööleht kõigile">
            <header><strong>Tööleht kõigile</strong><button type="button" className="lr-icon" aria-label="Sulge" onClick={() => setPanel('')}><X size={18} /></button></header>
            <div className="lr-drawer__body"><p className="lr-muted">Iga õpilane saab oma koopia (ka tema ajalukku); „Tund” näitab kõigi vastuseid.</p>
              <RoomPartBoundary label="Töölehe valikut"><Suspense fallback={<LoadingState label="Laen…" />}>
                <RoomWorksheetPicker studentId={members[0]?.studentId || ''} studentName={members[0]?.studentName || ''} students={members.map((member) => ({ id: member.studentId, name: member.studentName }))}
                  roomKey={roomId} note={room?.title ? `Grupitund: ${room.title}` : 'Grupitund'} user={user} {...(homework ? { homework } : {})} {...(sheetLibrary ? { library: sheetLibrary } : {})}
                  onOpened={() => { setNotice('Tööleht on kõigil.'); setPanel(''); }} />
              </Suspense></RoomPartBoundary></div>
          </section> : null}
          {panel === 'chat' ? <section className="lr-drawer" aria-label="Vestlus">
            <header><strong>Vestlus</strong><button type="button" className="lr-icon" aria-label="Sulge vestlus" onClick={() => setPanel('')}><X size={18} /></button></header>
            <div className="lr-drawer__body"><GroupChat messages={messages} me={user.uid} closed={closed} onSend={(text) => service.sendMessage(roomId, { text, user, name: myName })} /></div>
          </section> : null}
          {panel === 'plan' && teacher ? <section className="lr-drawer" aria-label="Tunniplaan">
            <header><strong>Tunniplaan</strong><button type="button" className="lr-icon" aria-label="Sulge tunniplaan" onClick={() => setPanel('')}><X size={18} /></button></header>
            <div className="lr-drawer__body"><LessonPlanPanel planState={planState} participants={participants} startMs={roomStart}
              attendanceNote="Grupiruum ei ole kalendri grupitunniga seotud: märked jäävad tunniplaani. Kalendri kohalolu (ja tunnid) märgi grupi tunnis kalendris." /></div>
          </section> : null}
          {panel === 'timer' && teacher ? <section className="lr-drawer" aria-label="Taimer">
            <header><strong>Taimer</strong><button type="button" className="lr-icon" aria-label="Sulge taimer" onClick={() => setPanel('')}><X size={18} /></button></header>
            <div className="lr-drawer__body"><CountdownControls timer={timer} /></div>
          </section> : null}
          {panel === 'poll' && teacher ? <section className="lr-drawer" aria-label="Kiirküsimus">
            <header><strong>Kiirküsimus</strong><button type="button" className="lr-icon" aria-label="Sulge kiirküsimus" onClick={() => setPanel('')}><X size={18} /></button></header>
            <div className="lr-drawer__body"><QuickPollPanel quick={quick} timer={timer} names={memberNames} pickText={() => boardRef.current?.selectedText?.() || pageSelectionText()} /></div>
          </section> : null}
          {panel === 'materials' && teacher ? <section className="lr-drawer" aria-label="Materjalid">
            <header><strong>Materjalid</strong><button type="button" className="lr-icon" aria-label="Sulge" onClick={() => setPanel('')}><X size={18} /></button></header>
            <div className="lr-drawer__body"><MaterialsPanel library={library} onPlace={place} /></div>
          </section> : null}
        </aside>
        </>}
      </div>
    </div>
  );
}
