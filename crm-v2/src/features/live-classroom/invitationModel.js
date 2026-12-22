export const INVITATION_STATUS = Object.freeze({
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  DECLINED: 'declined',
  CANCELLED: 'cancelled',
  CLOSED: 'closed',
});

export const ACTIVE_INVITATION_STATUSES = Object.freeze([
  INVITATION_STATUS.PENDING,
  INVITATION_STATUS.ACCEPTED,
]);

export const DEFAULT_INVITATION_STATUSES = Object.freeze([
  INVITATION_STATUS.PENDING,
]);

const clean = (value) => String(value ?? '').trim();

export function timestampMillis(value) {
  if (value?.toMillis) return value.toMillis();
  if (value?.toDate) return value.toDate().getTime();
  const parsed = Date.parse(String(value || ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

// The device clock can be wrong: a student's school laptop ran ~20 minutes ahead, so every 2-minute invitation looked
// expired the moment it arrived and was never shown. serverNow() corrects the local clock with the offset learned from
// invitations that arrive live (their server createdAt is „now” on the server); without a sample the offset is 0.
let serverClockOffsetMs = 0;

export function noteServerTime(serverMs, localMs = Date.now()) {
  if (Number.isFinite(serverMs) && serverMs > 0) serverClockOffsetMs = serverMs - localMs;
}

export function serverNow(localMs = Date.now()) {
  return localMs + serverClockOffsetMs;
}

export function resetServerClock() {
  serverClockOffsetMs = 0;
}

export function normalizeInvitation(id, data = {}, now = serverNow()) {
  const expiresAtMs = timestampMillis(data.expiresAt);
  const status = clean(data.status) || INVITATION_STATUS.PENDING;
  const expired = status === INVITATION_STATUS.PENDING && Boolean(expiresAtMs) && expiresAtMs <= now;
  return {
    id,
    ...data,
    teacherUid: clean(data.teacherUid),
    teacherName: clean(data.teacherName) || 'Õpetaja',
    studentId: clean(data.studentId),
    studentUid: clean(data.studentUid),
    studentName: clean(data.studentName) || 'Õpilane',
    title: clean(data.title) || 'Õppetund',
    status,
    roomKey: clean(data.roomKey) || id,
    expiresAtMs,
    expired,
  };
}

export function isInvitationRouteUsable(invitation) {
  return Boolean(
    invitation
    && !invitation.expired
    && ACTIVE_INVITATION_STATUSES.includes(invitation.status),
  );
}

export function studentAccountUid(student = {}) {
  const candidates = [student.studentUid, student.linkedUserId, ...(Array.isArray(student.linkedUserIds) ? student.linkedUserIds : [])];
  return clean(candidates.find((value) => clean(value)));
}

// the parents' accounts of a card (the rules' ownsStudentProfile, parent part); the first is the card's main parent —
// the server sends the lesson invitation of a child without a login of their own there (functions/live-guest.js)
export function parentAccountUids(student = {}) {
  const candidates = [student.parentUid, student.linkedParentId, student.guardianUid, ...(Array.isArray(student.linkedParentIds) ? student.linkedParentIds : [])];
  return [...new Set(candidates.map(clean).filter(Boolean))];
}

// a parent's open lesson of one child (owner 2026-12-22): the invitation the server addressed to the parent
// (viaParent), pending for at most 30 minutes (an invitation the teacher forgot does not hang there all day) or
// accepted in the last 3 hours (back into a running lesson)
export const PARENT_INVITE_SHOWN_MS = 30 * 60_000;
export function openChildLesson(invitations = [], studentIds = [], now = serverNow()) {
  const ids = new Set(studentIds.map(clean).filter(Boolean));
  const since = (item) => now - (timestampMillis(item.createdAt) || Date.parse(item.createdAtIso || '') || 0);
  return [...invitations]
    .filter((item) => ids.has(item.studentId) && (item.roomKey || item.id) === item.id && !item.expired)
    .filter((item) => (item.status === INVITATION_STATUS.PENDING && since(item) < PARENT_INVITE_SHOWN_MS)
      || (item.status === INVITATION_STATUS.ACCEPTED && since(item) < 3 * 3_600_000))
    .sort((a, b) => since(a) - since(b))[0] || null;
}

export const firstName = (name) => clean(name).split(/\s+/)[0] || '';

export function eligibleInvitationStudents(students = []) {
  return students
    .filter((student) => student?.id && student.active !== false && studentAccountUid(student))
    .map((student) => ({ ...student, invitationStudentUid: studentAccountUid(student) }))
    .sort((left, right) => clean(left.name).localeCompare(clean(right.name), 'et', { sensitivity: 'base' }));
}

// every active student of the teacher for the workspace; a card without a login account can be prepared for, but the
// invitation needs the account (invitationStudentUid '' → the invite button explains it)
export function workspaceStudents(students = []) {
  return students
    .filter((student) => student?.id && student.active !== false)
    .map((student) => ({ ...student, invitationStudentUid: studentAccountUid(student), invitationParentUid: studentAccountUid(student) ? '' : (parentAccountUids(student)[0] || '') }))
    .sort((left, right) => clean(left.name).localeCompare(clean(right.name), 'et', { sensitivity: 'base' }));
}

export function newestInvitation(invitations = [], statuses = DEFAULT_INVITATION_STATUSES) {
  return [...invitations]
    .filter((invitation) => statuses.includes(invitation.status) && !invitation.expired)
    .sort((left, right) => timestampMillis(right.createdAt) - timestampMillis(left.createdAt))[0] || null;
}

// Why the learner's room for invitation `before` is no longer shown (LiveClassroomPage report, 2026-12-07): the
// listener failed, the invitation vanished from the list, its status changed, or the page now shows another one.
export function roomExitReason({ before, now, streamError = '', routeId = '' } = {}) {
  if (streamError) return 'listener error';
  if (!before) return 'invitation gone from list';
  if (before.status !== INVITATION_STATUS.ACCEPTED) return `status ${before.status || '?'}`;
  if (now && now.id !== before.id) return `another invitation (${now.status || '?'})`;
  if (!routeId) return 'route lost ?invitation';
  return 'unknown';
}
