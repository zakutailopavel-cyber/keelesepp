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
const SHEET = { meta: { title: "Kuulamine" }, blocks: [{ id: "b1", type: "listening", data: { src: "/audio/b1/m01.mp3" } }, { id: "b2", type: "gaps", goal: "g1", data: { sentences: "Ta [läheb] kooli.\nMa [lähen] koju.", teacher: "Räägi enne." } }] };
// what the guest receives: the same tasks without the answers and the teacher's note
const LEARNER_GAPS = "Ta [] kooli.\nMa [] koju.";
const teacher = { uid: "t1", name: "Õpetaja Mari", isAdmin: false };
const admin = { uid: "a1", name: "Admin", isAdmin: true };

function world() {
  return fakeDb({
    "curriculumLessons/L1": { title: "Linnas", level: "B1", subject: "Eesti keel" },
    "curriculumLessons/L1/worksheets/practice": { publishedWorksheetDoc: SHEET, publishedWorksheetDocVersion: 3, worksheetDoc: { blocks: [{ id: "draft" }] } },
    "curriculumLessons/L1/worksheets/transfer": { worksheetDoc: { blocks: [{ id: "only-draft" }] } },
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
  assert.equal(opened.sheet.learnerCopy, true);
  assert.equal(opened.sheet.worksheetDoc.blocks[1].data.sentences, LEARNER_GAPS);
  assert.doesNotMatch(JSON.stringify(opened.sheet), /läheb|lähen|Räägi enne/);
  assert.equal(opened.work.check, undefined);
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
  const work = db.store.get(`guestSheetWorks/${workId}`);
  assert.deepEqual(db.store.get(`sheetLinkSheets/${work.linkId}`).worksheetDoc, SHEET);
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

test("submit checks the answers on the server against the full sheet, once; afterwards the work is read-only", async () => {
  const db = world();
  const { token, workId, secret } = await started(db);
  // a score and an error list sent by the page are not used
  const result = await sheetLink.submitGuestWork({ db, token, workId, secret, nowMs: NOW, answers: { "b2:0.0": "läheb", "b2:1.0": "lähe" },
    score: { correct: 2, total: 2, pct: 100 }, errorLog: [] });
  assert.equal(result.status, "done");
  const work = db.store.get(`guestSheetWorks/${workId}`);
  assert.deepEqual(work.score, { correct: 1, total: 2, pct: 50, perGoal: { g1: { ok: 1, total: 2 } }, skippedBlocks: ["b1"] });
  assert.deepEqual(work.errorLog, [{ key: "b2:1.0", answer: "lähe" }]);
  // the page gets the marks and, after the hand-in, the full sheet
  assert.deepEqual(result.check.results, { "b2:0.0": "ok", "b2:1.0": "bad" });
  assert.deepEqual(result.check.score, work.score);
  assert.deepEqual(result.reviewDoc, SHEET);
  const reopened = await sheetLink.openSheetLink({ db, token, workId, secret, nowMs: NOW });
  assert.deepEqual(reopened.work.check.results, { "b2:0.0": "ok", "b2:1.0": "bad" });
  assert.deepEqual(reopened.work.reviewDoc, SHEET);
  const again = await sheetLink.submitGuestWork({ db, token, workId, secret, nowMs: NOW, answers: {}, score: { correct: 4, total: 4 } });
  assert.equal(again.alreadyDone, true);
  const late = await sheetLink.saveGuestWork({ db, token, workId, secret, nowMs: NOW, answers: { x: "new" } });
  assert.equal(late.skipped, true);
  assert.deepEqual(db.store.get(`guestSheetWorks/${workId}`).answers, { "b2:0.0": "läheb", "b2:1.0": "lähe" });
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
  await sheetLink.submitGuestWork({ db, token, workId, secret, answers: { "b2:0.0": "läheb" }, nowMs: NOW });
  const status = await sheetLink.sheetLinkStatus({ db, lessonId: "L1", nowMs: NOW });
  assert.equal(status.links.length, 1);
  assert.equal(status.links[0].phase, "practice");
  assert.deepEqual(status.works.map((w) => [w.name, w.status, w.pct]), [["Pooleli", "in_progress", null], ["Kati Kask", "done", 50]]);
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

test("recordings are capped per work: count, total size and rate; always 429", async () => {
  const data = Buffer.from("RIFFaudio").toString("base64");
  const up = (db, ctx, extra = {}, nowMs = NOW) => sheetLink.uploadGuestRecording({ db, bucket: { name: "bkt", file: () => ({ save: async () => {} }) }, ...ctx, blockId: "b5", contentType: "audio/webm", data, nowMs, ...extra });
  const patch = async (db, workId, v) => db.store.set(`guestSheetWorks/${workId}`, { ...db.store.get(`guestSheetWorks/${workId}`), ...v });
  const db = world();
  const ctx = await started(db);
  for (let i = 0; i < 10; i++) await up(db, ctx);
  await assert.rejects(up(db, ctx), (e) => e.status === 429); // 11th in a minute
  await up(db, ctx, {}, NOW + 61_000); // a new minute is fine
  await patch(db, ctx.workId, { recCount: 30, recWindowCount: 0 });
  await assert.rejects(up(db, ctx, {}, NOW + 200_000), (e) => e.status === 429); // count
  await patch(db, ctx.workId, { recCount: 1, recBytes: 60 * 1024 * 1024 });
  await assert.rejects(up(db, ctx, {}, NOW + 300_000), (e) => e.status === 429); // total size
});

test("a work without secretHash is refused with 403, not 500", async () => {
  const db = world();
  const ctx = await started(db);
  const { secretHash, ...rest } = db.store.get(`guestSheetWorks/${ctx.workId}`);
  db.store.set(`guestSheetWorks/${ctx.workId}`, rest);
  await assert.rejects(sheetLink.saveGuestWork({ db, token: ctx.token, workId: ctx.workId, secret: ctx.secret, answers: {}, nowMs: NOW }), (e) => e.status === 403);
});

test("a course's own sheet name travels with the link to the guest page", async () => {
  const db = world();
  db.store.set("curriculumLessons/L1", { ...db.store.get("curriculumLessons/L1"), phaseLabels: { discover: "Täiskasvanu", practice: "Laps" } });
  const link = await create(db);
  assert.equal(link.phaseLabel, "Laps");
  const opened = await sheetLink.openSheetLink({ db, token: tokenOf(link.url), nowMs: NOW });
  assert.equal(opened.sheet.phaseLabel, "Laps");
  assert.equal(opened.sheet.worksheetDoc.blocks[1].data.sentences, LEARNER_GAPS);
  assert.equal(opened.work, null);
});

test("a check lesson's sheet: marks and score after the hand-in, never the full sheet", async () => {
  const db = world();
  db.store.set("curriculumLessons/L1/worksheets/practice", { publishedWorksheetDoc: { ...SHEET, meta: { title: "Kontroll", assessment: true } }, publishedWorksheetDocVersion: 4 });
  const { token, workId, secret } = await started(db);
  const result = await sheetLink.submitGuestWork({ db, token, workId, secret, nowMs: NOW, answers: { "b2:0.0": "läks" } });
  assert.deepEqual(result.check.results, { "b2:0.0": "bad", "b2:1.0": "bad" });
  assert.equal(result.reviewDoc, undefined);
  assert.doesNotMatch(JSON.stringify(result), /läheb|lähen/);
  const reopened = await sheetLink.openSheetLink({ db, token, workId, secret, nowMs: NOW });
  assert.equal(reopened.work.reviewDoc, undefined);
  assert.doesNotMatch(JSON.stringify(reopened), /läheb|lähen/);
});

test("staffOperationsApi: the staff actions need a staff sign-in first; the guest actions never log the body", () => {
  const source = require("fs").readFileSync(require("path").join(__dirname, "index.js"), "utf8");
  const staff = source.slice(source.indexOf('if (req.path.startsWith("/sheet-link/staff/"))'));
  assert.match(staff.slice(0, 200), /const actor = await requireStaffUser\(req\);/);
  const guest = source.slice(source.indexOf('if (req.path.startsWith("/sheet-link/guest/"))'), source.indexOf('if (req.path.startsWith("/sheet-link/guest/"))') + 2500);
  assert.doesNotMatch(guest, /console\.(log|info|warn|error)/);
  assert.doesNotMatch(staff.slice(0, 1500), /work"|link-student/); // „Ava töö” / „Seo õpilasega” come in the next PR
});
