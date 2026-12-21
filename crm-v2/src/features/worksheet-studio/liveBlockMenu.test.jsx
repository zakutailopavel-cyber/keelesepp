import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import LiveWorksheetView from './LiveWorksheetView.jsx';
import DocWorksheetPlayer from './DocWorksheetPlayer.jsx';
import { LiveRoomActionsContext } from './liveRoomActions.js';
import { AuthContext } from '../../app/AuthContext.jsx';
import { blockActions, defaultDue, groupedActions, readAloudText, stepAfterToggle, textActions, withoutBlockAnswers, singleBlockDoc } from './liveBlockMenu.js';
import { duplicatedBlockDoc, isLockedKey, movedBlockDoc, toggledIds } from './liveBlockOps.js';
import { liveBlockMarks, useLiveReadAloud } from './liveBlockMarks.jsx';
import { renderHook } from '@testing-library/react';
import { zoomToBox } from '../board/boardModel.js';
import { SCHEMA } from './engine/schema.js';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

const worksheetDoc = {
  schema: SCHEMA, id: 'd', meta: { title: 'Minu päev' },
  blocks: [
    { id: 'intro', type: 'text', width: 'full', data: { title: 'Loe', text: 'Hommik on vaikne.' } },
    { id: 'tf', type: 'truefalse', width: 'half', tone: 'green', data: { title: 'Õige või vale?', statements: [{ text: 'Päeval on pime.', answer: 'false' }] } },
    { id: 'g', type: 'gaps', width: 'half', tone: 'blue', data: { title: 'Täienda', showBank: 'no', bank: '', sentences: 'Ma ärkan [hommikul].' } },
  ],
};
const user = { uid: 't1', displayName: 'Õpetaja Mari', roles: ['teacher'] };

function repo(extra = {}) {
  let push;
  const repository = {
    subscribeWorksheetAssignment: vi.fn((_id, onData) => { push = onData; return () => {}; }),
    setWorksheetLiveFocus: vi.fn().mockResolvedValue({}),
    setWorksheetLiveStep: vi.fn().mockResolvedValue({}),
    setWorksheetShown: vi.fn().mockResolvedValue([]),
    copyWorksheetBlock: vi.fn().mockResolvedValue({ id: 'new' }),
    clearWorksheetBlockAnswers: vi.fn().mockResolvedValue({}),
    removeWorksheetBlock: vi.fn().mockResolvedValue({}),
    ...extra,
  };
  return { repository, push: (value) => act(() => push(value)) };
}

function renderRoomSheet(repository, room) {
  return render(<AuthContext.Provider value={{ user }}><LiveRoomActionsContext.Provider value={room}>
    <LiveWorksheetView assignmentId="as-1" repository={repository} embedded board />
  </LiveRoomActionsContext.Provider></AuthContext.Provider>);
}

const assignment = { id: 'as-1', studentId: 's1', studentName: 'Jaan', lessonTitle: 'Minu päev', status: 'in_progress', answers: { 'tf:0': 'true', 'g:0': 'hommikul' }, worksheetDoc, liveRoomKey: 'inv-1' };

describe('the teacher\'s block menu: pure parts', () => {
  it('offers per block only what works there', () => {
    const can = { copy: true, step: true, timer: true, rule: true, clear: true, remove: true };
    expect(blockActions(worksheetDoc.blocks[1], { can }).map((a) => a.id)).toEqual(['big', 'timer', 'homework', 'hide', 'rule', 'next', 'clear', 'remove']);
    // a text block has no answers to clear and is not hidden step by step
    expect(blockActions(worksheetDoc.blocks[0], { can }).map((a) => a.id)).toEqual(['big', 'timer', 'homework', 'rule', 'next', 'remove']);
    expect(blockActions(worksheetDoc.blocks[1], { can, hidden: true }).find((a) => a.id === 'hide').label).toBe('Näita õpilasele');
    const done = blockActions(worksheetDoc.blocks[1], { can, done: true });
    expect(done.find((a) => a.id === 'clear').disabled).toBe(true);
    expect(done.some((a) => a.id === 'hide')).toBe(false);
    // outside a lesson room: no timer, no rule
    expect(blockActions(worksheetDoc.blocks[1], { can: { copy: true } }).map((a) => a.id)).toEqual(['big', 'homework', 'next']);
  });

  it('clears one block\'s answers only, copies one block, hides one task', () => {
    expect(withoutBlockAnswers({ 'tf:0': 'x', 'tf:error': 'y', 'g:0': 'z', 'tfx:0': 'k' }, ['tf'])).toEqual({ 'g:0': 'z', 'tfx:0': 'k' });
    expect(singleBlockDoc(worksheetDoc, 'g').blocks.map((b) => b.id)).toEqual(['g']);
    expect(singleBlockDoc(worksheetDoc, 'nope')).toBeNull();
    expect(stepAfterToggle({ doc: worksheetDoc, step: null, blockId: 'tf', hide: true })).toEqual({ on: true, open: ['g'] });
    expect(stepAfterToggle({ doc: worksheetDoc, step: { on: true, open: ['g'] }, blockId: 'tf', hide: false })).toEqual({ on: true, open: ['tf', 'g'] });
    expect(defaultDue(new Date(2026, 11, 28))).toBe('2027-01-04');
  });

  it('zooms the board to one task, centred', () => {
    const next = zoomToBox({ x: 0, y: 0, scale: 1 }, { left: 100, top: 200, width: 200, height: 100 }, 1000, 800);
    expect(next.scale).toBeCloseTo(2.2);
    // the task's middle (200, 250) lands in the middle of the stage
    expect(next.x + 200 * next.scale).toBeCloseTo(500);
    expect(next.y + 250 * next.scale).toBeCloseTo(400);
  });
});

describe('the teacher\'s block menu in the lesson room', () => {
  it('opens on a right-click on a task and runs timer, next lesson and homework', async () => {
    const { repository, push } = repo();
    const room = { invitationId: 'inv-1', studentId: 's1', startTimer: vi.fn(), notify: vi.fn() };
    const { container } = renderRoomSheet(repository, room);
    push(assignment);
    const card = container.querySelector('.ws-page [data-block="tf"]');
    fireEvent.contextMenu(card, { clientX: 40, clientY: 50 });
    const menu = await screen.findByRole('menu', { name: /Ülesanne/ });
    expect(menu).toHaveTextContent('Määra kodutööks…');
    expect(menu).toHaveTextContent('Näita suurelt mõlemale');
    expect(menu).toHaveTextContent('Veel');
    expect(menu).not.toHaveTextContent('Lisa sarnane');
    fireEvent.click(screen.getByRole('menuitem', { name: /Pane taimer/ }));
    expect(room.startTimer).toHaveBeenCalledWith(300000, 'Õige või vale?');

    fireEvent.contextMenu(card, { clientX: 40, clientY: 50 });
    fireEvent.click(await screen.findByRole('menuitem', { name: /Veel/ }));
    fireEvent.click(await screen.findByRole('menuitem', { name: /Kopeeri järgmisse tundi/ }));
    await waitFor(() => expect(repository.copyWorksheetBlock).toHaveBeenCalledWith(expect.objectContaining({ blockId: 'tf', roomKey: 'prep_s1', invitationId: 'inv-1', user })));
    expect(repository.copyWorksheetBlock.mock.calls[0][0].source.id).toBe('as-1');
    await waitFor(() => expect(room.notify).toHaveBeenCalledWith('„Õige või vale?” on järgmise tunni tahvlil.'));

    fireEvent.contextMenu(card, { clientX: 40, clientY: 50 });
    fireEvent.click(await screen.findByRole('menuitem', { name: /Määra kodutööks/ }));
    // a due date a week ahead: the field does not accept past days (min = today), a fixed date went stale on 2026-12-21
    const due = defaultDue();
    fireEvent.change(screen.getByLabelText('Kodutöö tähtaeg'), { target: { value: due } });
    fireEvent.click(screen.getByRole('button', { name: 'Määra kodutööks' }));
    await waitFor(() => expect(repository.copyWorksheetBlock).toHaveBeenLastCalledWith(expect.objectContaining({ blockId: 'tf', dueDate: due })));
    expect(repository.copyWorksheetBlock.mock.lastCall[0].roomKey).toBeUndefined();
  });

  it('hides a task from the learner, clears its answers after asking, shows it big', async () => {
    const { repository, push } = repo();
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    const { container } = renderRoomSheet(repository, { invitationId: 'inv-1', studentId: 's1', startTimer: vi.fn(), notify: vi.fn() });
    push(assignment);
    const card = container.querySelector('.ws-page [data-block="tf"]');
    fireEvent.contextMenu(card);
    fireEvent.click(await screen.findByRole('menuitem', { name: /Veel/ }));
    fireEvent.click(await screen.findByRole('menuitem', { name: /Peida õpilaselt/ }));
    await waitFor(() => expect(repository.setWorksheetLiveStep).toHaveBeenCalledWith({ assignmentId: 'as-1', on: true, open: ['g'] }));

    fireEvent.contextMenu(card);
    fireEvent.click(await screen.findByRole('menuitem', { name: /Tühjenda vastused/ }));
    await waitFor(() => expect(repository.clearWorksheetBlockAnswers).toHaveBeenCalledWith({ assignmentId: 'as-1', blockId: 'tf', user }));
    expect(confirm).toHaveBeenCalled();

    const zoomed = vi.fn();
    card.addEventListener('ws-zoom', zoomed);
    fireEvent.contextMenu(card);
    fireEvent.click(await screen.findByRole('menuitem', { name: /Näita suurelt/ }));
    await waitFor(() => expect(repository.setWorksheetLiveFocus).toHaveBeenCalledWith({ assignmentId: 'as-1', blockId: 'tf', big: true }));
    expect(zoomed).toHaveBeenCalled();
    confirm.mockRestore();
  });

  it('does nothing when the teacher says no to removing a task', async () => {
    const { repository, push } = repo();
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(false);
    const { container } = renderRoomSheet(repository, null);
    push(assignment);
    fireEvent.contextMenu(container.querySelector('.ws-page [data-block="g"]'));
    // outside a lesson room: no timer
    expect(screen.queryByRole('menuitem', { name: /Pane taimer/ })).toBeNull();
    fireEvent.click(await screen.findByRole('menuitem', { name: /Eemalda tänasest tunnist/ }));
    await waitFor(() => expect(confirm).toHaveBeenCalled());
    expect(repository.removeWorksheetBlock).not.toHaveBeenCalled();
    confirm.mockRestore();
  });

  it('the board\'s hand-over from its drawing layer opens the same menu', async () => {
    const { repository, push } = repo();
    const { container } = renderRoomSheet(repository, null);
    push(assignment);
    act(() => { container.querySelector('.ws-page [data-block="g"]').dispatchEvent(new globalThis.CustomEvent('ws-block-menu', { bubbles: true, detail: { x: 10, y: 10 } })); });
    expect(await screen.findByRole('menu', { name: 'Ülesanne: Täienda' })).toBeInTheDocument();
  });
});

describe('the learner\'s sheet', () => {
  it('keeps the browser menu on a right-click and drops a task\'s answers the teacher cleared', async () => {
    let push;
    const repository = {
      saveWorksheetDraft: vi.fn().mockResolvedValue({}), submitWorksheet: vi.fn(), saveSelfAssessment: vi.fn(), uploadRecording: vi.fn(),
      subscribeWorksheetAssignment: vi.fn((_id, onData) => { push = onData; return () => {}; }),
    };
    const learner = { uid: 'st', roles: ['student'] };
    const { container } = render(<AuthContext.Provider value={{ user: learner }}>
      <DocWorksheetPlayer assignment={{ ...assignment, status: 'in_progress' }} repository={repository} inline board />
    </AuthContext.Provider>);
    const card = container.querySelector('.ws-page [data-block="tf"]');
    const event = new globalThis.MouseEvent('contextmenu', { bubbles: true, cancelable: true });
    card.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(false);
    expect(screen.queryByRole('menu')).toBeNull();
    // the learner answers the true/false task, then the teacher clears it: the autosave no longer carries it
    fireEvent.click(container.querySelectorAll('.ws-page [data-block="tf"] .ws-tfbox')[1]);
    act(() => push({ ...assignment, answers: { 'g:0': 'hommikul' }, liveCleared: { blockIds: ['tf'], at: '2026-12-12T10:00:00Z' } }));
    await waitFor(() => expect(repository.saveWorksheetDraft).toHaveBeenCalled(), { timeout: 3000 });
    expect(repository.saveWorksheetDraft.mock.lastCall[0].answers).toEqual({ 'g:0': 'hommikul' });
  });
});

describe('more of the block menu (owner 2026-12-12 „добавь больше функций”): pure parts', () => {
  const all = { focus: true, copy: true, step: true, timer: true, rule: true, clear: true, remove: true, show: true, flag: true, read: true, errors: true, move: true, print: true };

  it('groups the actions (Tund · Õpilane · Leht · Ohtlik), the rare ones under „Veel ›”', () => {
    const actions = blockActions(worksheetDoc.blocks[1], { can: all, keyed: true, readable: true, mistakes: 1 });
    const main = groupedActions(actions);
    expect(main.map((g) => g.label)).toEqual(['Tund', 'Õpilane', 'Leht', 'Ohtlik']);
    expect(main.flatMap((g) => g.actions.map((a) => a.id))).toEqual(['spot', 'big', 'timer', 'answers', 'lock', 'note', 'homework', 'rule', 'clear', 'remove']);
    expect(groupedActions(actions, true).flatMap((g) => g.actions.map((a) => a.id))).toEqual(['read', 'hide', 'errors', 'repeat', 'up', 'down', 'duplicate', 'next', 'print']);
    // without the rule the Leht group still stands for „Veel ›”
    expect(groupedActions(actions.filter((a) => a.id !== 'rule'), false, { keep: 'sheet' }).map((g) => g.id)).toContain('sheet');
  });

  it('labels follow the task\'s state; impossible ones are disabled with a reason', () => {
    const block = worksheetDoc.blocks[1];
    const by = (state) => Object.fromEntries(blockActions(block, { can: all, keyed: true, readable: true, ...state }).map((a) => [a.id, a]));
    const on = by({ shown: true, locked: true, noted: true, repeat: true, first: true });
    expect(on.answers.label).toBe('Peida vastused');
    expect(on.lock.label).toBe('Ava vastamiseks');
    expect(on.note.label).toBe('Muuda märkust…');
    expect(on.repeat.label).toBe('Pole vaja korrata');
    expect(on.up.disabled).toBe(true);
    expect(on.errors).toMatchObject({ disabled: true, hint: 'vigu pole' });
    const done = by({ done: true, last: true });
    expect(done.answers).toBeUndefined();
    expect(done.lock).toBeUndefined();
    expect(done.duplicate.disabled).toBe(true);
    // a task without right answers offers no „Näita õiged vastused”; a text block is never locked
    expect(by({ keyed: false }).answers).toBeUndefined();
    expect(blockActions(worksheetDoc.blocks[0], { can: all }).some((a) => a.id === 'lock')).toBe(false);
  });

  it('moves, duplicates, locks and reads a task without its answers', () => {
    expect(movedBlockDoc(worksheetDoc, 'g', 'up').blocks.map((b) => b.id)).toEqual(['intro', 'g', 'tf']);
    expect(movedBlockDoc(worksheetDoc, 'g', 'down')).toBeNull();
    const copy = duplicatedBlockDoc(worksheetDoc, 'tf', 'x');
    expect(copy.id).toBe('tf-kx');
    expect(copy.doc.blocks.map((b) => b.id)).toEqual(['intro', 'tf', 'tf-kx', 'g']);
    expect(duplicatedBlockDoc(copy.doc, 'tf', 'x').id).toBe('tf-kx2');
    expect(toggledIds(['a'], 'b', true)).toEqual(['a', 'b']);
    expect(toggledIds(['a', 'b'], 'a', false)).toEqual(['b']);
    expect(isLockedKey('tf:0', ['tf'])).toBe(true);
    expect(isLockedKey('tfx:0', ['tf'])).toBe(false);
    expect(readAloudText(worksheetDoc.blocks[2])).toBe('Täienda. Ma ärkan ….');
    expect(readAloudText(worksheetDoc.blocks[1])).toBe('Õige või vale?. Päeval on pime.');
    expect(textActions({ can: { translate: true, words: true, rule: true, highlight: true }, words: 1 }).map((a) => a.id)).toEqual(['translate', 'word', 'textRule', 'highlight', 'copy']);
    expect(textActions({ can: { words: true }, words: 9 }).map((a) => a.id)).toEqual(['copy']);
  });

  it('marks the learner\'s sheet: spot dims the others, a lock and a note sit on the task', () => {
    const marks = liveBlockMarks({ doc: worksheetDoc, focusId: 'g', spot: true, locked: ['tf'], notes: { g: { text: 'Mõtle ajale.' }, gone: { text: 'x' } } });
    expect(marks.classes).toEqual({ intro: 'is-live-dim', tf: 'is-live-dim is-live-locked' });
    expect(Object.keys(marks.badges)).toEqual(['tf', 'g']);
    expect(liveBlockMarks({ doc: worksheetDoc, focusId: 'g' })).toEqual({ classes: null, badges: null });
  });

  it('reads a task aloud once per new request, not the one there when the sheet opened', () => {
    const play = vi.fn();
    const { result } = renderHook(() => useLiveReadAloud({ blockId: 'g', at: 'old' }, play));
    result.current({ blockId: 'g', at: 'old' }, worksheetDoc);
    expect(play).not.toHaveBeenCalled();
    result.current({ blockId: 'g', at: 'new' }, worksheetDoc);
    result.current({ blockId: 'g', at: 'new' }, worksheetDoc);
    expect(play).toHaveBeenCalledTimes(1);
    expect(play).toHaveBeenCalledWith('Täienda. Ma ärkan ….');
  });
});

describe('more of the block menu in the lesson room', () => {
  const more = () => repo({
    setWorksheetBlockFlag: vi.fn().mockResolvedValue({}),
    readWorksheetBlockAloud: vi.fn().mockResolvedValue({}),
    moveWorksheetBlock: vi.fn().mockResolvedValue({}),
    duplicateWorksheetBlock: vi.fn().mockResolvedValue({}),
    saveSubmissionAnnotations: vi.fn().mockResolvedValue({}),
  });
  const room = () => ({ invitationId: 'inv-1', studentId: 's1', startTimer: vi.fn(), notify: vi.fn() });
  const openOn = async (container, id) => {
    fireEvent.contextMenu(container.querySelector(`.ws-page [data-block="${id}"]`), { clientX: 40, clientY: 50 });
    return screen.findByRole('menu', { name: /Ülesanne/ });
  };

  it('focus, right answers, lock, a note and the mark for repetition', async () => {
    const { repository, push } = more();
    const { container } = renderRoomSheet(repository, room());
    push(assignment);
    const menu = await openOn(container, 'tf');
    for (const label of ['Tund', 'Õpilane', 'Leht', 'Ohtlik']) expect(menu).toHaveTextContent(label);
    fireEvent.click(screen.getByRole('menuitem', { name: /Fookus siia/ }));
    await waitFor(() => expect(repository.setWorksheetLiveFocus).toHaveBeenCalledWith({ assignmentId: 'as-1', blockId: 'tf', spot: true }));

    await openOn(container, 'tf');
    fireEvent.click(screen.getByRole('menuitem', { name: /Näita õiged vastused/ }));
    await waitFor(() => expect(repository.setWorksheetShown).toHaveBeenCalledWith({ assignmentId: 'as-1', shown: ['tf'], change: { blockIds: ['tf'], on: true }, user }));

    await openOn(container, 'tf');
    fireEvent.click(screen.getByRole('menuitem', { name: /Lukusta vastamiseks/ }));
    await waitFor(() => expect(repository.setWorksheetBlockFlag).toHaveBeenCalledWith({ assignmentId: 'as-1', blockId: 'tf', flag: 'lock', on: true, user }));

    await openOn(container, 'tf');
    fireEvent.click(screen.getByRole('menuitem', { name: /Lisa märkus õpilasele/ }));
    fireEvent.change(screen.getByLabelText('Märkus õpilasele'), { target: { value: 'Loe lause uuesti.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(repository.setWorksheetBlockFlag).toHaveBeenLastCalledWith({ assignmentId: 'as-1', blockId: 'tf', flag: 'note', on: true, text: 'Loe lause uuesti.', user }));

    await openOn(container, 'tf');
    fireEvent.click(screen.getByRole('menuitem', { name: /Veel/ }));
    fireEvent.click(await screen.findByRole('menuitem', { name: /Märgi kordamiseks/ }));
    await waitFor(() => expect(repository.setWorksheetBlockFlag).toHaveBeenLastCalledWith(expect.objectContaining({ blockId: 'tf', flag: 'repeat', on: true })));

    // the stored state turns the labels and shows the teacher's own badges on the sheet
    push({ ...assignment, liveShown: ['tf'], liveLocked: ['tf'], liveNotes: { tf: { text: 'Loe lause uuesti.' } }, liveRepeat: { tf: { at: 'x' } } });
    expect(container.querySelector('.ws-page [data-block="tf"]')).toHaveTextContent('⭐ Kordamiseks');
    await openOn(container, 'tf');
    expect(screen.getByRole('menuitem', { name: /Peida vastused/ })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Ava vastamiseks/ })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /Muuda märkust/ })).toBeInTheDocument();
  });

  it('reads aloud, moves, duplicates and prints only this task', async () => {
    const { repository, push } = more();
    const print = vi.spyOn(globalThis, 'print').mockImplementation(() => {});
    const { container } = renderRoomSheet(repository, room());
    push(assignment);
    const veel = async (label) => {
      await openOn(container, 'tf');
      fireEvent.click(screen.getByRole('menuitem', { name: /Veel/ }));
      fireEvent.click(await screen.findByRole('menuitem', { name: label }));
    };
    await veel(/Loe ette/);
    await waitFor(() => expect(repository.readWorksheetBlockAloud).toHaveBeenCalledWith({ assignmentId: 'as-1', blockId: 'tf' }));
    await veel(/Liiguta üles/);
    await waitFor(() => expect(repository.moveWorksheetBlock).toHaveBeenCalledWith({ assignmentId: 'as-1', blockId: 'tf', dir: 'up' }));
    await veel(/Dubleeri plokk/);
    await waitFor(() => expect(repository.duplicateWorksheetBlock).toHaveBeenCalledWith(expect.objectContaining({ assignmentId: 'as-1', blockId: 'tf' })));
    await veel(/Prindi see ülesanne/);
    await waitFor(() => expect(print).toHaveBeenCalled());
    const copy = document.querySelector('.lbm-print');
    expect([...new Set([...copy.querySelectorAll('[data-block]')].map((el) => el.dataset.block))]).toEqual(['tf']);
    expect(document.body.classList.contains('lbm-printing')).toBe(true);
    act(() => { globalThis.dispatchEvent(new globalThis.Event('afterprint')); });
    await waitFor(() => expect(document.querySelector('.lbm-print')).toBeNull());
    print.mockRestore();
  });

  it('a task\'s wrong answers go to the student\'s „Minu vead”', async () => {
    const { repository, push } = more();
    const words = { add: vi.fn(), listForStudent: vi.fn().mockResolvedValue([]), addSheetErrors: vi.fn().mockResolvedValue(1) };
    const tools = { lookupWord: vi.fn(), translate: vi.fn(), wordForms: vi.fn() };
    const sheetDoc = { ...worksheetDoc, blocks: [...worksheetDoc.blocks, { id: 'w', type: 'gaps', width: 'full', data: { title: 'Lõpeta', showBank: 'no', bank: '', sentences: 'Ma lähen [koju bussiga täna].' } }] };
    const { container } = render(<AuthContext.Provider value={{ user }}><LiveRoomActionsContext.Provider value={room()}>
      <LiveWorksheetView assignmentId="as-1" repository={repository} embedded board wordServices={{ tools, words }} />
    </LiveRoomActionsContext.Provider></AuthContext.Provider>);
    push({ ...assignment, worksheetDoc: sheetDoc, answers: { ...assignment.answers, 'w:0.0': 'kodus' } });
    await openOn(container, 'w');
    fireEvent.click(screen.getByRole('menuitem', { name: /Veel/ }));
    fireEvent.click(await screen.findByRole('menuitem', { name: /Lisa õpilase vigade hulka/ }));
    await waitFor(() => expect(words.addSheetErrors).toHaveBeenCalledWith({ studentId: 's1', cards: [expect.objectContaining({ word: expect.stringContaining('koju bussiga täna') })], user }));
  });

  it('a right-click on selected text: translate in the menu, highlight on the sheet', async () => {
    const { repository, push } = more();
    const tools = { lookupWord: vi.fn(), translate: vi.fn().mockResolvedValue('утро тихое'), wordForms: vi.fn() };
    const words = { add: vi.fn(), listForStudent: vi.fn().mockResolvedValue([]) };
    const { container } = render(<AuthContext.Provider value={{ user }}><LiveRoomActionsContext.Provider value={room()}>
      <LiveWorksheetView assignmentId="as-1" repository={repository} embedded board wordServices={{ tools, words }} />
    </LiveRoomActionsContext.Provider></AuthContext.Provider>);
    push(assignment);
    const select = () => {
      const card = container.querySelector('.ws-page [data-block="intro"]');
      const walker = document.createTreeWalker(card, 4);
      let node = walker.nextNode();
      while (node && !node.data.includes('Hommik')) node = walker.nextNode();
      const range = document.createRange();
      range.setStart(node, node.data.indexOf('Hommik'));
      range.setEnd(node, node.data.indexOf('Hommik') + 'Hommik on vaikne'.length);
      globalThis.getSelection().removeAllRanges();
      globalThis.getSelection().addRange(range);
      return card;
    };
    const card = select();
    fireEvent.contextMenu(card, { clientX: 30, clientY: 30 });
    expect(await screen.findByRole('menu', { name: /Hommik on vaikne/ })).toHaveTextContent('Valitud tekst');
    fireEvent.click(screen.getByRole('menuitem', { name: /Tõlgi/ }));
    expect(await screen.findByText('ru: утро тихое')).toBeInTheDocument();
    expect(tools.translate).toHaveBeenCalledWith({ text: 'Hommik on vaikne', src: 'et', tgt: 'ru' });
    fireEvent.click(screen.getByRole('menuitem', { name: /Tõsta esile/ }));
    await waitFor(() => expect(repository.saveSubmissionAnnotations).toHaveBeenCalled());
    const [mark] = repository.saveSubmissionAnnotations.mock.calls[0][0].annotations;
    expect(mark).toMatchObject({ kind: 'text', blockId: 'intro', selectedText: 'Hommik on vaikne', color: 'note' });
    expect(mark.end - mark.start).toBe('Hommik on vaikne'.length);
    // Shift keeps the browser's own menu
    select();
    const shifted = new globalThis.MouseEvent('contextmenu', { bubbles: true, cancelable: true, shiftKey: true });
    card.dispatchEvent(shifted);
    expect(shifted.defaultPrevented).toBe(false);
  });
});

describe('the learner\'s sheet in the lesson: lock, note, focus', () => {
  it('a locked task takes no answers; the note and the dimming show', async () => {
    let push;
    const repository = {
      saveWorksheetDraft: vi.fn().mockResolvedValue({}), submitWorksheet: vi.fn(), saveSelfAssessment: vi.fn(), uploadRecording: vi.fn(),
      subscribeWorksheetAssignment: vi.fn((_id, onData) => { push = onData; return () => {}; }),
    };
    const { container } = render(<AuthContext.Provider value={{ user: { uid: 'st', roles: ['student'] } }}>
      <DocWorksheetPlayer assignment={{ ...assignment, answers: {}, status: 'in_progress' }} repository={repository} inline board />
    </AuthContext.Provider>);
    act(() => push({ ...assignment, answers: {}, liveLocked: ['tf'], liveNotes: { g: { text: 'Mõtle ajale.' } }, liveFocus: { blockId: 'g', spot: true, at: 'x' } }));
    const tf = container.querySelector('.ws-page [data-block="tf"]');
    expect(tf.className).toContain('is-live-locked');
    expect(tf.className).toContain('is-live-dim');
    expect(tf).toHaveTextContent('Õpetaja avab selle ülesande');
    expect(container.querySelector('.ws-page [data-block="g"]')).toHaveTextContent('Õpetaja: Mõtle ajale.');
    fireEvent.click(tf.querySelectorAll('.ws-tfbox')[1]);
    await new Promise((resolve) => { globalThis.setTimeout(resolve, 900); });
    expect(repository.saveWorksheetDraft).not.toHaveBeenCalled();
    // opened again: the task takes the answer
    act(() => push({ ...assignment, answers: {}, liveLocked: [] }));
    fireEvent.click(container.querySelectorAll('.ws-page [data-block="tf"] .ws-tfbox')[1]);
    await waitFor(() => expect(repository.saveWorksheetDraft).toHaveBeenCalled(), { timeout: 3000 });
    expect(repository.saveWorksheetDraft.mock.lastCall[0].answers).toHaveProperty('tf:0');
  });
});
