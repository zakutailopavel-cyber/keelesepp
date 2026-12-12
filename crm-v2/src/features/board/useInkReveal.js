import { useEffect, useState } from 'react';

// The other side's line in progress arrives over the call about 25 times a second (liveDrafts.js `createThrottle`), a
// few new points at a time. Shown as it comes, the line grows in small jumps. Here the new points are drawn out over
// the time until the next message, so on the learner's screen the teacher's pen moves as smoothly as on the teacher's.
// Only a line (`stroke`) is revealed; a shape or nothing passes through unchanged.
export const REVEAL_MS = 40;

const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });

/** The first `count` points (a fraction draws part of the way to the next point). */
export function revealPoints(points = [], count = points.length) {
  if (count >= points.length) return points;
  const whole = Math.max(1, Math.floor(count));
  const part = count - Math.floor(count);
  const shown = points.slice(0, whole);
  if (part > 0 && whole < points.length) shown.push(lerp(points[whole - 1], points[whole], part));
  return shown;
}

const NOW = () => globalThis.performance?.now?.() ?? Date.now();
const FRAME = (fn) => globalThis.requestAnimationFrame?.(fn);
const CANCEL = (id) => globalThis.cancelAnimationFrame?.(id);

export function useInkReveal(draft, { ms = REVEAL_MS, frame = FRAME, cancel = CANCEL, clock = NOW } = {}) {
  const points = draft?.type === 'stroke' ? draft.points : null;
  const total = points?.length || 0;
  // what is on screen: `count` points of `points`. When new points come, the count stays where it was (a new line —
  // fewer points than shown, or the first message — shows at once) and the effect draws the rest out.
  const [shown, setShown] = useState({ points, count: total, from: total });
  if (shown.points !== points) {
    const from = shown.count && shown.count < total ? shown.count : total;
    setShown({ points, count: from, from });
  }
  const from = shown.points === points ? shown.from : total;
  useEffect(() => {
    if (!total || from >= total) return undefined;
    const start = clock();
    let id = 0;
    const step = () => {
      const t = Math.min(1, (clock() - start) / ms);
      setShown((current) => (current.points === points ? { ...current, count: from + (total - from) * t } : current));
      if (t < 1) id = frame(step);
    };
    id = frame(step);
    return () => { if (id) cancel?.(id); };
  }, [points, total, from, ms, frame, cancel, clock]);
  if (!points) return draft;
  const count = shown.points === points ? shown.count : total;
  return count >= total ? draft : { ...draft, points: revealPoints(points, count) };
}
