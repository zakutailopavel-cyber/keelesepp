"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const wl = require("./worksheet-link");
const { sha256 } = require("./sheet-link");

// a tiny in-memory Firestore: docs, batches, transactions and equality queries
function fakeDb(initial = {}) {
  const store = new Map(Object.entries(initial));
  let counter = 0;
  const snap = (path) => ({ exists: store.has(path), data: () => store.get(path), id: path.split("/").pop() });
  const ref = (path) => ({
    id: path.split("/").pop(),
    path,
    async get() { return snap(path); },
    async update(value) { store.set(path, { ...store.get(path), ...value }); },
  });
  const query = (name, filters = [], max = Infinity) => ({
    where: (field, op, value) => query(name, [...filters, [field, value]], max),
    limit: (n) => query(name, filters, n),
    async get() {
      const docs = [...store.keys()].filter((path) => path.startsWith(`${name}/`) && path.split("/").length === 2)
        .filter((path) => filters.every(([field, value]) => store.get(path)[field] === value))
        .slice(0, max).map(snap);
      return { docs };
    },
  });
  const collection = (name) => ({ doc: (id) => ref(`${name}/${id || `auto${++counter}`}`), ...query(name) });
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
      });
      ops.forEach((op) => op());
      return result;
    },
  };
}
const Timestamp = { fromMillis: (ms) => ({ toMillis: () => ms }) };
const FieldValue = { serverTimestamp: () => "SERVER_TIME" };
const allowed = (origin) => origin === "https://crm.epkoolitus.ee";
const NOW = Date.UTC(2026, 11, 6, 10, 0, 0);
const worksheetDoc = { meta: { title: "Linnas", level: "A2" }, blocks: [{ id: "tf", type: "truefalse", data: { statements: [{ text: "Tallinn on pealinn.", answer: "true" }, { text: "Tartu on mere ääres.", answer: "false" }], teacher: "Küsi, miks." } }] };
const teacher = { uid: "t1", name: "Õpetaja Test" };
const base = { Timestamp, FieldValue, worksheetDoc, title: "Linnas", subject: "Eesti keel", level: "A2", lessonId: "lesson-1", phase: "practice", sheetKey: "lesson-1:practice", origin: "https://crm.epkoolitus.ee", originAllowed: allowed, nowMs: NOW };
const tokenOf = (url) => url.split("/leht/")[1];

test("a link without a card: the url stays on the CRM, the token is stored only as a hash, default 7 days", async () => {
  const db = fakeDb();
  const link = await wl.createWorksheetLink({ db, ...base, actor: teacher, days: 99 });
  assert.match(link.url, /^https:\/\/crm\.epkoolitus\.ee\/leht\/[A-Za-z0-9_-]{32}$/);
  assert.equal(link.id, sha256(tokenOf(link.url)));
  assert.equal(link.expiresAt, NOW + 7 * 86_400_000);
  assert.equal(link.assignmentId, "");
  const stored = db.store.get(`worksheetLinks/${link.id}`);
  assert.equal(stored.teacherUid, "t1");
  assert.equal(stored.studentId, "");
  assert.deepEqual(stored.worksheetDoc, worksheetDoc);
  assert.equal([...db.store.keys()].some((key) => key.startsWith("worksheetAssignments/")), false);
  assert.equal(wl.worksheetUrl("https://evil.example", "abc", allowed), "https://crm.epkoolitus.ee/leht/abc");
  await assert.rejects(wl.createWorksheetLink({ db, ...base, worksheetDoc: { blocks: [] }, actor: teacher }), /tühi/);
});

test("several children on one link: each device gets its own attempt; a name is required only at submit; the bell sees it", async () => {
  const db = fakeDb();
  const link = await wl.createWorksheetLink({ db, ...base, actor: teacher, days: 3, note: "Tee see läbi" });
  const token = tokenOf(link.url);
  const first = await wl.openWorksheetLink({ db, FieldValue, token, nowMs: NOW + 1000 });
  assert.equal(first.sheet.title, "Linnas");
  assert.equal(first.sheet.note, "Tee see läbi");
  assert.equal(first.sheet.studentFirstName, "");
  assert.ok(first.attempt.secret);
  // the child's copy: the same task without its answers or the teacher's note
  assert.equal(first.sheet.learnerCopy, true);
  assert.deepEqual(first.sheet.worksheetDoc.blocks[0].data.statements, [{ text: "Tallinn on pealinn." }, { text: "Tartu on mere ääres." }]);
  assert.doesNotMatch(JSON.stringify(first.sheet), /"answer"|Küsi, miks/);
  assert.equal(first.attempt.check, undefined);
  const second = await wl.openWorksheetLink({ db, FieldValue, token, nowMs: NOW + 2000 });
  assert.notEqual(second.attempt.id, first.attempt.id);
  // the same device opens its own attempt again (no new secret)
  const again = await wl.openWorksheetLink({ db, FieldValue, token, attemptId: first.attempt.id, secret: first.attempt.secret, nowMs: NOW + 3000 });
  assert.equal(again.attempt.id, first.attempt.id);
  assert.equal(again.attempt.secret, undefined);
  // a wrong secret never opens another child's work: it gets a fresh attempt
  const stranger = await wl.openWorksheetLink({ db, FieldValue, token, attemptId: first.attempt.id, secret: "wrong", nowMs: NOW + 3500 });
  assert.notEqual(stranger.attempt.id, first.attempt.id);

  const own = { db, token, attemptId: first.attempt.id, secret: first.attempt.secret };
  await wl.saveWorksheetLinkAttempt({ ...own, answers: { "tf:0": "true", "tf:0:error": "x" }, childName: "", nowMs: NOW + 4000 });
  assert.deepEqual(db.store.get(`worksheetLinkAttempts/${first.attempt.id}`).answers, { "tf:0": "true" });
  await assert.rejects(wl.submitWorksheetLinkAttempt({ ...own, answers: {}, score: { correct: 0, total: 1 }, childName: "  ", nowMs: NOW + 5000 }), /Kirjuta oma nimi/);
  // the score is the server's own check of the full sheet: a score sent by the page is not used
  const done = await wl.submitWorksheetLinkAttempt({ ...own, answers: { "tf:0": "true" }, score: { correct: 2, total: 2 }, childName: " Kati ", nowMs: NOW + 6000 });
  assert.equal(done.status, "done");
  assert.deepEqual(done.score, { correct: 1, total: 2, pct: 50, perGoal: { _none: { ok: 1, total: 2 } } });
  assert.deepEqual(done.check.results, { "tf:0": "ok", "tf:1": "bad" });
  assert.deepEqual(done.errorLog, [{ key: "tf:1", answer: "" }]);
  assert.deepEqual(done.reviewDoc, worksheetDoc);
  const reopened = await wl.openWorksheetLink({ ...own, FieldValue, nowMs: NOW + 6500 });
  assert.deepEqual(reopened.attempt.check.results, { "tf:0": "ok", "tf:1": "bad" });
  assert.deepEqual(reopened.attempt.reviewDoc, worksheetDoc);
  // handed in once: a late autosave or a second submit changes nothing
  const late = await wl.saveWorksheetLinkAttempt({ ...own, answers: {}, nowMs: NOW + 7000 });
  assert.equal(late.skipped, true);
  const twice = await wl.submitWorksheetLinkAttempt({ ...own, answers: {}, score: { correct: 0, total: 2 }, childName: "Kati", nowMs: NOW + 8000 });
  assert.equal(twice.alreadyDone, true);
  assert.equal(db.store.get(`worksheetLinks/${link.id}`).submittedCount, 1);

  const inbox = await wl.worksheetLinkInbox({ db, actor: teacher });
  assert.deepEqual(inbox.items.map((item) => [item.childName, item.title, item.score.correct, item.score.total, item.linkId]), [["Kati", "Linnas", 1, 2, link.id]]);
  assert.equal((await wl.worksheetLinkInbox({ db, actor: { uid: "t2" } })).items.length, 0);

  const view = await wl.worksheetLinkAttempts({ db, actor: teacher, linkId: link.id });
  assert.equal(view.link.attemptCount, 3);
  assert.deepEqual(view.link.worksheetDoc, worksheetDoc); // the teacher's view keeps the full sheet
  assert.equal(view.attempts[0].childName, "Kati");
  assert.deepEqual(view.attempts[0].answers, { "tf:0": "true" });
  await assert.rejects(wl.worksheetLinkAttempts({ db, actor: { uid: "t2" }, linkId: link.id }), /lingi teinud õpetaja/);
  assert.equal((await wl.worksheetLinkAttempts({ db, actor: { uid: "a", isAdmin: true }, linkId: link.id })).attempts.length, 3);
  await wl.markAttemptSeen({ db, actor: teacher, attemptId: first.attempt.id });
  assert.equal((await wl.worksheetLinkInbox({ db, actor: teacher })).items.length, 0);

  const listed = await wl.listWorksheetLinks({ db, actor: teacher, sheetKey: "lesson-1:practice", nowMs: NOW });
  assert.deepEqual(listed.links.map((item) => [item.id, item.attemptCount, item.submittedCount, item.state]), [[link.id, 3, 1, "active"]]);
  assert.equal((await wl.listWorksheetLinks({ db, actor: { uid: "t2" }, sheetKey: "lesson-1:practice" })).links.length, 0);
});

test("after the deadline the link is closed, but a handed-in work still opens read-only on its device", async () => {
  const db = fakeDb();
  const link = await wl.createWorksheetLink({ db, ...base, actor: teacher, days: 1 });
  const token = tokenOf(link.url);
  const opened = await wl.openWorksheetLink({ db, FieldValue, token, nowMs: NOW });
  const own = { db, token, attemptId: opened.attempt.id, secret: opened.attempt.secret };
  await wl.submitWorksheetLinkAttempt({ ...own, answers: {}, score: { correct: 0, total: 1 }, childName: "Mari", nowMs: NOW + 1000 });
  const later = link.expiresAt + 1;
  const reopened = await wl.openWorksheetLink({ ...own, FieldValue, nowMs: later });
  assert.equal(reopened.attempt.status, "done");
  await assert.rejects(wl.openWorksheetLink({ db, FieldValue, token, nowMs: later }), /aegunud/);
  await assert.rejects(wl.saveWorksheetLinkAttempt({ ...own, answers: {}, nowMs: later }), /aegunud/);
});

test("a link for a card: only the card's teacher, an ordinary homework is written and submitted with the first hand-in", async () => {
  const db = fakeDb({ "students/s1": { name: "Mikk Test", teacherUids: ["t1"], active: true } });
  await assert.rejects(wl.createWorksheetLink({ db, ...base, actor: { uid: "t9" }, studentId: "s1" }), /ei ole sulle määratud/);
  const link = await wl.createWorksheetLink({ db, ...base, actor: teacher, studentId: "s1", days: 7, note: "Kodus" });
  const assignment = db.store.get(`worksheetAssignments/${link.assignmentId}`);
  assert.equal(assignment.studentId, "s1");
  assert.equal(assignment.status, "new");
  assert.equal(assignment.source, "link");
  assert.equal(assignment.viaLink, true);
  assert.equal(assignment.dueDate, "2026-12-13");
  assert.equal(assignment.assignedBy, "t1");
  assert.deepEqual(assignment.worksheetDoc, worksheetDoc);
  const token = tokenOf(link.url);
  const opened = await wl.openWorksheetLink({ db, FieldValue, token, nowMs: NOW });
  assert.equal(opened.sheet.studentFirstName, "Mikk");
  assert.equal(opened.attempt.childName, "Mikk Test");
  const own = { db, token, attemptId: opened.attempt.id, secret: opened.attempt.secret };
  await wl.saveWorksheetLinkAttempt({ ...own, answers: { "tf:0": "true" }, nowMs: NOW + 1000 });
  assert.equal(db.store.get(`worksheetAssignments/${link.assignmentId}`).status, "in_progress");
  await wl.submitWorksheetLinkAttempt({ ...own, answers: { "tf:0": "true", "tf:1": "false" }, score: { correct: 0, total: 9 }, childName: "", nowMs: NOW + 2000 });
  const submitted = db.store.get(`worksheetAssignments/${link.assignmentId}`);
  assert.equal(submitted.status, "done");
  assert.equal(submitted.seenByTeacher, false);
  assert.deepEqual(submitted.score, { correct: 2, total: 2, pct: 100, perGoal: { _none: { ok: 2, total: 2 } } });
  assert.equal(db.store.get(`worksheetLinkAttempts/${opened.attempt.id}`).assignmentId, link.assignmentId);
  assert.equal(db.store.get(`worksheetLinkAttempts/${opened.attempt.id}`).childName, "Mikk Test");
});

test("a spoken answer: stored under the attempt, only its own url is kept in the answers, quota and secret checked", async () => {
  const db = fakeDb();
  const link = await wl.createWorksheetLink({ db, ...base, actor: teacher });
  const token = tokenOf(link.url);
  const { attempt } = await wl.openWorksheetLink({ db, FieldValue, token, nowMs: NOW + 1000 });
  const own = { db, token, attemptId: attempt.id, secret: attempt.secret };
  const saved = [];
  const bucket = { name: "bkt", file: (path) => ({ save: async (bytes, options) => saved.push({ path, bytes, options }) }) };
  const data = Buffer.from("voice").toString("base64");
  const { url } = await wl.uploadWorksheetLinkRecording({ ...own, bucket, blockId: "sp 1", contentType: "audio/webm;codecs=opus", data, nowMs: NOW + 2000 });
  assert.equal(saved[0].path, `worksheetLinkAttempts/${attempt.id}/rec_sp-1_${NOW + 2000}.webm`);
  assert.equal(saved[0].options.metadata.contentType, "audio/webm");
  const prefix = wl.recordingPrefixOf("bkt", attempt.id);
  assert.ok(url.startsWith(prefix));
  await assert.rejects(wl.uploadWorksheetLinkRecording({ ...own, bucket, blockId: "sp", contentType: "text/html", data, nowMs: NOW + 2100 }), (e) => e.status === 400);
  await assert.rejects(wl.uploadWorksheetLinkRecording({ ...own, secret: "x", bucket, blockId: "sp", contentType: "audio/webm", data, nowMs: NOW + 2200 }), (e) => e.status === 403);
  // a foreign url in the answers is dropped, the attempt's own recording stays
  const recordingPrefix = (id) => wl.recordingPrefixOf("bkt", id);
  await wl.saveWorksheetLinkAttempt({ ...own, recordingPrefix, answers: { "sp:audioUrl": url, "x:audioUrl": "https://evil.example/a.webm" }, nowMs: NOW + 3000 });
  assert.deepEqual(db.store.get(`worksheetLinkAttempts/${attempt.id}`).answers, { "sp:audioUrl": url });
  const done = await wl.submitWorksheetLinkAttempt({ ...own, recordingPrefix, answers: { "sp:audioUrl": url }, score: { correct: 0, total: 0 }, childName: "Kati", nowMs: NOW + 4000 });
  assert.equal(done.answers["sp:audioUrl"], url);
  // handed in: no more recordings
  await assert.rejects(wl.uploadWorksheetLinkRecording({ ...own, bucket, blockId: "sp", contentType: "audio/webm", data, nowMs: NOW + 5000 }), (e) => e.status === 409);
  // 10 uploads a minute at most
  const other = await wl.openWorksheetLink({ db, FieldValue, token, nowMs: NOW + 6000 });
  const ctx = { db, token, attemptId: other.attempt.id, secret: other.attempt.secret, bucket, blockId: "sp", contentType: "audio/webm", data };
  for (let i = 0; i < 10; i += 1) await wl.uploadWorksheetLinkRecording({ ...ctx, nowMs: NOW + 7000 + i });
  await assert.rejects(wl.uploadWorksheetLinkRecording({ ...ctx, nowMs: NOW + 7100 }), (e) => e.status === 429);
});

test("a check lesson or an exam sheet: marks and score after the hand-in, never the full sheet", async () => {
  for (const meta of [{ title: "Kontroll", assessment: true }, { title: "Eksam", exam: "E9" }]) {
    const db = fakeDb();
    const link = await wl.createWorksheetLink({ db, ...base, worksheetDoc: { ...worksheetDoc, meta }, actor: teacher });
    const token = tokenOf(link.url);
    const opened = await wl.openWorksheetLink({ db, FieldValue, token, nowMs: NOW });
    const own = { db, token, attemptId: opened.attempt.id, secret: opened.attempt.secret };
    const done = await wl.submitWorksheetLinkAttempt({ ...own, answers: { "tf:0": "false" }, childName: "Mari", nowMs: NOW + 1000 });
    assert.deepEqual(done.check.results, { "tf:0": "bad", "tf:1": "bad" });
    assert.equal(done.reviewDoc, undefined);
    assert.doesNotMatch(JSON.stringify(done), /statements|pealinn/);
    const reopened = await wl.openWorksheetLink({ ...own, FieldValue, nowMs: NOW + 2000 });
    assert.equal(reopened.attempt.reviewDoc, undefined);
    assert.doesNotMatch(JSON.stringify(reopened.attempt), /statements|pealinn/);
    assert.doesNotMatch(JSON.stringify(reopened.sheet), /"answer"/);
  }
});

test("an option task: the child picks in the copy's order, the answer is stored and checked in the sheet's own", async () => {
  const db = fakeDb();
  const choiceDoc = { meta: { title: "Valik" }, blocks: [{ id: "c", type: "choice", data: { questions: [{ q: "Kus on Tallinn?", options: "*Eestis\nLätis\nSoomes\nRootsis" }] } }] };
  const link = await wl.createWorksheetLink({ db, ...base, worksheetDoc: choiceDoc, actor: teacher });
  const token = tokenOf(link.url);
  const opened = await wl.openWorksheetLink({ db, FieldValue, token, nowMs: NOW });
  const shown = opened.sheet.worksheetDoc.blocks[0].data.questions[0].options.split("\n");
  assert.doesNotMatch(opened.sheet.worksheetDoc.blocks[0].data.questions[0].options, /\*/);
  assert.deepEqual([...shown].sort(), ["Eestis", "Lätis", "Rootsis", "Soomes"]);
  const right = shown.indexOf("Eestis");
  const wrong = shown.indexOf("Soomes");
  const own = { db, token, attemptId: opened.attempt.id, secret: opened.attempt.secret };
  // a draft: stored in the sheet's own numbering, given back in the copy's
  const draft = await wl.saveWorksheetLinkAttempt({ ...own, answers: { "c:0": wrong }, nowMs: NOW + 1000 });
  assert.deepEqual(draft.answers, { "c:0": wrong });
  assert.deepEqual(db.store.get(`worksheetLinkAttempts/${own.attemptId}`).answers, { "c:0": 2 });
  const again = await wl.openWorksheetLink({ ...own, FieldValue, nowMs: NOW + 1500 });
  assert.deepEqual(again.attempt.answers, { "c:0": wrong });
  const done = await wl.submitWorksheetLinkAttempt({ ...own, answers: { "c:0": right }, childName: "Mari", nowMs: NOW + 2000 });
  assert.deepEqual(done.check.results, { "c:0": "ok" });
  assert.deepEqual(db.store.get(`worksheetLinkAttempts/${own.attemptId}`).answers, { "c:0": 0 });
  // with the full sheet back, the answers come in its own numbering
  assert.deepEqual(done.reviewDoc, choiceDoc);
  assert.deepEqual(done.answers, { "c:0": 0 });
});

test("the Tallinn date of a moment", () => {
  assert.equal(wl.tallinnDate(Date.UTC(2026, 11, 6, 22, 30)), "2026-12-07");
});
