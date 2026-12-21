// Working with several board elements at once (tahvel audit 2026-12-20, S1–S5, S7, S8): select all, nudge with the
// arrow keys, resize a group by its frame, align and distribute, and a stacking order that a move never changes.
// Pure functions only: StudentBoard.jsx turns their patches into one „Võta tagasi” step (changeMany / addMany).
// No new fields: every patch uses the fields the element already has (x, y, w, h, points, fontSize, spans, bend).

import { isArrowLike } from './arrows.js';
import { isBookmark, isRuleChip } from './bookmarkModel.js';
import { elementBounds, movable, movePatch, textBox } from './boardModel.js';

// ── select all ───────────────────────────────────────────────────
// Cmd/Ctrl+A: every element this user may move (an anchored bookmark, a locked material, the teacher's part for a
// student are left out, as for the selection frame)
export const selectableIds = (elements = [], canEdit = () => true) => elements.filter((element) => movable(element) && canEdit(element)).map((element) => element.id);

// ── arrow keys ───────────────────────────────────────────────────
const ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
// the board-unit step of an arrow key: 1, with Shift 10 (as Figma, tldraw, Miro); null for any other key
export function nudgeOf(event) {
  const dir = ARROWS[event?.key];
  if (!dir || event.metaKey || event.ctrlKey || event.altKey) return null;
  const step = event.shiftKey ? 10 : 1;
  return { dx: dir[0] * step, dy: dir[1] * step };
}

// ── stacking order ───────────────────────────────────────────────
// The server lists elements by their last change (`updatedAt`), so a moved element came to the top, and until the
// server time arrived it dropped to the bottom (audit S7). The keeper gives every element its place the first time it
// is seen and keeps it: a move, a resize or a style change never changes what lies on top. A new element (or one that
// arrives later) goes on top. One keeper per open page; a reload orders by `updatedAt` again (a lasting order needs a
// `z` field in the rules, see docs/ARCHITECTURE.md).
export function createOrderKeeper() {
  const ranks = new Map();
  let next = 0;
  return (incoming = []) => {
    incoming.forEach((item) => { if (!ranks.has(item.id)) { ranks.set(item.id, next); next += 1; } });
    if (ranks.size > incoming.length + 200) {
      const ids = new Set(incoming.map((item) => item.id));
      ranks.forEach((_rank, id) => { if (!ids.has(id)) ranks.delete(id); });
    }
    return [...incoming].sort((a, b) => ranks.get(a.id) - ranks.get(b.id));
  };
}

// ── group frame and its handles ──────────────────────────────────
export const HANDLES = ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w'];
export const MIN_GROUP = 12;
// where a handle sits on a box {x1, y1, x2, y2}
export function handlePoint(box, key) {
  const x = key.includes('w') ? box.x1 : key.includes('e') ? box.x2 : (box.x1 + box.x2) / 2;
  const y = key.includes('n') ? box.y1 : key.includes('s') ? box.y2 : (box.y1 + box.y2) / 2;
  return { x, y };
}
export const handleCursor = (key) => ({ nw: 'nwse', se: 'nwse', ne: 'nesw', sw: 'nesw', n: 'ns', s: 'ns', e: 'ew', w: 'ew' }[key] || 'move');

// the group's box after its handle was dragged by dx, dy: the opposite side stays; it never turns inside out and never
// gets smaller than MIN_GROUP. `keepRatio` (Shift): a corner scales both sides alike, a side scales the other around its
// middle.
export function resizeBox(box, handle, dx, dy, { keepRatio = false } = {}) {
  const w0 = Math.max(1, box.x2 - box.x1);
  const h0 = Math.max(1, box.y2 - box.y1);
  let { x1, y1, x2, y2 } = box;
  if (handle.includes('w')) x1 = Math.min(box.x1 + dx, box.x2 - MIN_GROUP);
  if (handle.includes('e')) x2 = Math.max(box.x2 + dx, box.x1 + MIN_GROUP);
  if (handle.includes('n')) y1 = Math.min(box.y1 + dy, box.y2 - MIN_GROUP);
  if (handle.includes('s')) y2 = Math.max(box.y2 + dy, box.y1 + MIN_GROUP);
  if (!keepRatio) return { x1, y1, x2, y2 };
  const corner = handle.length === 2;
  const horizontal = handle === 'e' || handle === 'w';
  const k = corner ? Math.max((x2 - x1) / w0, (y2 - y1) / h0) : horizontal ? (x2 - x1) / w0 : (y2 - y1) / h0;
  const w = w0 * k;
  const h = h0 * k;
  if (corner) {
    if (handle.includes('w')) x1 = box.x2 - w; else x2 = box.x1 + w;
    if (handle.includes('n')) y1 = box.y2 - h; else y2 = box.y1 + h;
  } else if (horizontal) {
    const mid = (box.y1 + box.y2) / 2;
    y1 = mid - h / 2; y2 = mid + h / 2;
  } else {
    const mid = (box.x1 + box.x2) / 2;
    x1 = mid - w / 2; x2 = mid + w / 2;
  }
  return { x1, y1, x2, y2 };
}

const round2 = (n) => Math.round(n * 100) / 100;
const clampFont = (n) => Math.max(8, Math.min(96, Math.round(n)));

// The fields that put one element of a group from the box `from` into the box `to` (as tldraw scales a group): its
// place and size follow the box; a picture or PDF keeps its proportions; a text's letters grow or shrink with the
// group (its own size and every run's size) and its lines wrap at the new width; a bookmark or rule chip only moves.
export function scaleElement(element, from, to) {
  const kx = (to.x2 - to.x1) / Math.max(1, from.x2 - from.x1);
  const ky = (to.y2 - to.y1) / Math.max(1, from.y2 - from.y1);
  const mapX = (x) => to.x1 + (x - from.x1) * kx;
  const mapY = (y) => to.y1 + (y - from.y1) * ky;
  if (element.type === 'stroke') return { points: (element.points || []).map((p) => ({ x: round2(mapX(p.x)), y: round2(mapY(p.y)) })) };
  const box = elementBounds(element);
  if (!box) return {};
  // something of a fixed size (a bookmark, a rule chip): its middle follows the group
  if (isBookmark(element) || isRuleChip(element)) {
    const cx = mapX((box.x1 + box.x2) / 2);
    const cy = mapY((box.y1 + box.y2) / 2);
    return movePatch(element, Math.round(cx - (box.x1 + box.x2) / 2), Math.round(cy - (box.y1 + box.y2) / 2));
  }
  if (element.type === 'image' || element.type === 'pdf') {
    const k = Math.min(kx, ky);
    const w = Math.max(12, element.w * k);
    const h = Math.max(12, element.h * k);
    const cx = mapX(element.x + element.w / 2);
    const cy = mapY(element.y + element.h / 2);
    return { x: Math.round(cx - w / 2), y: Math.round(cy - h / 2), w: Math.round(w), h: Math.round(h) };
  }
  if (element.type === 'text') {
    const k = Math.sqrt(kx * ky);
    const size = element.fontSize || 18;
    const fontSize = clampFont(size * k);
    const ratio = fontSize / size;
    const w = Math.max(40, Math.round(element.w * kx));
    const sized = textBox(element.text || '', fontSize, 40, { width: w });
    const patch = { x: Math.round(mapX(element.x)), y: Math.round(mapY(element.y)), w, h: Math.max(sized.h, Math.round((element.h || 0) * ratio)), fontSize };
    if (Array.isArray(element.spans) && element.spans.some((span) => span?.s)) {
      patch.spans = element.spans.map((span) => (span?.s ? { ...span, s: clampFont(span.s * ratio) } : span));
    }
    return patch;
  }
  // shapes, arrows (their w / h may be negative: both ends are mapped), notes
  const x = mapX(element.x);
  const y = mapY(element.y);
  const patch = { x: Math.round(x), y: Math.round(y), w: Math.round(mapX(element.x + element.w) - x), h: Math.round(mapY(element.y + element.h) - y) };
  if (element.type === 'note') { patch.w = Math.max(60, patch.w); patch.h = Math.max(40, patch.h); }
  if (isArrowLike(element) && element.bend) patch.bend = Math.round(element.bend * Math.sqrt(Math.abs(kx * ky)));
  return patch;
}
export const groupResizePatches = (elements = [], from, to) => elements.map((element) => ({ element, patch: scaleElement(element, from, to) }))
  .filter(({ patch }) => Object.keys(patch).length);

// ── align and distribute ─────────────────────────────────────────
export const ALIGN_MODES = ['left', 'center', 'right', 'top', 'middle', 'bottom'];
const shiftPairs = (items) => items.filter(({ dx, dy }) => Math.round(dx) || Math.round(dy))
  .map(({ element, dx, dy }) => ({ element, patch: movePatch(element, Math.round(dx), Math.round(dy)) }));
const boxed = (elements) => elements.map((element) => ({ element, box: elementBounds(element) })).filter(({ box }) => box);

// line the elements up by the edge or the middle of the group (2 or more); only the ones that move get a patch
export function alignPatches(elements = [], mode) {
  const items = boxed(elements);
  if (items.length < 2 || !ALIGN_MODES.includes(mode)) return [];
  const x1 = Math.min(...items.map(({ box }) => box.x1));
  const x2 = Math.max(...items.map(({ box }) => box.x2));
  const y1 = Math.min(...items.map(({ box }) => box.y1));
  const y2 = Math.max(...items.map(({ box }) => box.y2));
  return shiftPairs(items.map(({ element, box }) => {
    const shift = {
      left: [x1 - box.x1, 0], right: [x2 - box.x2, 0], center: [(x1 + x2) / 2 - (box.x1 + box.x2) / 2, 0],
      top: [0, y1 - box.y1], bottom: [0, y2 - box.y2], middle: [0, (y1 + y2) / 2 - (box.y1 + box.y2) / 2],
    }[mode];
    return { element, dx: shift[0], dy: shift[1] };
  }));
}

// equal gaps between the elements along `axis` ('x' across, 'y' down): the first and the last stay where they are.
// When they overlap too much for gaps, their middles are spaced evenly instead. Needs 3 or more.
export function distributePatches(elements = [], axis = 'x') {
  const items = boxed(elements);
  if (items.length < 3) return [];
  const [lo, hi] = axis === 'y' ? ['y1', 'y2'] : ['x1', 'x2'];
  const mid = ({ box }) => (box[lo] + box[hi]) / 2;
  const sorted = [...items].sort((a, b) => mid(a) - mid(b) || a.box[lo] - b.box[lo]);
  const first = sorted[0];
  const last = sorted[sorted.length - 1];
  const sizes = sorted.reduce((sum, { box }) => sum + (box[hi] - box[lo]), 0);
  const free = last.box[hi] - first.box[lo] - sizes;
  const out = [];
  if (free >= 0) {
    const gap = free / (sorted.length - 1);
    let at = first.box[hi] + gap;
    sorted.slice(1, -1).forEach((item) => {
      out.push({ element: item.element, d: at - item.box[lo] });
      at += item.box[hi] - item.box[lo] + gap;
    });
  } else {
    const step = (mid(last) - mid(first)) / (sorted.length - 1);
    sorted.slice(1, -1).forEach((item, index) => out.push({ element: item.element, d: mid(first) + step * (index + 1) - mid(item) }));
  }
  return shiftPairs(out.map(({ element, d }) => (axis === 'y' ? { element, dx: 0, dy: d } : { element, dx: d, dy: 0 })));
}

// ── paste where the pointer is ───────────────────────────────────
// copies (copyData without offset) shifted so the group's top-left corner lands on `point`
export function pasteAt(copies = [], point) {
  const boxes = copies.map(elementBounds).filter(Boolean);
  if (!boxes.length || !point) return copies;
  const dx = Math.round(point.x - Math.min(...boxes.map((box) => box.x1)));
  const dy = Math.round(point.y - Math.min(...boxes.map((box) => box.y1)));
  return copies.map((data) => ({ ...data, ...movePatch(data, dx, dy) }));
}
