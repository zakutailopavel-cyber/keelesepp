"use strict";

// Security review 2026-10-10 (access): a student cannot grade their own work, write as the teacher, create homework
// (each one e-mails the family) or log staff events; a teacher deletes only their own lessons and schedule.
const test = require("node:test");
const assert = require("node:assert/strict");
const admin = require("firebase-admin");

const PROJECT_ID = "demo-keelesepp-finance";
const AUTH_EMULATOR = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const FIRESTORE_EMULATOR = process.env.FIRESTORE_EMULATOR_HOST;
const FUNCTIONS_EMULATOR = process.env.FUNCTIONS_EMULATOR_HOST || "127.0.0.1:5001";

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

async function signUp(email) {
  const response = await fetch(`http://${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "emulator-only-password", returnSecureToken: true }),
  });
  const body = await response.json();
  if (!response.ok || !body.idToken) throw new Error(`signUp failed: ${JSON.stringify(body)}`);
  return body.idToken;
}

async function signIn(email) {
  const response = await fetch(`http://${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo-key`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "emulator-only-password", returnSecureToken: true }),
  });
  const body = await response.json();
  if (!response.ok || !body.idToken) throw new Error(`signIn failed: ${JSON.stringify(body)}`);
  return body.idToken;
}

async function account(email, profile) {
  let token;
  try { token = await signUp(email); } catch { token = await signIn(email); }
  await db().collection("users").doc(tokenUid(token)).set({ email, displayName: profile.displayName || email, ...profile });
  return token;
}

const adminToken = () => account("zakutailo.pavel@gmail.com", { role: "admin", roles: ["admin"], displayName: "Pavel Zakutailo" });

async function documentRequest(token, method, path, body) {
  const response = await fetch(`http://${FIRESTORE_EMULATOR}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${path}`, {
    method, headers: { Authorization: `Bearer ${token}`, ...(body ? { "Content-Type": "application/json" } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  return { status: response.status, body: await response.json().catch(() => ({})) };
}

async function api(fn, token, path, payload = {}) {
  const response = await fetch(`http://${FUNCTIONS_EMULATOR}/${PROJECT_ID}/us-central1/${fn}${path}`, {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(payload),
  });
  return { status: response.status, body: await response.json().catch(() => ({})) };
}

const str = (value) => ({ stringValue: value });


async function student(email, studentId) {
  const token = await account(email, { role: "student", roles: ["student"] });
  const uid = tokenUid(token);
  await db().collection("students").doc(studentId).set({ name: "Sec Student", studentUid: uid, linkedUserId: uid, email, active: true });
  return { token, uid };
}

test("a student cannot grade their own exercise result but can submit it", async () => {
  requireSafeEmulatorEnvironment();
  const { token } = await student("sec-learner@example.com", "sec-learner");
  const submit = await documentRequest(token, "PATCH", "exerciseResults/sec-result-1", {
    fields: { studentId: str("sec-learner"), exerciseId: str("e1"), reviewStatus: str("pending"), completedAt: str("2026-10-10T10:00:00Z") },
  });
  assert.equal(submit.status, 200, JSON.stringify(submit.body));
  const grade = await documentRequest(token, "PATCH", "exerciseResults/sec-result-1?updateMask.fieldPaths=teacherGrade&updateMask.fieldPaths=reviewStatus", {
    fields: { teacherGrade: { integerValue: "5" }, reviewStatus: str("reviewed") },
  });
  assert.equal(grade.status, 403, JSON.stringify(grade.body));
  const deltas = await documentRequest(token, "PATCH", "exerciseResults/sec-result-1?updateMask.fieldPaths=skillDeltas", {
    fields: { skillDeltas: { mapValue: { fields: { reading: { integerValue: "3" } } } } },
  });
  assert.equal(deltas.status, 403, JSON.stringify(deltas.body));
  const forged = await documentRequest(token, "PATCH", "exerciseResults/sec-result-2", {
    fields: { studentId: str("sec-learner"), teacherGrade: { integerValue: "5" } },
  });
  assert.equal(forged.status, 403, JSON.stringify(forged.body));
});

test("a student writes messages only as themselves", async () => {
  requireSafeEmulatorEnvironment();
  const { token, uid } = await student("sec-writer@example.com", "sec-writer");
  const own = await documentRequest(token, "PATCH", "messages/sec-msg-own", {
    fields: { studentId: str("sec-writer"), fromUid: str(uid), fromRole: str("student"), text: str("Tere!") },
  });
  assert.equal(own.status, 200, JSON.stringify(own.body));
  const spoofUid = await documentRequest(token, "PATCH", "messages/sec-msg-spoof", {
    fields: { studentId: str("sec-writer"), fromUid: str("teacher-uid"), fromRole: str("teacher"), fromName: str("Pavel"), text: str("Homme tundi pole") },
  });
  assert.equal(spoofUid.status, 403, JSON.stringify(spoofUid.body));
  const spoofRole = await documentRequest(token, "PATCH", "messages/sec-msg-role", {
    fields: { studentId: str("sec-writer"), fromUid: str(uid), fromRole: str("teacher"), text: str("Homme tundi pole") },
  });
  assert.equal(spoofRole.status, 403, JSON.stringify(spoofRole.body));
});

test("a student cannot create homework or log a staff event", async () => {
  requireSafeEmulatorEnvironment();
  const { token, uid } = await student("sec-hw@example.com", "sec-hw");
  const homework = await documentRequest(token, "PATCH", "homework/sec-hw-1", { fields: { studentId: str("sec-hw"), task: str("x"), status: str("Ootel") } });
  assert.equal(homework.status, 403, JSON.stringify(homework.body));
  const entry = (type) => ({ fields: { byUid: str(uid), type: str(type), label: str("x"), createdAt: str("2026-10-10T10:00:00Z"), date: str("2026-10-10") } });
  const fake = await documentRequest(token, "PATCH", "activityLog/sec-act-fake", entry("lesson.completed"));
  assert.equal(fake.status, 403, JSON.stringify(fake.body));
  const own = await documentRequest(token, "PATCH", "activityLog/sec-act-own", entry("message.sent"));
  assert.equal(own.status, 200, JSON.stringify(own.body));
});

test("a teacher deletes only their own schedule entries and lessons", async () => {
  requireSafeEmulatorEnvironment();
  await db().collection("securityMigrations").doc("teacherUidV1").set({ readEnforced: true }, { merge: true });
  const token = await account("sec-deleter@example.com", { role: "teacher", roles: ["teacher"], displayName: "Sec Deleter" });
  const uid = tokenUid(token);
  await Promise.all([
    db().collection("schedule").doc("sec-own-slot").set({ studentId: "s1", teacherUid: uid, teacher: "Sec Deleter", date: "2026-10-12" }),
    db().collection("schedule").doc("sec-other-slot").set({ studentId: "s2", teacherUid: "other-teacher", teacher: "Other", date: "2026-10-12" }),
  ]);
  assert.equal((await documentRequest(token, "DELETE", "schedule/sec-other-slot")).status, 403);
  assert.equal((await documentRequest(token, "DELETE", "schedule/sec-own-slot")).status, 200);
});

async function runQuery(token, collectionId, where) {
  const response = await fetch(`http://${FIRESTORE_EMULATOR}/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`, {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId }], ...(where ? { where } : {}) } }),
  });
  const body = await response.json().catch(() => ({}));
  return { status: response.status, count: Array.isArray(body) ? body.filter(item => item.document).length : 0 };
}

// Owner decision 2026-10-11: a teacher sees homework, submissions and messages only of their own students.
test("a teacher reads and writes homework, submissions and messages only of their own students", async () => {
  requireSafeEmulatorEnvironment();
  const teacher = await account("sec-own-teacher@example.com", { role: "teacher", roles: ["teacher"], displayName: "Own Teacher" });
  const uid = tokenUid(teacher);
  await Promise.all([
    db().collection("students").doc("sec-own-card").set({ name: "Own Card", teacher: "Own Teacher", teacherUid: uid, teacherUids: [uid], active: true }),
    db().collection("students").doc("sec-second-card").set({ name: "Second Teacher Card", teacher: "Main Teacher", teacherUid: "main-teacher", teacherUids: ["main-teacher", uid], active: true }),
    db().collection("students").doc("sec-name-card").set({ name: "Name Only Card", teacher: "Own Teacher", active: true }),
    db().collection("students").doc("sec-foreign-card").set({ name: "Foreign Card", teacher: "Other Teacher", teacherUid: "other-teacher", teacherUids: ["other-teacher"], active: true }),
  ]);
  const collections = ["homework", "messages", "worksheetAssignments", "exerciseResults"];
  await Promise.all(collections.flatMap(name => ["sec-own-card", "sec-second-card", "sec-name-card", "sec-foreign-card"].map(studentId =>
    db().collection(name).doc(`${name}-${studentId}`).set({ studentId, text: "x", task: "x", read: false, status: "Ootel" }))));
  const inFilter = ids => ({ fieldFilter: { field: { fieldPath: "studentId" }, op: "IN", value: { arrayValue: { values: ids.map(str) } } } });

  // the rollout flag no longer matters (the by-name mode left the rules 2026-11-28): both values behave the same
  for (const enforced of [true, false]) {
    await db().collection("securityMigrations").doc("teacherUidV1").set({ readEnforced: enforced }, { merge: true });
    for (const name of collections) {
      assert.equal((await documentRequest(teacher, "GET", `${name}/${name}-sec-own-card`)).status, 200, `${name} own ${enforced}`);
      assert.equal((await documentRequest(teacher, "GET", `${name}/${name}-sec-second-card`)).status, 200, `${name} second teacher ${enforced}`);
      assert.equal((await documentRequest(teacher, "GET", `${name}/${name}-sec-foreign-card`)).status, 403, `${name} foreign ${enforced}`);
      // a card with the teacher's name but no uid gives no access
      assert.equal((await documentRequest(teacher, "GET", `${name}/${name}-sec-name-card`)).status, 403, `${name} name-only ${enforced}`);
      const own = await runQuery(teacher, name, inFilter(["sec-own-card", "sec-second-card"]));
      assert.deepEqual([own.status, own.count], [200, 2], `${name} own query ${enforced}`);
      assert.equal((await runQuery(teacher, name, inFilter(["sec-own-card", "sec-foreign-card"]))).status, 403, `${name} mixed query ${enforced}`);
      assert.equal((await runQuery(teacher, name)).status, 403, `${name} whole collection ${enforced}`);
    }
  }

  const create = (studentId) => documentRequest(teacher, "PATCH", `homework/sec-new-${studentId}`, { fields: { studentId: str(studentId), task: str("Uus"), status: str("Ootel") } });
  assert.equal((await create("sec-foreign-card")).status, 403);
  assert.equal((await create("sec-own-card")).status, 200);
  const message = (studentId) => documentRequest(teacher, "PATCH", `messages/sec-new-${studentId}`, { fields: { studentId: str(studentId), text: str("Tere"), fromUid: str(uid), fromRole: str("teacher") } });
  assert.equal((await message("sec-foreign-card")).status, 403);
  assert.equal((await message("sec-own-card")).status, 200);
  // moving an own homework to a foreign student is not a way around it
  assert.equal((await documentRequest(teacher, "PATCH", "homework/homework-sec-own-card?updateMask.fieldPaths=studentId", { fields: { studentId: str("sec-foreign-card") } })).status, 403);
  assert.equal((await documentRequest(teacher, "DELETE", "homework/homework-sec-foreign-card")).status, 403);

  const adminQuery = await runQuery(await adminToken(), "homework");
  assert.equal(adminQuery.status, 200);
  assert.equal((await documentRequest(await adminToken(), "GET", "messages/messages-sec-foreign-card")).status, 200);
});

// Owner decision 2026-10-20: a teacher of one subject of a shared child reads only their own lessons and schedule.
// Owner 2026-10-21: teachers saw „no permission” on Kodutööd and Ülevaade. The rules check every student card of a
// query (one get() each, plus the teacher's profile and securityMigrations) and Firestore allows 10 get() calls a query,
// so the client asks 5 cards at a time (crm-v2 services/firebase/homework.js RULE_CHECKED_IN, messages.js).
test("a teacher with many students reads their homework in queries of 5 cards", async (t) => {
  requireSafeEmulatorEnvironment();
  const teacher = await account("sec-many-teacher@example.com", { role: "teacher", roles: ["teacher"], displayName: "Many Teacher" });
  const uid = tokenUid(teacher);
  await db().collection("securityMigrations").doc("teacherUidV1").set({ readEnforced: true }, { merge: true });
  const ids = Array.from({ length: 10 }, (_, i) => `sec-many-${i}`);
  await Promise.all(ids.flatMap((id) => [
    db().collection("students").doc(id).set({ name: id, teacher: "Many Teacher", teacherUid: uid, teacherUids: [uid], active: true }),
    ...["homework", "worksheetAssignments", "exerciseResults", "messages"].map((name) => db().collection(name).doc(`${name}-${id}`).set({ studentId: id, task: "x", text: "x", status: "Ootel" })),
  ]));
  const inFilter = (list) => ({ fieldFilter: { field: { fieldPath: "studentId" }, op: "IN", value: { arrayValue: { values: list.map(str) } } } });
  for (const name of ["homework", "worksheetAssignments", "exerciseResults", "messages"]) {
    const five = await runQuery(teacher, name, inFilter(ids.slice(0, 5)));
    assert.deepEqual([five.status, five.count], [200, 5], `${name}: 5 cards a query`);
    const ten = await runQuery(teacher, name, inFilter(ids));
    t.diagnostic(`${name}: IN of 10 cards → ${ten.status}`);
  }
});

test("two teachers of one child: each reads only their own subject's lessons and schedule", async () => {
  requireSafeEmulatorEnvironment();
  const maths = await account("sec-maths-teacher@example.com", { role: "teacher", roles: ["teacher"], displayName: "Maths Teacher" });
  const mathsUid = tokenUid(maths);
  await db().collection("securityMigrations").doc("teacherUidV1").set({ readEnforced: true }, { merge: true });
  await Promise.all([
    db().collection("students").doc("sec-shared-child").set({ name: "Shared Child", teacher: "Estonian Teacher", teacherUid: "est-teacher", teacherUids: ["est-teacher", mathsUid], active: true,
      enrollments: [{ subject: "Eesti keel", teacher: "Estonian Teacher", teacherUid: "est-teacher" }, { subject: "Matemaatika", teacher: "Maths Teacher", teacherUid: mathsUid }] }),
    db().collection("lessons").doc("sec-shared-est").set({ studentId: "sec-shared-child", teacherUid: "est-teacher", subject: "Eesti keel", date: "2026-10-12", status: "Toimunud" }),
    db().collection("lessons").doc("sec-shared-math").set({ studentId: "sec-shared-child", teacherUid: mathsUid, subject: "Matemaatika", date: "2026-10-13", status: "Toimunud" }),
    db().collection("schedule").doc("sec-shared-est-slot").set({ studentId: "sec-shared-child", teacherUid: "est-teacher", date: "2026-10-20" }),
    db().collection("schedule").doc("sec-shared-math-slot").set({ studentId: "sec-shared-child", teacherUid: mathsUid, date: "2026-10-21" }),
  ]);
  const eq = (field, value) => ({ fieldFilter: { field: { fieldPath: field }, op: "EQUAL", value: str(value) } });
  const both = (a, b) => ({ compositeFilter: { op: "AND", filters: [a, b] } });
  assert.equal((await documentRequest(maths, "GET", "students/sec-shared-child")).status, 200);
  for (const name of ["lessons", "schedule"]) {
    const own = await runQuery(maths, name, both(eq("studentId", "sec-shared-child"), eq("teacherUid", mathsUid)));
    assert.deepEqual([own.status, own.count], [200, 1], `${name} own subject`);
    assert.equal((await runQuery(maths, name, eq("studentId", "sec-shared-child"))).status, 403, `${name} whole child`);
  }
  assert.equal((await documentRequest(maths, "GET", "lessons/sec-shared-est")).status, 403);
  assert.equal((await documentRequest(maths, "GET", "lessons/sec-shared-math")).status, 200);
  await db().collection("securityMigrations").doc("teacherUidV1").set({ readEnforced: false }, { merge: true });
});

// „Sobivad ajad” on the card (owner 2026-10-21): the student writes their own times, never the review mark
test("a student writes their own available times; only the administrator marks them reviewed", async () => {
  requireSafeEmulatorEnvironment();
  const learner = await account("sec-avail-student@example.com", { role: "student", roles: ["student"], displayName: "Avail Student" });
  const learnerUid = tokenUid(learner);
  const other = await account("sec-avail-other@example.com", { role: "student", roles: ["student"], displayName: "Other Student" });
  await Promise.all([
    db().collection("students").doc("sec-avail-card").set({ name: "Avail Student", active: true, linkedUserId: learnerUid, studentUid: learnerUid, linkedUserIds: [learnerUid], teacherUid: "t-x", teacherUids: ["t-x"] }),
  ]);
  const list = (values) => ({ arrayValue: { values: values.map(str) } });
  const fields = (extra = {}) => ({ fields: { studentId: str("sec-avail-card"), slots: list(["Mon-17:00", "Mon-17:30"]), preferred: list([]), changedAt: str("2026-10-21T10:00:00.000Z"), changedByUid: str(learnerUid), changedByName: str("Avail Student"), changedByRole: str("student"), ...extra } });
  assert.equal((await documentRequest(learner, "PATCH", "studentAvailability/sec-avail-card", fields())).status, 200);
  assert.equal((await documentRequest(learner, "PATCH", "studentAvailability/sec-avail-card", fields({ reviewedAt: str("2026-10-21T11:00:00.000Z") }))).status, 403);
  // dated weeks (owner 2026-10-29): a map of up to 8 weeks
  const week = { mapValue: { fields: { slots: list(["Tue-18:00"]), preferred: list([]) } } };
  const weeks = (n) => ({ mapValue: { fields: Object.fromEntries(Array.from({ length: n }, (_, i) => [`2026-11-${String(2 + i).padStart(2, "0")}`, week])) } });
  assert.equal((await documentRequest(learner, "PATCH", "studentAvailability/sec-avail-card", fields({ weeks: weeks(2) }))).status, 200);
  assert.equal((await documentRequest(learner, "PATCH", "studentAvailability/sec-avail-card", fields({ weeks: weeks(9) }))).status, 403);
  assert.equal((await documentRequest(learner, "PATCH", "studentAvailability/sec-avail-card", fields({ weeks: str("x") }))).status, 403);
  // lessons a week per course (owner 2026-10-29): a map of up to 10 courses
  const perWeek = (n) => ({ mapValue: { fields: Object.fromEntries(Array.from({ length: n }, (_, i) => [`suund-${i}`, { integerValue: "2" }])) } });
  assert.equal((await documentRequest(learner, "PATCH", "studentAvailability/sec-avail-card", fields({ perWeek: perWeek(2) }))).status, 200);
  assert.equal((await documentRequest(learner, "PATCH", "studentAvailability/sec-avail-card", fields({ perWeek: perWeek(11) }))).status, 403);
  assert.equal((await documentRequest(learner, "PATCH", "studentAvailability/sec-avail-card", fields({ perWeek: str("2") }))).status, 403);
  assert.equal((await documentRequest(learner, "GET", "studentAvailability/sec-avail-card")).status, 200);
  assert.equal((await documentRequest(other, "GET", "studentAvailability/sec-avail-card")).status, 403);
  assert.equal((await documentRequest(other, "PATCH", "studentAvailability/sec-avail-card", fields())).status, 403);
  const adminReview = await documentRequest(await adminToken(), "PATCH", "studentAvailability/sec-avail-card?updateMask.fieldPaths=reviewedAt&updateMask.fieldPaths=reviewedByName", { fields: { reviewedAt: str("2026-10-21T11:00:00.000Z"), reviewedByName: str("Admin") } });
  assert.equal(adminReview.status, 200, JSON.stringify(adminReview.body));
});

// Security audit 2026-12-01: an Auth account without a users profile is signed out (it read every exercise, the
// teacher directory and wrote activityLog). Live guests (no profile) keep their own paths (signedIn()).
test("a bare Auth sign-up without a profile reads no exercises, no teacher directory and writes no activity log", async () => {
  requireSafeEmulatorEnvironment();
  await db().collection("exercises").doc("sec-exercise-1").set({ title: "Harjutus", level: "A2" });
  const { token: learnerToken } = await student("sec-ex-learner@example.com", "sec-ex-learner");
  const learnerRead = await documentRequest(learnerToken, "GET", "exercises/sec-exercise-1");
  assert.equal(learnerRead.status, 200, "an approved student still reads exercises");

  const bare = await signUp(`sec-bare-${Date.now()}@example.com`);
  const bareUid = tokenUid(bare);
  assert.equal((await documentRequest(bare, "GET", "exercises/sec-exercise-1")).status, 403, "no profile, no exercises");
  assert.equal((await documentRequest(bare, "GET", "securityConfig/teacherDirectoryV1")).status, 403, "no teacher directory");
  const log = await documentRequest(bare, "PATCH", "activityLog/sec-bare-log", {
    fields: { byUid: str(bareUid), type: str("message.sent"), label: str("x"), createdAt: str("2026-12-01T10:00:00Z"), date: str("2026-12-01") },
  });
  assert.equal(log.status, 403, "no activity log entries");
});

test("a teacher cannot mark their student a test student (that lets them accept Live invitations for the child)", async () => {
  requireSafeEmulatorEnvironment();
  const teacherToken = await account("sec-test-teacher@example.com", { role: "teacher", roles: ["teacher"] });
  const teacherUid = tokenUid(teacherToken);
  await db().collection("students").doc("sec-test-flag").set({ name: "Flag Student", teacherUid, teacherUids: [teacherUid], active: true });
  const phone = await documentRequest(teacherToken, "PATCH", "students/sec-test-flag?updateMask.fieldPaths=phone", { fields: { phone: str("+3725550000") } });
  assert.equal(phone.status, 200, JSON.stringify(phone.body));
  const flag = await documentRequest(teacherToken, "PATCH", "students/sec-test-flag?updateMask.fieldPaths=testStudent", { fields: { testStudent: { booleanValue: true } } });
  assert.equal(flag.status, 403, JSON.stringify(flag.body));
});

// owner 2026-12-01: the parent's e-mails on a card link a parent's account to the child — only the administrator
// changes them; the teacher keeps editing every other field, the card's own student/parent account no longer either
test("only the administrator changes a card's parent e-mail; the teacher edits the rest as before", async () => {
  requireSafeEmulatorEnvironment();
  const teacherToken = await account("sec-pe-teacher@example.com", { role: "teacher", roles: ["teacher"] });
  const teacherUid = tokenUid(teacherToken);
  const boss = await adminToken();
  const { token: learnerToken } = await student("sec-pe-learner@example.com", "sec-pe-card");
  await db().collection("students").doc("sec-pe-card").set({ teacherUid, teacherUids: [teacherUid], parentEmail: "old-parent@example.com" }, { merge: true });
  const patch = (token, field, value) => documentRequest(token, "PATCH", `students/sec-pe-card?updateMask.fieldPaths=${field}`, { fields: { [field]: value } });

  assert.equal((await patch(teacherToken, "parentEmail", str("teacher-own@example.com"))).status, 403, "teacher: parentEmail refused");
  assert.equal((await patch(teacherToken, "guardianEmail", str("teacher-own@example.com"))).status, 403, "teacher: guardianEmail refused");
  assert.equal((await patch(teacherToken, "parentContacts", { arrayValue: { values: [{ mapValue: { fields: { email: str("teacher-own@example.com") } } }] } })).status, 403, "teacher: parentContacts refused");
  assert.equal((await patch(learnerToken, "parentEmail", str("someone@example.com"))).status, 403, "the card's own account: refused");
  const teacherOther = await patch(teacherToken, "parentName", str("Uus Nimi"));
  assert.equal(teacherOther.status, 200, `teacher still edits other fields: ${JSON.stringify(teacherOther.body)}`);
  assert.equal((await patch(teacherToken, "phone", str("+3725551111"))).status, 200, "teacher still edits the phone");
  const learnerPhone = await patch(learnerToken, "phone", str("+3725552222"));
  assert.equal(learnerPhone.status, 200, `the card's own account still edits its phone: ${JSON.stringify(learnerPhone.body)}`);
  const byAdmin = await patch(boss, "parentEmail", str("new-parent@example.com"));
  assert.equal(byAdmin.status, 200, `administrator changes it: ${JSON.stringify(byAdmin.body)}`);
  assert.equal((await db().collection("students").doc("sec-pe-card").get()).data().parentEmail, "new-parent@example.com");
});

// Substitutes (owner 2026-12-01): only the administrator assigns one (calendar „Asendab”: the date's schedule entry gets
// the substitute's teacherUid). A teacher writes lessons / calendar entries for their own cards or from an entry assigned
// to them (or their group); a lesson for another teacher's student „from scratch” is refused; the administrator writes all.
test("lessons and calendar: own student yes, assigned substitute yes, another teacher's student no, admin all", async () => {
  requireSafeEmulatorEnvironment();
  const own = await account("sec-sub-own@example.com", { role: "teacher", roles: ["teacher"], displayName: "Own Teacher" });
  const sub = await account("sec-sub-sub@example.com", { role: "teacher", roles: ["teacher"], displayName: "Sub Teacher" });
  const boss = await adminToken();
  const ownUid = tokenUid(own);
  const subUid = tokenUid(sub);
  const date = new Date().toISOString().slice(0, 10);
  await Promise.all([
    db().collection("students").doc("sec-sub-card").set({ name: "Sub Child", teacher: "Own Teacher", teacherUid: ownUid, teacherUids: [ownUid], active: true }),
    db().collection("schedule").doc("sec-sub-own-slot").set({ studentId: "sec-sub-card", teacherUid: ownUid, teacher: "Own Teacher", date, recurring: false, status: "Planeeritud" }),
    db().collection("groups").doc("sec-sub-group").set({ name: "Sub Group", teacherUid: subUid, teacher: "Sub Teacher" }),
    db().collection("groups").doc("sec-sub-own-group").set({ name: "Own Group", teacherUid: ownUid, teacher: "Own Teacher" }),
  ]);
  const slot = (teacherUid, extra = {}) => ({ fields: { studentId: str("sec-sub-card"), teacherUid: str(teacherUid), teacher: str("T"), date: str(date), time: str("10:00"), recurring: { booleanValue: false }, status: str("Planeeritud"), ...extra } });
  const lesson = (teacherUid, extra = {}) => ({ fields: { studentId: str("sec-sub-card"), teacherUid: str(teacherUid), teacher: str("T"), date: str(date), status: str("Toimunud"), accountingSource: str("crm_v2"), ...extra } });

  // own student: calendar entry and a lesson
  assert.equal((await documentRequest(own, "PATCH", "schedule/sec-sub-own-new", slot(ownUid))).status, 200, "own student: calendar entry");
  assert.equal((await documentRequest(own, "PATCH", "lessons/sec-sub-own-lesson", lesson(ownUid))).status, 200, "own student: lesson");

  // another teacher's student without an assignment: refused (calendar, lesson from scratch, lesson on the other's entry)
  assert.equal((await documentRequest(sub, "PATCH", "schedule/sec-sub-foreign", slot(subUid))).status, 403, "foreign student: no calendar entry");
  assert.equal((await documentRequest(sub, "PATCH", "lessons/sec-sub-foreign-lesson", lesson(subUid))).status, 403, "foreign student: no lesson from scratch");
  assert.equal((await documentRequest(sub, "PATCH", "lessons/sec-sub-foreign-on-own", lesson(subUid, { scheduleId: str("sec-sub-own-slot") }))).status, 403, "not on the other teacher's entry");
  assert.equal((await documentRequest(sub, "PATCH", "schedule/sec-sub-moved", slot(subUid, { movedFromSeriesId: str("sec-sub-own-slot") }))).status, 403, "not moved out of the other's entry");
  // moving a lesson to another card is refused too
  assert.equal((await documentRequest(sub, "PATCH", "lessons/sec-sub-moved-card", lesson(subUid, { studentId: str("no-card-ext") }))).status, 200, "a record without a card stays as before");
  assert.equal((await documentRequest(sub, "PATCH", "lessons/sec-sub-moved-card?updateMask.fieldPaths=studentId", { fields: { studentId: str("sec-sub-card") } })).status, 403, "cannot move a lesson onto a foreign card");

  // the administrator assigns the substitute („Asendab”): the date's entry gets the substitute's uid
  const assigned = await documentRequest(boss, "PATCH", "schedule/sec-sub-assigned", slot(subUid, { substituteFor: { mapValue: { fields: { teacher: str("Own Teacher"), teacherUid: str(ownUid) } } } }));
  assert.equal(assigned.status, 200, `admin assigns: ${JSON.stringify(assigned.body)}`);
  const marked = await documentRequest(sub, "PATCH", "lessons/sec-sub-marked", lesson(subUid, { scheduleId: str("sec-sub-assigned"), occurrenceDate: str(date) }));
  assert.equal(marked.status, 200, `the substitute marks the assigned lesson: ${JSON.stringify(marked.body)}`);
  assert.equal((await documentRequest(sub, "PATCH", "schedule/sec-sub-assigned?updateMask.fieldPaths=status", { fields: { status: str("Toimunud") } })).status, 200, "and its calendar status");

  // groups: the group's teacher marks attendance, another teacher does not
  assert.equal((await documentRequest(sub, "PATCH", "lessons/sec-sub-group-lesson", lesson(subUid, { groupId: str("sec-sub-group") }))).status, 200, "own group");
  assert.equal((await documentRequest(sub, "PATCH", "lessons/sec-sub-group-other", lesson(subUid, { groupId: str("sec-sub-own-group") }))).status, 403, "another teacher's group");

  // the administrator writes everything
  assert.equal((await documentRequest(boss, "PATCH", "lessons/sec-sub-admin", lesson(subUid))).status, 200, "admin: lesson for anyone");
  assert.equal((await documentRequest(boss, "PATCH", "schedule/sec-sub-admin-slot", slot(subUid))).status, 200, "admin: calendar for anyone");
});
