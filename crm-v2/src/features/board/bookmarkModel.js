// „Järjehoidja / Kleebis” (owner 2026-11-04): a small sticky sheet on the board, written by hand (pen) or typed. It is a
// board `note` element marked `bookmark: true` with its handwriting in `ink`, and the same content is kept for the
// student as a note in „Minu vead” (`studentNotes/{id}`, the element's `noteId`). The teacher's bookmarks go to the
// student whose board it is.
// An anchored bookmark (2026-11-09, bookmarkAnchor.js) also keeps `anchor`: the word / sentence of the page text it
// belongs to. On the board it is a small marker at the end of the highlighted quote, not a sheet.
// A rule bookmark (2026-12-06, „Reegel”): `rule: { id, title }` of the grammar catalogue (grammar-rules/catalogue.js) or
// a teacher's own `{ id: 'oma', title, text, image? }`, and optionally `gov: { verb, question, case }` — „Mis mõjutab?”
// (külastama + mida? → osastav). On the board it is a blue underline with a small blue marker that opens the rule card.
import { cleanAnchor } from './bookmarkAnchor.js';
import { MAX_GOV_FIELD, MAX_RULE_TEXT, MAX_RULE_TITLE, OWN_RULE_ID, ruleById } from '../grammar-rules/rules.js';

// the sheet's own drawing area: handwriting is stored in these units and scaled to the sheet on the board
export const INK_BOX = Object.freeze({ w: 320, h: 200 });
export const MAX_INK = 60; // strokes
export const MAX_INK_PATH = 6000; // characters of one stroke's path
export const BOOKMARK_COLORS = ['#FEF3C7', '#DCFCE7', '#DBEAFE', '#FCE7F3'];
export const INK_COLORS = ['#1C2B3A', '#DC2626', '#2563EB', '#0F766E'];
export const BOOKMARK_SIZE = Object.freeze({ w: 220, h: 170 });
// an anchored bookmark's marker (board units; drawn the same size at every zoom)
export const MARKER_SIZE = Object.freeze({ w: 22, h: 22 });
// a rule bookmark not pinned to a quote and with nothing else on it (owner 2026-12-08: a big empty yellow note over the
// student's writing lines) is a small blue chip „Reegel: …” that opens the rule card
export const RULE_CHIP_SIZE = Object.freeze({ w: 240, h: 64 });
export const isRuleChip = (element) => Boolean(element?.bookmark && element.rule?.id && !element.anchor && !String(element.text || '').trim() && !(element.ink || []).length);
const HEX = /^#[0-9a-f]{6}$/i;
const r1 = (n) => Math.round(n * 10) / 10;

export const isBookmark = (element) => element?.type === 'note' && element?.bookmark === true;

// a pen stroke's points (sheet units) → a compact SVG path
export function inkPath(points = []) {
  const list = points.filter((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y));
  if (!list.length) return '';
  const [first, ...rest] = list;
  // a dot (a tap) is a tiny line so it is visible
  if (!rest.length) return `M${r1(first.x)} ${r1(first.y)}l0.1 0`;
  return `M${r1(first.x)} ${r1(first.y)}${rest.map((p) => `L${r1(p.x)} ${r1(p.y)}`).join('')}`;
}

// keep only valid strokes: { d, c, w }
export function cleanInk(ink = []) {
  return (Array.isArray(ink) ? ink : [])
    .filter((stroke) => typeof stroke?.d === 'string' && /^M[-\d.]/.test(stroke.d) && stroke.d.length <= MAX_INK_PATH)
    .slice(0, MAX_INK)
    .map((stroke) => ({ d: stroke.d, c: HEX.test(String(stroke.c || '')) ? stroke.c : INK_COLORS[0], w: Math.min(12, Math.max(1, Number(stroke.w) || 3)) }));
}

export const cleanNoteText = (text) => String(text || '').replace(/\r\n/g, '\n').slice(0, 2000);

const line = (value, size) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, size);
// the stored rule of a bookmark: a catalogue rule by id (its title kept for when the rule is gone), or a teacher's own
// rule; anything else → null
export function cleanRule(rule) {
  if (!rule || typeof rule !== 'object') return null;
  const id = String(rule.id || '');
  if (id === OWN_RULE_ID) {
    const title = line(rule.title, MAX_RULE_TITLE);
    const text = String(rule.text || '').replace(/\r\n/g, '\n').trim().slice(0, MAX_RULE_TEXT);
    if (!title && !text) return null;
    const image = typeof rule.image === 'string' && /^https:\/\/\S+$/.test(rule.image) && rule.image.length <= 2000 ? rule.image : '';
    return { id, title: title || 'Reegel', text, ...(image ? { image } : {}) };
  }
  const known = ruleById(id);
  if (known) return { id, title: known.title };
  // a rule removed from the catalogue since: keep what was stored
  return /^[a-z0-9-]{1,80}$/.test(id) && rule.title ? { id, title: line(rule.title, MAX_RULE_TITLE) } : null;
}

// „Mis mõjutab?”: verb → question → case; null without a verb or a question
export function cleanGov(gov) {
  if (!gov || typeof gov !== 'object') return null;
  const verb = line(gov.verb, MAX_GOV_FIELD);
  const question = line(gov.question, MAX_GOV_FIELD);
  const kase = line(gov.case, MAX_GOV_FIELD);
  if (!verb || !question) return null;
  return { verb, question, case: kase };
}

export const isRuleBookmark = (element) => isBookmark(element) && Boolean(element.rule?.id);
export const bookmarkEmpty = ({ text = '', ink = [], rule = null } = {}) => !String(text).trim() && !cleanInk(ink).length && !cleanRule(rule);
// the rule fields of an element / note: both or none (`gov` {} = no „Mis mõjutab?”, so an edit can clear it)
const ruleFields = (rule, gov) => {
  const kept = cleanRule(rule);
  return kept ? { rule: kept, gov: cleanGov(gov) || {} } : {};
};

// the board element of a bookmark (new or changed)
export function bookmarkElement({ x = 0, y = 0, text = '', ink = [], color = BOOKMARK_COLORS[0], noteId = '', anchor = null, rule = null, gov = null } = {}) {
  const pinned = cleanAnchor(anchor);
  const ruleOnly = Boolean(cleanRule(rule)) && !cleanNoteText(text) && !cleanInk(ink).length;
  const size = pinned ? MARKER_SIZE : ruleOnly ? RULE_CHIP_SIZE : BOOKMARK_SIZE;
  return {
    type: 'note', bookmark: true,
    x: Math.round(x), y: Math.round(y), w: size.w, h: size.h,
    text: cleanNoteText(text), ink: cleanInk(ink), color: HEX.test(String(color)) ? color : BOOKMARK_COLORS[0],
    ...(noteId ? { noteId: String(noteId).slice(0, 200) } : {}),
    ...(pinned ? { anchor: pinned } : {}),
    ...ruleFields(rule, gov),
  };
}

// the highlight of an anchored quote: a stronger shade of the paper colour (the paper itself is too pale on white)
const TINTS = { '#FEF3C7': '#FDE68A', '#DCFCE7': '#BBF7D0', '#DBEAFE': '#BFDBFE', '#FCE7F3': '#FBCFE8' };
export const anchorTint = (color) => TINTS[String(color || '').toUpperCase()] || TINTS[BOOKMARK_COLORS[0]];

export const isAnchoredBookmark =(element) => isBookmark(element) && Boolean(element.anchor?.quote);

// the student's note record („Minu vead” → „Märkmed tunnist”)
export function noteRecord({ studentId, text = '', ink = [], color = BOOKMARK_COLORS[0], pageId = '', pageTitle = '', user = {}, staff = false, anchor = null, rule = null, gov = null, now = new Date().toISOString() }) {
  const pinned = cleanAnchor(anchor);
  return {
    studentId: String(studentId || ''),
    kind: 'board',
    text: cleanNoteText(text),
    ink: cleanInk(ink),
    color: HEX.test(String(color)) ? color : BOOKMARK_COLORS[0],
    pageId: String(pageId || '').slice(0, 200),
    pageTitle: String(pageTitle || '').slice(0, 200),
    byStaff: Boolean(staff),
    createdByUid: String(user.uid || ''),
    createdByName: String(user.displayName || user.email || '').slice(0, 160),
    createdAt: now,
    updatedAt: now,
    ...(pinned ? { anchor: pinned } : {}),
    ...ruleFields(rule, gov),
  };
}

// the fields of a note that change when its bookmark is edited
export const notePatch = ({ text = '', ink = [], color, rule = null, gov = null, now = new Date().toISOString() }) => ({
  text: cleanNoteText(text), ink: cleanInk(ink), ...(HEX.test(String(color || '')) ? { color } : {}), ...ruleFields(rule, gov), updatedAt: now,
});

// a stored note for the list (missing fields filled)
export function normalizeNote(id, data = {}) {
  return {
    id,
    studentId: data.studentId || '',
    text: typeof data.text === 'string' ? data.text : '',
    ink: cleanInk(data.ink),
    color: HEX.test(String(data.color || '')) ? data.color : BOOKMARK_COLORS[0],
    pageTitle: data.pageTitle || '',
    anchor: cleanAnchor(data.anchor),
    rule: cleanRule(data.rule),
    gov: cleanGov(data.gov),
    byStaff: data.byStaff === true,
    createdByUid: data.createdByUid || '',
    createdByName: data.createdByName || '',
    createdAt: data.createdAt || '',
  };
}
