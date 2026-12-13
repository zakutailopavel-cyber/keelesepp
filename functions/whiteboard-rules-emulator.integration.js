"use strict";

// Student board rules (whiteboards/{studentId}/elements and lessonPages/{pageId}/elements) against the emulator.
// Regression: a teacher's image/PDF write used to evaluate board access several times and hit Firestore's
// 1000-expression limit, so it was denied (Live Classroom „Materjalid” → „Tahvlile”, notes on lesson pages).

const test = require("node:test");
const assert = require("node:assert/strict");
const admin = require("firebase-admin");

const PROJECT_ID = "demo-keelesepp-finance";
const AUTH_EMULATOR = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const FIRESTORE_EMULATOR = process.env.FIRESTORE_EMULATOR_HOST;

function requireSafeEmulatorEnvironment() {
  const activeProject = process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "";
  if (activeProject !== PROJECT_ID) throw new Error(`Refusing whiteboard rules test for non-demo project: ${activeProject || "missing"}`);
  if (!/^(127\.0\.0\.1|localhost):\d+$/.test(AUTH_EMULATOR || "")) throw new Error(`Unsafe Auth emulator host: ${AUTH_EMULATOR}`);
  if (!/^(127\.0\.0\.1|localhost):\d+$/.test(FIRESTORE_EMULATOR || "")) throw new Error(`Unsafe Firestore emulator host: ${FIRESTORE_EMULATOR}`);
}

const tokenUid = (token) => JSON.parse(Buffer.from(token.split(".")[1], "base64url").toString("utf8")).user_id;

async function createUserToken(email) {
  const response = await fetch(`http://${AUTH_EMULATOR}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo-key`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password: "emulator-only-password", returnSecureToken: true }),
  });
  const body = await response.json();
  if (!response.ok || !body.idToken) throw new Error(`Unable to create emulator user token: ${response.status}`);
  return body.idToken;
}

const documentName = (path) => `projects/${PROJECT_ID}/databases/(default)/documents/${path}`;

function encode(value) {
  if (value === null) return { nullValue: null };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (typeof value === "string") return { stringValue: value };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encode) } };
  if (typeof value === "object") return { mapValue: { fields: Object.fromEntries(Object.entries(value).map(([key, item]) => [key, encode(item)])) } };
  throw new Error(`Unsupported value ${value}`);
}

async function commit(token, writes) {
  const response = await fetch(`http://${FIRESTORE_EMULATOR}/v1/projects/${PROJECT_ID}/databases/(default)/documents:commit`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ writes }),
  });
  return { status: response.status, body: await response.json().catch(() => ({})) };
}

function createElement(path, uid, data) {
  return {
    update: {
      name: documentName(path),
      fields: Object.fromEntries(Object.entries({ ...data, updatedByUid: uid, updatedByName: "Emulator", lastClientId: "c1", revision: 1 }).map(([key, value]) => [key, encode(value)])),
    },
    currentDocument: { exists: false },
    updateTransforms: [{ fieldPath: "updatedAt", setToServerValue: "REQUEST_TIME" }],
  };
}

// the same write on an existing element (move / resize)
function updateElement(path, uid, data) {
  return { ...createElement(path, uid, data), currentDocument: { exists: true } };
}

const note = { type: "note", x: 10, y: 10, w: 180, h: 140, text: "Tere", color: "#FEF3C7" };
const image = { type: "image", x: 0, y: 0, w: 800, h: 560, url: "https://files.example/leht.png", locked: false };
const pdf = { type: "pdf", x: 0, y: 0, w: 1000, h: 1414, url: "https://files.example/leht.pdf", name: "Leht.pdf", locked: false };

async function seed() {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT_ID });
  const db = admin.firestore();
  const suffix = Date.now().toString(36);
  const teacherToken = await createUserToken(`board-teacher-${suffix}@example.com`);
  const studentToken = await createUserToken(`board-student-${suffix}@example.com`);
  const teacherUid = tokenUid(teacherToken);
  const studentUid = tokenUid(studentToken);
  const studentId = `board-student-${suffix}`;
  await Promise.all([
    db.collection("users").doc(teacherUid).set({ role: "teacher", displayName: "Board Teacher" }),
    db.collection("users").doc(studentUid).set({ role: "student", displayName: "Board Student" }),
    db.collection("students").doc(studentId).set({ name: "Board Student", teacher: "Board Teacher", teacherUid, teacherUids: [teacherUid], linkedUserId: studentUid, studentUid, active: true }),
  ]);
  const page = (id, extra = {}) => db.doc(`whiteboards/${studentId}/lessonPages/${id}`).set({
    title: "Tund", order: 1, status: "active", isSnapshot: false, snapshotOf: null,
    createdAt: admin.firestore.FieldValue.serverTimestamp(), updatedAt: admin.firestore.FieldValue.serverTimestamp(), updatedByUid: teacherUid, updatedByName: "Board Teacher", ...extra,
  });
  await Promise.all([page("live"), page("snap", { isSnapshot: true, snapshotOf: "live" }), page("done", { isSnapshot: true, snapshotOf: "live", status: "completed" })]);
  await db.doc(`whiteboards/${studentId}/elements/locked-1`).set({ ...image, locked: true, updatedByUid: teacherUid });
  return { db, teacherToken, studentToken, teacherUid, studentUid, studentId };
}

test("a teacher can put images and PDFs on the student's board and on a live lesson page", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  for (const [path, data] of [
    [`whiteboards/${ctx.studentId}/elements/t-image`, image],
    [`whiteboards/${ctx.studentId}/elements/t-pdf`, pdf],
    [`whiteboards/${ctx.studentId}/lessonPages/live/elements/t-note`, note],
    [`whiteboards/${ctx.studentId}/lessonPages/live/elements/t-image`, image],
    [`whiteboards/${ctx.studentId}/lessonPages/snap/elements/t-copy`, image],
  ]) {
    const result = await commit(ctx.teacherToken, [createElement(path, ctx.teacherUid, data)]);
    assert.equal(result.status, 200, `${path}: ${JSON.stringify(result.body)}`);
  }
});

// „Pildid” (2026-11-04): a picture from an open source keeps its credit and an https link to its page
test("a teacher's picture from the media search keeps its credit and source link; a bad link is refused", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const credited = { ...image, credit: "Autor: A · CC BY-SA 4.0 · Wikimedia Commons", sourceUrl: "https://commons.wikimedia.org/wiki/File:X.jpg" };
  const ok = await commit(ctx.teacherToken, [createElement(`whiteboards/${ctx.studentId}/lessonPages/live/elements/t-media`, ctx.teacherUid, credited)]);
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  for (const bad of [{ sourceUrl: "javascript:alert(1)" }, { credit: "x".repeat(301) }]) {
    const denied = await commit(ctx.teacherToken, [createElement(`whiteboards/${ctx.studentId}/lessonPages/live/elements/t-bad`, ctx.teacherUid, { ...credited, ...bad })]);
    assert.equal(denied.status, 403, JSON.stringify(bad));
  }
});

test("a student draws and writes on their board but cannot add materials or touch locked/snapshot content", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const ok = await commit(ctx.studentToken, [createElement(`whiteboards/${ctx.studentId}/lessonPages/live/elements/s-note`, ctx.studentUid, note)]);
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  const ownBoard = await commit(ctx.studentToken, [createElement(`whiteboards/${ctx.studentId}/elements/s-note`, ctx.studentUid, note)]);
  assert.equal(ownBoard.status, 200, JSON.stringify(ownBoard.body));
  for (const path of [`whiteboards/${ctx.studentId}/elements/s-image`, `whiteboards/${ctx.studentId}/lessonPages/live/elements/s-image`]) {
    const denied = await commit(ctx.studentToken, [createElement(path, ctx.studentUid, image)]);
    assert.equal(denied.status, 403, path);
  }
  const snapshot = await commit(ctx.studentToken, [createElement(`whiteboards/${ctx.studentId}/lessonPages/snap/elements/s-note`, ctx.studentUid, note)]);
  assert.equal(snapshot.status, 403);
  const lockedDelete = await commit(ctx.studentToken, [{ delete: documentName(`whiteboards/${ctx.studentId}/elements/locked-1`) }]);
  assert.equal(lockedDelete.status, 403);
});

test("a student's eraser or drag cannot remove or move the teacher's image or PDF; the teacher can", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const paths = [`whiteboards/${ctx.studentId}/elements/m-image`, `whiteboards/${ctx.studentId}/lessonPages/live/elements/m-pdf`];
  await ctx.db.doc(paths[0]).set({ ...image, updatedByUid: ctx.teacherUid });
  await ctx.db.doc(paths[1]).set({ ...pdf, updatedByUid: ctx.teacherUid });
  for (const path of paths) {
    const erased = await commit(ctx.studentToken, [{ delete: documentName(path) }]);
    assert.equal(erased.status, 403, `student delete ${path}`);
    const data = path.endsWith("m-image") ? image : pdf;
    const moved = await commit(ctx.studentToken, [updateElement(path, ctx.studentUid, { ...data, x: 300 })]);
    assert.equal(moved.status, 403, `student move ${path}`);
  }
  const studentNote = `whiteboards/${ctx.studentId}/elements/own-note`;
  await ctx.db.doc(studentNote).set({ ...note, updatedByUid: ctx.studentUid });
  const ownDelete = await commit(ctx.studentToken, [{ delete: documentName(studentNote) }]);
  assert.equal(ownDelete.status, 200, "student still erases ordinary elements");
  const teacherMove = await commit(ctx.teacherToken, [updateElement(paths[0], ctx.teacherUid, { ...image, x: 300 })]);
  assert.equal(teacherMove.status, 200, JSON.stringify(teacherMove.body));
  for (const path of paths) {
    const removed = await commit(ctx.teacherToken, [{ delete: documentName(path) }]);
    assert.equal(removed.status, 200, `teacher delete ${path}`);
  }
});

test("board text may carry one of the four fonts and nothing else", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const text = { type: "text", x: 0, y: 0, w: 260, h: 44, text: "Tere", color: "#111827", fontSize: 18 };
  const plain = await commit(ctx.studentToken, [createElement(`whiteboards/${ctx.studentId}/elements/txt-plain`, ctx.studentUid, text)]);
  assert.equal(plain.status, 200, JSON.stringify(plain.body));
  const hand = await commit(ctx.studentToken, [createElement(`whiteboards/${ctx.studentId}/elements/txt-hand`, ctx.studentUid, { ...text, fontFamily: "hand" })]);
  assert.equal(hand.status, 200, JSON.stringify(hand.body));
  const odd = await commit(ctx.studentToken, [createElement(`whiteboards/${ctx.studentId}/elements/txt-odd`, ctx.studentUid, { ...text, fontFamily: "Comic Sans" })]);
  assert.equal(odd.status, 403);
});

test("arrows bend and carry heads, callouts a label, text styled runs, a bookmark its handwriting (2026-11-04)", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const base = `whiteboards/${ctx.studentId}/elements`;
  const write = (id, data) => commit(ctx.studentToken, [createElement(`${base}/${id}`, ctx.studentUid, data)]);
  const arrow = { type: "shape", shape: "arrow", x: 10, y: 10, w: 200, h: -40, color: "#1C2B3A", strokeWidth: 3 };
  assert.equal((await write("a-curve", { ...arrow, bend: 60 })).status, 200);
  assert.equal((await write("a-double", { ...arrow, heads: "both" })).status, 200);
  assert.equal((await write("a-callout", { ...arrow, shape: "callout", text: "Siin on viga" })).status, 200);
  assert.equal((await write("a-heads", { ...arrow, heads: "many" })).status, 403, "unknown heads");
  assert.equal((await write("a-bend", { ...arrow, bend: "x" })).status, 403, "bend is a number");
  assert.equal((await write("a-label", { ...arrow, shape: "callout", text: "x".repeat(501) })).status, 403, "label ≤ 500");
  const text = { type: "text", x: 0, y: 0, w: 260, h: 44, text: "Tere hommikust", color: "#111827", fontSize: 18 };
  assert.equal((await write("t-rich", { ...text, spans: [{ t: "Tere", b: true, c: "#DC2626" }, { t: " hommikust" }] })).status, 200);
  assert.equal((await write("t-many", { ...text, spans: Array.from({ length: 401 }, () => ({ t: "a" })) })).status, 403, "≤ 400 runs");
  const bookmark = { type: "note", x: 10, y: 10, w: 220, h: 170, text: "Kordan", color: "#FEF3C7", bookmark: true, ink: [{ d: "M1 1L20 20", c: "#1C2B3A", w: 3 }], noteId: "n-1" };
  assert.equal((await write("b-1", bookmark)).status, 200);
  assert.equal((await write("b-2", { ...bookmark, bookmark: false })).status, 403, "bookmark is only true");
  assert.equal((await write("b-3", { ...bookmark, ink: Array.from({ length: 61 }, () => bookmark.ink[0]) })).status, 403, "≤ 60 strokes");
});

test("an anchored bookmark keeps the word or sentence it belongs to (2026-11-09)", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const base = `whiteboards/${ctx.studentId}/elements`;
  const write = (id, data) => commit(ctx.studentToken, [createElement(`${base}/${id}`, ctx.studentUid, data)]);
  const anchor = { kind: "sentence", quote: "„Tule siia!” ütles ema.", before: "", after: " Siis läks", sentence: "„Tule siia!” ütles ema.", blockId: "t-3", start: 0, end: 23 };
  const pinned = { type: "note", x: 120, y: 40, w: 22, h: 22, text: "Kordan", color: "#FEF3C7", bookmark: true, ink: [], noteId: "n-2", anchor };
  assert.equal((await write("ba-1", pinned)).status, 200);
  const { bookmark: _flag, ...plainNote } = pinned; // eslint-disable-line no-unused-vars
  assert.equal((await write("ba-2", plainNote)).status, 403, "only a bookmark is anchored");
  assert.equal((await write("ba-3", { ...pinned, anchor: { ...anchor, kind: "page" } })).status, 403, "known kinds");
  assert.equal((await write("ba-4", { ...pinned, anchor: { ...anchor, sentence: "x".repeat(601) } })).status, 403, "sentence ≤ 600");
  assert.equal((await write("ba-5", { ...pinned, anchor: { ...anchor, start: "0" } })).status, 403, "offsets are numbers");
});

test("a rule bookmark keeps its grammar rule and „Mis mõjutab?” (2026-12-06)", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const base = `whiteboards/${ctx.studentId}/elements`;
  const write = (id, data) => commit(ctx.studentToken, [createElement(`${base}/${id}`, ctx.studentUid, data)]);
  const anchor = { kind: "word", quote: "muuseumi", before: "Külastan ", after: ".", sentence: "Külastan muuseumi.", blockId: "t-4", start: 9, end: 17 };
  const ruled = { type: "note", x: 120, y: 40, w: 22, h: 22, text: "", color: "#FEF3C7", bookmark: true, ink: [], anchor, rule: { id: "osastav-kogused", title: "Osastav ja kogused" }, gov: { verb: "külastama", question: "mida?", case: "osastav" } };
  assert.equal((await write("br-1", ruled)).status, 200);
  assert.equal((await write("br-2", { ...ruled, gov: {} })).status, 200, "an empty „Mis mõjutab?”");
  assert.equal((await write("br-3", { ...ruled, rule: { id: "oma", title: "Minu reegel", text: "…", image: "https://example.com/a.png" } })).status, 200, "a teacher's own rule");
  assert.equal((await write("br-4", { ...ruled, rule: "osastav" })).status, 403, "the rule is a map");
  assert.equal((await write("br-5", { ...ruled, rule: { title: "x" } })).status, 403, "the rule has an id");
  assert.equal((await write("br-6", { ...ruled, rule: { id: "a", title: "b", text: "c", image: "d", extra: "e" } })).status, 403, "≤ 4 rule fields");
  assert.equal((await write("br-7", { ...ruled, gov: { verb: "a", question: "b", case: "c", extra: "d" } })).status, 403, "≤ 3 gov fields");
});

function pageWrite(path, uid, data, exists) {
  return {
    update: { name: documentName(path), fields: Object.fromEntries(Object.entries({ updatedByUid: uid, updatedByName: "Emulator", ...data }).map(([key, value]) => [key, encode(value)])) },
    ...(exists ? { updateMask: { fieldPaths: [...Object.keys(data), "updatedByUid", "updatedByName", "updatedAt"] } } : {}),
    currentDocument: { exists },
    updateTransforms: [{ fieldPath: "updatedAt", setToServerValue: "REQUEST_TIME" }, ...(exists ? [] : [{ fieldPath: "createdAt", setToServerValue: "REQUEST_TIME" }])],
  };
}

test("the student adds and renames ordinary sheets but not snapshots, order or status", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const base = `whiteboards/${ctx.studentId}/lessonPages`;
  const sheet = { title: "Kodutöö", order: 2, status: "active", isSnapshot: false, snapshotOf: null };
  const created = await commit(ctx.studentToken, [pageWrite(`${base}/mine`, ctx.studentUid, sheet, false)]);
  assert.equal(created.status, 200, JSON.stringify(created.body));
  const fakeSnapshot = await commit(ctx.studentToken, [pageWrite(`${base}/fake`, ctx.studentUid, { ...sheet, isSnapshot: true, snapshotOf: "live" }, false)]);
  assert.equal(fakeSnapshot.status, 403);
  const renamed = await commit(ctx.studentToken, [pageWrite(`${base}/live`, ctx.studentUid, { title: "Minu tund" }, true)]);
  assert.equal(renamed.status, 200, JSON.stringify(renamed.body));
  const reordered = await commit(ctx.studentToken, [pageWrite(`${base}/live`, ctx.studentUid, { order: 9 }, true)]);
  assert.equal(reordered.status, 403);
  const snapRename = await commit(ctx.studentToken, [pageWrite(`${base}/snap`, ctx.studentUid, { title: "x" }, true)]);
  assert.equal(snapRename.status, 403);
  const teacherRename = await commit(ctx.teacherToken, [pageWrite(`${base}/mine`, ctx.teacherUid, { title: "Selgitus" }, true)]);
  assert.equal(teacherRename.status, 200, JSON.stringify(teacherRename.body));
});

test("everything the teacher draws or writes carries the teacher mark and is safe from the student's eraser", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const base = `whiteboards/${ctx.studentId}/elements`;
  const teacherNote = await commit(ctx.teacherToken, [createElement(`${base}/t-note`, ctx.teacherUid, { ...note, byStaff: true })]);
  assert.equal(teacherNote.status, 200, JSON.stringify(teacherNote.body));
  const forged = await commit(ctx.studentToken, [createElement(`${base}/s-forged`, ctx.studentUid, { ...note, byStaff: true })]);
  assert.equal(forged.status, 403, "students cannot set the teacher mark");
  assert.equal((await commit(ctx.studentToken, [{ delete: documentName(`${base}/t-note`) }])).status, 403, "student eraser");
  assert.equal((await commit(ctx.studentToken, [updateElement(`${base}/t-note`, ctx.studentUid, { ...note, byStaff: true, x: 300 })])).status, 403, "student move/edit");
  assert.equal((await commit(ctx.teacherToken, [updateElement(`${base}/t-note`, ctx.teacherUid, { ...note, x: 300 })])).status, 403, "the mark cannot be dropped");
  assert.equal((await commit(ctx.teacherToken, [updateElement(`${base}/t-note`, ctx.teacherUid, { ...note, byStaff: true, x: 300 })])).status, 200);
  assert.equal((await commit(ctx.teacherToken, [{ delete: documentName(`${base}/t-note`) }])).status, 200);
});

test("the student types answers into the gaps of the teacher's text, but cannot change the text itself (2026-11-25)", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const base = `whiteboards/${ctx.studentId}/elements`;
  const task = { type: "text", x: 10, y: 10, w: 640, h: 200, text: "1. Ma ostsin uue ____ (jope).", color: "#1C2B3A", fontSize: 18, byStaff: true };
  assert.equal((await commit(ctx.teacherToken, [createElement(`${base}/t-task`, ctx.teacherUid, task)])).status, 200);
  const filled = await commit(ctx.studentToken, [updateElement(`${base}/t-task`, ctx.studentUid, { ...task, fills: { 0: "jope" } })]);
  assert.equal(filled.status, 200, JSON.stringify(filled.body));
  assert.equal((await commit(ctx.studentToken, [updateElement(`${base}/t-task`, ctx.studentUid, { ...task, text: "muudetud", fills: { 0: "jope" } })])).status, 403, "the text stays the teacher's");
  assert.equal((await commit(ctx.studentToken, [updateElement(`${base}/t-task`, ctx.studentUid, { ...task, x: 300, fills: { 0: "jope" } })])).status, 403, "no moving it");
  const studentText = { type: "text", x: 10, y: 300, w: 200, h: 40, text: "minu ____", color: "#1C2B3A", fontSize: 18 };
  assert.equal((await commit(ctx.studentToken, [createElement(`${base}/s-text`, ctx.studentUid, studentText)])).status, 200);
  assert.equal((await commit(ctx.teacherToken, [updateElement(`${base}/t-task`, ctx.teacherUid, { ...task, fills: { 0: "jopet" } })])).status, 200, "the teacher may correct an answer");
});

test("nobody writes to a completed lesson snapshot", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const result = await commit(ctx.teacherToken, [createElement(`whiteboards/${ctx.studentId}/lessonPages/done/elements/t-late`, ctx.teacherUid, note)]);
  assert.equal(result.status, 403);
});

test("a student adds, moves and erases their own photo, but not an outside picture or a PDF", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const photo = { type: "image", x: 0, y: 0, w: 400, h: 300, url: "https://firebasestorage.googleapis.com/v0/b/x/o/vihik.jpg", storagePath: `whiteboards/${ctx.studentId}/student/vihik.jpg`, locked: false, byStudent: true };
  const path = `whiteboards/${ctx.studentId}/elements/s-photo`;
  const added = await commit(ctx.studentToken, [createElement(path, ctx.studentUid, photo)]);
  assert.equal(added.status, 200, JSON.stringify(added.body));
  const moved = await commit(ctx.studentToken, [updateElement(path, ctx.studentUid, { ...photo, x: 50, w: 600, h: 450 })]);
  assert.equal(moved.status, 200, JSON.stringify(moved.body));
  const unmarked = await commit(ctx.studentToken, [updateElement(path, ctx.studentUid, { ...photo, byStudent: false })]);
  assert.equal(unmarked.status, 403, "the student mark cannot be removed");
  for (const [name, data] of [
    ["outside", { ...photo, url: "https://evil.example/pilt.jpg" }],
    ["other-folder", { ...photo, storagePath: `whiteboards/${ctx.studentId}/materials/x.jpg` }],
    ["pdf", { ...pdf, byStudent: true, storagePath: `whiteboards/${ctx.studentId}/student/x.pdf`, url: photo.url }],
  ]) {
    const denied = await commit(ctx.studentToken, [createElement(`whiteboards/${ctx.studentId}/elements/s-${name}`, ctx.studentUid, data)]);
    assert.equal(denied.status, 403, name);
  }
  const page = await commit(ctx.studentToken, [createElement(`whiteboards/${ctx.studentId}/lessonPages/live/elements/s-photo`, ctx.studentUid, photo)]);
  assert.equal(page.status, 200, JSON.stringify(page.body));
  const erased = await commit(ctx.studentToken, [{ delete: documentName(path) }]);
  assert.equal(erased.status, 200, JSON.stringify(erased.body));
  const teacherMove = await commit(ctx.teacherToken, [updateElement(`whiteboards/${ctx.studentId}/lessonPages/live/elements/s-photo`, ctx.teacherUid, { ...photo, x: 10 })]);
  assert.equal(teacherMove.status, 200, JSON.stringify(teacherMove.body));
});

test("the paper of a page (backgrounds) is stored on the board document", async () => {
  requireSafeEmulatorEnvironment();
  const ctx = await seed();
  const write = (backgrounds) => commit(ctx.studentToken, [{
    update: { name: documentName(`whiteboards/${ctx.studentId}`), fields: { backgrounds: encode(backgrounds), updatedByUid: encode(ctx.studentUid), updatedByName: encode("Board Student") } },
    updateMask: { fieldPaths: ["backgrounds", "updatedByUid", "updatedByName"] },
    updateTransforms: [{ fieldPath: "updatedAt", setToServerValue: "REQUEST_TIME" }],
  }]);
  const ok = await write({ board: "lines", live: "grid" });
  assert.equal(ok.status, 200, JSON.stringify(ok.body));
  const bad = await write("lines");
  assert.equal(bad.status, 403);
});
