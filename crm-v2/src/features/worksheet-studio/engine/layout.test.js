import { rowsOf, snapSpan, spanOf, withHeight, withSpan } from './layout.js';

const b = (id, extra) => ({ id, ...extra });

describe('free block size', () => {
  it('reads old half/full documents', () => {
    expect(spanOf({ width: 'half' })).toBe(6);
    expect(spanOf({ width: 'full' })).toBe(12);
    expect(spanOf({ width: 'half', span: 4 })).toBe(4);
  });

  it('packs blocks into rows of 12 columns', () => {
    const rows = rowsOf([b('a', { span: 4 }), b('b', { span: 4 }), b('c', { span: 4 }), b('d', { span: 3 }), b('e', { span: 9 }), b('f', { span: 8 }), b('g', { span: 6 })]);
    expect(rows.map((row) => row.map((x) => x.id).join(''))).toEqual(['abc', 'de', 'f', 'g']);
    expect(rowsOf([b('h', { width: 'half' }), b('i', { width: 'half' }), b('j', { width: 'full' })]).map((row) => row.length)).toEqual([2, 1]);
  });

  it('snaps a dragged width to the nearest preset and keeps width in step', () => {
    expect(snapSpan(5.2)).toBe(6);
    expect(snapSpan(3.4)).toBe(3);
    expect(snapSpan(10.7)).toBe(12);
    expect(withSpan({ id: 'x', width: 'half' }, 12)).toMatchObject({ span: 12, width: 'full' });
    expect(withSpan({ id: 'x', width: 'full' }, 4)).toMatchObject({ span: 4, width: 'half' });
  });

  it('sets or clears a fixed height within limits', () => {
    expect(withHeight({ id: 'x' }, 55)).toMatchObject({ minHeightMm: 55 });
    expect(withHeight({ id: 'x' }, 5).minHeightMm).toBe(20);
    expect(withHeight({ id: 'x', minHeightMm: 80 }, 0)).toEqual({ id: 'x' });
  });
});

describe('blocks one under the other in a column (`under`)', () => {
  const pic = { id: 'pic', span: 6 };
  const task1 = { id: 't1', span: 6 };
  const task2 = { id: 't2', span: 6, under: true };
  it('keeps an `under` block in the row of the block before it, taking no columns', async () => {
    const { rowsOf, cellsOf } = await import('./layout.js');
    const rows = rowsOf([pic, task1, task2, { id: 'next', span: 12 }]);
    expect(rows.map((r) => r.map((b) => b.id))).toEqual([['pic', 't1', 't2'], ['next']]);
    expect(cellsOf(rows[0]).map((c) => c.map((b) => b.id))).toEqual([['pic'], ['t1', 't2']]);
  });
  it('a first block marked `under` keeps its own place', async () => {
    const { rowsOf } = await import('./layout.js');
    expect(rowsOf([{ id: 'a', span: 12, under: true }, { id: 'b', span: 12 }]).map((r) => r.map((b) => b.id))).toEqual([['a'], ['b']]);
  });
  it('a free-width row gets one track per column, not per block', async () => {
    const { rowTemplate } = await import('./layout.js');
    expect(rowTemplate([{ id: 'p', widthPct: 50 }, task1, task2]).split(' minmax').length).toBe(2);
  });
});
