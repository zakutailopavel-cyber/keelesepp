import { act, cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import GroupRoom from './GroupRoom.jsx';

// The layered group lesson (owner 2026-12-21 „да, слои и для групповых уроков”): Kiht 1 „Tund” with „Praegu”, the group
// matrix and „Abiline” from the common errors; Kiht 3 „Lõpeta tund” with everyone's attendance. Invented names.
const wide = (matches) => { globalThis.matchMedia = vi.fn(() => ({ matches, addEventListener: () => {}, removeEventListener: () => {} })); };
beforeEach(() => wide(true));
afterEach(() => { cleanup(); delete globalThis.matchMedia; });

const doc = () => ({ meta: {}, blocks: [{ id: 'g', type: 'gaps', data: { title: 'Kuhu?', sentences: 'Ma lähen [poodi].\nTa läks [kooli].' } }] });
const copy = (id, studentId, answers) => ({ id, studentId, title: 'Kaupluses', phase: 'practice', status: 'in_progress', worksheetDoc: doc(), answers, liveRoomKey: 'room-1', liveOpenedAt: '2026-12-21T10:00:00Z' });
const sheets = {
  s1: [copy('a1', 's1', { 'g:0.0': 'poodi', 'g:1.0': 'kooli' })],
  s2: [copy('a2', 's2', { 'g:0.0': 'poes' })],
  s3: [copy('a3', 's3', { 'g:0.0': 'poes', 'g:1.0': 'kooli' })],
};
const room = { id: 'room-1', teacherUid: 't1', teacherName: 'Õpetaja', title: 'B1 · Kaupluses', status: 'open', memberUids: ['u1', 'u2', 'u3'],
  members: [{ studentId: 's1', studentUid: 'u1', studentName: 'Mari' }, { studentId: 's2', studentUid: 'u2', studentName: 'Jaan' }, { studentId: 's3', studentUid: 'u3', studentName: 'Anna' }] };
const service = {
  subscribe: (id, cb) => { cb(room); return () => {}; }, subscribeSignals: () => () => {}, sendSignal: vi.fn(async () => {}),
  heartbeat: vi.fn(async () => {}), subscribePresence: (id, cb) => { cb([]); return () => {}; }, close: vi.fn(async () => {}),
  subscribeMessages: (id, cb) => { cb([]); return () => {}; }, sendMessage: vi.fn(),
};
const makeBoard = () => ({ subscribePages: (s, cb) => { cb([]); return () => {}; }, subscribeElements: (s, p, cb) => { cb([]); return () => {}; }, add: vi.fn(async () => 'el-1'), update: vi.fn(), remove: vi.fn(), clear: vi.fn(), addPage: vi.fn(), addWorksheetPage: vi.fn(async () => 'pg') });
const homework = {
  subscribeRoomWorksheets: vi.fn(({ studentId }, cb) => { cb(sheets[studentId] || []); return () => {}; }),
  subscribeWorksheetAssignment: (id, cb) => { cb(Object.values(sheets).flat().find((item) => item.id === id)); return () => {}; },
};
const plan = { subscribe: (k, cb) => { cb(null); return () => {}; }, save: vi.fn(async () => {}) };
const quiet = { subscribe: (k, id, cb) => { cb?.(null, {}); return () => {}; }, subscribeAnswers: () => () => {}, subscribeMyAnswer: () => () => {}, subscribeKey: () => () => {}, set: async () => {} };
const recording = { subscribeTranscribers: (cb) => { cb([]); return () => {}; }, listForStudent: async () => [], subscribeForStudent: (q, cb) => { cb([]); return () => {}; } };
const teacher = { uid: 't1', displayName: 'Õpetaja' };

function renderRoom(extra = {}) {
  const board = makeBoard();
  const words = { addSheetErrors: vi.fn(async () => 1) };
  render(<GroupRoom roomId="room-1" role="teacher" user={teacher} service={service} boardService={board} library={{ list: async () => ({ curriculumLessons: [] }) }}
    homework={homework} wordsService={words} planService={plan} countdownService={quiet} pollService={quiet} recordingService={recording}
    gameService={{ subscribe: (id, cb) => { cb(null); return () => {}; } }} callOptions={{ turnService: null, mediaDevices: null }} {...extra} />);
  return { board, words };
}

describe('group room layers (teacher, desktop / tablet)', () => {
  it('Kiht 1: Praegu, the matrix of every member’s answers and one common error', async () => {
    renderRoom();
    const layer = await screen.findByRole('region', { name: 'Tund praegu' });
    expect(within(layer).getByLabelText(/^Praegu: /)).toBeInTheDocument();
    const matrix = within(layer).getByRole('region', { name: 'Rühma vastused' });
    expect(within(matrix).getByText('2/3 valmis')).toBeInTheDocument();
    expect(within(matrix).getByRole('img', { name: 'Mari, ülesanne 1: õige' })).toBeInTheDocument();
    expect(within(matrix).getByRole('img', { name: 'Jaan, ülesanne 1: paranda' })).toBeInTheDocument();
    const assist = within(layer).getByRole('region', { name: 'Abiline' });
    expect(within(assist).getByText(/2 õpilast eksisid samamoodi/)).toBeInTheDocument();
    expect(within(assist).getByText('Jaan, Anna')).toBeInTheDocument();
    expect(homework.subscribeRoomWorksheets).toHaveBeenCalledWith({ studentId: 's2', roomKey: 'room-1' }, expect.any(Function), expect.any(Function));
  });

  it('„Selgita kõigile” writes on the group board, „→ Nende Harjutasse” gives those two the card — only on click', async () => {
    const { board, words } = renderRoom();
    const assist = await screen.findByRole('region', { name: 'Abiline' });
    expect(board.add).not.toHaveBeenCalled();
    expect(words.addSheetErrors).not.toHaveBeenCalled();
    await act(async () => { fireEvent.click(within(assist).getByRole('button', { name: 'Selgita kõigile' })); });
    await waitFor(() => { expect(board.add).toHaveBeenCalledWith('room-1', null, expect.objectContaining({ type: 'note', text: 'Ülesanne 1: „poes” → „poodi”' }), teacher); });
    await act(async () => { fireEvent.click(within(assist).getByRole('button', { name: '→ Nende Harjutasse' })); });
    await waitFor(() => expect(words.addSheetErrors).toHaveBeenCalledTimes(2));
    expect(words.addSheetErrors).toHaveBeenCalledWith({ studentId: 's2', cards: [{ word: 'poodi', translation: 'Sinu lause: poes' }], user: teacher });
    expect(words.addSheetErrors).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's3' }));
  });

  it('Kiht 3: „Lõpeta tund” opens one screen with everyone’s attendance; the room closes only from there', async () => {
    renderRoom();
    await screen.findByRole('region', { name: 'Tund praegu' });
    fireEvent.click(screen.getByRole('button', { name: 'Lõpeta tund' }));
    const end = await screen.findByRole('region', { name: 'Tunni lõpp' });
    expect(service.close).not.toHaveBeenCalled();
    expect(within(end).getByText('2 · Kohalolu kõigile')).toBeInTheDocument();
    ['Mari', 'Jaan', 'Anna'].forEach((name) => expect(within(end).getAllByText(name).length).toBeGreaterThan(0));
    expect(within(end).getByRole('button', { name: 'Lõpeta tund kõigile' })).toBeInTheDocument();
  });

  it('the video is a small strip above „Praegu” (never over the sheet) and folds to „▸ Video”', async () => {
    const { container } = (() => { renderRoom(); return { container: document.body }; })();
    await screen.findByRole('region', { name: 'Tund praegu' });
    const dock = screen.getByRole('region', { name: 'Grupi video' });
    expect(dock.closest('.lg-right')).not.toBeNull();
    expect(container.querySelector('.lr-fw')).toBeNull();
    expect(dock.querySelectorAll('.lr-tile')).toHaveLength(4); // Sina + 3 members
    const toggle = within(dock).getByRole('button', { name: /Video \(4\)/ });
    fireEvent.click(toggle);
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(dock.querySelector('.lg-vdock__row')).not.toBeVisible();
  });

  it('a phone keeps the old group room (no layer)', async () => {
    wide(false);
    renderRoom();
    await screen.findByRole('region', { name: 'Grupitund' });
    expect(screen.queryByRole('region', { name: 'Tund praegu' })).toBeNull();
  });
});
