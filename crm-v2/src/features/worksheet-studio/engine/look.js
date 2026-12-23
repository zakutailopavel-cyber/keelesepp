import { TONES } from './schema.js';
// Block styling and joined blocks (owner, 2026-10-04: more flexible constructor). Colours stay inside the brand
// palette (TONES); only frame, heading colour and a small icon are new.

export const FRAMES = [['', 'Pole'], ['line', 'Joon'], ['bold', 'Paks'], ['dashed', 'Kriipsud']];
export const LOOK_ICONS = [['', 'Pole'], ['speak', 'Räägi'], ['listen', 'Kuula'], ['read', 'Loe'], ['write', 'Kirjuta'], ['idea', 'Mõtle'], ['star', 'Tähtis'], ['time', 'Aeg'], ['check', 'Kontrolli']];

// block.look = { frame, accent (tone key for the heading/frame colour), icon }; empty values are dropped
export function withLook(block, patch) {
  const next = { ...(block.look || {}), ...patch };
  Object.keys(next).forEach((key) => { if (!next[key]) delete next[key]; });
  const { look, ...rest } = block; // eslint-disable-line no-unused-vars
  return Object.keys(next).length ? { ...rest, look: next } : rest;
}

// Joined blocks: `joined: true` ties a block to the one before it — they are drawn as one card and move together.
export function runBounds(blocks, index) {
  let start = index;
  while (start > 0 && blocks[start]?.joined) start -= 1;
  let end = index;
  while (end + 1 < blocks.length && blocks[end + 1]?.joined) end += 1;
  return [start, end];
}

// move the whole joined group one step (past the neighbouring group)
export function moveRun(blocks, id, dir) {
  const index = blocks.findIndex((block) => block.id === id);
  if (index < 0) return blocks;
  const [start, end] = runBounds(blocks, index);
  const run = blocks.slice(start, end + 1);
  const rest = [...blocks.slice(0, start), ...blocks.slice(end + 1)];
  let at;
  if (dir < 0) {
    if (start === 0) return blocks;
    at = runBounds(blocks, start - 1)[0];
  } else {
    if (end === blocks.length - 1) return blocks;
    const [, nextEnd] = runBounds(blocks, end + 1);
    at = nextEnd - run.length + 1;
  }
  const first = { ...run[0] };
  delete first.joined;
  const moved = [first, ...run.slice(1)];
  rest.splice(at, 0, ...moved);
  // the block that now follows the group is not tied to it unless it already was
  return rest;
}

// Taking a group out of the sheet (drag & drop): a block stacked under it (`under`, layout.js) now heads its column.
function detach(blocks, start, end) {
  const rest = [...blocks.slice(0, start), ...blocks.slice(end + 1)];
  const next = rest[start];
  if (next?.under && !blocks[start]?.under) {
    const head = { ...next };
    delete head.under;
    rest[start] = head;
  }
  return rest;
}
// the dragged group's first block: no longer tied to a group before it; `under` only where the drop says so
function headOf(run, under = false) {
  const first = { ...run[0] };
  delete first.joined;
  if (under) first.under = true; else delete first.under;
  return first;
}

// drag & drop: the dragged block takes its joined group along, landing before the target's group
export function dropRun(blocks, fromId, toId) {
  const from = blocks.findIndex((block) => block.id === fromId);
  const to = blocks.findIndex((block) => block.id === toId);
  if (from < 0 || to < 0) return blocks;
  const [start, end] = runBounds(blocks, from);
  if (to >= start && to <= end) return blocks;
  const run = blocks.slice(start, end + 1);
  const rest = detach(blocks, start, end);
  const target = runBounds(rest, rest.findIndex((block) => block.id === toId))[0];
  // dropped in front of a block that heads a column stack: the dropped one takes the target's place in the row
  const before = rest[target];
  const first = headOf(run, Boolean(before?.under));
  rest.splice(target, 0, first, ...run.slice(1));
  return rest;
}

// Drag & drop with a side: the dragged group lands before or after the target's group (left = before, right = after).
// side 'under' (owner 2026-12-23: drag instead of a menu tick): the group goes right under the target, in its column.
export function dropAt(blocks, fromId, toId, side = 'before') {
  if (side === 'before' || side === 'left') return dropRun(blocks, fromId, toId);
  const from = blocks.findIndex((block) => block.id === fromId);
  const to = blocks.findIndex((block) => block.id === toId);
  if (from < 0 || to < 0) return blocks;
  const [start, end] = runBounds(blocks, from);
  if (to >= start && to <= end) return blocks;
  const run = blocks.slice(start, end + 1);
  const rest = detach(blocks, start, end);
  const targetEnd = runBounds(rest, rest.findIndex((block) => block.id === toId))[1];
  rest.splice(targetEnd + 1, 0, headOf(run, side === 'under'), ...run.slice(1));
  return rest;
}

// a new block dropped from the palette: before or after the target's group (or at the end)
export function insertAt(blocks, fresh, toId, side = 'after') {
  const to = blocks.findIndex((block) => block.id === toId);
  if (to < 0) return [...blocks, ...fresh];
  const [start, end] = runBounds(blocks, to);
  const at = side === 'before' || side === 'left' ? start : end + 1;
  const placed = side === 'under' && fresh.length ? [{ ...fresh[0], under: true }, ...fresh.slice(1)] : fresh;
  return [...blocks.slice(0, at), ...placed, ...blocks.slice(at)];
}

// where a dragged block would land on a card: near the left / right edge of a card that is not full width →
// beside it; the upper half → above it; the lower half → under it: on a card narrower than the page in its own
// column ('under', owner 2026-12-23), on a full-width card as the next row ('after')
export function dropSide({ x, y, width, height }, fullWidth = false) {
  const fx = width ? x / width : 0.5;
  const fy = height ? y / height : 0.5;
  if (!fullWidth && fx < 0.22) return 'left';
  if (!fullWidth && fx > 0.78) return 'right';
  if (fy < 0.5) return 'before';
  return fullWidth ? 'after' : 'under';
}

// ── ready-made styles and sheet themes (owner, 2026-10-09: textbook look in one click) ──
// heading look and number shape of a task block
export const HEADS = [['', 'Tavaline'], ['band', 'Riba'], ['tab', 'Sakk'], ['line', 'Joon all']];
export const NUMS = [['', 'Ring'], ['square', 'Ruut'], ['outline', 'Kontuur']];

// one click = tone + frame + heading colour + icon + heading look + number shape
export const STYLE_PRESETS = [
  { key: 'exercise', label: 'Harjutus', tone: 'blue', look: {} },
  { key: 'grammar', label: 'Grammatika', tone: 'green', look: { frame: 'line', icon: 'idea', head: 'band' } },
  { key: 'words', label: 'Sõnavara', tone: 'cream', look: { frame: 'dashed', icon: 'read', head: 'line' } },
  { key: 'speak', label: 'Räägi', tone: 'sky', look: { icon: 'speak', head: 'tab', num: 'square' } },
  { key: 'important', label: 'Tähtis', tone: 'peach', look: { frame: 'bold', icon: 'star', accent: 'peach' } },
  { key: 'homework', label: 'Kodutöö', tone: 'white', look: { frame: 'dashed', icon: 'write', head: 'tab', num: 'outline' } },
  { key: 'plain', label: 'Lihtne', tone: 'white', look: {} },
];

// a „Taust” swatch: the tone becomes the card's background (look.bg) and, as before, the block's tone (heading /
// number colour); 'white' or the same swatch again clears the background
export function withBackground(block, key) {
  const clear = key === 'white' || block.look?.bg === key;
  const next = withLook(block, { bg: clear ? '' : key });
  return clear ? next : { ...next, tone: key };
}

// the style part of a block (to copy it or apply a preset): tone + look
export const styleOf = (block) => ({ tone: block.tone || 'white', look: { ...(block.look || {}) } });
export function withStyle(block, style) {
  const next = { ...block, tone: style.tone || block.tone };
  const look = Object.fromEntries(Object.entries(style.look || {}).filter(([, value]) => value));
  if (Object.keys(look).length) next.look = look; else delete next.look;
  return next;
}
// the same style on every block of that type on the sheet
export const styleSameType = (blocks, source) => blocks.map((block) => (block.type === source.type && block.id !== source.id ? withStyle(block, styleOf(source)) : block));

// Sheet themes (doc.meta.theme): the brand tones redrawn for a mood; '' = the textbook (TONES as they are).
export const THEMES = [
  { key: 'opik', label: 'Õpik (vana)' },
  { key: 'pastel', label: 'Pastell', tones: {
    blue: { card: '#f3f1ff', badge: '#534ab7' }, green: { card: '#eefaf5', badge: '#0f6e56' }, peach: { card: '#fff4ee', badge: '#993c1d' },
    cream: { card: '#fffaf0', badge: '#854f0b' }, sky: { card: '#eef7fd', badge: '#185fa5' }, white: { card: '#ffffff', badge: '#534ab7' } } },
  { key: 'kids', label: 'Lastele', tones: {
    blue: { card: '#dff0ff', badge: '#185fa5' }, green: { card: '#e3f6d4', badge: '#3b6d11' }, peach: { card: '#ffe9d6', badge: '#c2410c' },
    cream: { card: '#fff3c4', badge: '#854f0b' }, sky: { card: '#d9f2ff', badge: '#0e7490' }, white: { card: '#ffffff', badge: '#be185d' } } },
  { key: 'bw', label: 'Must-valge', tones: {
    blue: { card: '#ffffff', badge: '#2c2c2a' }, green: { card: '#f4f4f2', badge: '#2c2c2a' }, peach: { card: '#ffffff', badge: '#444441' },
    cream: { card: '#f4f4f2', badge: '#444441' }, sky: { card: '#ffffff', badge: '#2c2c2a' }, white: { card: '#ffffff', badge: '#2c2c2a' } } },
  // owner's references (2026-10-10): a clean airy page, a magazine page, a classic printed textbook
  { key: 'selge', label: 'Selge', tones: {
    blue: { card: '#ffffff', badge: '#1170c0' }, green: { card: '#ffffff', badge: '#1170c0' }, peach: { card: '#ffffff', badge: '#1170c0' },
    cream: { card: '#ffffff', badge: '#1170c0' }, sky: { card: '#ffffff', badge: '#1170c0' }, white: { card: '#ffffff', badge: '#1170c0' } } },
  { key: 'ajakiri', label: 'Ajakiri', tones: {
    blue: { card: '#ffffff', badge: '#2f6f9f' }, green: { card: '#ffffff', badge: '#3f7d4e' }, peach: { card: '#ffffff', badge: '#c0563b' },
    cream: { card: '#ffffff', badge: '#a0702c' }, sky: { card: '#ffffff', badge: '#2f6f9f' }, white: { card: '#ffffff', badge: '#7a4a2a' } } },
  // owner 2026-12-03 (his Miro samples, site palette): white magazine page, blue numbered headings, soft blue / cream boxes
  { key: 'moodne', label: 'Moodne', tones: {
    blue: { card: '#f5f7ff', badge: '#3859ff' }, green: { card: '#f2f4ff', badge: '#2a3fc0' }, peach: { card: '#fff7ec', badge: '#3859ff' },
    cream: { card: '#fff7ec', badge: '#2a3fc0' }, sky: { card: '#f0f7ff', badge: '#3859ff' }, white: { card: '#ffffff', badge: '#3859ff' } } },
  // owner 2026-12-21 (direction B „Rahulik äpp”, docs/DESIGN_SYSTEM.md): a calm app page — white cards, a black number
  // square, brand blue only for accents; the house look (DEFAULT_THEME). CSS: engine/themeRahulik.css
  { key: 'rahulik', label: 'Rahulik', tones: {
    blue: { card: '#ffffff', badge: '#2f55d4' }, green: { card: '#ffffff', badge: '#1b1b1f' }, peach: { card: '#ffffff', badge: '#1b1b1f' },
    cream: { card: '#ffffff', badge: '#1b1b1f' }, sky: { card: '#ffffff', badge: '#2f55d4' }, white: { card: '#ffffff', badge: '#1b1b1f' } } },
  { key: 'klassika', label: 'Klassika', tones: {
    blue: { card: '#ffffff', badge: '#1d2b4a' }, green: { card: '#ffffff', badge: '#1d2b4a' }, peach: { card: '#ffffff', badge: '#1d2b4a' },
    cream: { card: '#ffffff', badge: '#1d2b4a' }, sky: { card: '#ffffff', badge: '#1d2b4a' }, white: { card: '#ffffff', badge: '#1d2b4a' } } },
];
// owner 2026-10-10: Klassika (white) was the house look; 2026-12-03 „Moodne”; since 2026-12-21 the house look is
// „Rahulik” — every sheet without an explicit meta.theme (all generated course sheets, and every sheet saved while
// Moodne was the default, since the Inspector stores the default as no theme) is drawn in it. A sheet that stored
// another theme by hand (Moodne, Klassika, Selge, …) keeps it; all of them stay selectable.
export const DEFAULT_THEME = 'rahulik';
export const sheetTheme = (key) => key || DEFAULT_THEME;
export const themeClass = (key) => (sheetTheme(key) === 'opik' ? '' : `theme-${sheetTheme(key)}`);
export const themeOf = (key) => THEMES.find((theme) => theme.key === sheetTheme(key)) || THEMES[0];
// owner 2026-12-13 („белый фон для всех листов”): a block's card is always white, on screen and in print; the tone
// (stored on the block, kept as data) still gives the heading, number and frame colour (badge)
export const PAPER = '#ffffff';
// owner bug 2026-12-21 („Taust” did nothing): a background the teacher picks by hand is stored as block.look.bg (a tone
// key) and painted as that tone's card colour; no look.bg (every generated / older sheet) or 'white' → the white card
export function cardBackground(look) {
  const key = look?.bg;
  return key && key !== 'white' && TONES[key] ? TONES[key].card : null;
}
// a tone as the sheet's theme draws it (falls back to the brand tone)
export function themedTone(themeKey, tone, base) {
  const over = themeOf(themeKey).tones?.[tone];
  return over ? { ...base, ...over } : base;
}

// The sheet's type size follows the learner's level (docs/DESIGN_SYSTEM.md, Rahulik): children's programmes (an age or a
// school class in the level, kids/*.js), A1, A2, C1; B1–B2 (and a sheet without a level) is the base size.
export function levelClass(level) {
  const value = String(level || '').trim();
  if (!value) return '';
  if (/\d\s*a\b|klass|klubi|eelkool|lastele/i.test(value)) return 'lv-kids';
  const cefr = value.toUpperCase().match(/\b([ABC][12])/);
  if (!cefr) return '';
  return { A1: 'lv-a1', A2: 'lv-a2', C1: 'lv-c1', C2: 'lv-c1' }[cefr[1]] || '';
}
