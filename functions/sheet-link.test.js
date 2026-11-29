"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const sheetLink = require("./sheet-link");

// a small in-memory Firestore: docs, a where("lessonId") query, batches and transactions (create refuses an existing doc)
function fakeDb(initial = {}) {
  const store = new Map(Object.entries(initial));
  let counter = 0;
  const snap = (path) => ({ exists: store.has(path), data: () => store.get(path), id: path.split("/").pop() });
  const ref = (path) => ({
    id: path.split("/").pop(),
    path,
    async get() { return snap(path); },
    async update(value) { if (!store.has(path)) throw new Error("missing"); store.set(path, { ...store.get(path), ...value }); },
    async delete() { store.delete(path); },
    collection: (name) => collection(`${path}/${name}`),
  });
  const collection = (name) => ({
    doc: (id) => ref(`${name}/${id || `auto${++counter}`}`),
    where: (field, op, value) => ({
      limit: () => ({
        async get() {
          const docs = [...store.entries()].filter(([path, data]) => path.startsWith(`${name}/`) && path.split("/").length === name.split("/").length + 1 && data[field] === value)
            .map(([path]) => snap(path));
          return { docs };
        },
      }),
    }),
  });
  const create = (path, value) => { if (store.has(path)) throw new Error("ALREADY_EXISTS"); store.set(path, value); };
  return {
    store,
    collection,
    batch() {
      const ops = [];
      return { set: (r, v) => ops.push(() => store.set(r.path, v)), async commit() { ops.forEach((op) => op()); } };
    },
    async runTransaction(fn) {
      const ops = [];
      const result = await fn({
        get: async (r) => snap(r.path),
        update: (r, v) => ops.push(() => store.set(r.path, { ...store.get(r.path), ...v })),
        set: (r, v) => ops.push(() => store.set(r.path, v)),
        create: (r, v) => ops.push(() => create(r.path, v)),
      });
      ops.forEach((op) => op());
      return result;
    },
  };
}
const Timestamp = { fromMillis: (ms) => ({ toMillis: () => ms }) };
const FieldValue = { serverTimestamp: () => "SERVER_TIME" };
const allowed = (origin) => origin === "https://crm.epkoolitus.ee";
const NOW = Date.UTC(2026, 10, 29, 12, 0, 0);
const SHEET = { meta: { title: "Kuulamine" }, blocks: [{ id: "b1", type: "listening", data: { src: "/audio/b1/m01.mp3" } }, { id: "b2", type: "gaps", data: {} }] };
const teacher = { uid: "t1", name: "Õpetaja Mari", isAdmin: false };
const admin = { uid: "a1", name: "Admin", isAdmin: true };

function world() {
  return fakeDb({
    "curriculumLessons/L1": { title: "Linnas", level: "B1", subject: "Eesti keel" },
    "curriculumLessons/L1/worksheets/practice": { publishedWorksheetDoc: SHEET, publishedWorksheetDocVersion: 3, worksheetDoc: { blocks: [{ id: "draft" }] } },
    "curriculumLessons/L1/worksheets/transfer": { worksheetDoc: { blocks: [{ id: "only-draft" }] } },
    "students/s1": { name: "Anna", teacherUids: ["t1"], subject: "Eesti keel", level: "B1" },
    "students/s2": { name: "Boris", teacherUid: "t2" },
  });
}

const create = (db, extra = {}) => sheetLink.createSheetLink({ db, Timestamp, FieldValue, actor: teacher, lessonId: "L1", phase: "practice", origin: "https://crm.epkoolitus.ee", originAllowed: allowed, nowMs: NOW, ...extra });
const tokenOf = (url) => url.split("/l/")[1];

async function started(db) {
  const link = await create(db);
  const token = tokenOf(link.url);
  const start = await sheetLink.startGuestWork({ db, FieldValue, token, name: "  Kati   Kask ", nowMs: NOW });
  return { link, token, ...start };
}

test("a link: the published sheet only, a /l/ url on the CRM, only the hash of the token stored, 30 days", async () => {
  const db = world();
  const link = await create(db);
  assert.match(link.url, /^https:\/\/crm\.epkoolitus\.ee\/l\/[A-Za-z0-9_-]{32}$/);
  assert.equal(link.expiresAt, NOW + 30 * 86_400_000);
  const token = tokenOf(link.url);
  assert.ok(db.store.has(`sheetLinkTokens/${sheetLink.sha256(token)}`));
  const stored = db.store.get("sheetLinks/L1__practice");
  assert.equal(stored.tokenHash, sheetLink.sha256(token));
  assert.ok(!JSON.stringify(db.store.get(`sheetLinkTokens/${sheetLink.sha256(token)}`)).includes(token));
  assert.deepEqual(db.store.get(`sheetLinkSheets/${stored.linkId}`).worksheetDoc, SHEET);
  assert.equal(sheetLink.sheetUrl("https://evil.example", "tok", allowed), "https://crm.epkoolitus.ee/l/tok");
});

test("one active link per (lesson, phase): the second click shows the same link", async () => {
  const db = world();
  const first = await create(db);
  const second = await create(db, { actor: admin });
  assert.equal(second.url, first.url);
  assert.equal(second.reused, true);
});

test("no published sheet, a bad phase or lesson: no link", async () => {
  const db = world();
  await assert.rejects(create(db, { phase: "transfer" }), /pole veel avaldatud/);
  await assert.rejects(create(db, { phase: "notes" }), (e) => e.status === 400);
  await assert.rejects(create(db, { lessonId: "../x" }), (e) => e.status === 400);
  await assert.rejects(create(db, { lessonId: "missing" }), (e) => e.status === 404);
});

test("the guest opens the sheet with a name; the secret is returned once and only its hash is stored", async () => {
  const db = world();
  const { token, workId, secret } = await started(db);
  const work = db.store.get(`guestSheetWorks/${workId}`);
  assert.equal(work.name, "Kati Kask");
  assert.equal(work.secretHash, sheetLink.sha256(secret));
  assert.ok(!JSON.stringify(work).includes(secret));
  const opened = await sheetLink.openSheetLink({ db, token, workId, secret, nowMs: NOW });
  assert.deepEqual(opened.sheet.worksheetDoc, SHEET);
  assert.equal(opened.sheet.phaseLabel, "Harjuta");
  assert.equal(opened.work.id, workId);
  // without the secret the sheet opens, the work does not
  assert.equal((await sheetLink.openSheetLink({ db, token, workId, secret: "wrong", nowMs: NOW })).work, null);
  await assert.rejects(sheetLink.startGuestWork({ db, FieldValue, token, name: "  ", nowMs: NOW }), /nimi/);
  await assert.rejects(sheetLink.startGuestWork({ db, FieldValue, token, name: "x".repeat(61), nowMs: NOW }), /liiga pikk/);
});

test("the link expires after 30 days and dies when cancelled (only by its maker or an admin)", async () => {
  const db = world();
  const { token, workId, secret } = await started(db);
  await assert.rejects(sheetLink.openSheetLink({ db, token, nowMs: NOW + 31 * 86_400_000 }), (e) => e.status === 410 && /aegunud/.test(e.message));
  await assert.rejects(sheetLink.saveGuestWork({ db, token, workId, secret, answers: {}, nowMs: NOW + 31 * 86_400_000 }), (e) => e.status === 410);
  await assert.rejects(sheetLink.cancelSheetLink({ db, FieldValue, actor: { uid: "t9", isAdmin: false }, lessonId: "L1", phase: "practice", nowMs: NOW }), (e) => e.status === 403);
  assert.deepEqual(await sheetLink.cancelSheetLink({ db, FieldValue, actor: admin, lessonId: "L1", phase: "practice", nowMs: NOW }), { cancelled: true });
  await assert.rejects(sheetLink.openSheetLink({ db, token, nowMs: NOW }), (e) => e.status === 404 || e.status === 410);
  // a new link after the cancel is a new token; the old works stay with their own sheet
  const again = await create(db);
  assert.equal(again.reused, false);
  assert.notEqual(tokenOf(again.url), token);
  const view = await sheetLink.staffWorkView({ db, workId });
  assert.deepEqual(view.worksheetDoc, SHEET);
});

test("save keeps only clean answers; a foreign audio url and device notes are dropped; oversize is refused", async () => {
  const db = world();
  const { token, workId, secret } = await started(db);
  const prefix = (id) => `https://firebasestorage.googleapis.com/v0/b/bkt/o/guestSheetWorks%2F${id}%2F`;
  await sheetLink.saveGuestWork({ db, token, workId, secret, recordingPrefix: prefix, nowMs: NOW, answers: {
    "b2:0": "läheb", "b2:1": ["a", "b"], "b3:audioUrl": "https://evil.example/x.mp3", "b4:audioUrl": `${prefix(workId)}rec.webm?alt=media`, "b2:error": "x",
  } });
  const saved = db.store.get(`guestSheetWorks/${workId}`);
  assert.deepEqual(saved.answers, { "b2:0": "läheb", "b2:1": ["a", "b"], "b4:audioUrl": `${prefix(workId)}rec.webm?alt=media` });
  assert.equal(saved.status, "in_progress");
  await assert.rejects(sheetLink.saveGuestWork({ db, token, workId, secret, nowMs: NOW, answers: { k: "x".repeat(20_001) } }), (e) => e.status === 413);
  await assert.rejects(sheetLink.saveGuestWork({ db, token, workId, secret, nowMs: NOW, answers: ["no"] }), (e) => e.status === 400);
  await assert.rejects(sheetLink.saveGuestWork({ db, token, workId, secret, nowMs: NOW, answers: { __proto: 1 } }), (e) => e.status === 400);
  const many = Object.fromEntries(Array.from({ length: 2001 }, (_, i) => [`k${i}`, 1]));
  await assert.rejects(sheetLink.saveGuestWork({ db, token, workId, secret, nowMs: NOW, answers: many }), (e) => e.status === 413);
});

test("another work's secret, or a work of another link, gives no write", async () => {
  const db = world();
  const a = await started(db);
  const b = await sheetLink.startGuestWork({ db, FieldValue, token: a.token, name: "Teine", nowMs: NOW });
  await assert.rejects(sheetLink.saveGuestWork({ db, token: a.token, workId: a.workId, secret: b.secret, answers: { x: 1 }, nowMs: NOW }), (e) => e.status === 403);
  await assert.rejects(sheetLink.submitGuestWork({ db, token: a.token, workId: a.workId, secret: "", answers: {}, score: null, nowMs: NOW }), (e) => e.status === 403);
  assert.deepEqual(db.store.get(`guestSheetWorks/${a.workId}`).answers, {});
});

test("submit stores the automatic check once; afterwards the work is read-only", async () => {
  const db = world();
  const { token, workId, secret } = await started(db);
  const result = await sheetLink.submitGuestWork({ db, token, workId, secret, nowMs: NOW, answers: { "b2:0": "läheb" },
    score: { correct: 3, total: 4, pct: 99, perGoal: { g1: { ok: 1, total: 2 }, bad: { ok: 5, total: 1 } }, evil: "x" }, errorLog: [{ key: "b2:1", answer: "lähen" }] });
  assert.equal(result.status, "done");
  const work = db.store.get(`guestSheetWorks/${workId}`);
  assert.deepEqual(work.score, { correct: 3, total: 4, pct: 75, perGoal: { g1: { ok: 1, total: 2 } } });
  assert.deepEqual(work.errorLog, [{ key: "b2:1", answer: "lähen" }]);
  const again = await sheetLink.submitGuestWork({ db, token, workId, secret, nowMs: NOW, answers: {}, score: { correct: 4, total: 4 } });
  assert.equal(again.alreadyDone, true);
  const late = await sheetLink.saveGuestWork({ db, token, workId, secret, nowMs: NOW, answers: { x: "new" } });
  assert.equal(late.skipped, true);
  assert.deepEqual(db.store.get(`guestSheetWorks/${workId}`).answers, { "b2:0": "läheb" });
  await assert.rejects(sheetLink.submitGuestWork({ db, token, workId: "w2", secret, nowMs: NOW, answers: {}, score: { correct: 5, total: 4 } }), (e) => e.status === 400 || e.status === 403);
  assert.throws(() => sheetLink.cleanScore({ correct: 5, total: 4 }), /Tulemus/);
  const assessed = await sheetLink.assessGuestWork({ db, token, workId, secret, difficulty: 3, comment: "ok", nowMs: NOW });
  assert.equal(assessed.difficulty, 3);
});

test("rate limits: saves per minute per work, new works per hour and per link", async () => {
  const db = world();
  const { token, workId, secret } = await started(db);
  for (let i = 0; i < sheetLink.MAX_SAVES_PER_MINUTE; i += 1) await sheetLink.saveGuestWork({ db, token, workId, secret, answers: { i }, nowMs: NOW + i });
  await assert.rejects(sheetLink.saveGuestWork({ db, token, workId, secret, answers: {}, nowMs: NOW + 100 }), (e) => e.status === 429);
  await sheetLink.saveGuestWork({ db, token, workId, secret, answers: {}, nowMs: NOW + 61_000 });

  const link = db.store.get("sheetLinks/L1__practice");
  db.store.set("sheetLinks/L1__practice", { ...link, hourStart: NOW, hourCount: sheetLink.MAX_NEW_WORKS_PER_HOUR });
  await assert.rejects(sheetLink.startGuestWork({ db, FieldValue, token, name: "X", nowMs: NOW + 1000 }), (e) => e.status === 429);
  await sheetLink.startGuestWork({ db, FieldValue, token, name: "X", nowMs: NOW + 3_600_001 });
  db.store.set("sheetLinks/L1__practice", { ...db.store.get("sheetLinks/L1__practice"), workCount: sheetLink.MAX_WORKS_PER_LINK });
  await assert.rejects(sheetLink.startGuestWork({ db, FieldValue, token, name: "Y", nowMs: NOW + 7_300_000 }), (e) => e.status === 429 && /palju/.test(e.message));
});

test("the teacher sees the works of the lesson with name, status and percent", async () => {
  const db = world();
  const { token, workId, secret } = await started(db);
  await sheetLink.startGuestWork({ db, FieldValue, token, name: "Pooleli", nowMs: NOW + 5 });
  await sheetLink.submitGuestWork({ db, token, workId, secret, answers: {}, score: { correct: 1, total: 2 }, nowMs: NOW });
  const status = await sheetLink.sheetLinkStatus({ db, lessonId: "L1", nowMs: NOW });
  assert.equal(status.links.length, 1);
  assert.equal(status.links[0].phase, "practice");
  assert.deepEqual(status.works.map((w) => [w.name, w.status, w.pct]), [["Pooleli", "in_progress", null], ["Kati Kask", "done", 50]]);
});

test("tie to a student: a new worksheetAssignments doc (source guest_link) with the answers and score, once; teacher only her own students", async () => {
  const db = world();
  const { token, workId, secret } = await started(db);
  await sheetLink.submitGuestWork({ db, token, workId, secret, answers: { "b2:0": "läheb" }, score: { correct: 1, total: 2 }, nowMs: NOW });
  await assert.rejects(sheetLink.linkWorkToStudent({ db, FieldValue, actor: teacher, workId, studentId: "s2", nowMs: NOW }), (e) => e.status === 403);
  const tied = await sheetLink.linkWorkToStudent({ db, FieldValue, actor: teacher, workId, studentId: "s1", nowMs: NOW });
  const assignment = db.store.get(`worksheetAssignments/${tied.assignmentId}`);
  assert.equal(assignment.source, "guest_link");
  assert.equal(assignment.studentId, "s1");
  assert.equal(assignment.status, "done");
  assert.deepEqual(assignment.answers, { "b2:0": "läheb" });
  assert.equal(assignment.score.correct, 1);
  assert.deepEqual(assignment.worksheetDoc, SHEET);
  assert.equal(assignment.phase, "practice");
  assert.equal(assignment.guestWorkId, workId);
  assert.equal(db.store.get(`guestSheetWorks/${workId}`).linkedAssignmentId, tied.assignmentId);
  // a second tie is refused (also by an admin to another card)
  await assert.rejects(sheetLink.linkWorkToStudent({ db, FieldValue, actor: admin, workId, studentId: "s2", nowMs: NOW }), (e) => e.status === 409);
  // create-only: an existing assignment id is never overwritten
  const db2 = world();
  const other = await started(db2);
  const originalDoc = db2.collection("worksheetAssignments").doc;
  db2.collection = ((base) => (name) => (name === "worksheetAssignments" ? { ...base(name), doc: () => base(name).doc("taken") } : base(name)))(db2.collection);
  db2.store.set("worksheetAssignments/taken", { studentId: "s9", answers: { keep: true } });
  await assert.rejects(sheetLink.linkWorkToStudent({ db: db2, FieldValue, actor: admin, workId: other.workId, studentId: "s1", nowMs: NOW }), /ALREADY_EXISTS/);
  assert.deepEqual(db2.store.get("worksheetAssignments/taken").answers, { keep: true });
  assert.ok(originalDoc);
});

test("a recording goes under the work, audio only, size capped, and its url passes the answer check", async () => {
  const db = world();
  const { token, workId, secret } = await started(db);
  const saved = [];
  const bucket = { name: "bkt", file: (path) => ({ save: async (bytes, options) => saved.push({ path, bytes, options }) }) };
  const data = Buffer.from("RIFFaudio").toString("base64");
  const { url } = await sheetLink.uploadGuestRecording({ db, bucket, token, workId, secret, blockId: "b5", contentType: "audio/webm;codecs=opus", data, nowMs: NOW });
  assert.match(saved[0].path, new RegExp(`^guestSheetWorks/${workId}/rec_b5_\\d+\\.webm$`));
  assert.equal(saved[0].options.metadata.contentType, "audio/webm");
  assert.ok(url.startsWith(sheetLink.recordingPrefixOf("bkt", workId)));
  assert.deepEqual(sheetLink.cleanAnswers({ "b5:audioUrl": url }, { recordingPrefix: sheetLink.recordingPrefixOf("bkt", workId) }), { "b5:audioUrl": url });
  await assert.rejects(sheetLink.uploadGuestRecording({ db, bucket, token, workId, secret, blockId: "b5", contentType: "text/html", data, nowMs: NOW }), (e) => e.status === 400);
  await assert.rejects(sheetLink.uploadGuestRecording({ db, bucket, token, workId, secret: "x", blockId: "b5", contentType: "audio/webm", data, nowMs: NOW }), (e) => e.status === 403);
});
