"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { learnerCopy } = require("./learner-sheet");
const { ownsStudentProfile, submitAssignment } = require("./worksheet-assignment");

function fakeDb(initial = {}) {
  const store = new Map(Object.entries(initial));
  const snap = (path) => ({ exists: store.has(path), data: () => store.get(path), id: path.split("/").pop() });
  const ref = (path) => ({ id: path.split("/").pop(), path, async get() { return snap(path); } });
  return {
    store,
    collection: (name) => ({ doc: (id) => ref(`${name}/${id}`) }),
    async runTransaction(fn) {
      const ops = [];
      const result = await fn({ get: async (r) => snap(r.path), update: (r, v) => ops.push(() => store.set(r.path, { ...store.get(r.path), ...v })) });
      ops.forEach((op) => op());
      return result;
    },
  };
}

const NOW = Date.UTC(2026, 11, 17, 12, 0, 0);
const FULL = { meta: { title: "Paaristöö" }, blocks: [
  { id: "gap", type: "infogap", data: { title: "Küsi", roleA: "Küsi hinda.", roleB: "Hind on 500 €.", foundPrompt: "Mida said teada?" } },
  { id: "g", type: "gaps", data: { sentences: "Ma [elan] Tallinnas." } },
] };
const SEED = "s33d";
const world = ({ status = "new", student = { linkedUserId: "learner" }, keyStudent = "st1", extra = {} } = {}) => fakeDb({
  "students/st1": student,
  "worksheetAssignments/a1": { studentId: "st1", status, learnerCopy: 1, worksheetDoc: learnerCopy(FULL, SEED), answers: {}, ...extra },
  "worksheetAssignmentKeys/a1": { studentId: keyStudent, worksheetDoc: FULL, seed: SEED, roles: { gap: "A" } },
});

test("the owners of a card are the rules' owners", () => {
  assert.equal(ownsStudentProfile("u", "u", {}), true);
  assert.equal(ownsStudentProfile("u", "s", { linkedParentIds: ["u"] }), true);
  assert.equal(ownsStudentProfile("u", "s", { linkedUserId: "x" }), false);
});

test("the learner hands in her copy: checked on the server against the full sheet, the full sheet comes back", async () => {
  const db = world();
  const out = await submitAssignment({ db, decoded: { uid: "learner" }, assignmentId: "a1", answers: { "g:0.0": "elan", "gap:found": "500 €" }, score: { pct: 100 }, nowMs: NOW });
  assert.equal(out.status, "done");
  assert.equal(out.check.score.correct, 1);
  assert.deepEqual(out.reviewDoc, FULL);
  const stored = db.store.get("worksheetAssignments/a1");
  assert.equal(stored.status, "done");
  assert.equal(stored.answers["g:0.0"], "elan");
  assert.deepEqual(stored.score, out.score, "the score is the server's, never the page's");
  assert.equal(stored.serverCheck.score.correct, 1);
  // a second hand-in changes nothing
  const again = await submitAssignment({ db, decoded: { uid: "learner" }, assignmentId: "a1", answers: { "g:0.0": "x" }, nowMs: NOW + 1000 });
  assert.equal(again.alreadyDone, true);
  assert.equal(db.store.get("worksheetAssignments/a1").answers["g:0.0"], "elan");
});

test("someone else's card, a missing key, or a sheet that is not a copy are refused", async () => {
  await assert.rejects(submitAssignment({ db: world(), decoded: { uid: "stranger" }, assignmentId: "a1", answers: {}, nowMs: NOW }), { status: 403 });
  await assert.rejects(submitAssignment({ db: world({ keyStudent: "other" }), decoded: { uid: "learner" }, assignmentId: "a1", answers: {}, nowMs: NOW }), { status: 409 });
  const db = world();
  db.store.set("worksheetAssignments/a1", { ...db.store.get("worksheetAssignments/a1"), learnerCopy: 0 });
  await assert.rejects(submitAssignment({ db, decoded: { uid: "learner" }, assignmentId: "a1", answers: {}, nowMs: NOW }), { status: 400 });
  await assert.rejects(submitAssignment({ db: world(), decoded: { uid: "learner" }, assignmentId: "../x", answers: {}, nowMs: NOW }), { status: 400 });
});

test("the guest of the lesson's room may hand in the room's sheet only while the grant lasts", async () => {
  const db = world({ student: {}, extra: { liveRoomKey: "room1" } });
  db.store.set("liveGuestGrants/g1", { studentId: "st1", invitationId: "room1", expiresAt: { toMillis: () => NOW + 60000 } });
  const out = await submitAssignment({ db, decoded: { uid: "g1", liveGuest: true }, assignmentId: "a1", answers: {}, nowMs: NOW });
  assert.equal(out.status, "done");
  const late = world({ student: {}, extra: { liveRoomKey: "room1" } });
  late.store.set("liveGuestGrants/g1", { studentId: "st1", invitationId: "room1", expiresAt: { toMillis: () => NOW - 1 } });
  await assert.rejects(submitAssignment({ db: late, decoded: { uid: "g1", liveGuest: true }, assignmentId: "a1", answers: {}, nowMs: NOW }), { status: 403 });
});

test("a check lesson: marks only, the full sheet stays with the teacher", async () => {
  const exam = { ...FULL, meta: { ...FULL.meta, assessment: true } };
  const db = world();
  db.store.set("worksheetAssignmentKeys/a1", { ...db.store.get("worksheetAssignmentKeys/a1"), worksheetDoc: exam });
  const out = await submitAssignment({ db, decoded: { uid: "learner" }, assignmentId: "a1", answers: { "g:0.0": "elan" }, nowMs: NOW });
  assert.equal(out.reviewDoc, undefined);
  assert.equal(db.store.get("worksheetAssignments/a1").reviewDoc, undefined);
  assert.equal(out.check.score.correct, 1);
});

test("the backfill turns only open pair-task sheets into the learner's copy, card A, answers in the copy's order", () => {
  const kit = require("./generated/sheet-kit.cjs");
  const { backfillPlan } = require("./tools/role-cards-backfill");
  const sheet = { blocks: [...FULL.blocks, { id: "ch", type: "choice", data: { questions: [{ q: "Kus?", options: "*Tallinnas\nTartus\nPärnus" }] } }] };
  const plan = backfillPlan([
    { id: "open", studentId: "st1", status: "in_progress", worksheetDoc: sheet, answers: { "ch:0": 0 } },
    { id: "done", studentId: "st1", status: "done", worksheetDoc: sheet },
    { id: "self", studentId: "st1", status: "new", source: "self_study", worksheetDoc: sheet },
    { id: "copy", studentId: "st1", status: "new", learnerCopy: 1, worksheetDoc: sheet },
    { id: "plain", studentId: "st1", status: "new", worksheetDoc: { blocks: [FULL.blocks[1]] } },
  ], kit, { seedOf: () => "fixed" });
  assert.deepEqual(plan.map((change) => change.id), ["open"]);
  const [change] = plan;
  assert.deepEqual(change.update.roles, { gap: "A" });
  assert.equal(JSON.stringify(change.update.worksheetDoc).includes("500"), false);
  assert.equal(change.key.worksheetDoc, sheet);
  const shown = change.update.worksheetDoc.blocks[2].data.questions[0].options.split("\n").indexOf("Tallinnas");
  assert.equal(change.update.answers["ch:0"], shown);
});
