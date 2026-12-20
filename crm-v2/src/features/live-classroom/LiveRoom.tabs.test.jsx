import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, vi } from 'vitest';
import LiveRoom from './LiveRoom.jsx';
import { sampleDocument } from '../worksheet-studio/engine/sample.js';
import { beforeAll as preloadBeforeAll } from 'vitest';
import { preloadLiveClassroomParts } from './lazyParts.testkit.js';

// the room's views and panels are lazy: load them once, so the tests wait for behaviour, not for module loading
preloadBeforeAll(() => preloadLiveClassroomParts(), 60000);

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };
globalThis.PointerEvent = globalThis.PointerEvent || class PointerEvent extends globalThis.MouseEvent {};

const invitation = { id: 'inv-now', roomKey: 'inv-now', studentId: 's-1', studentName: 'Julia', teacherName: 'Pavel', title: 'Eesti keel', status: 'accepted', respondedAt: new Date().toISOString() };
const assignment = (id, title, roomKey, openedAt) => ({ id, title, status: 'assigned', studentId: 's-1', liveRoomKey: roomKey, liveOpenedAt: openedAt, worksheetDoc: sampleDocument(), answers: {} });
const today = assignment('c1', 'Täna', 'inv-now', '2026-11-04T15:00:00.000Z');
const past = [
  today,
  assignment('b1', 'Eelmine', 'inv-old2', '2026-10-27T15:00:00.000Z'),
  assignment('a1', 'Vana', 'inv-old1', '2026-10-20T15:00:00.000Z'),
];

function services() {
  const pages = [
    { id: 'p1', title: 'Tööleht: Vana' }, { id: 'p2', title: 'Tööleht: Eelmine' }, { id: 'p3', title: 'Tund 20.10.2026' }, { id: 'p4', title: 'Tööleht: Täna' },
  ];
  return {
    board: {
      subscribePages: vi.fn((id, onChange) => { onChange(pages); return vi.fn(); }),
      subscribeElements: vi.fn((id, page, onChange) => { onChange([]); return vi.fn(); }),
      add: vi.fn(async () => 'e1'), update: vi.fn(async () => {}), remove: vi.fn(async () => {}), clear: vi.fn(async () => 0), addPage: vi.fn(async () => 'px'),
    },
    chat: { subscribeByStudent: vi.fn((id, onChange) => { onChange([]); return vi.fn(); }), send: vi.fn() },
    library: { list: vi.fn().mockResolvedValue({ curriculumLessons: [] }), assign: vi.fn(), uploadFile: vi.fn() },
    homework: {
      subscribeRoomWorksheets: vi.fn((query, onChange) => { onChange([today]); return vi.fn(); }),
      subscribeStudentLiveWorksheets: vi.fn((id, onChange) => { onChange(past); return vi.fn(); }),
      subscribeWorksheetAssignment: vi.fn((id, onChange) => { onChange(past.find((item) => item.id === id) || today); return vi.fn(); }),
    },
    call: {
      signalService: { subscribe: vi.fn(() => vi.fn()), send: vi.fn().mockResolvedValue(undefined) },
      presenceService: { heartbeat: vi.fn().mockResolvedValue(undefined), markOffline: vi.fn().mockResolvedValue(undefined), subscribe: vi.fn((id, onChange) => { onChange([]); return vi.fn(); }) },
    },
    countdown: { subscribe: vi.fn((kind, id, onChange) => { onChange(null, {}); return vi.fn(); }), set: vi.fn() },
  };
}

function renderRoom(role, s, extra = {}) {
  const user = role === 'teacher' ? { uid: 'teach', displayName: 'Pavel', roles: ['teacher'] } : { uid: 'stud', displayName: 'Julia', roles: ['student'] };
  render(<MemoryRouter><LiveRoom invitation={invitation} role={role} user={user} callProps={s.call} boardService={s.board} messagesRepository={s.chat} library={s.library}
    worksheetProps={{ homework: s.homework, library: s.library }} recordingService={{ subscribeForStudent: vi.fn(() => vi.fn()) }} countdownService={s.countdown}
    streams={{ local: null, remote: null }} onLeave={vi.fn()} onEndLesson={vi.fn()} student={{ subject: 'Eesti keel', recordingConsent: false }} {...extra} /></MemoryRouter>);
}

// the accessible name keeps the full page title; the visible label is compact (BoardPageTabs)
const tabs = () => within(screen.getByRole('tablist', { name: 'Tahvli lehed' })).getAllByRole('tab').map((tab) => tab.getAttribute('aria-label') || tab.textContent);

describe('the worksheet tabs in the live lesson', () => {
  it('shows only this lesson\'s sheet; older sheets wait in „Varasemad tunnid” grouped by lesson date', async () => {
    renderRoom('student', services());
    await waitFor(() => expect(tabs()).toContain('Tööleht: Täna'));
    // board pages that are not worksheets stay as they are
    expect(tabs()).toEqual(['Tahvel', 'Tund 20.10.2026', 'Tööleht: Täna']);
    const older = screen.getByRole('combobox', { name: 'Varasemad tunnid' });
    const groups = [...older.querySelectorAll('optgroup')].map((group) => [group.label, [...group.querySelectorAll('option')].map((option) => option.textContent)]);
    expect(groups).toEqual([['27.10.2026', ['Eelmine']], ['20.10.2026', ['Vana']]]);
  });

  it('an older sheet opened from the list becomes a tab until the student closes it', async () => {
    renderRoom('student', services());
    const older = await screen.findByRole('combobox', { name: 'Varasemad tunnid' });
    act(() => { fireEvent.change(older, { target: { value: 'a1' } }); });
    expect(await screen.findByRole('tab', { name: 'Tööleht: Vana' })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(screen.getByRole('tab', { name: 'Tahvel' }));
    expect(screen.getByRole('tab', { name: 'Tööleht: Vana' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Sulge „Tööleht: Vana”' }));
    expect(screen.queryByRole('tab', { name: 'Tööleht: Vana' })).toBeNull();
  });

  it('the teacher gets the same rule: only this lesson\'s sheet as a tab, older ones in „Varasemad tunnid”', async () => {
    renderRoom('teacher', services());
    await waitFor(() => expect(tabs()).toContain('Tööleht: Täna'));
    expect(tabs()).toEqual(['Tahvel', 'Tund 20.10.2026', 'Tööleht: Täna']);
    const older = screen.getByRole('combobox', { name: 'Varasemad tunnid' });
    act(() => { fireEvent.change(older, { target: { value: 'b1' } }); });
    expect(await screen.findByRole('tab', { name: 'Tööleht: Eelmine' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('button', { name: 'Sulge „Tööleht: Eelmine”' })).toBeInTheDocument();
  });

  it('the tab bar is a toolbar above the board: the sheet is not inside it and the label has no „Tööleht:” prefix', async () => {
    renderRoom('student', services());
    const list = await screen.findByRole('tablist', { name: 'Tahvli lehed' });
    const bar = list.closest('.sb-room-pages');
    const stage = document.querySelector('.sb-stage');
    expect(bar).not.toBeNull();
    expect(stage).not.toBeNull();
    expect(bar.contains(stage)).toBe(false);
    expect(stage.contains(bar)).toBe(false);
    expect(bar.compareDocumentPosition(stage) & globalThis.Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole('tab', { name: 'Tööleht: Täna' })).toHaveTextContent(/^Täna$/);
  });
});

describe('„Õpilane räägib · otse” in the teacher side panel', () => {
  // the side panel is for desktop / tablet widths
  const realMatchMedia = globalThis.matchMedia;
  beforeEach(() => { globalThis.matchMedia = (query) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }); });
  afterEach(() => { globalThis.matchMedia = realMatchMedia; });
  it('is on top of the teacher panel in an Estonian lesson and never in the learner\'s room', async () => {
    renderRoom('teacher', services());
    // a busy runner renders the whole teacher room slowly
    const card = await screen.findByRole('region', { name: 'Õpilane räägib · otse', hidden: true }, { timeout: 5000 });
    // the card has no consent (student card recordingConsent false): it says so instead of listening
    expect(within(card).getByRole('status', { hidden: true }).textContent).toContain('nõusolekut pole');
  });
  it('is not rendered for the learner', async () => {
    renderRoom('student', services());
    await screen.findByRole('tablist', { name: 'Tahvli lehed' });
    expect(screen.queryByRole('region', { name: 'Õpilane räägib · otse', hidden: true })).toBe(null);
  });
});

describe('the layered live lesson (teacher, desktop / tablet)', () => {
  const realMatchMedia = globalThis.matchMedia;
  beforeEach(() => { globalThis.matchMedia = (query) => ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }); });
  afterEach(() => { globalThis.matchMedia = realMatchMedia; globalThis.localStorage?.removeItem?.('keelesepp.liveTeacherPanel'); });
  const planService = () => ({ subscribe: vi.fn((key, onChange) => { globalThis.queueMicrotask(() => onChange(null)); return vi.fn(); }), save: vi.fn(async () => {}) });

  it('Kiht 1 is the default view; the other tools wait behind „Rohkem”', async () => {
    renderRoom('teacher', services(), { planService: planService() });
    const lesson = await screen.findByRole('region', { name: 'Tund praegu', hidden: true }, { timeout: 5000 });
    expect(within(lesson).getByRole('region', { name: 'Praegu: Soojendus', hidden: true })).toBeInTheDocument();
    expect(within(lesson).getByRole('region', { name: 'Abiline', hidden: true })).toBeInTheDocument();
    // the bar keeps only the essentials: no chat / timer / poll buttons, they are in the menu
    expect(screen.queryByRole('button', { name: 'Vestlus' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Taimer' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Rohkem' }));
    const menu = screen.getByRole('menu', { name: 'Rohkem' });
    for (const name of [/Vestlus/, /Taimer/, /Kiirküsimus/, /Materjalid/, /Sõnad/, 'Vead ja reeglid', 'Eesmärgid', /Tunniplaan ja kohalolu/, 'Anna kodutöö']) {
      expect(within(menu).getByRole('menuitem', { name })).toBeInTheDocument();
    }
  });

  it('„Lõpeta tund” opens one screen: what was done, homework, marking — ending works as before', async () => {
    const onEndLesson = vi.fn();
    renderRoom('teacher', services(), { planService: planService(), onEndLesson, homeworkService: { listForLesson: vi.fn(async () => []), createFromLesson: vi.fn() } });
    fireEvent.click(await screen.findByRole('button', { name: 'Lõpeta tund' }));
    const end = await screen.findByRole('region', { name: 'Tunni lõpp' });
    expect(await within(end).findByRole('region', { name: 'Mis tehti' }, { timeout: 5000 })).toBeInTheDocument();
    for (const name of ['Kodutöö', 'Märkimine']) expect(within(end).getByRole('region', { name })).toBeInTheDocument();
    expect(within(end).getByRole('group', { name: 'Kohalolu: Julia' })).toBeInTheDocument();
    // a held mark needs the note: untick the calendar mark to end without one (the same rule as the drawer)
    fireEvent.click(within(end).getByRole('checkbox', { name: /Märgi tund kalendris|Tund ei olnud kalendris/ }));
    fireEvent.click(within(end).getByRole('button', { name: 'Lõpeta ilma kokkuvõtteta' }));
    await waitFor(() => expect(onEndLesson).toHaveBeenCalledWith(expect.objectContaining({ confirmed: true, endMark: 'skip' })));
    fireEvent.click(within(end).getByRole('button', { name: /Tagasi tundi/ }));
    expect(screen.queryByRole('region', { name: 'Tunni lõpp' })).toBeNull();
  });
});
