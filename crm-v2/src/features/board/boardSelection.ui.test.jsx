import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { vi } from 'vitest';
import StudentBoard from './StudentBoard.jsx';

// Working with several elements (tahvel audit 2026-12-20, S1–S8): select all, arrow keys, the group's frame,
// align, Alt-drag, the right-click menu and a stacking order that a move does not change.
globalThis.PointerEvent = globalThis.PointerEvent || class PointerEvent extends globalThis.MouseEvent {};

// like the server: a changed element is listed last (its `updatedAt` is the newest)
function fakeService(board) {
  const data = { board: [...board] };
  let listener = null;
  let seq = 0;
  const emit = () => listener?.([...data.board]);
  return {
    data,
    subscribePages: vi.fn((_s, onChange) => { onChange([]); return () => {}; }),
    subscribeElements: vi.fn((_s, _p, onChange) => { listener = onChange; onChange([...data.board]); return () => { listener = null; }; }),
    add: vi.fn(async (_s, _p, element) => { seq += 1; const id = `new-${seq}`; data.board = [...data.board, { id, ...element, revision: 1 }]; emit(); return id; }),
    update: vi.fn(async (_s, _p, element, patch) => {
      const item = data.board.find((entry) => entry.id === element.id);
      data.board = [...data.board.filter((entry) => entry.id !== element.id), { ...item, ...patch }];
      emit();
    }),
    remove: vi.fn(async (_s, _p, id) => { data.board = data.board.filter((item) => item.id !== id); emit(); }),
    clear: vi.fn(async () => 0),
    addPage: vi.fn(async () => 'pg'),
    renamePage: vi.fn(async () => {}),
  };
}
const user = { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] };
const note = (id, x, y) => ({ id, type: 'note', x, y, w: 50, h: 50, text: id, color: '#FEF3C7' });
const at = (service, id) => service.data.board.find((item) => item.id === id);
const setup = (board) => {
  const service = fakeService(board);
  const view = render(<StudentBoard studentId="s-1" user={user} staff service={service} variant="room" />);
  return { service, ...view, svg: screen.getByRole('img', { name: 'Õpilase tahvel' }) };
};
const drawnOrder = (container) => [...new Set([...container.querySelectorAll('svg [data-element-id]')].map((node) => node.dataset.elementId))];

describe('StudentBoard: several elements at once', () => {
  it('Ctrl+A selects all, the arrow keys move them as one undo step, Esc clears', async () => {
    const { service } = setup([note('a', 100, 100), note('b', 200, 100)]);
    await act(async () => { fireEvent.keyDown(document.body, { key: 'a', ctrlKey: true }); });
    expect(screen.getByRole('toolbar', { name: 'Valitud' })).toBeInTheDocument();
    for (let i = 0; i < 3; i += 1) await act(async () => { fireEvent.keyDown(window, { key: 'ArrowRight', shiftKey: true }); });
    await act(async () => { fireEvent.keyDown(window, { key: 'ArrowDown' }); });
    // nothing is written until the series pauses; then one write per element
    expect(service.update).not.toHaveBeenCalled();
    await waitFor(() => expect(service.update).toHaveBeenCalledTimes(2), { timeout: 2000 });
    expect(at(service, 'a')).toMatchObject({ x: 130, y: 101 });
    expect(at(service, 'b')).toMatchObject({ x: 230, y: 101 });
    await act(async () => { fireEvent.keyDown(window, { key: 'z', ctrlKey: true }); });
    await waitFor(() => expect(at(service, 'a')).toMatchObject({ x: 100, y: 100 }));
    expect(at(service, 'b')).toMatchObject({ x: 200, y: 100 });
    await act(async () => { fireEvent.keyDown(window, { key: 'Escape' }); });
    expect(screen.queryByRole('toolbar', { name: 'Valitud' })).toBeNull();
  });

  it('aligns the selection from its toolbar; a moved element keeps its place in the stack', async () => {
    const { service, container } = setup([note('a', 100, 100), note('b', 200, 140), note('c', 300, 120)]);
    await act(async () => { fireEvent.keyDown(document.body, { key: 'a', metaKey: true }); });
    fireEvent.click(screen.getByRole('button', { name: 'Joonda üles' }));
    await waitFor(() => expect(at(service, 'b')).toMatchObject({ y: 100 }));
    expect(at(service, 'c')).toMatchObject({ y: 100 });
    // the server now lists b and c last; on screen the order is still a, b, c
    expect(service.data.board.map((item) => item.id)).toEqual(['a', 'b', 'c']);
    await act(async () => { fireEvent.keyDown(document.body, { key: 'a', metaKey: true }); });
    fireEvent.click(screen.getByRole('button', { name: 'Jaota rõhtsalt' }));
    await waitFor(() => expect(service.update).toHaveBeenCalledTimes(2));
    await act(async () => { fireEvent.keyDown(window, { key: 'Escape' }); });
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    await act(async () => { fireEvent.pointerDown(container.querySelector('[data-element-id="a"]'), { clientX: 110, clientY: 110, button: 0 }); });
    await act(async () => { fireEvent.pointerMove(svg, { clientX: 150, clientY: 110 }); });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 150, clientY: 110 }); });
    await waitFor(() => expect(at(service, 'a')).toMatchObject({ x: 140 }));
    expect(service.data.board.at(-1).id).toBe('a');
    expect(drawnOrder(container)).toEqual(['a', 'b', 'c']);
  });

  it('resizes a group by its frame: places and sizes scale together', async () => {
    const { service, container, svg } = setup([note('a', 100, 100), note('b', 200, 100)]);
    await act(async () => { fireEvent.keyDown(document.body, { key: 'a', ctrlKey: true }); });
    const handles = container.querySelectorAll('[data-handle^="g-"]');
    expect(handles).toHaveLength(8);
    const corner = container.querySelector('[data-handle="g-se"]');
    // the group is 100…250 × 100…150: the corner dragged 150 to the right doubles its width
    await act(async () => { fireEvent.pointerDown(corner, { clientX: 250, clientY: 150, button: 0 }); });
    await act(async () => { fireEvent.pointerMove(svg, { clientX: 400, clientY: 200 }); });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 400, clientY: 200 }); });
    await waitFor(() => expect(service.update).toHaveBeenCalledTimes(2));
    expect(at(service, 'a')).toMatchObject({ x: 100, y: 100, w: 100, h: 100 });
    expect(at(service, 'b')).toMatchObject({ x: 300, y: 100, w: 100, h: 100 });
  });

  it('Alt-drag leaves the original and drops a copy; the right-click menu duplicates and pastes', async () => {
    const { service, container, svg } = setup([note('a', 100, 100)]);
    await act(async () => { fireEvent.pointerDown(container.querySelector('[data-element-id="a"]'), { clientX: 110, clientY: 110, button: 0, altKey: true }); });
    await act(async () => { fireEvent.pointerMove(svg, { clientX: 210, clientY: 110 }); });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 210, clientY: 110 }); });
    await waitFor(() => expect(service.add).toHaveBeenCalledWith('s-1', null, expect.objectContaining({ type: 'note', x: 200, y: 100, text: 'a' }), user));
    expect(at(service, 'a')).toMatchObject({ x: 100, y: 100 });
    expect(service.update).not.toHaveBeenCalled();

    await act(async () => { fireEvent.contextMenu(container.querySelector('[data-element-id="a"]'), { clientX: 110, clientY: 110 }); });
    const menu = screen.getByRole('menu', { name: 'Tahvli toimingud' });
    expect(menu).toHaveTextContent('Kopeeri');
    expect(menu).toHaveTextContent('Kustuta');
    expect(screen.getByRole('menuitem', { name: /Kleebi/ })).toBeDisabled();
    fireEvent.click(screen.getByRole('menuitem', { name: /Kopeeri/ }));
    expect(screen.queryByRole('menu')).toBeNull();
    // on an empty place: paste where the menu was opened
    await act(async () => { fireEvent.contextMenu(svg, { clientX: 500, clientY: 300 }); });
    await act(async () => { fireEvent.click(screen.getByRole('menuitem', { name: /Kleebi/ })); });
    await waitFor(() => expect(service.add).toHaveBeenLastCalledWith('s-1', null, expect.objectContaining({ type: 'note', x: 500, y: 300 }), user));
  });

  it('an empty rectangle is caught inside, not only on its outline', () => {
    const { container } = setup([{ id: 'r', type: 'shape', shape: 'rect', x: 10, y: 10, w: 200, h: 100, color: '#000', strokeWidth: 3 }]);
    const shape = container.querySelector('rect[data-element-id="r"]');
    expect(shape.getAttribute('fill')).toBe('transparent');
    expect(shape).toHaveClass('sb-hollow');
  });
});
