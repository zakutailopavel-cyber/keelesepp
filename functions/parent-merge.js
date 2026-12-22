"use strict";

// „Ühenda teise vanemaga” (owner 2026-12-22): the database side of merging two parent cards, of its undo and of
// „Pole sama”. Administrators only (the route in index.js is behind requireAdminUser). Rules in parent-merge-core.js.
//
//   mergeParentCards   preview (apply false) → apply with confirmed: true. One transaction: the children's cards, both
//                      users/{uid} documents, parentMergeOperations/{operationId} (the undo record) and activityLog.
//   unmergeParentCards preview → apply: restores every field from the record; a field changed since keeps its value.
//   markNotDuplicate   „Pole sama”: users/{a}.notDuplicateParentIds += b and back; the pair is not proposed again.
//
// Issued invoices, payments and Firebase Auth accounts are never written here.

const core = require("./parent-merge-core");

const clean = (value, max = 180) => String(value ?? "").trim().slice(0, max);
const fail = (status, message, code) => Object.assign(new Error(message), { status, ...(code ? { code } : {}) });
const OPERATION_ID = /^[A-Za-z0-9_-]{12,120}$/;

// every student card that names the parent in one of the access fields (firestore.rules ownsStudentProfile)
function cardQueries(db, parentId) {
  const students = db.collection("students");
  return [
    ...core.SINGLE_LINKS.map((field) => students.where(field, "==", parentId)),
    students.where("linkedParentIds", "array-contains", parentId),
  ];
}

async function readCards(read, db, parentId) {
  const byId = new Map();
  for (const query of cardQueries(db, parentId)) {
    const snapshot = await read(query);
    snapshot.docs.forEach((doc) => byId.set(doc.id, { id: doc.id, ...doc.data() }));
  }
  return [...byId.values()];
}

// sign-in facts from Firebase Auth (read only): has the card a login, when was it made and last used
async function loginOf(auth, uid) {
  if (!auth) return { hasLogin: false };
  try {
    const user = await auth.getUser(uid);
    return { hasLogin: true, createdAt: user.metadata?.creationTime || "", lastSignInAt: user.metadata?.lastSignInTime || "" };
  } catch (error) {
    return { hasLogin: false };
  }
}

// the issued invoices that name the source parent: counted for the dialog („jääb nii, nagu on”), never written
async function sourceInvoices(db, parentId, { isOwner = false } = {}) {
  const byId = new Map();
  for (const field of ["parentUid", "linkedParentId", "guardianUid"]) {
    const snapshot = await db.collection("invoices").where(field, "==", parentId).get().catch(() => ({ docs: [] }));
    snapshot.docs.forEach((doc) => byId.set(doc.id, doc.data()));
  }
  // an FIE invoice is the owner's own: another administrator does not learn of it (docs/ACCOUNTING.md „FIE arved”)
  return [...byId.values()].filter((invoice) => isOwner || (invoice.issuer || "company") === "company");
}

// „Leitud ka”: a student card with the parent's own name (a parent typed in as a learner by mistake)
async function cardsNamedLike(db, name) {
  const value = clean(name, 160);
  if (!value) return [];
  const snapshot = await db.collection("students").where("name", "==", value).get().catch(() => ({ docs: [] }));
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }))
    .filter((card) => !card.mergedInto && !card.mergedIntoStudentId && !card.deletedAt && !card.purgedAt)
    .map((card) => ({ id: card.id, name: clean(card.name, 160), active: card.active !== false }));
}

function normalizedInput({ keepId, sourceId }) {
  return { keepId: clean(keepId), sourceId: clean(sourceId) };
}

async function mergeParentCards(db, { auth, keepId: rawKeep, sourceId: rawSource, operationId: rawOperation = "", actor = {}, apply = false, confirmed = false, isOwner = false, nowIso = new Date().toISOString() }) {
  const { keepId, sourceId } = normalizedInput({ keepId: rawKeep, sourceId: rawSource });
  if (!keepId || !sourceId) throw fail(400, "Vali kaks lapsevanema kaarti.");
  const keepRef = db.collection("users").doc(keepId);
  const sourceRef = db.collection("users").doc(sourceId);
  const [keepSnap, sourceSnap] = await Promise.all([keepRef.get(), sourceRef.get()]);
  const keep = keepSnap.exists ? keepSnap.data() : null;
  const source = sourceSnap.exists ? sourceSnap.data() : null;

  // a repeated apply of a finished merge answers as before (a lost response, a double click)
  const operationId = clean(rawOperation, 120);
  if (apply && operationId) {
    if (!OPERATION_ID.test(operationId)) throw fail(400, "Valid operationId required");
    const previous = await db.collection("parentMergeOperations").doc(operationId).get();
    if (previous.exists) {
      const op = previous.data() || {};
      if (op.keepId !== keepId || op.sourceId !== sourceId) throw fail(409, "operationId already used for another parent merge");
      if (op.status === "complete") return { ...(op.result || {}), applied: true, idempotent: true };
    }
  }
  core.assertMergeable(keepId, keep, sourceId, source);

  const read = (query) => query.get();
  const [sourceCards, keepCards, keepLogin, sourceLogin, invoices, namedKeep, namedSource] = await Promise.all([
    readCards(read, db, sourceId),
    readCards(read, db, keepId),
    loginOf(auth, keepId),
    loginOf(auth, sourceId),
    sourceInvoices(db, sourceId, { isOwner }),
    cardsNamedLike(db, keep.displayName),
    cardsNamedLike(db, source.displayName),
  ]);
  const draft = core.mergePlan({ keepId, keep, sourceId, source, cards: sourceCards, operationId: operationId || "preview", actor, nowIso });
  const linkedIds = new Set([...sourceCards, ...keepCards].map((card) => card.id));
  const summary = {
    keep: core.cardSummary(keepId, keep, { ...keepLogin, childCount: keepCards.length }),
    source: core.cardSummary(sourceId, source, { ...sourceLogin, childCount: sourceCards.length }),
    move: draft.summary,
    stays: {
      invoices: core.invoiceSummary(invoices),
      keepLogin: keepLogin.hasLogin,
      // the archived card's own sign-in stays as it is (owner: Auth accounts are not deleted or changed); it sees no child
      sourceLogin: sourceLogin.hasLogin,
    },
    alsoFound: {
      childPairs: core.childPairs(keepCards.filter((card) => !card.mergedInto && !card.mergedIntoStudentId), sourceCards.filter((card) => !card.mergedInto && !card.mergedIntoStudentId)),
      // a learner card with a parent's own name, not linked to either parent: shown for a manual look, never changed
      namedLikeParent: [...namedKeep, ...namedSource].filter((card) => !linkedIds.has(card.id)).slice(0, 5),
    },
    warnings: [
      ...(sourceLogin.hasLogin && !keepLogin.hasLogin ? ["source_has_login"] : []),
      ...(sourceLogin.hasLogin && keepLogin.hasLogin ? ["both_have_login"] : []),
    ],
  };
  if (!apply) return { ...summary, applied: false };
  if (confirmed !== true) throw fail(400, "Kinnita ühendamine pärast eelvaadet.");
  if (!operationId) throw fail(400, "Valid operationId required");

  const operationRef = db.collection("parentMergeOperations").doc(operationId);
  const result = await db.runTransaction(async (tx) => {
    const txRead = (query) => tx.get(query);
    const [freshKeepSnap, freshSourceSnap, opSnap] = [await tx.get(keepRef), await tx.get(sourceRef), await tx.get(operationRef)];
    if (opSnap.exists && opSnap.data()?.status === "complete") return { ...(opSnap.data().result || {}), applied: true, idempotent: true };
    const freshKeep = freshKeepSnap.exists ? freshKeepSnap.data() : null;
    const freshSource = freshSourceSnap.exists ? freshSourceSnap.data() : null;
    core.assertMergeable(keepId, freshKeep, sourceId, freshSource);
    const cards = await readCards(txRead, db, sourceId);
    const plan = core.mergePlan({ keepId, keep: freshKeep, sourceId, source: freshSource, cards, operationId, actor, nowIso });
    if (plan.writes.length > 400) throw fail(409, "Ühendamine puudutab liiga palju kaarte. Pöördu arendaja poole.");
    plan.writes.forEach((write) => tx.set(db.doc(write.path), write.patch, { merge: true }));
    const outcome = {
      operationId, keepId, sourceId,
      keepName: freshKeep.displayName || "", sourceName: freshSource.displayName || "",
      movedCards: plan.summary.cards.map(({ id, name }) => ({ id, name })),
      completedAt: nowIso,
    };
    tx.set(operationRef, {
      kind: "parentCardMerge", undoVersion: core.UNDO_VERSION, status: "complete",
      keepId, sourceId, primaryParentId: keepId, duplicateParentIds: [sourceId],
      keepName: outcome.keepName, sourceName: outcome.sourceName,
      writes: plan.writes, result: outcome, actor, createdAt: nowIso, completedAt: nowIso, updatedAt: nowIso,
    });
    tx.set(db.collection("activityLog").doc(`parent-merge-${operationId}`), {
      type: "parent.cards_merged", action: "parent.cards_merged",
      label: `${outcome.sourceName || "Lapsevanema kaart"} ühendati kaardiga ${outcome.keepName || keepId}`,
      byUid: actor.uid || "", byName: actor.name || "", byRole: "admin", actor,
      createdAt: nowIso, date: nowIso.slice(0, 10),
      meta: { parentUid: keepId, parentName: outcome.keepName, duplicateParentId: sourceId, studentIds: outcome.movedCards.map((card) => card.id), operationId },
    });
    return { ...outcome, applied: true, idempotent: false };
  });
  return { ...summary, ...result };
}

async function unmergeParentCards(db, { FieldValue, sourceId: rawSource, actor = {}, apply = false, confirmed = false, nowIso = new Date().toISOString() }) {
  const sourceId = clean(rawSource);
  if (!sourceId) throw fail(400, "Lapsevanema kaart puudub.");
  const sourceRef = db.collection("users").doc(sourceId);
  const sourceSnap = await sourceRef.get();
  const source = sourceSnap.exists ? sourceSnap.data() : null;
  if (!source) throw fail(404, "Lapsevanema kaarti ei leitud.");
  const operationId = clean(source.parentMergeOperationId, 120);
  if (!source.mergedIntoParentId) throw fail(409, "See kaart ei ole ühendatud.", "not_merged");
  if (!operationId) throw fail(409, "Vana ühendamine — selle kirjet pole, tagasi võtta ei saa.", "legacy_merge");
  const operationRef = db.collection("parentMergeOperations").doc(operationId);
  const deleteValue = FieldValue?.delete ? FieldValue.delete() : null;

  const plan = async (get) => {
    const opSnap = await get(operationRef);
    const op = opSnap.exists ? opSnap.data() : null;
    if (!op || op.kind !== "parentCardMerge" || op.sourceId !== sourceId) throw fail(409, "Ühendamise kirjet ei leitud.", "no_record");
    if (op.status !== "complete") throw fail(409, op.status === "undone" ? "See ühendamine on juba tagasi võetud." : "Ühendamine ei ole lõpetatud.", "not_complete");
    const steps = [];
    for (const write of op.writes || []) {
      const snap = await get(db.doc(write.path));
      const current = snap.exists ? snap.data() : {};
      const { patch, conflicts } = core.undoPatch(current, write, deleteValue);
      steps.push({ path: write.path, patch, conflicts });
    }
    return { op, steps };
  };

  const { op, steps } = await plan((ref) => ref.get());
  const preview = {
    sourceId, keepId: op.keepId, sourceName: op.sourceName || "", keepName: op.keepName || "",
    cards: steps.filter((step) => step.path.startsWith("students/")).length,
    conflicts: steps.filter((step) => step.conflicts.length).map((step) => ({ path: step.path, fields: step.conflicts })),
    mergedAt: op.completedAt || "",
  };
  if (!apply) return { ...preview, applied: false };
  if (confirmed !== true) throw fail(400, "Kinnita tagasivõtmine.");
  await db.runTransaction(async (tx) => {
    const fresh = await plan((ref) => tx.get(ref));
    // one write per document (the archived card also gets who reversed it and when)
    const sourcePath = `users/${sourceId}`;
    const steps = fresh.steps.some((step) => step.path === sourcePath) ? fresh.steps : [...fresh.steps, { path: sourcePath, patch: {} }];
    steps.forEach((step) => {
      const patch = step.path === sourcePath ? { ...step.patch, parentUnmergedAt: nowIso, parentUnmergedBy: actor } : step.patch;
      if (Object.keys(patch).length) tx.set(db.doc(step.path), patch, { merge: true });
    });
    tx.set(operationRef, { status: "undone", undoneAt: nowIso, undoneBy: actor, undoConflicts: preview.conflicts, updatedAt: nowIso }, { merge: true });
    tx.set(db.collection("activityLog").doc(`parent-unmerge-${op.result?.operationId || sourceId}-${Date.parse(nowIso) || Date.now()}`), {
      type: "parent.cards_unmerged", action: "parent.cards_unmerged",
      label: `${preview.sourceName || "Lapsevanema kaart"}: ühendamine kaardiga ${preview.keepName || preview.keepId} võeti tagasi`,
      byUid: actor.uid || "", byName: actor.name || "", byRole: "admin", actor,
      createdAt: nowIso, date: nowIso.slice(0, 10),
      meta: { parentUid: preview.keepId, duplicateParentId: sourceId, conflicts: preview.conflicts.length },
    });
  });
  return { ...preview, applied: true };
}

async function markNotDuplicate(db, { FieldValue, aId: rawA, bId: rawB, actor = {}, nowIso = new Date().toISOString() }) {
  const aId = clean(rawA);
  const bId = clean(rawB);
  if (!aId || !bId || aId === bId) throw fail(400, "Vali kaks lapsevanema kaarti.");
  const [aSnap, bSnap] = await Promise.all([db.collection("users").doc(aId).get(), db.collection("users").doc(bId).get()]);
  if (!aSnap.exists || !bSnap.exists) throw fail(404, "Lapsevanema kaarti ei leitud.");
  const batch = db.batch();
  batch.set(db.collection("users").doc(aId), { notDuplicateParentIds: FieldValue.arrayUnion(bId) }, { merge: true });
  batch.set(db.collection("users").doc(bId), { notDuplicateParentIds: FieldValue.arrayUnion(aId) }, { merge: true });
  batch.set(db.collection("activityLog").doc(), {
    type: "parent.not_duplicate", action: "parent.not_duplicate",
    label: `${aSnap.data().displayName || aId} ja ${bSnap.data().displayName || bId}: pole sama inimene`,
    byUid: actor.uid || "", byName: actor.name || "", byRole: "admin", actor,
    createdAt: nowIso, date: nowIso.slice(0, 10), meta: { parentIds: [aId, bId] },
  });
  await batch.commit();
  return { aId, bId, dismissed: true };
}

module.exports = { mergeParentCards, unmergeParentCards, markNotDuplicate, readCards };
