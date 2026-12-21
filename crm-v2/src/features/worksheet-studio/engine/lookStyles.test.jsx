import { render } from '@testing-library/react';
import Sheet from './Sheet.jsx';
import { DEFAULT_THEME, PAPER, STYLE_PRESETS, THEMES, levelClass, sheetTheme, styleOf, styleSameType, themeClass, themedTone, withStyle } from './look.js';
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
    // a sheet without a theme is drawn in the house theme Rahulik (white cards, brand blue / ink badge)
    expect(themedTone('', 'blue', TONES.blue)).toMatchObject({ card: '#ffffff', badge: '#2f55d4' });
    expect(themedTone('moodne', 'blue', TONES.blue)).toMatchObject({ card: '#f5f7ff', badge: '#3859ff' });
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
    for (const theme of ['', 'opik', 'kids', 'pastel', 'moodne', 'rahulik']) {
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

  // owner 2026-12-21 (direction B „Rahulik äpp”): Rahulik is the house look; a sheet's own theme stays its own
  it('Rahulik is the default theme; the other themes stay selectable and a stored theme wins', () => {
    expect(DEFAULT_THEME).toBe('rahulik');
    expect(sheetTheme('')).toBe('rahulik');
    expect(sheetTheme(undefined)).toBe('rahulik');
    expect(themeClass(undefined)).toBe('theme-rahulik');
    for (const key of ['moodne', 'klassika', 'selge', 'ajakiri', 'pastel', 'kids', 'bw']) {
      expect(THEMES.some((theme) => theme.key === key)).toBe(true);
      expect(themeClass(key)).toBe(`theme-${key}`);
    }
    expect(themeClass('opik')).toBe('');
    expect(THEMES.find((theme) => theme.key === 'rahulik').label).toBe('Rahulik');
    const doc = sampleDocument();
    delete doc.meta.theme;
    const plain = render(<Sheet doc={doc} mode="print" />);
    expect(plain.container.querySelector('.ws-root').className).toContain('theme-rahulik');
    plain.unmount();
    const own = render(<Sheet doc={{ ...doc, meta: { ...doc.meta, theme: 'moodne' } }} mode="interactive" />);
    expect(own.container.querySelector('.ws-root').className).toContain('theme-moodne');
    expect(own.container.querySelector('.ws-root').className).not.toContain('theme-rahulik');
  });

  it('the type size follows the level (kids, A1, A2, B2, C1; B1 is the base)', () => {
    expect(levelClass('A1')).toBe('lv-a1');
    expect(levelClass('A2')).toBe('lv-a2');
    expect(levelClass('A2+')).toBe('lv-a2');
    expect(levelClass('B1+')).toBe('');
    expect(levelClass('B2-')).toBe('lv-b2');
    expect(levelClass('C1')).toBe('lv-c1');
    expect(levelClass('Eelkool 5–6 a')).toBe('lv-kids');
    expect(levelClass('2.–3. klass 8–9 a')).toBe('lv-kids');
    expect(levelClass('Klubi 10–12 a')).toBe('lv-kids');
    expect(levelClass('')).toBe('');
    const doc = { ...sampleDocument(), meta: { ...sampleDocument().meta, level: 'A2' } };
    const { container } = render(<Sheet doc={doc} mode="print" />);
    expect(container.querySelector('.ws-root').className).toContain('lv-a2');
  });
});
