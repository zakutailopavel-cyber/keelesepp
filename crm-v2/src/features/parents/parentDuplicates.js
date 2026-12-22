// „Võimalikud topeltkaardid” on the parents page (owner 2026-12-22, mockup printimiseks/vanemate-duplikaadid): pairs of
// parent cards that are probably one person. Pure: nothing here reads or writes Firestore; the merge itself runs on the
// server (functions/parent-merge.js). Reasons:
//   - the same e-mail, the same name (after transliteration) or the same phone (last 8 digits);
//   - the same child (a card linked to both) or a child with the same first name and surname / initial — only when one
//     of the two cards is weak (no real name, or neither e-mail nor phone): a mother and a father share children too.
// A pair marked „Pole sama” (users.notDuplicateParentIds) is not proposed again. The card on the left is the one the
// merge would archive by default (fewer children, no e-mail, a placeholder name); the dialog lets the admin swap them.

import { nameKey } from '../students/duplicateCandidates.js';

const clean = (value) => String(value ?? '').trim();
const lower = (value) => clean(value).toLocaleLowerCase('et');
const phoneKey = (value) => { const digits = String(value ?? '').replace(/\D/g, ''); return digits.length >= 7 ? digits.slice(-8) : ''; };
// names typed into a form field that are not a person's name („Vali” is the select's own placeholder)
const PLACEHOLDERS = new Set(['', 'vali', 'nimetu', 'nimeta', 'lapsevanem', 'vanem', 'parent', '-', '—', '?']);

export const isPlaceholderName = (parent = {}) => PLACEHOLDERS.has(lower(parent.displayName));
export const parentLabel = (parent = {}) => (isPlaceholderName(parent) ? `„${clean(parent.displayName) || 'Nimeta'}” (nimeta kaart)` : clean(parent.displayName) || parent.email || 'Nimeta kaart');
const weak = (parent = {}) => isPlaceholderName(parent) || (!clean(parent.email) && !phoneKey(parent.phone));

function childKey(name) {
  const [first = '', ...rest] = nameKey(name).split(' ');
  return { first, last: rest.join(' ') };
}
// „Oskar T.” = „Oskar Tamm”: the same first name and the same surname or its initial
function sameChildName(a, b) {
  const x = childKey(a);
  const y = childKey(b);
  if (!x.first || x.first !== y.first) return false;
  if (!x.last || !y.last) return true;
  return x.last === y.last || (x.last.length === 1 && y.last.startsWith(x.last)) || (y.last.length === 1 && x.last.startsWith(y.last));
}

const NOUNS = { email: 'e-post', name: 'nimi', phone: 'telefon', child: 'laps', childName: 'lapse nimi' };
export function reasonLabel(reasons = []) {
  const nouns = reasons.map((code) => NOUNS[code]).filter(Boolean);
  if (!nouns.length) return '';
  const text = nouns.length === 1 ? nouns[0] : `${nouns.slice(0, -1).join(', ')} ja ${nouns[nouns.length - 1]}`;
  return `Sama ${text}`;
}

// how much the card is worth keeping: children, e-mail, a real name, a phone, a checked registration
export function parentKeepScore(row = {}) {
  if (!row.parent) return 0;
  const parent = row.parent;
  return (row.children?.length || 0) * 10 + (row.archivedChildren?.length || 0) * 4
    + (clean(parent.email) ? 6 : 0) + (isPlaceholderName(parent) ? 0 : 5) + (phoneKey(parent.phone) ? 1 : 0)
    + (parent.parentReviewStatus === 'checked' ? 1 : 0);
}

const dismissed = (a = {}, b = {}) => (a.notDuplicateParentIds || []).includes(b.id) || (b.notDuplicateParentIds || []).includes(a.id);

function childrenOf(row) {
  return [...(row.children || []), ...(row.archivedChildren || [])];
}

function reasonsFor(left, right) {
  const a = left.parent;
  const b = right.parent;
  const reasons = [];
  if (clean(a.email) && lower(a.email) === lower(b.email)) reasons.push('email');
  if (!isPlaceholderName(a) && !isPlaceholderName(b) && nameKey(a.displayName) && nameKey(a.displayName) === nameKey(b.displayName)) reasons.push('name');
  if (phoneKey(a.phone) && phoneKey(a.phone) === phoneKey(b.phone)) reasons.push('phone');
  if (weak(a) || weak(b)) {
    const ids = new Set(childrenOf(left).flatMap((child) => child.recordIds || [child.id]));
    if (childrenOf(right).some((child) => (child.recordIds || [child.id]).some((id) => ids.has(id)))) reasons.push('child');
    else if (childrenOf(left).some((x) => childrenOf(right).some((y) => sameChildName(x.name, y.name)))) reasons.push('childName');
  }
  return reasons;
}

// rows = buildParentRows(...) (active payer cards with their linked children)
export function parentDuplicatePairs(rows = []) {
  const live = rows.filter((row) => row.parent?.id && row.parent.active !== false && !row.parent.mergedIntoParentId);
  // blocks: only cards that share an e-mail, a name, a phone, a child card or a child's first name are compared
  const blocks = new Map();
  const add = (key, index) => { if (!key) return; if (!blocks.has(key)) blocks.set(key, new Set()); blocks.get(key).add(index); };
  live.forEach((row, index) => {
    add(lower(row.parent.email) && `e:${lower(row.parent.email)}`, index);
    add(!isPlaceholderName(row.parent) && nameKey(row.parent.displayName) && `n:${nameKey(row.parent.displayName)}`, index);
    add(phoneKey(row.parent.phone) && `p:${phoneKey(row.parent.phone)}`, index);
    childrenOf(row).forEach((child) => {
      (child.recordIds || [child.id]).forEach((id) => add(`c:${id}`, index));
      add(childKey(child.name).first && `f:${childKey(child.name).first}`, index);
    });
  });
  const seen = new Set();
  const pairs = [];
  blocks.forEach((members) => {
    const list = [...members];
    for (let i = 0; i < list.length; i += 1) {
      for (let j = i + 1; j < list.length; j += 1) {
        const [x, y] = [live[list[i]], live[list[j]]];
        const key = [x.parent.id, y.parent.id].sort().join('|');
        if (seen.has(key)) continue;
        seen.add(key);
        if (dismissed(x.parent, y.parent)) continue;
        const reasons = reasonsFor(x, y);
        if (!reasons.length) continue;
        const [source, keep] = parentKeepScore(x) > parentKeepScore(y) || (parentKeepScore(x) === parentKeepScore(y) && x.parent.id < y.parent.id) ? [y, x] : [x, y];
        pairs.push({ key, source, keep, reasons, label: reasonLabel(reasons) });
      }
    }
  });
  // the strongest hints first: e-mail, then a child, then the rest
  const weight = (pair) => (pair.reasons.includes('email') ? 4 : 0) + (pair.reasons.includes('child') ? 3 : 0) + pair.reasons.length;
  return pairs.sort((a, b) => weight(b) - weight(a) || lower(a.keep.parent.displayName).localeCompare(lower(b.keep.parent.displayName), 'et'));
}

// parentId → the pairs it is in (the badge „Võimalik topeltkaart” on the card)
export function duplicatesByParent(pairs = []) {
  const map = new Map();
  pairs.forEach((pair) => [pair.source.parent.id, pair.keep.parent.id].forEach((id) => {
    if (!map.has(id)) map.set(id, []);
    map.get(id).push(pair);
  }));
  return map;
}

// one line under a card in the queue: „e-posti pole · konto olemas · 1 laps”
export function parentFacts(row) {
  const parent = row.parent;
  const kids = row.children?.length || 0;
  const archived = row.archivedChildren?.length || 0;
  // a list without the children read (the student card's search) says nothing about them
  const children = !Array.isArray(row.children) ? (clean(parent.childName) ? `lapsed: ${clean(parent.childName)}` : '')
    : kids ? `${kids} ${kids === 1 ? 'laps' : 'last'}` : archived ? `${archived} arhiveeritud ${archived === 1 ? 'laps' : 'last'}` : '0 last';
  return [clean(parent.email) || 'e-posti pole', clean(parent.phone), children].filter(Boolean).join(' · ');
}

// the parent search of the merge dialog (name, e-mail, phone or a child's name)
export function matchesParentSearch(row, query = '') {
  const needle = lower(query);
  if (!needle) return true;
  const parent = row.parent || row;
  const text = [parent.displayName, parent.email, parent.phone, parent.childName, ...childrenOf(row).map((child) => child.name)];
  if (text.some((value) => lower(value).includes(needle))) return true;
  const digits = String(query).replace(/\D/g, '');
  return digits.length >= 4 && String(parent.phone || '').replace(/\D/g, '').includes(digits);
}
