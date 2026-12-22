"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("./parent-merge-core");
const { mergeParentCards, unmergeParentCards, markNotDuplicate } = require("./parent-merge");

const DELETE = { __delete: true };
const FieldValue = {
  delete: () => DELETE,
  arrayUnion: (...values) => ({ __union: values }),
};

// a small in-memory Firestore: documents, equality / array-contains queries, merge writes, transactions
function fakeDb(initial = {}) {
  const store = new Map(Object.entries(initial).map(([path, value]) => [path, structuredClone(value)]));
  let counter = 0;
  const snap = (path) => ({ id: path.split("/").pop(), exists: store.has(path), data: () => structuredClone(store.get(path)) });
  const apply = (path, value, options = {}) => {
    const base = options.merge ? { ...(store.get(path) || {}) } : {};
    for (const [key, next] of Object.entries(value)) {
      if (next === DELETE) delete base[key];
      else if (next && next.__union) base[key] = [...new Set([...(base[key] || []), ...next.__union])];
      else base[key] = structuredClone(next);
    }
    store.set(path, base);
  };
  const ref = (path) => ({ path, id: path.split("/").pop(), get: async () => snap(path) });
  const query = (name, filters = []) => ({
    where: (field, op, value) => query(name, [...filters, { field, op, value }]),
    async get() {
      const docs = [...store.keys()]
        .filter((path) => path.startsWith(`${name}/`) && path.split("/").length === 2)
        .filter((path) => filters.every(({ field, op, value }) => {
          const data = store.get(path) || {};
          return op === "array-contains" ? (data[field] || []).includes(value) : data[field] === value;
        }))
        .map(snap);
      return { docs, size: docs.length };
    },
  });
  const collection = (name) => ({ doc: (id) => ref(`${name}/${id || `auto${++counter}`}`), where: (...args) => query(name).where(...args) });
  return {
    store,
    collection,
    doc: ref,
    batch() {
      const ops = [];
      return { set: (r, v, o) => ops.push(() => apply(r.path, v, o)), async commit() { ops.forEach((op) => op()); } };
    },
    async runTransaction(fn) {
      const ops = [];
      let wrote = false;
      const result = await fn({
        get: async (target) => { assert.equal(wrote, false, "every read before the first write"); return target.path ? snap(target.path) : target.get(); },
        set: (r, v, o) => { wrote = true; ops.push(() => apply(r.path, v, o)); },
      });
      ops.forEach((op) => op());
      return result;
    },
  };
}

const auth = (uids = []) => ({
  getUser: async (uid) => {
    if (!uids.includes(uid)) throw new Error("no user");
    return { uid, metadata: { creationTime: "2026-08-20", lastSignInTime: "2026-11-24" } };
  },
});

const actor = { uid: "admin-1", name: "Admin", role: "admin" };
const world = () => fakeDb({
  "users/keep": { role: "parent", displayName: "Maria Tamm", email: "m.tamm@example.com", childName: "Oskar Tamm", linkedStudentIds: ["s-oskar"], parentContactNotes: "" },
  "users/vali": { role: "parent", displayName: "VALI", email: "", phone: "+372 5555 0101", childName: "Oskar T.", linkedStudentIds: ["s-oskar-t"], parentContactNotes: "Helistada õhtul." },
  "users/other": { role: "parent", displayName: "Liis Saar", email: "liis@example.com" },
  "students/s-oskar": { name: "Oskar Tamm", active: true, linkedParentId: "keep", parentUid: "keep", linkedParentIds: ["keep"], parentName: "Maria Tamm", parentEmail: "m.tamm@example.com" },
  "students/s-oskar-t": { name: "Oskar T.", active: false, linkedParentId: "vali", parentUid: "vali", parentName: "VALI" },
  // a sibling with two parents: the archived card is the second one
  "students/s-mia": { name: "Mia", active: true, linkedParentId: "other", parentUid: "other", linkedParentIds: ["other", "vali"], guardianUid: "vali", parentName: "Liis Saar", parentEmail: "liis@example.com" },
  "students/s-unrelated": { name: "Karl", active: true, linkedParentId: "other", linkedParentIds: ["other"] },
  "invoices/i1": { parentUid: "vali", studentId: "s-oskar-t", status: "credited", totalCents: 4000 },
  "invoices/i-fie": { parentUid: "vali", issuer: "fie", status: "paid" },
});

test("preview: what moves and what stays; nothing is written", async () => {
  const db = world();
  const before = JSON.stringify([...db.store.entries()]);
  const preview = await mergeParentCards(db, { auth: auth(["keep"]), keepId: "keep", sourceId: "vali", actor, nowIso: "2026-12-22T10:00:00.000Z" });
  assert.equal(preview.applied, false);
  assert.equal(JSON.stringify([...db.store.entries()]), before, "the preview writes nothing");
  assert.deepEqual(preview.move.cards.map((card) => card.id).sort(), ["s-mia", "s-oskar-t"]);
  assert.equal(preview.move.cards.find((card) => card.id === "s-oskar-t").becomesMain, true);
  assert.equal(preview.move.cards.find((card) => card.id === "s-mia").becomesMain, false);
  assert.equal(preview.move.phone, "+372 5555 0101");
  assert.equal(preview.keep.hasLogin, true);
  assert.equal(preview.source.hasLogin, false);
  // the FIE invoice is not shown to a non-owner administrator; the company invoice is counted, never written
  assert.deepEqual(preview.stays.invoices, { count: 1, statuses: [{ label: "Krediteeritud", count: 1 }] });
  assert.deepEqual(preview.alsoFound.childPairs, [{ a: { id: "s-oskar-t", name: "Oskar T.", active: false }, b: { id: "s-oskar", name: "Oskar Tamm", active: true } }]);
});

test("apply: every access link moves to the kept card, the archived card sees no child, invoices untouched", async () => {
  const db = world();
  const invoiceBefore = JSON.stringify(db.store.get("invoices/i1"));
  await assert.rejects(mergeParentCards(db, { auth: auth([]), keepId: "keep", sourceId: "vali", actor, apply: true, operationId: "parent-merge-vali-0001" }), /Kinnita/);
  const result = await mergeParentCards(db, { auth: auth(["keep"]), keepId: "keep", sourceId: "vali", actor, apply: true, confirmed: true, operationId: "parent-merge-vali-0001", nowIso: "2026-12-22T10:00:00.000Z" });
  assert.equal(result.applied, true);

  const oskarT = db.store.get("students/s-oskar-t");
  assert.equal(oskarT.linkedParentId, "keep");
  assert.equal(oskarT.parentUid, "keep");
  assert.deepEqual(oskarT.linkedParentIds, ["keep"]);
  assert.equal(oskarT.parentName, "Maria Tamm");
  assert.equal(oskarT.parentEmail, "m.tamm@example.com");
  const mia = db.store.get("students/s-mia");
  assert.equal(mia.linkedParentId, "other", "the other parent stays the main one");
  assert.equal(mia.guardianUid, "keep");
  assert.deepEqual(mia.linkedParentIds, ["other", "keep"]);
  assert.equal(mia.parentName, "Liis Saar", "a card naming someone else keeps the name");
  // no card names the archived parent any more (firestore.rules ownsStudentProfile reads exactly these fields)
  for (const [path, data] of db.store) {
    if (!path.startsWith("students/")) continue;
    assert.equal(core.parentCardIds(data).includes("vali"), false, path);
  }

  const keep = db.store.get("users/keep");
  assert.deepEqual(keep.linkedStudentIds.sort(), ["s-mia", "s-oskar", "s-oskar-t"]);
  assert.equal(keep.phone, "+372 5555 0101");
  assert.equal(keep.parentContactNotes, "Helistada õhtul.", "the kept card had no notes: they move as they are");
  assert.equal(keep.childName, "Oskar Tamm, Oskar T.");
  assert.deepEqual(keep.mergedDuplicateParentIds, ["vali"]);

  const vali = db.store.get("users/vali");
  assert.equal(vali.active, false);
  assert.equal(vali.mergedIntoParentId, "keep");
  assert.equal(vali.mergedIntoParentName, "Maria Tamm");
  assert.equal(vali.parentReviewStatus, "merged");
  assert.equal(vali.parentMergeOperationId, "parent-merge-vali-0001");
  assert.deepEqual(vali.linkedStudentIds, []);

  assert.equal(JSON.stringify(db.store.get("invoices/i1")), invoiceBefore, "issued invoices are never written");
  const op = db.store.get("parentMergeOperations/parent-merge-vali-0001");
  assert.equal(op.status, "complete");
  assert.equal(op.kind, "parentCardMerge");
  assert.deepEqual(op.duplicateParentIds, ["vali"]);
  assert.ok(db.store.get("activityLog/parent-merge-parent-merge-vali-0001"));

  // a repeated apply (a lost answer, a double click) does nothing new
  const again = await mergeParentCards(db, { auth: auth(["keep"]), keepId: "keep", sourceId: "vali", actor, apply: true, confirmed: true, operationId: "parent-merge-vali-0001" });
  assert.equal(again.idempotent, true);
  // the archived card cannot be merged again
  await assert.rejects(mergeParentCards(db, { auth: auth([]), keepId: "other", sourceId: "vali", actor }), /juba ühendatud/);
});

test("undo restores every document; a link added after the merge stays", async () => {
  const db = world();
  const original = Object.fromEntries([...db.store.entries()].map(([k, v]) => [k, structuredClone(v)]));
  await mergeParentCards(db, { auth: auth(["keep"]), keepId: "keep", sourceId: "vali", actor, apply: true, confirmed: true, operationId: "parent-merge-vali-0002", nowIso: "2026-12-22T10:00:00.000Z" });
  // after the merge the administrator links one more child to the kept parent and edits the archived card's sibling
  db.store.get("users/keep").linkedStudentIds.push("s-new");
  db.store.get("students/s-mia").parentName = "Liis Saar-Kask";

  const preview = await unmergeParentCards(db, { FieldValue, sourceId: "vali", actor });
  assert.equal(preview.applied, false);
  assert.equal(preview.cards, 2);
  await unmergeParentCards(db, { FieldValue, sourceId: "vali", actor, apply: true, confirmed: true, nowIso: "2026-12-23T09:00:00.000Z" });

  assert.deepEqual(db.store.get("students/s-oskar-t"), original["students/s-oskar-t"]);
  const mia = db.store.get("students/s-mia");
  assert.equal(mia.guardianUid, "vali");
  assert.deepEqual(mia.linkedParentIds, ["other", "vali"]);
  assert.equal(mia.parentName, "Liis Saar-Kask", "a field changed after the merge keeps its value");
  const keep = db.store.get("users/keep");
  assert.deepEqual(keep.linkedStudentIds.sort(), ["s-new", "s-oskar"]);
  assert.equal(keep.phone, undefined);
  assert.equal(keep.parentContactNotes, "");
  assert.equal(keep.mergedDuplicateParentIds, undefined);
  const vali = db.store.get("users/vali");
  assert.equal(vali.active, undefined, "active was absent before — normalizeParent reads it as active");
  assert.equal(vali.mergedIntoParentId, undefined);
  assert.deepEqual(vali.linkedStudentIds, ["s-oskar-t"]);
  assert.equal(vali.parentUnmergedAt, "2026-12-23T09:00:00.000Z");
  assert.equal(db.store.get("parentMergeOperations/parent-merge-vali-0002").status, "undone");
  await assert.rejects(unmergeParentCards(db, { FieldValue, sourceId: "vali", actor, apply: true, confirmed: true }), /ei ole ühendatud/);
});

test("staff accounts, the same card and merged cards are refused", async () => {
  const db = fakeDb({ "users/a": { role: "parent", displayName: "A" }, "users/t": { role: "teacher", roles: ["teacher"], displayName: "T" } });
  await assert.rejects(mergeParentCards(db, { keepId: "a", sourceId: "a", actor }), /iseendaga/);
  await assert.rejects(mergeParentCards(db, { keepId: "a", sourceId: "t", actor }), /töötaja/);
  await assert.rejects(mergeParentCards(db, { keepId: "a", sourceId: "missing", actor }), /ei leitud/);
});

test("„Pole sama” marks both cards", async () => {
  const db = world();
  await markNotDuplicate(db, { FieldValue, aId: "keep", bId: "other", actor });
  assert.deepEqual(db.store.get("users/keep").notDuplicateParentIds, ["other"]);
  assert.deepEqual(db.store.get("users/other").notDuplicateParentIds, ["keep"]);
});

test("core: a card that does not name the source is untouched; notes keep the source's other e-mail", () => {
  assert.equal(core.cardChange({ linkedParentId: "x" }, { keepId: "k", sourceId: "s" }), null);
  const notes = core.mergedNotes({ email: "a@example.com", parentContactNotes: "" }, { displayName: "B", email: "b@example.com" });
  assert.equal(notes, "Ühendatud kaardilt „B”: e-post b@example.com");
  const { patch, conflicts } = core.undoPatch({ parentName: "Changed" }, { patch: { parentName: "New" }, before: { values: { parentName: "Old" }, absent: [] } });
  assert.deepEqual(patch, {});
  assert.deepEqual(conflicts, ["parentName"]);
});
