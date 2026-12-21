import { describe, expect, it } from 'vitest';
import { alignPatches, createOrderKeeper, distributePatches, groupResizePatches, handlePoint, nudgeOf, pasteAt, resizeBox, scaleElement, selectableIds } from './selection.js';

const rect = (id, x, y, w, h) => ({ id, type: 'shape', shape: 'rect', x, y, w, h, color: '#000', strokeWidth: 3 });
const byId = (pairs) => Object.fromEntries(pairs.map(({ element, patch }) => [element.id, patch]));

describe('selection: select all and arrow keys', () => {
  it('selects only what this user may move', () => {
    const elements = [rect('a', 0, 0, 10, 10), { ...rect('b', 0, 0, 10, 10), locked: true }, { id: 'c', type: 'note', anchor: { quote: 'x' } }, { ...rect('d', 0, 0, 10, 10), byStaff: true }];
    expect(selectableIds(elements)).toEqual(['a', 'd']);
    expect(selectableIds(elements, (element) => !element.byStaff)).toEqual(['a']);
  });
  it('arrow keys move 1, with Shift 10; other keys and shortcuts are no move', () => {
    expect(nudgeOf({ key: 'ArrowRight' })).toEqual({ dx: 1, dy: 0 });
    expect(nudgeOf({ key: 'ArrowUp', shiftKey: true })).toEqual({ dx: 0, dy: -10 });
    expect(nudgeOf({ key: 'ArrowLeft', metaKey: true })).toBeNull();
    expect(nudgeOf({ key: 'a' })).toBeNull();
  });
});

describe('selection: stacking order', () => {
  it('keeps the first-seen order when an element moves (its newer updatedAt does not bring it up)', () => {
    const keep = createOrderKeeper();
    expect(keep([{ id: 'a' }, { id: 'b' }, { id: 'c' }]).map((item) => item.id)).toEqual(['a', 'b', 'c']);
    // the server lists the moved `a` last now; it stays at the bottom
    expect(keep([{ id: 'b' }, { id: 'c' }, { id: 'a' }]).map((item) => item.id)).toEqual(['a', 'b', 'c']);
    // a pending server time (0) put `b` first: no flicker to the bottom
    expect(keep([{ id: 'b' }, { id: 'a' }, { id: 'c' }]).map((item) => item.id)).toEqual(['a', 'b', 'c']);
  });
  it('puts a new element on top, wherever the server lists it', () => {
    const keep = createOrderKeeper();
    keep([{ id: 'a' }, { id: 'b' }]);
    expect(keep([{ id: 'n' }, { id: 'a' }, { id: 'b' }]).map((item) => item.id)).toEqual(['a', 'b', 'n']);
    expect(keep([{ id: 'a' }, { id: 'n' }]).map((item) => item.id)).toEqual(['a', 'n']);
  });
});

describe('selection: group frame', () => {
  const box = { x1: 0, y1: 0, x2: 100, y2: 50 };
  it('places the eight handles on the frame', () => {
    expect(handlePoint(box, 'nw')).toEqual({ x: 0, y: 0 });
    expect(handlePoint(box, 'e')).toEqual({ x: 100, y: 25 });
    expect(handlePoint(box, 's')).toEqual({ x: 50, y: 50 });
  });
  it('drags one side, keeps the opposite one and never turns inside out', () => {
    expect(resizeBox(box, 'se', 100, 50)).toEqual({ x1: 0, y1: 0, x2: 200, y2: 100 });
    expect(resizeBox(box, 'w', -20, 99)).toEqual({ x1: -20, y1: 0, x2: 100, y2: 50 });
    expect(resizeBox(box, 'nw', 500, 500)).toEqual({ x1: 88, y1: 38, x2: 100, y2: 50 });
  });
  it('keeps the proportions with Shift', () => {
    expect(resizeBox(box, 'se', 100, 0, { keepRatio: true })).toEqual({ x1: 0, y1: 0, x2: 200, y2: 100 });
    expect(resizeBox(box, 'e', 100, 0, { keepRatio: true })).toEqual({ x1: 0, y1: -25, x2: 200, y2: 75 });
  });
  it('scales the places and sizes of all selected elements', () => {
    const from = { x1: 0, y1: 0, x2: 100, y2: 100 };
    const to = { x1: 0, y1: 0, x2: 200, y2: 200 };
    const patches = byId(groupResizePatches([rect('a', 0, 0, 50, 50), rect('b', 50, 50, 50, 50)], from, to));
    expect(patches).toEqual({ a: { x: 0, y: 0, w: 100, h: 100 }, b: { x: 100, y: 100, w: 100, h: 100 } });
  });
  it('scales a line point by point, an arrow by both ends, a picture with its proportions', () => {
    const from = { x1: 0, y1: 0, x2: 100, y2: 100 };
    const to = { x1: 10, y1: 10, x2: 210, y2: 110 };
    expect(scaleElement({ id: 's', type: 'stroke', points: [{ x: 0, y: 0 }, { x: 100, y: 100 }] }, from, to)).toEqual({ points: [{ x: 10, y: 10 }, { x: 210, y: 110 }] });
    expect(scaleElement({ id: 'r', type: 'shape', shape: 'arrow', x: 100, y: 0, w: -100, h: 100 }, from, to)).toEqual({ x: 210, y: 10, w: -200, h: 100 });
    const picture = scaleElement({ id: 'i', type: 'image', x: 0, y: 0, w: 100, h: 100 }, from, to);
    expect(picture.w).toBe(picture.h);
    expect(picture.w).toBe(100);
  });
  it('grows a text with its letters and the size of its runs', () => {
    const from = { x1: 0, y1: 0, x2: 100, y2: 100 };
    const to = { x1: 0, y1: 0, x2: 200, y2: 200 };
    const patch = scaleElement({ id: 't', type: 'text', x: 10, y: 10, w: 80, h: 30, text: 'Tere', fontSize: 18, spans: [{ t: 'Te', s: 20 }, { t: 're' }] }, from, to);
    expect(patch).toMatchObject({ x: 20, y: 20, w: 160, fontSize: 36 });
    expect(patch.spans).toEqual([{ t: 'Te', s: 40 }, { t: 're' }]);
    // the rules allow letters up to 96
    expect(scaleElement({ id: 't', type: 'text', x: 0, y: 0, w: 80, h: 30, text: 'X', fontSize: 80 }, from, to).fontSize).toBe(96);
  });
  it('only moves a bookmark with the group', () => {
    const patch = scaleElement({ id: 'b', type: 'note', bookmark: true, x: 0, y: 0, w: 20, h: 20 }, { x1: 0, y1: 0, x2: 100, y2: 100 }, { x1: 0, y1: 0, x2: 200, y2: 200 });
    expect(patch).toEqual({ x: 10, y: 10 });
  });
});

describe('selection: align and distribute', () => {
  const items = [rect('a', 0, 0, 10, 10), rect('b', 40, 30, 20, 20), rect('c', 100, 5, 10, 40)];
  it('aligns edges and middles; what is already in line gets no change', () => {
    expect(byId(alignPatches(items, 'left'))).toEqual({ b: { x: 0, y: 30 }, c: { x: 0, y: 5 } });
    expect(byId(alignPatches(items, 'bottom'))).toEqual({ a: { x: 0, y: 40 }, c: { x: 100, y: 10 } });
    expect(byId(alignPatches(items, 'center'))).toMatchObject({ a: { x: 50 }, b: { x: 45 }, c: { x: 50 } });
    expect(alignPatches([items[0]], 'left')).toEqual([]);
  });
  it('moves a line by its points', () => {
    const line = { id: 's', type: 'stroke', points: [{ x: 20, y: 0 }, { x: 30, y: 10 }] };
    expect(byId(alignPatches([rect('a', 0, 0, 10, 10), line], 'left')).s).toEqual({ points: [{ x: 0, y: 0 }, { x: 10, y: 10 }] });
  });
  it('spaces three or more evenly, the outer ones stay', () => {
    // widths 10 + 20 + 10 in 0…110: 70 free, gaps of 35 → b starts at 45
    expect(byId(distributePatches(items, 'x'))).toEqual({ b: { x: 45, y: 30 } });
    expect(distributePatches(items.slice(0, 2), 'x')).toEqual([]);
    // overlapping: middles evenly spaced
    const over = [rect('a', 0, 0, 100, 10), rect('b', 10, 20, 100, 10), rect('c', 50, 40, 100, 10)];
    expect(byId(distributePatches(over, 'x'))).toEqual({ b: { x: 25, y: 20 } });
  });
});

describe('selection: paste at a point', () => {
  it('puts the copies’ top-left corner on the point', () => {
    const copies = [rect('a', 10, 10, 10, 10), { type: 'stroke', points: [{ x: 30, y: 40 }] }];
    expect(pasteAt(copies, { x: 100, y: 200 })).toEqual([
      expect.objectContaining({ x: 100, y: 200 }),
      { type: 'stroke', points: [{ x: 120, y: 230 }] },
    ]);
  });
});
