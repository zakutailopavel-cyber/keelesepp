// Smooth pen lines and „hold the pen → a clean shape” (owner 2026-12-12, Live Classroom mock-up C). Pure geometry in
// board units, no dependency.
//
// How a line becomes smooth (the ideas of perfect-freehand, written small):
//   1. while drawing, every new pointer point is pulled only part of the way from the last kept point (`streamline`):
//      the hand's jitter is filtered out and the line follows its direction, not every tremble;
//   2. on the screen (the drawer's and, over the call, the other side's) a line in progress is a chain of quadratic
//      curves through the points' middles (`smoothPathFor`), so it has no corners between the sent points;
//   3. when the pen lifts, the kept points are rounded off (Chaikin corner cutting) and thinned (Ramer–Douglas–Peucker)
//      to at most 800 points — the same `stroke` element as before, drawn by the old `pathFor`.
// Old drawings keep their points and are drawn exactly as before: only new lines are stored smoothed.

export const STREAMLINE = 0.5;
export const MAX_STROKE_POINTS = 800; // firestore.rules: a stroke has at most 800 points
export const HOLD_MS = 600; // a pen held still this long turns the line into a shape
export const HOLD_SLOP = 4; // screen px the pen may wobble while held

const round2 = (n) => Math.round(n * 100) / 100;
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

/** The next kept point while drawing: `raw` pulled from `last` by (1 − streamline). */
export function streamlinePoint(last, raw, streamline = STREAMLINE) {
  if (!last) return { x: round2(raw.x), y: round2(raw.y) };
  const t = 1 - streamline;
  return { x: round2(last.x + (raw.x - last.x) * t), y: round2(last.y + (raw.y - last.y) * t) };
}

/** A line in progress as quadratic curves through the middles of its points (no corners). */
export function smoothPathFor(points = []) {
  const list = points.filter((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y));
  if (!list.length) return '';
  if (list.length < 3) return `M ${list[0].x} ${list[0].y}${list.slice(1).map((p) => ` L ${p.x} ${p.y}`).join('')}`;
  let d = `M ${list[0].x} ${list[0].y}`;
  for (let i = 1; i < list.length - 1; i += 1) {
    const mid = { x: round2((list[i].x + list[i + 1].x) / 2), y: round2((list[i].y + list[i + 1].y) / 2) };
    d += ` Q ${list[i].x} ${list[i].y} ${mid.x} ${mid.y}`;
  }
  const last = list[list.length - 1];
  return `${d} L ${last.x} ${last.y}`;
}

// Chaikin corner cutting; the first and the last point stay where they are
function chaikin(points) {
  if (points.length < 3) return points;
  const out = [points[0]];
  for (let i = 0; i < points.length - 1; i += 1) {
    const a = points[i];
    const b = points[i + 1];
    out.push({ x: a.x * 0.75 + b.x * 0.25, y: a.y * 0.75 + b.y * 0.25 }, { x: a.x * 0.25 + b.x * 0.75, y: a.y * 0.25 + b.y * 0.75 });
  }
  out.push(points[points.length - 1]);
  return out;
}

// distance of p from the segment a–b
function segmentDistance(p, a, b) {
  const len2 = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
  if (!len2) return dist(p, a);
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / len2));
  return dist(p, { x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
}

// Ramer–Douglas–Peucker (iterative: a long line must not overflow the stack)
function simplify(points, tolerance) {
  if (points.length < 3) return points;
  const keep = new Uint8Array(points.length);
  keep[0] = 1; keep[points.length - 1] = 1;
  const stack = [[0, points.length - 1]];
  while (stack.length) {
    const [first, last] = stack.pop();
    let index = -1;
    let max = tolerance;
    for (let i = first + 1; i < last; i += 1) {
      const d = segmentDistance(points[i], points[first], points[last]);
      if (d > max) { max = d; index = i; }
    }
    if (index > 0) { keep[index] = 1; stack.push([first, index], [index, last]); }
  }
  return points.filter((_, i) => keep[i]);
}

/**
 * The points a finished pen line is stored with: rounded corners, thinned, at most `max` points, 2 decimals.
 * `scale` is the board zoom while drawing (a line drawn zoomed in keeps finer detail).
 */
export function finishStroke(points = [], { scale = 1, max = MAX_STROKE_POINTS } = {}) {
  const list = points.filter((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y));
  if (list.length < 3) return list.map((p) => ({ x: round2(p.x), y: round2(p.y) }));
  const smooth = chaikin(chaikin(list));
  let tolerance = 0.3 / Math.max(0.2, scale || 1);
  let out = simplify(smooth, tolerance);
  while (out.length > max) { tolerance *= 1.6; out = simplify(smooth, tolerance); }
  return out.map((p) => ({ x: round2(p.x), y: round2(p.y) }));
}

// ── „hold the pen → a clean shape” ─────────────────────────────────────────────────────────────────────────────────

const pathLength = (points) => points.reduce((sum, p, i) => (i ? sum + dist(points[i - 1], p) : 0), 0);
const boxOf = (points) => {
  const xs = points.map((p) => p.x);
  const ys = points.map((p) => p.y);
  const x1 = Math.min(...xs); const y1 = Math.min(...ys);
  return { x: x1, y: y1, w: Math.max(...xs) - x1, h: Math.max(...ys) - y1 };
};
// the largest distance of the points from the straight line a → b, relative to its length
const bulge = (points, a, b) => {
  const len = dist(a, b) || 1;
  return Math.max(0, ...points.map((p) => segmentDistance(p, a, b))) / len;
};
const polygonArea = (points) => Math.abs(points.reduce((sum, p, i) => {
  const q = points[(i + 1) % points.length];
  return sum + (p.x * q.y - q.x * p.y);
}, 0)) / 2;

/**
 * What a held pen line looks like, as a board `shape` (without colour and width), or null when it is no clear shape:
 *   a straight line            → { shape: 'line' }   (from where it started to where it is)
 *   a straight line + a „V” tip → { shape: 'arrow' } (from the start to the tip)
 *   a closed loop              → { shape: 'ellipse' } (a near circle becomes a round circle) or { shape: 'rect' }
 */
export function recognizeShape(points = []) {
  const list = points.filter((p) => Number.isFinite(p?.x) && Number.isFinite(p?.y));
  if (list.length < 4) return null;
  const box = boxOf(list);
  const size = Math.hypot(box.w, box.h);
  if (size < 24) return null;
  const length = pathLength(list);
  const start = list[0];
  const end = list[list.length - 1];
  const line = (a, b, shape) => ({ shape, x: round2(a.x), y: round2(a.y), w: round2(b.x - a.x), h: round2(b.y - a.y) });

  // a straight line
  if (dist(start, end) / length > 0.9 && bulge(list, start, end) < 0.08) return line(start, end, 'line');

  // an arrow: straight to the tip (the point farthest from the start), then a short head drawn back from it
  // (the first point that far: a head drawn back to the tip and out again must not move it)
  const far = Math.max(...list.map((p) => dist(start, p)));
  const tipIndex = list.findIndex((p) => dist(start, p) >= far * 0.97);
  const tip = list[tipIndex];
  const shaft = list.slice(0, tipIndex + 1);
  const shaftLength = pathLength(shaft);
  const head = length - shaftLength;
  if (tipIndex > 1 && dist(start, tip) > 30 && head > shaftLength * 0.08 && head < shaftLength * 0.6
    && dist(start, tip) / shaftLength > 0.9 && bulge(shaft, start, tip) < 0.08) return line(start, tip, 'arrow');

  // a closed loop: the end comes back near the start
  if (dist(start, end) > size * 0.25 || length < size * 1.8 || box.w < 12 || box.h < 12) return null;
  const fill = polygonArea(list) / (box.w * box.h);
  if (fill > 0.88) return { shape: 'rect', x: round2(box.x), y: round2(box.y), w: round2(box.w), h: round2(box.h) };
  if (fill < 0.6) return null; // a squiggle, a figure eight: leave the line as it is
  if (Math.abs(box.w - box.h) / Math.max(box.w, box.h) < 0.15) {
    const d = (box.w + box.h) / 2;
    return { shape: 'ellipse', x: round2(box.x + box.w / 2 - d / 2), y: round2(box.y + box.h / 2 - d / 2), w: round2(d), h: round2(d) };
  }
  return { shape: 'ellipse', x: round2(box.x), y: round2(box.y), w: round2(box.w), h: round2(box.h) };
}
