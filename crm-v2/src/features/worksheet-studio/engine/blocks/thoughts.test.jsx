import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render } from '@testing-library/react';
import { BLOCKS, createBlock, paletteEntries, scoreDocument } from '../registry.js';
import Sheet from '../Sheet.jsx';
import { sampleDocument } from '../sample.js';
import { addItem, addItemLabel } from '../addItem.js';
import { editSource } from '../inlineEdit.js';
import { learnerSheet } from '../learnerSheet.js';
import { TASK_TYPES } from '../taskTypes.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };
const doc = (blocks) => ({ ...sampleDocument(), blocks });
const card = (container, id) => container.querySelector(`.ws-root > .ws-page [data-block="${id}"]`);

describe('„Mõttemullid” (thoughts)', () => {
  it('is in the palette as a half-width task beside a picture', () => {
    const entry = paletteEntries().find((e) => e.key === 'thoughts');
    expect(entry).toMatchObject({ label: 'Mõttemullid', group: 'Teemad', task: true });
    const b = createBlock('thoughts');
    expect(b).toMatchObject({ width: 'half', span: 6 });
    expect(b.data).toMatchObject({ who: 'Martin', side: 'left', style: 'thought' });
    expect(b.data.bubbles).toHaveLength(3);
    expect(TASK_TYPES.has('thoughts')).toBe(true);
  });

  it('draws one cloud per idea with letters, the name and the tails on the chosen side', () => {
    const b = createBlock('thoughts');
    const { container } = render(<Sheet doc={doc([createBlock('image'), b])} mode="print" />);
    const box = card(container, b.id).querySelector('.ws-thoughts');
    expect(box).toHaveClass('is-thought', 'tail-left');
    expect(box.querySelector('.ws-thoughts-who').textContent).toBe('Martin');
    expect([...box.querySelectorAll('.ws-thought-mark')].map((m) => m.textContent)).toEqual(['A', 'B', 'C']);
    expect([...box.querySelectorAll('.ws-thought-text')].map((t) => t.textContent)).toEqual(b.data.bubbles.map((x) => x.text));
    expect(box.querySelectorAll('.ws-thought-tail i')).toHaveLength(6);
    // nothing to answer: no fields, no tools on paper
    expect(box.querySelectorAll('textarea, input, button')).toHaveLength(0);
    const speech = { ...b, data: { ...b.data, style: 'speech', side: 'right', letters: false } };
    const r = render(<Sheet doc={doc([speech])} mode="print" />);
    const sbox = card(r.container, b.id).querySelector('.ws-thoughts');
    expect(sbox).toHaveClass('is-speech', 'tail-right');
    expect(sbox.querySelectorAll('.ws-thought-mark')).toHaveLength(0);
  });

  it('a writing bubble is the learner’s line: kept with the answers, never scored, blank on paper', () => {
    const b = { ...createBlock('thoughts'), id: 'th' };
    b.data = { ...b.data, bubbles: [{ text: 'Lähen trenni.' }, { text: 'Ma arvan, et', write: true }] };
    expect(BLOCKS.thoughts.answerKeys(b.data)).toEqual(['1']);
    const set = vi.fn();
    const { container } = render(<Sheet doc={doc([b])} mode="interactive" answers={{}} setAnswer={set} />);
    const field = card(container, 'th').querySelector('.ws-thought.is-write textarea');
    expect(card(container, 'th').querySelector('.ws-thought.is-write .ws-thought-text').textContent).toBe('Ma arvan, et');
    fireEvent.change(field, { target: { value: 'ta peaks õppima.' } });
    expect(set).toHaveBeenCalledWith('th:1', 'ta peaks õppima.');
    expect(scoreDocument(doc([b]), { 'th:1': 'ta peaks õppima.' }).perBlock.th).toBeUndefined();
    const print = render(<Sheet doc={doc([b])} mode="print" answers={{ 'th:1': 'ta peaks õppima.' }} />);
    expect(card(print.container, 'th').querySelector('textarea').value).toBe('');
  });

  it('edits in place: a bubble’s text, „+ Lisa mull” up to six, ✎ and × on the sheet', () => {
    const b = { ...createBlock('thoughts'), id: 'th' };
    const source = editSource(b.data, 'bubbles.1.text');
    expect(source.value).toBe(b.data.bubbles[1].text);
    expect(source.write('Lähen kinno.')).toEqual({ path: ['bubbles', 1, 'text'], value: 'Lähen kinno.' });
    expect(addItemLabel(b)).toBe('Lisa mull');
    let full = b;
    for (let i = 0; i < 5; i += 1) full = addItem(full);
    expect(full.data.bubbles).toHaveLength(6);
    expect(full.data.bubbles[3]).toEqual({ text: 'Uus mõte.', write: false });
    expect(addItemLabel(full)).toBeNull();

    const onPatch = vi.fn();
    const { container } = render(<Sheet doc={doc([b])} mode="edit" selectedId="th" onPatch={onPatch} onAddItem={() => {}} />);
    const c = card(container, 'th');
    expect(c.querySelector('[data-edit="bubbles.0.text"]')).not.toBeNull();
    expect(c.querySelector('.ws-add').textContent).toBe('+ Lisa mull');
    fireEvent.click(c.querySelectorAll('.ws-thought-tools button[aria-pressed]')[2]);
    expect(onPatch).toHaveBeenLastCalledWith('th', { bubbles: [b.data.bubbles[0], b.data.bubbles[1], { ...b.data.bubbles[2], write: true }] });
    fireEvent.click(c.querySelector('[aria-label="Kustuta mull 1"]'));
    expect(onPatch).toHaveBeenLastCalledWith('th', { bubbles: b.data.bubbles.slice(1) });
    // two bubbles are the least: no × then
    const two = { ...b, data: { ...b.data, bubbles: b.data.bubbles.slice(0, 2) } };
    const r = render(<Sheet doc={doc([two])} mode="edit" selectedId="th" onPatch={onPatch} />);
    expect(card(r.container, 'th').querySelector('[aria-label^="Kustuta mull"]')).toBeNull();
  });

  it('goes to the learner whole (the ideas are the task)', () => {
    const b = { ...createBlock('thoughts'), id: 'th' };
    const copy = learnerSheet(doc([b]));
    expect(copy.blocks.find((x) => x.id === 'th').data.bubbles).toEqual(b.data.bubbles);
  });
});
