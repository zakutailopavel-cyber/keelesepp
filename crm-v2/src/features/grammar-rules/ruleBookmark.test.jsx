/* global setTimeout, process */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { vi } from 'vitest';
import BookmarkDialog from '../board/BookmarkDialog.jsx';
import StudentBoard from '../board/StudentBoard.jsx';
import { RULE_CHIP_SIZE, bookmarkElement, bookmarkEmpty, cleanGov, cleanRule, isRuleBookmark, isRuleChip, normalizeNote, notePatch, noteRecord } from '../board/bookmarkModel.js';
import RuleCard from './RuleCard.jsx';
import { ruleById } from './rules.js';

globalThis.PointerEvent = globalThis.PointerEvent || class PointerEvent extends globalThis.MouseEvent {};
globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

const anchor = { kind: 'word', quote: 'muuseumi', before: 'Külastan ', after: '.', sentence: 'Külastan muuseumi.', blockId: 't1', start: 9, end: 17 };
const gov = { verb: 'külastama', question: 'mida?', case: 'osastav' };

describe('rule bookmark model (2026-12-06)', () => {
  it('cleans the rule: catalogue by id (current title), own rule, unknown junk dropped', () => {
    expect(cleanRule({ id: 'lihtminevik', title: 'vale', extra: 1 })).toEqual({ id: 'lihtminevik', title: 'Lihtminevik' });
    expect(cleanRule({ id: 'oma', title: '  Minu   reegel ', text: 'Rida 1\r\nRida 2', image: 'javascript:alert(1)' })).toEqual({ id: 'oma', title: 'Minu reegel', text: 'Rida 1\nRida 2' });
    expect(cleanRule({ id: 'oma', title: 'X', text: '', image: 'https://cdn.example/a.png' })).toEqual({ id: 'oma', title: 'X', text: '', image: 'https://cdn.example/a.png' });
    expect(cleanRule({ id: 'oma', title: '', text: '' })).toBeNull();
    expect(cleanRule({ id: 'Bad Id!', title: 'x' })).toBeNull();
    expect(cleanRule({ id: 'kadunud', title: 'Vana' })).toEqual({ id: 'kadunud', title: 'Vana' });
    expect(cleanRule('lihtminevik')).toBeNull();
    expect(cleanRule({ id: 'oma', title: 'x'.repeat(500), text: 'y'.repeat(5000) })).toMatchObject({ title: 'x'.repeat(120), text: 'y'.repeat(600) });
  });

  it('cleans „Mis mõjutab?”: a verb and a question are needed', () => {
    expect(cleanGov({ ...gov, extra: 1 })).toEqual(gov);
    expect(cleanGov({ verb: 'külastama', question: '', case: 'osastav' })).toBeNull();
    expect(cleanGov(null)).toBeNull();
    expect(cleanGov({ verb: 'a'.repeat(99), question: 'b' }).verb).toHaveLength(60);
  });

  it('element, note record, patch and the stored note keep rule + gov; old bookmarks unchanged', () => {
    const element = bookmarkElement({ x: 1, y: 2, anchor, rule: { id: 'osastav-kogused', title: 'x' }, gov });
    expect(element).toMatchObject({ bookmark: true, w: 22, rule: { id: 'osastav-kogused', title: 'Osastav ja kogused' }, gov });
    expect(isRuleBookmark({ id: 'e', ...element })).toBe(true);
    expect(bookmarkElement({ rule: { id: 'sihitis' } }).gov).toEqual({}); // no „Mis mõjutab?” → {} (an edit clears it)
    const plain = bookmarkElement({ text: 'Kordan' });
    expect(plain).not.toHaveProperty('rule');
    expect(plain).not.toHaveProperty('gov');
    expect(noteRecord({ studentId: 's', rule: { id: 'sihitis' }, gov, anchor })).toMatchObject({ rule: { id: 'sihitis', title: 'Täissihitis ja osasihitis' }, gov });
    expect(noteRecord({ studentId: 's', text: 'x' })).not.toHaveProperty('rule');
    expect(notePatch({ text: '', rule: { id: 'sihitis' }, gov: null })).toMatchObject({ rule: { id: 'sihitis' }, gov: {} });
    expect(notePatch({ text: 'x' })).not.toHaveProperty('rule');
    expect(normalizeNote('n', { rule: { id: 'sihitis', title: 'x' }, gov })).toMatchObject({ rule: { id: 'sihitis' }, gov });
    expect(normalizeNote('n', {})).toMatchObject({ rule: null, gov: null });
    expect(bookmarkEmpty({ rule: { id: 'sihitis' } })).toBe(false);
    expect(bookmarkEmpty({ rule: { id: 'oma', title: '' } })).toBe(true);
  });
});

describe('BookmarkDialog „Reegel”', () => {
  it('only for the teacher (allowRule)', () => {
    render(<BookmarkDialog onSave={() => {}} onCancel={() => {}} />);
    expect(screen.queryByRole('button', { name: /Reegel/ })).toBeNull();
  });

  it('search, pick a rule, a verb fills question and case, save hands { rule, gov }', () => {
    const onSave = vi.fn();
    render(<BookmarkDialog allowRule anchor={anchor} onSave={onSave} onCancel={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Reegel/ }));
    const save = screen.getByRole('button', { name: 'Salvesta' });
    expect(save).toBeDisabled();
    fireEvent.change(screen.getByLabelText('Otsi reeglit'), { target: { value: '-nud' } });
    const list = screen.getByRole('listbox', { name: 'Reeglid' });
    const option = within(list).getByRole('option', { name: /Täisminevik/ });
    expect(option.querySelector('img')).toHaveAttribute('src', '/grammar-schemes/taisminevik.png');
    expect(within(list).queryByRole('option', { name: /Küsisõnad/ })).toBeNull();
    fireEvent.change(screen.getByLabelText('Otsi reeglit'), { target: { value: 'osastav' } });
    fireEvent.click(within(screen.getByRole('listbox', { name: 'Reeglid' })).getByRole('option', { name: /Osastav ja kogused/ }));
    expect(save).not.toBeDisabled();
    const verb = screen.getByLabelText('Tegusõna');
    fireEvent.focus(verb);
    fireEvent.change(verb, { target: { value: 'külas' } });
    fireEvent.click(within(screen.getByRole('listbox', { name: 'Tegusõnad' })).getByRole('option', { name: /külastama/ }));
    expect(screen.getByLabelText('Küsimus')).toHaveValue('mida?');
    expect(screen.getByLabelText('Kääne')).toHaveValue('osastav');
    fireEvent.click(save);
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ rule: { id: 'osastav-kogused', title: 'Osastav ja kogused' }, gov: { verb: 'külastama', question: 'mida?', case: 'osastav' } }));
  });

  it('„+ Oma reegel”: title and text on the bookmark itself', () => {
    const onSave = vi.fn();
    render(<BookmarkDialog allowRule onSave={onSave} onCancel={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Reegel/ }));
    fireEvent.click(screen.getByRole('button', { name: /Oma reegel/ }));
    fireEvent.change(screen.getByLabelText('Reegli pealkiri'), { target: { value: 'Sõna „kui” võrdluses' } });
    fireEvent.change(screen.getByLabelText('Reegli tekst'), { target: { value: 'suurem kui …' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    expect(onSave).toHaveBeenCalledWith(expect.objectContaining({ rule: { id: 'oma', title: 'Sõna „kui” võrdluses', text: 'suurem kui …' } }));
  });

  it('a rule bookmark opens on its „Reegel” tab only (it stays a rule bookmark)', () => {
    render(<BookmarkDialog allowRule initial={{ rule: { id: 'sihitis', title: 'x' }, gov }} onSave={() => {}} onCancel={() => {}} />);
    expect(screen.queryByRole('button', { name: /Käega/ })).toBeNull();
    expect(screen.getByRole('button', { name: /Reegel/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('option', { name: /Täissihitis/ })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByLabelText('Tegusõna')).toHaveValue('külastama');
  });
});

describe('RuleCard', () => {
  it('title, scheme (tap → full screen), text and „Mis mõjutab?” with the quote', () => {
    render(<RuleCard rule={{ id: 'kohakaanded', title: 'x' }} gov={gov} quote="muuseumi" onClose={() => {}} />);
    const card = screen.getByRole('dialog', { name: 'Reegel: Kohakäänded: kus? kuhu? kust?' });
    expect(card).toHaveTextContent('Kuus kohakäänet');
    expect(screen.getByLabelText('Mis mõjutab?')).toHaveTextContent('külastama + mida? → „muuseumi”osastav');
    fireEvent.click(screen.getByRole('button', { name: 'Ava skeem suurelt' }));
    const viewer = screen.getByRole('dialog', { name: 'Skeem: Kohakäänded: kus? kuhu? kust?' });
    expect(viewer.parentElement).toBe(document.body); // a portal: fixed over the whole screen
    expect(within(viewer).getByRole('img')).toHaveAttribute('src', '/grammar-schemes/kohakaanded.png');
    fireEvent.click(viewer);
    expect(screen.queryByRole('dialog', { name: /Skeem:/ })).toBeNull();
  });

  it('the big scheme closes with Escape and lies above the live room (2026-12-20: it opened under it)', () => {
    render(<RuleCard rule={{ id: 'kohakaanded', title: 'x' }} onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Ava skeem suurelt' }));
    expect(screen.getByRole('dialog', { name: /Skeem:/ })).toBeInTheDocument();
    fireEvent.keyDown(globalThis, { key: 'Escape' });
    expect(screen.queryByRole('dialog', { name: /Skeem:/ })).toBeNull();
    const zIndex = (file, selector) => Number(readFileSync(resolve(process.cwd(), file), 'utf8')
      .match(new RegExp(`\\${selector} \\{[^}]*z-index: (\\d+)`))[1]);
    expect(zIndex('src/features/grammar-rules/grammarRules.css', '.gr-viewer')).toBeGreaterThan(zIndex('src/features/live-classroom/liveRoom.css', '.lr'));
  });

  it('student order: „Mis mõjutab?” before the scheme, level chips only for the teacher (onEdit)', () => {
    const { unmount } = render(<RuleCard rule={{ id: 'kohakaanded' }} gov={gov} quote="muuseumi" onClose={() => {}} />);
    const gov1 = screen.getByLabelText('Mis mõjutab?');
    const scheme = screen.getByRole('button', { name: 'Ava skeem suurelt' });
    expect(gov1.compareDocumentPosition(scheme) & globalThis.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.queryByText('A2')).toBeNull();
    unmount();
    render(<RuleCard rule={{ id: 'kohakaanded' }} onEdit={() => {}} />);
    expect(screen.getByText('A2')).toBeInTheDocument();
  });

  it('a rule without a scheme shows its text only', () => {
    // since batch 6 (2026-12-08) every catalogue rule has a scheme: take one away for this test only
    const rule = ruleById('viiteselgus');
    const saved = rule.scheme;
    rule.scheme = null;
    try {
      render(<RuleCard rule={{ id: 'viiteselgus' }} inline />);
      expect(screen.queryByRole('button', { name: 'Ava skeem suurelt' })).toBeNull();
      expect(screen.getByRole('group', { name: 'Reegel: Viiteselgus ja asesõnad' })).toHaveTextContent('Oma/enda viitab alusele');
    } finally {
      rule.scheme = saved;
    }
  });
});

// the same in-memory board as bookmarkAnchor.ui.test.jsx
function fakeService(initial = {}) {
  const listeners = new Map();
  const data = { board: [], pages: initial.pages || [], ...Object.fromEntries(Object.entries(initial).filter(([key]) => key.startsWith('page:'))) };
  const keyOf = (pageId) => (pageId ? `page:${pageId}` : 'board');
  const emit = (key) => listeners.get(key)?.([...(data[key] || [])]);
  return {
    data,
    root: 'whiteboards',
    subscribePages: vi.fn((_s, onChange) => { onChange(data.pages); return () => {}; }),
    subscribeElements: vi.fn((_s, pageId, onChange) => { listeners.set(keyOf(pageId), onChange); onChange([...(data[keyOf(pageId)] || [])]); return () => listeners.delete(keyOf(pageId)); }),
    add: vi.fn(async (_s, pageId, element) => { const id = `new-${(data[keyOf(pageId)] || []).length + 1}`; data[keyOf(pageId)] = [...(data[keyOf(pageId)] || []), { id, ...element }]; emit(keyOf(pageId)); return id; }),
    update: vi.fn(async (_s, pageId, element, patch) => { data[keyOf(pageId)] = data[keyOf(pageId)].map((item) => (item.id === element.id ? { ...item, ...patch } : item)); emit(keyOf(pageId)); }),
    remove: vi.fn(async (_s, pageId, id) => { data[keyOf(pageId)] = data[keyOf(pageId)].filter((item) => item.id !== id); emit(keyOf(pageId)); }),
    clear: vi.fn(async () => 0),
    addPage: vi.fn(async () => 'pg-x'),
    renamePage: vi.fn(async () => {}),
  };
}
const student = { uid: 'stud-1', displayName: 'Õpilane', roles: ['student'] };
const teacher = { uid: 't1', displayName: 'Õpetaja', roles: ['teacher'] };
const reading = <div className="ws-page"><section data-block="t1"><p>Külastan muuseumi.</p></section></div>;
const sheetPage = { pages: [{ id: 'pg-a', title: 'Tööleht: Avasta' }] };
const flush = () => act(() => new Promise((resolve) => setTimeout(resolve, 20)));

describe('rule bookmark on the board', () => {
  it('the teacher selects a word → „Järjehoidja” → „Reegel” → saved on the board and in „Minu vead”', async () => {
    const service = fakeService(sheetPage);
    const noteService = { add: vi.fn(async () => 'note-1'), update: vi.fn(async () => {}) };
    render(<StudentBoard studentId="s-1" user={teacher} staff variant="room" service={service} noteService={noteService}
      worksheets={[{ id: 'as-1', title: 'Avasta', content: reading }]} initialPageId="pg-a" />);
    const text = (await screen.findByText('Külastan muuseumi.')).firstChild;
    const range = document.createRange();
    range.setStart(text, 9); range.setEnd(text, 17);
    window.getSelection().removeAllRanges(); window.getSelection().addRange(range);
    fireEvent.mouseUp(text.parentElement);
    await flush();
    fireEvent.click(screen.getByRole('button', { name: 'Järjehoidja' }));
    fireEvent.click(screen.getByRole('button', { name: /Reegel/ }));
    fireEvent.change(screen.getByLabelText('Otsi reeglit'), { target: { value: 'osastav' } });
    fireEvent.click(screen.getByRole('option', { name: /Osastav ja kogused/ }));
    fireEvent.change(screen.getByLabelText('Tegusõna'), { target: { value: 'külastama' } });
    fireEvent.change(screen.getByLabelText('Küsimus'), { target: { value: 'mida?' } });
    fireEvent.change(screen.getByLabelText('Kääne'), { target: { value: 'osastav' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Salvesta' })); });
    const rule = { id: 'osastav-kogused', title: 'Osastav ja kogused' };
    expect(noteService.add).toHaveBeenCalledWith(expect.objectContaining({ rule, gov, anchor: expect.objectContaining({ quote: 'muuseumi' }) }));
    await waitFor(() => expect(service.add).toHaveBeenCalledWith('s-1', 'pg-a', expect.objectContaining({ bookmark: true, rule, gov, noteId: 'note-1' }), teacher));
    expect(await screen.findByRole('button', { name: 'Reegel: Osastav ja kogused' })).toBeInTheDocument();
    window.getSelection().removeAllRanges();
  });

  it('the student taps the blue marker → the rule card with the quote; no „Muuda” for the teacher\'s bookmark', async () => {
    const element = { id: 'b-1', ...bookmarkElement({ x: 100, y: 40, anchor, rule: { id: 'osastav-kogused' }, gov }), byStaff: true };
    const service = fakeService({ ...sheetPage, 'page:pg-a': [element] });
    const { container } = render(<StudentBoard studentId="s-1" user={student} variant="room" service={service} noteService={{ add: vi.fn(), update: vi.fn() }}
      worksheets={[{ id: 'as-1', title: 'Avasta', content: reading }]} initialPageId="pg-a" />);
    const marker = await screen.findByRole('button', { name: 'Reegel: Osastav ja kogused' });
    expect(container.querySelector('.sb-anchor--rule')).not.toBeNull();
    expect(marker.querySelector('rect')).toHaveAttribute('fill', '#1f4fd8');
    fireEvent.pointerDown(marker, { button: 0 });
    const card = screen.getByRole('dialog', { name: 'Reegel: Osastav ja kogused' });
    expect(card).toHaveTextContent('Osastav vastab küsimusele keda? mida?');
    expect(within(card).getByLabelText('Mis mõjutab?')).toHaveTextContent('külastama + mida? → „muuseumi”');
    expect(within(card).queryByRole('button', { name: /Muuda/ })).toBeNull();
    expect(screen.queryByRole('dialog', { name: 'Järjehoidja' })).toBeNull();
    fireEvent.click(within(card).getByRole('button', { name: 'Sulge reegel' }));
    expect(screen.queryByRole('dialog', { name: /Reegel:/ })).toBeNull();
  });

  it('the teacher\'s card has „Muuda” → the bookmark sheet on „Reegel”', async () => {
    const element = { id: 'b-1', ...bookmarkElement({ x: 100, y: 40, anchor, rule: { id: 'osastav-kogused' }, gov }), byStaff: true };
    const service = fakeService({ ...sheetPage, 'page:pg-a': [element] });
    render(<StudentBoard studentId="s-1" user={teacher} staff variant="room" service={service} noteService={{ add: vi.fn(), update: vi.fn() }}
      worksheets={[{ id: 'as-1', title: 'Avasta', content: reading }]} initialPageId="pg-a" />);
    fireEvent.pointerDown(await screen.findByRole('button', { name: 'Reegel: Osastav ja kogused' }), { button: 0 });
    fireEvent.click(screen.getByRole('button', { name: /Muuda/ }));
    const dialog = screen.getByRole('dialog', { name: 'Järjehoidja' });
    expect(within(dialog).getByRole('button', { name: /Reegel/ })).toHaveAttribute('aria-pressed', 'true');
    expect(within(dialog).getByLabelText('Tegusõna')).toHaveValue('külastama');
  });

  it('a free rule bookmark (no quote) is a small chip, not a big empty note; „Ava” opens the rule card (2026-12-08)', async () => {
    const fresh = bookmarkElement({ x: 10, y: 20, rule: { id: 'osastav-kogused' } });
    expect(fresh).toMatchObject({ w: RULE_CHIP_SIZE.w, h: RULE_CHIP_SIZE.h });
    expect(isRuleChip(fresh)).toBe(true);
    expect(isRuleChip(bookmarkElement({ x: 10, y: 20, text: 'Vaata', rule: { id: 'osastav-kogused' } }))).toBe(false);
    expect(bookmarkElement({ x: 10, y: 20, text: 'Vaata', rule: { id: 'osastav-kogused' } }).h).toBe(170);
    // an older one stored at the big note size is drawn small too
    const element = { id: 'b-2', ...fresh, w: 220, h: 170, byStaff: true };
    const service = fakeService({ ...sheetPage, 'page:pg-a': [element] });
    const { container } = render(<StudentBoard studentId="s-1" user={student} variant="room" service={service} noteService={{ add: vi.fn(), update: vi.fn() }}
      worksheets={[{ id: 'as-1', title: 'Avasta', content: reading }]} initialPageId="pg-a" />);
    const open = await screen.findByRole('button', { name: 'Ava reegel: Osastav ja kogused' });
    expect(container.querySelector('.sb-note--bookmark')).toBeNull();
    expect(open.closest('foreignObject')).toHaveAttribute('height', String(RULE_CHIP_SIZE.h));
    fireEvent.pointerDown(open, { button: 0 });
    expect(screen.getByRole('dialog', { name: 'Reegel: Osastav ja kogused' })).toHaveTextContent('Osastav vastab küsimusele keda? mida?');
  });
});
