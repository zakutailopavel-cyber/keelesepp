import { render } from '@testing-library/react';
import Sheet from './Sheet.jsx';
import { PAPER, STYLE_PRESETS, styleOf, styleSameType, themedTone, withStyle } from './look.js';
import { TONES } from './schema.js';
import { sampleDocument } from './sample.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

describe('ready-made styles and sheet themes', () => {
  it('a preset sets tone and look; a style is copied and given to all blocks of the type', () => {
    const grammar = STYLE_PRESETS.find((preset) => preset.key === 'grammar');
    const block = { id: 'a', type: 'gaps', tone: 'blue', look: { icon: 'time' }, width: 'half' };
    expect(withStyle(block, grammar)).toEqual({ id: 'a', type: 'gaps', tone: 'green', width: 'half', look: { frame: 'line', icon: 'idea', head: 'band' } });
    expect(withStyle(block, STYLE_PRESETS.find((preset) => preset.key === 'plain'))).toEqual({ id: 'a', type: 'gaps', tone: 'white', width: 'half' });
    const blocks = [withStyle(block, grammar), { id: 'b', type: 'gaps', tone: 'blue' }, { id: 'c', type: 'match', tone: 'blue' }];
    const next = styleSameType(blocks, blocks[0]);
    expect(next[1]).toMatchObject({ tone: 'green', look: { head: 'band' } });
    expect(next[2]).toEqual(blocks[2]);
    expect(styleOf(blocks[0])).toEqual({ tone: 'green', look: { frame: 'line', icon: 'idea', head: 'band' } });
  });

  it('a theme redraws the tones and the sheet carries the heading look', () => {
    expect(themedTone('opik', 'blue', TONES.blue)).toBe(TONES.blue);
    // a sheet without a theme is drawn in the house theme Moodne (soft blue cards, site blue badge)
    expect(themedTone('', 'blue', TONES.blue)).toMatchObject({ card: '#f5f7ff', badge: '#3859ff' });
    expect(themedTone('klassika', 'blue', TONES.blue).card).toBe('#ffffff');
    expect(themedTone('bw', 'blue', TONES.blue).card).toBe('#ffffff');
    const doc = sampleDocument();
    doc.meta.theme = 'kids';
    const task = doc.blocks.find((b) => b.type === 'gaps' || b.type === 'truefalse' || b.type === 'choice');
    task.look = { head: 'tab', num: 'square' };
    const { container } = render(<Sheet doc={doc} mode="print" />);
    expect(container.querySelector('.ws-root').className).toContain('theme-kids');
    const card = container.querySelector(`.ws-page [data-block="${task.id}"]`);
    expect(card.className).toContain('head-tab');
    expect(card.className).toContain('num-square');
    expect(card.getAttribute('style')).toContain('--ws-badge');
  });

  // owner 2026-12-13 („белый фон для всех листов”): the tone stays in the data, the card is drawn white everywhere
  it('every card is white whatever its tone and theme; the tone still colours the number; the teacher box is marked', () => {
    for (const theme of ['', 'opik', 'kids', 'pastel', 'moodne']) {
      for (const mode of ['print', 'interactive']) {
        const doc = sampleDocument();
        doc.meta.theme = theme || undefined;
        const task = doc.blocks.find((b) => b.type === 'gaps' || b.type === 'truefalse' || b.type === 'choice');
        task.tone = 'cream';
        doc.blocks.push({ id: 'teach', type: 'notice', tone: 'sky', width: 'full', data: { title: 'Õpetajale · 1. osa', lines: 'Plaan' } });
        const before = JSON.stringify(doc);
        const { container, unmount } = render(<Sheet doc={doc} mode={mode} />);
        const card = container.querySelector(`.ws-page [data-block="${task.id}"]`);
        expect(card.style.background).toBe('rgb(255, 255, 255)');
        expect(PAPER).toBe('#ffffff');
        expect(card.getAttribute('style')).toContain(`--ws-badge: ${themedTone(theme, 'cream', TONES.cream).badge}`);
        const teacher = container.querySelector('.ws-page [data-block="teach"]');
        expect(teacher.className).toContain('plain');
        expect(teacher.querySelector('.ws-notice').className).toContain('is-teacher');
        expect(JSON.stringify(doc)).toBe(before);
        unmount();
      }
    }
  });
});
