'use strict';
// „▶ Kuula viimast katset (20 s)” on the handover card (docs/HANDOVER_CARD.md „Heli asendajale”, owner 2026-12-18).
// Pure rules of handoverClipApi: who may hear the learner's last ~20 s and which lesson's clip it is. They mirror
// `match /handoverCards` in firestore.rules: the admin and the card's own teachers always; the substitute only while
// they can read the confirmed card (forTeacherUid, before expiresAt, the calendar entry still theirs). Learners,
// parents and other staff: never. The clip itself is cut on the school Mac (tools/lesson-transcriber/studentClip.js).

const SUPER_ADMIN_EMAIL = 'zakutailo.pavel@gmail.com';
const DAY = 24 * 60 * 60 * 1000;
const RETENTION_DAYS = 60;
const CARD_ID = /^[A-Za-z0-9_-]{3,200}$/;

const clean = (value, max = 200) => String(value ?? '').trim().slice(0, max);

function millis(value) {
  if (!value) return 0;
  if (typeof value.toMillis === 'function') return value.toMillis();
  if (typeof value.toDate === 'function') return value.toDate().getTime();
  if (value instanceof Date) return value.getTime();
  if (value.seconds !== undefined) return Number(value.seconds) * 1000;
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** the signed-in account → { uid, role: admin|teacher } or null (disabled, pending, learner, parent, finance) */
function staffActor(decoded = {}, profile = {}) {
  if (!decoded?.uid) return null;
  if (profile.disabled === true || profile.status === 'disabled' || ['pending', 'rejected'].includes(profile.approvalStatus)) return null;
  const email = clean(decoded.email).toLowerCase();
  if (email === SUPER_ADMIN_EMAIL || profile.role === 'admin') return { uid: decoded.uid, role: 'admin' };
  if (profile.role === 'teacher') return { uid: decoded.uid, role: 'teacher' };
  return null;
}

/** a valid card id (the lesson + date, handoverCard.js cardIdFor) or '' */
const cardIdOf = (value) => (CARD_ID.test(clean(value)) ? clean(value) : '');

/** the card's own staff: the admin, or a teacher of the learner's card (staffCanAccessStudent) */
function ownStaff(actor, student) {
  if (!actor) return false;
  if (actor.role === 'admin') return true;
  if (!student) return false;
  return student.teacherUid === actor.uid || (Array.isArray(student.teacherUids) && student.teacherUids.includes(actor.uid));
}

/** the substitute while they can read the card (firestore.rules hcSub) */
function substituteNow(actor, card, schedule, now = Date.now()) {
  return Boolean(actor && actor.role === 'teacher' && card && card.forTeacherUid === actor.uid && card.status === 'confirmed'
    && now < millis(card.expiresAt) && schedule && schedule.teacherUid === actor.uid);
}

/** may this account hear the card's clip? */
function mayHear(actor, { card, student, schedule, now = Date.now() } = {}) {
  if (!actor || !card) return false;
  return ownStaff(actor, student) || substituteNow(actor, card, schedule, now);
}

/** the learner's newest lesson with a cut clip whose audio is still kept (60 days) → { id, path, date, ms } or null */
function newestClip(recordings = [], now = Date.now(), days = RETENTION_DAYS) {
  const usable = (Array.isArray(recordings) ? recordings : []).filter((r) => {
    if (!r || r.audioDeletedAt || !r.studentClip?.path) return false;
    if (!String(r.studentClip.path).startsWith(`lessonRecordings/${r.id}/`)) return false;
    const t = millis(r.endedAt || r.startedAt);
    return Boolean(t) && now - t < days * DAY;
  });
  usable.sort((a, b) => millis(b.startedAt) - millis(a.startedAt));
  const r = usable[0];
  if (!r) return null;
  return { id: r.id, path: r.studentClip.path, date: new Date(millis(r.startedAt)).toISOString().slice(0, 10), ms: Number(r.studentClip.ms) || 0 };
}

module.exports = { SUPER_ADMIN_EMAIL, RETENTION_DAYS, staffActor, cardIdOf, ownStaff, substituteNow, mayHear, newestClip, millis };
