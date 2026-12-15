import { describe, expect, it } from 'vitest';
import { fitSheet, keepSheetInside, WORKSHEET_WIDTH } from './boardModel.js';

const sheet = { x1: 0, y1: 0, x2: WORKSHEET_WIDTH, y2: 3000 };
const edges = (view) => [view.x, view.x + WORKSHEET_WIDTH * view.scale];

describe('worksheet fit on the Live board (owner 2026-12-14: cut on iPad and iPhone)', () => {
  it('iPhone 390 px with video tiles: the whole sheet width is on screen', () => {
    const view = fitSheet(sheet, 390, { insetRight: 120 });
    const [left, right] = edges(view);
    expect(left).toBeGreaterThanOrEqual(0);
    expect(right).toBeLessThanOrEqual(390);
  });

  it('iPad landscape 1180 px with the video tile: the sheet stays left of the tiles, nothing cut', () => {
    const view = fitSheet(sheet, 1180, { insetRight: 300 });
    const [left, right] = edges(view);
    expect(left).toBeGreaterThanOrEqual(16);
    expect(right).toBeLessThanOrEqual(880);
  });

  it('after a resize a sheet that fits is moved back sideways, the zoom stays', () => {
    const shifted = { x: -30, y: -400, scale: 0.8 };
    const view = keepSheetInside(shifted, WORKSHEET_WIDTH, 1180, { insetRight: 300 });
    expect(view.scale).toBe(0.8);
    expect(view.y).toBe(-400);
    expect(view.x).toBe(16);
  });

  it('a sheet zoomed wider than the screen is left as the user put it', () => {
    const zoomed = { x: -200, y: 0, scale: 2 };
    expect(keepSheetInside(zoomed, WORKSHEET_WIDTH, 1180, { insetRight: 300 })).toBe(zoomed);
  });
});
