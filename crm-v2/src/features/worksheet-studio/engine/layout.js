// Free block size on a 12-column sheet (docs/specs/WORKSHEET_STUDIO_V2_SPEC.md §1).
// Old documents keep working: width 'half' = 6 columns, 'full' = 12.

export const COLUMNS = 12;
export const SPAN_PRESETS = [
  { span: 3, label: '¼' },
  { span: 4, label: '⅓' },
  { span: 6, label: '½' },
  { span: 8, label: '⅔' },
  { span: 9, label: '¾' },
  { span: 12, label: 'Terve' },
];
export const MIN_HEIGHT_MM = 20;
export const MAX_HEIGHT_MM = 330;

// A free width (owner 2026-12-21: a picture is resized smoothly, it stops where the mouse is released): `widthPct` =
// the block's share of the row in per cent (20–100), the exact value as dragged. Only the picture block gets one (the
// edge handle in Sheet.jsx); the ¼ ⅓ ½ ⅔ ¾ presets clear it. Its row is drawn with proportional tracks (rowTemplate).
export const MIN_WIDTH_PCT = 20;
export function widthPctOf(block = {}) {
  const pct = Number(block.widthPct);
  return Number.isFinite(pct) && pct > 0 ? Math.max(MIN_WIDTH_PCT, Math.min(100, pct)) : 0;
}
// the block's width in columns, a fraction for a free width
export function unitsOf(block = {}) {
  const pct = widthPctOf(block);
  return pct ? (pct / 100) * COLUMNS : spanOf(block);
}

export function spanOf(block = {}) {
  const pct = widthPctOf(block);
  if (pct) return Math.max(1, Math.min(COLUMNS, Math.round((pct / 100) * COLUMNS)));
  const span = Number(block.span);
  if (Number.isFinite(span) && span >= 1) return Math.min(COLUMNS, Math.round(span));
  return block.width === 'full' ? COLUMNS : 6;
}

// nearest preset, so a dragged edge lands on ¼ ⅓ ½ ⅔ ¾ or full
export function snapSpan(value) {
  return SPAN_PRESETS.reduce((best, preset) => (Math.abs(preset.span - value) < Math.abs(best - value) ? preset.span : best), COLUMNS);
}

// Blocks fill a row until 12 columns are used; a block that does not fit starts a new row.
// A block marked `under` (owner 2026-12-23: a second task under the first one, beside a tall picture) takes no columns
// of its own: it joins the row of the block before it and is drawn in that block's column, one under the other
// (cellsOf). The first block of a sheet has nothing to stand under and keeps its own place.
export const isUnder = (block, index = 1) => Boolean(block?.under) && index > 0;
export function rowsOf(blocks = []) {
  const rows = [];
  let row = [];
  let used = 0;
  blocks.forEach((block, index) => {
    if (isUnder(block, index)) {
      if (row.length) row.push(block);
      else if (rows.length) rows[rows.length - 1].push(block);
      else row.push(block);
      return;
    }
    const span = unitsOf(block);
    if (row.length && used + span > COLUMNS + 1e-6) { rows.push(row); row = []; used = 0; }
    row.push(block);
    used += span;
    if (used >= COLUMNS - 1e-6) { rows.push(row); row = []; used = 0; }
  });
  if (row.length) rows.push(row);
  return rows;
}

// A row's columns: each block with the `under` blocks that follow it ([[picture], [task 1, task 2]]).
export function cellsOf(row = []) {
  const cells = [];
  row.forEach((block, index) => {
    if (index > 0 && block?.under && cells.length) cells[cells.length - 1].push(block);
    else cells.push([block]);
  });
  return cells;
}

// Keep `width` in step for older readers (PDF/legacy code that only knows half/full).
export function withSpan(block, span) {
  const value = Math.max(1, Math.min(COLUMNS, Math.round(span)));
  const { widthPct, ...rest } = block; // eslint-disable-line no-unused-vars
  return { ...rest, span: value, width: value >= COLUMNS ? 'full' : 'half' };
}

// a free width in per cent (one decimal); the whole row (≥ 99.5 %) is the plain full width
export function withWidthPct(block, pct) {
  const value = Math.round(Math.max(MIN_WIDTH_PCT, Math.min(100, Number(pct) || 0)) * 10) / 10;
  if (value >= 99.5) return withSpan(block, COLUMNS);
  const span = Math.max(1, Math.min(COLUMNS, Math.round((value / 100) * COLUMNS)));
  return { ...block, widthPct: value, span, width: span >= COLUMNS ? 'full' : 'half' };
}

// A row with a free-width block: one proportional track per block (its columns, a fraction for a free width), and
// the unused rest as an empty track, so a 63.4 % picture is 63.4 % of the row. null = the usual 12 columns.
export function rowTemplate(row = []) {
  const heads = cellsOf(row).map((cell) => cell[0]);
  if (!heads.some((block) => widthPctOf(block))) return null;
  const units = heads.map(unitsOf);
  const rest = COLUMNS - units.reduce((sum, u) => sum + u, 0);
  const fr = (u) => `minmax(0, ${Math.round(u * 1000) / 1000}fr)`;
  return [...units.map(fr), ...(rest > 0.01 ? [fr(rest)] : [])].join(' ');
}

export function withHeight(block, heightMm) {
  if (!heightMm) {
    const { minHeightMm, ...rest } = block; // eslint-disable-line no-unused-vars
    return rest;
  }
  // one decimal: the block stops where the handle was released, not on a whole-mm step
  return { ...block, minHeightMm: Math.max(MIN_HEIGHT_MM, Math.min(MAX_HEIGHT_MM, Math.round(heightMm * 10) / 10)) };
}

// The card's height without its extra height (minHeightMm) and without being stretched by its row, in mm.
export function naturalHeightMm(card, pxPerMm) {
  const { minHeight, alignSelf } = card.style;
  const tall = card.classList.contains('is-tall');
  card.style.minHeight = '0px';
  card.style.alignSelf = 'start';
  card.classList.remove('is-tall');
  const height = card.getBoundingClientRect().height;
  card.style.minHeight = minHeight;
  card.style.alignSelf = alignSelf;
  if (tall) card.classList.add('is-tall');
  return height / Math.max(0.0001, pxPerMm);
}
// the height handle (Sheet.jsx ResizeHandles), dragged to (within 1 mm of) the block's own height or above it: no extra height
export const isNaturalHeight = (mm, natural) => natural > 0 && mm <= natural + 1;
