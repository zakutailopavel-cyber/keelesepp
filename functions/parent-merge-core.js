"use strict";

// „Ühenda teise vanemaga” (owner 2026-12-22, mockup printimiseks/vanemate-duplikaadid): one person = one parent card.
// Pure rules: which documents change when the card `source` is merged into the card `keep`, what each of them was before
// (the undo record parentMergeOperations/{id}), and how „Võta ühendamine tagasi” reverses it. The database work is in
// functions/parent-merge.js; nothing here reads or writes Firestore.
//
// What moves (everything that gives a parent access to a child — firestore.rules ownsStudentProfile / ownsInvoice,
// students.js listOwned, linkpay ownsInvoice, staff-uids):
//   students/{id}: linkedParentId, parentUid, guardianUid, linkedParentIds — the source's uid becomes the kept uid;
//                  parentName / parentEmail where the card still shows the source's name / e-mail (new invoices)
//   users/{keep}:  linkedStudentIds (+ the moved cards), childName (registered child names), phone and notes when empty
//   users/{source}: archived with the shape of parentsService.mergeDuplicates (active false, mergedIntoParentId,
//                  parentReviewStatus 'merged') and linkedStudentIds emptied — the archived account sees no child
// What stays: issued invoices and payments (never touched), Firebase Auth accounts (not deleted or changed), history.

const UNDO_VERSION = 1;
const clean = (value, max = 500) => String(value ?? "").trim().slice(0, max);
const lower = (value) => clean(value).toLocaleLowerCase("et");
const ids = (...lists) => [...new Set(lists.flat(2).map((value) => clean(value, 180)).filter(Boolean))];
const list = (value) => (Array.isArray(value) ? value : []);
const digits = (value) => String(value ?? "").replace(/\D/g, "");

// the student-card fields that link a parent account (the same list as firestore.rules ownsStudentProfile)
const SINGLE_LINKS = ["linkedParentId", "parentUid", "guardianUid"];
const CARD_FIELDS = [...SINGLE_LINKS, "linkedParentIds", "parentName", "parentEmail"];
const KEEP_FIELDS = ["linkedStudentIds", "childName", "phone", "parentContactNotes", "mergedDuplicateParentIds", "parentMergedAt", "parentMergedBy"];
const SOURCE_FIELDS = ["active", "mergedIntoParentId", "mergedIntoParentName", "parentReviewStatus", "parentMergedAt", "parentMergedBy", "parentMergeOperationId", "linkedStudentIds"];
// array fields are reverted as a set difference, so links added after the merge survive the undo
const ARRAY_FIELDS = new Set(["linkedParentIds", "linkedStudentIds", "mergedDuplicateParentIds"]);
const STAFF_ROLES = ["admin", "teacher", "finance", "accountant"];

const fail = (status, message, code) => Object.assign(new Error(message), { status, ...(code ? { code } : {}) });

function rolesOf(user = {}) {
  return new Set([user.role, ...list(user.roles)].map((value) => clean(value)).filter(Boolean));
}

function parentCardIds(card = {}) {
  return ids(SINGLE_LINKS.map((field) => card[field]), list(card.linkedParentIds));
}

function splitChildNames(value) {
  const unique = new Map();
  String(value || "").split(/[,\n;|]+/).map((name) => clean(name, 120)).filter(Boolean).forEach((name) => {
    const key = lower(name);
    if (!unique.has(key)) unique.set(key, name);
  });
  return [...unique.values()];
}

function displayName(user = {}) {
  return clean(user.displayName || user.name, 160);
}

// who may be merged: active parent / payer cards, never staff, never a card already merged away
function assertMergeable(keepId, keep, sourceId, source) {
  if (!keepId || !sourceId) throw fail(400, "Vali kaks lapsevanema kaarti.");
  if (keepId === sourceId) throw fail(400, "Kaarti ei saa iseendaga ühendada.");
  if (!keep || !source) throw fail(404, "Lapsevanema kaarti ei leitud.");
  for (const [id, card] of [[keepId, keep], [sourceId, source]]) {
    const roles = rolesOf(card);
    if (STAFF_ROLES.some((role) => roles.has(role))) throw fail(409, `„${displayName(card) || id}” on töötaja konto — seda siin ei ühendata.`, "staff_account");
    if (card.deletedAt || card.purgedAt) throw fail(409, `„${displayName(card) || id}” on prügikastis.`, "trashed");
  }
  if (keep.mergedIntoParentId) throw fail(409, `„${displayName(keep) || keepId}” on ise juba teise kaardiga ühendatud.`, "keep_merged");
  if (source.mergedIntoParentId) throw fail(409, `„${displayName(source) || sourceId}” on juba ühendatud kaardiga ${clean(source.mergedIntoParentName) || source.mergedIntoParentId}.`, "already_merged");
}

// the new values of one student card; null when the card does not name the source at all
function cardChange(card = {}, { keepId, sourceId, keep = {}, source = {} }) {
  if (!parentCardIds(card).includes(sourceId)) return null;
  const patch = {};
  for (const field of SINGLE_LINKS) if (clean(card[field]) === sourceId) patch[field] = keepId;
  const nextIds = ids(list(card.linkedParentIds).map((id) => (clean(id) === sourceId ? keepId : id)));
  // the kept parent is in the list whenever the card was linked to the source (the rules read the list)
  if (!nextIds.includes(keepId)) nextIds.push(keepId);
  patch.linkedParentIds = nextIds;
  // „Lapse kaardil lapsevanemaks saab …”: where the card still shows the source's name / e-mail
  const sourceMain = clean(card.linkedParentId) === sourceId || clean(card.parentUid) === sourceId;
  const keepName = displayName(keep);
  const keepEmail = lower(keep.email);
  const sameName = !clean(card.parentName) || lower(card.parentName) === lower(displayName(source));
  const sameEmail = !clean(card.parentEmail) || lower(card.parentEmail) === lower(source.email);
  if (sourceMain && keepName && sameName && clean(card.parentName) !== keepName) patch.parentName = keepName;
  if (sourceMain && keepEmail && sameEmail && lower(card.parentEmail) !== keepEmail) patch.parentEmail = keepEmail;
  return patch;
}

function mergedNotes(keep = {}, source = {}) {
  const keepNotes = clean(keep.parentContactNotes, 4000);
  const sourceNotes = clean(source.parentContactNotes, 4000);
  // the source's contacts that do not move as fields are kept in the notes, so nothing is lost
  const extras = [];
  if (clean(source.email) && lower(source.email) !== lower(keep.email)) extras.push(`e-post ${lower(source.email)}`);
  const sourcePhone = clean(source.phone || source.parentPhone, 40);
  const keepPhone = clean(keep.phone || keep.parentPhone, 40);
  if (sourcePhone && keepPhone && digits(sourcePhone).slice(-8) !== digits(keepPhone).slice(-8)) extras.push(`telefon ${sourcePhone}`);
  if (!sourceNotes && !extras.length) return keepNotes;
  if (!keepNotes && !extras.length) return sourceNotes;
  const label = displayName(source) || "teine kaart";
  const line = [`Ühendatud kaardilt „${label}”:`, extras.join(", "), sourceNotes].filter(Boolean).join(" ");
  return [keepNotes, line].filter(Boolean).join("\n").slice(0, 4000);
}

// every document write of the merge, with the before values for the undo record
function mergePlan({ keepId, keep, sourceId, source, cards = [], operationId, actor = {}, nowIso }) {
  assertMergeable(keepId, keep, sourceId, source);
  const ctx = { keepId, sourceId, keep, source };
  const cardWrites = [];
  for (const card of cards) {
    const patch = cardChange(card, ctx);
    if (!patch) continue;
    cardWrites.push({ path: `students/${card.id}`, id: card.id, name: clean(card.name, 160), active: card.active !== false, patch, before: pick(card, Object.keys(patch)) });
  }
  const movedCardIds = cardWrites.map((write) => write.id);
  const childNames = splitChildNames([keep.childName, source.childName].filter(Boolean).join(", "));
  const keepPhone = clean(keep.phone || keep.parentPhone, 40);
  const sourcePhone = clean(source.phone || source.parentPhone, 40);
  const notes = mergedNotes(keep, source);
  const keepPatch = {
    linkedStudentIds: ids(list(keep.linkedStudentIds), list(source.linkedStudentIds), movedCardIds),
    ...(childNames.join(", ") !== clean(keep.childName) && childNames.length ? { childName: childNames.join(", ") } : {}),
    ...(!keepPhone && sourcePhone ? { phone: sourcePhone } : {}),
    ...(notes !== clean(keep.parentContactNotes, 4000) ? { parentContactNotes: notes } : {}),
    mergedDuplicateParentIds: ids(list(keep.mergedDuplicateParentIds), sourceId),
    parentMergedAt: nowIso,
    parentMergedBy: actor,
  };
  // the same shape as parentsService.mergeDuplicates (crm-v2/src/services/firebase/parents.js)
  const sourcePatch = {
    active: false,
    mergedIntoParentId: keepId,
    mergedIntoParentName: displayName(keep),
    parentReviewStatus: "merged",
    parentMergedAt: nowIso,
    parentMergedBy: actor,
    parentMergeOperationId: operationId,
    linkedStudentIds: [],
  };
  const writes = [
    ...cardWrites.map(({ path, patch, before }) => ({ path, patch, before })),
    { path: `users/${keepId}`, patch: keepPatch, before: pick(keep, Object.keys(keepPatch)) },
    { path: `users/${sourceId}`, patch: sourcePatch, before: pick(source, Object.keys(sourcePatch)) },
  ];
  return {
    writes,
    summary: {
      cards: cardWrites.map(({ id, name, active, patch }) => ({ id, name, active, becomesMain: Boolean(patch.linkedParentId || patch.parentUid), fields: Object.keys(patch) })),
      childNames: childNames.filter((name) => !splitChildNames(keep.childName).some((own) => lower(own) === lower(name))),
      phone: keepPatch.phone || "",
      notes: Boolean(keepPatch.parentContactNotes),
    },
  };
}

// the fields' values before the write; absent fields are listed (Firestore stores no undefined)
function pick(doc = {}, fields = []) {
  const values = {};
  const absent = [];
  for (const field of fields) {
    if (doc[field] === undefined) absent.push(field);
    else values[field] = doc[field];
  }
  return { values, absent };
}

const same = (a, b) => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);

// „Võta ühendamine tagasi”: the patch that restores one document. A field changed after the merge keeps its current
// value (reported as a conflict); list fields are reverted as a set difference (links added later stay).
function undoPatch(current = {}, write = {}, deleteValue = null) {
  const patch = {};
  const conflicts = [];
  const before = write.before || { values: {}, absent: [] };
  for (const [field, after] of Object.entries(write.patch || {})) {
    const wasAbsent = list(before.absent).includes(field);
    const old = wasAbsent ? undefined : before.values?.[field];
    if (ARRAY_FIELDS.has(field)) {
      const added = list(after).filter((item) => !list(old).includes(item));
      const removed = list(old).filter((item) => !list(after).includes(item));
      const next = ids(list(current[field]).filter((item) => !added.includes(item)), removed);
      if (!same(next, current[field])) patch[field] = wasAbsent && !next.length ? deleteValue : next;
      continue;
    }
    if (!same(current[field], after)) { conflicts.push(field); continue; }
    patch[field] = wasAbsent ? deleteValue : old;
  }
  return { patch, conflicts };
}

// the pairs of children worth a look after the merge („Leitud ka”): the same first name, one card per parent
function childPairs(keepCards = [], sourceCards = []) {
  const first = (name) => lower(name).split(/\s+/)[0] || "";
  const pairs = [];
  for (const a of sourceCards) {
    for (const b of keepCards) {
      if (a.id === b.id) continue;
      const fa = first(a.name);
      const fb = first(b.name);
      if (fa && fb && fa.replace(/\.$/, "") === fb.replace(/\.$/, "")) pairs.push({ a: { id: a.id, name: clean(a.name, 160), active: a.active !== false }, b: { id: b.id, name: clean(b.name, 160), active: b.active !== false } });
    }
  }
  return pairs.slice(0, 10);
}

const INVOICE_STATUS = { paid: "Makstud", credited: "Krediteeritud", cancelled: "Tühistatud", void: "Tühistatud", sent: "Tasumata", unpaid: "Tasumata", overdue: "Tähtaeg möödas", draft: "Mustand", partial: "Osaliselt makstud" };
function invoiceSummary(invoices = []) {
  const counts = new Map();
  for (const invoice of invoices) {
    const status = clean(invoice.status, 40) || (invoice.creditedAt || invoice.creditNoteId ? "credited" : "");
    const label = INVOICE_STATUS[status] || status || "arve";
    counts.set(label, (counts.get(label) || 0) + 1);
  }
  return { count: invoices.length, statuses: [...counts.entries()].map(([label, count]) => ({ label, count })) };
}

function cardSummary(id, user = {}, extra = {}) {
  return {
    id,
    displayName: displayName(user),
    email: lower(user.email),
    phone: clean(user.phone || user.parentPhone, 40),
    childName: clean(user.childName, 300),
    active: user.active !== false,
    ...extra,
  };
}

module.exports = {
  UNDO_VERSION, CARD_FIELDS, KEEP_FIELDS, SOURCE_FIELDS, SINGLE_LINKS,
  assertMergeable, cardChange, mergePlan, mergedNotes, undoPatch, childPairs, invoiceSummary, cardSummary, parentCardIds, splitChildNames, pick,
};
