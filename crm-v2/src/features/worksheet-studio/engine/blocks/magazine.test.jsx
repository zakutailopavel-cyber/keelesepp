import { render } from '@testing-library/react';
import { createBlock, scoreDocument, paletteEntries } from '../registry.js';
import Sheet from '../Sheet.jsx';
import { sampleDocument } from '../sample.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };
const doc = (blocks) => ({ ...sampleDocument(), blocks });
const answer = (b, map) => Object.fromEntries(Object.entries(map).map(([k, v]) => [`${b.id}:${k}`, v]));

describe('magazine blocks (Miro samples 2026-12-03)', () => {
  it('are in the palette', () => {
    const keys = paletteEntries().map((e) => e.key);
    expect(keys).toEqual(expect.arrayContaining(['email', 'ankeet', 'summary', 'letterparts']));
  });

  it('e-mail window shows to, subject, the send button and a word counter in review', () => {
    const b = createBlock('email');
    const { container } = render(<Sheet doc={doc([b])} mode="print" />);
    const page = container.querySelector('.ws-root > .ws-page');
    expect(page.querySelector('.ws-mail-row b').textContent).toBe(b.data.to);
    expect(page.querySelector('.ws-mail-send').textContent).toBe('Saada');
    expect(page.querySelector('.ws-mail textarea')).toBeTruthy();
  });

  it('personal form draws one line per field and the summary its faces', () => {
    const form = createBlock('ankeet');
    const sum = createBlock('summary');
    const { container } = render(<Sheet doc={doc([form, sum])} mode="print" />);
    const page = container.querySelector('.ws-root > .ws-page');
    expect(page.querySelectorAll('.ws-ankeet-row')).toHaveLength(6);
    expect(page.querySelectorAll('.ws-summary-lines li')).toHaveLength(3);
    expect([...page.querySelectorAll('.ws-summary-faces button')].map((x) => x.textContent)).toEqual(['🙂', '😐', '🙁']);
  });

  it('open blocks are not scored; letter parts are', () => {
    const mail = createBlock('email');
    const form = createBlock('ankeet');
    const sum = createBlock('summary');
    const parts = createBlock('letterparts');
    const d = doc([mail, form, sum, parts]);
    const answers = { ...answer(parts, { 0: 'pöördumine', 1: 'põhiosa', 4: 'Allkiri' }), ...answer(sum, { mood: 'good' }) };
    const result = scoreDocument(d, answers);
    expect(result.perBlock[mail.id]).toBeUndefined();
    expect(result.perBlock[form.id]).toBeUndefined();
    expect(result.perBlock[sum.id]).toBeUndefined();
    expect(result.perBlock[parts.id].map((i) => i.ok)).toEqual([true, false, false, false, true]);
  });

  it('role cards take an optional third role', () => {
    const b = createBlock('rolecards');
    const two = render(<Sheet doc={doc([b])} mode="print" />).container;
    expect(two.querySelectorAll('.ws-root > .ws-page .ws-rolecards section')).toHaveLength(2);
    const three = { ...b, data: { ...b.data, roleC: 'Oled naaber.', phrasesC: 'Vabandust…' } };
    const c = render(<Sheet doc={doc([three])} mode="print" />).container;
    expect(c.querySelector('.ws-root > .ws-page .ws-rolecards')).toHaveClass('has-three');
    expect(c.querySelectorAll('.ws-root > .ws-page .ws-rolecards section')).toHaveLength(3);
  });
});
