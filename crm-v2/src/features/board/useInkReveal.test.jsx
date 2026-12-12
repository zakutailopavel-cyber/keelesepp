import { act, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { revealPoints, useInkReveal } from './useInkReveal.js';

const pts = (n) => Array.from({ length: n }, (_, i) => ({ x: i * 10, y: 0 }));

describe('revealPoints', () => {
  it('cuts the line, a fraction part of the way to the next point', () => {
    expect(revealPoints(pts(4), 2)).toEqual([{ x: 0, y: 0 }, { x: 10, y: 0 }]);
    expect(revealPoints(pts(4), 2.5)).toEqual([{ x: 0, y: 0 }, { x: 10, y: 0 }, { x: 15, y: 0 }]);
    expect(revealPoints(pts(4), 9)).toHaveLength(4);
  });
});

describe('useInkReveal', () => {
  it('shows a new line at once and draws out the points that arrive later', () => {
    let now = 0;
    const frames = [];
    const options = { frame: (fn) => { frames.push(fn); return frames.length; }, cancel: () => {}, clock: () => now };
    const { result, rerender } = renderHook(({ draft }) => useInkReveal(draft, options), { initialProps: { draft: { type: 'stroke', points: pts(3) } } });
    expect(result.current.points).toHaveLength(3);
    rerender({ draft: { type: 'stroke', points: pts(7) } });
    // nothing drawn out yet: the old 3 points
    expect(result.current.points.length).toBeLessThan(7);
    act(() => { now = 20; frames.shift()(); });
    expect(result.current.points.length).toBeGreaterThan(3);
    expect(result.current.points.length).toBeLessThan(7);
    act(() => { now = 40; frames.shift()(); });
    expect(result.current.points).toHaveLength(7);
  });

  it('passes a shape and nothing through', () => {
    const shape = { type: 'shape', shape: 'rect', x: 0, y: 0, w: 5, h: 5 };
    expect(renderHook(() => useInkReveal(shape)).result.current).toBe(shape);
    expect(renderHook(() => useInkReveal(null)).result.current).toBeNull();
  });
});
