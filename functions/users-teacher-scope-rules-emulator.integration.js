"use strict";

// „Lapsevanemad” for a teacher (2026-12-18): the administrator reads every users account; a teacher reads staff accounts,
// the own account and the student / parent accounts whose staffUids (server-written, staff-uids-core.js) has his uid.
// With the functions emulator running, the syncStaffUids* triggers fill staffUids from the card links themselves.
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
  const parent = await account(`${s}-parent@example.com`, { role: "parent", staffUids: [teacher.uid] });
  const learner = await account(`${s}-learner@example.com`, { role: "student", linkedStudentIds: [`${s}-own`], staffUids: [teacher.uid] });
  const shared = await account(`${s}-shared@example.com`, { role: "parent", staffUids: [otherTeacher.uid, teacher.uid] });
  const stranger = await account(`${s}-stranger@example.com`, { role: "parent", staffUids: [otherTeacher.uid] });
  const loose = await account(`${s}-loose@example.com`, { role: "parent" });
  await db().doc(`students/${s}-own`).set({ name: "Own", teacherUid: teacher.uid, parentUid: parent.uid, linkedUserId: learner.uid });
  await db().doc(`students/${s}-own2`).set({ name: "Own two", teacherUids: [teacher.uid], linkedParentIds: [shared.uid] });
  await db().doc(`students/${s}-foreign`).set({ name: "Foreign", teacherUid: otherTeacher.uid, linkedParentIds: [shared.uid, stranger.uid] });
  // the sync triggers (syncStaffUidsFrom*) run on these writes and recompute staffUids from the cards: wait until they settle
  const want = { [parent.uid]: [teacher.uid], [learner.uid]: [teacher.uid], [shared.uid]: [otherTeacher.uid, teacher.uid], [stranger.uid]: [otherTeacher.uid] };
  for (let i = 0; i < 60; i += 1) {
    const docs = await Promise.all(Object.keys(want).map((id) => db().doc(`users/${id}`).get()));
    const settled = docs.every((d) => { const got = d.get("staffUids") || []; return want[d.id].every((u) => got.includes(u)) && got.length === want[d.id].length; });
    if (settled) break;
    await new Promise((r) => setTimeout(r, 250));
  }

  // teacher: own students' family accounts, staff, the own account
  assert.equal(await read(teacher.token, `users/${parent.uid}`), 200, "parent of an own student");
  assert.equal(await read(teacher.token, `users/${shared.uid}`), 200, "parent of an own and a foreign card");
  assert.equal(await read(teacher.token, `users/${learner.uid}`), 200, "student account of an own card");
  assert.equal(await read(teacher.token, `users/${otherTeacher.uid}`), 200, "another teacher");
  assert.equal(await read(teacher.token, `users/${boss.uid}`), 200, "an administrator");
  assert.equal(await read(teacher.token, `users/${teacher.uid}`), 200, "own account");
  // teacher: nobody else
  assert.equal(await read(teacher.token, `users/${stranger.uid}`), 403, "parent of another teacher's student");
  assert.equal(await read(teacher.token, `users/${loose.uid}`), 403, "parent with no linked card");
  // a client never writes staffUids, not even on the own account
  assert.equal(await patch(stranger.token, `users/${stranger.uid}`, { staffUids: [teacher.uid] }), 403, "own staffUids");
  assert.equal(await patch(teacher.token, `users/${stranger.uid}`, { staffUids: [teacher.uid] }), 403, "teacher writes staffUids");
  assert.equal(await read(teacher.token, `users/${s}-missing`), 403, "a missing account");
  assert.equal(await runQuery(teacher.token), 403, "the whole users collection");
  assert.equal(await runQuery(teacher.token, { fieldFilter: { field: { fieldPath: "role" }, op: "IN", value: { arrayValue: { values: [{ stringValue: "admin" }, { stringValue: "teacher" }] } } } }), 200, "the staff list (teachersService.list)");
  assert.equal(await runQuery(teacher.token, { fieldFilter: { field: { fieldPath: "role" }, op: "EQUAL", value: { stringValue: "parent" } } }), 403, "all parents");
  const byIds = (uids) => ({ fieldFilter: { field: { fieldPath: "__name__" }, op: "IN", value: { arrayValue: { values: uids.map((u) => ({ referenceValue: `projects/${PROJECT_ID}/databases/(default)/documents/users/${u}` })) } } } });
  // the client's batch read (crm-v2 services/firebase/userDocs.js): all own → one query; one foreign id → refused, read one by one
  assert.equal(await runQuery(teacher.token, byIds([parent.uid, learner.uid])), 200, "batch of own families");
  assert.equal(await runQuery(teacher.token, byIds([parent.uid, stranger.uid])), 403, "batch with a foreign account");

  // a new account cannot create its profile with staffUids
  const fresh = await auth("signUp", `${s}-fresh@example.com`);
  const created = await fetch(`${BASE()}/users?documentId=${tokenUid(fresh)}`, {
    method: "POST", headers: { Authorization: `Bearer ${fresh}`, "Content-Type": "application/json" },
    body: JSON.stringify({ fields: { role: value("parent"), displayName: value("Uus"), email: value(`${s}-fresh@example.com`), createdAt: value("2026-12-18"), approvalStatus: value("pending"), staffUids: value([teacher.uid]) } }),
  });
  assert.equal(created.status, 403, "create with staffUids");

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

async function functionsEmulatorRunning() {
  const hub = process.env.FIREBASE_EMULATOR_HUB;
  if (!hub) return false;
  try { return Boolean((await (await fetch(`http://${hub}/emulators`)).json()).functions); } catch { return false; }
}
async function waitFor(check, ms = 20000) {
  const end = Date.now() + ms;
  for (;;) {
    const value = await check();
    if (value || Date.now() > end) return value;
    await new Promise((resolve) => setTimeout(resolve, 300));
  }
}
const staffOf = async (uid) => ((await db().doc(`users/${uid}`).get()).data() || {}).staffUids;
const same = (left, right) => JSON.stringify([...(left || [])].sort()) === JSON.stringify([...right].sort());

test("syncStaffUids triggers keep users.staffUids equal to the teachers of the linked cards", async (t) => {
  requireSafeEmulatorEnvironment();
  if (!(await functionsEmulatorRunning())) { t.skip("functions emulator not running"); return; }
  const s = `uts3-${Date.now()}`;
  const parent = `${s}-parent`;
  const learner = `${s}-learner`;
  await db().doc(`users/${parent}`).set({ role: "parent", displayName: "P" });
  await db().doc(`users/${learner}`).set({ role: "student", displayName: "S" });
  // a card links the parent (card side only) and the learner
  await db().doc(`students/${s}-c1`).set({ name: "C1", teacherUid: "t-a", linkedParentIds: [parent], linkedUserId: learner });
  assert.ok(await waitFor(async () => same(await staffOf(parent), ["t-a"])), "parent gets the card teacher");
  assert.ok(await waitFor(async () => same(await staffOf(learner), ["t-a"])), "learner gets the card teacher");
  // the teacher changes
  await db().doc(`students/${s}-c1`).update({ teacherUid: "t-b", teacherUids: ["t-b", "t-c"] });
  assert.ok(await waitFor(async () => same(await staffOf(parent), ["t-b", "t-c"])), "teacher change follows");
  // a second card linked from the account side (users.linkedStudentIds)
  await db().doc(`students/${s}-c2`).set({ name: "C2", teacherUid: "t-d" });
  await db().doc(`users/${parent}`).set({ linkedStudentIds: [`${s}-c2`] }, { merge: true });
  assert.ok(await waitFor(async () => same(await staffOf(parent), ["t-b", "t-c", "t-d"])), "linkedStudentIds card added");
  // unlinking the parent from the first card
  await db().doc(`students/${s}-c1`).update({ linkedParentIds: [] });
  assert.ok(await waitFor(async () => same(await staffOf(parent), ["t-d"])), "unlinked card's teachers removed");
  // other card fields do not touch the account
  await db().doc(`students/${s}-c1`).update({ level: "A2" });
  assert.ok(same(await staffOf(learner), ["t-b", "t-c"]));
});
