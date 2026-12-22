// Empty bands around a picture (owner 2026-12-22: AI pictures often come with white bands above and below, and the
// sheet then shows them). Pure pixel math on RGBA data ({ data, width, height }, as canvas getImageData gives it):
// a side counts as a margin only when
//   • its rows / columns are one flat colour (near-white with a looser tolerance, any other colour strictly and only
//     as a pair of bars on opposite sides), compared with the edge line itself, so a slow gradient (a sky) never creeps in;
//   • the band is at least 2 % of that side (a 1–2 px frame stays);
//   • the picture starts with a hard edge right after it (the next line jumps clearly away from it, from end to end) —
//     a drawing on white (our textbook art, a title bar with white beside it) keeps its white space;
//   • no pixel is transparent (a PNG with transparency is never trimmed).
// `requireEdge: false` (the teacher's own „Eemalda valged ääred” click) also cuts the white space around a drawing,
// keeping 1 % of the side as air so the lines do not touch the edge; the automatic cut on upload keeps the hard-edge rule.
// → { top, right, bottom, left } in pixels (0 = nothing to cut) and `found` = any side to cut.

const WHITE_MIN = 228; // every channel of the edge colour at least this → „white” band
const WHITE_TOL = 22; // per channel, white bands (JPEG noise on white is larger)
const SOLID_TOL = 8; // per channel, a band of any other flat colour
const OUTLIERS = 0.005; // share of a line's pixels allowed off the band colour (noise, a speck)
const MIN_SHARE = 0.02; // the band must be at least 2 % of the side
const MAX_SHARE = 0.45; // never more than 45 % from one side
const EDGE_SHARE = 0.9; // of the first picture line(s), at least this share must differ from the band …
const EDGE_ENDS = 0.03; // … and both ends of that line too: the picture runs edge to edge (a title bar with white
// beside it, a table on white is a drawing, not a picture with bands)
const EDGE_LOOK = 3; // blended JPEG lines: look this many lines past the band for the hard edge
const AIR = 0.01; // a soft edge (a drawing on white) cut by hand keeps this share of the side as white space
const EDGE_JUMP = 32; // a hard edge differs from the band by more than this (per channel), not just over the tolerance:
// a slow gradient (a sky) leaves the tolerance by one step and is not an edge

export const NO_MARGINS = Object.freeze({ top: 0, right: 0, bottom: 0, left: 0, found: false });

function hasTransparency(data) {
  for (let i = 3; i < data.length; i += 4) if (data[i] < 255) return true;
  return false;
}

// pixel offsets of line k from one side, limited to [from, to) along the line
function lineOffsets(side, k, width, height, from, to) {
  const out = [];
  for (let t = from; t < to; t += 1) {
    let x; let y;
    if (side === 'top') { x = t; y = k; }
    else if (side === 'bottom') { x = t; y = height - 1 - k; }
    else if (side === 'left') { x = k; y = t; }
    else { x = width - 1 - k; y = t; }
    out.push((y * width + x) * 4);
  }
  return out;
}

const diff = (data, o, ref) => Math.max(Math.abs(data[o] - ref[0]), Math.abs(data[o + 1] - ref[1]), Math.abs(data[o + 2] - ref[2]));

// the share of the line's pixels that differ from ref by more than tol
function offShare(data, offsets, ref, tol) {
  let off = 0;
  for (const o of offsets) if (diff(data, o, ref) > tol) off += 1;
  return off / Math.max(1, offsets.length);
}

// the line is a picture's edge: almost all of it, both ends included, jumps away from the band colour
function hardEdge(data, offsets, ref, jump) {
  const end = Math.max(2, Math.ceil(offsets.length * EDGE_ENDS));
  return offShare(data, offsets, ref, jump) >= EDGE_SHARE
    && offShare(data, offsets.slice(0, end), ref, jump) >= 0.5
    && offShare(data, offsets.slice(-end), ref, jump) >= 0.5;
}

// the median colour of the line (robust to a few specks)
function lineColour(data, offsets) {
  const channel = (c) => {
    const values = offsets.map((o) => data[o + c]).sort((a, b) => a - b);
    return values[Math.floor(values.length / 2)];
  };
  return [channel(0), channel(1), channel(2)];
}

// how many lines to cut from `side` (n, 0 = none) and the band's colour; `span` is how many lines there are,
// from/to bound each line
const NONE = { n: 0, ref: null, white: false };
function bandOf(image, side, span, from, to, requireEdge) {
  const { data, width, height } = image;
  if (to - from < 4) return NONE;
  const first = lineOffsets(side, 0, width, height, from, to);
  const ref = lineColour(data, first);
  const white = ref.every((v) => v >= WHITE_MIN);
  const tol = white ? WHITE_TOL : SOLID_TOL;
  const limit = Math.floor(span * MAX_SHARE);
  let k = 0;
  while (k < limit && offShare(data, lineOffsets(side, k, width, height, from, to), ref, tol) <= OUTLIERS) k += 1;
  if (k < Math.max(2, Math.ceil(span * MIN_SHARE)) || k >= limit) return NONE;
  // the picture must begin with a hard edge within a few lines (cut through the blended lines too)
  for (let j = 0; j < EDGE_LOOK && k + j < span; j += 1) {
    if (hardEdge(data, lineOffsets(side, k + j, width, height, from, to), ref, Math.max(EDGE_JUMP, tol * 2))) return { n: k + j, ref, white };
  }
  // without a hard edge only white space around a drawing, never a flat colour (that may be a sky)
  return requireEdge || !white ? NONE : { n: k - Math.ceil(span * AIR), ref, white };
}

// a band of another colour than white is cut only as a pair with the same colour on the opposite side (letterbox
// bars): one flat strip on one side is usually part of the picture (a floor, the ground, a table)
const sameColour = (a, b) => Boolean(a && b) && a.every((v, i) => Math.abs(v - b[i]) <= SOLID_TOL * 2);
function pairUp(a, b) {
  const keep = (band, other) => (band.n && (band.white || (other.n && !other.white && sameColour(band.ref, other.ref))) ? band.n : 0);
  return [keep(a, b), keep(b, a)];
}

export function detectMargins(image, { requireEdge = true } = {}) {
  const { data, width, height } = image || {};
  if (!data || !(width >= 20) || !(height >= 20) || data.length < width * height * 4) return NO_MARGINS;
  if (hasTransparency(data)) return NO_MARGINS;
  const topBand = bandOf(image, 'top', height, 0, width, requireEdge);
  const [top, bottom] = pairUp(topBand, bandOf(image, 'bottom', height - topBand.n, 0, width, requireEdge));
  // left and right are measured only over the rows that stay
  const leftBand = bandOf(image, 'left', width, top, height - bottom, requireEdge);
  const [left, right] = pairUp(leftBand, bandOf(image, 'right', width - leftBand.n, top, height - bottom, requireEdge));
  const found = top + bottom + left + right > 0;
  return found ? { top, right, bottom, left, found } : NO_MARGINS;
}

// the part that stays, in fractions 0–1 of the picture (the crop rectangle of editImage)
export function marginRect(margins, width, height) {
  if (!margins?.found || !width || !height) return { x: 0, y: 0, w: 1, h: 1 };
  return {
    x: margins.left / width,
    y: margins.top / height,
    w: (width - margins.left - margins.right) / width,
    h: (height - margins.top - margins.bottom) / height,
  };
}

// points given in % of the old picture (label pins) → % of the trimmed one
export function remapPercent(point, rect) {
  if (!rect || !(rect.w > 0) || !(rect.h > 0)) return point;
  const round = (v) => Math.round(Math.min(100, Math.max(0, v)) * 10) / 10;
  return {
    ...point,
    x: round(((Number(point.x) || 0) - rect.x * 100) / rect.w),
    y: round(((Number(point.y) || 0) - rect.y * 100) / rect.h),
  };
}
