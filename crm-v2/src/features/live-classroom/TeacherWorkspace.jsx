import { ArrowLeft, ClipboardList, Copy, GraduationCap, Link2, LibraryBig, MoreHorizontal, Redo2, Search, Undo2, UserRound, Users, Video, X, XCircle } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, EmptyState, ErrorState, Input, LoadingState } from '../../components/ui/index.js';
import StudentBoard from '../board/StudentBoard.jsx';
import { imageSize, sheetBoardTitle } from '../board/boardModel.js';
import MaterialsPanel from './MaterialsPanel.jsx';
import { RoomWorksheetContent, RoomWorksheetPicker } from '../worksheet-studio/RoomWorksheetPanel.jsx';
import { usePastSheets } from './usePastSheets.jsx';
import { prepRoomKey } from '../worksheet-studio/roomWorksheetChoices.js';
import ActiveLessonsMenu from './ActiveLessonsMenu.jsx';
import { InviteWaitPill, InviteWaitSteps, useInviteWait } from './InviteWait.jsx';
import { homeworkService } from '../../services/firebase/homework.js';
import { MAX_GROUP_STUDENTS } from '../../services/firebase/liveGroupRooms.js';
import { studentBoardService } from '../../services/firebase/studentBoard.js';
import LearnerSnapshotCard from '../learner/LearnerSnapshotCard.jsx';
import { fileKind } from './roomMaterials.js';
import './liveRoom.css';

// Live Classroom opens as the teacher's workspace (owner, 2026-10-04): pick a student → their board opens at once, so a
// lesson can be prepared in advance (sheets, materials, notes); „Kutsu õpilane tundi” invites them into the same board.
export default function TeacherWorkspace({
  user, studentsState, selectedId, onSelect, title, onTitle, onInvite, inviting = false, onGuestLink, linking = false, pending = null, onCancel,
  cancelling = false, resumable = null, onResume, onBack, error = '', boardService, library,
  groupIds = [], onToggleGroup, onInviteGroup, invitingGroup = false, openGroups = [], onOpenGroup, homework = homeworkService, observerService,
  learnerRepository, seenService,
}) {
  const [mode, setMode] = useState('single');
  const group = mode === 'group';
  const [search, setSearch] = useState('');
  const [panel, setPanel] = useState('');
  const [history, setHistory] = useState({ canUndo: false, canRedo: false });
  const [notice, setNotice] = useState('');
  const boardRef = useRef(null);
  // phones (owner 2026-12-04, mockup „Tööruum telefonis”): one top row (back, student, „⋯”), the rest in the „⋯” menu,
  // undo/redo over the board, the pages and the main action („Kutsu tundi”) at the bottom — like the lesson room itself
  const phone = usePhone();
  const [menu, setMenu] = useState(false);
  const fromMenu = (action) => () => { setMenu(false); action(); };
  const wait = useInviteWait(pending && !pending.guestUrl ? pending : null, ...(seenService ? [seenService] : []));
  const studentId = pending?.studentId || selectedId;
  const student = studentsState.items.find((item) => item.id === studentId) || null;
  const visible = useMemo(() => studentsState.items.filter((item) => `${item.name} ${item.subject} ${item.level}`.toLocaleLowerCase('et').includes(search.toLocaleLowerCase('et'))), [search, studentsState.items]);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = globalThis.setTimeout(() => setNotice(''), 3500);
    return () => globalThis.clearTimeout(timer);
  }, [notice]);
  const place = async (file) => {
    const kind = fileKind(file);
    const size = kind === 'image' ? await imageSize(file.url) : { width: 1000, height: 1414 };
    const id = await boardRef.current?.insertFile({ url: file.url, name: file.name, kind, storagePath: file.storagePath || '', ...size });
    if (id) { setNotice(`„${file.name || 'Materjal'}” on tahvlil.`); setPanel(''); }
  };
  const uploadImage = library?.uploadFile ? (file) => library.uploadFile({ file, user }) : undefined;
  // „Pane kordamine tahvlile”: a page „Kordamine” with the forgotten words on a note; the board opens it
  const reviewPage = async (text) => {
    const service = boardService || studentBoardService;
    const lines = String(text || '').split('\n').length;
    const pageId = await service.addPage(student.id, `Kordamine ${new Intl.DateTimeFormat('et-EE', { day: '2-digit', month: '2-digit' }).format(new Date())}`, 99, user);
    await service.add(student.id, pageId, { type: 'note', x: 80, y: 80, w: 420, h: Math.min(900, 40 + lines * 26), text: String(text).slice(0, 2000), color: '#FEF3C7', byStaff: true }, user);
    boardRef.current?.selectPage?.(pageId);
  };
  // worksheets put on the board while preparing: clickable pages now, taken into the lesson room on invitation
  const [prepared, setPrepared] = useState([]);
  useEffect(() => {
    if (!student?.id || !homework?.subscribeRoomWorksheets) return undefined;
    try {
      return homework.subscribeRoomWorksheets({ studentId: student.id, roomKey: prepRoomKey(student.id) }, setPrepared, () => setPrepared([]));
    } catch {
      return undefined;
    }
  }, [homework, student?.id]);
  const boardSheets = useMemo(() => (student ? prepared.map((item) => ({
    id: item.id,
    title: sheetBoardTitle(item),
    legacyTitle: item.title || item.worksheetDoc?.meta?.title || 'Tööleht',
    content: <RoomWorksheetContent current={item} role="teacher" homework={homework} />,
  })) : []), [homework, prepared, student]);
  const pastSheets = usePastSheets({ homework, studentId: student?.id || '', role: 'teacher' });

  return (
    <div className={`lr lw${phone ? ' lr--phone lw--phone' : ''}`} role="region" aria-label="Tööruum">
      {phone ? <PhoneTop {...{ onBack, studentsState, group, student, visible, search, setSearch, pending, onSelect, setPanel, menu, setMenu }} /> : null}
      {phone && menu ? <div className="lr-menu lw-menu" role="menu" aria-label="Rohkem">
        {onInviteGroup ? <div className="ed-seg lw-mode" role="group" aria-label="Tunni liik">
          <button type="button" aria-pressed={!group} className={!group ? 'is-active' : ''} onClick={() => setMode('single')}>Üks õpilane</button>
          <button type="button" aria-pressed={group} className={group ? 'is-active' : ''} onClick={() => setMode('group')}><Users size={14} /> Grupitund</button>
        </div> : null}
        {student && !group ? <>
          <button type="button" role="menuitem" onClick={fromMenu(() => setPanel('learner'))}><UserRound size={16} aria-hidden="true" /> Õpilane</button>
          <button type="button" role="menuitem" onClick={fromMenu(() => setPanel('worksheets'))}><ClipboardList size={16} aria-hidden="true" /> Töölehed{prepared.length ? ` (${prepared.length})` : ''}</button>
          <button type="button" role="menuitem" onClick={fromMenu(() => setPanel('materials'))}><LibraryBig size={16} aria-hidden="true" /> Materjalid</button>
        </> : null}
        {resumable ? <button type="button" role="menuitem" onClick={fromMenu(onResume)}><Video size={16} aria-hidden="true" /> Tagasi tundi: {resumable.studentName}</button> : null}
        {openGroups.map((item) => <button key={item.id} type="button" role="menuitem" onClick={fromMenu(() => onOpenGroup?.(item.id))}><Users size={16} aria-hidden="true" /> Tagasi grupitundi: {item.title}</button>)}
        {user?.roles?.includes('admin') ? <ActiveLessonsMenu {...(observerService ? { service: observerService } : {})} /> : null}
        {(student && !pending) || group ? <><hr /><Input aria-label="Tunni pealkiri" value={title} maxLength={160} placeholder={group ? 'Grupitunni pealkiri' : 'Tunni pealkiri'} onChange={(event) => onTitle(event.target.value)} /></> : null}
      </div> : null}
      {phone && pending ? <div className="lw-phone-status">
        {pending.guestUrl ? <GuestLinkBox url={pending.guestUrl} studentName={pending.studentName} viaParent={pending.viaParent === true} />
          : wait ? <InviteWaitPill wait={wait} /> : <span className="lr-pill lw-pending" role="status">Kutse saadetud — ootan: {pending.studentName}</span>}
      </div> : null}
      {phone ? null : <header className="lr-top lw-top">
        <div className="lr-top__group lw-pick">
          {onBack ? <button type="button" className="lr-icon" aria-label="Tagasi CRM-i" title="Tagasi CRM-i" onClick={onBack}><ArrowLeft size={19} /></button> : null}
          <div className="lr-title"><strong>Live Classroom</strong><small>Tööruum: vali õpilane, valmista tund ette ja kutsu</small></div>
          {onInviteGroup ? <div className="ed-seg lw-mode" role="group" aria-label="Tunni liik">
            <button type="button" aria-pressed={!group} className={!group ? 'is-active' : ''} onClick={() => setMode('single')}>Üks õpilane</button>
            <button type="button" aria-pressed={group} className={group ? 'is-active' : ''} onClick={() => setMode('group')}><Users size={14} /> Grupitund</button>
          </div> : null}
          {studentsState.loading ? <LoadingState label="Laen õpilasi…" /> : studentsState.error ? <ErrorState message={studentsState.error} /> : studentsState.items.length ? <>
            {group ? <label className="lr-search lw-search"><Search size={16} /><input aria-label="Otsi õpilast tunniks" placeholder="Otsi õpilast…" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
              : <StudentPicker student={student} items={visible} search={search} onSearch={setSearch} disabled={Boolean(pending)} onPick={(id) => { onSelect(id); setSearch(''); setPanel(id ? 'learner' : ''); }} />}
          </> : <EmptyState title="Sulle määratud õpilasi ei leitud" description="Kui õpilased on sulle määratud, palu administraatoril avada sinu õpetajaleht ja vajutada „Seo õpetaja kontoga”." />}
        </div>
        <div className="lr-top__group lr-top__right">
          {student ? <>
            <button type="button" aria-label="Võta tagasi" title="Võta tagasi" className="lr-icon" disabled={!history.canUndo} onClick={() => boardRef.current?.undo()}><Undo2 size={18} /></button>
            <button type="button" aria-label="Tee uuesti" title="Tee uuesti" className="lr-icon" disabled={!history.canRedo} onClick={() => boardRef.current?.redo()}><Redo2 size={18} /></button>
            <button type="button" className={`lr-text-btn ${panel === 'learner' ? 'is-active' : ''}`} onClick={() => setPanel(panel === 'learner' ? '' : 'learner')}><UserRound size={17} /> Õpilane</button>
            <button type="button" className={`lr-text-btn ${panel === 'worksheets' ? 'is-active' : ''}`} onClick={() => setPanel(panel === 'worksheets' ? '' : 'worksheets')}><ClipboardList size={17} /> Töölehed{prepared.length ? ` (${prepared.length})` : ''}</button>
            <button type="button" className={`lr-text-btn ${panel === 'materials' ? 'is-active' : ''}`} onClick={() => setPanel(panel === 'materials' ? '' : 'materials')}><LibraryBig size={17} /> Materjalid</button>
          </> : null}
          {user?.roles?.includes('admin') ? <ActiveLessonsMenu {...(observerService ? { service: observerService } : {})} /> : null}
          {resumable ? <Button variant="secondary" onClick={onResume}><Video size={17} /> Tagasi tundi: {resumable.studentName}</Button> : null}
          {openGroups.map((item) => <Button key={item.id} variant="secondary" onClick={() => onOpenGroup?.(item.id)}><Users size={16} /> Tagasi grupitundi: {item.title}</Button>)}
          {group ? <>
            <Input aria-label="Tunni pealkiri" value={title} maxLength={160} placeholder="Grupitunni pealkiri" onChange={(event) => onTitle(event.target.value)} />
            <Button loading={invitingGroup} disabled={!groupIds.length} onClick={onInviteGroup}><Users size={18} /> Kutsu grupp tundi ({groupIds.length}/{MAX_GROUP_STUDENTS})</Button>
          </> : pending ? <>
            {pending.guestUrl ? <GuestLinkBox url={pending.guestUrl} studentName={pending.studentName} viaParent={pending.viaParent === true} />
              : wait ? <InviteWaitPill wait={wait} /> : <span className="lr-pill lw-pending" role="status">Kutse saadetud — ootan: {pending.studentName}</span>}
            <Button variant="danger" loading={cancelling} onClick={onCancel}><XCircle size={17} /> Tühista kutse</Button>
          </> : student ? <>
            <Input aria-label="Tunni pealkiri" value={title} maxLength={160} placeholder="Tunni pealkiri" onChange={(event) => onTitle(event.target.value)} />
            {student.invitationStudentUid
              ? <Button loading={inviting} onClick={onInvite}><GraduationCap size={18} /> Kutsu õpilane tundi</Button>
              : onGuestLink && student.invitationParentUid
                ? <Button loading={linking} onClick={onGuestLink} title="Lapsel pole oma kontot: kutse läheb vanema kontole (vanem liitub lapse nimel), link jääb varuks"><GraduationCap size={18} /> Kutsu tundi (vanema kaudu)</Button>
              : onGuestLink
                ? <Button loading={linking} onClick={onGuestLink} title="Õpilasel pole oma kontot: saada talle link, tund avaneb lingi avamisel"><Link2 size={18} /> Loo tunnilink</Button>
                : <span className="lr-pill lw-pending" role="note">Õpilasel pole sisselogimiskontot</span>}
          </> : null}
        </div>
      </header>}
      {wait && pending ? <InviteWaitSteps invitation={pending} wait={wait} /> : null}
      {error ? <p className="lr-toast lr-toast--error" role="alert">{error}</p> : null}
      {notice ? <p className="lr-toast" role="status">{notice}</p> : null}
      <div className="lr-body">
        <main className="lr-stage">
          {phone && student && !group ? <div className="lw-phone-history">
            <button type="button" aria-label="Võta tagasi" title="Võta tagasi" className="lr-icon" disabled={!history.canUndo} onClick={() => boardRef.current?.undo()}><Undo2 size={18} /></button>
            <button type="button" aria-label="Tee uuesti" title="Tee uuesti" className="lr-icon" disabled={!history.canRedo} onClick={() => boardRef.current?.redo()}><Redo2 size={18} /></button>
          </div> : null}
          {group ? <div className="lw-group" role="group" aria-label="Grupi õpilased">
            <p>Vali kuni {MAX_GROUP_STUDENTS} õpilast. Kõik näevad üksteist ja ühist grupi tahvlit; igaühe oma tahvel jääb alles.</p>
            <div className="lw-group__list">{visible.map((item) => <label key={item.id} className={groupIds.includes(item.id) ? 'is-on' : ''}>
              <input type="checkbox" checked={groupIds.includes(item.id)} disabled={!item.invitationStudentUid || (!groupIds.includes(item.id) && groupIds.length >= MAX_GROUP_STUDENTS)} onChange={() => onToggleGroup?.(item.id)} />
              <span><strong>{item.name}</strong><small>{studentLine(item)}</small></span>
            </label>)}</div>
          </div> : student ? <StudentBoard
            key={student.id}
            studentId={student.id}
            user={user}
            staff
            variant="room"
            controllerRef={boardRef}
            compactTabs={phone}
            onHistoryChange={setHistory}
            uploadImage={uploadImage}
            worksheets={boardSheets}
            pastWorksheets={pastSheets}
            {...(boardService ? { service: boardService } : {})}
          /> : <div className="lw-empty"><EmptyState title="Vali õpilane" description="Tema tahvel avaneb kohe: saad tunni ette valmistada (lehed, materjalid, märkmed) ja siis kutsuda ta tundi. Õpilane näeb kõike, mida siia paned." /></div>}
        </main>
        {/* „Õpilase pilt” (owner 2026-10-23): what the student did, forgets and got wrong — the lesson starts from him */}
        {panel === 'learner' && student ? <aside className="lr-side has-drawer" aria-label="Õpilane">
          <section className="lr-drawer" aria-label="Õpilane">
            <header><strong>Õpilane enne tundi</strong><button type="button" className="lr-icon" aria-label="Sulge" onClick={() => setPanel('')}><X size={18} /></button></header>
            <div className="lr-drawer__body"><LearnerSnapshotCard compact studentId={student.id} studentName={student.name} onReviewPage={reviewPage} {...(learnerRepository ? { repository: learnerRepository } : {})} /></div>
          </section>
        </aside> : null}
        {panel === 'worksheets' && student ? <aside className="lr-side has-drawer" aria-label="Töölehed">
          <section className="lr-drawer" aria-label="Töölehed">
            <header><strong>Lisa tööleht</strong><button type="button" className="lr-icon" aria-label="Sulge" onClick={() => setPanel('')}><X size={18} /></button></header>
            <div className="lr-drawer__body">
              <p className="form-hint">„Järgmine tund” on õpilase järgmine õppekava tund (päeviku ja tehtud töölehtede järgi). Tööleht tuleb tahvlile oma lehele ja on klõpsatav. Kui kutsud õpilase tundi, täidab ta seda ja näed vastuseid kohe.</p>
              {prepared.length ? <p className="form-hint">Tahvlil: {prepared.map((item) => item.title || 'Tööleht').join(' · ')}</p> : null}
              <RoomWorksheetPicker studentId={student.id} studentName={student.name} studentLevel={student.level || ''} roomKey={prepRoomKey(student.id)} note={title ? `Live Classroom: ${title}` : 'Live Classroom'} user={user} homework={homework} {...(library ? { library } : {})} onOpened={(choice) => { setNotice(`„${choice.title}” on tahvlil.`); setPanel(''); }} />
            </div>
          </section>
        </aside> : null}
        {panel === 'materials' && student ? <aside className="lr-side has-drawer" aria-label="Materjalid">
          <section className="lr-drawer" aria-label="Materjalid">
            <header><strong>Materjalid</strong><button type="button" className="lr-icon" aria-label="Sulge" onClick={() => setPanel('')}><X size={18} /></button></header>
            <div className="lr-drawer__body"><MaterialsPanel library={library} onPlace={place} /></div>
          </section>
        </aside> : null}
      </div>
      {phone ? <PhoneAction {...{ group, groupIds, invitingGroup, onInviteGroup, pending, cancelling, onCancel, student, inviting, onInvite, linking, onGuestLink }} /> : null}
    </div>
  );
}

// the same test as the lesson room (LiveRoom): a phone is a window narrower than 761 px
function usePhone() {
  const [wide, setWide] = useState(() => Boolean(globalThis.matchMedia?.('(min-width: 761px)').matches));
  useEffect(() => {
    const query = globalThis.matchMedia?.('(min-width: 761px)');
    if (!query) return undefined;
    const change = () => setWide(query.matches);
    query.addEventListener?.('change', change);
    return () => query.removeEventListener?.('change', change);
  }, []);
  return !wide && typeof globalThis.matchMedia === 'function';
}

function PhoneTop({ onBack, studentsState, group, student, visible, search, setSearch, pending, onSelect, setPanel, menu, setMenu }) {
  return (
    <header className="lr-top lw-top lw-top--phone">
      {onBack ? <button type="button" className="lr-icon" aria-label="Tagasi CRM-i" title="Tagasi CRM-i" onClick={onBack}><ArrowLeft size={19} /></button> : null}
      <div className="lw-phone-pick">
        {studentsState.loading ? <LoadingState label="Laen õpilasi…" /> : studentsState.error ? <ErrorState message={studentsState.error} />
          : group ? <label className="lr-search lw-phone-search"><Search size={16} /><input aria-label="Otsi õpilast tunniks" placeholder="Grupitund: otsi õpilast…" value={search} onChange={(event) => setSearch(event.target.value)} /></label>
            : studentsState.items.length ? <StudentPicker student={student} items={visible} search={search} onSearch={setSearch} disabled={Boolean(pending)} onPick={(id) => { onSelect(id); setSearch(''); setPanel(''); }} />
              : <span className="lr-pill">Õpilasi ei leitud</span>}
      </div>
      <button type="button" className={`lr-icon${menu ? ' is-active' : ''}`} aria-label="Rohkem" aria-expanded={menu} title="Rohkem" onClick={() => setMenu(!menu)}><MoreHorizontal size={19} /></button>
    </header>
  );
}

// the bottom-right main action on a phone: invite (or the guest link), cancel a sent invitation, or invite the group
function PhoneAction({ group, groupIds, invitingGroup, onInviteGroup, pending, cancelling, onCancel, student, inviting, onInvite, linking, onGuestLink }) {
  if (group) return <button type="button" className="lr-phone-action is-start" disabled={invitingGroup || !groupIds.length} onClick={onInviteGroup}><Users size={16} aria-hidden="true" /> Kutsu grupp ({groupIds.length}/{MAX_GROUP_STUDENTS})</button>;
  if (pending) return <button type="button" className="lr-phone-action lw-phone-cancel" disabled={cancelling} onClick={onCancel}><XCircle size={16} aria-hidden="true" /> Tühista kutse</button>;
  if (!student) return null;
  if (student.invitationStudentUid) return <button type="button" className="lr-phone-action is-start" disabled={inviting} onClick={onInvite}><GraduationCap size={16} aria-hidden="true" /> Kutsu tundi</button>;
  if (onGuestLink && student.invitationParentUid) return <button type="button" className="lr-phone-action is-start" disabled={linking} onClick={onGuestLink}><GraduationCap size={16} aria-hidden="true" /> Kutsu tundi (vanem)</button>;
  if (onGuestLink) return <button type="button" className="lr-phone-action is-start" disabled={linking} onClick={onGuestLink}><Link2 size={16} aria-hidden="true" /> Loo tunnilink</button>;
  return null;
}

// the lesson link for a student without a login: copy it into WhatsApp / e-mail; the room opens when it is opened
// viaParent: the child has no login, the invitation went to the parent's account (functions/live-guest.js) — the
// parent sees „Liitu tunniga” in the CRM; the link is the fallback for a parent who is not signed in
function GuestLinkBox({ url, studentName, viaParent = false }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await globalThis.navigator?.clipboard?.writeText(url); setCopied(true); globalThis.setTimeout(() => setCopied(false), 2500); } catch { setCopied(false); }
  };
  return (
    <span className="lw-guest" role="status">
      <span className="lw-guest__text">{viaParent ? <>Kutse läks vanema kontole: vanem vajutab CRM-is „Liitu tunniga ({studentName})”. Kui vanem ei ole sisse logitud, saada see link.</> : <>Saada link: {studentName}. Tund avaneb, kui ta lingi avab.</>}</span>
      <input className="lw-guest__url" aria-label="Tunnilink" readOnly value={url} onFocus={(event) => event.target.select()} />
      <Button variant="secondary" onClick={copy}><Copy size={16} /> {copied ? 'Kopeeritud' : 'Kopeeri link'}</Button>
    </span>
  );
}

const studentLine = (item) => `${item.subject || 'Õppeaine puudub'} · ${item.level || 'tase puudub'}${item.invitationStudentUid ? '' : item.invitationParentUid ? ' · vanema konto kaudu' : ' · konto puudub'}`;

// One field to find and choose the student (owner, 2026-10-10): type a name, the matching students drop down below.
function StudentPicker({ student, items, search, onSearch, onPick, disabled = false }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const pick = (id) => { onPick(id); setOpen(false); };
  const onKey = (event) => {
    if (event.key === 'ArrowDown') { event.preventDefault(); setOpen(true); setActive((i) => Math.min(i + 1, items.length - 1)); }
    else if (event.key === 'ArrowUp') { event.preventDefault(); setActive((i) => Math.max(i - 1, 0)); }
    else if (event.key === 'Enter' && open && items[active]) { event.preventDefault(); pick(items[active].id); }
    else if (event.key === 'Escape') { setOpen(false); onSearch(''); }
  };
  return (
    <div className="lw-picker">
      <Search size={16} aria-hidden="true" />
      <input
        role="combobox" aria-label="Õpilane" aria-expanded={open} aria-controls="lw-picker-list" aria-autocomplete="list" autoComplete="off"
        disabled={disabled} placeholder={student ? `${student.name} · ${studentLine(student)}` : 'Vali või otsi õpilane…'}
        className={student ? 'has-value' : ''} value={search}
        onFocus={() => { setOpen(true); setActive(0); }} onBlur={() => setOpen(false)}
        onChange={(event) => { onSearch(event.target.value); setOpen(true); setActive(0); }} onKeyDown={onKey}
      />
      {student && !disabled ? <button type="button" className="lw-picker__clear" aria-label="Tühjenda valik" onMouseDown={(event) => event.preventDefault()} onClick={() => pick('')}><X size={15} /></button> : null}
      {open ? <ul id="lw-picker-list" role="listbox" aria-label="Õpilased">
        {items.length ? items.map((item, index) => <li key={item.id} role="option" aria-selected={item.id === student?.id} className={index === active ? 'is-active' : ''}
          onMouseDown={(event) => { event.preventDefault(); pick(item.id); }} onMouseEnter={() => setActive(index)}>
          <strong>{item.name}</strong><small>{studentLine(item)}</small>
        </li>) : <li className="lw-picker__none">Ei leidnud ühtegi õpilast</li>}
      </ul> : null}
    </div>
  );
}
