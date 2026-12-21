import { fireEvent, render, screen } from '@testing-library/react';
import Sheet from './Sheet.jsx';
import BlockLookMenus from '../editor/BlockBar.jsx';
import { cardBackground, themedTone, styleOf, styleSameType, withBackground, withLook, withStyle } from './look.js';
import { TONES } from './schema.js';
import { sampleDocument } from './sample.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

// owner bug 2026-12-21: on a plain „Tekst / juhis” block the colour menu („Taust”, „Pealkiri ja raam”) did nothing
const LINE = 'Aga kuidas … millised omadused on sinu jaoks kõige olulisemad?';
const textBlock = (extra = {}) => ({ id: 'txt', type: 'text', tone: 'white', width: 'full', data: { heading: '', text: LINE }, ...extra });
const docWith = (block, theme) => {
  const doc = sampleDocument();
  if (theme !== undefined) doc.meta.theme = theme;
  doc.blocks = [block, ...doc.blocks];
  return doc;
};
const cardOf = (container, id) => container.querySelector(`.ws-page [data-block="${id}"]`);
const rgb = (hex) => `rgb(${hex.slice(1).match(/../g).map((h) => parseInt(h, 16)).join(', ')})`;

describe('block background (look.bg) and accent on plain blocks', () => {
  it('a „Taust” swatch stores look.bg (and the tone); white or the same swatch again clears it', () => {
    const block = textBlock();
    const blue = withBackground(block, 'blue');
    expect(blue).toMatchObject({ tone: 'blue', look: { bg: 'blue' } });
    expect(withBackground(blue, 'blue').look).toBeUndefined();
    expect(withBackground(blue, 'white').look).toBeUndefined();
    expect(withBackground(withLook(blue, { accent: 'green' }), 'white').look).toEqual({ accent: 'green' });
    expect(cardBackground({ bg: 'peach' })).toBe(TONES.peach.card);
    expect(cardBackground({ bg: 'white' })).toBeNull();
    expect(cardBackground({})).toBeNull();
    expect(cardBackground(undefined)).toBeNull();
  });

  it('the card is painted with look.bg in every mode; only a tone keeps the white card', () => {
    for (const mode of ['print', 'interactive', 'edit']) {
      const { container, unmount } = render(<Sheet doc={docWith(textBlock({ tone: 'green', look: { bg: 'green' } }))} mode={mode} />);
      const card = cardOf(container, 'txt');
      expect(card.style.background).toBe(rgb(TONES.green.card));
      expect(card.className).toContain('has-bg');
      expect(card.className.split(/\s+/)).not.toContain('plain');
      unmount();
    }
    const task = { id: 'task', type: 'gaps', tone: 'peach', width: 'full', data: { title: 'Täida', instruction: '', text: 'Ma [elan] Tartus.' } };
    const { container } = render(<Sheet doc={docWith(task)} mode="print" />);
    expect(cardOf(container, 'task').style.background).toBe('rgb(255, 255, 255)');
    expect(cardOf(container, 'task').className).not.toContain('has-bg');
    const painted = render(<Sheet doc={docWith({ ...task, look: { bg: 'peach' } })} mode="print" />);
    expect(cardOf(painted.container, 'task').style.background).toBe(rgb(TONES.peach.card));
  });

  it('a plain text block stays plain (no card, no edge) without look.bg / accent — older sheets draw as before', () => {
    const { container } = render(<Sheet doc={docWith(textBlock({ tone: 'peach' }))} mode="print" />);
    const card = cardOf(container, 'txt');
    expect(card.className.split(/\s+/)).toContain('plain');
    expect(card.getAttribute('style')).not.toContain('background');
    expect(card.getAttribute('style')).not.toContain('--ws-bg');
    expect(card.className).not.toMatch(/has-(bg|accent|edge)/);
  });

  it('„Pealkiri ja raam” on a plain text block colours its heading and a left edge; with a frame it colours the frame', () => {
    const { container } = render(<Sheet doc={docWith(textBlock({ look: { accent: 'green' } }))} mode="print" />);
    const card = cardOf(container, 'txt');
    expect(card.className).toContain('has-accent');
    expect(card.className).toContain('has-edge');
    expect(card.getAttribute('style')).toContain(`--ws-accent: ${themedTone('', 'green', TONES.green).badge}`);
    const framed = render(<Sheet doc={docWith(textBlock({ look: { accent: 'green', frame: 'line' } }))} mode="print" />);
    const framedCard = cardOf(framed.container, 'txt');
    expect(framedCard.className).toContain('frame-line');
    expect(framedCard.className).not.toContain('has-edge');
    expect(framedCard.getAttribute('style')).toContain('--ws-accent');
  });

  it('copy / paste style, „Kõigile sama tüüpi” and presets carry look.bg', () => {
    const source = withLook(withBackground(textBlock(), 'sky'), { accent: 'blue' });
    expect(styleOf(source)).toEqual({ tone: 'sky', look: { bg: 'sky', accent: 'blue' } });
    expect(withStyle(textBlock({ id: 'b' }), styleOf(source)).look).toEqual({ bg: 'sky', accent: 'blue' });
    expect(styleSameType([source, textBlock({ id: 'c' })], source)[1].look).toEqual({ bg: 'sky', accent: 'blue' });
    expect(withStyle(source, { tone: 'white', look: {} }).look).toBeUndefined();
  });

  it('the colour menu: a swatch click sets look.bg and shows it as chosen', () => {
    let block = textBlock();
    const update = (next) => { block = next; };
    const { rerender } = render(<BlockLookMenus block={block} update={update} onOpen={() => {}} onCopyStyle={() => {}} onStyleAll={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Värv' }));
    fireEvent.click(screen.getByRole('button', { name: 'Taust: Roheline' }));
    expect(block.look).toEqual({ bg: 'green' });
    rerender(<BlockLookMenus block={block} update={update} onOpen={() => {}} onCopyStyle={() => {}} onStyleAll={() => {}} />);
    expect(screen.getByRole('button', { name: 'Taust: Roheline' }).getAttribute('aria-pressed')).toBe('true');
    expect(screen.getByRole('button', { name: 'Taust: Valge' }).getAttribute('aria-pressed')).toBe('false');
  });
});
