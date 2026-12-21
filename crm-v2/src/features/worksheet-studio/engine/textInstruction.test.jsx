import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import { BLOCKS, createBlock, paletteEntries } from './registry.js';
import Sheet from './Sheet.jsx';
import { sampleDocument } from './sample.js';
import { findEditable } from './inlineEdit.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

const doc = (blocks) => ({ ...sampleDocument(), blocks });
const textBlock = (data, extra = {}) => ({ id: 't1', type: 'text', width: 'full', tone: 'white', data, ...extra });
const column = (container) => container.querySelector('[data-block="t1"] .ws-textblock');

describe('text block: instruction line (Juhis)', () => {
  it('draws the instruction first, then the heading, then the paragraphs', () => {
    const { container } = render(<Sheet doc={doc([textBlock({ instruction: 'Loe teksti ja *vasta*.', heading: 'Marko', text: 'Marko sõidab bussiga.\n\nTa läheb tööle.' })])} mode="print" />);
    const kids = [...column(container).children];
    expect(kids.map((el) => el.tagName)).toEqual(['P', 'H4', 'P', 'P']);
    expect(kids[0]).toHaveClass('ws-text-instr');
    expect(kids[0]).toHaveTextContent('Loe teksti ja vasta.');
    expect(kids[0].querySelector('em')).toHaveTextContent('vasta');
    expect(kids[1]).toHaveTextContent('Marko');
    // a text block is still no task: no number, no task header
    expect(container.querySelector('[data-block="t1"] .ws-ch')).toBeNull();
  });

  it('a block without an instruction renders exactly as before', () => {
    const { container } = render(<Sheet doc={doc([textBlock({ heading: 'Pealkiri', text: 'Üks.\n\nKaks.' })])} mode="print" />);
    expect(column(container).querySelector('.ws-text-instr')).toBeNull();
    expect(column(container).innerHTML).toBe('<h4>Pealkiri</h4><p><span>Üks.</span></p><p><span>Kaks.</span></p>');
    const bare = render(<Sheet doc={doc([textBlock({ text: 'Ainult tekst.' })])} mode="print" />);
    expect(column(bare.container).innerHTML).toBe('<p><span>Ainult tekst.</span></p>');
  });

  it('the instruction is edited in place like the heading and the text', () => {
    const data = { instruction: 'Loe teksti.', heading: 'Marko', text: 'Marko sõidab bussiga.' };
    const { container } = render(<Sheet doc={doc([textBlock(data)])} mode="edit" />);
    const card = container.querySelector('[data-block="t1"]');
    const hit = findEditable(card.querySelector('.ws-text-instr'), card, data);
    expect(hit?.path).toEqual(['instruction']);
  });
});

describe('Põhitekst palette entry', () => {
  it('is in „Tekst ja heli” and makes a half-width text block with instruction, heading and text', () => {
    expect(paletteEntries().find((e) => e.key === 'pohitekst')).toMatchObject({ label: 'Põhitekst', group: 'Tekst ja heli', task: false });
    const block = createBlock('pohitekst');
    expect(block).toMatchObject({ type: 'text', width: 'half', span: 6, tone: 'white' });
    expect(block.data).toEqual({ instruction: 'Loe teksti.', heading: 'Pealkiri', text: 'Kirjuta siia põhitekst.' });
    expect(BLOCKS.pohitekst.View).toBe(BLOCKS.text.View);
    expect(BLOCKS.pohitekst.Editor).toBe(BLOCKS.text.Editor);
  });

  it('sits beside a half-width picture on one row', () => {
    const image = { ...createBlock('image'), id: 'img' };
    const main = { ...createBlock('pohitekst'), id: 't1' };
    const { container } = render(<Sheet doc={doc([image, main])} mode="print" />);
    expect(container.querySelector('[data-block="img"]').style.gridColumn).toBe('span 6');
    expect(container.querySelector('[data-block="t1"]').style.gridColumn).toBe('span 6');
    expect(column(container).firstElementChild).toHaveTextContent('Loe teksti.');
  });
});
