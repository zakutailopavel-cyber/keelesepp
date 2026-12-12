import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import BoardPage from './BoardPage.jsx';
import StudentBoard from './StudentBoard.jsx';
import { assignmentPageTitles, sheetForPage, worksheetPageId, worksheetPageTitle, sheetBoardTitle, textBox, textBoxOf, TEXT_MAX_WIDTH, arrowHead, clampPoint, clampView, fitPage, fitView, movable, pageBounds, screenToWorld, shapeFromDrag, zoomAt, wheelView, pinchView, backgroundOf, boardTool, copyData, growBounds, isMarker, markerColor, movePatch, resizePatch, scrollbarFor, scrollView, teacherMaterial, touchesBox, unionBounds, focusShift } from './boardModel.js';

globalThis.PointerEvent = globalThis.PointerEvent || class PointerEvent extends globalThis.MouseEvent {};

function fakeService(initial = {}) {
  const listeners = new Map();
  const data = { board: [...(initial.board || [])], pages: initial.pages || [], ...Object.fromEntries(Object.entries(initial).filter(([key]) => key.startsWith('page:'))) };
  const emit = (key) => listeners.get(key)?.([...(data[key] || [])]);
  const keyOf = (pageId) => (pageId ? `page:${pageId}` : 'board');
  return {
    data,
    subscribePages: vi.fn((_studentId, onChange) => { onChange(data.pages); return () => {}; }),
    subscribeElements: vi.fn((_studentId, pageId, onChange) => { listeners.set(keyOf(pageId), onChange); onChange([...(data[keyOf(pageId)] || [])]); return () => listeners.delete(keyOf(pageId)); }),
    add: vi.fn(async (_studentId, pageId, element) => { const id = `new-${(data[keyOf(pageId)] || []).length + 1}`; data[keyOf(pageId)] = [...(data[keyOf(pageId)] || []), { id, ...element, revision: 1 }]; emit(keyOf(pageId)); return id; }),
    update: vi.fn(async (_studentId, pageId, element, patch) => { data[keyOf(pageId)] = data[keyOf(pageId)].map((item) => (item.id === element.id ? { ...item, ...patch } : item)); emit(keyOf(pageId)); }),
    remove: vi.fn(async (_studentId, pageId, id) => { data[keyOf(pageId)] = data[keyOf(pageId)].filter((item) => item.id !== id); emit(keyOf(pageId)); }),
    clear: vi.fn(async () => 0),
    addPage: vi.fn(async (_studentId, title) => { const id = `pg-${data.pages.length + 1}`; data.pages = [...data.pages, { id, title }]; return id; }),
    renamePage: vi.fn(async () => {}),
  };
}

const user = { uid: 'stud-1', displayName: 'Mari', roles: ['student'] };

describe('board geometry', () => {
  it('converts screen points, zooms around the cursor and fits the content', () => {
    expect(screenToWorld({ x: 110, y: 60 }, { x: 10, y: 10, scale: 2 })).toEqual({ x: 50, y: 25 });
    const zoomed = zoomAt({ x: 0, y: 0, scale: 1 }, 2, { x: 100, y: 100 });
    expect(screenToWorld({ x: 100, y: 100 }, zoomed)).toEqual({ x: 100, y: 100 });
    expect(zoomAt({ x: 0, y: 0, scale: 3 }, 2, { x: 0, y: 0 }).scale).toBe(3);
    expect(fitView([], 800, 600)).toEqual({ x: 0, y: 0, scale: 1 });
    expect(fitView([{ type: 'note', x: 2000, y: 1000, w: 180, h: 140 }], 800, 600).scale).toBe(1);
    expect(fitView([{ type: 'stroke', points: [{ x: 0, y: 0 }, { x: 4000, y: 100 }] }], 840, 600).scale).toBe(0.2);
  });

  it('keeps rectangles positive and arrows directed', () => {
    expect(shapeFromDrag('rect', { x: 50, y: 50 }, { x: 10, y: 20 })).toEqual({ x: 10, y: 20, w: 40, h: 30 });
    expect(shapeFromDrag('arrow', { x: 50, y: 50 }, { x: 10, y: 20 })).toEqual({ x: 50, y: 50, w: -40, h: -30 });
    expect(arrowHead({ x: 0, y: 0, w: 100, h: 0 })).toContain('100,0');
    expect(movable({ type: 'stroke' })).toBe(true);
    expect(movable({ type: 'image', locked: true })).toBe(false);
    expect(movable({ type: 'note' })).toBe(true);
  });
});

describe('StudentBoard', () => {
  it('a trackpad pinch zooms the board, not the whole page', () => {
    const { container } = render(<StudentBoard studentId="s-1" user={user} service={fakeService({ board: [] })} />);
    const stage = container.querySelector('.sb-stage');
    const pinch = new globalThis.WheelEvent('wheel', { deltaY: -10, ctrlKey: true, bubbles: true, cancelable: true });
    stage.dispatchEvent(pinch);
    expect(pinch.defaultPrevented).toBe(true);
    const scroll = new globalThis.WheelEvent('wheel', { deltaY: 10, bubbles: true, cancelable: true });
    container.querySelector('.sb-stage').dispatchEvent(scroll);
  });

  it('shows what was drawn in CRM v1: strokes, shapes, notes, text, images and PDFs', () => {
    const service = fakeService({ board: [
      { id: 's1', type: 'stroke', points: [{ x: 1, y: 1 }, { x: 20, y: 20 }], color: '#1C2B3A', strokeWidth: 4 },
      { id: 'r1', type: 'shape', shape: 'rect', x: 10, y: 10, w: 50, h: 30, color: '#C9882A', strokeWidth: 3 },
      { id: 'n1', type: 'note', x: 100, y: 100, w: 180, h: 140, text: 'Sõnad: kass, koer', color: '#FEF3C7' },
      { id: 't1', type: 'text', x: 300, y: 20, w: 220, h: 40, text: 'Tere!', color: '#1C2B3A', fontSize: 18 },
      { id: 'i1', type: 'image', x: 400, y: 200, w: 200, h: 150, url: 'https://example.com/a.jpg', locked: true },
      { id: 'p1', type: 'pdf', x: 0, y: 400, w: 200, h: 100, url: 'https://example.com/a.pdf', name: 'Tööleht.pdf' },
    ] });
    const { container } = render(<StudentBoard studentId="s-1" user={user} service={service} />);
    expect(container.querySelector('[data-element-id="s1"]').tagName.toLowerCase()).toBe('path');
    expect(container.querySelector('rect[data-element-id="r1"]')).toBeTruthy();
    expect(screen.getByText('Sõnad: kass, koer')).toBeInTheDocument();
    expect(screen.getByText('Tere!')).toBeInTheDocument();
    expect(container.querySelector('image[data-element-id="i1"]').getAttribute('href')).toBe('https://example.com/a.jpg');
    expect(screen.getByRole('link', { name: 'Ava PDF' })).toHaveAttribute('href', 'https://example.com/a.pdf');
    expect(screen.getByText('Sünkroonitud')).toBeInTheDocument();
  });

  it('adds a sticky note, writes in it and erases only unlocked elements', async () => {
    const service = fakeService({ board: [{ id: 'i1', type: 'image', x: 400, y: 200, w: 200, h: 150, url: 'https://example.com/a.jpg', locked: true }] });
    const { container } = render(<StudentBoard studentId="s-1" user={user} service={service} />);
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    fireEvent.click(screen.getByRole('button', { name: 'Märkmepaber' }));
    await act(async () => { fireEvent.pointerDown(svg, { clientX: 50, clientY: 60, button: 0 }); });
    await waitFor(() => expect(service.add).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ type: 'note', x: 50, y: 60, w: 180, h: 140, text: '' }), user));
    const editor = await screen.findByLabelText('Märkmepaberi tekst');
    fireEvent.change(editor, { target: { value: 'Õpi sõnad' } });
    fireEvent.blur(editor);
    await waitFor(() => expect(service.update).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ id: 'new-2' }), { text: 'Õpi sõnad' }, user));

    fireEvent.click(screen.getByRole('button', { name: 'Kustutaja' }));
    fireEvent.pointerDown(container.querySelector('image[data-element-id="i1"]'), { clientX: 410, clientY: 210, button: 0 });
    expect(await screen.findByRole('alert')).toHaveTextContent('lukus');
    expect(service.remove).not.toHaveBeenCalled();
    fireEvent.pointerDown(container.querySelector('[data-element-id="new-2"]'), { clientX: 60, clientY: 70, button: 0 });
    await waitFor(() => expect(service.remove).toHaveBeenCalledWith('s-1', null, 'new-2'));
  });

  it('a quick second tap of the eraser does not delete the same element again', async () => {
    const service = fakeService({ board: [{ id: 'n1', type: 'shape', shape: 'rect', x: 10, y: 10, w: 50, h: 30, color: '#1C2B3A', strokeWidth: 3 }] });
    let finish;
    service.remove.mockImplementation(() => new Promise((resolve) => { finish = resolve; }));
    const { container } = render(<StudentBoard studentId="s-1" user={user} service={service} />);
    fireEvent.click(screen.getByRole('button', { name: 'Kustutaja' }));
    const target = container.querySelector('[data-element-id="n1"]');
    fireEvent.pointerDown(target, { clientX: 20, clientY: 20, button: 0 });
    fireEvent.pointerDown(target, { clientX: 20, clientY: 20, button: 0 });
    expect(service.remove).toHaveBeenCalledTimes(1);
    await act(async () => { finish(); });
  });

  it("a student's eraser leaves the teacher's unlocked image; the teacher can erase it", async () => {
    const board = [{ id: 'i1', type: 'image', x: 400, y: 200, w: 200, h: 150, url: 'https://example.com/a.jpg', locked: false }];
    const service = fakeService({ board });
    const view = render(<StudentBoard studentId="s-1" user={user} staff={false} service={service} />);
    fireEvent.click(screen.getByRole('button', { name: 'Kustutaja' }));
    fireEvent.pointerDown(view.container.querySelector('image[data-element-id="i1"]'), { clientX: 410, clientY: 210, button: 0 });
    expect(await screen.findByRole('alert')).toHaveTextContent('ainult õpetaja');
    expect(service.remove).not.toHaveBeenCalled();
    view.unmount();

    const teacherView = render(<StudentBoard studentId="s-1" user={user} staff service={service} />);
    fireEvent.click(screen.getByRole('button', { name: 'Kustutaja' }));
    fireEvent.pointerDown(teacherView.container.querySelector('image[data-element-id="i1"]'), { clientX: 410, clientY: 210, button: 0 });
    await waitFor(() => expect(service.remove).toHaveBeenCalledWith('s-1', null, 'i1'));
  });

  it('opens straight on a lesson page when the lesson row asks for it', () => {
    const service = fakeService({ pages: [{ id: 'pg1', title: 'Tund 3', order: 1 }], 'page:pg1': [{ id: 'x1', type: 'text', x: 0, y: 0, w: 200, h: 40, text: 'Lehe tekst', color: '#000', fontSize: 18 }] });
    render(<StudentBoard studentId="s-1" user={user} staff service={service} initialPageId="pg1" />);
    expect(screen.getByRole('tab', { name: 'Tund 3' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('Lehe tekst')).toBeInTheDocument();
  });

  it('edits an existing text: the text tool or a double click opens it, and the font and size change that text', async () => {
    const service = fakeService({ board: [{ id: 't1', type: 'text', x: 100, y: 100, w: 260, h: 44, text: 'Tere', color: '#111827', fontSize: 18, revision: 1 }] });
    render(<StudentBoard studentId="s-1" user={user} service={service} />);
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    fireEvent.click(screen.getByRole('button', { name: 'Tekst' }));
    await act(async () => { fireEvent.pointerDown(svg, { clientX: 120, clientY: 110, button: 0 }); });
    const editor = await screen.findByRole('textbox', { name: 'Tekst' });
    expect(service.add).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Käsikiri' }));
    await waitFor(() => expect(service.update).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ id: 't1' }), expect.objectContaining({ fontFamily: 'hand' }), user));
    // the text editor is rich (contenteditable): what is typed is read back from its content
    editor.textContent = 'Tere hommikust\nKuidas läheb?';
    fireEvent.input(editor);
    fireEvent.blur(editor);
    await waitFor(() => expect(service.update).toHaveBeenLastCalledWith('s-1', null, expect.objectContaining({ id: 't1' }), expect.objectContaining({ text: 'Tere hommikust\nKuidas läheb?', h: expect.any(Number) }), user));
    expect(service.update.mock.calls.at(-1)[3].h).toBeGreaterThan(44);

    fireEvent.click(screen.getByRole('button', { name: 'Vali ja täida' }));
    fireEvent.doubleClick(svg, { clientX: 120, clientY: 110 });
    expect((await screen.findByRole('textbox', { name: 'Tekst' })).textContent).toBe('Tere hommikust\nKuidas läheb?');
  });

  it('writes new text in the chosen font and leaves the default font off the element', async () => {
    const service = fakeService();
    render(<StudentBoard studentId="s-1" user={user} service={service} />);
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    fireEvent.click(screen.getByRole('button', { name: 'Tekst' }));
    await act(async () => { fireEvent.pointerDown(svg, { clientX: 50, clientY: 60, button: 0 }); });
    await waitFor(() => expect(service.add).toHaveBeenCalled());
    expect(service.add.mock.calls[0][2]).not.toHaveProperty('fontFamily');
    fireEvent.blur(await screen.findByRole('textbox', { name: 'Tekst' }));
    fireEvent.click(screen.getByRole('button', { name: 'Tekst' }));
    fireEvent.click(screen.getByRole('button', { name: 'Raamat' }));
    await act(async () => { fireEvent.pointerDown(svg, { clientX: 500, clientY: 400, button: 0 }); });
    await waitFor(() => expect(service.add).toHaveBeenLastCalledWith('s-1', null, expect.objectContaining({ type: 'text', fontFamily: 'serif' }), user));
  });

  it('the student adds a sheet and renames a sheet by double clicking its tab', async () => {
    const service = fakeService({ pages: [{ id: 'pg1', title: 'Tund 3', order: 1 }] });
    render(<StudentBoard studentId="s-1" user={user} service={service} />);
    fireEvent.click(screen.getByRole('button', { name: 'Uus leht' }));
    await waitFor(() => expect(service.addPage).toHaveBeenCalledWith('s-1', 'Leht 2', 2, user));
    fireEvent.doubleClick(screen.getByRole('tab', { name: 'Tund 3' }));
    const input = screen.getByRole('textbox', { name: 'Lehe nimi' });
    fireEvent.change(input, { target: { value: 'Minevik' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    fireEvent.blur(input);
    await waitFor(() => expect(service.renamePage).toHaveBeenCalledWith('s-1', 'pg1', 'Minevik', user));
  });

  it('keeps the board a sheet with edges: the page grows only around older content, panning keeps it on screen', () => {
    expect(pageBounds([])).toEqual({ x1: 0, y1: 0, x2: 1600, y2: 1000 });
    expect(pageBounds([{ type: 'note', x: 1700, y: -50, w: 180, h: 140 }])).toEqual({ x1: 0, y1: -90, x2: 1920, y2: 1000 });
    const bounds = pageBounds([]);
    expect(fitPage(bounds, 832, 532)).toEqual({ scale: 0.5, x: 16, y: 16 });
    expect(clampView({ x: -5000, y: 0, scale: 1 }, bounds, 800, 600).x).toBe(-1520);
    expect(clampPoint({ x: -10, y: 2000 }, bounds)).toEqual({ x: 0, y: 1000 });
  });

  it("the teacher's drawing and notes carry the teacher mark; a student can neither erase nor edit them", async () => {
    const teacherService = fakeService();
    const teacher = render(<StudentBoard studentId="s-1" user={user} staff service={teacherService} />);
    fireEvent.click(screen.getByRole('button', { name: 'Märkmepaber' }));
    await act(async () => { fireEvent.pointerDown(screen.getByRole('img', { name: 'Õpilase tahvel' }), { clientX: 50, clientY: 60, button: 0 }); });
    await waitFor(() => expect(teacherService.add).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ type: 'note', byStaff: true }), user));
    teacher.unmount();

    const board = [{ id: 't1', type: 'text', x: 100, y: 100, w: 260, h: 44, text: 'Õpetaja', color: '#111', fontSize: 18, byStaff: true }, { id: 's1', type: 'stroke', points: [{ x: 400, y: 400 }, { x: 420, y: 420 }], color: '#111', strokeWidth: 4, byStaff: true }];
    const service = fakeService({ board });
    const view = render(<StudentBoard studentId="s-1" user={user} service={service} />);
    fireEvent.click(screen.getByRole('button', { name: 'Kustutaja' }));
    fireEvent.pointerDown(view.container.querySelector('[data-element-id="s1"]'), { clientX: 410, clientY: 410, button: 0 });
    expect(await screen.findByRole('alert')).toHaveTextContent('ainult õpetaja');
    expect(service.remove).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Tekst' }));
    await act(async () => { fireEvent.pointerDown(screen.getByRole('img', { name: 'Õpilase tahvel' }), { clientX: 120, clientY: 110, button: 0 }); });
    expect(screen.queryByRole('textbox', { name: 'Tekst' })).toBeNull();
    expect(service.add).not.toHaveBeenCalled();
  });

  it('draws a pen stroke and switches to a v1 lesson page', async () => {
    const service = fakeService({ pages: [{ id: 'pg1', title: 'Tund 3', order: 1 }], 'page:pg1': [{ id: 'x1', type: 'text', x: 0, y: 0, w: 200, h: 40, text: 'Lehe tekst', color: '#000', fontSize: 18 }] });
    render(<StudentBoard studentId="s-1" user={user} service={service} />);
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    fireEvent.click(screen.getByRole('button', { name: 'Pliiats' }));
    fireEvent.pointerDown(svg, { clientX: 10, clientY: 10, button: 0 });
    fireEvent.pointerMove(svg, { clientX: 40, clientY: 40 });
    fireEvent.pointerMove(svg, { clientX: 80, clientY: 60 });
    fireEvent.pointerUp(svg, { clientX: 80, clientY: 60 });
    await waitFor(() => expect(service.add).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ type: 'stroke' }), user));
    // the line is stored smoothed (ink.js): it starts and ends where the pen did, its corner is rounded off
    const points = service.add.mock.calls[0][2].points;
    expect(points[0]).toEqual({ x: 10, y: 10 });
    expect(points[points.length - 1]).toEqual({ x: 80, y: 60 });
    expect(points.length).toBeGreaterThan(2);
    fireEvent.click(screen.getByRole('tab', { name: 'Tund 3' }));
    expect(await screen.findByText('Lehe tekst')).toBeInTheDocument();
    expect(service.subscribeElements).toHaveBeenLastCalledWith('s-1', 'pg1', expect.any(Function), expect.any(Function));
  });
});

describe('BoardPage', () => {
  it("opens the board of the student's own card", async () => {
    const studentRepository = { listOwned: vi.fn().mockResolvedValue([{ id: 's-1', name: 'Mari Maas' }]) };
    render(<MemoryRouter initialEntries={['/board']}><AuthContext.Provider value={{ user }}><Routes><Route path="/board" element={<BoardPage studentRepository={studentRepository} boardService={fakeService()} />} /></Routes></AuthContext.Provider></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: 'Mari Maas — tahvel' })).toBeInTheDocument();
    expect(studentRepository.listOwned).toHaveBeenCalledWith('stud-1');
  });

  it("a teacher opens a student's board from the student card", async () => {
    const teacher = { uid: 't-1', displayName: 'Jelena', roles: ['teacher'] };
    const studentRepository = { getById: vi.fn().mockResolvedValue({ id: 's-9', name: 'Jaan Tamm' }) };
    render(<MemoryRouter initialEntries={['/board/s-9']}><AuthContext.Provider value={{ user: teacher }}><Routes><Route path="/board/:studentId" element={<BoardPage studentRepository={studentRepository} boardService={fakeService()} />} /></Routes></AuthContext.Provider></MemoryRouter>);
    expect(await screen.findByRole('heading', { name: 'Jaan Tamm — tahvel' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Õpilase kaart/ })).toHaveAttribute('href', '/students/s-9');
    expect(screen.getByRole('button', { name: /Tühjenda/ })).toBeInTheDocument();
  });
});

describe('StudentBoard in the lesson room: pointer and page', () => {
  it('the teacher points with „Osuti”: positions go out, nothing is saved, and it is put away on leave', () => {
    const service = fakeService();
    const onPointer = vi.fn();
    const { container } = render(<StudentBoard studentId="s-1" user={{ uid: 't1', displayName: 'Kati' }} staff variant="room" service={service} onPointer={onPointer} />);
    fireEvent.click(screen.getByRole('button', { name: 'Osuti' }));
    const svg = container.querySelector('svg[aria-label="Õpilase tahvel"]');
    fireEvent.pointerMove(svg, { clientX: 120, clientY: 80 });
    expect(onPointer).toHaveBeenLastCalledWith({ x: 120, y: 80 });
    fireEvent.pointerDown(svg, { clientX: 130, clientY: 90, button: 0 });
    expect(onPointer).toHaveBeenLastCalledWith({ x: 130, y: 90 });
    fireEvent.pointerLeave(svg);
    expect(onPointer).toHaveBeenLastCalledWith(null);
    expect(service.add).not.toHaveBeenCalled();
  });

  it('a student has no pointer tool, sees the teacher’s pointer only on the same page and reports the open page', () => {
    const service = fakeService({ pages: [{ id: 'pg1', title: 'Tund 3', order: 1 }] });
    const onPageChange = vi.fn();
    const { rerender } = render(<StudentBoard studentId="s-1" user={user} variant="room" service={service} onPageChange={onPageChange} pointer={{ x: 50, y: 60, pageId: '' }} />);
    expect(screen.queryByRole('button', { name: 'Osuti' })).toBeNull();
    expect(screen.getByTestId('teacher-pointer')).toBeInTheDocument();
    expect(onPageChange).toHaveBeenLastCalledWith('', '');
    fireEvent.click(screen.getByRole('tab', { name: 'Tund 3' }));
    expect(onPageChange).toHaveBeenLastCalledWith('pg1', 'Tund 3');
    expect(screen.queryByTestId('teacher-pointer')).toBeNull();
    rerender(<StudentBoard studentId="s-1" user={user} variant="room" service={service} onPageChange={onPageChange} pointer={{ x: 50, y: 60, pageId: 'pg1' }} />);
    expect(screen.getByTestId('teacher-pointer')).toBeInTheDocument();
  });
});

describe('StudentBoard with several lesson worksheets', () => {
  it('gives each worksheet its own page and shows the sheet of the page that is open', async () => {
    const service = fakeService({ pages: [{ id: 'pg-a', title: 'Tööleht: Avasta' }, { id: 'pg-h', title: 'Tööleht: Harjuta' }] });
    const worksheets = [
      { id: 'as-2', title: 'Harjuta', content: <div>Harjuta sisu</div> },
      { id: 'as-1', title: 'Avasta', content: <div>Avasta sisu</div> },
    ];
    const teacher = { uid: 't1', displayName: 'Õpetaja', roles: ['teacher'] };
    render(<StudentBoard studentId="s1" user={teacher} staff variant="room" service={service} worksheets={worksheets} />);
    expect(await screen.findByText('Harjuta sisu')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: /Tööleht: Avasta/ }));
    expect(await screen.findByText('Avasta sisu')).toBeInTheDocument();
    expect(screen.queryByText('Harjuta sisu')).toBeNull();
    expect(screen.getByRole('tab', { name: /Tööleht: Avasta/ })).toHaveClass('is-worksheet');
    expect(screen.getByRole('tab', { name: /Tööleht: Harjuta/ })).toHaveClass('is-worksheet');
    expect(service.addPage).not.toHaveBeenCalled();
  });
});

describe('the worksheet scrollbar', () => {
  const bounds = { x1: 0, y1: 0, x2: 900, y2: 2000 };
  it('shows where the sheet is and scrolls it within its height', () => {
    expect(scrollbarFor({ x: 0, y: 0, scale: 1 }, { x1: 0, y1: 0, x2: 900, y2: 300 }, 400)).toBeNull();
    const top = scrollbarFor({ x: 0, y: 0, scale: 1 }, bounds, 500);
    expect(top).toMatchObject({ max: 1500, scrolled: 0, top: 0, thumb: 125 });
    const bottom = scrollbarFor({ x: 0, y: -1500, scale: 1 }, bounds, 500);
    expect(bottom.top).toBe(bottom.track);
    expect(scrollView({ x: 7, y: 0, scale: 1 }, bounds, 500, 600)).toEqual({ x: 7, y: -600, scale: 1 });
    expect(scrollView({ x: 0, y: 0, scale: 1 }, bounds, 500, 99999).y).toBe(-1500);
    expect(scrollView({ x: 0, y: -400, scale: 1 }, bounds, 500, -50).y).toBe(-0);
  });

  it('a student drags the bar with the mouse to reach the questions below', async () => {
    const rect = vi.spyOn(globalThis.Element.prototype, 'getBoundingClientRect').mockReturnValue({ x: 0, y: 0, left: 0, top: 0, right: 900, bottom: 400, width: 900, height: 400 });
    try {
      const service = fakeService({ pages: [{ id: 'pg-a', title: 'Tööleht: Avasta' }] });
      const student = { uid: 's1', displayName: 'Polina', roles: ['student'] };
      render(<StudentBoard studentId="s1" user={student} variant="room" service={service} worksheets={[{ id: 'as-1', title: 'Avasta', content: <div>Küsimused</div> }]} />);
      const thumb = await screen.findByTestId('worksheet-scroll-thumb');
      const sheet = () => document.getElementById('sb-worksheet').style.transform;
      const before = sheet();
      fireEvent.pointerDown(thumb, { clientY: 10, pointerId: 1 });
      fireEvent.pointerMove(thumb, { clientY: 200, pointerId: 1 });
      fireEvent.pointerUp(thumb, { pointerId: 1 });
      expect(sheet()).not.toBe(before);
      expect(Number(screen.getByRole('scrollbar').getAttribute('aria-valuenow'))).toBeGreaterThan(0);
    } finally { rect.mockRestore(); }
  });
});

describe('the ⋯ menu of a board page', () => {
  const teacher = { uid: 't1', displayName: 'Õpetaja', roles: ['teacher'] };
  it('renames, deletes and gives the open page to the student', async () => {
    const service = { ...fakeService({ pages: [{ id: 'pg1', title: 'Tund 3', status: 'active' }] }), deletePage: vi.fn(async () => {}) };
    const onAssignPage = vi.fn();
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    render(<StudentBoard studentId="s1" user={teacher} staff variant="room" service={service} onAssignPage={onAssignPage} />);
    expect(screen.queryByRole('button', { name: 'Lehe toimingud' })).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Tund 3' }));
    fireEvent.click(screen.getByRole('button', { name: 'Lehe toimingud' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Määra õpilasele õppimiseks' }));
    expect(onAssignPage).toHaveBeenCalledWith({ id: 'pg1', title: 'Tund 3' });
    fireEvent.click(screen.getByRole('button', { name: 'Lehe toimingud' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Nimeta ümber' }));
    expect(screen.getByRole('textbox', { name: 'Lehe nimi' })).toHaveValue('Tund 3');
    fireEvent.keyDown(screen.getByRole('textbox', { name: 'Lehe nimi' }), { key: 'Escape' });
    fireEvent.click(screen.getByRole('button', { name: 'Lehe toimingud' }));
    fireEvent.click(screen.getByRole('menuitem', { name: 'Kustuta leht' }));
    expect(confirm).toHaveBeenCalled();
    await waitFor(() => expect(service.deletePage).toHaveBeenCalledWith('s1', 'pg1'));
    expect(screen.getByRole('tab', { name: 'Tahvel' })).toHaveAttribute('aria-selected', 'true');
    confirm.mockRestore();
  });

  it('a right click on the tab of another page opens the menu of that page and deletes it, not the open one', async () => {
    const service = { ...fakeService({ pages: [{ id: 'pg1', title: 'Leht 3', status: 'active' }, { id: 'pg2', title: 'Tööleht: B1 · Avasta', status: 'active' }] }), deletePage: vi.fn(async () => {}) };
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    render(<StudentBoard studentId="s1" user={teacher} staff variant="room" service={service} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Leht 3' }));
    // the ⋯ button stands next to the open page and names it
    expect(screen.getByRole('button', { name: 'Lehe toimingud' })).toHaveAttribute('title', 'Lehe „Leht 3” toimingud');
    fireEvent.contextMenu(screen.getByRole('tab', { name: 'Tööleht: B1 · Avasta' }));
    expect(screen.getByRole('menu')).toHaveAccessibleName('Leht „Tööleht: B1 · Avasta”');
    fireEvent.click(screen.getByRole('menuitem', { name: 'Kustuta leht' }));
    await waitFor(() => expect(service.deletePage).toHaveBeenCalledWith('s1', 'pg2'));
    expect(screen.getByRole('tab', { name: 'Leht 3' })).toHaveAttribute('aria-selected', 'true');
    confirm.mockRestore();
  });

  it('a student may only rename', () => {
    const service = { ...fakeService({ pages: [{ id: 'pg1', title: 'Tund 3', status: 'active' }] }), deletePage: vi.fn() };
    render(<StudentBoard studentId="s1" user={user} variant="room" service={service} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Tund 3' }));
    fireEvent.click(screen.getByRole('button', { name: 'Lehe toimingud' }));
    expect(screen.getAllByRole('menuitem').map((item) => item.textContent)).toEqual(['Nimeta ümber']);
  });
});

describe('the student scrolls the sheet', () => {
  it('a scroll of the stage itself (focused field) becomes a move of the view and the stage stays unscrolled', async () => {
    const service = fakeService({ pages: [{ id: 'pg-a', title: 'Tööleht: Avasta' }] });
    const worksheets = [{ id: 'as-1', title: 'Avasta', content: <div>Avasta sisu</div> }];
    const { container } = render(<StudentBoard studentId="s1" user={user} variant="room" service={service} worksheets={worksheets} initialPageId="pg-a" />);
    await screen.findByText('Avasta sisu');
    const stage = container.querySelector('.sb-stage');
    const underlay = container.querySelector('.sb-underlay');
    const before = underlay.style.transform;
    stage.scrollTop = 120;
    act(() => { stage.dispatchEvent(new globalThis.Event('scroll')); });
    expect(stage.scrollTop).toBe(0);
    expect(underlay.style.transform).not.toBe(before);
  });
});

describe('a focused answer field does not throw the sheet sideways (owner 2026-11-04)', () => {
  const stage = { left: 0, top: 0, right: 800, bottom: 600 };
  const field = (left, top, w = 120, h = 40) => ({ left, top, right: left + w, bottom: top + h });

  it('a field already in sight moves nothing, however the browser scrolled', () => {
    expect(focusShift({ dy: 240, field: field(300, 200), area: stage })).toEqual({ x: 0, y: 0 });
  });

  it('a field off the side moves the view only as far as needed, each axis on its own', () => {
    expect(focusShift({ field: field(900, 200), area: stage })).toEqual({ x: 800 - 16 - 1020, y: 0 });
    expect(focusShift({ field: field(-50, 200), area: stage })).toEqual({ x: 66, y: 0 });
    expect(focusShift({ field: field(300, 700), area: stage })).toEqual({ x: 0, y: 600 - 16 - 740 });
    // wider than the stage: its start in sight
    expect(focusShift({ field: field(-300, 200, 1200), area: stage })).toEqual({ x: 316, y: 0 });
  });

  it('the keyboard covers the lower part: the field goes just above it', () => {
    expect(focusShift({ field: field(300, 450), area: { ...stage, bottom: 380 } })).toEqual({ x: 0, y: 380 - 16 - 490 });
  });

  it('without a field a sideways scroll is ignored, an up / down one followed as before', () => {
    expect(focusShift({ dy: 120 })).toEqual({ x: 0, y: -120 });
  });

  it('on the board: a scroll caused by focusing a visible field is undone and the sheet stays where it was', async () => {
    const service = fakeService({ pages: [{ id: 'pg-a', title: 'Tööleht: Avasta' }] });
    const worksheets = [{ id: 'as-1', title: 'Avasta', content: <input aria-label="Vastus" /> }];
    const { container } = render(<StudentBoard studentId="s1" user={user} variant="room" service={service} worksheets={worksheets} initialPageId="pg-a" />);
    const input = await screen.findByLabelText('Vastus');
    const stage = container.querySelector('.sb-stage');
    const underlay = container.querySelector('.sb-underlay');
    vi.spyOn(stage, 'getBoundingClientRect').mockReturnValue({ left: 0, top: 0, right: 800, bottom: 600, width: 800, height: 600 });
    vi.spyOn(input, 'getBoundingClientRect').mockReturnValue({ left: 600, top: 300, right: 760, bottom: 340, width: 160, height: 40 });
    const before = underlay.style.transform;
    input.focus();
    stage.scrollLeft = 300;
    stage.scrollTop = 80;
    act(() => { stage.dispatchEvent(new globalThis.Event('scroll')); });
    expect(stage.scrollLeft).toBe(0);
    expect(stage.scrollTop).toBe(0);
    expect(underlay.style.transform).toBe(before);
  });
});

describe('sheets of one lesson that share a title', () => {
  it('get a page each (the phase is in the title); the old shared page stays with the newest sheet', async () => {
    expect(sheetBoardTitle({ title: 'Kontroll 1', phase: 'practice' })).toBe('Kontroll 1 · Harjuta');
    expect(sheetBoardTitle({ title: 'Kontroll 1 — Harjuta', phase: 'practice' })).toBe('Kontroll 1 — Harjuta');
    expect(sheetBoardTitle({ worksheetDoc: { meta: { title: 'Vana' } } })).toBe('Vana');
    const service = { ...fakeService({ pages: [{ id: 'old', title: 'Tööleht: Kontroll 1' }] }), addWorksheetPage: vi.fn(async () => 'new') };
    const worksheets = ['transfer', 'practice', 'discover'].map((phase, index) => ({ id: `as-${index}`, title: sheetBoardTitle({ title: 'Kontroll 1', phase }), legacyTitle: 'Kontroll 1', content: <div>{phase} sisu</div> }));
    const teacher = { uid: 't1', displayName: 'Õpetaja', roles: ['teacher'] };
    render(<StudentBoard studentId="s1" user={teacher} staff variant="room" service={service} worksheets={worksheets} />);
    expect(await screen.findByText('transfer sisu')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /Tööleht: Kontroll 1/ })).toHaveClass('is-worksheet');
    expect(service.addWorksheetPage).not.toHaveBeenCalled();
  });
});

describe('moving the board', () => {
  it('a wheel or two-finger scroll moves the board, a pinch or Ctrl + wheel zooms', () => {
    const view = { x: 10, y: 20, scale: 1 };
    expect(wheelView(view, { deltaX: 5, deltaY: 40 }, { x: 0, y: 0 })).toEqual({ x: 5, y: -20, scale: 1 });
    expect(wheelView(view, { deltaY: 3, deltaMode: 1 }, { x: 0, y: 0 })).toEqual({ x: 10, y: -28, scale: 1 });
    const zoomed = wheelView(view, { deltaY: -50, ctrlKey: true }, { x: 100, y: 100 });
    expect(zoomed.scale).toBeGreaterThan(1);
    expect(zoomed.scale).toBeLessThanOrEqual(1.25);
    expect(wheelView(view, { deltaY: 50, metaKey: true }, { x: 100, y: 100 }).scale).toBeLessThan(1);
  });

  it('two fingers follow their centre and scale with their distance', () => {
    const start = { x: 0, y: 0, scale: 1 };
    expect(pinchView(start, [{ x: 0, y: 0 }, { x: 100, y: 0 }], [{ x: 20, y: 30 }, { x: 120, y: 30 }])).toEqual({ x: 20, y: 30, scale: 1 });
    const zoom = pinchView(start, [{ x: 0, y: 0 }, { x: 100, y: 0 }], [{ x: -50, y: 0 }, { x: 150, y: 0 }]);
    expect(zoom.scale).toBe(2);
    expect(zoom.x).toBe(-50);
  });

  it('on the board the plain wheel pans instead of zooming', () => {
    const { container } = render(<StudentBoard studentId="s-1" user={{ uid: 'u' }} service={fakeService()} />);
    const svg = container.querySelector('svg[aria-label="Õpilase tahvel"]');
    const g = () => svg.querySelector('g[transform]').getAttribute('transform');
    const before = g();
    fireEvent.wheel(svg, { deltaY: 30, clientX: 10, clientY: 10 });
    expect(g()).not.toBe(before);
    expect(g()).toMatch(/scale\(1\)$|scale\(1\)/);
  });
});

describe('board text wraps', () => {
  it('a long pasted paragraph wraps at a readable width and the height counts the wrapped lines', () => {
    const paragraph = 'Lorem ipsum dolor sit amet '.repeat(40);
    const box = textBox(paragraph, 18);
    expect(box.w).toBe(TEXT_MAX_WIDTH);
    expect(box.h).toBeGreaterThan(18 * 1.35 * 15);
    expect(textBox('Tere', 18).w).toBe(260);
    expect(textBox('a\nb\nc', 18).h).toBe(Math.round(3 * 18 * 1.35 + 10));
    // a box from before wrapping (1600 wide) comes back to a readable width on the next edit
    expect(textBoxOf({ type: 'text', w: 1600, fontSize: 18 }, paragraph).w).toBe(TEXT_MAX_WIDTH);
    // a width the user dragged wider than the text needs is kept
    expect(textBoxOf({ type: 'text', w: 500, fontSize: 18 }, 'Tere').w).toBe(500);
    // one word: a narrow box, also for a text that still has the old default width 260 (owner 2026-12-06, „Pood”)
    expect(textBoxOf({ type: 'text', w: 260, fontSize: 18 }, 'Pood').w).toBeLessThan(80);
    expect(textBoxOf({ type: 'text', w: 40, fontSize: 18 }, 'Pood').h).toBe(textBox('Pood', 18, 40).h);
  });
});

describe('board objects, paper and marker', () => {
  it('moves, resizes and copies elements; pictures keep their proportions, text grows its letters', () => {
    const stroke = { type: 'stroke', points: [{ x: 0, y: 0 }, { x: 10, y: 20 }] };
    expect(movePatch(stroke, 5, 5)).toEqual({ points: [{ x: 5, y: 5 }, { x: 15, y: 25 }] });
    expect(movePatch({ type: 'note', x: 10, y: 10 }, 5, -5)).toEqual({ x: 15, y: 5 });
    expect(resizePatch({ type: 'image', x: 0, y: 0, w: 200, h: 100 }, 200, 0)).toEqual({ w: 400, h: 200 });
    expect(resizePatch({ type: 'text', x: 0, y: 0, w: 100, h: 40, fontSize: 18 }, 0, 40)).toEqual({ w: 200, h: 59, fontSize: 36 });
    // sideways: the text re-wraps at the new width, the letters stay
    const long = { type: 'text', x: 0, y: 0, w: 640, h: 40, fontSize: 18, text: 'sõna '.repeat(60) };
    const narrow = resizePatch(long, -340, 0);
    expect(narrow.w).toBe(300);
    expect(narrow.fontSize).toBeUndefined();
    expect(narrow.h).toBeGreaterThan(resizePatch(long, 0, 0).h);
    expect(resizePatch({ type: 'note', x: 0, y: 0, w: 100, h: 100 }, -500, -500)).toEqual({ w: 12, h: 12 });
    expect(resizePatch(stroke, 10, 20).points[1]).toEqual({ x: 20, y: 40 });
    const copy = copyData({ id: 'a', type: 'note', x: 0, y: 0, w: 10, h: 10, text: 'x', updatedByUid: 'u', revision: 3, locked: true });
    expect(copy).toEqual({ type: 'note', x: 24, y: 24, w: 10, h: 10, text: 'x' });
    expect(unionBounds([{ type: 'note', x: 0, y: 0, w: 10, h: 10 }, { type: 'note', x: 20, y: 30, w: 10, h: 10 }])).toEqual({ x1: 0, y1: 0, x2: 30, y2: 40 });
    expect(touchesBox({ type: 'note', x: 0, y: 0, w: 10, h: 10 }, { x1: 5, y1: 5, x2: 50, y2: 50 })).toBe(true);
    expect(touchesBox({ type: 'note', x: 0, y: 0, w: 10, h: 10 }, { x1: 20, y1: 20, x2: 50, y2: 50 })).toBe(false);
    expect(growBounds({ x1: 0, y1: 0, x2: 100, y2: 100 }, 50)).toEqual({ x1: -50, y1: -50, x2: 150, y2: 150 });
  });

  it('a student photo is the student\'s; marker lines are see-through; unknown paper is dots', () => {
    expect(teacherMaterial({ type: 'image' })).toBe(true);
    expect(teacherMaterial({ type: 'image', byStudent: true })).toBe(false);
    expect(markerColor('#FDE047')).toBe('#FDE04766');
    expect(isMarker({ type: 'stroke', color: '#FDE04766' })).toBe(true);
    expect(isMarker({ type: 'stroke', color: '#1C2B3A' })).toBe(false);
    expect(backgroundOf({ board: 'lines' })).toBe('lines');
    expect(backgroundOf({ board: 'nonsense' })).toBe('dots');
    expect(backgroundOf({ p1: 'grid' }, 'p1')).toBe('grid');
  });

  it('selects with a frame, moves the selection as one step and deletes it with the Delete key', async () => {
    const service = fakeService({ board: [
      { id: 'n1', type: 'note', x: 100, y: 100, w: 50, h: 50, text: 'a', color: '#FEF3C7' },
      { id: 'n2', type: 'note', x: 200, y: 100, w: 50, h: 50, text: 'b', color: '#FEF3C7' },
      { id: 'far', type: 'note', x: 900, y: 900, w: 50, h: 50, text: 'c', color: '#FEF3C7' },
    ] });
    const { container } = render(<StudentBoard studentId="s-1" user={user} service={service} variant="room" />);
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    fireEvent.click(screen.getByRole('button', { name: 'Vali ja täida' }));
    await act(async () => { fireEvent.pointerDown(svg, { clientX: 80, clientY: 80, button: 0 }); });
    await act(async () => { fireEvent.pointerMove(svg, { clientX: 300, clientY: 200 }); });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 300, clientY: 200 }); });
    expect(screen.getByRole('toolbar', { name: 'Valitud' })).toBeInTheDocument();
    const note = container.querySelector('[data-element-id="n1"]');
    await act(async () => { fireEvent.pointerDown(note, { clientX: 120, clientY: 120, button: 0 }); });
    await act(async () => { fireEvent.pointerMove(svg, { clientX: 140, clientY: 150 }); });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 140, clientY: 150 }); });
    await waitFor(() => expect(service.update).toHaveBeenCalledTimes(2));
    expect(service.data.board.find((e) => e.id === 'n2')).toMatchObject({ x: 220, y: 130 });
    expect(service.data.board.find((e) => e.id === 'far')).toMatchObject({ x: 900, y: 900 });
    await act(async () => { fireEvent.keyDown(window, { key: 'Delete' }); });
    await waitFor(() => expect(service.data.board.map((e) => e.id)).toEqual(['far']));
    await act(async () => { fireEvent.keyDown(window, { key: 'z', ctrlKey: true }); });
    await waitFor(() => expect(service.data.board).toHaveLength(3));
  });

  it('copies with Ctrl+D, draws a see-through marker line and changes the paper', async () => {
    const service = { ...fakeService({ board: [{ id: 'n1', type: 'note', x: 100, y: 100, w: 50, h: 50, text: 'a', color: '#FEF3C7' }] }), setBackground: vi.fn(async () => {}), subscribeBackgrounds: vi.fn((_id, onData) => { onData({}); return () => {}; }) };
    const { container } = render(<StudentBoard studentId="s-1" user={user} service={service} variant="room" />);
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    fireEvent.click(screen.getByRole('button', { name: 'Vali ja täida' }));
    await act(async () => { fireEvent.pointerDown(container.querySelector('[data-element-id="n1"]'), { clientX: 120, clientY: 120, button: 0 }); });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 120, clientY: 120 }); });
    await act(async () => { fireEvent.keyDown(window, { key: 'd', ctrlKey: true }); });
    await waitFor(() => expect(service.add).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ type: 'note', x: 124, y: 124, text: 'a' }), user));
    fireEvent.click(screen.getByRole('button', { name: 'Marker' }));
    await act(async () => { fireEvent.pointerDown(svg, { clientX: 10, clientY: 10, button: 0 }); });
    await act(async () => { fireEvent.pointerMove(svg, { clientX: 60, clientY: 10 }); });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 60, clientY: 10 }); });
    await waitFor(() => expect(service.add).toHaveBeenLastCalledWith('s-1', null, expect.objectContaining({ type: 'stroke', color: '#FDE04766', strokeWidth: 16 }), user));
    fireEvent.click(screen.getByRole('button', { name: 'Jooned' }));
    expect(service.setBackground).toHaveBeenCalledWith('s-1', 'board', 'lines', user);
    expect(container.querySelector('.sb-paper.is-lines')).not.toBeNull();
  });

  it('a student gets the photo button when the board can take their pictures', () => {
    render(<StudentBoard studentId="s-1" user={user} service={fakeService()} variant="room" uploadImage={vi.fn()} />);
    expect(screen.getByRole('button', { name: 'Pilt' })).toHaveAttribute('title', 'Lisa foto (nt vihikust)');
  });
});

describe('a worksheet on a phone', () => {
  const sheets = [{ id: 'ws1', title: 'B2 · Avasta', content: <p>Loe teksti</p> }];
  const pages = [{ id: 'p1', title: 'Leht 1', status: 'active' }, { id: 'ws', title: 'Tööleht: B2 · Avasta', status: 'active' }];
  const phone = (matches) => vi.spyOn(globalThis, 'matchMedia').mockImplementation(() => ({ matches, addEventListener: () => {}, removeEventListener: () => {} }));
  beforeEach(() => { if (!globalThis.matchMedia) globalThis.matchMedia = () => ({ matches: false, addEventListener: () => {}, removeEventListener: () => {} }); });

  it('is read as one scrolling column, the board view is one tap away', () => {
    const media = phone(true);
    const controllerRef = { current: null };
    render(<StudentBoard studentId="s1" user={user} variant="room" service={fakeService({ pages })} worksheets={sheets} controllerRef={controllerRef} />);
    act(() => { controllerRef.current.selectPage('ws'); });
    expect(screen.getByTestId('worksheet-reading')).toHaveTextContent('Loe teksti');
    expect(screen.getByRole('toolbar', { hidden: true })).not.toBeVisible();
    fireEvent.click(screen.getByRole('button', { name: /Tahvlivaade/ }));
    expect(screen.queryByTestId('worksheet-reading')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Lugemisvaade' }));
    expect(screen.getByTestId('worksheet-reading')).toBeInTheDocument();
    media.mockRestore();
  });

  it('on a large screen the student who follows the teacher onto the sheet fills it in, the pen is put away', () => {
    const media = phone(false);
    const controllerRef = { current: null };
    render(<StudentBoard studentId="s1" user={user} variant="room" service={fakeService({ pages })} worksheets={sheets} controllerRef={controllerRef} />);
    // the sheet takes over the board with the one pointer; a pen taken on another page is put away on the sheet
    expect(document.querySelector('.sb-stage')).toHaveClass('tool-select');
    act(() => { controllerRef.current.selectPage('p1'); });
    fireEvent.click(screen.getByRole('button', { name: 'Pliiats' }));
    expect(document.querySelector('.sb-stage')).toHaveClass('tool-pen');
    act(() => { controllerRef.current.selectPage('ws'); });
    expect(screen.queryByTestId('worksheet-reading')).toBeNull();
    expect(document.querySelector('.sb-stage')).toHaveClass('tool-select');
    expect(screen.getByRole('button', { name: 'Vali ja täida' })).toHaveAttribute('aria-pressed', 'true');
    media.mockRestore();
  });
});

describe('the room layout around a worksheet (owner 2026-10-23)', () => {
  const teacher = { uid: 't1', displayName: 'Õpetaja', roles: ['teacher'] };
  it('the colour panel closes on a worksheet page and the sheet is fitted beside the video tiles', async () => {
    const rect = vi.spyOn(globalThis.Element.prototype, 'getBoundingClientRect').mockReturnValue({ x: 0, y: 0, left: 0, top: 0, right: 1300, bottom: 700, width: 1300, height: 700 });
    try {
      const service = fakeService({ pages: [{ id: 'pg-a', title: 'Tööleht: Avasta' }] });
      const sheet = () => document.getElementById('sb-worksheet').style.transform;
      const { rerender } = render(<StudentBoard studentId="s1" user={teacher} staff variant="room" service={service} worksheets={[{ id: 'as-1', title: 'Avasta', content: <div>Küsimused</div> }]} />);
      await screen.findByText('Küsimused');
      expect(screen.queryByLabelText('Värv ja suurus')).toBeNull();
      // 1300 wide: the 1000-unit sheet fills it, less the 16-px margins
      expect(sheet()).toContain('scale(1.268)');
      rerender(<StudentBoard studentId="s1" user={teacher} staff variant="room" service={service} worksheets={[{ id: 'as-1', title: 'Avasta', content: <div>Küsimused</div> }]} insetRight={250} />);
      expect(sheet()).toContain('scale(1.018)');
      fireEvent.click(screen.getByRole('button', { name: 'Näita värve' }));
      expect(screen.getByLabelText('Värv ja suurus')).toBeInTheDocument();
    } finally { rect.mockRestore(); }
  });
});

describe('worksheet pages of earlier lessons', () => {
  it('a page „Tööleht: …” from an earlier lesson shows its sheet, not an empty board, and does not take over', async () => {
    const service = fakeService({ pages: [{ id: 'pg-old', title: 'Tööleht: Kontroll 1' }, { id: 'pg-new', title: 'Leht 2' }] });
    const teacher = { uid: 't1', displayName: 'Pavel', roles: ['teacher'] };
    render(<StudentBoard studentId="s1" user={teacher} staff variant="room" service={service} initialPageId="pg-old" pastWorksheets={[{ id: 'as-old', title: 'Kontroll 1', content: <div>Vana töölehe küsimused</div> }]} />);
    expect(await screen.findByText('Vana töölehe küsimused')).toBeInTheDocument();
    expect(screen.queryByText(/Tühi tahvel/)).toBeNull();
    expect(service.addWorksheetPage || service.addPage).not.toHaveBeenCalled();
  });
});

describe('the worksheet player with any board tool (owner 2026-10-29)', () => {
  it('a hover over the player lets the click through, a tap without hover plays it', async () => {
    const service = fakeService({ pages: [{ id: 'pg-a', title: 'Tööleht: Avasta' }] });
    const teacher = { uid: 't1', displayName: 'Õpetaja', roles: ['teacher'] };
    const worksheets = [{ id: 'as-1', title: 'Avasta', content: <div className="ws-audio"><audio data-testid="player" /></div> }];
    const { container } = render(<StudentBoard studentId="s1" user={teacher} staff variant="room" service={service} worksheets={worksheets} />);
    const player = await screen.findByTestId('player');
    fireEvent.click(screen.getByRole('button', { name: 'Pliiats' }));
    const svg = container.querySelector('svg[aria-label="Õpilase tahvel"]');
    expect(svg.style.pointerEvents).toBe('');
    const before = document.elementsFromPoint;
    document.elementsFromPoint = () => [svg, player.parentElement, player];
    try {
      fireEvent.pointerMove(svg, { clientX: 10, clientY: 10 });
      expect(svg.style.pointerEvents).toBe('none');
      player.play = vi.fn(() => Promise.resolve());
      Object.defineProperty(player, 'paused', { value: true, configurable: true });
      document.elementsFromPoint = () => [svg, player.parentElement, player];
      fireEvent.pointerDown(svg, { clientX: 10, clientY: 10, pointerType: 'touch' });
      expect(player.play).toHaveBeenCalled();
    } finally {
      document.elementsFromPoint = before;
    }
  });
});

describe('board tools (owner 2026-11-04)', () => {
  const teacher = { uid: 't1', displayName: 'Kati', roles: ['teacher'] };
  const notes = () => ({ add: vi.fn(async () => 'note-1'), update: vi.fn(async () => {}) });

  it('a bookmark written by the teacher is put on the board and kept as the student\'s note', async () => {
    const service = { ...fakeService(), root: 'whiteboards' };
    const noteService = notes();
    const { container } = render(<StudentBoard studentId="s-1" user={teacher} staff service={service} noteService={noteService} />);
    fireEvent.click(screen.getByRole('button', { name: 'Järjehoidja / Kleebis' }));
    await act(async () => { fireEvent.pointerDown(container.querySelector('svg[aria-label="Õpilase tahvel"]'), { clientX: 300, clientY: 200, button: 0 }); });
    const dialog = screen.getByRole('dialog', { name: 'Järjehoidja' });
    expect(dialog).toHaveTextContent('läheb ka „Minu vead” alla');
    const pad = screen.getByTestId('bookmark-pad');
    fireEvent.pointerDown(pad, { clientX: 0, clientY: 0, pointerId: 1 });
    fireEvent.pointerMove(pad, { clientX: 10, clientY: 10, pointerId: 1 });
    fireEvent.pointerUp(pad, { pointerId: 1 });
    fireEvent.click(screen.getByRole('button', { name: /Trüki/ }));
    fireEvent.change(screen.getByLabelText('Järjehoidja tekst'), { target: { value: 'Kordan: kass → kassi' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Salvesta' })); });
    expect(noteService.add).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's-1', kind: 'board', text: 'Kordan: kass → kassi', byStaff: true, createdByUid: 't1', ink: [expect.objectContaining({ d: expect.stringMatching(/^M/) })] }));
    await waitFor(() => expect(service.add).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ type: 'note', bookmark: true, noteId: 'note-1', x: 300, y: 200, text: 'Kordan: kass → kassi', byStaff: true }), teacher));
    expect(screen.queryByRole('dialog', { name: 'Järjehoidja' })).toBeNull();
    expect(screen.getByText('Kordan: kass → kassi')).toBeInTheDocument();
  });

  it('a group board keeps the bookmark on the board only; a failed note still leaves the sheet', async () => {
    const group = { ...fakeService(), root: 'groupBoards' };
    const noteService = notes();
    const view = render(<StudentBoard studentId="room-1" user={teacher} staff service={group} noteService={noteService} />);
    fireEvent.click(screen.getByRole('button', { name: 'Järjehoidja / Kleebis' }));
    await act(async () => { fireEvent.pointerDown(view.container.querySelector('svg[aria-label="Õpilase tahvel"]'), { clientX: 30, clientY: 20, button: 0 }); });
    fireEvent.click(screen.getByRole('button', { name: /Trüki/ }));
    fireEvent.change(screen.getByLabelText('Järjehoidja tekst'), { target: { value: 'Grupp' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Salvesta' })); });
    expect(noteService.add).not.toHaveBeenCalled();
    expect(group.add.mock.calls[0][2]).not.toHaveProperty('noteId');
    view.unmount();

    const service = fakeService();
    const failing = { add: vi.fn(async () => { throw new Error('permission-denied'); }) };
    const again = render(<StudentBoard studentId="s-1" user={user} service={service} noteService={failing} />);
    fireEvent.click(screen.getByRole('button', { name: 'Järjehoidja / Kleebis' }));
    await act(async () => { fireEvent.pointerDown(again.container.querySelector('svg[aria-label="Õpilase tahvel"]'), { clientX: 30, clientY: 20, button: 0 }); });
    fireEvent.click(screen.getByRole('button', { name: /Trüki/ }));
    fireEvent.change(screen.getByLabelText('Järjehoidja tekst'), { target: { value: 'Minu märge' } });
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: 'Salvesta' })); });
    await waitFor(() => expect(service.add).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ bookmark: true, text: 'Minu märge' }), user));
    expect(await screen.findByRole('alert')).toHaveTextContent('„Minu vead” alla ei saanud');
  });

  it('draws a curved arrow, then its end is dragged and its colour changed with „Vali”', async () => {
    const service = fakeService();
    const { container } = render(<StudentBoard studentId="s-1" user={user} service={service} />);
    const svg = container.querySelector('svg[aria-label="Õpilase tahvel"]');
    fireEvent.click(screen.getByRole('button', { name: 'Kaarnool' }));
    fireEvent.pointerDown(svg, { clientX: 100, clientY: 100, button: 0 });
    fireEvent.pointerMove(svg, { clientX: 200, clientY: 100 });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 200, clientY: 100 }); });
    expect(service.add).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ type: 'shape', shape: 'arrow', x: 100, y: 100, w: 100, h: 0, bend: 25 }), user);
    const arrow = container.querySelector('[data-element-id="new-1"] path');
    expect(arrow.getAttribute('d')).toContain('Q');

    fireEvent.click(screen.getByRole('button', { name: 'Vali ja täida' }));
    fireEvent.pointerDown(container.querySelector('[data-element-id="new-1"] path'), { clientX: 150, clientY: 90, button: 0 });
    fireEvent.pointerUp(svg, { clientX: 150, clientY: 90 });
    const end = container.querySelector('[data-handle="end"]');
    expect(container.querySelector('[data-handle="bend"]')).toBeTruthy();
    fireEvent.pointerDown(end, { clientX: 200, clientY: 100, button: 0 });
    fireEvent.pointerMove(svg, { clientX: 260, clientY: 180 });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 260, clientY: 180 }); });
    expect(service.update).toHaveBeenLastCalledWith('s-1', null, expect.objectContaining({ id: 'new-1' }), { w: 160, h: 80 }, user);
    fireEvent.click(screen.getByRole('button', { name: 'Värv #B42318' }));
    await waitFor(() => expect(service.update).toHaveBeenLastCalledWith('s-1', null, expect.objectContaining({ id: 'new-1' }), { color: '#B42318' }, user));
  });

  it('a callout asks for its label and shows it', async () => {
    const service = fakeService();
    const { container } = render(<StudentBoard studentId="s-1" user={user} service={service} />);
    const svg = container.querySelector('svg[aria-label="Õpilase tahvel"]');
    fireEvent.click(screen.getByRole('button', { name: 'Viide tekstiga' }));
    fireEvent.pointerDown(svg, { clientX: 100, clientY: 100, button: 0 });
    fireEvent.pointerMove(svg, { clientX: 250, clientY: 160 });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 250, clientY: 160 }); });
    const label = await screen.findByRole('textbox', { name: 'Viite tekst' });
    fireEvent.change(label, { target: { value: 'Siin on viga' } });
    await act(async () => { fireEvent.blur(label); });
    expect(service.update).toHaveBeenLastCalledWith('s-1', null, expect.objectContaining({ id: 'new-1' }), { text: 'Siin on viga' }, user);
    expect(screen.getByText('Siin on viga')).toBeInTheDocument();
  });

  it('colours one word of a text and keeps the rest; an old plain text still shows', async () => {
    const service = fakeService({ board: [{ id: 't1', type: 'text', x: 100, y: 100, w: 260, h: 44, text: 'Tere hommikust', color: '#111827', fontSize: 18, revision: 1 }] });
    const { container } = render(<StudentBoard studentId="s-1" user={user} service={service} />);
    expect(screen.getByText('Tere hommikust')).toBeInTheDocument();
    fireEvent.doubleClick(container.querySelector('svg[aria-label="Õpilase tahvel"]'), { clientX: 120, clientY: 110 });
    const editor = await screen.findByRole('textbox', { name: 'Tekst' });
    const { setSelectionOffsets } = await import('./richText.js');
    setSelectionOffsets(editor, 5, 14);
    fireEvent.click(screen.getByRole('button', { name: 'Paks kiri' }));
    fireEvent.click(screen.getByRole('button', { name: 'Teksti värv #B42318' }));
    await act(async () => { fireEvent.blur(editor); });
    expect(service.update).toHaveBeenLastCalledWith('s-1', null, expect.objectContaining({ id: 't1' }), expect.objectContaining({ text: 'Tere hommikust', spans: [{ t: 'Tere ' }, { t: 'hommikust', b: true, c: '#B42318' }] }), user);
    const styled = await screen.findByText('hommikust');
    expect(styled.style.fontWeight).toBe('700');
    expect(screen.getByText('Tere')).toBeInTheDocument();
  });

  it('a sideways trackpad move is the board\'s, not the browser\'s back / forward swipe', () => {
    const { container, unmount } = render(<StudentBoard studentId="s-1" user={user} service={fakeService()} />);
    expect(document.documentElement.classList.contains('sb-no-swipe')).toBe(true);
    const sideways = new globalThis.WheelEvent('wheel', { deltaX: 40, bubbles: true, cancelable: true });
    container.querySelector('svg[aria-label="Õpilase tahvel"]').dispatchEvent(sideways);
    expect(sideways.defaultPrevented).toBe(true);
    unmount();
    expect(document.documentElement.classList.contains('sb-no-swipe')).toBe(false);
  });

  it('drawing blocks the browser\'s text selection until the line is done', () => {
    const { container } = render(<StudentBoard studentId="s-1" user={user} service={fakeService()} />);
    const svg = container.querySelector('svg[aria-label="Õpilase tahvel"]');
    fireEvent.pointerDown(svg, { clientX: 10, clientY: 10, button: 0 });
    const select = new globalThis.Event('selectstart', { bubbles: true, cancelable: true });
    document.body.dispatchEvent(select);
    expect(select.defaultPrevented).toBe(true);
    expect(document.documentElement.classList.contains('sb-drawing')).toBe(true);
    fireEvent.pointerUp(svg, { clientX: 10, clientY: 10 });
    const later = new globalThis.Event('selectstart', { bubbles: true, cancelable: true });
    document.body.dispatchEvent(later);
    expect(later.defaultPrevented).toBe(false);
    expect(document.documentElement.classList.contains('sb-drawing')).toBe(false);
  });

  // 2026-11-05: a student could not type into the sheet's writing field in a live lesson. A press whose release the
  // drawing layer never saw left the block on for good; Safari then takes no typing in any field.
  describe('the selection block never outlives the press and never touches a field', () => {
    const drawing = () => document.documentElement.classList.contains('sb-drawing');
    const selectStart = (target) => { const event = new globalThis.Event('selectstart', { bubbles: true, cancelable: true }); target.dispatchEvent(event); return event.defaultPrevented; };
    const press = () => {
      const view = render(<StudentBoard studentId="s-1" user={user} service={fakeService()} />);
      const svg = view.container.querySelector('svg[aria-label="Õpilase tahvel"]');
      fireEvent.pointerDown(svg, { clientX: 10, clientY: 10, button: 0 });
      expect(drawing()).toBe(true);
      return view;
    };
    afterEach(() => { vi.useRealTimers(); });

    it('a release outside the drawing layer (the dock, a video window, off the board) ends it', () => {
      vi.useFakeTimers();
      press();
      fireEvent.pointerUp(document.body, { clientX: 900, clientY: 900 });
      act(() => { vi.runAllTimers(); });
      expect(drawing()).toBe(false);
      expect(selectStart(document.body)).toBe(false);
    });

    it('the window losing focus ends it', () => {
      press();
      act(() => { globalThis.dispatchEvent(new globalThis.Event('blur')); });
      expect(drawing()).toBe(false);
    });

    it('while it lasts an answer field is never blocked, and a field taking the focus ends it', () => {
      press();
      const field = document.createElement('textarea');
      document.body.appendChild(field);
      expect(selectStart(field)).toBe(false);
      expect(selectStart(document.body)).toBe(true);
      act(() => { field.focus(); });
      expect(drawing()).toBe(false);
      field.remove();
    });

    it('unmounting the board mid-press ends it', () => {
      const { unmount } = press();
      unmount();
      expect(drawing()).toBe(false);
    });
  });
});

describe('the sheet behind a worksheet page (2026-11-04, Demjan: „Ava tahvlileht” showed an empty board)', () => {
  const opik = { id: 'as-opik', title: 'Loodus', phase: 'opik' };
  const old = { id: 'as-old', title: 'Kontroll 1' };
  it('finds the assignment by the page id (hash of the title), by the title, and by the older title without the phase', () => {
    const title = worksheetPageTitle(sheetBoardTitle(opik));
    expect(title).toBe('Tööleht: Loodus · Õpik');
    expect(assignmentPageTitles(opik)).toEqual(['Tööleht: Loodus · Õpik', 'Tööleht: Loodus']);
    expect(sheetForPage({ id: worksheetPageId(title) }, [old, opik])).toBe(opik);
    expect(sheetForPage({ id: 'ws-unknown', title }, [old, opik])).toBe(opik);
    expect(sheetForPage({ id: worksheetPageId('Tööleht: Loodus'), title: 'Tööleht: Loodus' }, [old, opik])).toBe(opik);
    expect(sheetForPage({ id: worksheetPageId('Tööleht: Muu') }, [old, opik])).toBeNull();
    expect(sheetForPage({ id: 'ws-1', title: 'Tööleht: Kontroll 1' }, [{ id: 'b', title: 'Kontroll 1', legacyTitle: 'Kontroll' }], { boardSheet: true })?.id).toBe('b');
  });
  it('the title with the phase wins over an older sheet that had the same title without it', () => {
    const plain = { id: 'as-plain', title: 'Loodus · Õpik' };
    expect(sheetForPage({ title: 'Tööleht: Loodus · Õpik' }, [{ id: 'as-x', title: 'Loodus · Õpik', phase: 'discover' }, plain])).toBe(plain);
  });
});

describe("the student's own board (/board) on a worksheet page", () => {
  const page = { id: worksheetPageId('Tööleht: Loodus · Õpik'), title: 'Tööleht: Loodus · Õpik' };
  const renderBoard = (homework) => render(<MemoryRouter initialEntries={[`/board?page=${page.id}`]}><AuthContext.Provider value={{ user }}><Routes><Route path="/board" element={
    <BoardPage studentRepository={{ listOwned: vi.fn().mockResolvedValue([{ id: 's-1', name: 'Demjan' }]) }} boardService={fakeService({ pages: [page] })} homework={homework} />} /></Routes></AuthContext.Provider></MemoryRouter>);

  it('shows the worksheet of that page (the sheet opened in a lesson), not „Tühi tahvel”', async () => {
    const homework = { subscribeStudentLiveWorksheets: vi.fn((_id, onData) => { onData([{ id: 'as-opik', title: 'Loodus', phase: 'opik', liveRoomKey: 'inv1', worksheetDoc: { meta: {}, blocks: [] } }]); return () => {}; }) };
    renderBoard(homework);
    await waitFor(() => expect(homework.subscribeStudentLiveWorksheets).toHaveBeenCalledWith('s-1', expect.any(Function), expect.any(Function)));
    await waitFor(() => expect(document.querySelector('.sb-underlay, [data-testid="worksheet-reading"]')).not.toBeNull());
    expect(screen.queryByText(/Tühi tahvel/)).toBeNull();
    expect(screen.queryByText('See tööleht on avatud ainult tunnis')).toBeNull();
  });

  it('without its sheet says it opens only in the lesson, with a way to „Ülesanded”', async () => {
    const homework = { subscribeStudentLiveWorksheets: vi.fn((_id, onData) => { onData([]); return () => {}; }) };
    renderBoard(homework);
    expect(await screen.findByText('See tööleht on avatud ainult tunnis')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ülesanded' })).toHaveAttribute('href', '/homework');
    expect(screen.queryByText(/Tühi tahvel/)).toBeNull();
  });

  it('an ordinary page stays a board („Tühi tahvel” when empty)', async () => {
    render(<StudentBoard studentId="s1" user={user} variant="room" service={fakeService({ pages: [{ id: 'pg-1', title: 'Leht 1' }] })} initialPageId="pg-1" sheetPageFallback={() => <p>ainult tunnis</p>} />);
    expect(await screen.findByText(/Tühi tahvel/)).toBeInTheDocument();
    expect(screen.queryByText('ainult tunnis')).toBeNull();
  });
});

describe('one pointer „Vali ja täida” (owner 2026-11-05: „нам нет смысла в двух одинаковых мышках”)', () => {
  const pages = [{ id: 'p1', title: 'Leht 1' }, { id: 'ws', title: 'Tööleht: Avasta' }];
  const sheets = [{ id: 'as-1', title: 'Avasta', content: <div><p>Loe ja vasta.</p><input aria-label="Vastus" defaultValue="" /></div> }];
  const own = { id: 'n1', type: 'note', x: 100, y: 100, w: 80, h: 60, text: 'minu', color: '#FEF3C7' };
  const teacherPicture = { id: 'img', type: 'image', x: 300, y: 100, w: 80, h: 60, url: 'https://files.example/a.png' };
  const highlight = { id: 'mk', type: 'stroke', points: [{ x: 10, y: 300 }, { x: 200, y: 300 }], color: '#FDE04766', strokeWidth: 16 };
  const sheetBoard = (extra = {}) => {
    const service = fakeService({ pages, 'page:ws': [own, teacherPicture, highlight] });
    const view = render(<StudentBoard studentId="s1" user={user} variant="room" service={service} worksheets={sheets} {...extra} />);
    return { service, ...view, svg: screen.getByRole('img', { name: 'Õpilase tahvel' }), layerOf: (id) => view.container.querySelector(`[data-element-id="${id}"]`).closest('svg > g > g') };
  };
  afterEach(() => { document.documentElement.classList.remove('sb-drawing'); });

  it('the old tool id „fill” is the same tool; an empty one is the pointer', () => {
    expect(boardTool('fill')).toBe('select');
    expect(boardTool('pen')).toBe('pen');
    expect(boardTool('')).toBe('select');
    expect(boardTool(undefined)).toBe('select');
  });

  it('one pointer button, pressed by default on a plain page (page layout and room dock, teacher and student)', () => {
    const { unmount } = render(<StudentBoard studentId="s1" user={user} service={fakeService()} />);
    expect(screen.getAllByRole('button', { name: 'Vali ja täida' })).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Vali ja täida' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Vali ja täida' })).toHaveAttribute('title', expect.stringContaining('(V)'));
    expect(screen.queryByRole('button', { name: 'Täida töölehte' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Vali ja liiguta' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Pliiats' })).toHaveAttribute('aria-pressed', 'false');
    unmount();
    render(<StudentBoard studentId="s1" user={{ uid: 't1', displayName: 'Õpetaja' }} staff variant="room" service={fakeService({ pages })} worksheets={sheets} onPointer={() => {}} />);
    const dock = screen.getByRole('toolbar', { name: 'Tahvli tööriistad' });
    expect(dock.querySelectorAll('[aria-label="Vali ja täida"]')).toHaveLength(1);
    expect(dock.querySelector('[aria-label="Täida töölehte"]')).toBeNull();
    expect(dock.querySelector('[aria-label="Vali ja täida"]')).toHaveAttribute('aria-pressed', 'true');
  });

  it('on the sheet the layer lets the fields take clicks and typing; only the user\'s own board parts take the pointer', async () => {
    const { svg, layerOf } = sheetBoard();
    await screen.findByText('Loe ja vasta.');
    expect(document.querySelector('.sb-stage')).toHaveClass('tool-select', 'has-worksheet');
    expect(svg.style.pointerEvents).toBe('none');
    expect(layerOf('n1')).toHaveAttribute('pointer-events', 'auto');
    // a teacher's picture for the student and a highlighter line over the text let the clicks through to the sheet
    expect(layerOf('img')).not.toHaveAttribute('pointer-events');
    expect(layerOf('mk')).not.toHaveAttribute('pointer-events');
    const field = screen.getByLabelText('Vastus');
    fireEvent.pointerDown(field, { button: 0, pointerType: 'mouse' });
    expect(document.documentElement.classList.contains('sb-drawing')).toBe(false);
    const select = new globalThis.Event('selectstart', { bubbles: true, cancelable: true });
    field.dispatchEvent(select);
    expect(select.defaultPrevented).toBe(false);
    fireEvent.change(field, { target: { value: 'Ma elan Tartus.' } });
    expect(field).toHaveValue('Ma elan Tartus.');
  });

  it('a board part on the sheet is selected, moved and deleted; a click on the sheet clears the selection', async () => {
    const { service, svg, container } = sheetBoard();
    await screen.findByText('Loe ja vasta.');
    const note = container.querySelector('[data-element-id="n1"]');
    await act(async () => { fireEvent.pointerDown(note, { clientX: 120, clientY: 120, button: 0, pointerType: 'mouse' }); });
    // while it is held the whole layer follows the pointer
    expect(svg.style.pointerEvents).toBe('');
    await act(async () => { fireEvent.pointerMove(svg, { clientX: 150, clientY: 160 }); });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 150, clientY: 160 }); });
    await waitFor(() => expect(service.data['page:ws'].find((e) => e.id === 'n1')).toMatchObject({ x: 130, y: 140 }));
    expect(svg.style.pointerEvents).toBe('none');
    expect(document.documentElement.classList.contains('sb-drawing')).toBe(false);
    expect(screen.getByRole('toolbar', { name: 'Valitud' })).toBeInTheDocument();
    // a press on the sheet: the selection goes, the field gets the click
    await act(async () => { fireEvent.pointerDown(screen.getByText('Loe ja vasta.'), { button: 0, pointerType: 'mouse' }); });
    expect(screen.queryByRole('toolbar', { name: 'Valitud' })).toBeNull();
    // selected again and removed with Delete
    await act(async () => { fireEvent.pointerDown(container.querySelector('[data-element-id="n1"]'), { clientX: 140, clientY: 150, button: 0, pointerType: 'mouse' }); });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 140, clientY: 150 }); });
    await act(async () => { fireEvent.keyDown(window, { key: 'Delete' }); });
    await waitFor(() => expect(service.data['page:ws'].map((e) => e.id)).toEqual(['img', 'mk']));
  });

  it('a press held on a board part and released off the board never leaves the layer covering the fields', async () => {
    const { svg, container } = sheetBoard();
    await screen.findByText('Loe ja vasta.');
    await act(async () => { fireEvent.pointerDown(container.querySelector('[data-element-id="n1"]'), { clientX: 120, clientY: 120, button: 0, pointerType: 'mouse' }); });
    expect(svg.style.pointerEvents).toBe('');
    await act(async () => { fireEvent.pointerUp(document.body, { clientX: 5, clientY: 900 }); });
    await waitFor(() => expect(svg.style.pointerEvents).toBe('none'));
    expect(document.documentElement.classList.contains('sb-drawing')).toBe(false);
  });

  it('a frame drawn on the empty desk beside the sheet selects the board parts in it', async () => {
    const { container } = sheetBoard();
    await screen.findByText('Loe ja vasta.');
    const stage = container.querySelector('.sb-stage');
    await act(async () => { fireEvent.pointerDown(stage, { clientX: 60, clientY: 60, button: 0, pointerType: 'mouse' }); });
    await act(async () => { fireEvent.pointerMove(stage, { clientX: 260, clientY: 240 }); });
    await act(async () => { fireEvent.pointerUp(stage, { clientX: 260, clientY: 240 }); });
    expect(screen.getByRole('toolbar', { name: 'Valitud' })).toBeInTheDocument();
    expect(document.documentElement.classList.contains('sb-drawing')).toBe(false);
  });

  it('the V key takes the pointer back from the pen', () => {
    render(<StudentBoard studentId="s1" user={user} service={fakeService()} />);
    fireEvent.click(screen.getByRole('button', { name: 'Pliiats' }));
    expect(document.querySelector('.sb-stage')).toHaveClass('tool-pen');
    fireEvent.keyDown(window, { key: 'v' });
    expect(document.querySelector('.sb-stage')).toHaveClass('tool-select');
    expect(screen.getByRole('button', { name: 'Vali ja täida' })).toHaveAttribute('aria-pressed', 'true');
  });
});
