import { arrowBounds, isArrowLike } from './arrows.js';

// Pure geometry for the student board (same world coordinates as the CRM v1 board: pixels at 100 %, origin top-left).

export const MIN_SCALE = 0.2;
export const MAX_SCALE = 3;
export const COLORS = ['#1C2B3A', '#C9882A', '#2F5D50', '#B42318', '#175CD3', '#7A5AF8'];
// Live Classroom palette (12 colours, as in the room style panel).
export const ROOM_COLORS = ['#1C2B3A', '#98A2B3', '#E879F9', '#9333EA', '#2563EB', '#38BDF8', '#F59E0B', '#EA580C', '#0F766E', '#22C55E', '#F87171', '#DC2626'];
// Size presets: pen width and text size.
export const SIZES = { S: { pen: 2, font: 14 }, M: { pen: 4, font: 18 }, L: { pen: 8, font: 26 }, XL: { pen: 14, font: 36 } };
// text fonts on the board (the key is stored on the element; the Firestore rules allow exactly these keys)
export const FONTS = {
  sans: { label: 'Tavaline', css: 'Inter, system-ui, -apple-system, "Segoe UI", sans-serif' },
  serif: { label: 'Raamat', css: 'Georgia, "Times New Roman", serif' },
  hand: { label: 'Käsikiri', css: '"Comic Sans MS", "Chalkboard SE", "Marker Felt", cursive' },
  mono: { label: 'Kirjutusmasin', css: '"Courier New", ui-monospace, monospace' },
};
export const fontCss = (key) => (FONTS[key] || FONTS.sans).css;

// a text box grows with what was written: long lines wrap at a readable width (owner 2026-10-10: a pasted paragraph
// became one 1600-px line with its second line cut off). The height counts the wrapped lines. `width` keeps a width the
// user chose (dragging the box sideways); otherwise the box is as wide as its longest line, at most TEXT_MAX_WIDTH.
export const TEXT_MAX_WIDTH = 640;
const GLYPH = 0.56; // average letter width per font size
const TEXT_PAD = 12; // .sb-text padding left + right
export function textBox(text = '', fontSize = 18, minWidth = 260, { width } = {}) {
  const lines = String(text).split('\n');
  const longest = Math.max(1, ...lines.map((line) => line.length));
  const w = Math.round(width ? Math.max(minWidth, width) : Math.min(TEXT_MAX_WIDTH, Math.max(minWidth, longest * fontSize * GLYPH + TEXT_PAD + 4)));
  const perLine = Math.max(1, Math.floor((w - TEXT_PAD) / (fontSize * GLYPH)));
  const rows = lines.reduce((n, line) => n + Math.max(1, Math.ceil(line.length / perLine)), 0);
  return { w, h: Math.round(rows * fontSize * 1.35 + 10) };
}

// the size of a text element after editing: as wide as its lines need, never narrower than it already is (a width the
// user dragged), and boxes from before wrapping (up to 1600 wide) come back to a readable TEXT_MAX_WIDTH
// A new text starts as narrow as its first letters and grows while typing (owner 2026-12-06: one word „Pood” sat in a
// 260-wide, two-line box). 260 was the old default width of every new text, not a width anyone dragged, so it fits too.
export const TEXT_OLD_DEFAULT_W = 260;
export const TEXT_MIN_WIDTH = 40;
export const textBoxOf = (element, text = element?.text || '', fontSize = element?.fontSize || 18) => {
  const set = element?.w && Math.round(element.w) !== TEXT_OLD_DEFAULT_W ? element.w : 0;
  return textBox(text, fontSize, Math.max(TEXT_MIN_WIDTH, Math.min(TEXT_MAX_WIDTH, set)));
};

// The other side's text while it is being typed (live board, owner 2026-12-21): the letters arrive before the saved
// size does, so a new text (TEXT_MIN_WIDTH wide) wrapped after every 3 letters on the other screen and ran downwards.
// It gets the size the typist's own editor has (textBoxOf): one line growing to the right, wrapping at TEXT_MAX_WIDTH
// or at a width the user dragged. A note keeps its width, a callout sizes its label from the text itself.
export function withTypedText(element, typed) {
  if (!element || !typed) return element;
  const shown = { ...element, text: typed.text, ...(typed.spans ? { spans: typed.spans } : {}) };
  if (element.type !== 'text') return shown;
  return { ...shown, ...textBoxOf(element, typed.text) };
}

// a sticky note grows taller with its text instead of cutting it (tahvel audit 2026-12-20, T5): .sb-note is 15 px
// letters, line height 1.35 and 10 px padding; the width stays the note's own
export const NOTE_FONT = 15;
export function noteBox(element = {}, text = element.text || '') {
  const w = Math.max(40, Number(element.w) || 180);
  const perLine = Math.max(1, Math.floor((w - 20) / (NOTE_FONT * GLYPH)));
  const rows = String(text).split('\n').reduce((n, line) => n + Math.max(1, Math.ceil(line.length / perLine)), 0);
  return { w, h: Math.max(Number(element.h) || 140, Math.round(rows * NOTE_FONT * 1.35 + 20)) };
}

// the topmost text or note under a board point (for editing with a double click or the text tool)
export function textAt(elements = [], point) {
  for (let index = elements.length - 1; index >= 0; index -= 1) {
    const element = elements[index];
    // an anchored bookmark is a marker in the sheet's text (bookmarkAnchor.js), opened by its own click
    if (element.anchor) continue;
    if ((element.type === 'text' || element.type === 'note')
      && point.x >= element.x && point.x <= element.x + element.w && point.y >= element.y && point.y <= element.y + element.h) return element;
  }
  return null;
}
export const NOTE_COLORS = ['#FEF3C7', '#DCFCE7', '#DBEAFE', '#FCE7F3'];
export const SHAPE_TOOLS = ['rect', 'ellipse', 'arrow'];

export function screenToWorld(point, view) {
  return { x: (point.x - view.x) / view.scale, y: (point.y - view.y) / view.scale };
}

export function clampScale(scale) {
  return Math.max(MIN_SCALE, Math.min(MAX_SCALE, scale));
}

// Zoom around a screen point so that the point under the cursor stays where it is.
export function zoomAt(view, factor, point) {
  const scale = clampScale(view.scale * factor);
  const world = screenToWorld(point, view);
  return { scale, x: point.x - world.x * scale, y: point.y - world.y * scale };
}

export function pathFor(points = []) {
  if (!points.length) return '';
  const [first, ...rest] = points;
  return `M ${first.x} ${first.y}${rest.map((point) => ` L ${point.x} ${point.y}`).join('')}`;
}

// Rectangles and ellipses are stored with a positive size; arrows keep their direction (w/h may be negative).
export function shapeFromDrag(shape, start, end) {
  if (shape === 'arrow' || shape === 'line') return { x: start.x, y: start.y, w: end.x - start.x, h: end.y - start.y };
  return { x: Math.min(start.x, end.x), y: Math.min(start.y, end.y), w: Math.abs(end.x - start.x), h: Math.abs(end.y - start.y) };
}

export function arrowHead(element, size = 14) {
  const x2 = element.x + element.w;
  const y2 = element.y + element.h;
  const angle = Math.atan2(element.h, element.w);
  const left = { x: x2 - size * Math.cos(angle - Math.PI / 7), y: y2 - size * Math.sin(angle - Math.PI / 7) };
  const right = { x: x2 - size * Math.cos(angle + Math.PI / 7), y: y2 - size * Math.sin(angle + Math.PI / 7) };
  return `${left.x},${left.y} ${x2},${y2} ${right.x},${right.y}`;
}

export function elementBounds(element) {
  if (isArrowLike(element)) return arrowBounds(element);
  if (element.type === 'stroke') {
    const xs = (element.points || []).map((point) => point.x);
    const ys = (element.points || []).map((point) => point.y);
    if (!xs.length) return null;
    return { x1: Math.min(...xs), y1: Math.min(...ys), x2: Math.max(...xs), y2: Math.max(...ys) };
  }
  if (![element.x, element.y, element.w, element.h].every(Number.isFinite)) return null;
  return { x1: Math.min(element.x, element.x + element.w), y1: Math.min(element.y, element.y + element.h), x2: Math.max(element.x, element.x + element.w), y2: Math.max(element.y, element.y + element.h) };
}

// "Sobita": show every element, never zooming in beyond 100 %.
export function fitView(elements, width, height, padding = 40) {
  const boxes = elements.map(elementBounds).filter(Boolean);
  if (!boxes.length || !width || !height) return { x: 0, y: 0, scale: 1 };
  const x1 = Math.min(...boxes.map((box) => box.x1));
  const y1 = Math.min(...boxes.map((box) => box.y1));
  const x2 = Math.max(...boxes.map((box) => box.x2));
  const y2 = Math.max(...boxes.map((box) => box.y2));
  const scale = clampScale(Math.min(1, (width - padding * 2) / Math.max(1, x2 - x1), (height - padding * 2) / Math.max(1, y2 - y1)));
  return { scale, x: padding - x1 * scale, y: padding - y1 * scale };
}

// The board is a sheet with edges (owner, 2026-10-04), not an endless canvas: 1600 × 1000 board units, grown only
// where older content already lies outside it, so nothing drawn before is ever hidden.
export const PAGE = Object.freeze({ w: 1600, h: 1000 });
// a worksheet page is as wide as the worksheet and as tall as it is
export const WORKSHEET_WIDTH = 1000;
// the title a worksheet has on the board: the phase is added, since the three sheets of a lesson often share a title
// and shared one page (owner 2026-10-19: three „Tööleht: Kontroll 1 — igapäevaelu” tabs, two of them empty)
const PHASE_LABELS = { discover: 'Avasta', practice: 'Harjuta', transfer: 'Kasuta', opik: 'Õpik' };
export function sheetBoardTitle(item = {}) {
  const title = String(item.title || item.worksheetDoc?.meta?.title || 'Tööleht').trim();
  const label = PHASE_LABELS[item.phase];
  return label && !title.toLocaleLowerCase('et').includes(label.toLocaleLowerCase('et')) ? `${title} · ${label}` : title;
}
export const worksheetPageTitle = (title) => `Tööleht: ${String(title || 'Tööleht').trim()}`.slice(0, 200);
// stable page id of a worksheet title (FNV-1a), e.g. ws-3f2a9c1b: studentBoard.js addWorksheetPage keys the page by it
export function worksheetPageId(title) {
  let hash = 0x811c9dc5;
  for (const char of String(title || '')) { hash ^= char.codePointAt(0); hash = Math.imul(hash, 0x01000193) >>> 0; }
  return `ws-${hash.toString(16).padStart(8, '0')}`;
}
// the page titles a worksheet assignment may have on the board: the title with its phase, then the older one without
// it (a sheet placed before the phase was part of the title keeps its old page)
export function assignmentPageTitles(item = {}) {
  const titles = [worksheetPageTitle(sheetBoardTitle(item)), worksheetPageTitle(item.title || item.worksheetDoc?.meta?.title || 'Tööleht')];
  return [...new Set(titles)];
}
// a board sheet ({ id, title, legacyTitle } as the live room passes them): the same two titles
const boardSheetPageTitles = (sheet = {}) => [...new Set([sheet.title, sheet.legacyTitle].filter(Boolean).map(worksheetPageTitle))];
/**
 * The worksheet behind a board page „Tööleht: …” (2026-11-04, Demjan: homework „Ava tahvlileht” opened an empty board).
 * The page keeps only drawings; its sheet is found by the page id (the hash of the title) or the title. `sheets` are
 * worksheet assignments, or board sheets with `boardSheet: true`. The title with the phase wins over the older title;
 * among equals the newest sheet opened in a lesson (the order the lists already have: newest first).
 */
export function sheetForPage(page, sheets = [], { boardSheet = false } = {}) {
  if (!page?.id && !page?.title) return null;
  const titlesOf = boardSheet ? boardSheetPageTitles : assignmentPageTitles;
  const matches = (title) => (page.id && page.id === worksheetPageId(title)) || (page.title && page.title === title);
  for (const rank of [0, 1]) {
    const found = (sheets || []).find((sheet) => { const title = titlesOf(sheet)[rank]; return title && matches(title); });
    if (found) return found;
  }
  return null;
}
export function pageBounds(elements = [], margin = 40, base = PAGE) {
  const boxes = elements.map(elementBounds).filter(Boolean);
  const x1 = Math.min(0, ...boxes.map((box) => box.x1 - margin));
  const y1 = Math.min(0, ...boxes.map((box) => box.y1 - margin));
  const x2 = Math.max(base.w, ...boxes.map((box) => box.x2 + margin));
  const y2 = Math.max(base.h, ...boxes.map((box) => box.y2 + margin));
  return { x1, y1, x2, y2 };
}
// the part of the board a screen shows (world coordinates): what the teacher sends when leading the view
export function viewRect(view, width, height) {
  if (!width || !height || !view?.scale) return null;
  const a = screenToWorld({ x: 0, y: 0 }, view);
  const b = screenToWorld({ x: width, y: height }, view);
  return { x1: a.x, y1: a.y, x2: b.x, y2: b.y };
}
// show that part on another screen: all of it, centred (a narrower screen sees the same middle, a wider one more).
// `byWidth` (a worksheet, read from the top): the part's width fills the screen and its top stays at the top.
export function fitRect(rect, width, height, { byWidth = false } = {}) {
  if (!rect || !width || !height) return null;
  const w = Math.max(1, rect.x2 - rect.x1);
  const h = Math.max(1, rect.y2 - rect.y1);
  if (byWidth) {
    const scale = clampScale(width / w);
    return { scale, x: -rect.x1 * scale, y: -rect.y1 * scale };
  }
  const scale = clampScale(Math.min(width / w, height / h));
  return { scale, x: width / 2 - ((rect.x1 + rect.x2) / 2) * scale, y: height / 2 - ((rect.y1 + rect.y2) / 2) * scale };
}

// „Näita suurelt” (the teacher's block menu, owner 2026-12-12): one task of the sheet fills the stage. `box` is the task's
// rectangle on screen relative to the stage (as drawn with `view`); the task is centred and as large as fits, with a
// margin, never smaller than now when it already fits and never larger than `maxScale`.
// `right` / `bottom`: px of the stage covered (the video windows at the right, the tool dock below): the task fits the rest.
export function zoomToBox(view, box, width, height, { margin = 0.9, maxScale = 2.2, right = 0, bottom = 0 } = {}) {
  if (!view || !box || !width || !height || !(box.width > 0) || !(box.height > 0)) return view;
  const free = { w: Math.max(240, width - right), h: Math.max(200, height - bottom) };
  const s = view.scale || 1;
  const w = box.width / s;
  const h = box.height / s;
  const cx = (box.left + box.width / 2 - view.x) / s;
  const cy = (box.top + box.height / 2 - view.y) / s;
  const scale = clampScale(Math.min(maxScale, (free.w * margin) / w, (free.h * margin) / h));
  return { ...view, scale, x: free.w / 2 - cx * scale, y: free.h / 2 - cy * scale };
}

// the whole sheet on screen
export function fitPage(bounds, width, height, padding = 16) {
  if (!width || !height) return { x: 0, y: 0, scale: 1 };
  const w = bounds.x2 - bounds.x1;
  const h = bounds.y2 - bounds.y1;
  const scale = clampScale(Math.min((width - padding * 2) / w, (height - padding * 2) / h));
  return { scale, x: (width - w * scale) / 2 - bounds.x1 * scale, y: (height - h * scale) / 2 - bounds.y1 * scale };
}
// the sheet's width fills the screen, top of the sheet at the top (a worksheet is read from the top)
export function fitWidth(bounds, width, padding = 16) {
  if (!width) return { x: 0, y: 0, scale: 1 };
  const scale = clampScale((width - padding * 2) / (bounds.x2 - bounds.x1));
  return { scale, x: padding - bounds.x1 * scale, y: padding - bounds.y1 * scale };
}
// A worksheet on open and with „Sobita” (owner 2026-11-04: the sheet sat at the left): its width fills the free part of
// the screen (left of the video tiles, `insetRight`), never larger than `maxScale`, and it stands in the middle of the
// board — as far right as the video tiles allow. The top of the sheet at the top.
export function fitSheet(bounds, width, { insetRight = 0, padding = 16, maxScale = 1.4 } = {}) {
  if (!width) return { x: 0, y: 0, scale: 1 };
  // a narrow screen (phone) whose video tiles would leave less than 320 px: the tiles float over, the sheet takes the
  // whole width (owner 2026-12-14: a floor of 320 px made the sheet wider than an iPhone's free part — cut on the side)
  const free = width - insetRight >= 320 ? width - insetRight : width;
  const w = Math.max(1, bounds.x2 - bounds.x1);
  const scale = clampScale(Math.min(maxScale, (free - padding * 2) / w));
  const shown = w * scale;
  const x = Math.max(padding, Math.min((width - shown) / 2, free - padding - shown));
  return { scale, x: x - bounds.x1 * scale, y: padding - bounds.y1 * scale };
}
// The screen changed size after the user's own scroll (iPad: toolbar and video tiles settle late, owner 2026-12-14 —
// the sheet stayed shifted left with its first letters cut): the zoom stays the user's, but a sheet that fits in the free
// width is moved back sideways so that all of its width is seen. A sheet zoomed wider than the screen is left alone.
export function keepSheetInside(view, sheetWidth, width, { insetRight = 0, padding = 16 } = {}) {
  if (!view || !width) return view;
  const free = width - insetRight >= 320 ? width - insetRight : width;
  const shown = sheetWidth * view.scale;
  if (shown > free - padding * 2 + 0.5) return view;
  const left = view.x;
  const x = Math.max(padding, Math.min(left, free - padding - shown));
  return x === left ? view : { ...view, x };
}
// panning never pushes the sheet off the screen: at least `keep` pixels of it stay visible on every side
export function clampView(view, bounds, width, height, keep = 80) {
  if (!width || !height) return view;
  const left = view.x + bounds.x1 * view.scale;
  const right = view.x + bounds.x2 * view.scale;
  const top = view.y + bounds.y1 * view.scale;
  const bottom = view.y + bounds.y2 * view.scale;
  let { x, y } = view;
  if (right < keep) x += keep - right;
  if (left > width - keep) x -= left - (width - keep);
  if (bottom < keep) y += keep - bottom;
  if (top > height - keep) y -= top - (height - keep);
  return x === view.x && y === view.y ? view : { ...view, x, y };
}
// A worksheet page scrolls like a page: the bar beside it shows where the sheet is and can be dragged (owner
// 2026-10-18: a student with a mouse looked for a scrollbar and did not find the questions below). `scrolled` is how far
// the sheet's top is above the screen, 0 … max; null when the whole sheet fits.
export function scrollbarFor(view, bounds, height, minThumb = 36) {
  const content = (bounds.y2 - bounds.y1) * view.scale;
  if (!height || content <= height + 1) return null;
  const max = content - height;
  const scrolled = Math.min(max, Math.max(0, -(view.y + bounds.y1 * view.scale)));
  const thumb = Math.max(minThumb, Math.round((height * height) / content));
  return { max, scrolled, thumb, top: Math.round((scrolled / max) * (height - thumb)), track: height - thumb };
}
export function scrollView(view, bounds, height, scrolled) {
  const bar = scrollbarFor(view, bounds, height);
  if (!bar) return view;
  const next = Math.min(bar.max, Math.max(0, scrolled));
  return { ...view, y: -next - bounds.y1 * view.scale };
}
// new content stays on the sheet
export function clampPoint(point, bounds) {
  return { x: Math.min(bounds.x2, Math.max(bounds.x1, point.x)), y: Math.min(bounds.y2, Math.max(bounds.y1, point.y)) };
}

// teacher content: images/PDFs (only staff add them) and everything a teacher drew or wrote (byStaff); only staff
// may move, change or delete it (also enforced by the Firestore rules)
export function teacherMaterial(element) {
  return (['image', 'pdf'].includes(element?.type) && element?.byStudent !== true) || element?.byStaff === true;
}

// anything not locked can be selected, moved and resized (lines too, since 2026-10-09)
export function movable(element) {
  // an anchored bookmark follows its word in the sheet, it is not dragged
  return Boolean(element) && element.locked !== true && !element.anchor;
}

// Natural size of an image, so it keeps its proportions on the board (A4 portrait when it cannot be read).
export function imageSize(url) {
  return new Promise((resolve) => {
    const ImageCtor = globalThis.Image;
    if (!ImageCtor) { resolve({ width: 1000, height: 1400 }); return; }
    const image = new ImageCtor();
    image.onload = () => resolve({ width: image.naturalWidth || 1000, height: image.naturalHeight || 1400 });
    image.onerror = () => resolve({ width: 1000, height: 1400 });
    image.src = url;
  });
}

// Wheel / trackpad: a plain wheel or two-finger scroll moves the board (like a page); a pinch or Ctrl/⌘ + wheel zooms.
export function wheelView(view, { deltaX = 0, deltaY = 0, ctrlKey = false, metaKey = false, deltaMode = 0 }, point) {
  const unit = deltaMode === 1 ? 16 : 1; // lines → pixels (Firefox)
  if (ctrlKey || metaKey) return zoomAt(view, Math.min(1.25, Math.max(0.8, Math.exp(-deltaY * unit * 0.01))), point);
  return { ...view, x: view.x - deltaX * unit, y: view.y - deltaY * unit };
}

// The stage never scrolls itself (StudentBoard): when the browser scrolled it (a focused answer field, the iPad
// keyboard) the scroll is undone and the view moves instead. Owner 2026-11-04: the browser centred the field it focused,
// so the student's task flew left and right. Now, with the focused field known (its screen rect after the scroll was
// undone), the view moves only as far as the field needs to be in sight (`area`: the stage's part of the screen the
// keyboard leaves free), in each axis on its own: a field already in sight never moves the sheet, sideways least of all.
// Without a field, a sideways scroll is ignored and an up / down one is followed as before.
// Returns the shift of the view { x, y } in screen pixels.
const into = (lo, hi, min, max) => {
  if (lo >= min && hi <= max) return 0;
  if (hi - lo > max - min || lo < min) return min - lo; // too big to fit: its start in sight
  return max - hi;
};
export function focusShift({ dy = 0, field = null, area = null, margin = 16 }) {
  if (!field || !area) return { x: 0, y: -dy };
  const box = { left: area.left + margin, right: area.right - margin, top: area.top + margin, bottom: area.bottom - margin };
  if (box.right <= box.left || box.bottom <= box.top) return { x: 0, y: -dy };
  return { x: into(field.left, field.right, box.left, box.right), y: into(field.top, field.bottom, box.top, box.bottom) };
}

// Two fingers: the board follows the fingers' centre and scales with their distance (from the view at the start).
export function pinchView(start, [a0, b0], [a1, b1]) {
  const centre = (a, b) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const c0 = centre(a0, b0);
  const c1 = centre(a1, b1);
  const factor = Math.hypot(b1.x - a1.x, b1.y - a1.y) / Math.max(1, Math.hypot(b0.x - a0.x, b0.y - a0.y));
  const zoomed = zoomAt(start, factor, c0);
  return { ...zoomed, x: zoomed.x + c1.x - c0.x, y: zoomed.y + c1.y - c0.y };
}

// ── selection, moving, resizing ──────────────────────────────────
// the box around several elements (null when there is nothing)
export function unionBounds(elements = []) {
  const boxes = elements.map(elementBounds).filter(Boolean);
  if (!boxes.length) return null;
  return { x1: Math.min(...boxes.map((b) => b.x1)), y1: Math.min(...boxes.map((b) => b.y1)), x2: Math.max(...boxes.map((b) => b.x2)), y2: Math.max(...boxes.map((b) => b.y2)) };
}
// does an element lie (partly) inside a dragged frame
export function touchesBox(element, box) {
  const b = elementBounds(element);
  return Boolean(b) && b.x1 <= box.x2 && b.x2 >= box.x1 && b.y1 <= box.y2 && b.y2 >= box.y1;
}
export const frameFrom = (a, b) => ({ x1: Math.min(a.x, b.x), y1: Math.min(a.y, b.y), x2: Math.max(a.x, b.x), y2: Math.max(a.y, b.y) });
const round2 = (n) => Math.round(n * 100) / 100;
// the fields that move an element by dx, dy (a line moves all its points)
export function movePatch(element, dx, dy) {
  if (element.type === 'stroke') return { points: (element.points || []).map((p) => ({ x: round2(p.x + dx), y: round2(p.y + dy) })) };
  return { x: Math.round(element.x + dx), y: Math.round(element.y + dy) };
}
// Dragging the corner handle by dx, dy: pictures and PDFs keep their proportions, text grows its letters with the box,
// a line is scaled around its top-left corner. Never smaller than 12 board units.
export function resizePatch(element, dx, dy) {
  const box = elementBounds(element);
  if (!box) return {};
  const w0 = Math.max(1, box.x2 - box.x1);
  const h0 = Math.max(1, box.y2 - box.y1);
  let w = Math.max(12, w0 + dx);
  let h = Math.max(12, h0 + dy);
  if (element.type === 'image' || element.type === 'pdf') { const k = Math.max(w / w0, h / h0); w = w0 * k; h = h0 * k; }
  if (element.type === 'stroke') {
    const kx = w / w0;
    const ky = h / h0;
    return { points: (element.points || []).map((p) => ({ x: round2(box.x1 + (p.x - box.x1) * kx), y: round2(box.y1 + (p.y - box.y1) * ky) })) };
  }
  if (isArrowLike(element)) {
    const k = Math.sqrt((w / w0) * (h / h0));
    return { w: Math.round(element.w * (w / w0)), h: Math.round(element.h * (h / h0)), ...(element.bend ? { bend: Math.round(element.bend * k) } : {}) };
  }
  if (element.type === 'text') {
    // sideways: the lines re-wrap at the new width and the letters stay; down or diagonally: the letters grow with the box
    if (Math.abs(dx) > Math.abs(dy)) return textBox(element.text || '', element.fontSize || 18, 60, { width: w });
    const fontSize = Math.max(8, Math.min(96, Math.round((element.fontSize || 18) * (h / h0))));
    return { ...textBox(element.text || '', fontSize, 60, { width: w0 * (fontSize / (element.fontSize || 18)) }), fontSize };
  }
  return { w: Math.round(w), h: Math.round(h) };
}
// a copy of an element for „Kopeeri” / paste, shifted so it is visible next to the original
export function copyData(element, offset = 24) {
  const { id, updatedAt, updatedByUid, updatedByName, lastClientId, revision, locked, ...data } = element; // eslint-disable-line no-unused-vars
  return { ...data, ...movePatch(element, offset, offset), ...(['image', 'pdf'].includes(element.type) ? { locked: false } : {}) };
}

// ── the sheet grows while you draw ───────────────────────────────
// drawing may go this far past the current edge; the sheet then grows to hold it
export const GROW = 600;
export const growBounds = (bounds, by = GROW) => ({ x1: bounds.x1 - by, y1: bounds.y1 - by, x2: bounds.x2 + by, y2: bounds.y2 + by });

// ── paper and marker ─────────────────────────────────────────────
export const BACKGROUNDS = [
  ['dots', 'Täpid'],
  ['grid', 'Ruudud'],
  ['lines', 'Jooned'],
  ['plain', 'Tühi'],
];
export const backgroundOf = (backgrounds = {}, pageKey = 'board') => (BACKGROUNDS.some(([key]) => key === backgrounds[pageKey]) ? backgrounds[pageKey] : 'dots');
// a highlighter is a see-through line (8-digit hex colour), drawn wide
export const MARKER_COLORS = ['#FDE047', '#86EFAC', '#F9A8D4', '#93C5FD'];
export const markerColor = (hex) => `${String(hex).slice(0, 7)}66`;
export const isMarker = (element) => element?.type === 'stroke' && /^#[0-9a-f]{8}$/i.test(String(element.color || ''));
export const markerWidth = (penWidth = 4) => Math.min(40, Math.max(12, penWidth * 4));

// One pointer tool (owner 2026-11-05: „нам нет смысла в двух одинаковых мышках”): „Vali ja täida” answers the worksheet
// and selects / moves the board's own parts. The old „Täida töölehte” id `fill` is the same tool now.
export const POINTER_TOOL = 'select';
const TOOL_ALIASES = { fill: POINTER_TOOL };
export const boardTool = (key) => TOOL_ALIASES[key] || key || POINTER_TOOL;
