"use strict";
// „Tasememõõt” (docs/LEVEL_MEASUREMENT.md) against the real rules: `levelMeasurements/{id}` (4 × 0–5 points) is written
// and read only by the admin and the card's teacher; `levelSignals/{id}` holds only colours r / y / g, which the student
// reads; the parents read neither; nothing is deleted.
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
    body: JSON.stringify({ email: `lm-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: "emulator-only-password", returnSecureToken: true }),
  });
  const body = await response.json();
  const uid = JSON.parse(Buffer.from(body.idToken.split(".")[1], "base64url")).sub;
  await db.doc(`users/${uid}`).set({ role, displayName: `LM ${role}` });
  return { token: body.idToken, uid };
}
function encode(value) {
  if (value === null) return { nullValue: null };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encode) } };
  return { stringValue: String(value) };
}
const fields = (data) => Object.fromEntries(Object.entries(data).map(([k, v]) => [k, encode(v)]));
async function commit(who, writes) {
  const response = await fetch(`http://${DB}/v1/projects/${PROJECT_ID}/databases/(default)/documents:commit`, {
    method: "POST", headers: { Authorization: `Bearer ${who.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ writes }),
  });
  return response.status;
}
const create = (path, data) => ({ update: { name: name(path), fields: fields(data) }, currentDocument: { exists: false } });
const change = (path, data) => ({ update: { name: name(path), fields: fields(data) }, updateMask: { fieldPaths: Object.keys(data) }, currentDocument: { exists: true } });
const overwrite = (path, data) => ({ update: { name: name(path), fields: fields(data) } });
const remove = (path) => ({ delete: name(path) });
// another teacher's own learner B: he may not pull learner A's document over to B by changing `studentId`
async function otherCard(db, teacher, prefix) {
  const id = `${prefix}-b-${Math.random().toString(36).slice(2)}`;
  await db.doc(`students/${id}`).set({ name: "Mart", teacherUid: teacher.uid, teacherUids: [teacher.uid], active: true });
  return id;
}
async function read(who, path) {
  return (await fetch(`http://${DB}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${path}`, { headers: { Authorization: `Bearer ${who.token}` } })).status;
}
async function list(who, collectionId, studentId) {
  const response = await fetch(`http://${DB}/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`, {
    method: "POST", headers: { Authorization: `Bearer ${who.token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: collectionId }], where: { fieldFilter: { field: { fieldPath: "studentId" }, op: "EQUAL", value: { stringValue: studentId } } } } }),
  });
  const body = await response.json().catch(() => []);
  return { status: response.status, count: Array.isArray(body) ? body.filter((row) => row.document).length : 0 };
}

const measurement = (who, studentId, extra = {}) => ({ studentId, subject: "Eesti keel", level: "B1", point: "algus", date: "2026-10-05", scores: [3, 2, 2, 2], by: who.uid, byName: "Õpetaja", at: "2026-10-05T10:00:00.000Z", ...extra });
const signal = (studentId, extra = {}) => ({ studentId, subject: "Eesti keel", lights: "y--", months: "2026-10,,", at: "2026-10-05T10:00:00.000Z", ...extra });

test("levelMeasurements: only the card's staff write and read the points; the student and the parents never read them", async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT_ID });
  const db = admin.firestore();
  const [boss, teacher, otherTeacher, student, parent] = await Promise.all([
    account("admin", db), account("teacher", db), account("teacher", db), account("student", db), account("parent", db),
  ]);
  const studentId = `lm-student-${Math.random().toString(36).slice(2)}`;
  await db.doc(`students/${studentId}`).set({ name: "Polina", teacherUid: teacher.uid, teacherUids: [teacher.uid], linkedUserId: student.uid, studentUid: student.uid, linkedParentIds: [parent.uid], active: true });
  const algus = `levelMeasurements/${studentId}__eesti-keel__algus`;

  assert.equal(await commit(teacher, [create(algus, measurement(teacher, studentId))]), 200, "the student's teacher saves a measurement");
  assert.equal(await commit(boss, [create(`levelMeasurements/${studentId}__eesti-keel__keskel`, measurement(boss, studentId, { point: "keskel", scores: [4, 3, 3, 3] }))]), 200, "the admin too");
  assert.equal(await commit(otherTeacher, [create(`levelMeasurements/x-${studentId}`, measurement(otherTeacher, studentId))]), 403, "another teacher cannot");
  assert.equal(await commit(student, [create(`levelMeasurements/s-${studentId}`, measurement(student, studentId))]), 403, "the student cannot write");
  assert.equal(await commit(parent, [create(`levelMeasurements/p-${studentId}`, measurement(parent, studentId))]), 403, "a parent cannot write");
  assert.equal(await commit(teacher, [create(`levelMeasurements/f-${studentId}`, measurement(boss, studentId))]), 403, "`by` is the writer");
  assert.equal(await commit(teacher, [create(`levelMeasurements/b-${studentId}`, measurement(teacher, studentId, { scores: [6, 2, 2, 2] }))]), 403, "points 0–5");
  assert.equal(await commit(teacher, [create(`levelMeasurements/c-${studentId}`, measurement(teacher, studentId, { scores: [3, 2, 2] }))]), 403, "four points");
  assert.equal(await commit(teacher, [create(`levelMeasurements/d-${studentId}`, measurement(teacher, studentId, { point: "vahel" }))]), 403, "the point is algus / keskel / lopp");
  assert.equal(await commit(teacher, [create(`levelMeasurements/e-${studentId}`, measurement(teacher, studentId, { extra: "x" }))]), 403, "no extra fields");
  assert.equal(await commit(teacher, [change(algus, { scores: [4, 3, 2, 2], by: teacher.uid, at: "2026-10-06T10:00:00.000Z" })]), 200, "the teacher corrects it");
  assert.equal(await commit(otherTeacher, [change(algus, { scores: [0, 0, 0, 0], by: otherTeacher.uid })]), 403);
  const theirs = await otherCard(db, otherTeacher, "lm");
  assert.equal(await commit(otherTeacher, [change(algus, { studentId: theirs, by: otherTeacher.uid })]), 403, "no taking A's measurement over to B");
  assert.equal(await commit(otherTeacher, [overwrite(algus, measurement(otherTeacher, theirs))]), 403, "not by a full overwrite either");
  assert.equal(await commit(teacher, [change(algus, { point: "lopp", by: teacher.uid })]), 403, "the point stays");
  assert.equal(await commit(teacher, [change(algus, { subject: "Inglise keel", by: teacher.uid })]), 403, "the subject stays");
  assert.equal(await commit(teacher, [remove(algus)]), 403, "never deleted");
  assert.equal(await commit(boss, [remove(algus)]), 403, "not even by the admin");

  for (const who of [boss, teacher]) assert.equal(await read(who, algus), 200);
  for (const who of [otherTeacher, student, parent]) assert.equal(await read(who, algus), 403, "no points outside the card's staff");
  assert.deepEqual(await list(teacher, "levelMeasurements", studentId), { status: 200, count: 2 });
  assert.equal((await list(student, "levelMeasurements", studentId)).status, 403, "the student cannot list the points");
  assert.equal((await list(parent, "levelMeasurements", studentId)).status, 403, "the parent cannot list the points");
});

test("levelSignals: the colours only — the student reads them, the parents and other teachers do not", async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT_ID });
  const db = admin.firestore();
  const [teacher, otherTeacher, student, parent] = await Promise.all([account("teacher", db), account("teacher", db), account("student", db), account("parent", db)]);
  const studentId = `ls-student-${Math.random().toString(36).slice(2)}`;
  await db.doc(`students/${studentId}`).set({ name: "Polina", teacherUid: teacher.uid, teacherUids: [teacher.uid], linkedUserId: student.uid, studentUid: student.uid, linkedParentIds: [parent.uid], active: true });
  const path = `levelSignals/${studentId}__eesti-keel`;

  assert.equal(await commit(teacher, [create(path, signal(studentId))]), 200, "the teacher writes the colours");
  assert.equal(await commit(teacher, [change(path, { lights: "yg-", months: "2026-10,2026-11,", at: "2026-11-23T10:00:00.000Z" })]), 200);
  assert.equal(await commit(teacher, [create(`levelSignals/n-${studentId}`, signal(studentId, { lights: "13-" }))]), 403, "no numbers in the colours");
  assert.equal(await commit(teacher, [create(`levelSignals/m-${studentId}`, signal(studentId, { months: "13/20" }))]), 403, "no score in the months");
  assert.equal(await commit(teacher, [create(`levelSignals/x-${studentId}`, signal(studentId, { total: 13 }))]), 403, "no extra fields");
  assert.equal(await commit(student, [change(path, { lights: "ggg" })]), 403, "the student never writes");
  assert.equal(await commit(otherTeacher, [change(path, { lights: "rrr" })]), 403);
  const theirs = await otherCard(db, otherTeacher, "ls");
  assert.equal(await commit(otherTeacher, [change(path, { studentId: theirs })]), 403, "no taking A's colours over to B");
  assert.equal(await commit(otherTeacher, [overwrite(path, signal(theirs))]), 403, "not by a full overwrite either");
  assert.equal(await commit(teacher, [change(path, { subject: "Inglise keel" })]), 403, "the subject stays");
  assert.equal(await commit(parent, [change(path, { lights: "ggg" })]), 403);

  assert.equal(await read(student, path), 200, "the student reads her colours");
  assert.deepEqual(await list(student, "levelSignals", studentId), { status: 200, count: 1 });
  assert.equal(await read(parent, path), 403, "parents are not shown the measurement");
  assert.equal(await read(otherTeacher, path), 403);
  assert.equal(await commit(teacher, [remove(path)]), 403, "never deleted");
});
