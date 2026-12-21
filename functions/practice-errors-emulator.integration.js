"use strict";
// „Vea ring” (`practiceErrors/{id}`, crm-v2/src/features/practice/engine/errorLoop.js) against the real Firestore rules:
// the card's teacher or an admin creates and deletes; the learner's own account reads (also by a query on his card);
// a parent, another teacher and an outsider have no access; nothing is updated.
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
    body: JSON.stringify({ email: `loops-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: "emulator-only-password", returnSecureToken: true }),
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
const create = (path, data) => ({ update: { name: name(path), fields: fieldsOf(data) }, currentDocument: { exists: false } });
const patch = (path, data) => ({ update: { name: name(path), fields: fieldsOf(data) }, updateMask: { fieldPaths: Object.keys(data) }, currentDocument: { exists: true } });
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
async function runQuery(who, studentId) {
  const response = await fetch(`http://${DB}/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`, {
    method: "POST", headers: { Authorization: `Bearer ${who.token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "practiceErrors" }], where: { fieldFilter: { field: { fieldPath: "studentId" }, op: "EQUAL", value: { stringValue: studentId } } } } }),
  });
  return response.status;
}

test("practiceErrors: the card's teacher creates, the learner reads, a parent and others do not", async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT_ID });
  const db = admin.firestore();
  const [teacher, other, adminUser, student, parent, stranger] = await Promise.all([
    account("teacher", db), account("teacher", db), account("admin", db), account("student", db), account("parent", db), account("student", db),
  ]);
  const suffix = Math.random().toString(36).slice(2, 10);
  const card = `s-loop-${suffix}`;
  await db.doc(`students/${card}`).set({ name: "Õpilane", teacherUid: teacher.uid, linkedUserId: student.uid, linkedParentId: parent.uid });
  const loop = (by, extra = {}) => ({
    studentId: card, teacherUid: by.uid, said: "Ma lähen poes.", corrected: "Ma lähen poodi.", span: { said: [2, 3], corrected: [2, 3] },
    kind: "vorm", date: "2026-12-21", visibleFrom: "2026-12-22T06:00:00.000Z", invitationId: `inv-${suffix}`, recordingId: `inv-${suffix}_1`,
    createdAt: "2026-12-21T10:00:00.000Z", ...extra,
  });
  const id = (n) => `v${suffix}${n}`;

  assert.equal(await commit(teacher, [create(`practiceErrors/${id(1)}`, loop(teacher))]), 200, "the card's teacher");
  assert.equal(await commit(adminUser, [create(`practiceErrors/${id(2)}`, loop(adminUser, { rule: "word-order", invitationId: "" }))]), 200, "an admin");
  const minimal = loop(teacher); delete minimal.kind; delete minimal.invitationId; delete minimal.recordingId;
  assert.equal(await commit(teacher, [create(`practiceErrors/${id(3)}`, minimal)]), 200, "only the required keys („Tunni analüüs”)");

  assert.equal(await commit(other, [create(`practiceErrors/${id(4)}`, loop(other))]), 403, "another teacher");
  assert.equal(await commit(student, [create(`practiceErrors/${id(4)}`, loop(student))]), 403, "the learner");
  assert.equal(await commit(parent, [create(`practiceErrors/${id(4)}`, loop(parent))]), 403, "a parent");
  assert.equal(await commit(teacher, [create(`practiceErrors/${id(4)}`, loop(other))]), 403, "teacherUid = the writer");
  assert.equal(await commit(teacher, [create(`practiceErrors/${id(4)}`, loop(teacher, { studentId: `s-none-${suffix}` }))]), 403, "no such card");
  assert.equal(await commit(teacher, [create(`practiceErrors/${id(4)}`, loop(teacher, { said: "x".repeat(301) }))]), 403, "said ≤ 300");
  assert.equal(await commit(teacher, [create(`practiceErrors/${id(4)}`, loop(teacher, { corrected: "" }))]), 403, "a right sentence");
  assert.equal(await commit(teacher, [create(`practiceErrors/${id(4)}`, loop(teacher, { span: { said: [2, 3] } }))]), 403, "both spans");
  assert.equal(await commit(teacher, [create(`practiceErrors/${id(4)}`, loop(teacher, { span: { said: [2], corrected: [2, 3] } }))]), 403, "a span is [from, to]");
  assert.equal(await commit(teacher, [create(`practiceErrors/${id(4)}`, loop(teacher, { date: "21.12.2026" }))]), 403, "an ISO date");
  assert.equal(await commit(teacher, [create(`practiceErrors/${id(4)}`, loop(teacher, { transcript: "kõik" }))]), 403, "unknown key");

  // reading
  assert.equal(await read(teacher, `practiceErrors/${id(1)}`), 200);
  assert.equal(await read(adminUser, `practiceErrors/${id(1)}`), 200);
  assert.equal(await read(student, `practiceErrors/${id(1)}`), 200, "the learner reads his own");
  assert.equal(await runQuery(student, card), 200, "the learner lists his card's sets");
  assert.equal(await runQuery(teacher, card), 200, "the teacher lists them");
  assert.equal(await read(parent, `practiceErrors/${id(1)}`), 403, "a parent never sees it");
  assert.equal(await runQuery(parent, card), 403, "nor lists it");
  assert.equal(await read(other, `practiceErrors/${id(1)}`), 403, "another teacher");
  assert.equal(await read(stranger, `practiceErrors/${id(1)}`), 403, "another learner");

  // no update, delete by staff only
  assert.equal(await commit(teacher, [patch(`practiceErrors/${id(1)}`, { corrected: "Ma lähen kooli." })]), 403, "nothing is updated");
  assert.equal(await commit(student, [remove(`practiceErrors/${id(1)}`)]), 403, "the learner does not delete");
  assert.equal(await commit(other, [remove(`practiceErrors/${id(1)}`)]), 403, "another teacher");
  assert.equal(await commit(teacher, [remove(`practiceErrors/${id(1)}`)]), 200, "the teacher takes it back");
  assert.equal(await commit(adminUser, [remove(`practiceErrors/${id(2)}`)]), 200, "an admin");
  assert.equal((await db.doc(`practiceErrors/${id(3)}`).get()).get("said"), "Ma lähen poes.");
});
