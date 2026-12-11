"use strict";

// Who may ask languageApi /own-word (bug 2026-12-12: „Puuduta sõna” found no translation for students in Live Classroom,
// while it worked for staff). Before, only an active school account (users/{uid}) passed; a guest who joined by the
// teacher's lesson link (functions/live-guest.js, uid `guest_…`, no users doc) got 403 and the word card showed
// „Tõlget ei leitud”. Now also:
//  - a guest with a live grant (liveGuestGrants/{uid} not expired, its invitation still accepted) — quota per invitation;
//  - a signed-in student without an active profile who is in a lesson now: an accepted invitation of the last hours
//    with studentUid == uid, or an open group room with uid among memberUids — quota per uid.
// Only /own-word uses this; /translate, /forms, /speak, /evaluate, /word stay staff-only.

const LESSON_WINDOW_MS = 12 * 3600_000;

const millis = (value) => {
  if (!value) return 0;
  if (typeof value.toMillis === "function") return value.toMillis();
  if (value instanceof Date) return value.getTime();
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : 0;
};

// an invitation of a lesson that is going on: accepted and started within the last hours
function liveInvitation(data = {}, nowMs = Date.now()) {
  if (data.status !== "accepted") return false;
  const started = millis(data.createdAt) || millis(data.createdAtIso);
  return started > 0 && nowMs - started < LESSON_WINDOW_MS;
}

async function guestAccess({ db, uid, nowMs }) {
  const grant = await db.collection("liveGuestGrants").doc(uid).get();
  if (!grant.exists) return null;
  const data = grant.data() || {};
  if (!data.invitationId || millis(data.expiresAt) <= nowMs) return null;
  const invitation = await db.collection("liveLessonInvitations").doc(String(data.invitationId)).get();
  if (!invitation.exists) return null;
  const current = invitation.data() || {};
  if (current.status !== "accepted" || current.studentUid !== uid) return null;
  return { quotaKey: `invite_${data.invitationId}`, via: "guest" };
}

async function lessonAccess({ db, uid, nowMs }) {
  const invitations = await db.collection("liveLessonInvitations").where("studentUid", "==", uid).limit(20).get();
  if (invitations.docs.some((doc) => liveInvitation(doc.data(), nowMs))) return { quotaKey: uid, via: "lesson" };
  const rooms = await db.collection("liveGroupRooms").where("memberUids", "array-contains", uid).limit(20).get();
  if (rooms.docs.some((doc) => doc.data()?.status === "open")) return { quotaKey: uid, via: "group" };
  return null;
}

// → { quotaKey, via } or null (the caller answers 403). `activeProfile`: the users/{uid} check already done.
async function ownWordAccess({ db, decoded, activeProfile, nowMs = Date.now() }) {
  const uid = String(decoded?.uid || "");
  if (!uid) return null;
  if (activeProfile) return { quotaKey: uid, via: "account" };
  if (decoded.liveGuest === true || uid.startsWith("guest_")) return guestAccess({ db, uid, nowMs });
  return lessonAccess({ db, uid, nowMs });
}

module.exports = { ownWordAccess, liveInvitation, LESSON_WINDOW_MS };
