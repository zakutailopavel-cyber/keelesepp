import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import StudentBoard from './StudentBoard.jsx';
import { HOLD_MS } from './ink.js';

globalThis.PointerEvent = globalThis.PointerEvent || class PointerEvent extends globalThis.MouseEvent {};

function fakeService() {
  const data = [];
  let listener = null;
  return {
    subscribePages: vi.fn((_s, onChange) => { onChange([]); return () => {}; }),
    subscribeElements: vi.fn((_s, _p, onChange) => { listener = onChange; onChange([...data]); return () => {}; }),
    add: vi.fn(async (_s, _p, element) => { data.push({ id: `n${data.length + 1}`, ...element }); listener?.([...data]); return `n${data.length}`; }),
    update: vi.fn(async () => {}), remove: vi.fn(async () => {}), clear: vi.fn(async () => 0),
    addPage: vi.fn(async () => 'pg'), renamePage: vi.fn(async () => {}),
  };
}
const user = { uid: 'stud-1', displayName: 'Mari', roles: ['student'] };

afterEach(() => vi.useRealTimers());

// a rough rectangle with the pen, in small steps
function drawBox(svg) {
  const corners = [[20, 20], [260, 20], [260, 160], [20, 160], [20, 26]];
  fireEvent.pointerDown(svg, { clientX: 20, clientY: 20, button: 0 });
  for (let i = 0; i < corners.length - 1; i += 1) {
    const [x1, y1] = corners[i];
    const [x2, y2] = corners[i + 1];
    for (let t = 1; t <= 12; t += 1) fireEvent.pointerMove(svg, { clientX: x1 + ((x2 - x1) * t) / 12, clientY: y1 + ((y2 - y1) * t) / 12 });
  }
}

describe('pen: hold → a clean shape', () => {
  it('a pen held still at the end of a box saves a rectangle, not a line', async () => {
    vi.useFakeTimers();
    const service = fakeService();
    render(<StudentBoard studentId="s-1" user={user} service={service} />);
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    fireEvent.click(screen.getByRole('button', { name: 'Pliiats' }));
    drawBox(svg);
    act(() => { vi.advanceTimersByTime(HOLD_MS + 10); });
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 20, clientY: 26 }); });
    expect(service.add).toHaveBeenCalledTimes(1);
    const saved = service.add.mock.calls[0][2];
    expect(saved).toMatchObject({ type: 'shape', shape: 'rect' });
    expect(saved.w).toBeGreaterThan(200);
  });

  it('lifted at once, the same box stays a hand-drawn line', async () => {
    const service = fakeService();
    render(<StudentBoard studentId="s-1" user={user} service={service} />);
    const svg = screen.getByRole('img', { name: 'Õpilase tahvel' });
    fireEvent.click(screen.getByRole('button', { name: 'Pliiats' }));
    drawBox(svg);
    await act(async () => { fireEvent.pointerUp(svg, { clientX: 20, clientY: 26 }); });
    expect(service.add.mock.calls[0][2]).toMatchObject({ type: 'stroke' });
    expect(service.add.mock.calls[0][2].points.length).toBeLessThanOrEqual(800);
  });
});
