"use strict";

// Keeps users/{uid}.staffUids in sync (staff-uids-core.js). Called by the Firestore triggers in index.js:
// a student card write that changes its linked accounts or teachers, and a users write that changes linkedStudentIds.
const core = require("./staff-uids-core");

// the cards of one account, read by queries (the same link fields as the core)
async function cardsOfAccount(db, uid, account = {}) {
  const students = db.collection("students");
  const reads = [
    students.doc(uid).get().then((snap) => (snap.exists ? [snap] : [])),
    ...core.SINGLE_LINKS.map((field) => students.where(field, "==", uid).get().then((snap) => snap.docs)),
    ...core.LIST_LINKS.map((field) => students.where(field, "array-contains", uid).get().then((snap) => snap.docs)),
  ];
  const own = [...new Set((Array.isArray(account.linkedStudentIds) ? account.linkedStudentIds : []).filter((id) => typeof id === "string" && id.trim()))];
  if (own.length) reads.push(db.getAll(...own.map((id) => students.doc(id))).then((snaps) => snaps.filter((snap) => snap.exists)));
  const byId = new Map();
  (await Promise.all(reads)).flat().forEach((snap) => byId.set(snap.id, snap.data()));
  return [...byId.values()];
}

// recompute one account; writes only when the list changed and only on an existing users doc
async function recomputeStaffUids(db, uid) {
  if (!uid) return { changed: false };
  const ref = db.collection("users").doc(uid);
  const snap = await ref.get();
  if (!snap.exists) return { changed: false };
  const account = snap.data() || {};
  const staffUids = core.staffUidsFromCards(await cardsOfAccount(db, uid, account));
  if ("staffUids" in account && core.sameList(account.staffUids, staffUids)) return { changed: false, staffUids };
  if (!("staffUids" in account) && !staffUids.length) return { changed: false, staffUids };
  await ref.update({ staffUids });
  return { changed: true, staffUids };
}

async function onStudentWrite(db, cardId, before, after) {
  if (core.cardLinkKey(cardId, before) === core.cardLinkKey(cardId, after)) return [];
  const uids = [...new Set([...(before ? core.accountsOfCard(cardId, before) : []), ...(after ? core.accountsOfCard(cardId, after) : [])])];
  return Promise.all(uids.map((uid) => recomputeStaffUids(db, uid)));
}

async function onUserWrite(db, uid, before, after) {
  if (!after) return null;
  if (before && core.sameList(before.linkedStudentIds, after.linkedStudentIds)) return null;
  return recomputeStaffUids(db, uid);
}

module.exports = { cardsOfAccount, recomputeStaffUids, onStudentWrite, onUserWrite };
