import { Clock3, Video, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { liveLessonInvitationsService } from '../../services/firebase/liveLessonInvitations.js';
import { presenceService } from '../../services/firebase/presence.js';
import { INVITATION_STATUS, PARENT_INVITE_SHOWN_MS, firstName, newestInvitation, normalizeInvitation, serverNow, timestampMillis } from '../../features/live-classroom/invitationModel.js';
import { prefetchLiveClassroom } from '../../features/live-classroom/liveRoomPrefetch.js';
import { Button, IconButton } from '../ui/index.js';
import '../../features/live-classroom/liveClassroom.css';

export default function LessonInvitationOverlay({ service = liveLessonInvitationsService, seenService = presenceService }) {
  const { user, preview } = useAuth();
  const navigate = useNavigate();
  const [invitations, setInvitations] = useState([]);
  const [hiddenId, setHiddenId] = useState('');
  const [saving, setSaving] = useState('');
  const [error, setError] = useState('');
  const [now, setNow] = useState(() => serverNow());
  // a parent of a child without a login gets the child's invitation (functions/live-guest.js, owner 2026-12-22)
  const isParent = !user.roles?.some((role) => role === 'admin' || role === 'teacher') && !user.roles?.includes('student') && user.roles?.includes('parent');
  const isStudent = user.roles?.includes('student') || isParent;
  const readOnlyPreview = Boolean(preview?.readOnly);

  useEffect(() => {
    if (!isStudent || readOnlyPreview) return undefined;
    // the listener must never break the shell around it (a parent's home, the announcement gate): no Firebase → no popup
    try {
      return service.subscribeIncoming(
        user.uid,
        setInvitations,
        (nextError) => setError(nextError?.message || 'Tunnikutsungit ei saanud laadida.'),
      );
    } catch {
      return undefined;
    }
  }, [isStudent, readOnlyPreview, service, user.uid]);

  useEffect(() => {
    if (!isStudent || readOnlyPreview) return undefined;
    const timer = window.setInterval(() => setNow(serverNow()), 1000);
    return () => window.clearInterval(timer);
  }, [isStudent, readOnlyPreview]);

  const normalizedInvitations = useMemo(
    () => invitations.map((item) => normalizeInvitation(item.id, item, now)),
    [invitations, now],
  );
  // a parent's invitation is valid all day (it is the lesson link's): shown only in its first 30 minutes
  const invitation = useMemo(
    () => newestInvitation(isParent ? normalizedInvitations.filter((item) => now - timestampMillis(item.createdAt) < PARENT_INVITE_SHOWN_MS) : normalizedInvitations, [INVITATION_STATUS.PENDING]),
    [isParent, normalizedInvitations, now],
  );

  useEffect(() => {
    if (invitation?.id !== hiddenId) setHiddenId('');
  }, [hiddenId, invitation?.id]);
  // an invitation on the screen: the room's code downloads while the student reads it
  const visibleId = isStudent && !readOnlyPreview && invitation ? invitation.id : '';
  useEffect(() => { if (visibleId) prefetchLiveClassroom(); }, [visibleId]);
  // the waiting teacher sees „õpilane nägi kutset” (live-classroom/inviteWait.js)
  useEffect(() => { if (visibleId) seenService?.markSeenNow?.(user.uid)?.catch?.(() => {}); }, [visibleId, seenService, user.uid]);

  if (!isStudent || readOnlyPreview || !invitation || hiddenId === invitation.id) return null;

  const child = firstName(invitation.studentName) || invitation.studentName;
  const respond = async (decision) => {
    setSaving(decision);
    setError('');
    try {
      await service.respond(invitation.id, decision, user);
      if (decision === INVITATION_STATUS.ACCEPTED) navigate(`/live-classroom?invitation=${encodeURIComponent(invitation.id)}`);
    } catch (nextError) {
      setError(nextError?.message || 'Tunnikutsungile ei saanud vastata.');
    } finally {
      setSaving('');
    }
  };

  return <aside className="lesson-invitation" role="dialog" aria-modal="false" aria-labelledby="lesson-invitation-title">
    <div className="lesson-invitation__icon"><Video size={24} /></div>
    <div className="lesson-invitation__content">
      <span className="eyebrow">Tunnikutsung</span>
      <h2 id="lesson-invitation-title">{isParent ? `${invitation.teacherName} kutsub tundi: ${invitation.studentName}` : `${invitation.teacherName} kutsub sind tundi`}</h2>
      <p>{invitation.title}</p>
      {isParent ? <p className="lesson-invitation__child">Liitud lapse nimel — õpetaja näeb tunnis: {child}. <span lang="ru">Вы входите за ребёнка.</span></p> : null}
      <span className="lesson-invitation__expiry"><Clock3 size={14} /> Kutse kehtib lühikest aega</span>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <div className="lesson-invitation__actions">
        <Button loading={saving === INVITATION_STATUS.ACCEPTED} disabled={Boolean(saving)} onClick={() => respond(INVITATION_STATUS.ACCEPTED)}>{isParent ? `Liitu tunniga (${child})` : 'Liitu tunniga'}</Button>
        <Button variant="secondary" loading={saving === INVITATION_STATUS.DECLINED} disabled={Boolean(saving)} onClick={() => respond(INVITATION_STATUS.DECLINED)}>Praegu ei saa</Button>
      </div>
    </div>
    <IconButton className="lesson-invitation__close" label="Peida tunnikutsung" onClick={() => setHiddenId(invitation.id)}><X size={18} /></IconButton>
  </aside>;
}
