import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import LiveWorksheetView from './LiveWorksheetView.jsx';
import DocWorksheetPlayer from './DocWorksheetPlayer.jsx';
import { LiveRoomActionsContext } from './liveRoomActions.js';
import { AuthContext } from '../../app/AuthContext.jsx';
import { blockActions, defaultDue, stepAfterToggle, withoutBlockAnswers, singleBlockDoc } from './liveBlockMenu.js';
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
    expect(blockActions(worksheetDoc.blocks[1], { can }).map((a) => a.id)).toEqual(['homework', 'big', 'hide', 'timer', 'rule', 'next', 'clear', 'remove']);
    // a text block has no answers to clear and is not hidden step by step
    expect(blockActions(worksheetDoc.blocks[0], { can }).map((a) => a.id)).toEqual(['homework', 'big', 'timer', 'rule', 'next', 'remove']);
    expect(blockActions(worksheetDoc.blocks[1], { can, hidden: true }).find((a) => a.id === 'hide').label).toBe('Näita õpilasele');
    const done = blockActions(worksheetDoc.blocks[1], { can, done: true });
    expect(done.find((a) => a.id === 'clear').disabled).toBe(true);
    expect(done.some((a) => a.id === 'hide')).toBe(false);
    // outside a lesson room: no timer, no rule
    expect(blockActions(worksheetDoc.blocks[1], { can: { copy: true } }).map((a) => a.id)).toEqual(['homework', 'big', 'next']);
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
    expect(menu).toHaveTextContent('Peida õpilaselt');
    expect(menu).not.toHaveTextContent('Lisa sarnane');
    fireEvent.click(screen.getByRole('menuitem', { name: /Pane taimer/ }));
    expect(room.startTimer).toHaveBeenCalledWith(300000, 'Õige või vale?');

    fireEvent.contextMenu(card, { clientX: 40, clientY: 50 });
    fireEvent.click(await screen.findByRole('menuitem', { name: /Kopeeri järgmisse tundi/ }));
    await waitFor(() => expect(repository.copyWorksheetBlock).toHaveBeenCalledWith(expect.objectContaining({ blockId: 'tf', roomKey: 'prep_s1', invitationId: 'inv-1', user })));
    expect(repository.copyWorksheetBlock.mock.calls[0][0].source.id).toBe('as-1');
    await waitFor(() => expect(room.notify).toHaveBeenCalledWith('„Õige või vale?” on järgmise tunni tahvlil.'));

    fireEvent.contextMenu(card, { clientX: 40, clientY: 50 });
    fireEvent.click(await screen.findByRole('menuitem', { name: /Määra kodutööks/ }));
    fireEvent.change(screen.getByLabelText('Kodutöö tähtaeg'), { target: { value: '2026-12-20' } });
    fireEvent.click(screen.getByRole('button', { name: 'Määra kodutööks' }));
    await waitFor(() => expect(repository.copyWorksheetBlock).toHaveBeenLastCalledWith(expect.objectContaining({ blockId: 'tf', dueDate: '2026-12-20' })));
    expect(repository.copyWorksheetBlock.mock.lastCall[0].roomKey).toBeUndefined();
  });

  it('hides a task from the learner, clears its answers after asking, shows it big', async () => {
    const { repository, push } = repo();
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    const { container } = renderRoomSheet(repository, { invitationId: 'inv-1', studentId: 's1', startTimer: vi.fn(), notify: vi.fn() });
    push(assignment);
    const card = container.querySelector('.ws-page [data-block="tf"]');
    fireEvent.contextMenu(card);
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
