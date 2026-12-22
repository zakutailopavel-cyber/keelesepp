"use strict";

// The trigger of live-auto-mark-core.js: a Live Classroom invitation goes accepted → closed and counts as held (the
// teacher's endMark 'held', or no end mark and a 20…180 min session) → the calendar lesson is marked held on the server, in
// one transaction, idempotent (the lesson document id is the calendar's own; an existing record, a record of that
// student that day, a closed financial day or an archived card stops it). After the teacher's „märgi” without any
// calendar lesson the session gets a one-off entry `schedule/live_<first room>`; a call without „märgi” only asks the
// teacher (v2, owner 2026-12-22; rules in live-auto-mark-core.js). The result is written back to the invitation as
// `autoMark` ({ status, reason, lessonId, adHoc, via }) for support.
const functions = require("firebase-functions/v1");
const admin = require("firebase-admin");
const core = require("./live-auto-mark-core");

const LOCKED = "financialLockedDates";

/**
 * One closed room. `db` is injectable for tests.
 * → { status: 'marked' | 'skipped', reason, lessonId?, adHoc?, via? }
 */
async function autoMarkClosedRoom({ db, invitationId, before, after, now = new Date() }) {
  if (after?.status !== "closed" || before?.status === "closed") return { status: "skipped", reason: "not-closing" };
  const entriesSnap = after.studentId ? await db.collection("schedule").where("studentId", "==", after.studentId).get() : { docs: [] };
  const entries = entriesSnap.docs.map((item) => ({ id: item.id, ...item.data() }));
  // the student's other rooms: reconnects within 30 min are one session (one mark, the presence summed)
  const roomsSnap = after.studentId && after.teacherUid ? await db.collection("liveLessonInvitations").where("studentId", "==", after.studentId).get() : { docs: [] };
  const invitations = roomsSnap.docs.map((item) => ({ id: item.id, ...item.data() }));
  const found = core.resolveOccurrence({ invitationId, before, after, entries, invitations, now });
  if (!found.ok && found.confirm) {
    // a call without „märgi” and without any calendar lesson: ask the teacher, write nothing else
    await db.collection("activityLog").doc(core.confirmNoticeId(found.confirm.session, invitationId))
      .set(core.confirmNoticeRecord({ invitationId, invitation: after, confirm: found.confirm, nowIso: now.toISOString() }));
    return { status: "skipped", reason: found.reason };
  }
  if (!found.ok) return { status: "skipped", reason: found.reason };
  const { occurrenceDate } = found;
  const adHoc = Boolean(found.adHoc);
  const scheduleId = adHoc ? core.adHocScheduleId(found.session?.firstId || invitationId) : found.entry.id;
  const studentId = adHoc ? after.studentId : found.entry.studentId;
  const lessonId = core.lessonDocumentId(scheduleId, occurrenceDate, studentId);
  const nowIso = now.toISOString();
  const marked = (extra = {}) => ({ status: "marked", reason: "", lessonId, adHoc, via: found.via, ...extra });
  return db.runTransaction(async (transaction) => {
    const lessonRef = db.collection("lessons").doc(lessonId);
    const scheduleRef = db.collection("schedule").doc(scheduleId);
    const [lessonSnap, lockSnap, studentSnap, sameDaySnap, summarySnap, adHocSnap, planSnap] = await Promise.all([
      transaction.get(lessonRef),
      transaction.get(db.collection(LOCKED).doc(occurrenceDate)),
      transaction.get(db.collection("students").doc(studentId)),
      transaction.get(db.collection("lessons").where("studentId", "==", studentId).where("date", "==", occurrenceDate)),
      transaction.get(db.collection("lessonSummaries").doc(invitationId)),
      adHoc ? transaction.get(scheduleRef) : Promise.resolve(null),
      // the card's standard lesson length for an ad-hoc entry (not the call's length)
      adHoc ? transaction.get(db.collection("studentRevenuePlans").doc(studentId)) : Promise.resolve(null),
    ]);
    if (lessonSnap.exists) return { status: "skipped", reason: "already-marked", lessonId };
    if (lockSnap.exists) return { status: "skipped", reason: "period-closed" };
    const student = studentSnap.exists ? studentSnap.data() : null;
    if (!student || student.active === false || student.deletedAt || student.purgedAt) return { status: "skipped", reason: "student-archived" };
    // an invented lesson only for the card's own teacher (firestore.rules staffCanAccessStudent); a substitute's or an
    // admin's call without a calendar lesson is marked by hand
    if (adHoc && !core.teachesStudent(student, after.teacherUid)) return { status: "skipped", reason: "other-teacher" };
    const entry = adHoc
      ? (adHocSnap?.exists ? { id: scheduleId, ...adHocSnap.data() } : core.adHocEntry({ invitationId, invitation: after, student, plan: planSnap?.exists ? planSnap.data() : null, found, nowIso }))
      : found.entry;
    if (core.alreadyMarked({ entry, occurrenceDate, records: sameDaySnap.docs.map((item) => item.data()) })) return { status: "skipped", reason: "already-marked" };
    const record = core.lessonRecord({ entry, occurrenceDate, invitationId, invitation: after, note: summarySnap.exists ? summarySnap.data().note : "", nowIso });
    if (adHoc && !adHocSnap?.exists) {
      const { id: _id, ...fields } = entry;
      transaction.set(scheduleRef, fields);
    } else if (!entry.recurring) {
      transaction.set(db.collection("schedule").doc(entry.id), { status: record.status, updatedAtIso: nowIso }, { merge: true });
    }
    transaction.set(lessonRef, record);
    transaction.set(db.collection("activityLog").doc(), core.activityRecord({ record, lessonId, nowIso }));
    if (core.needsNotice(found)) transaction.set(db.collection("activityLog").doc(), core.noticeRecord({ record, lessonId, found, nowIso }));
    return marked();
  });
}

exports.autoMarkClosedRoom = autoMarkClosedRoom;

exports.autoMarkLiveLesson = functions.firestore
  .document("liveLessonInvitations/{invitationId}")
  .onUpdate(async (change, context) => {
    const before = change.before.data() || {};
    const after = change.after.data() || {};
    // only the moment the room closes (our own `autoMark` write below does not re-run it)
    if (after.status !== "closed" || before.status === "closed") return null;
    const db = admin.firestore();
    try {
      const result = await autoMarkClosedRoom({ db, invitationId: context.params.invitationId, before, after });
      await change.after.ref.set({ autoMark: { adHoc: false, lessonId: "", ...result, at: new Date().toISOString() } }, { merge: true });
    } catch (error) {
      console.error(`Live auto-mark failed for ${context.params.invitationId}:`, error.message);
      await change.after.ref.set({ autoMark: { status: "failed", reason: String(error.message || error).slice(0, 200), at: new Date().toISOString() } }, { merge: true }).catch(() => {});
    }
    return null;
  });
