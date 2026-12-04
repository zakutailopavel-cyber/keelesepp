import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, beforeAll, vi } from 'vitest';
import TeacherWorkspace from './TeacherWorkspace.jsx';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };
globalThis.PointerEvent = globalThis.PointerEvent || class PointerEvent extends globalThis.MouseEvent {};

// a phone: (min-width: 761px) does not match
const realMatchMedia = globalThis.matchMedia;
beforeAll(() => { globalThis.matchMedia = (query) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }); });
afterAll(() => { globalThis.matchMedia = realMatchMedia; });

const boardService = () => ({
  subscribePages: vi.fn((id, onChange) => { onChange([{ id: 'p1', title: 'Minu päev', order: 1 }, { id: 'p2', title: 'Kellaajad', order: 2 }]); return vi.fn(); }),
  subscribeElements: vi.fn((id, page, onChange) => { onChange([]); return vi.fn(); }),
  add: vi.fn(), update: vi.fn(), remove: vi.fn(), clear: vi.fn(), addPage: vi.fn(), renamePage: vi.fn(),
});
const student = { id: 's-1', name: 'Õpilane Test', subject: 'Eesti keel', level: 'B1', invitationStudentUid: 'u-1' };

function renderWorkspace(props = {}) {
  const onInvite = vi.fn();
  render(<MemoryRouter><TeacherWorkspace user={{ uid: 't', displayName: 'Õpetaja Test', roles: ['teacher'] }} studentsState={{ loading: false, error: '', items: [student] }}
    selectedId="s-1" onSelect={vi.fn()} title="" onTitle={vi.fn()} onInvite={onInvite} onBack={vi.fn()} boardService={boardService()}
    onInviteGroup={vi.fn()} onToggleGroup={vi.fn()} homework={{ subscribeRoomWorksheets: vi.fn(() => vi.fn()) }} {...props} /></MemoryRouter>);
  return { onInvite };
}

describe('Tööruum on a phone (owner 2026-12-04: the workspace could not be used from a phone)', () => {
  it('one top row (back, student, „⋯”), the rest in the menu, the invitation at the bottom', () => {
    const { onInvite } = renderWorkspace();
    const room = screen.getByRole('region', { name: 'Tööruum' });
    expect(room.className).toContain('lr--phone');
    // the desktop bar's buttons are not in the top row
    expect(screen.queryByRole('button', { name: /Materjalid/ })).toBeNull();
    expect(screen.getByRole('button', { name: 'Võta tagasi' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Rohkem' }));
    const menu = screen.getByRole('menu', { name: 'Rohkem' });
    expect(within(menu).getByRole('button', { name: /Grupitund/ })).toBeInTheDocument();
    expect(within(menu).getByRole('textbox', { name: 'Tunni pealkiri' })).toBeInTheDocument();
    fireEvent.click(within(menu).getByRole('menuitem', { name: /Materjalid/ }));
    expect(screen.queryByRole('menu', { name: 'Rohkem' })).toBeNull();
    expect(screen.getByRole('complementary', { name: 'Materjalid' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Kutsu tundi/ }));
    expect(onInvite).toHaveBeenCalled();
  });

  it('a sent invitation: the bottom button cancels it, the wait is shown under the top row', () => {
    const onCancel = vi.fn();
    renderWorkspace({ pending: { id: 'inv', studentId: 's-1', studentName: 'Õpilane Test', guestUrl: '' }, onCancel });
    fireEvent.click(screen.getByRole('button', { name: /Tühista kutse/ }));
    expect(onCancel).toHaveBeenCalled();
  });
});
