"use strict";

// users/{uid}.staffUids (2026-12-18, ARCHITECTURE.md „Firestore ownership” → users): the teachers of every student card
// linked to this account. firestore.rules lets a teacher read a student / parent account only when his uid is in it.
// Written only by the server (syncStaffUids* triggers, scripts/backfill-staff-uids.cjs); clients cannot write it
// (safeSelfUserFields / safeSelfUserCreate list the fields a user may write).

// the card fields that link an account to a card (the same as firestore.rules ownsStudentProfile)
const SINGLE_LINKS = ["linkedUserId", "studentUid", "linkedParentId", "parentUid", "guardianUid"];
const LIST_LINKS = ["linkedUserIds", "linkedParentIds"];

const clean = (value) => (typeof value === "string" ? value.trim() : "");
const list = (value) => (Array.isArray(value) ? value.map(clean).filter(Boolean) : []);

// the account uids a card links to (its own id too: a legacy card whose id is the account uid)
function accountsOfCard(cardId, card = {}) {
  return [...new Set([clean(cardId), ...SINGLE_LINKS.map((field) => clean(card[field])), ...LIST_LINKS.flatMap((field) => list(card[field]))].filter(Boolean))];
}

// the teachers of a card (firestore.rules staffCanAccessStudent / teacherCanRead)
function staffOfCard(card = {}) {
  return [...new Set([clean(card.teacherUid), ...list(card.teacherUids)].filter(Boolean))];
}

function staffUidsFromCards(cards = []) {
  return [...new Set(cards.flatMap((card) => staffOfCard(card)))].sort();
}

function sameList(left, right) {
  const a = [...new Set(list(left))].sort();
  const b = [...new Set(list(right))].sort();
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

// what a card write must change: its linked accounts or its teachers
function cardLinkKey(cardId, card) {
  return card ? JSON.stringify([accountsOfCard(cardId, card).sort(), staffOfCard(card).sort()]) : "deleted";
}

// in memory (the backfill): Map accountUid → [card], from every card
function indexCardsByAccount(cards = []) {
  const byAccount = new Map();
  cards.forEach(({ id, data }) => accountsOfCard(id, data).forEach((uid) => {
    if (!byAccount.has(uid)) byAccount.set(uid, []);
    byAccount.get(uid).push(data);
  }));
  return byAccount;
}

// the account's cards: those that link it, plus the ids in its own linkedStudentIds
function staffUidsForAccount(uid, account = {}, byAccount = new Map(), cardsById = new Map()) {
  const cards = [...(byAccount.get(uid) || [])];
  list(account.linkedStudentIds).forEach((id) => { if (cardsById.has(id)) cards.push(cardsById.get(id)); });
  return staffUidsFromCards(cards);
}

module.exports = { SINGLE_LINKS, LIST_LINKS, accountsOfCard, staffOfCard, staffUidsFromCards, sameList, cardLinkKey, indexCardsByAccount, staffUidsForAccount };
