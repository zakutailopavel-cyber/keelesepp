import { describe, expect, it } from 'vitest';
import { clampZoom, fitScales, scrollForZoom, startZoom, stepZoom } from './screenFit.js';

describe('screenFit: the shared screen on a smaller stage', () => {
  it('opens a wide screen filled to the width of a wider stage, a fitting one whole', () => {
    // the owner's photo: a 2:1 desktop on a 1070×440 stage — fitted whole it is 880 wide, filled 1070
    const wide = fitScales({ w: 2560, h: 1280 }, { w: 1070, h: 440 });
    expect(wide.base).toBeCloseTo(440 / 1280);
    expect(startZoom(wide)).toBe(1.22);
    expect(startZoom(fitScales({ w: 1920, h: 1080 }, { w: 1600, h: 900 }))).toBe(1);
    expect(fitScales(null, { w: 1, h: 1 })).toBeNull();
    expect(startZoom(null)).toBe(1);
  });

  it('zooms from 1× to 4× and keeps the point under the cursor', () => {
    expect([clampZoom(0.3), clampZoom(9), stepZoom(1, 1), stepZoom(1, -1), stepZoom(4, 1)]).toEqual([1, 4, 1.25, 1, 4]);
    expect(scrollForZoom({ left: 0, top: 0, px: 100, py: 50, from: 1, to: 2 })).toEqual({ left: 100, top: 50 });
    expect(scrollForZoom({ left: 100, top: 50, px: 100, py: 50, from: 2, to: 1 })).toEqual({ left: 0, top: 0 });
  });
});
