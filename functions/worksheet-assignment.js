"use strict";

// A sheet given to a learner as her own copy (crm-v2 engine/roleCards.js: a V7 sheet with a pair task — she gets her
// own role card only). The assignment (worksheetAssignments/{id}) holds the copy, `learnerCopy: 1`; the full sheet, the
// copy's seed and the roles are in worksheetAssignmentKeys/{id}, which only staff read. The hand-in is checked here,
// against the full sheet: the page sends answers only, never a score.
//
// POST /worksheet/submit { assignmentId, answers } — the learner (her account, a parent's, or the guest of the live
// lesson the sheet belongs to). Returns what the player shows (learner-sheet.js checkedView): the marks and the score,
// and the full sheet when the sheet allows it (never for a check lesson or an exam).

const { checkedView, fromLearner, gradeAnswers, reviewAllowed } = require("./learner-sheet");
const { cleanAnswers, cleanErrorLog, cleanScore } = require("./sheet-link");

const fail = (status, message) => Object.assign(new Error(message), { status });

const OWNER_FIELDS = ["linkedUserId", "studentUid", "linkedParentId", "parentUid", "guardianUid"];
const OWNER_LISTS = ["linkedUserIds", "linkedParentIds"];

// the same people as firestore.rules ownsStudentProfile
function ownsStudentProfile(uid, studentId, student) {
  if (!uid || !student) return false;
  if (studentId === uid) return true;
  if (OWNER_FIELDS.some((field) => student[field] === uid)) return true;
  return OWNER_LISTS.some((field) => Array.isArray(student[field]) && student[field].includes(uid));
}

// the guest of a live lesson (firestore.rules liveGuestFor + liveGuestRoomSheet): only the room's sheet of that card
async function guestMayUse(db, decoded, assignment, nowMs) {
  if (decoded?.liveGuest !== true) return false;
  const grant = await db.collection("liveGuestGrants").doc(decoded.uid).get();
  if (!grant.exists) return false;
  const data = grant.data() || {};
  const expires = typeof data.expiresAt?.toMillis === "function" ? data.expiresAt.toMillis() : Date.parse(data.expiresAt || "");
  return data.studentId === assignment.studentId && expires > nowMs
    && Boolean(assignment.liveRoomKey) && assignment.liveRoomKey === data.invitationId;
}

async function learnerMayUse(db, decoded, assignment, nowMs) {
  const studentId = String(assignment?.studentId || "");
  if (!studentId) return false;
  const student = await db.collection("students").doc(studentId).get();
  if (student.exists && ownsStudentProfile(decoded?.uid, studentId, student.data())) return true;
  return guestMayUse(db, decoded, assignment, nowMs);
}

// this assignment's own recordings in Storage (homework.js uploadRecording: homework/<student>/ws_rec_<assignment>_…)
function recordingPrefixOf(bucketName, studentId, assignmentId) {
  return `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(`homework/${studentId}/ws_rec_${assignmentId}_`)}`;
}

async function loadCopy(db, assignmentId) {
  const id = String(assignmentId || "");
  if (!id || id.length > 200 || id.includes("/")) throw fail(400, "Töölehte ei leitud.");
  const ref = db.collection("worksheetAssignments").doc(id);
  const snap = await ref.get();
  if (!snap.exists) throw fail(404, "Töölehte ei leitud.");
  const assignment = snap.data() || {};
  if (!assignment.learnerCopy) throw fail(400, "See tööleht ei ole õpilase koopia.");
  const key = await db.collection("worksheetAssignmentKeys").doc(id).get();
  const full = key.exists ? key.data() : null;
  if (!full?.worksheetDoc?.blocks || full.studentId !== assignment.studentId) throw fail(409, "Töölehe võti puudub. Palu õpetajal tööleht uuesti anda.");
  return { ref, assignment, key: full };
}

// what a handed-in copy shows; the stored answers are in the full sheet's form when the full sheet comes back with
// them (reviewDoc), otherwise in the copy's form (the page shows the copy)
function storedView(key, assignment) {
  const doc = key.worksheetDoc;
  const own = assignment.reviewDoc ? (assignment.answers || {}) : fromLearner(doc, key.seed, assignment.answers || {});
  return { status: "done", score: assignment.score || null, completedAt: assignment.completedAt || "", ...(reviewAllowed(doc) ? { errorLog: assignment.errorLog || [] } : {}), ...checkedView(doc, key.seed, own) };
}

async function submitAssignment({ db, decoded, assignmentId, answers, bucketName = "", nowMs = Date.now() }) {
  const { ref, assignment, key } = await loadCopy(db, assignmentId);
  if (!(await learnerMayUse(db, decoded, assignment, nowMs))) throw fail(403, "Sellele töölehele sul ligipääsu ei ole.");
  const doc = key.worksheetDoc;
  const copyAnswers = cleanAnswers(answers, { recordingPrefix: bucketName ? recordingPrefixOf(bucketName, assignment.studentId, ref.id) : "" });
  const own = fromLearner(doc, key.seed, copyAnswers);
  const grade = gradeAnswers(doc, own);
  const score = cleanScore(grade.score);
  const errorLog = cleanErrorLog(grade.errorLog);
  const review = reviewAllowed(doc);
  const result = await db.runTransaction(async (tx) => {
    const current = (await tx.get(ref)).data() || {};
    if (current.status === "done") return { ...storedView(key, current), alreadyDone: true };
    const completedAt = new Date(nowMs).toISOString();
    const view = checkedView(doc, key.seed, own, grade);
    tx.update(ref, {
      status: "done",
      // the form the learner's page reads back: the full sheet's, when it comes back with the full sheet
      answers: review ? own : copyAnswers,
      score, errorLog, completedAt, seenByTeacher: false, updatedAt: completedAt,
      serverCheck: view.check,
      ...(review ? { reviewDoc: doc } : {}),
    });
    return { status: "done", score, completedAt, ...(review ? { errorLog } : {}), ...view };
  });
  // a homework task that pointed at this sheet (given in the lesson) is done with it (as homework.js submitWorksheet)
  if (!result.alreadyDone) await markLinkedHomework(db, assignment.studentId, ref.id, result.completedAt).catch(() => {});
  return result;
}

async function markLinkedHomework(db, studentId, assignmentId, completedAt) {
  const linked = await db.collection("homework").where("studentId", "==", studentId).where("worksheetAssignmentId", "==", assignmentId).get();
  await Promise.all(linked.docs.filter((item) => item.data().status !== "Tehtud")
    .map((item) => item.ref.update({ status: "Tehtud", submittedAt: completedAt, updatedAt: completedAt })));
}

module.exports = { learnerMayUse, ownsStudentProfile, recordingPrefixOf, submitAssignment };
