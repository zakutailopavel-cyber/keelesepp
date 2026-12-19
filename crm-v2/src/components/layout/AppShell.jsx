import { ArrowLeftRight, GraduationCap, LogOut, Menu, PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { Fragment, Suspense, useEffect, useMemo, useState } from 'react';
import { lazyComponent } from '../../app/lazyComponent.js';
import { NavLink, Outlet } from 'react-router-dom';
import { navigationFor, settingsNavigation } from '../../app/navigation.js';
import { useAuth, usePreviewNavigation, useStudentRoleNavigation } from '../../app/AuthContext.jsx';
import { maySwitchToStudent } from '../../app/studentRole.js';
import { hasAnyRole, isOwnerEmail, roleLabels } from '../../utils/roles.js';
import IconButton from '../ui/IconButton.jsx';
import LessonInvitationOverlay from './LessonInvitationOverlay.jsx';
import ThemeMenu from './ThemeMenu.jsx';
import { messagesService } from '../../services/firebase/messages.js';
import { clearTestSession, testSessionName } from '../../services/firebase/auth.js';
import GuideBanner from '../../features/guide/GuideBanner.jsx';
import { WhatsNewDialog } from '../../features/guide/WhatsNew.jsx';
import AnnouncementGate from '../../features/announcements/AnnouncementGate.jsx';
import { isLearnerAccount } from '../../features/announcements/announcementModel.js';
import MissingDataGate from '../../features/missing-data/MissingDataGate.jsx';
import NewsNavItem from '../../features/announcements/NewsNavItem.jsx';
import NewsPopup from '../../features/announcements/NewsPopup.jsx';
import { useNewAnswers } from '../../features/announcements/useNewAnswers.js';
import useSidebarRail from './useSidebarRail.js';
import { ratingSetsService } from '../../services/firebase/pilots.js';
import './appShell.css';

// students only (it renders nothing for anyone else), so nobody else downloads it
// staff only
const NotificationCenter = lazyComponent(() => import('./NotificationCenter.jsx'));
const PetCompanion = lazyComponent(() => import('../../features/pet/PetCompanion.jsx'));
// students only: practice XP of every finished word round / sentence lesson for the pet's level (features/practice/progress.js)
const PracticeRecorder = lazyComponent(() => import('../../features/practice/PracticeRecorder.jsx'));
// staff only: the student search, the right-click menu and the administrator's menu counts download for them only, so a
// student's or parent's first load (and the login page) does not carry the calendar, lesson and finance code they use
// staff only: „Salvestan klassis” while a classroom recording runs (owner 2026-12-11); a tiny chunk
const ClassroomRecordingPill = lazyComponent(() => import('../../features/lesson-recording/ClassroomRecordingPill.jsx'));
const GlobalStudentSearch = lazyComponent(() => import('./GlobalStudentSearch.jsx'));
const EntityContextMenu = lazyComponent(() => import('../EntityContextMenu.jsx'));
// a student's card, a lesson or an invoice in a side drawer over any page (entityDrawer.js); tiny until one is opened
const EntityDrawer = lazyComponent(() => import('../entityDrawer/EntityDrawer.jsx'));
// a subscription whose service file downloads on first use; unsubscribing before it arrives starts nothing
const lazySubscription = (load, method) => (...args) => {
  let stop = null;
  let off = false;
  load().then((service) => { if (!off) stop = service[method](...args); }).catch(() => {});
  return () => { off = true; if (typeof stop === 'function') stop(); };
};
const accountApprovalsService = { subscribePendingCount: lazySubscription(() => import('../../services/firebase/accountApprovals.js').then((m) => m.accountApprovalsService), 'subscribePendingCount') };
const unmarkedLessonsService = { subscribeCount: lazySubscription(() => import('../../services/firebase/unmarkedLessons.js').then((m) => m.unmarkedLessonsService), 'subscribeCount') };
// „Minu kassa” (owner 2026-11-11): hand-overs that wait for this person's „Sain kätte” (badge on Kassa / Minu kassa)
const cashPendingService = { subscribePendingIncoming: lazySubscription(() => import('../../services/firebase/cashBox.js').then((m) => m.cashBoxService), 'subscribePendingIncoming') };

// „Vaheta roll”: does this staff account have its own student card (the same search as the cabinet's listSelf)?
// Downloads the students service only for staff.
const ownStudentCardService = {
  hasOwnCard: (uid) => import('../../services/firebase/students.js').then((m) => m.studentsService.listSelf(uid)).then((items) => items.length > 0),
};

function initials(name) {
  return String(name || '?').split(/\s+/).slice(0, 2).map((part) => part[0]).join('').toUpperCase();
}

export default function AppShell({ approvals = accountApprovalsService, messages = messagesService, unmarked = unmarkedLessonsService, cashPending = cashPendingService, ownCard = ownStudentCardService, raters = ratingSetsService, announcements, announcementAnswers, missingData }) {
  const [menuOpen, setMenuOpen] = useState(false);
  // desktop: full menu or an icon rail that slides out on hover / focus (useSidebarRail.js); phones keep the off-canvas menu
  const sidebar = useSidebarRail();
  const railTitle = (label) => (sidebar.rail && !sidebar.peek ? label : undefined);
  const { user, signOut, preview, adminUser, studentRole } = useAuth();
  const previewNavigation = usePreviewNavigation();
  const studentRoleNavigation = useStudentRoleNavigation();
  // „Vaheta roll” (owner 2026-11-30): only for staff, checked on the real account (also while in the student role);
  // null = not known yet or the check failed (the item stays hidden), false = no card (the item explains), true = switch
  const realUser = adminUser || user;
  const canSwitch = maySwitchToStudent(realUser.roles) && !preview;
  const [hasOwnCard, setHasOwnCard] = useState(null);
  useEffect(() => {
    if (!canSwitch || !realUser.uid || !ownCard?.hasOwnCard) return undefined;
    let live = true;
    Promise.resolve().then(() => ownCard.hasOwnCard(realUser.uid)).then((found) => { if (live) setHasOwnCard(Boolean(found)); }).catch(() => { if (live) setHasOwnCard(null); });
    return () => { live = false; };
  }, [canSwitch, ownCard, realUser.uid]);
  // the card was unlinked meanwhile: back to the staff side
  useEffect(() => { if (studentRole && hasOwnCard === false) studentRoleNavigation.stop(); },
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the navigation helper is rebuilt each render
  [studentRole, hasOwnCard]);
  // „Minu kassa”: every teacher sees it — since 2026-11-26 a teacher also records cash there („Sain sularaha”), so it
  // can no longer wait for the first cash (owner 2026-11-11 showed it only after that); an admin has Kassa
  const teacherOnly = hasAnyRole(user.roles, ['teacher']) && !hasAnyRole(user.roles, ['admin']);
  const [cashToConfirm, setCashToConfirm] = useState(0);
  const staffAccount = hasAnyRole(user.roles, ['admin', 'teacher']);
  useEffect(() => {
    if (!staffAccount || !user.uid || !cashPending?.subscribePendingIncoming) return undefined;
    try { return cashPending.subscribePendingIncoming(user.uid, (items) => setCashToConfirm(items.length), () => setCashToConfirm(0)); } catch { return undefined; }
  }, [cashPending, staffAccount, user.uid]);
  // „Pimehindamine” (owner 2026-12-18): admins always; a teacher only while they are a rater of some set
  const [isRater, setIsRater] = useState(false);
  useEffect(() => {
    if (!teacherOnly || !user.uid || !raters?.isRater) return undefined;
    let live = true;
    Promise.resolve().then(() => raters.isRater(user.uid)).then((yes) => { if (live) setIsRater(Boolean(yes)); }).catch(() => {});
    return () => { live = false; };
  }, [raters, teacherOnly, user.uid]);
  const flags = { myCash: teacherOnly, owner: isOwnerEmail(user.email), rater: hasAnyRole(user.roles, ['admin']) || isRater };
  const visibleNavigation = useMemo(() => navigationFor(user.roles)
    .filter((item) => hasAnyRole(user.roles, item.roles) && (!item.onlyWith || flags[item.onlyWith])),
  // eslint-disable-next-line react-hooks/exhaustive-deps -- flags is rebuilt each render from the booleans below
  [user.roles, flags.myCash, flags.owner, flags.rater]);
  const showSettings = hasAnyRole(user.roles, settingsNavigation.roles);
  const canSearchStudents = hasAnyRole(user.roles, ['admin', 'teacher']);
  const showNotifications = hasAnyRole(user.roles, ['admin', 'teacher', 'finance']);
  // admins see at once that someone registered and waits for approval
  const isAdmin = hasAnyRole(user.roles, ['admin']) && !preview;
  const [pendingAccounts, setPendingAccounts] = useState(0);
  useEffect(() => {
    if (!isAdmin || !approvals?.subscribePendingCount) return undefined;
    try { return approvals.subscribePendingCount(setPendingAccounts, () => setPendingAccounts(0)); } catch { return undefined; }
  }, [approvals, isAdmin]);
  // staff see unread messages on „Suhtlus”
  const isStaff = hasAnyRole(user.roles, ['admin', 'teacher']) && !preview;
  const [unreadMessages, setUnreadMessages] = useState(0);
  useEffect(() => {
    if (!isStaff || !messages?.subscribeUnreadCount || !user.uid) return undefined;
    try { return messages.subscribeUnreadCount({ uid: user.uid, all: isAdmin }, setUnreadMessages, () => setUnreadMessages(0)); } catch { return undefined; }
  }, [messages, isStaff, isAdmin, user.uid]);
  // admins see past lessons nobody marked (not billed) on „Kalender”
  const [unmarkedLessons, setUnmarkedLessons] = useState(0);
  useEffect(() => {
    if (!isAdmin || !unmarked?.subscribeCount) return undefined;
    try { return unmarked.subscribeCount({ user, isAdmin: true }, setUnmarkedLessons); } catch { return undefined; }
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the user object changes identity; uid is the key
  }, [unmarked, isAdmin, user.uid]);
  // „Teated”: answers (consent, question, times) that came in since the admin last opened that announcement's „Vastused”
  const newAnswers = useNewAnswers(isAdmin, announcementAnswers);
  const badges = { '/accounts': isAdmin ? pendingAccounts : 0, '/messages/teated': newAnswers.total, '/messages': isStaff ? unreadMessages : 0, '/calendar': isAdmin ? unmarkedLessons : 0, '/kassa': isAdmin ? cashToConfirm : 0, '/kassa/minu': teacherOnly ? cashToConfirm : 0 };
  const badgeLabel = { '/messages': 'lugemata', '/messages/teated': 'uut vastust', '/calendar': 'märkimata tundi', '/kassa': 'ootab sinu kinnitust', '/kassa/minu': 'ootab sinu kinnitust' };
  const blockPreviewButtons = (event) => {
    if (!preview?.readOnly) return;
    // only closing a dialog is let through: it changes nothing, and a dialog that cannot be closed covers the page
    if (event.target.closest('[data-preview-allowed]')) return;
    if (event.target.closest('button, [role="button"]')) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  // „Teated”: a student / parent answers the school's open announcements before the CRM opens (not in the admin's preview);
  // then „Puuduvad andmed”: what is missing on their card(s) (MissingDataGate mounts only after the last announcement)
  // (a staff member in the student role is not asked: his account is not a learner's account)
  const gated = isLearnerAccount(user.roles) && !preview && !studentRole;

  return (
    <AnnouncementGate enabled={gated} user={user} onSignOut={signOut} {...(announcements ? { service: announcements } : {})}>
      {/* the right-click menu: staff and the accountant, each with their own actions (not in the admin's preview) */}
      {/* fallback={null} for this menu, the topbar search/notifications and the pet: small helper widgets around the
          page — a spinner there would flicker on every load; the page itself has its own loading view */}
      {hasAnyRole(user.roles, ['admin', 'teacher', 'finance']) && !preview ? <Suspense fallback={null}><EntityContextMenu roles={user.roles} /><EntityDrawer roles={user.roles} /></Suspense> : null}
      {isStaff ? <Suspense fallback={null}><ClassroomRecordingPill /></Suspense> : null}
    <MissingDataGate enabled={gated} user={user} onSignOut={signOut} {...(missingData ? { service: missingData } : {})}>
    <div className={`app-shell ${sidebar.rail ? 'is-collapsed' : ''}`}>
      <button className={`backdrop ${menuOpen ? 'is-open' : ''}`} onClick={() => setMenuOpen(false)} aria-label="Sulge menüü" />
      <aside className={`sidebar ${menuOpen ? 'is-open' : ''} ${sidebar.peek ? 'is-peek' : ''}`} {...sidebar.handlers}>
        <div className="brand">
          <div className="brand-mark"><GraduationCap size={22} /></div>
          <div className="brand__text"><strong>KeeleSepp</strong><span>EP Koolitus</span></div>
          <IconButton className="sidebar-toggle" label={sidebar.rail ? 'Laienda menüü' : 'Ahenda menüü'} aria-keyshortcuts="[" aria-expanded={!sidebar.rail} onClick={sidebar.toggle}>{sidebar.rail ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}</IconButton>
          <IconButton className="mobile-only sidebar-close" label="Sulge menüü" onClick={() => setMenuOpen(false)}><X size={20} /></IconButton>
        </div>
        <nav aria-label="Põhinavigatsioon">
          {visibleNavigation.map(({ to, label, icon: Icon, end, group, hint }, index) => (
            <Fragment key={to}>
              {group && group !== visibleNavigation[index - 1]?.group ? <span className="nav-group">{group}</span> : null}
              <NavLink to={to} end={end} data-tour={`nav-${to}`} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title={railTitle(label)} onClick={() => { setMenuOpen(false); sidebar.onNavigate?.(); }}>
                <Icon size={19} /><span className="nav-label">{label}{hint ? <small className="nav-hint">{hint}</small> : null}</span>{badges[to] ? <b className="nav-count" aria-label={`${badges[to]} ${badgeLabel[to] || 'ootel'}`}>{badges[to]}</b> : null}
              </NavLink>
            </Fragment>
          ))}
        </nav>
        <div className="sidebar-footer">
          {canSwitch && hasOwnCard ? <button type="button" className="nav-item nav-item--switch" title={railTitle('Vaheta roll')} onClick={() => { setMenuOpen(false); sidebar.onNavigate?.(); if (studentRole) studentRoleNavigation.stop(); else studentRoleNavigation.start(); }}><ArrowLeftRight size={19} /><span className="nav-label">Vaheta roll<small className="nav-hint">{studentRole ? 'tagasi õpetajaks' : 'õpi oma õpilase kaardiga'}</small></span></button> : null}
          {canSwitch && hasOwnCard === false && !studentRole ? <div className="nav-item nav-item--switch is-unavailable" aria-disabled="true" title={railTitle('Vaheta roll')}><ArrowLeftRight size={19} /><span className="nav-label">Vaheta roll<small className="nav-hint">Õpilase kaart puudub — admin seob selle „Seo kontoga” kaudu</small></span></div> : null}
          <NewsNavItem title={railTitle('Uudised')} onNavigate={() => { setMenuOpen(false); sidebar.onNavigate?.(); }} />
          {showSettings ? <NavLink to={settingsNavigation.to} className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} title={railTitle(settingsNavigation.label)} onClick={sidebar.onNavigate}><settingsNavigation.icon size={19} /><span className="nav-label">{settingsNavigation.label}</span></NavLink> : null}
          <div className="profile-chip">
            <div className="avatar" title={railTitle(user.displayName)}>{initials(user.displayName)}</div>
            <div className="profile-chip__text"><strong>{user.displayName}</strong><span>{roleLabels(user.roles) || 'kasutaja'}</span></div>
            {/* in the admin's preview the choice stays the admin's own (no uid of the previewed person) */}
            <ThemeMenu uid={preview ? undefined : user.uid} />
            <IconButton label="Logi välja" className="profile-chip__logout" onClick={signOut}><LogOut size={17} /></IconButton>
          </div>
        </div>
      </aside>

      <main className="main-area">
        <LessonInvitationOverlay />
        <GuideBanner user={user} preview={preview} />
        <WhatsNewDialog user={user} preview={preview} />
        {gated ? <NewsPopup user={user} /> : null}
        {testSessionName() && !preview ? <div className="preview-banner" role="status"><span><strong>Testõpilase seanss: {testSessionName()}</strong><small>Sa oled sisse logitud testõpilasena · administraatoriks naasmiseks logi uuesti sisse</small></span><button onClick={() => { clearTestSession(); signOut(); }}>Lõpeta testseanss</button></div> : null}
        {studentRole && !preview ? <div className="preview-banner" role="status"><span><strong>Sa oled praegu õpilase rollis</strong><small>Sama konto, õpilase õigused · õpetaja menüü on peidus</small></span><button onClick={studentRoleNavigation.stop}>Tagasi õpetajaks</button></div> : null}
        {preview ? <div className="preview-banner" role="status"><span><strong>Vaatad süsteemi kasutajana: {user.displayName || user.email}</strong><small>Read-only tugivaade · administraatori seanss jääb aktiivseks</small></span><button onClick={previewNavigation.close}>Lõpeta vaade</button></div> : null}
        <header className={canSearchStudents || showNotifications ? 'topbar' : 'topbar is-bare'}>
          <IconButton className="mobile-only" data-tour="menu" label="Ava menüü" onClick={() => setMenuOpen(true)}><Menu size={21} /></IconButton>
          {canSearchStudents ? <Suspense fallback={null}><GlobalStudentSearch user={user} /></Suspense> : null}
          {showNotifications ? <div className="topbar-actions"><Suspense fallback={null}><NotificationCenter user={user} /></Suspense></div> : null}
        </header>
        <div className={preview?.readOnly ? 'preview-surface preview-surface--readonly' : 'preview-surface'} onClickCapture={blockPreviewButtons} onSubmitCapture={(event) => { if (preview?.readOnly) { event.preventDefault(); event.stopPropagation(); } }}><Outlet /></div>
        {user.roles?.includes('student') && !preview ? <Suspense fallback={null}><PetCompanion /><PracticeRecorder /></Suspense> : null}
      </main>
    </div>
    </MissingDataGate>
    </AnnouncementGate>
  );
}
