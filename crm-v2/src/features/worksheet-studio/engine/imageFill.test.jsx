import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import sheetCss from './sheet.css?raw';
import rahulikCss from './themeRahulik.css?raw';
import { createBlock } from './registry.js';
import Sheet from './Sheet.jsx';
import { sampleDocument } from './sample.js';
import { MIN_WIDTH_PCT, isNaturalHeight, naturalHeightMm, rowTemplate, rowsOf, spanOf, unitsOf, widthPctOf, withHeight, withSpan, withWidthPct } from './layout.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

// A picture block made taller than its picture fills the block; its size is dragged freely (owner 2026-12-21).
const picture = (extra = {}, data = {}) => {
  const block = createBlock('image');
  return { ...block, ...extra, data: { ...block.data, img: { src: 'https://cdn.example/pilt.png', width: 1600, height: 681, focus: { x: 30, y: 70 } }, aspect: 'orig', alt: 'Pilt', ...data } };
};
const sheet = (blocks) => ({ ...sampleDocument(), blocks });

describe('free width of a picture (widthPct)', () => {
  it('reads a free width, its columns and its span', () => {
    expect(widthPctOf({ widthPct: 41.5 })).toBe(41.5);
    expect(widthPctOf({ widthPct: 5 })).toBe(MIN_WIDTH_PCT);
    expect(widthPctOf({ width: 'half' })).toBe(0);
    expect(unitsOf({ widthPct: 50 })).toBe(6);
    expect(unitsOf({ span: 4 })).toBe(4);
    expect(spanOf({ widthPct: 58.5, span: 3 })).toBe(7);
  });

  it('packs rows by the exact width', () => {
    const b = (id, extra) => ({ id, ...extra });
    expect(rowsOf([b('a', { widthPct: 41.5 }), b('b', { widthPct: 58.5 }), b('c', { span: 6 })]).map((r) => r.map((x) => x.id).join(''))).toEqual(['ab', 'c']);
    expect(rowsOf([b('a', { widthPct: 55 }), b('b', { widthPct: 50 })]).map((r) => r.length)).toEqual([1, 1]);
    expect(rowsOf([b('a', { widthPct: 63.4 }), b('b', { span: 4 })]).map((r) => r.length)).toEqual([2]);
  });

  it('stores the dragged value with one decimal; the whole row is the plain full width; a preset clears it', () => {
    expect(withWidthPct({ id: 'x', width: 'half' }, 63.444)).toMatchObject({ widthPct: 63.4, span: 8, width: 'half' });
    expect(withWidthPct({ id: 'x' }, 3).widthPct).toBe(MIN_WIDTH_PCT);
    const full = withWidthPct({ id: 'x', widthPct: 40 }, 99.7);
    expect(full).toMatchObject({ span: 12, width: 'full' });
    expect(full).not.toHaveProperty('widthPct');
    expect(withSpan({ id: 'x', widthPct: 40 }, 6)).not.toHaveProperty('widthPct');
  });

  it('draws a row with a free width on proportional tracks, the rest empty', () => {
    expect(rowTemplate([{ span: 6 }, { span: 6 }])).toBeNull();
    expect(rowTemplate([{ widthPct: 41.5 }, { widthPct: 58.5 }])).toBe('minmax(0, 4.98fr) minmax(0, 7.02fr)');
    expect(rowTemplate([{ widthPct: 60 }])).toBe('minmax(0, 7.2fr) minmax(0, 4.8fr)');
  });

  it('keeps the height where it was released (one decimal)', () => {
    expect(withHeight({ id: 'x' }, 94.36)).toMatchObject({ minHeightMm: 94.4 });
  });

  it('the sheet lays the row out by the free widths', () => {
    const view = render(<Sheet doc={sheet([picture({ id: 'p1', widthPct: 41.5 }), picture({ id: 'p2', widthPct: 58.5 })])} mode="print" />);
    const card = view.container.querySelector('[data-block="p1"]');
    expect(card.style.gridColumn).toBe('auto');
    expect(card.parentElement.style.gridTemplateColumns).toBe('minmax(0, 4.98fr) minmax(0, 7.02fr)');
    view.unmount();
  });
});

describe('a taller picture fills its block', () => {
  it('marks the tall picture card and keeps the focal point', () => {
    const view = render(<Sheet doc={sheet([picture({ id: 'tall', width: 'full', span: 12, minHeightMm: 94 })])} mode="print" />);
    const card = view.container.querySelector('[data-block="tall"]');
    expect(card.className).toContain('is-tall');
    expect(card.dataset.type).toBe('image');
    expect(card.style.minHeight).toBe('94mm');
    expect(card.querySelector('.ws-figure > .ws-photo > img').style.objectPosition).toBe('30% 70%');
    view.unmount();
  });

  it('without extra height and on the phone nothing changes', () => {
    const plainView = render(<Sheet doc={sheet([picture({ id: 'p' })])} mode="print" />);
    expect(plainView.container.querySelector('[data-block="p"]').className).not.toContain('is-tall');
    plainView.unmount();
    const phone = render(<Sheet doc={sheet([picture({ id: 'p', minHeightMm: 94 })])} mode="interactive" flow />);
    const card = phone.container.querySelector('[data-block="p"]');
    expect(card.className).not.toContain('is-tall');
    expect(card.style.minHeight).toBe('');
    phone.unmount();
  });

  it('the stylesheet fills the block edge to edge and frames a picture evenly', () => {
    expect(sheetCss).toMatch(/\.ws-card\.is-tall\[data-type="image"\] > \.ws-body > \.ws-figure:not\(\.shape-circle, \.shape-oval\) \{ display: flex; flex-direction: column; \}/);
    expect(sheetCss).toMatch(/\.ws-figure:not\(\.shape-circle, \.shape-oval\) > \.ws-photo \{ flex: 1 0 auto; \}/);
    expect(sheetCss).toMatch(/> \.ws-photo > img \{ position: absolute; inset: 0; \}/);
    expect(sheetCss).toContain('.ws-card:not(.plain)[data-type="image"] { padding: 4.6mm; }');
    expect(rahulikCss).toContain('.ws-root.theme-rahulik .ws-card:not(.plain)[data-type="image"] { padding: 4.6mm; }');
  });

  it('the bubble stays on the picture', () => {
    const view = render(<Sheet doc={sheet([picture({ id: 'b', minHeightMm: 120 }, { bubble: 'Tere!' })])} mode="print" />);
    expect(view.container.querySelector('[data-block="b"] .ws-photo > .ws-bubble').textContent).toBe('Tere!');
    view.unmount();
  });
});

describe('the height handle shrinks back', () => {
  it('measures the block without its extra height and puts the card back as it was', () => {
    const card = document.createElement('section');
    card.className = 'ws-card is-tall';
    card.style.minHeight = '94mm';
    card.getBoundingClientRect = vi.fn(() => ({ height: card.style.minHeight === '0px' && !card.classList.contains('is-tall') ? 200 : 400 }));
    expect(naturalHeightMm(card, 2)).toBe(100);
    expect(card.style.minHeight).toBe('94mm');
    expect(card.classList.contains('is-tall')).toBe(true);
  });

  it('dragged to the own height or above clears the extra height', () => {
    expect(isNaturalHeight(80, 80.5)).toBe(true);
    expect(isNaturalHeight(81.4, 80.5)).toBe(true);
    expect(isNaturalHeight(95, 80.5)).toBe(false);
    expect(isNaturalHeight(30, 0)).toBe(false);
  });

  it('a double click on the bottom edge or the corner resets the height („Algne kõrgus”)', () => {
    const onResize = vi.fn();
    const block = picture({ id: 'r', minHeightMm: 94 });
    const view = render(<Sheet doc={sheet([block])} mode="edit" selectedId="r" onResize={onResize} />);
    fireEvent.doubleClick(view.container.querySelector('[data-block="r"] .ws-resize-xy'));
    fireEvent.doubleClick(view.container.querySelector('[data-block="r"] .ws-resize-y'));
    expect(onResize).toHaveBeenCalledTimes(2);
    expect(onResize).toHaveBeenCalledWith('r', { minHeightMm: 0 });
    expect(view.container.querySelector('[data-block="r"] .ws-resize-xy').title).toContain('topeltklõps: algne kõrgus');
    view.unmount();
  });
});
