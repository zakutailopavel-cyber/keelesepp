import { describe, expect, it } from 'vitest';
import { detectMargins, marginRect, remapPercent } from './imageMargins.js';

// a synthetic RGBA picture: background everywhere, `paint(x, y)` → [r, g, b] or null for the background
function picture(width, height, background, paint = () => null, alpha = 255) {
  const data = new Uint8ClampedArray(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const c = paint(x, y) || background;
      const o = (y * width + x) * 4;
      data[o] = c[0]; data[o + 1] = c[1]; data[o + 2] = c[2]; data[o + 3] = alpha;
    }
  }
  return { data, width, height };
}

// a „photo”: a busy pattern of mid colours, nothing near white
const photo = (x, y) => [60 + ((x * 7 + y * 3) % 120), 80 + ((x * 5) % 90), 40 + ((y * 11) % 140)];
const WHITE = [255, 255, 255];

describe('white bands around a picture', () => {
  it('finds the owner’s case: white above and below a photo (1600×681, ~85 px top, ~65 px bottom, scaled)', () => {
    const img = picture(400, 170, WHITE, (x, y) => (y >= 21 && y < 170 - 16 ? photo(x, y) : null));
    const m = detectMargins(img);
    expect(m).toMatchObject({ top: 21, bottom: 16, left: 0, right: 0, found: true });
    const rect = marginRect(m, 400, 170);
    expect(rect.y).toBeCloseTo(21 / 170, 6);
    expect(rect.h).toBeCloseTo((170 - 37) / 170, 6);
    expect(rect.x).toBe(0);
    expect(rect.w).toBe(1);
  });

  it('tolerates JPEG noise on the white and a few specks', () => {
    const noisy = (x, y) => {
      if (y >= 20 && y < 80) return photo(x, y);
      if (x === 50 && y === 5) return [120, 120, 120]; // one speck in the band
      return [250 - ((x * 13 + y * 7) % 12), 252 - ((x * 3) % 9), 248 - ((y * 5) % 10)];
    };
    expect(detectMargins(picture(300, 100, WHITE, noisy))).toMatchObject({ top: 20, bottom: 20, found: true });
  });

  it('finds black letterbox bars (a pair of the same flat colour) and white bands left and right', () => {
    const black = [12, 12, 14];
    const bars = picture(300, 200, black, (x, y) => (y >= 30 && y < 180 ? photo(x, y) : null));
    expect(detectMargins(bars)).toMatchObject({ top: 30, bottom: 20, left: 0, right: 0, found: true });
    const sides = picture(300, 200, WHITE, (x, y) => (x >= 12 && x < 280 ? photo(x, y) : null));
    expect(detectMargins(sides)).toMatchObject({ top: 0, bottom: 0, left: 12, right: 20, found: true });
  });

  it('a white frame on all four sides is cut by hand', () => {
    const img = picture(200, 200, WHITE, (x, y) => (x >= 10 && x < 185 && y >= 30 && y < 190 ? photo(x, y) : null));
    expect(detectMargins(img, { requireEdge: false })).toMatchObject({ top: 28, bottom: 8, left: 10, right: 15, found: true });
  });

  it('cuts through a blended edge line too', () => {
    const img = picture(200, 100, WHITE, (x, y) => {
      if (y === 10) return x % 5 === 0 ? [180, 180, 180] : [245, 245, 245]; // 20 % soft line
      return y > 10 ? photo(x, y) : null;
    });
    expect(detectMargins(img).top).toBe(11);
  });
});

describe('never cuts real content', () => {
  it('a band under 2 % of the side stays', () => {
    const img = picture(300, 200, WHITE, (x, y) => (y >= 3 ? photo(x, y) : null));
    expect(detectMargins(img).found).toBe(false);
  });

  it('a line drawing on white (textbook art) keeps its white space: no hard edge', () => {
    // a thin black circle in the middle of a white picture
    const img = picture(200, 200, WHITE, (x, y) => (Math.abs(Math.hypot(x - 100, y - 100) - 50) < 1.5 ? [0, 0, 0] : null));
    expect(detectMargins(img).found).toBe(false);
  });

  it('a slow gradient (a sky) is not a flat band, not even by hand', () => {
    const sky = (x, y) => (y < 60 ? [120 + y, 160 + y, 230] : photo(x, y));
    expect(detectMargins(picture(200, 100, WHITE, sky)).found).toBe(false);
    expect(detectMargins(picture(200, 100, WHITE, sky), { requireEdge: false }).found).toBe(false);
  });

  it('by hand, the white space around a drawing is cut, keeping 1 % of air', () => {
    const img = picture(200, 200, WHITE, (x, y) => (Math.abs(Math.hypot(x - 100, y - 100) - 50) < 1.5 ? [0, 0, 0] : null));
    const m = detectMargins(img, { requireEdge: false });
    expect(m.found).toBe(true);
    // the circle spans ~48…152; 2 px of air stay on every side
    for (const side of ['top', 'bottom', 'left', 'right']) {
      expect(m[side]).toBeGreaterThanOrEqual(44);
      expect(m[side]).toBeLessThanOrEqual(48);
    }
  });

  it('one flat strip of colour on one side (the ground, a floor) is part of the picture', () => {
    const img = picture(300, 200, [56, 118, 29], (x, y) => (y < 170 ? photo(x, y) : null));
    expect(detectMargins(img).found).toBe(false);
    // white below it still goes
    const both = picture(300, 220, WHITE, (x, y) => (y < 170 ? photo(x, y) : y < 200 ? [56, 118, 29] : null));
    expect(detectMargins(both)).toMatchObject({ top: 0, bottom: 20, found: true });
  });

  it('a wide title bar with white beside it is a drawing, not a band (upload)', () => {
    const img = picture(300, 200, WHITE, (x, y) => (y >= 20 && y < 50 && x >= 15 && x < 285 ? [70, 120, 230] : y >= 60 && y < 190 && x >= 30 && x <= 270 && (x === 30 || x === 270 || y === 60 || y === 189) ? [0, 0, 0] : null));
    expect(detectMargins(img).found).toBe(false);
  });

  it('a plain photo has nothing to cut', () => {
    expect(detectMargins(picture(200, 150, WHITE, photo)).found).toBe(false);
  });

  it('an almost empty picture is left alone (band would be more than 45 %)', () => {
    const img = picture(200, 200, WHITE, (x, y) => (y >= 95 && y < 105 ? photo(x, y) : null));
    expect(detectMargins(img).found).toBe(false);
  });

  it('a picture with transparency is never trimmed', () => {
    const img = picture(200, 100, WHITE, (x, y) => (y >= 20 && y < 80 ? photo(x, y) : null), 200);
    expect(detectMargins(img).found).toBe(false);
  });

  it('bad input → nothing', () => {
    expect(detectMargins(null).found).toBe(false);
    expect(detectMargins({ data: new Uint8ClampedArray(4), width: 1, height: 1 }).found).toBe(false);
  });
});

describe('after the cut', () => {
  it('no margins → the whole picture', () => {
    expect(marginRect({ found: false }, 100, 100)).toEqual({ x: 0, y: 0, w: 1, h: 1 });
  });

  it('label pins move with the picture', () => {
    const rect = { x: 0, y: 0.1, w: 1, h: 0.8 };
    expect(remapPercent({ x: 30, y: 50, answer: 'a' }, rect)).toEqual({ x: 30, y: 50, answer: 'a' });
    expect(remapPercent({ x: 30, y: 10 }, rect)).toEqual({ x: 30, y: 0 });
    expect(remapPercent({ x: 30, y: 26 }, rect)).toEqual({ x: 30, y: 20 });
  });
});
