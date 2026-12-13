"use strict";
// „Mis oli raske?” is for staff only (owner 2026-12-14: families see only what we open), against the real rules:
//   lessonStaffMarks/{lessonId}  — the lesson's / the card's teacher and an admin read and write; the student, the
//                                   parent, another teacher and finance never read it (get or query) nor write it
//   practiceFocus/{studentId}    — the student and the parent read only their own card's grammar topic weights; staff
//                                   of the card write it, with nothing but whole numbers for cases / order / verb
// and the lesson record itself stays readable by the family (so the staff-only fields must never be written there).
const test = require("node:test");
const assert = require("node:assert/strict");
const admin = require("firebase-admin");

const PROJECT_ID = "demo-keelesepp-finance";
const AUTH = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const DB = process.env.FIRESTORE_EMULATOR_HOST;
const name = (path) => `projects/${PROJECT_ID}/databases/(default)/documents/${path}`;

function safe() {
  assert.equal(process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT, PROJECT_ID);
  assert.match(AUTH || "", /^(127\.0\.0\.1|localhost):\d+$/);
  assert.match(DB || "", /^(127\.0\.0\.1|localhost):\d+$/);
}
async function account(role, db) {
  const response = await fetch(`http://${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: `staffmarks-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: "emulator-only-password", returnSecureToken: true }),
  });
  const body = await response.json();
  const uid = JSON.parse(Buffer.from(body.idToken.split(".")[1], "base64url")).sub;
  await db.doc(`users/${uid}`).set({ role });
  return { token: body.idToken, uid };
}
function encode(value) {
  if (value === null) return { nullValue: null };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encode) } };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (typeof value === "object") return { mapValue: { fields: Object.fromEntries(Object.entries(value).map(([k, v]) => [k, encode(v)])) } };
  return { stringValue: String(value) };
}
const fieldsOf = (data) => Object.fromEntries(Object.entries(data).map(([k, v]) => [k, encode(v)]));
// setDoc() of the CRM: the whole document, created or replaced
const put = (path, data) => ({ update: { name: name(path), fields: fieldsOf(data) } });
const remove = (path) => ({ delete: name(path) });
async function commit(who, writes) {
  const response = await fetch(`http://${DB}/v1/projects/${PROJECT_ID}/databases/(default)/documents:commit`, {
    method: "POST", headers: { Authorization: `Bearer ${who.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ writes }),
  });
  return response.status;
}
async function read(who, path) {
  return (await fetch(`http://${DB}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${path}`, { headers: { Authorization: `Bearer ${who.token}` } })).status;
}
async function runQuery(who, collectionId, filters) {
  const field = ([fieldPath, value]) => ({ fieldFilter: { field: { fieldPath }, op: "EQUAL", value: encode(value) } });
  const where = filters.length === 1 ? field(filters[0]) : { compositeFilter: { op: "AND", filters: filters.map(field) } };
  const response = await fetch(`http://${DB}/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`, {
    method: "POST", headers: { Authorization: `Bearer ${who.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId }], where } }),
  });
  return response.status;
}

test("„Mis oli raske?” marks are staff only; the family reads only its own practice focus", async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT_ID });
  const db = admin.firestore();
  const [adminUser, teacher, otherTeacher, substitute, finance, student, parent, otherStudent] = await Promise.all([
    account("admin", db), account("teacher", db), account("teacher", db), account("teacher", db), account("finance", db), account("student", db), account("parent", db), account("student", db),
  ]);
  const suffix = Math.random().toString(36).slice(2);
  const card = `st-marks-${suffix}`;
  const otherCard = `st-marks-other-${suffix}`;
  const lesson = `lesson-marks-${suffix}`;
  const subLesson = `lesson-marks-sub-${suffix}`;
  await db.doc(`students/${card}`).set({ name: "Mari Tamm", teacherUid: teacher.uid, linkedUserId: student.uid, linkedParentId: parent.uid });
  await db.doc(`students/${otherCard}`).set({ name: "Jaan Kask", teacherUid: otherTeacher.uid, linkedUserId: otherStudent.uid });
  await db.doc(`lessons/${lesson}`).set({ studentId: card, teacherUid: teacher.uid, date: "2026-12-10", time: "15:00", status: "Toimunud", notes: "Tegime: käänded." });
  // a lesson another teacher held with this card's student (a substitution)
  await db.doc(`lessons/${subLesson}`).set({ studentId: card, teacherUid: substitute.uid, date: "2026-12-11", time: "15:00", status: "Toimunud", notes: "Asendustund." });

  const mark = (by, extra = {}) => ({ studentId: card, teacherUid: teacher.uid, date: "2026-12-10", time: "15:00", difficulties: ["cases", "speaking"], updatedAt: "2026-12-10T16:00:00.000Z", updatedByUid: by.uid, ...extra });
  const markPath = `lessonStaffMarks/${lesson}`;

  // --- writes
  assert.equal(await commit(student, [put(markPath, mark(student))]), 403, "the student cannot write a mark");
  assert.equal(await commit(parent, [put(markPath, mark(parent))]), 403, "the parent cannot write a mark");
  assert.equal(await commit(finance, [put(markPath, mark(finance))]), 403, "finance cannot write a mark");
  assert.equal(await commit(otherTeacher, [put(markPath, mark(otherTeacher))]), 403, "a teacher who does not hold the lesson cannot write its mark");
  assert.equal(await commit(teacher, [put(markPath, mark(adminUser))]), 403, "updatedByUid = the writer");
  assert.equal(await commit(teacher, [put(markPath, mark(teacher, { studentId: otherCard }))]), 403, "the mark's student = the lesson's student");
  assert.equal(await commit(teacher, [put(markPath, mark(teacher, { teacherUid: otherTeacher.uid }))]), 403, "the mark's teacher = the lesson's teacher");
  assert.equal(await commit(teacher, [put(markPath, mark(teacher, { notes: "õpetaja tekst" }))]), 403, "no free text keys");
  assert.equal(await commit(teacher, [put(markPath, mark(teacher, { noteSource: "other" }))]), 403, "noteSource is draft or nothing");
  assert.equal(await commit(teacher, [put(markPath, mark(teacher, { difficulties: "cases" }))]), 403, "difficulties is a list");
  assert.equal(await commit(teacher, [put(markPath, mark(teacher, { difficulties: Array(8).fill("cases") }))]), 403, "at most 7 chips");
  assert.equal(await commit(teacher, [put(`lessonStaffMarks/no-such-lesson-${suffix}`, mark(teacher))]), 403, "no mark without its lesson");
  assert.equal(await commit(teacher, [put(markPath, mark(teacher, { noteSource: "draft" }))]), 200, "the lesson's teacher writes the mark");
  assert.equal(await commit(teacher, [put(markPath, mark(teacher, { difficulties: [] }))]), 200, "and changes it („nothing was hard”)");
  assert.equal(await commit(adminUser, [put(markPath, mark(adminUser))]), 200, "an admin writes it");
  assert.equal(await commit(substitute, [put(`lessonStaffMarks/${subLesson}`, mark(substitute, { teacherUid: substitute.uid, date: "2026-12-11" }))]), 200, "a substitute marks the lesson he held");

  // --- reads of the staff-only mark
  assert.equal(await read(teacher, markPath), 200, "the teacher reads it");
  assert.equal(await read(adminUser, markPath), 200, "an admin reads it");
  assert.equal(await read(teacher, `lessonStaffMarks/${subLesson}`), 200, "the card's teacher reads a substitute's mark of his student");
  assert.equal(await read(substitute, `lessonStaffMarks/${subLesson}`), 200, "the substitute reads his own mark");
  assert.equal(await read(substitute, markPath), 403, "but not the card's other marks");
  assert.equal(await read(student, markPath), 403, "the student cannot read it");
  assert.equal(await read(parent, markPath), 403, "the parent cannot read it");
  assert.equal(await read(otherTeacher, markPath), 403, "another teacher cannot read it");
  assert.equal(await read(finance, markPath), 403, "finance cannot read it");
  assert.equal(await read(otherStudent, markPath), 403, "another student cannot read it");
  // the CRM's query (lessonStaffMarks.js listForStudent): where studentId == card
  assert.equal(await runQuery(teacher, "lessonStaffMarks", [["studentId", card]]), 200, "the card's teacher lists the card's marks");
  assert.equal(await runQuery(adminUser, "lessonStaffMarks", [["studentId", card]]), 200, "an admin lists them");
  assert.equal(await runQuery(student, "lessonStaffMarks", [["studentId", card]]), 403, "the student cannot list them");
  assert.equal(await runQuery(parent, "lessonStaffMarks", [["studentId", card]]), 403, "the parent cannot list them");
  assert.equal(await runQuery(otherTeacher, "lessonStaffMarks", [["studentId", card]]), 403, "another teacher cannot list them");
  assert.equal(await runQuery(student, "lessonStaffMarks", [["studentId", card], ["teacherUid", teacher.uid]]), 403, "nor with the lesson query's own filters");

  // the lesson record itself stays open to the family: that is why the staff-only fields are not on it
  assert.equal(await read(student, `lessons/${lesson}`), 200, "the student reads the lesson record");
  assert.equal(await read(parent, `lessons/${lesson}`), 200, "the parent reads the lesson record");

  // --- practiceFocus: grammar topic weights only
  const focus = (by, extra = {}) => ({ topics: { cases: 3, verb: 1 }, updatedAt: "2026-12-10T16:00:01.000Z", updatedByUid: by.uid, ...extra });
  const focusPath = `practiceFocus/${card}`;
  assert.equal(await commit(student, [put(focusPath, focus(student))]), 403, "the student cannot write the focus");
  assert.equal(await commit(parent, [put(focusPath, focus(parent))]), 403, "the parent cannot write the focus");
  assert.equal(await commit(otherTeacher, [put(focusPath, focus(otherTeacher))]), 403, "another card's teacher cannot write it");
  assert.equal(await commit(teacher, [put(focusPath, focus(teacher, { topics: { cases: 3, speaking: 2 } }))]), 403, "only the three grammar topics");
  assert.equal(await commit(teacher, [put(focusPath, focus(teacher, { topics: { cases: "õpetaja tekst" } }))]), 403, "weights are whole numbers, never text");
  assert.equal(await commit(teacher, [put(focusPath, focus(teacher, { note: "tekst" }))]), 403, "no other keys");
  assert.equal(await commit(teacher, [put(focusPath, focus(adminUser))]), 403, "updatedByUid = the writer");
  assert.equal(await commit(teacher, [put(focusPath, focus(teacher))]), 200, "the card's teacher writes the focus");
  assert.equal(await commit(teacher, [put(focusPath, focus(teacher, { topics: {} }))]), 200, "and empties it");
  assert.equal(await commit(adminUser, [put(focusPath, focus(adminUser))]), 200, "an admin writes it");
  assert.equal(await read(student, focusPath), 200, "the student reads his own focus");
  assert.equal(await read(parent, focusPath), 200, "the parent reads the child's focus");
  assert.equal(await read(teacher, focusPath), 200, "the teacher reads it");
  assert.equal(await read(otherStudent, focusPath), 403, "another student cannot read it");
  assert.equal(await read(otherTeacher, focusPath), 403, "another card's teacher cannot read it");
  assert.equal(await read(finance, focusPath), 403, "finance cannot read it");
  assert.equal(await commit(teacher, [remove(focusPath)]), 403, "the focus is never deleted");

  // --- deleting a mark (the CRM removes it with the lesson mark)
  assert.equal(await commit(student, [remove(markPath)]), 403, "the student cannot delete a mark");
  assert.equal(await commit(otherTeacher, [remove(markPath)]), 403, "another teacher cannot delete it");
  assert.equal(await commit(teacher, [remove(markPath)]), 200, "the lesson's teacher deletes it");
  assert.equal(await commit(adminUser, [remove(`lessonStaffMarks/${subLesson}`)]), 200, "an admin deletes one");
});
