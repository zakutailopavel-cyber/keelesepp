"use strict";

// „Lapsevanemad” for a teacher (2026-12-18): the administrator reads every users account; a teacher reads staff accounts,
// the own account and the student / parent accounts linked (users.linkedStudentIds, first 2) to the own students' cards.
// Parents and students keep reading only the own account. Also the students update rule (one merged field list).
const test = require("node:test");
const assert = require("node:assert/strict");
const admin = require("firebase-admin");

const PROJECT_ID = "demo-keelesepp-finance";
const AUTH_EMULATOR = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const FIRESTORE_EMULATOR = process.env.FIRESTORE_EMULATOR_HOST;
const BASE = () => `http://${FIRESTORE_EMULATOR}/v1/projects/${PROJECT_ID}/databases/(default)/documents`;

function requireSafeEmulatorEnvironment() {
  const activeProject = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "";
  if (activeProject !== PROJECT_ID) throw new Error(`Refusing integration test for non-demo project: ${activeProject || "missing"}`);
  if (!/^(127\.0\.0\.1|localhost):\d+$/.test(AUTH_EMULATOR || "") || !/^(127\.0\.0\.1|localhost):\d+$/.test(FIRESTORE_EMULATOR || "")) {
    throw new Error("Auth and Firestore emulator hosts are required");
  }
}
function db() {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT_ID });
  return admin.firestore();
}
const tokenUid = (token) => JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")).user_id;
async function auth(kind, email) {
  const response = await fetch(`http://${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:${kind}?key=demo-key`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "emulator-only-password", returnSecureToken: true }),
  });
  const body = await response.json();
  if (!response.ok || !body.idToken) throw new Error(`${kind} failed`);
  return body.idToken;
}
async function account(email, profile) {
  let t;
  try { t = await auth("signUp", email); } catch { t = await auth("signInWithPassword", email); }
  await db().collection("users").doc(tokenUid(t)).set({ email, displayName: email, ...profile });
  return { token: t, uid: tokenUid(t) };
}
async function read(t, path) {
  const response = await fetch(`${BASE()}/${path}`, { headers: { Authorization: `Bearer ${t}` } });
  return response.status;
}
async function runQuery(t, where) {
  const response = await fetch(`${BASE()}:runQuery`, {
    method: "POST", headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: "users" }], ...(where ? { where } : {}) } }),
  });
  return response.status;
}
function value(v) {
  if (Array.isArray(v)) return { arrayValue: { values: v.map(value) } };
  return { stringValue: String(v) };
}
async function patch(t, path, data) {
  const mask = Object.keys(data).map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join("&");
  const response = await fetch(`${BASE()}/${path}?${mask}`, {
    method: "PATCH", headers: { Authorization: `Bearer ${t}`, "Content-Type": "application/json" },
    body: JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, x]) => [k, value(x)])) }),
  });
  return response.status;
}

test("a teacher reads staff and the own students' families in users, nothing else; admin, parent and student unchanged", async () => {
  requireSafeEmulatorEnvironment();
  const s = `uts-${Date.now()}`;
  const boss = await account(`${s}-admin@example.com`, { role: "admin" });
  const teacher = await account(`${s}-teacher@example.com`, { role: "teacher" });
  const otherTeacher = await account(`${s}-teacher2@example.com`, { role: "teacher" });
  await db().doc(`students/${s}-own`).set({ name: "Own", teacherUid: teacher.uid, teacherUids: [teacher.uid] });
  await db().doc(`students/${s}-own3`).set({ name: "Own third", teacherUids: [teacher.uid] });
  await db().doc(`students/${s}-foreign`).set({ name: "Foreign", teacherUid: otherTeacher.uid });
  const parent = await account(`${s}-parent@example.com`, { role: "parent", linkedStudentIds: [`${s}-own`] });
  const parentSecond = await account(`${s}-parent2@example.com`, { role: "parent", linkedStudentIds: [`${s}-foreign`, `${s}-own3`] });
  const parentThird = await account(`${s}-parent3@example.com`, { role: "parent", linkedStudentIds: [`${s}-foreign`, "nope", `${s}-own3`] });
  const learner = await account(`${s}-learner@example.com`, { role: "student", linkedStudentIds: [`${s}-own`] });
  const stranger = await account(`${s}-stranger@example.com`, { role: "parent", linkedStudentIds: [`${s}-foreign`] });
  const loose = await account(`${s}-loose@example.com`, { role: "parent" });

  // teacher: own students' family accounts, staff, the own account
  assert.equal(await read(teacher.token, `users/${parent.uid}`), 200, "parent of an own student");
  assert.equal(await read(teacher.token, `users/${parentSecond.uid}`), 200, "own card second in linkedStudentIds");
  // only the first two linked cards are checked (each check costs get() calls; the rules limit is 10)
  assert.equal(await read(teacher.token, `users/${parentThird.uid}`), 403, "own card third in linkedStudentIds");
  assert.equal(await read(teacher.token, `users/${learner.uid}`), 200, "student account of an own card");
  assert.equal(await read(teacher.token, `users/${otherTeacher.uid}`), 200, "another teacher");
  assert.equal(await read(teacher.token, `users/${boss.uid}`), 200, "an administrator");
  assert.equal(await read(teacher.token, `users/${teacher.uid}`), 200, "own account");
  // teacher: nobody else
  assert.equal(await read(teacher.token, `users/${stranger.uid}`), 403, "parent of another teacher's student");
  assert.equal(await read(teacher.token, `users/${loose.uid}`), 403, "parent with no linked card");
  assert.equal(await read(teacher.token, `users/${s}-missing`), 403, "a missing account");
  assert.equal(await runQuery(teacher.token), 403, "the whole users collection");
  assert.equal(await runQuery(teacher.token, { fieldFilter: { field: { fieldPath: "role" }, op: "IN", value: { arrayValue: { values: [{ stringValue: "admin" }, { stringValue: "teacher" }] } } } }), 200, "the staff list (teachersService.list)");
  assert.equal(await runQuery(teacher.token, { fieldFilter: { field: { fieldPath: "role" }, op: "EQUAL", value: { stringValue: "parent" } } }), 403, "all parents");
  const byIds = (uids) => ({ fieldFilter: { field: { fieldPath: "__name__" }, op: "IN", value: { arrayValue: { values: uids.map((u) => ({ referenceValue: `projects/${PROJECT_ID}/databases/(default)/documents/users/${u}` })) } } } });
  // the client's batch read (crm-v2 services/firebase/userDocs.js): all own → one query; one foreign id → refused, read one by one
  assert.equal(await runQuery(teacher.token, byIds([parent.uid, learner.uid])), 200, "batch of own families");
  assert.equal(await runQuery(teacher.token, byIds([parent.uid, stranger.uid])), 403, "batch with a foreign account");

  // admin: everything
  assert.equal(await read(boss.token, `users/${stranger.uid}`), 200);
  assert.equal(await read(boss.token, `users/${loose.uid}`), 200);
  assert.equal(await runQuery(boss.token), 200);

  // parent and student: only the own account
  assert.equal(await read(parent.token, `users/${parent.uid}`), 200);
  assert.equal(await read(parent.token, `users/${stranger.uid}`), 403);
  assert.equal(await read(parent.token, `users/${teacher.uid}`), 403);
  assert.equal(await read(learner.token, `users/${learner.uid}`), 200);
  assert.equal(await read(learner.token, `users/${parent.uid}`), 403);
  assert.equal(await runQuery(parent.token), 403);
});

test("students update: one field list for the teacher, tariff fields for nobody in the browser", async () => {
  requireSafeEmulatorEnvironment();
  const s = `uts2-${Date.now()}`;
  const boss = await account(`${s}-admin@example.com`, { role: "admin" });
  const teacher = await account(`${s}-teacher@example.com`, { role: "teacher" });
  await db().doc(`students/${s}-card`).set({ name: "Card", teacherUid: teacher.uid });
  await db().doc(`students/${s}-trashed`).set({ name: "Trashed", teacherUid: teacher.uid, deletedAt: "2026-12-01" });
  const card = `students/${s}-card`;
  assert.equal(await patch(teacher.token, card, { level: "A2" }), 200, "teacher edits an own card");
  for (const field of ["linkedParentId", "teacher", "deletedAt", "parentEmail", "facebook", "latestTariffId"]) {
    assert.equal(await patch(teacher.token, card, { [field]: "x" }), 403, `teacher may not change ${field}`);
  }
  assert.equal(await patch(teacher.token, `students/${s}-trashed`, { level: "B1" }), 403, "a card in the trash");
  assert.equal(await patch(boss.token, card, { linkedParentId: "p", level: "B1" }), 200, "admin links a parent");
  assert.equal(await patch(boss.token, card, { latestTariffId: "t" }), 403, "tariff source is the server's");
});
