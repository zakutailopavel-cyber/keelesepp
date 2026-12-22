"use strict";
// „KeeleSepp · Räägi” pilot (docs/RAAGI_APP.md) against the real Firestore rules: `raagiPilot/{studentId}` (admins
// write; the card's staff and the learner read) and `tutorSessions/{studentId}_{startMs}` (the learner's own account
// creates once on a pilot card; the card's staff and the learner read; a parent, another teacher, an outsider nothing;
// no update; admins delete).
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
    body: JSON.stringify({ email: `raagi-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: "emulator-only-password", returnSecureToken: true }),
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
async function runQuery(who, studentId, collectionId = "tutorSessions") {
  const response = await fetch(`http://${DB}/v1/projects/${PROJECT_ID}/databases/(default)/documents:runQuery`, {
    method: "POST", headers: { Authorization: `Bearer ${who.token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId }], where: { fieldFilter: { field: { fieldPath: "studentId" }, op: "EQUAL", value: { stringValue: studentId } } } } }),
  });
  return response.status;
}

test("raagiPilot + tutorSessions: pilot learner writes own sessions, staff of the card read, nobody else", async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT_ID });
  const db = admin.firestore();
  const [teacher, other, adminUser, student, parent, stranger] = await Promise.all([
    account("teacher", db), account("teacher", db), account("admin", db), account("student", db), account("parent", db), account("student", db),
  ]);
  const suffix = Math.random().toString(36).slice(2, 10);
  const card = `s-raagi-${suffix}`;
  const offCard = `s-raagi-off-${suffix}`;
  await db.doc(`students/${card}`).set({ name: "Õpilane", teacherUid: teacher.uid, linkedUserId: student.uid, linkedParentId: parent.uid });
  await db.doc(`students/${offCard}`).set({ name: "Teine", teacherUid: teacher.uid, linkedUserId: student.uid });
  await db.doc(`students/s-raagi-stranger-${suffix}`).set({ name: "Võõras", teacherUid: other.uid, linkedUserId: stranger.uid });
  const pilot = (by) => ({ on: true, addedAt: "2026-12-22T08:00:00.000Z", addedBy: by.uid });

  // the pilot flag: admins only
  assert.equal(await commit(teacher, [create(`raagiPilot/${card}`, pilot(teacher))]), 403, "a teacher does not switch the pilot on");
  assert.equal(await commit(student, [create(`raagiPilot/${card}`, pilot(student))]), 403, "the learner does not switch himself on");
  assert.equal(await commit(adminUser, [create(`raagiPilot/${card}`, { ...pilot(adminUser), note: "x" })]), 403, "only on, addedAt, addedBy");
  assert.equal(await commit(adminUser, [create(`raagiPilot/${card}`, pilot(teacher))]), 403, "addedBy = the writer");
  assert.equal(await commit(adminUser, [create(`raagiPilot/${card}`, pilot(adminUser))]), 200, "an admin switches it on");
  assert.equal(await read(student, `raagiPilot/${card}`), 200, "the learner sees his flag");
  assert.equal(await read(teacher, `raagiPilot/${card}`), 200, "the card's teacher sees it");
  assert.equal(await read(parent, `raagiPilot/${card}`), 403, "a parent does not");
  assert.equal(await read(other, `raagiPilot/${card}`), 403, "another teacher does not");
  assert.equal(await read(stranger, `raagiPilot/${card}`), 403, "another learner does not");

  const start = 1766390000000;
  const session = (extra = {}) => ({
    studentId: card, studentUid: student.uid, topicId: "tutvumine", format: "kone", provider: "scripted", version: 1,
    startedAt: "2026-12-22T08:00:00.000Z", endedAt: "2026-12-22T08:05:00.000Z", createdAt: "2026-12-22T08:05:00.000Z",
    seconds: 300, ok: 6, total: 7, score: 8, summary: "Nimi, päritolu ja keeled",
    wins: ["Ütlesid oma nime, töö ja pere."],
    errors: [{ said: "Ma elan Tallinna.", corrected: "Ma elan Tallinnas.", span: { said: [2, 3], corrected: [2, 3] }, rule: "kus-s", step: "elan", fixed: true }],
    skills: { "kus-s": [0, 1], keelt: [1, 1] }, ...extra,
  });
  const id = (n, c = card) => `${c}_${String(start + n).padStart(13, "0")}`;

  assert.equal(await commit(student, [create(`tutorSessions/${id(1)}`, session())]), 200, "the pilot learner saves a session");
  assert.equal(await commit(student, [create(`tutorSessions/${id(2)}`, session({ format: "vihik", ok: 2, total: 3, score: 7 }))]), 200, "a notebook session");
  // the A2 topics after „Tutvumine” (22.12.2026): Pere, Minu päev, Kodu, Kohvikus
  for (const [n, topicId] of [[10, "pere"], [11, "paev"], [12, "kodu"], [13, "kohvik"]]) {
    assert.equal(await commit(student, [create(`tutorSessions/${id(n)}`, session({ topicId }))]), 200, `a session of „${topicId}”`);
  }
  assert.equal(await commit(student, [create(`tutorSessions/${id(3, offCard)}`, session({ studentId: offCard }))]), 403, "a card that is not in the pilot");
  assert.equal(await commit(parent, [create(`tutorSessions/${id(3)}`, session({ studentUid: parent.uid }))]), 403, "a parent");
  assert.equal(await commit(stranger, [create(`tutorSessions/${id(3)}`, session({ studentUid: stranger.uid }))]), 403, "another learner");
  assert.equal(await commit(teacher, [create(`tutorSessions/${id(3)}`, session({ studentUid: teacher.uid }))]), 403, "the teacher does not write sessions");
  assert.equal(await commit(student, [create(`tutorSessions/${id(3)}`, session({ studentUid: other.uid }))]), 403, "studentUid = the writer");
  assert.equal(await commit(student, [create(`tutorSessions/x-${suffix}`, session())]), 403, "id = card_startMs");
  assert.equal(await commit(student, [create(`tutorSessions/${id(3)}`, session({ score: 11 }))]), 403, "score ≤ 10");
  assert.equal(await commit(student, [create(`tutorSessions/${id(3)}`, session({ ok: 8, total: 7 }))]), 403, "ok ≤ total");
  assert.equal(await commit(student, [create(`tutorSessions/${id(3)}`, session({ seconds: 4000 }))]), 403, "≤ 1 hour");
  assert.equal(await commit(student, [create(`tutorSessions/${id(3)}`, session({ format: "video" }))]), 403, "a known format");
  assert.equal(await commit(student, [create(`tutorSessions/${id(3)}`, session({ topicId: "muu" }))]), 403, "a known topic");
  assert.equal(await commit(student, [create(`tutorSessions/${id(3)}`, session({ summary: "x".repeat(301) }))]), 403, "summary ≤ 300");
  assert.equal(await commit(student, [create(`tutorSessions/${id(3)}`, session({ errors: Array.from({ length: 21 }, () => "e") }))]), 403, "≤ 20 errors");
  assert.equal(await commit(student, [create(`tutorSessions/${id(3)}`, session({ audio: "x" }))]), 403, "unknown key");

  // reading
  assert.equal(await read(student, `tutorSessions/${id(1)}`), 200, "the learner reads his own");
  assert.equal(await read(teacher, `tutorSessions/${id(1)}`), 200, "the card's teacher");
  assert.equal(await read(adminUser, `tutorSessions/${id(1)}`), 200, "an admin");
  assert.equal(await runQuery(teacher, card), 200, "the teacher lists the card's sessions");
  assert.equal(await runQuery(student, card), 200, "the learner lists his own");
  assert.equal(await read(parent, `tutorSessions/${id(1)}`), 403, "a parent never");
  assert.equal(await runQuery(parent, card), 403, "nor by a list");
  assert.equal(await read(other, `tutorSessions/${id(1)}`), 403, "another teacher");
  assert.equal(await runQuery(other, card), 403, "nor his list");
  assert.equal(await read(stranger, `tutorSessions/${id(1)}`), 403, "another learner");

  // an admin without a student card (owner's pilot 22.12.2026) learns under „staff-<uid>”; nobody else may use that id
  const me = `staff-${adminUser.uid}`;
  const mine = (n) => `${me}_${String(start + n).padStart(13, "0")}`;
  assert.equal(await commit(adminUser, [create(`tutorSessions/${mine(1)}`, session({ studentId: me, studentUid: adminUser.uid }))]), 200, "an admin saves his own session without a card");
  assert.equal(await runQuery(adminUser, me), 200, "and lists it");
  assert.equal(await commit(teacher, [create(`tutorSessions/staff-${teacher.uid}_${String(start + 2).padStart(13, "0")}`, session({ studentId: `staff-${teacher.uid}`, studentUid: teacher.uid }))]), 403, "a teacher has no staff- id");
  assert.equal(await commit(student, [create(`tutorSessions/${mine(3)}`, session({ studentId: me, studentUid: student.uid }))]), 403, "a learner cannot write under an admin's id");
  assert.equal(await commit(adminUser, [create(`tutorSessions/staff-${teacher.uid}_${String(start + 4).padStart(13, "0")}`, session({ studentId: `staff-${teacher.uid}`, studentUid: adminUser.uid }))]), 403, "only his own staff- id");
  assert.equal(await read(student, `tutorSessions/${mine(1)}`), 403, "a learner does not read it");

  // never changed; admins delete; switching the pilot off stops new sessions
  assert.equal(await commit(student, [patch(`tutorSessions/${id(1)}`, { score: 10 })]), 403, "nothing is updated");
  assert.equal(await commit(student, [remove(`tutorSessions/${id(1)}`)]), 403, "the learner does not delete");
  assert.equal(await commit(teacher, [remove(`tutorSessions/${id(1)}`)]), 403, "the teacher does not delete");
  assert.equal(await commit(adminUser, [remove(`tutorSessions/${id(2)}`)]), 200, "an admin deletes");
  assert.equal(await commit(teacher, [remove(`raagiPilot/${card}`)]), 403, "a teacher does not switch it off");
  assert.equal(await commit(adminUser, [remove(`raagiPilot/${card}`)]), 200, "an admin switches it off");
  assert.equal(await commit(student, [create(`tutorSessions/${id(4)}`, session())]), 403, "no new sessions after the pilot");
  assert.equal((await db.doc(`tutorSessions/${id(1)}`).get()).get("score"), 8);
});

test("tutorTurns + raagiWorker: the pilot learner sends a turn for the school Mac, staff of the card read, nobody else", async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT_ID });
  const db = admin.firestore();
  const [teacher, other, adminUser, student, parent, stranger] = await Promise.all([
    account("teacher", db), account("teacher", db), account("admin", db), account("student", db), account("parent", db), account("student", db),
  ]);
  const suffix = Math.random().toString(36).slice(2, 10);
  const card = `s-turn-${suffix}`;
  const offCard = `s-turn-off-${suffix}`;
  await db.doc(`students/${card}`).set({ name: "Õpilane", teacherUid: teacher.uid, linkedUserId: student.uid, linkedParentId: parent.uid });
  await db.doc(`students/${offCard}`).set({ name: "Teine", teacherUid: teacher.uid, linkedUserId: student.uid });
  await db.doc(`raagiPilot/${card}`).set({ on: true, addedAt: "2026-12-22T08:00:00.000Z", addedBy: adminUser.uid });
  await db.doc("raagiWorker/mac").set({ at: "2026-12-22T08:00:00.000Z" });
  const start = 1766390000000;
  const id = (n, c = card) => `${c}_${String(start + n).padStart(13, "0")}`;
  const turn = (n, extra = {}) => ({
    studentId: card, studentUid: student.uid, session: id(0), format: "kone", step: "elan", attempt: 0,
    audioPath: `homework/${card}/raagi_${id(n)}.webm`, status: "new", createdAt: "2026-12-22T08:01:00.000Z", ...extra,
  });

  assert.equal(await commit(student, [create(`tutorTurns/${id(1)}`, turn(1))]), 200, "the learner sends a recorded turn");
  assert.equal(await commit(student, [create(`tutorTurns/${id(2)}`, turn(2, { audioPath: "", text: "Ma elan Tallinnas." }))]), 200, "a typed turn");
  assert.equal(await commit(student, [create(`tutorTurns/${id(3, offCard)}`, turn(3, { studentId: offCard, session: id(0, offCard), audioPath: "" }))]), 403, "not in the pilot");
  assert.equal(await commit(student, [create(`tutorTurns/${id(3)}`, turn(3, { audioPath: `homework/${offCard}/raagi_${id(3)}.webm` }))]), 403, "audio of another card");
  const me = `staff-${adminUser.uid}`;
  assert.equal(await commit(adminUser, [create(`tutorTurns/${id(5, me)}`, turn(5, { studentId: me, studentUid: adminUser.uid, session: id(0, me), audioPath: `homework/${me}/raagi_${id(5, me)}.webm` }))]), 200, "an admin without a card sends a turn to the Mac");
  assert.equal(await commit(student, [create(`tutorTurns/${id(6, me)}`, turn(6, { studentId: me, session: id(0, me), audioPath: "" }))]), 403, "nobody else under the admin's id");
  assert.equal(await commit(student, [create(`tutorTurns/${id(3)}`, turn(3, { status: "done" }))]), 403, "only a new turn");
  assert.equal(await commit(student, [create(`tutorTurns/${id(3)}`, turn(3, { reply: "x" }))]), 403, "the learner does not write the answer");
  assert.equal(await commit(student, [create(`tutorTurns/${id(3)}`, turn(3, { text: "x".repeat(301) }))]), 403, "text ≤ 300");
  assert.equal(await commit(parent, [create(`tutorTurns/${id(3)}`, turn(3, { studentUid: parent.uid }))]), 403, "a parent");
  assert.equal(await commit(stranger, [create(`tutorTurns/${id(3)}`, turn(3, { studentUid: stranger.uid }))]), 403, "another learner");

  assert.equal(await read(student, `tutorTurns/${id(1)}`), 200, "the learner reads the Mac's answer");
  assert.equal(await read(teacher, `tutorTurns/${id(1)}`), 200, "the card's teacher");
  assert.equal(await read(parent, `tutorTurns/${id(1)}`), 403, "a parent never");
  assert.equal(await read(other, `tutorTurns/${id(1)}`), 403, "another teacher");
  assert.equal(await read(stranger, `tutorTurns/${id(1)}`), 403, "another learner");
  assert.equal(await commit(student, [patch(`tutorTurns/${id(1)}`, { status: "done" })]), 403, "the learner does not answer himself");
  assert.equal(await commit(student, [remove(`tutorTurns/${id(1)}`)]), 403, "nor deletes");
  assert.equal(await commit(adminUser, [remove(`tutorTurns/${id(2)}`)]), 200, "an admin deletes");

  assert.equal(await read(student, "raagiWorker/mac"), 200, "a school account sees the Mac's heartbeat");
  assert.equal(await commit(student, [patch("raagiWorker/mac", { at: "x" })]), 403, "nobody writes it from the app");
});
