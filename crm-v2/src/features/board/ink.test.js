import { describe, expect, it } from 'vitest';
import { finishStroke, recognizeShape, smoothPathFor, streamlinePoint } from './ink.js';
import { pathFor } from './boardModel.js';

// a hand-drawn line: the path through `corners` in small steps with a little tremble
function hand(corners, step = 4, tremble = 1.2) {
  const out = [];
  let k = 0;
  for (let i = 0; i < corners.length - 1; i += 1) {
    const a = corners[i];
    const b = corners[i + 1];
    const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / step));
    for (let j = 0; j < n; j += 1) {
      k += 1;
      const t = j / n;
      out.push({ x: a.x + (b.x - a.x) * t + Math.sin(k * 1.7) * tremble, y: a.y + (b.y - a.y) * t + Math.cos(k * 2.3) * tremble });
    }
  }
  out.push(corners[corners.length - 1]);
  return out;
}
const loop = (cx, cy, rx, ry, n = 60, close = 1) => Array.from({ length: Math.round(n * close) + 1 }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return { x: cx + rx * Math.cos(a) + Math.sin(i * 1.3), y: cy + ry * Math.sin(a) + Math.cos(i * 1.9) };
});

describe('streamline and smooth path', () => {
  it('pulls a new point half way from the last one', () => {
    expect(streamlinePoint({ x: 0, y: 0 }, { x: 10, y: 4 })).toEqual({ x: 5, y: 2 });
    expect(streamlinePoint(null, { x: 1.234, y: 2 })).toEqual({ x: 1.23, y: 2 });
  });

  it('draws a line in progress with curves, not corners', () => {
    const d = smoothPathFor([{ x: 0, y: 0 }, { x: 10, y: 10 }, { x: 20, y: 0 }, { x: 30, y: 10 }]);
    expect(d.startsWith('M 0 0')).toBe(true);
    expect(d).toContain(' Q 10 10 15 5');
    expect(d.endsWith('L 30 10')).toBe(true);
    expect(smoothPathFor([{ x: 1, y: 2 }])).toBe('M 1 2');
    expect(smoothPathFor([])).toBe('');
  });
});

describe('finishStroke', () => {
  it('keeps both ends, rounds the corner and stays within 800 points', () => {
    const raw = hand([{ x: 0, y: 0 }, { x: 200, y: 0 }, { x: 200, y: 200 }]);
    const out = finishStroke(raw);
    expect(out[0]).toEqual({ x: round(raw[0].x), y: round(raw[0].y) });
    expect(out[out.length - 1]).toEqual({ x: 200, y: 200 });
    // the sharp corner at (200, 0) is cut: no stored point lies on it
    expect(out.some((p) => Math.hypot(p.x - 200, p.y) < 0.5)).toBe(false);
    expect(out.length).toBeLessThanOrEqual(800);
  });

  it('thins a very long line to at most 800 points', () => {
    const raw = Array.from({ length: 800 }, (_, i) => ({ x: i * 2, y: Math.sin(i / 3) * 40 }));
    expect(finishStroke(raw).length).toBeLessThanOrEqual(800);
  });

  it('leaves a two-point line as it is', () => {
    expect(finishStroke([{ x: 1, y: 1 }, { x: 5, y: 5 }])).toEqual([{ x: 1, y: 1 }, { x: 5, y: 5 }]);
  });

  it('does not change how an old stroke is drawn', () => {
    // old strokes are drawn with pathFor from their stored points, as before
    expect(pathFor([{ x: 0, y: 0 }, { x: 10, y: 5 }])).toBe('M 0 0 L 10 5');
  });
});

const round = (n) => Math.round(n * 100) / 100;

describe('recognizeShape', () => {
  it('a straight line', () => {
    const shape = recognizeShape(hand([{ x: 10, y: 10 }, { x: 300, y: 120 }]));
    expect(shape.shape).toBe('line');
    expect(Math.abs(shape.x - 10)).toBeLessThan(3);
    expect(Math.abs(shape.x + shape.w - 300)).toBeLessThan(3);
  });

  it('an arrow: a line with a „V” at its end', () => {
    const shape = recognizeShape(hand([{ x: 0, y: 0 }, { x: 300, y: 0 }, { x: 270, y: -20 }, { x: 300, y: 0 }, { x: 270, y: 20 }]));
    expect(shape.shape).toBe('arrow');
    expect(shape.w).toBeGreaterThan(280);
    expect(Math.abs(shape.h)).toBeLessThan(5);
  });

  it('a rectangle', () => {
    const shape = recognizeShape(hand([{ x: 0, y: 0 }, { x: 240, y: 0 }, { x: 240, y: 140 }, { x: 0, y: 140 }, { x: 0, y: 4 }]));
    expect(shape.shape).toBe('rect');
    expect(shape.w).toBeGreaterThan(230);
    expect(shape.h).toBeGreaterThan(130);
  });

  it('a near circle becomes a round circle, a long loop an oval', () => {
    const circle = recognizeShape(loop(100, 100, 60, 56));
    expect(circle.shape).toBe('ellipse');
    expect(circle.w).toBe(circle.h);
    const oval = recognizeShape(loop(200, 100, 150, 60));
    expect(oval.shape).toBe('ellipse');
    expect(oval.w).toBeGreaterThan(oval.h * 2);
  });

  it('leaves a scribble, a tiny mark and an open curve alone', () => {
    expect(recognizeShape(hand([{ x: 0, y: 0 }, { x: 5, y: 5 }, { x: 8, y: 0 }]))).toBeNull();
    expect(recognizeShape(hand([{ x: 0, y: 0 }, { x: 100, y: 80 }, { x: 0, y: 160 }, { x: 100, y: 240 }]))).toBeNull();
    expect(recognizeShape(loop(100, 100, 80, 80, 60, 0.55))).toBeNull();
  });
});
