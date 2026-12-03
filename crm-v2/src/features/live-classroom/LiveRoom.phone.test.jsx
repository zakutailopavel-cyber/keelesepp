import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterAll, beforeAll, beforeEach, vi } from 'vitest';
import LiveRoom from './LiveRoom.jsx';
import { preloadLiveClassroomParts } from './lazyParts.testkit.js';

// the room's views and panels are lazy: load them once, so the tests wait for behaviour, not for module loading
beforeAll(() => preloadLiveClassroomParts(), 60000);

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };
globalThis.PointerEvent = globalThis.PointerEvent || class PointerEvent extends globalThis.MouseEvent {};

// a phone: (min-width: 761px) does not match
const realMatchMedia = globalThis.matchMedia;
beforeAll(() => { globalThis.matchMedia = (query) => ({ matches: false, media: query, addEventListener() {}, removeEventListener() {} }); });
afterAll(() => { globalThis.matchMedia = realMatchMedia; });

const invitation = { id: 'inv-1', roomKey: 'inv-1', studentId: 's-1', studentName: 'Õpilane Test', teacherName: 'Õpetaja Test', title: 'Eesti keel', status: 'accepted', respondedAt: new Date().toISOString() };
const boardService = () => ({
  subscribePages: vi.fn((id, onChange) => { onChange([{ id: 'p1', title: 'Minu päev', order: 1 }, { id: 'p2', title: 'Kellaajad', order: 2 }]); return vi.fn(); }),
  subscribeElements: vi.fn((id, page, onChange) => { onChange([]); return vi.fn(); }),
  add: vi.fn(), update: vi.fn(), remove: vi.fn(), clear: vi.fn(), addPage: vi.fn(), renamePage: vi.fn(),
});
function renderRoom(role) {
  const user = role === 'teacher' ? { uid: 'teach', displayName: 'Õpetaja Test', roles: ['teacher'] } : { uid: 'stud', displayName: 'Õpilane Test', roles: ['student'] };
  const callProps = {
    signalService: { subscribe: vi.fn(() => vi.fn()), send: vi.fn().mockResolvedValue(undefined) },
    presenceService: { heartbeat: vi.fn().mockResolvedValue(undefined), markOffline: vi.fn().mockResolvedValue(undefined), subscribe: vi.fn(() => vi.fn()) },
    turnService: null,
  };
  return render(<MemoryRouter><LiveRoom invitation={invitation} role={role} user={user} callProps={callProps} boardService={boardService()}
    messagesRepository={{ subscribeByStudent: vi.fn(() => vi.fn()), send: vi.fn() }} library={{ list: vi.fn().mockResolvedValue({ curriculumLessons: [] }) }}
    worksheetProps={{ homework: { subscribeRoomWorksheets: vi.fn(() => vi.fn()) } }} recordingService={{ subscribeForStudent: vi.fn(() => vi.fn()) }}
    streams={{ local: null, remote: null }} onLeave={vi.fn()} onEndLesson={vi.fn()} student={{ subject: 'Eesti keel', recordingConsent: false }} /></MemoryRouter>);
}

beforeEach(() => { globalThis.localStorage.clear(); });

describe('LiveRoom on a phone (one top bar, avatar, pages at the bottom)', () => {
  it('the student gets one bar: the other person as an avatar that opens the video; the call status is in „⋯”', () => {
    renderRoom('student');
    const room = screen.getByRole('region', { name: 'Tunniruum' });
    expect(room.className).toContain('lr--phone');
    expect(room.className).not.toContain('is-video-open');
    expect(screen.queryByRole('button', { name: 'Vestlus' })).toBeNull();
    const avatar = screen.getByRole('button', { name: /^Näita videot: Õpetaja Test/ });
    fireEvent.click(avatar);
    expect(room.className).toContain('is-video-open');
    expect(screen.getByRole('button', { name: /^Peida video: Õpetaja Test/ })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Rohkem' }));
    const menu = screen.getByRole('menu', { name: 'Rohkem' });
    expect(within(menu).getByRole('status')).toHaveTextContent('Ootan, kuni õpetaja alustab kõnet');
    expect(within(menu).getByRole('menuitem', { name: /Vestlus/ })).toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: /Tunni info/ })).toBeInTheDocument();
    expect(within(menu).getByRole('menuitem', { name: 'Kontrolli seadet' })).toBeInTheDocument();
  });

  it('the pages are „Leht n/m ▾” at the bottom and open as a list; the teacher starts the call from the bottom', () => {
    renderRoom('teacher');
    expect(screen.getByRole('button', { name: 'Alusta' })).toHaveClass('lr-phone-action');
    const picker = screen.getByRole('button', { name: /^Lehed · / });
    expect(picker).toHaveTextContent('Tahvel');
    fireEvent.click(picker);
    const list = screen.getByRole('menu', { name: 'Lehed' });
    fireEvent.click(within(list).getByRole('menuitemradio', { name: 'Kellaajad' }));
    expect(screen.getByRole('button', { name: /^Lehed · / })).toHaveTextContent('Leht 2/2');
  });
});
