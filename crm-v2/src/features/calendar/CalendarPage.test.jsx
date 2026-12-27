import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, beforeEach, vi } from 'vitest';
import CalendarPage from './CalendarPage.jsx';
import ConfirmHost from '../../components/ui/ConfirmHost.jsx';
import { announceLessonChanged } from './lessonActions.js';
import { shiftDate, toIsoDate } from './calendarView.js';

// jsdom's PointerEvent drops clientX/clientY: without them a drag looks like a click
globalThis.PointerEvent = class PointerEvent extends globalThis.MouseEvent {
  constructor(type, init = {}) { super(type, init); this.pointerId = init.pointerId ?? 1; }
};

const auth = vi.hoisted(() => ({ user: null }));
vi.mock('../../app/AuthContext.jsx', () => ({
  useAuth: () => ({ user: auth.user || { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] } }),
}));

const today = toIsoDate();
// owner 2026-12-13: a new „Toimunud” carries the teacher's note — one-tap marks ask it (askLessonNote → prompt here)
const NOTE = 'Tegime: partitiiv ja lugemine.';
beforeEach(() => { globalThis.prompt = () => NOTE; });
const fillNote = (scope) => { const field = within(scope).getAllByRole('textbox').find((node) => node.closest('.lnote')); if (field && !field.value) fireEvent.change(field, { target: { value: NOTE } }); };
const lesson = (extra = {}) => ({ id: 'schedule-1', studentId: 's1', studentName: 'Mari Maas', teacher: 'Pavel', teacherUid: 't1', date: today, startDate: today, time: '10:00', duration: 60, recurring: false, status: 'Planeeritud', ...extra });
// drag tests run as if the clock were past today's 10:00 lesson: a move within the 24 h before it asks „Kes palus
// tõsta?” (tested on its own), which would otherwise depend on when the suite runs
const afterTheLesson = () => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(`${today}T20:00:00`)); };
afterEach(() => { vi.useRealTimers(); });
const curriculum = [
  { id: 'b1-1', title: 'Minu päev', level: 'B1', roadmapModuleTitle: 'Igapäevaelu', roadmapModuleNumber: 1, roadmapLessonNumber: 1 },
  { id: 'b1-2', title: 'Sagedus', level: 'B1', roadmapModuleTitle: 'Igapäevaelu', roadmapModuleNumber: 1, roadmapLessonNumber: 2 },
];

function repositories({ events = [], records = [], groups = [], windows = [], notes = [], roomList = [], roomBookings = [], studentTimes = [] } = {}) {
  return {
    studentTimesRepository: { list: vi.fn().mockResolvedValue(studentTimes) },
    noteRepository: { list: vi.fn().mockResolvedValue(notes), save: vi.fn().mockResolvedValue({}) },
    roomRepository: { list: vi.fn().mockResolvedValue(roomList), bookings: vi.fn().mockResolvedValue(roomBookings), save: vi.fn().mockResolvedValue({}) },
    availabilityRepository: { list: vi.fn().mockResolvedValue(windows), save: vi.fn().mockResolvedValue({}) },
    scheduleRepository: {
      list: vi.fn().mockResolvedValue(events),
      create: vi.fn().mockResolvedValue({ id: 'created-1' }),
      update: vi.fn(),
      patch: vi.fn().mockResolvedValue({}),
      remove: vi.fn().mockResolvedValue(undefined),
      restore: vi.fn().mockResolvedValue({}),
      cancel: vi.fn(),
    },
    studentRepository: {
      list: vi.fn().mockResolvedValue({ items: [
        { id: 's1', name: 'Mari Maas', teacher: 'Pavel', teacherUid: 't1', level: 'B1', subject: 'Eesti keel', studentUid: 'mari-user' },
        { id: 's2', name: 'Jaan Tamm', teacher: 'Jelena', teacherUid: 't2' },
      ] }),
    },
    groupRepository: { list: vi.fn().mockResolvedValue(groups), setAttendance: vi.fn(), patchLesson: vi.fn().mockResolvedValue({}) },
    liveRepository: { create: vi.fn().mockResolvedValue({ id: 'inv-1' }) },
    guestRepository: { createLink: vi.fn().mockResolvedValue({ invitationId: 'guest-inv-1', url: 'https://crm.epkoolitus.ee/tund/x' }) },
    teacherRepository: { list: vi.fn().mockResolvedValue([{ id: 't1', name: 'Pavel', role: 'teacher' }, { id: 't2', name: 'Jelena', role: 'teacher' }]) },
    lessonRepository: {
      listForCalendar: vi.fn().mockResolvedValue(records),
      completeFromSchedule: vi.fn().mockResolvedValue({ id: 'lesson-1' }),
      changeMark: vi.fn().mockResolvedValue({}),
      removeMark: vi.fn().mockResolvedValue(undefined),
    },
    libraryRepository: { list: vi.fn().mockResolvedValue({ curriculumLessons: curriculum, exercises: [] }), assign: vi.fn().mockResolvedValue({ count: 1 }) },
  };
}

function renderCalendar(options, path = '/calendar') {
  const props = repositories(options);
  render(<MemoryRouter initialEntries={[path]}><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /><Route path="/live-classroom" element={<LiveLocation />} /></Routes></MemoryRouter>);
  return props;
}

function LiveLocation() {
  const location = useLocation();
  return <p>live room {location.search}</p>;
}

const summary = () => screen.getByText((_, element) => element?.classList?.contains('calendar-filter-summary'));

describe('calendar v2', () => {
  it('rooms: a lesson on site gets a free room; when all are taken it can only be saved as an online lesson', async () => {
    const roomList = [{ id: 'r1', name: 'Kabinet 1' }, { id: 'r2', name: 'Kabinet 2' }];
    const taken = (roomId, scheduleId) => ({ scheduleId, roomId, recurring: false, date: today, day: 'x', time: '10:00', duration: 60, status: 'Planeeritud' });
    const props = renderCalendar({ roomList, roomBookings: [taken('r1', 'other-1')] });
    fireEvent.click(await screen.findByRole('button', { name: /Lisa tund/ }));
    const dialog = await screen.findByRole('dialog', { name: /Uus tund/ });
    fireEvent.change(within(dialog).getByLabelText('Kellaaeg'), { target: { value: '10:00' } });
    const select = within(dialog).getByLabelText('Kabinet');
    expect(within(select).getByRole('option', { name: /Kabinet 1 — hõivatud/ })).toBeDisabled();
    // a student and save: the free room is taken automatically
    fireEvent.change(within(dialog).getByRole('combobox', { name: /Õpilane/ }), { target: { value: 'Mari' } });
    fireEvent.click(await within(dialog).findByRole('option', { name: /Mari Maas/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta tund' }));
    await waitFor(() => expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ roomId: 'r2', roomName: 'Kabinet 2', online: false })));
  });

  it('„Uus tund”: choosing a student offers the student\'s free suitable times; a click fills date and time', async () => {
    const tomorrow = shiftDate(today, 1);
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${tomorrow}T12:00:00`).getDay()];
    renderCalendar({ studentTimes: [{ studentId: 's1', slots: [`${day}-16:00`, `${day}-16:30`, `${day}-17:00`, `${day}-17:30`], preferred: [`${day}-16:00`, `${day}-16:30`] }] });
    fireEvent.click(await screen.findByRole('button', { name: /Lisa tund/ }));
    const dialog = await screen.findByRole('dialog', { name: /Uus tund/ });
    fireEvent.change(within(dialog).getByRole('combobox', { name: /Õpilane/ }), { target: { value: 'Mari' } });
    fireEvent.click(await within(dialog).findByRole('option', { name: /Mari Maas/ }));
    const times = await within(dialog).findByRole('group', { name: 'Õpilase sobivad vabad ajad' });
    fireEvent.click(within(times).getAllByRole('button', { name: /16:00 ★/ })[0]);
    expect(within(dialog).getByLabelText('Kellaaeg')).toHaveValue('16:00');
    expect(within(dialog).getByLabelText('Kuupäev')).toHaveValue(tomorrow);
  });

  it('rooms: all taken → the form says so and saving fails until it is an online lesson', async () => {
    const roomList = [{ id: 'r1', name: 'Kabinet 1' }];
    const props = renderCalendar({ roomList, roomBookings: [{ scheduleId: 'o1', roomId: 'r1', recurring: false, date: today, time: '10:00', duration: 60, status: 'Planeeritud' }] });
    fireEvent.click(await screen.findByRole('button', { name: /Lisa tund/ }));
    const dialog = await screen.findByRole('dialog', { name: /Uus tund/ });
    fireEvent.change(within(dialog).getByLabelText('Kellaaeg'), { target: { value: '10:00' } });
    expect(within(dialog).getByText(/Kõik kabinetid on sel ajal hõivatud/)).toBeInTheDocument();
    fireEvent.change(within(dialog).getByRole('combobox', { name: /Õpilane/ }), { target: { value: 'Mari' } });
    fireEvent.click(await within(dialog).findByRole('option', { name: /Mari Maas/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta tund' }));
    expect(await within(dialog).findByText(/Kõik kabinetid on 10:00 ajal hõivatud/)).toBeInTheDocument();
    expect(props.scheduleRepository.create).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByLabelText('Veebitund (online)'));
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta tund' }));
    await waitFor(() => expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ online: true, roomId: '' })));
  });

  it('online and on-site lessons at the same time are told apart: a camera, a dashed outline, „veebitund” in the name', async () => {
    renderCalendar({ events: [lesson({ online: true }), lesson({ id: 'schedule-2', studentId: 's2', studentName: 'Jaan Tamm', online: false })] });
    const online = await screen.findByRole('button', { name: /10:00 Mari Maas, veebitund/ });
    const onsite = screen.getByRole('button', { name: /10:00 Jaan Tamm$/ });
    expect(online.closest('.tg-block')).toHaveClass('is-online');
    expect(online.querySelector('.tg-online-icon')).not.toBeNull();
    expect(onsite.closest('.tg-block')).toHaveClass('is-onsite');
    expect(onsite.querySelector('.tg-online-icon')).toBeNull();
    // the key explains both, so an online lesson is not read as the teacher's red (unavailable) hours (Oleksiy 2026-11-03)
    fireEvent.click(await screen.findByRole('button', { name: /Selgitus/ }));
    const key = screen.getByLabelText('Veebitund ja õpetaja hõivatud aeg');
    expect(key).toHaveTextContent(/Veebitund/);
    expect(key).toHaveTextContent(/Punased triibud: õpetaja ei ole saadaval/);
  });

  it('admin notes: a note icon on the lesson, the note in the panel, the admin saves a note for the whole series', async () => {
    const event = lesson({ recurring: true, day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()] });
    const props = renderCalendar({ events: [event], notes: [{ id: 'schedule-1', scheduleId: 'schedule-1', date: '', teacherUid: 't1', text: 'Maksab isa' }] });
    expect(await screen.findByLabelText('Admini märkus')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /10:00 Mari Maas/ }));
    const box = await screen.findByRole('region', { name: 'Admini märkus' });
    expect(within(box).getByLabelText('Admini märkuse tekst')).toHaveValue('Maksab isa');
    fireEvent.change(within(box).getByLabelText('Admini märkuse tekst'), { target: { value: 'Maksab isa, tuleb vennaga' } });
    fireEvent.click(within(box).getByRole('button', { name: 'Salvesta märkus' }));
    await waitFor(() => expect(props.noteRepository.save).toHaveBeenCalledWith(expect.objectContaining({ scheduleId: 'schedule-1', date: '', teacherUid: 't1', text: 'Maksab isa, tuleb vennaga' })));
    fireEvent.click(within(box).getByRole('radio', { name: 'Ainult see tund' }));
    expect(within(box).getByLabelText('Admini märkuse tekst')).toHaveValue('');
    expect(within(box).getByText(/Sarja märkus: Maksab isa/)).toBeInTheDocument();
  });

  it('a teacher reads the admin note of own lessons and cannot change it', async () => {
    auth.user = { uid: 't1', displayName: 'Pavel', roles: ['teacher'] };
    const props = renderCalendar({ events: [lesson()], notes: [{ id: `schedule-1_${today}`, scheduleId: 'schedule-1', date: today, teacherUid: 't1', text: 'Sel nädalal veebis' }] });
    await waitFor(() => expect(props.noteRepository.list).toHaveBeenCalledWith({ teacherUid: 't1' }));
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
    const box = await screen.findByRole('region', { name: 'Admini märkus' });
    expect(box).toHaveTextContent('Sel nädalal veebis');
    expect(within(box).queryByRole('textbox')).not.toBeInTheDocument();
    auth.user = null;
  });

  it('a teacher finds „Minu ajad” on the main bar, not under „Veel” (owner 2026-12-02)', async () => {
    auth.user = { uid: 't1', displayName: 'Pavel', roles: ['teacher'] };
    renderCalendar();
    const button = await screen.findByRole('button', { name: /Minu ajad/ });
    expect(button.closest('#cal2-more-tools')).toBeNull();
    expect(screen.queryByRole('button', { name: /Õpetaja ajad/ })).not.toBeInTheDocument();
    fireEvent.click(button);
    expect(await screen.findByRole('dialog', { name: 'Minu ajad' })).toBeInTheDocument();
    auth.user = null;
  });

  it('shows a light toolbar with the week view and the period count', async () => {
    renderCalendar();
    await waitFor(() => expect(summary()).toHaveTextContent('0 tundi valitud perioodil'));
    expect(screen.getByRole('button', { name: 'Nädal' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('region', { name: 'Kalendri kokkuvõte' })).not.toBeInTheDocument();
  });

  it('offers a clear reset when filters hide every lesson', async () => {
    renderCalendar({ events: [lesson()] });
    await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.change(screen.getByLabelText('Otsi kalendrist'), { target: { value: 'puuduv nimi' } });
    expect(screen.getByText(/Filtritele vastavaid tunde ei leitud/)).toBeInTheDocument();
    fireEvent.click(screen.getAllByRole('button', { name: 'Tühjenda filtrid' })[0]);
    expect(screen.getByLabelText('Otsi kalendrist')).toHaveValue('');
  });

  it('a lesson changed in the side drawer over the calendar: the journal is read again in place, the search stays', async () => {
    const props = renderCalendar({ events: [lesson()] });
    await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.change(screen.getByLabelText('Otsi kalendrist'), { target: { value: 'Mari' } });
    act(() => { announceLessonChanged('schedule-1'); });
    await waitFor(() => expect(props.lessonRepository.listForCalendar).toHaveBeenCalledTimes(2));
    expect(props.scheduleRepository.list).toHaveBeenCalledTimes(2);
    // the calendar never turned into „Laen kalendrit…”: the filter and the lesson are still on screen
    expect(screen.getByLabelText('Otsi kalendrist')).toHaveValue('Mari');
    expect(screen.queryByText('Laen kalendrit…')).not.toBeInTheDocument();
    expect(await screen.findByRole('button', { name: /10:00 Mari Maas/ })).toBeInTheDocument();
  });

  it('a lesson that once came from Google Calendar is edited in KeeleSepp (one-way sync)', async () => {
    renderCalendar({ events: [lesson({ source: 'gcal', gcalEventId: 'g1' })] });
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
    const panel = screen.getByRole('dialog', { name: 'Tund: Mari Maas' });
    expect(within(panel).getByText('Algselt Google Calendarist')).toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: /Muuda aega/ })).toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: /Tund toimus/ })).toBeInTheDocument();
  });

  it('shows whether a KeeleSepp lesson reached Google Calendar', async () => {
    renderCalendar({ events: [lesson({ gcalSyncStatus: 'error', gcalSyncError: 'Forbidden' })] });
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
    const panel = screen.getByRole('dialog', { name: 'Tund: Mari Maas' });
    expect(within(panel).getByText("Google'isse ei jõudnud")).toBeInTheDocument();
    expect(within(panel).getByText('Forbidden')).toBeInTheDocument();
    expect(within(panel).getByRole('button', { name: /Muuda aega/ })).toBeInTheDocument();
  });

  it('creates a lesson from the toolbar', async () => {
    renderCalendar();
    await waitFor(() => expect(summary()).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: /Lisa tund/ }));
    expect(screen.getByRole('heading', { name: 'Uus tund' })).toBeInTheDocument();
  });

  it('one click on ✓ marks the lesson done with the suggested next topic', async () => {
    const props = renderCalendar({ events: [lesson()], records: [{ id: 'old', scheduleId: 'x', studentId: 's1', date: '2026-01-01', status: 'Toimunud', topicLessonId: 'b1-1', topic: 'Minu päev' }] });
    await waitFor(() => expect(props.libraryRepository.list).toHaveBeenCalled());
    // the ✓ shows on hover / keyboard focus
    fireEvent.click(await screen.findByLabelText('Märgi toimunuks: Mari Maas'));
    await waitFor(() => expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledWith(
      expect.objectContaining({ id: 'schedule-1', occurrenceDate: today }),
      expect.objectContaining({ uid: 'admin-1' }),
      expect.objectContaining({ topic: 'Sagedus', topicLevel: 'B1', topicModule: 'Igapäevaelu', topicLessonId: 'b1-2', notes: NOTE }),
    ));
  });

  // owner 2026-12-13: „Loobu” in the note dialog marks nothing
  it('one click on ✓ without the note (cancelled) marks nothing', async () => {
    globalThis.prompt = () => null;
    const props = renderCalendar({ events: [lesson()] });
    await waitFor(() => expect(props.libraryRepository.list).toHaveBeenCalled());
    fireEvent.click(await screen.findByLabelText('Märgi toimunuks: Mari Maas'));
    await new Promise((resolve) => globalThis.setTimeout(resolve, 20));
    expect(props.lessonRepository.completeFromSchedule).not.toHaveBeenCalled();
  });

  it('the panel: „Tund toimus” without the note writes nothing and shows the hint; „Puudus” needs none', async () => {
    const props = renderCalendar({ events: [lesson()] });
    await waitFor(() => expect(props.libraryRepository.list).toHaveBeenCalled());
    const block = await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.pointerDown(block, { button: 0, clientX: 5, clientY: 100, pointerId: 1 });
    fireEvent.pointerUp(block, { clientX: 5, clientY: 100, pointerId: 1 });
    const panel = await screen.findByRole('dialog', { name: 'Tund: Mari Maas' });
    await within(panel).findByText('Mida tunnis tehti?');
    fireEvent.click(within(panel).getByRole('button', { name: /Tund toimus/ }));
    expect(within(panel).getByRole('alert')).toHaveTextContent('Kirjuta 1–2 lauset: mida tegime ja mida harjutada.');
    expect(props.lessonRepository.completeFromSchedule).not.toHaveBeenCalled();
    fireEvent.click(within(panel).getByRole('button', { name: /Puudus \(teatas ette\)/ }));
    await waitFor(() => expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledWith(expect.anything(), expect.anything(), expect.objectContaining({ status: 'Puudus_p' })));
  });

  it('the lesson panel records level → theme → lesson, a note and homework', async () => {
    const props = renderCalendar({ events: [lesson()] });
    await waitFor(() => expect(props.libraryRepository.list).toHaveBeenCalled());
    const block = await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.pointerDown(block, { button: 0, clientX: 5, clientY: 100, pointerId: 1 });
    fireEvent.pointerUp(block, { clientX: 5, clientY: 100, pointerId: 1 });
    const panel = await screen.findByRole('dialog', { name: 'Tund: Mari Maas' });
    await within(panel).findByText('Mida tunnis tehti?');
    expect(within(panel).getByLabelText('Tund')).toHaveValue('b1-1');
    fireEvent.change(within(panel).getByLabelText('Tund'), { target: { value: 'b1-2' } });
    fireEvent.change(within(panel).getByLabelText(/Märkus/), { target: { value: 'harjutasime sagedust' } });
    fireEvent.change(within(panel).getByLabelText('Otsi kodutööd Õppevarast'), { target: { value: 'minu päev' } });
    fireEvent.click(within(panel).getByRole('button', { name: /Minu päev/ }));
    fillNote(panel);
    fireEvent.click(within(panel).getByRole('button', { name: /Tund toimus/ }));
    await waitFor(() => expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledWith(
      expect.anything(), expect.anything(),
      expect.objectContaining({ status: 'Toimunud', topic: 'Sagedus', topicLessonId: 'b1-2', notes: 'harjutasime sagedust' }),
    ));
    await waitFor(() => expect(props.libraryRepository.assign).toHaveBeenCalledWith(expect.objectContaining({ students: [expect.objectContaining({ id: 's1' })] })));
  });

  // audit 2026-11-28, point 11: the panel's „Tund toimus” closes and shows the mark without waiting for the reload
  it('the lesson panel closes at once after „Tund toimus”, before any reload answers', async () => {
    const props = renderCalendar({ events: [lesson()] });
    await waitFor(() => expect(props.libraryRepository.list).toHaveBeenCalled());
    const block = await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.pointerDown(block, { button: 0, clientX: 5, clientY: 100, pointerId: 1 });
    fireEvent.pointerUp(block, { clientX: 5, clientY: 100, pointerId: 1 });
    const panel = await screen.findByRole('dialog', { name: 'Tund: Mari Maas' });
    fireEvent.click(await within(panel).findByRole('button', { name: 'Ilma teemata' }));
    const loads = props.lessonRepository.listForCalendar.mock.calls.length;
    props.lessonRepository.listForCalendar.mockReturnValue(new Promise(() => {}));
    fillNote(panel);
    fireEvent.click(within(panel).getByRole('button', { name: /Tund toimus/ }));
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Tund: Mari Maas' })).not.toBeInTheDocument());
    expect(props.lessonRepository.listForCalendar.mock.calls.length).toBe(loads);
  });

  it('without a topic the lesson is saved as "Individuaalne tund"', async () => {
    const props = renderCalendar({ events: [lesson()] });
    await waitFor(() => expect(props.libraryRepository.list).toHaveBeenCalled());
    const block = await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.pointerDown(block, { button: 0, clientX: 5, clientY: 100, pointerId: 1 });
    fireEvent.pointerUp(block, { clientX: 5, clientY: 100, pointerId: 1 });
    const panel = await screen.findByRole('dialog', { name: 'Tund: Mari Maas' });
    fireEvent.click(await within(panel).findByRole('button', { name: 'Ilma teemata' }));
    fillNote(panel);
    fireEvent.click(within(panel).getByRole('button', { name: /Tund toimus/ }));
    await waitFor(() => expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledWith(expect.anything(), expect.anything(), expect.objectContaining({ topic: 'Individuaalne tund', topicLessonId: '' })));
  });

  it('dragging a one-off lesson moves it and can be undone', async () => {
    afterTheLesson();
    const props = renderCalendar({ events: [lesson()] });
    const block = await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.pointerDown(block, { button: 0, clientX: 5000, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(block, { clientX: 5000, clientY: 166, pointerId: 1 }); // +60 min
    fireEvent.pointerUp(block, { clientX: 5000, clientY: 166, pointerId: 1 });
    await waitFor(() => expect(props.scheduleRepository.patch).toHaveBeenCalledWith('schedule-1', expect.objectContaining({ date: today, time: '11:00', duration: 60 })));
    fireEvent.click(await screen.findByRole('button', { name: /Tühista/ }));
    await waitFor(() => expect(props.scheduleRepository.patch).toHaveBeenLastCalledWith('schedule-1', expect.objectContaining({ time: '10:00' })));
  });

  it('a move within 24 h before the lesson asks „Kes palus tõsta?” and stores the answer', async () => {
    vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date(`${today}T07:00:00`));
    const props = renderCalendar({ events: [lesson()] });
    const block = await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.pointerDown(block, { button: 0, clientX: 5000, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(block, { clientX: 5000, clientY: 166, pointerId: 1 });
    fireEvent.pointerUp(block, { clientX: 5000, clientY: 166, pointerId: 1 });
    const dialog = await screen.findByRole('dialog', { name: 'Tõsta tund?' });
    const move = within(dialog).getByRole('button', { name: 'Tõsta' });
    expect(move).toBeDisabled();
    fireEvent.change(within(dialog).getByLabelText('Kes palus tõsta?'), { target: { value: 'student' } });
    fireEvent.click(move);
    await waitFor(() => expect(props.scheduleRepository.patch).toHaveBeenCalledWith('schedule-1', expect.objectContaining({ time: '11:00', movedBy: 'student', movedNoticeHours: 3, movedByUid: 'admin-1' })));
    fireEvent.click(await screen.findByRole('button', { name: /Tühista/ }));
    await waitFor(() => expect(props.scheduleRepository.patch).toHaveBeenLastCalledWith('schedule-1', expect.objectContaining({ time: '10:00', movedBy: null, movedNoticeHours: null })));
  });

  it('dragging a weekly lesson asks: only this lesson or all following', async () => {
    afterTheLesson();
    const props = renderCalendar({ events: [lesson({ recurring: true, day: undefined })] });
    const block = await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.pointerDown(block, { button: 0, clientX: 5000, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(block, { clientX: 5000, clientY: 133, pointerId: 1 }); // +30 min
    fireEvent.pointerUp(block, { clientX: 5000, clientY: 133, pointerId: 1 });
    fireEvent.click(await screen.findByRole('button', { name: 'Ainult see tund' }));
    await waitFor(() => expect(props.scheduleRepository.patch).toHaveBeenCalledWith('schedule-1', { excludedDates: [today] }, { excludeAdd: [today] }));
    expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ date: today, time: '10:30', recurring: false, movedFromSeriesId: 'schedule-1' }));
  });

  it('allows moving a lesson onto another lesson of the same teacher (parallel lessons) after a warning', async () => {
    afterTheLesson();
    const props = renderCalendar({ events: [lesson(), lesson({ id: 'schedule-2', studentId: 's2', studentName: 'Jaan Tamm', time: '11:00' })] });
    const block = await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.pointerDown(block, { button: 0, clientX: 5000, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(block, { clientX: 5000, clientY: 166, pointerId: 1 });
    fireEvent.pointerUp(block, { clientX: 5000, clientY: 166, pointerId: 1 });
    const dialog = await screen.findByRole('dialog', { name: 'Tõsta tund?' });
    expect(within(dialog).getByText('Pavel: samal ajal on juba tund — 11:00 Jaan Tamm.')).toBeInTheDocument();
    expect(props.scheduleRepository.patch).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Tõsta ikkagi' }));
    await waitFor(() => expect(props.scheduleRepository.patch).toHaveBeenCalled());
    expect(screen.queryByText(/juba teine tund/)).toBeNull();
  });

  it('plans a second student at the same time and shows who else is there', async () => {
    const props = renderCalendar({ events: [lesson({ time: '09:00' })] });
    fireEvent.click(await screen.findByRole('button', { name: /Lisa tund/ }));
    fireEvent.focus(screen.getByRole('combobox', { name: /Õpilane/ }));
    fireEvent.click(await screen.findByRole('option', { name: /Mari Maas/ }));
    expect(await screen.findByText(/Samal ajal on ka: 09:00 Mari Maas/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta tund' }));
    await waitFor(() => expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ time: '09:00', studentId: 's1' })));
  });

  it('deletes a lesson added by mistake and can bring it back', async () => {
    const props = renderCalendar({ events: [lesson({ gcalEventId: 'g-old', gcalSyncStatus: 'synced' })] });
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Tund: Mari Maas' })).getByRole('button', { name: /Kustuta/ }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Kustuta tund' })).getByRole('button', { name: 'Kustuta' }));
    await waitFor(() => expect(props.scheduleRepository.remove).toHaveBeenCalledWith('schedule-1'));
    fireEvent.click(await screen.findByRole('button', { name: /Tühista/ }));
    await waitFor(() => expect(props.scheduleRepository.restore).toHaveBeenCalledWith('schedule-1', expect.objectContaining({ studentId: 's1', time: '10:00' })));
    expect(props.scheduleRepository.restore.mock.calls[0][1]).not.toHaveProperty('gcalEventId');
  });

  it('deletes only one date of a weekly lesson', async () => {
    const props = renderCalendar({ events: [lesson({ recurring: true, day: undefined })] });
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Tund: Mari Maas' })).getByRole('button', { name: /Kustuta/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Ainult see tund' }));
    await waitFor(() => expect(props.scheduleRepository.patch).toHaveBeenCalledWith('schedule-1', { excludedDates: [today] }, { excludeAdd: [today] }));
    expect(props.scheduleRepository.remove).not.toHaveBeenCalled();
  });

  it('shows a lesson at 21:00 in the week grid', async () => {
    renderCalendar({ events: [lesson({ time: '21:00' })] });
    expect(await screen.findByRole('button', { name: /21:00 Mari Maas/ })).toBeInTheDocument();
  });

  it('fixes a wrong mark: another status or back to planned', async () => {
    const record = { id: 'rec-1', scheduleId: 'schedule-1', studentId: 's1', date: today, status: 'Toimunud', accountingSource: 'crm_v2' };
    const props = renderCalendar({ events: [lesson()], records: [record] });
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas, toimunud/ }));
    const panel = screen.getByRole('dialog', { name: 'Tund: Mari Maas' });
    fireEvent.click(within(panel).getByRole('button', { name: /Paranda/ }));
    fireEvent.click(within(panel).getByRole('button', { name: 'Puudus (teatas ette)' }));
    await waitFor(() => expect(props.lessonRepository.changeMark).toHaveBeenCalledWith(expect.objectContaining({ id: 'rec-1' }), 'Puudus_p', expect.objectContaining({ uid: 'admin-1' }), { scheduleRecurring: false }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Tund: Mari Maas' })).getByRole('button', { name: /Eemalda märge/ }));
    await waitFor(() => expect(props.lessonRepository.removeMark).toHaveBeenCalled());
  });

  it('a future lesson can only be marked as an absence announced in advance', async () => {
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    const date = toIsoDate(tomorrow);
    renderCalendar({ events: [lesson({ date, startDate: date })] });
    await waitFor(() => expect(summary()).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Päev' }));
    fireEvent.click(screen.getByRole('button', { name: 'Järgmine periood' }));
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
    const panel = screen.getByRole('dialog', { name: 'Tund: Mari Maas' });
    expect(within(panel).queryByRole('button', { name: /Tund toimus/ })).toBeNull();
    expect(within(panel).queryByRole('button', { name: 'Puudus (ei teatanud)' })).toBeNull();
    expect(within(panel).getByRole('button', { name: /Puudus \(teatas ette\)/ })).toBeInTheDocument();
  });

  it('cancelling a one-off lesson can be undone', async () => {
    const props = renderCalendar({ events: [lesson()] });
    props.scheduleRepository.cancel.mockResolvedValue({});
    globalThis.confirm = vi.fn(() => true);
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Tund: Mari Maas' })).getByRole('button', { name: /Tühista tund/ }));
    await waitFor(() => expect(props.scheduleRepository.cancel).toHaveBeenCalled());
    fireEvent.click(await screen.findByRole('button', { name: /Tühista$/ }));
    await waitFor(() => expect(props.scheduleRepository.patch).toHaveBeenCalledWith('schedule-1', { status: 'Planeeritud' }));
  });

  it('„Tühista tund” asks „Kes tühistas?” and stores the answer with the lesson', async () => {
    const props = repositories({ events: [lesson()] });
    props.scheduleRepository.cancel.mockResolvedValue({});
    render(<MemoryRouter initialEntries={['/calendar']}><ConfirmHost /><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /></Routes></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Tund: Mari Maas' })).getByRole('button', { name: /Tühista tund/ }));
    const ask = await screen.findByRole('dialog', { name: 'Tühista tund' });
    const confirm = within(ask).getByRole('button', { name: 'Tühista tund' });
    expect(confirm).toBeDisabled();
    fireEvent.change(within(ask).getByLabelText('Kes tühistas?'), { target: { value: 'teacher' } });
    fireEvent.click(confirm);
    await waitFor(() => expect(props.scheduleRepository.cancel).toHaveBeenCalledWith('schedule-1', expect.objectContaining({ id: 'schedule-1' }), expect.objectContaining({ cancelledBy: 'teacher', cancelledByUid: 'admin-1', noticeHours: expect.any(Number) })));
  });

  it('admin cancels one date of a group lesson', async () => {
    const group = { id: 'g1', name: 'A2 õhtune', teacher: 'Jelena', teacherUid: 't2', students: [], lessons: [{ id: 'gl1', day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()], time: '18:00', duration: 90, recurring: true, startDate: today }] };
    const props = renderCalendar({ groups: [group] });
    globalThis.confirm = vi.fn(() => true);
    fireEvent.click(await screen.findByRole('button', { name: /18:00 A2 õhtune/ }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Tund: A2 õhtune' })).getByRole('button', { name: /Tühista see grupitund/ }));
    await waitFor(() => expect(props.groupRepository.patchLesson).toHaveBeenCalledWith(expect.objectContaining({ id: 'g1' }), 'gl1', { excludedDates: [today] }, expect.anything()));
  });

  it('cancelling a group lesson asks „Kes tühistas?” and keeps it in the group lesson', async () => {
    const group = { id: 'g1', name: 'A2 õhtune', teacher: 'Jelena', teacherUid: 't2', students: [], lessons: [{ id: 'gl1', day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()], time: '18:00', duration: 90, recurring: true, startDate: today }] };
    const props = repositories({ groups: [group] });
    render(<MemoryRouter initialEntries={['/calendar']}><ConfirmHost /><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /></Routes></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: /18:00 A2 õhtune/ }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Tund: A2 õhtune' })).getByRole('button', { name: /Tühista see grupitund/ }));
    const ask = await screen.findByRole('dialog', { name: 'Tühista grupitund' });
    fireEvent.change(within(ask).getByLabelText('Kes tühistas?'), { target: { value: 'school' } });
    fireEvent.click(within(ask).getByRole('button', { name: 'Tühista tund' }));
    await waitFor(() => expect(props.groupRepository.patchLesson).toHaveBeenCalledWith(expect.objectContaining({ id: 'g1' }), 'gl1', { excludedDates: [today], cancellations: { [today]: expect.objectContaining({ cancelledBy: 'school', cancelledByUid: 'admin-1' }) } }, expect.anything()));
  });

  it('group attendance: every member has the buttons, an archived one with the label; „Teatas” shows as chosen', async () => {
    const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()];
    const group = { id: 'g1', name: 'A2 õhtune', teacher: 'Jelena', teacherUid: 't2', students: ['s1', 's9'], lessons: [{ id: 'gl1', day: weekday, time: '18:00', duration: 90, recurring: true, startDate: today, attendance: { [`s1_${today}`]: { status: 'warned' } } }] };
    const props = repositories({ groups: [group] });
    props.studentRepository.list = vi.fn(async ({ status }) => ({ items: status === 'archived'
      ? [{ id: 's9', name: 'Olga Arhiiv', level: 'A2', active: false }]
      : [{ id: 's1', name: 'Mari Maas', teacher: 'Pavel', teacherUid: 't1', level: 'B1', active: true }] }));
    props.groupRepository.setAttendance = vi.fn().mockResolvedValue({});
    render(<MemoryRouter initialEntries={['/calendar']}><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /></Routes></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: /18:00 A2 õhtune/ }));
    const panel = screen.getByRole('dialog', { name: 'Tund: A2 õhtune' });
    const olga = within(panel).getByText('Olga Arhiiv').closest('section');
    expect(within(olga).getByText('Arhiveeritud')).toBeInTheDocument();
    // „Kohal” without the group's note writes nothing and says what is missing (owner 2026-12-13)
    fireEvent.click(within(olga).getByRole('button', { name: 'Kohal' }));
    expect(within(panel).getByRole('alert')).toHaveTextContent('Märkus on kohustuslik.');
    expect(props.groupRepository.setAttendance).not.toHaveBeenCalled();
    fillNote(panel);
    fireEvent.click(within(olga).getByRole('button', { name: 'Kohal' }));
    await waitFor(() => expect(props.groupRepository.setAttendance).toHaveBeenCalledWith(expect.objectContaining({ id: 'g1' }), 'gl1', today, 's9', 'coming', expect.anything(), 'Olga Arhiiv', { notes: NOTE }));
    const mari = within(await screen.findByRole('dialog', { name: 'Tund: A2 õhtune' })).getByText('Mari Maas').closest('section');
    expect(within(mari).getByRole('button', { name: 'Teatas' })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(within(mari).getByRole('button', { name: 'Tühista märge' }));
    await waitFor(() => expect(props.groupRepository.setAttendance).toHaveBeenCalledWith(expect.anything(), 'gl1', today, 's1', 'clear', expect.anything(), 'Mari Maas', {}));
  });

  // owner 2026-11-28: one tap for a whole group; marks already made are kept
  it('group attendance: „Kõik olid kohal” marks every member without a mark and leaves the others', async () => {
    const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()];
    const group = { id: 'g1', name: 'A2 õhtune', teacher: 'Jelena', teacherUid: 't2', students: ['s1', 's2', 's3'], lessons: [{ id: 'gl1', day: weekday, time: '18:00', duration: 90, recurring: true, startDate: today, attendance: { [`s2_${today}`]: { status: 'absent' } } }] };
    const props = repositories({ groups: [group] });
    props.studentRepository.list = vi.fn(async ({ status }) => ({ items: status === 'archived' ? [] : [
      { id: 's1', name: 'Mari Maas', level: 'B1', active: true }, { id: 's2', name: 'Jaan Tamm', level: 'B1', active: true }, { id: 's3', name: 'Liis Kask', level: 'B1', active: true },
    ] }));
    props.groupRepository.setAttendance = vi.fn().mockResolvedValue({});
    render(<MemoryRouter initialEntries={['/calendar']}><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /></Routes></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: /18:00 A2 õhtune/ }));
    const panel = screen.getByRole('dialog', { name: 'Tund: A2 õhtune' });
    fillNote(panel);
    fireEvent.click(within(panel).getByRole('button', { name: /Kõik olid kohal/ }));
    await waitFor(() => expect(props.groupRepository.setAttendance).toHaveBeenCalledTimes(2));
    const marked = props.groupRepository.setAttendance.mock.calls.map((call) => [call[3], call[4]]);
    expect(marked).toEqual(expect.arrayContaining([['s1', 'coming'], ['s3', 'coming']]));
    expect(marked.some(([id]) => id === 's2')).toBe(false);
  });

  it('the header keeps one row: rarer tools open with „Veel”, the colour key with „Selgitus”', async () => {
    auth.user = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };
    try {
      renderCalendar({ events: [lesson()] });
      await screen.findByRole('button', { name: /Lisa tund/ });
      expect(screen.queryByRole('button', { name: /Planeerija/ })).not.toBeInTheDocument();
      expect(screen.queryByLabelText('Märgid tunni nurgas')).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /^Veel/ }));
      const more = screen.getByRole('group', { name: 'Veel tööriistu' });
      for (const name of [/Planeerija/, /Sobivad ajad/, /Õpetaja ajad/, /Kabinetid/]) expect(within(more).getByRole('button', { name })).toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: /Selgitus/ }));
      expect(screen.getByLabelText('Märgid tunni nurgas')).toBeInTheDocument();
    } finally { auth.user = null; }
  });

  it('group attendance: the lesson panel stays on screen while the calendar reloads after „Kohal”', async () => {
    const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()];
    const group = { id: 'g1', name: 'A2 õhtune', teacher: 'Jelena', teacherUid: 't2', students: ['s1'], lessons: [{ id: 'gl1', day: weekday, time: '18:00', duration: 90, recurring: true, startDate: today }] };
    const props = repositories({ groups: [group] });
    props.studentRepository.list = vi.fn(async ({ status }) => ({ items: status === 'archived' ? [] : [{ id: 's1', name: 'Mari Maas', level: 'B1', active: true }] }));
    props.groupRepository.setAttendance = vi.fn().mockResolvedValue({});
    render(<MemoryRouter initialEntries={['/calendar']}><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /></Routes></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: /18:00 A2 õhtune/ }));
    let release;
    props.groupRepository.list.mockImplementation(() => new Promise((resolve) => { release = () => resolve([group]); }));
    fillNote(screen.getByRole('dialog', { name: 'Tund: A2 õhtune' }));
    const mari = within(screen.getByRole('dialog', { name: 'Tund: A2 õhtune' })).getByText('Mari Maas').closest('section');
    fireEvent.click(within(mari).getByRole('button', { name: 'Kohal' }));
    await waitFor(() => expect(props.groupRepository.setAttendance).toHaveBeenCalled());
    await waitFor(() => expect(release).toBeTypeOf('function'));
    expect(screen.queryByText('Laen kalendrit…')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Tund: A2 õhtune' })).toBeInTheDocument();
    release();
  });

  it('a former group teacher keeps only the lessons he gave: the new teacher\'s lessons are not in his calendar', async () => {
    const weekday = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()];
    const group = { id: 'g1', name: 'A2 õhtune', teacher: 'Jelena', teacherUid: 't2', teacherHistory: [{ teacher: 'Pavel', teacherUid: 't1', until: shiftDate(today, -1) }], students: [], lessons: [{ id: 'gl1', day: weekday, time: '18:00', duration: 90, recurring: true, startDate: shiftDate(today, -14) }] };
    auth.user = { uid: 't1', displayName: 'Pavel', roles: ['teacher'] };
    try {
      const props = renderCalendar({ groups: [group] });
      await screen.findByRole('button', { name: /Lisa tund/ });
      expect(props.groupRepository.list).toHaveBeenCalledWith(expect.objectContaining({ teacherUid: 't1', includeFormer: true }));
      expect(screen.queryByRole('button', { name: /18:00 A2 õhtune/ })).not.toBeInTheDocument();
    } finally { auth.user = null; }
  });

  it('admin can give a new lesson to another teacher', async () => {
    const props = renderCalendar();
    fireEvent.click(await screen.findByRole('button', { name: /Lisa tund/ }));
    fireEvent.focus(screen.getByRole('combobox', { name: /Õpilane/ }));
    fireEvent.click(await screen.findByRole('option', { name: /Mari Maas/ }));
    fireEvent.change(await screen.findByLabelText('Õpetaja'), { target: { value: 't2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta tund' }));
    await waitFor(() => expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's1', teacher: 'Jelena', teacherUid: 't2' })));
  });

  describe('a student with two subjects and two teachers', () => {
    const Marek = { id: 's3', name: 'Marek Mets', teacher: 'Pavel', teacherUid: 't1', teacherUids: ['t1', 't9'], subject: 'Eesti keel', enrollments: [
      { id: 'e1', subject: 'Eesti keel', teacher: 'Pavel', teacherUid: 't1', active: true },
      { id: 'e2', subject: 'Inglise keel', teacher: 'Jegor', teacherUid: 't9', active: true },
    ] };
    const setup = () => {
      const props = repositories();
      props.studentRepository.list.mockResolvedValue({ items: [Marek] });
      props.teacherRepository = { list: vi.fn().mockResolvedValue([{ id: 't1', name: 'Pavel', role: 'teacher' }, { id: 't9', name: 'Jegor', role: 'teacher' }]) };
      render(<MemoryRouter initialEntries={['/calendar']}><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /></Routes></MemoryRouter>);
      return props;
    };
    afterEach(() => { auth.user = null; });

    it('the admin picks the study track and the lesson goes to its teacher with its subject', async () => {
      const props = setup();
      fireEvent.click(await screen.findByRole('button', { name: /Lisa tund/ }));
      fireEvent.focus(screen.getByRole('combobox', { name: /Õpilane/ }));
      fireEvent.click(await screen.findByRole('option', { name: /Marek Mets/ }));
      fireEvent.change(await screen.findByLabelText('Õppesuund'), { target: { value: 'Inglise keel' } });
      fireEvent.click(screen.getByRole('button', { name: 'Salvesta tund' }));
      await waitFor(() => expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's3', teacher: 'Jegor', teacherUid: 't9', subject: 'Inglise keel' })));
    });

    it('the second teacher plans the lesson into their own calendar, not the first teacher\'s', async () => {
      auth.user = { uid: 't9', displayName: 'Jegor', roles: ['teacher'] };
      const props = setup();
      fireEvent.click(await screen.findByRole('button', { name: /Lisa tund/ }));
      fireEvent.focus(screen.getByRole('combobox', { name: /Õpilane/ }));
      fireEvent.click(await screen.findByRole('option', { name: /Marek Mets/ }));
      expect(screen.queryByLabelText('Õppesuund')).not.toBeInTheDocument();
      fireEvent.click(screen.getByRole('button', { name: 'Salvesta tund' }));
      await waitFor(() => expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's3', teacher: 'Jegor', teacherUid: 't9', subject: 'Inglise keel' })));
    });
  });

  // Oleksiy 2026-10-23: „Нужно предупреждение … на час, отмеченный красным, а не запрет”
  it('a teacher\'s red window is a warning: „Salvesta ikkagi” saves the lesson', async () => {
    const props = renderCalendar({ windows: [{ teacherUid: 't2', teacherName: 'Jelena', slots: [{ id: 'x', kind: 'busy', day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()], start: '08:00', end: '12:00' }] }] });
    fireEvent.click(await screen.findByRole('button', { name: /Lisa tund/ }));
    fireEvent.focus(screen.getByRole('combobox', { name: /Õpilane/ }));
    fireEvent.click(await screen.findByRole('option', { name: /Mari Maas/ }));
    fireEvent.change(await screen.findByLabelText('Õpetaja'), { target: { value: 't2' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta tund' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/Jelena on sel ajal hõivatud \(punane aeg\)\. Kas salvestan tunni ikkagi/);
    expect(props.scheduleRepository.create).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta ikkagi' }));
    await waitFor(() => expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ teacherUid: 't2', time: '09:00' })));
  });

  it('the „Salvesta ikkagi” step starts again when the time changes', async () => {
    const props = renderCalendar({ windows: [{ teacherUid: 't1', teacherName: 'Pavel', slots: [{ id: 'x', kind: 'busy', day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()], start: '08:00', end: '12:00' }] }] });
    fireEvent.click(await screen.findByRole('button', { name: /Lisa tund/ }));
    fireEvent.focus(screen.getByRole('combobox', { name: /Õpilane/ }));
    fireEvent.click(await screen.findByRole('option', { name: /Mari Maas/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta tund' }));
    expect(await screen.findByRole('button', { name: 'Salvesta ikkagi' })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText('Kellaaeg'), { target: { value: '10:00' } });
    expect(screen.queryByRole('button', { name: 'Salvesta ikkagi' })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta tund' }));
    fireEvent.click(await screen.findByRole('button', { name: 'Salvesta ikkagi' }));
    await waitFor(() => expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ time: '10:00' })));
  });

  it('a yellow window: an on-site lesson asks first, an online lesson saves at once', async () => {
    const props = renderCalendar({ windows: [{ teacherUid: 't1', teacherName: 'Pavel', slots: [{ id: 'y', kind: 'online', day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()], start: '08:00', end: '12:00' }] }] });
    fireEvent.click(await screen.findByRole('button', { name: /Lisa tund/ }));
    fireEvent.focus(screen.getByRole('combobox', { name: /Õpilane/ }));
    fireEvent.click(await screen.findByRole('option', { name: /Mari Maas/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta tund' }));
    expect((await screen.findAllByText(/ainult veebitunde \(kollane aeg\)/)).length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Salvesta ikkagi' })).toBeInTheDocument();
    expect(props.scheduleRepository.create).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('checkbox', { name: 'Veebitund (online)' }));
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta tund' }));
    await waitFor(() => expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ online: true, time: '09:00' })));
  });

  it('dragging a lesson into a red window asks „Tõsta ikkagi” and then moves it', async () => {
    afterTheLesson();
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()];
    const props = renderCalendar({ events: [lesson()], windows: [{ teacherUid: 't1', teacherName: 'Pavel', slots: [{ id: 'x', kind: 'busy', day, start: '11:00', end: '12:00' }] }] });
    const block = await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.pointerDown(block, { button: 0, clientX: 5000, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(block, { clientX: 5000, clientY: 166, pointerId: 1 }); // +60 min
    fireEvent.pointerUp(block, { clientX: 5000, clientY: 166, pointerId: 1 });
    const dialog = await screen.findByRole('dialog', { name: 'Tõsta tund?' });
    expect(within(dialog).getByText('Pavel on sel ajal hõivatud (punane aeg).')).toBeInTheDocument();
    expect(props.scheduleRepository.patch).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole('button', { name: 'Tõsta ikkagi' }));
    await waitFor(() => expect(props.scheduleRepository.patch).toHaveBeenCalledWith('schedule-1', expect.objectContaining({ time: '11:00' })));
  });

  it('accepting „Ei saa tulla?” into a red window asks and then moves the lesson', async () => {
    const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()];
    const props = repositories({ events: [lesson()], windows: [{ teacherUid: 't1', teacherName: 'Pavel', slots: [{ id: 'x', kind: 'busy', day, start: '14:00', end: '16:00' }] }] });
    const request = { id: 'req-1', scheduleId: 'schedule-1', occurrenceDate: today, studentName: 'Mari Maas', teacherUid: 't1', lessonTime: '10:00', proposals: [{ date: today, time: '14:00' }], status: 'pending' };
    props.changeRequests = { subscribePending: (_, next) => { next([request]); return () => {}; }, decide: vi.fn().mockResolvedValue({}) };
    render(<MemoryRouter initialEntries={['/calendar']}><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /></Routes></MemoryRouter>);
    globalThis.confirm = vi.fn(() => true);
    fireEvent.click(await screen.findByRole('button', { name: /Kinnita/ }));
    await waitFor(() => expect(props.changeRequests.decide).toHaveBeenCalledWith('req-1', expect.objectContaining({ accepted: true })));
    expect(globalThis.confirm).toHaveBeenCalledWith(expect.stringMatching(/Pavel on sel ajal hõivatud \(punane aeg\)[\s\S]*Tõstan tunni ikkagi/));
    expect(props.scheduleRepository.patch).toHaveBeenCalledWith('schedule-1', expect.objectContaining({ time: '14:00', movedBy: 'student' }));
  });

  it('a notice of absence („Ma ei tule”) marks the lesson „Puudus (teatas ette)” and answers it', async () => {
    const props = repositories({ events: [lesson()] });
    const request = { id: 'req-2', scheduleId: 'schedule-1', occurrenceDate: today, occurrenceTime: '10:00', studentName: 'Mari Maas', teacherUid: 't1', proposals: [], other: '', reason: 'haige', status: 'pending' };
    props.changeRequests = { subscribePending: (_, next) => { next([request]); return () => {}; }, decide: vi.fn().mockResolvedValue({}) };
    render(<MemoryRouter initialEntries={['/calendar']}><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /></Routes></MemoryRouter>);
    expect(await screen.findByText(/Ei tule, uut aega ei soovi/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Märgi puudumine' }));
    await waitFor(() => expect(props.changeRequests.decide).toHaveBeenCalledWith('req-2', expect.objectContaining({ accepted: true, chosen: null })));
    expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledWith(expect.objectContaining({ id: 'schedule-1' }), expect.anything(), expect.objectContaining({ status: 'Puudus_p', notes: 'haige' }));
  });

  it('a late notice of absence (under 24 h) marks „Puudus, ei teatanud” (charged); the admin may waive it with a reason', async () => {
    const props = repositories({ events: [lesson()] });
    const request = { id: 'req-3', scheduleId: 'schedule-1', occurrenceDate: today, occurrenceTime: '10:00', studentName: 'Mari Maas', teacherUid: 't1', proposals: [], other: '', reason: 'haige', late: false, createdAt: new Date().toISOString(), status: 'pending' };
    props.changeRequests = { subscribePending: (_, next) => { next([request]); return () => {}; }, decide: vi.fn().mockResolvedValue({}) };
    render(<MemoryRouter initialEntries={['/calendar']}><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /></Routes></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: 'Märgi puudumine · tund arvestatakse' }));
    await waitFor(() => expect(props.changeRequests.decide).toHaveBeenCalledWith('req-3', expect.objectContaining({ accepted: true, note: expect.stringMatching(/tund arvestatakse/) })));
    expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledWith(expect.objectContaining({ id: 'schedule-1' }), expect.anything(), expect.objectContaining({ status: 'Puudus_eta', cancelledBy: 'student', notes: 'haige' }));
    expect(props.lessonRepository.completeFromSchedule.mock.calls[0][2]).not.toHaveProperty('billingWaived');

    fireEvent.click(screen.getByRole('button', { name: 'Erand: ei arvesta tasu' }));
    fireEvent.change(screen.getByLabelText('Erandi põhjus'), { target: { value: 'haiglas' } });
    fireEvent.click(screen.getByRole('button', { name: 'Märgi puudumine · ei arvesta' }));
    await waitFor(() => expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledTimes(2));
    expect(props.lessonRepository.completeFromSchedule.mock.calls[1][2]).toMatchObject({ status: 'Puudus_eta', billingWaived: true, billingWaivedReason: 'haiglas' });
  });

  it('the admin can choose a new teacher who has no lessons yet', async () => {
    const props = repositories({ events: [lesson()] });
    props.teacherRepository = { list: vi.fn().mockResolvedValue([{ id: 't1', name: 'Pavel', role: 'teacher' }, { id: 't9', name: 'Jegor', role: 'teacher' }, { id: 't8', name: 'Vana', role: 'teacher', disabled: true }, { id: 'a1', name: 'Nelli', role: 'admin', roles: ['admin', 'finance'] }]) };
    render(<MemoryRouter initialEntries={['/calendar']}><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /></Routes></MemoryRouter>);
    await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    const filter = screen.getByLabelText('Filtreeri õpetaja järgi');
    await waitFor(() => expect(within(filter).getByRole('option', { name: 'Jegor' })).toHaveValue('t9'));
    expect(within(filter).queryByRole('option', { name: 'Vana' })).not.toBeInTheDocument();
    expect(within(filter).queryByRole('option', { name: 'Nelli' })).not.toBeInTheDocument();
    expect(within(filter).getAllByRole('option', { name: 'Pavel' })).toHaveLength(1);
  });

  it('„Asendab”: the admin gives one lesson of a series to another teacher', async () => {
    const props = repositories({ events: [lesson({ recurring: true, day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date(`${today}T12:00:00`).getDay()] })] });
    props.teacherRepository = { list: vi.fn().mockResolvedValue([{ id: 't1', name: 'Pavel', role: 'teacher' }, { id: 't9', name: 'Jegor', role: 'teacher' }, { id: 'a1', name: 'Nelli', role: 'admin' }]) };
    render(<MemoryRouter initialEntries={['/calendar']}><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /></Routes></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
    const panel = screen.getByRole('dialog', { name: 'Tund: Mari Maas' });
    fireEvent.click(within(panel).getByRole('button', { name: /Asendab/ }));
    const select = within(panel).getByLabelText('Asendav õpetaja');
    await waitFor(() => expect(within(select).getByRole('option', { name: 'Jegor' })).toBeInTheDocument());
    expect(within(select).queryByRole('option', { name: 'Nelli' })).toBeNull();
    expect(within(select).queryByRole('option', { name: 'Pavel' })).toBeNull();
    fireEvent.change(select, { target: { value: 't9' } });
    fireEvent.click(within(panel).getByRole('button', { name: 'Kinnita asendus' }));
    await waitFor(() => expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ teacher: 'Jegor', teacherUid: 't9', substituteFor: { teacher: 'Pavel', teacherUid: 't1' }, date: today, time: '10:00', recurring: false, movedFromSeriesId: 'schedule-1' })));
    expect(props.scheduleRepository.patch).toHaveBeenCalledWith('schedule-1', { excludedDates: [today] }, { excludeAdd: [today] });
  });

  it('a teacher clicks an empty cell: busy for this day only, then a new lesson from the same menu', async () => {
    auth.user = { uid: 't1', displayName: 'Pavel', roles: ['teacher'] };
    const props = renderCalendar({ events: [lesson()] });
    await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    const column = [...document.querySelectorAll('.tg-col')].find((col) => col.querySelector('.tg-block'));
    // jsdom: the column starts at the top; 0 px = the grid's first half hour
    fireEvent.click(column, { clientY: 0 });
    const menu = screen.getByRole('dialog', { name: /Aeg/ });
    expect(within(menu).getByText('Pavel')).toBeInTheDocument();
    expect(within(menu).getByRole('checkbox')).not.toBeChecked();
    fireEvent.click(within(menu).getByRole('button', { name: /Hõivatud/ }));
    await waitFor(() => expect(props.availabilityRepository.save).toHaveBeenCalledTimes(1));
    const saved = props.availabilityRepository.save.mock.calls[0][0];
    expect(saved).toMatchObject({ teacherUid: 't1' });
    expect(saved.slots).toEqual([expect.objectContaining({ kind: 'busy', date: today })]);
    await waitFor(() => expect(screen.queryByRole('dialog', { name: /Aeg/ })).toBeNull());
    fireEvent.click(column, { clientY: 0 });
    fireEvent.click(within(screen.getByRole('dialog', { name: /Aeg/ })).getByRole('button', { name: /Lisa tund/ }));
    expect(await screen.findByRole('dialog', { name: /Lisa tund|Uus tund/ })).toBeInTheDocument();
    auth.user = null;
  });

  it('an admin without a chosen teacher gets only „Lisa tund” in the cell menu', async () => {
    renderCalendar({ events: [lesson()] });
    await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.click(document.querySelector('.tg-col'), { clientY: 0 });
    const menu = screen.getByRole('dialog', { name: /Aeg/ });
    expect(within(menu).queryByRole('button', { name: /Hõivatud/ })).toBeNull();
    expect(within(menu).getByText(/vali ülevalt õpetaja/)).toBeInTheDocument();
  });

  it('the admin opens „Õpetaja ajad”: the week grid saves the teacher\'s weekly windows', async () => {
    const props = renderCalendar({ events: [lesson()], windows: [{ teacherUid: 't1', teacherName: 'Pavel', slots: [{ id: 'd1', kind: 'busy', date: '2099-01-05', start: '10:00', end: '11:00' }] }] });
    await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.change(screen.getByLabelText('Filtreeri õpetaja järgi'), { target: { value: 't1' } });
    fireEvent.click(await screen.findByRole('button', { name: /^Veel/ }));
    fireEvent.click(screen.getByRole('button', { name: /Õpetaja ajad/ }));
    const editor = await screen.findByRole('dialog', { name: 'Pavel — ajad' });
    // the lesson of this week lies on the grid; the date window is listed apart
    expect(within(editor).getAllByText(/10:00 Mari Maas/).length).toBeGreaterThan(0);
    expect(within(editor).getByText(/Ei saa/, { selector: '.tw-dated span' })).toBeInTheDocument();
    fireEvent.pointerDown(within(editor).getByRole('button', { name: /^Esmaspäev 09:00/ }));
    fireEvent.pointerUp(within(editor).getByRole('grid'));
    fireEvent.pointerDown(within(editor).getByRole('button', { name: /^Esmaspäev 09:30/ }));
    fireEvent.pointerUp(within(editor).getByRole('grid'));
    fireEvent.click(within(editor).getByRole('button', { name: 'Salvesta ajad' }));
    await waitFor(() => expect(props.availabilityRepository.save).toHaveBeenCalledTimes(1));
    const saved = props.availabilityRepository.save.mock.calls[0][0];
    expect(saved).toMatchObject({ teacherUid: 't1', teacherName: 'Pavel' });
    expect(saved.slots).toEqual([
      { id: 'd1', kind: 'busy', date: '2099-01-05', start: '10:00', end: '11:00' },
      expect.objectContaining({ kind: 'free', day: 'Mon', start: '09:00', end: '10:00' }),
    ]);
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Pavel — ajad' })).toBeNull());
  });

  it('a one-day window is still painted in the calendar (from the editor\'s link)', async () => {
    const props = renderCalendar({ events: [lesson()] });
    await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    fireEvent.change(screen.getByLabelText('Filtreeri õpetaja järgi'), { target: { value: 't1' } });
    fireEvent.click(await screen.findByRole('button', { name: /^Veel/ }));
    fireEvent.click(screen.getByRole('button', { name: /Õpetaja ajad/ }));
    fireEvent.click(within(await screen.findByRole('dialog', { name: 'Pavel — ajad' })).getByRole('button', { name: 'märgi kalendris lohistades' }));
    expect(screen.getByRole('region', { name: 'Õpetaja ajad' })).toBeInTheDocument();
    const column = document.querySelector('.tg-col');
    const body = document.querySelector('.tg-body');
    fireEvent.pointerDown(column, { button: 0, clientY: 0 });
    fireEvent.pointerMove(body, { clientY: 240 });
    fireEvent.pointerUp(body);
    await waitFor(() => expect(props.availabilityRepository.save).toHaveBeenCalledTimes(1));
    expect(props.availabilityRepository.save.mock.calls[0][0].slots).toEqual([expect.objectContaining({ kind: 'busy', date: expect.any(String) })]);
  });

  it('lists students without a lesson ahead; Lisa tund opens the form for them, Paus hides them for a while', async () => {
    const props = renderCalendar({ events: [lesson({ studentId: 's1' })] });
    props.studentRepository.update = vi.fn().mockResolvedValue({});
    fireEvent.click(await screen.findByRole('button', { name: /1 õpilane ilma tulevase tunnita/ }));
    const list = screen.getByRole('region', { name: 'Õpilased ilma tulevase tunnita' });
    expect(within(list).getByText('Jaan Tamm')).toBeInTheDocument();
    expect(within(list).queryByText('Mari Maas')).toBeNull();
    fireEvent.change(within(list).getByRole('combobox', { name: 'Paus: Jaan Tamm' }), { target: { value: '30' } });
    await waitFor(() => expect(props.studentRepository.update).toHaveBeenCalledWith('s2', { planningPausedUntil: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) }));
    fireEvent.click(within(list).getByRole('button', { name: /Lisa tund/ }));
    expect(screen.getByRole('heading', { name: 'Uus tund' })).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /Õpilane/ })).toHaveValue('Jaan Tamm');
  });

  it('keeps the lesson note as a draft when the panel is closed and sends it with „Tund toimus”', async () => {
    const memory = new Map();
    vi.stubGlobal('localStorage', { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: (k) => memory.delete(k) });
    try {
      const props = renderCalendar({ events: [lesson()] });
      fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
      let panel = screen.getByRole('dialog', { name: 'Tund: Mari Maas' });
      fireEvent.change(within(panel).getByLabelText(/Märkus/), { target: { value: 'Harjutasime partitiivi' } });
      expect(within(panel).getByText(/Mustand on selles brauseris alles/)).toBeInTheDocument();
      fireEvent.click(within(panel).getByRole('button', { name: 'Sulge' }));
      fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
      panel = screen.getByRole('dialog', { name: 'Tund: Mari Maas' });
      expect(within(panel).getByLabelText(/Märkus/)).toHaveValue('Harjutasime partitiivi');
      fillNote(panel);
    fireEvent.click(within(panel).getByRole('button', { name: /Tund toimus/ }));
      await waitFor(() => expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledWith(expect.objectContaining({ id: 'schedule-1' }), expect.anything(), expect.objectContaining({ notes: 'Harjutasime partitiivi' })));
      await waitFor(() => expect([...memory.keys()].some((key) => key.startsWith('ks-lesson-draft:'))).toBe(false));
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('the teacher changes the topic (module only, or a lesson) and the note of a marked lesson', async () => {
    const record = { id: 'rec-1', scheduleId: 'schedule-1', date: today, status: 'Toimunud', notes: 'Vana märkus', studentId: 's1', topic: 'Individuaalne tund' };
    const props = renderCalendar({ events: [lesson()], records: [record] });
    props.lessonRepository.updateDetails = vi.fn().mockResolvedValue({});
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
    const panel = screen.getByRole('dialog', { name: 'Tund: Mari Maas' });
    fireEvent.click(await within(panel).findByRole('button', { name: /Muuda teemat või märkust/ }));
    const editor = within(panel).getByRole('group', { name: 'Muuda teemat või märkust' });
    const [level, module] = within(editor).getAllByRole('combobox');
    fireEvent.change(level, { target: { value: 'B1' } });
    fireEvent.change(module, { target: { value: within(module).getAllByRole('option')[1].value } });
    fireEvent.change(within(editor).getByLabelText(/Märkus/), { target: { value: 'Uus märkus' } });
    expect(within(editor).getByText(/B1 · .*Igapäevaelu/)).toBeInTheDocument();
    fireEvent.click(within(editor).getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(props.lessonRepository.updateDetails).toHaveBeenCalledWith(expect.objectContaining({ id: 'rec-1' }), expect.objectContaining({ topicLevel: 'B1', topicLessonId: '', notes: 'Uus märkus' }), expect.anything()));
  });

  it('"Alusta tundi" invites the student and opens the live room for today\'s lesson', async () => {
    const props = renderCalendar({ events: [lesson()] });
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Tund: Mari Maas' })).getByRole('button', { name: /Alusta tundi/ }));
    await waitFor(() => expect(props.liveRepository.create).toHaveBeenCalledWith(
      { student: expect.objectContaining({ id: 's1', studentUid: 'mari-user' }), title: 'Eesti keel · 10:00', lesson: { scheduleId: 'schedule-1', occurrenceDate: today } },
      expect.objectContaining({ uid: 'admin-1' }),
    ));
    expect(await screen.findByText('live room ?invitation=inv-1')).toBeInTheDocument();
    expect(JSON.parse(globalThis.localStorage.getItem('keelesepp.liveLessonLinks'))['inv-1']).toBe(`schedule-1:${today}|${today}`);
  });

  it('opens the linked lesson panel after the live lesson ends (?lesson=)', async () => {
    renderCalendar({ events: [lesson()] }, `/calendar?lesson=${encodeURIComponent(`schedule-1:${today}|${today}`)}`);
    expect(await screen.findByRole('dialog', { name: 'Tund: Mari Maas' })).toBeInTheDocument();
  });

  it('marks the lesson held after „Lõpeta tund” with the room note and the worksheet topic', async () => {
    const props = repositories({ events: [lesson()] });
    const key = `schedule-1:${today}|${today}`;
    const takeHandoff = vi.fn(() => ({ notes: 'Tubli töö, harjutasime sagedust.', lessonIds: ['b1-2'], savedAt: Date.now() }));
    render(<MemoryRouter initialEntries={[`/calendar?lesson=${encodeURIComponent(key)}`]}><Routes><Route path="/calendar" element={<CalendarPage {...props} takeHandoff={takeHandoff} />} /></Routes></MemoryRouter>);
    await waitFor(() => expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledTimes(1));
    expect(takeHandoff).toHaveBeenCalledWith(key);
    expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledWith(expect.objectContaining({ id: 'schedule-1' }), expect.anything(), expect.objectContaining({ topic: 'Sagedus', topicLessonId: 'b1-2', notes: 'Tubli töö, harjutasime sagedust.' }));
  });

  it('the room’s attendance „Puudub” marks the lesson „Puudus_eta” through the same completeFromSchedule', async () => {
    const props = repositories({ events: [lesson()] });
    const key = `schedule-1:${today}|${today}`;
    const takeHandoff = vi.fn(() => ({ notes: '', lessonIds: [], status: 'Puudus_eta', savedAt: Date.now() }));
    render(<MemoryRouter initialEntries={[`/calendar?lesson=${encodeURIComponent(key)}`]}><Routes><Route path="/calendar" element={<CalendarPage {...props} takeHandoff={takeHandoff} />} /></Routes></MemoryRouter>);
    await waitFor(() => expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledTimes(1));
    expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledWith(expect.objectContaining({ id: 'schedule-1' }), expect.anything(), expect.objectContaining({ status: 'Puudus_eta' }));
  });

  it('a bare ?lesson= link only opens the panel, it never marks the lesson', async () => {
    const props = repositories({ events: [lesson()] });
    render(<MemoryRouter initialEntries={[`/calendar?lesson=${encodeURIComponent(`schedule-1:${today}|${today}`)}`]}><Routes><Route path="/calendar" element={<CalendarPage {...props} takeHandoff={() => null} />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole('dialog', { name: 'Tund: Mari Maas' })).toBeInTheDocument();
    expect(props.lessonRepository.completeFromSchedule).not.toHaveBeenCalled();
  });

  it('a Live Classroom lesson that was not in the calendar is added and marked held in one click', async () => {
    const props = repositories({ events: [] });
    const takeHandoff = vi.fn(() => ({ notes: 'Tubli töö, harjutasime sagedust.', lessonIds: ['b1-2'], savedAt: Date.now() }));
    render(<MemoryRouter initialEntries={[`/calendar?student=s1&held=${encodeURIComponent(`${today}|18:15|45`)}`]}><Routes><Route path="/calendar" element={<CalendarPage {...props} takeHandoff={takeHandoff} />} /></Routes></MemoryRouter>);
    expect(await screen.findByText(/ei olnud kalendris/)).toBeInTheDocument();
    expect(takeHandoff).toHaveBeenCalledWith(`student:s1|${today}`);
    fireEvent.click(await screen.findByRole('button', { name: 'Lisa ja märgi toimunuks' }));
    await waitFor(() => expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's1', date: today, time: '18:15', duration: 45, recurring: false })));
    await waitFor(() => expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledWith(expect.objectContaining({ id: 'created-1', occurrenceDate: today, studentId: 's1' }), expect.anything(), expect.objectContaining({ topicLessonId: 'b1-2', notes: 'Tubli töö, harjutasime sagedust.' })));
    expect(await screen.findByText(/märgitud toimunuks koos märkusega/)).toBeInTheDocument();
  });

  it('marks the planned lesson of that day when there is one', async () => {
    const props = repositories({ events: [lesson()] });
    render(<MemoryRouter initialEntries={[`/calendar?student=s1&held=${encodeURIComponent(`${today}|10:05|60`)}`]}><Routes><Route path="/calendar" element={<CalendarPage {...props} takeHandoff={() => null} />} /></Routes></MemoryRouter>);
    fireEvent.click(await screen.findByRole('button', { name: 'Märgi toimunuks' }));
    await waitFor(() => expect(props.lessonRepository.completeFromSchedule).toHaveBeenCalledWith(expect.objectContaining({ id: 'schedule-1' }), expect.anything(), expect.anything()));
    expect(props.scheduleRepository.create).not.toHaveBeenCalled();
  });

  it('ignores a malformed ?lesson= link', async () => {
    renderCalendar({ events: [lesson()] }, '/calendar?lesson=bogus');
    await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    expect(screen.queryByRole('dialog', { name: 'Tund: Mari Maas' })).not.toBeInTheDocument();
  });

  it('a student without an account (trial lesson) gets a lesson link instead of an invitation', async () => {
    const props = renderCalendar({ events: [lesson({ studentId: 's2', studentName: 'Jaan Tamm', teacherUid: 't2' })] });
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Jaan Tamm/ }));
    const panel = screen.getByRole('dialog', { name: 'Tund: Jaan Tamm' });
    expect(within(panel).getByText(/tekib tunnilink/)).toBeInTheDocument();
    fireEvent.click(within(panel).getByRole('button', { name: /Alusta tundi/ }));
    await waitFor(() => expect(props.guestRepository.createLink).toHaveBeenCalledWith({ studentId: 's2', title: expect.stringContaining('10:00') }));
    expect(props.liveRepository.create).not.toHaveBeenCalled();
    expect(await screen.findByText('live room ?invitation=guest-inv-1')).toBeInTheDocument();
  });

  it('offers "Alusta tundi" only on the lesson day', async () => {
    const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    const date = toIsoDate(tomorrow);
    renderCalendar({ events: [lesson({ date, startDate: date })] });
    await waitFor(() => expect(summary()).toBeInTheDocument());
    fireEvent.click(screen.getByRole('button', { name: 'Päev' }));
    fireEvent.click(screen.getByRole('button', { name: 'Järgmine periood' }));
    fireEvent.click(await screen.findByRole('button', { name: /10:00 Mari Maas/ }));
    expect(within(screen.getByRole('dialog', { name: 'Tund: Mari Maas' })).queryByRole('button', { name: /Alusta tundi/ })).toBeNull();
  });

  describe('„Sobivad ajad” in the calendar', () => {
    const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const half = (day, from, to) => Array.from({ length: (to - from) * 2 }, (_, index) => `${day}-${String(from + Math.floor(index / 2)).padStart(2, '0')}:${index % 2 ? '30' : '00'}`);
    const mariTimes = { id: 's1', studentId: 's1', slots: DAYS.flatMap((day) => half(day, 16, 19)), preferred: DAYS.flatMap((day) => half(day, 17, 18)) };

    it('shades a student\'s times, lists free lesson times with the teacher and opens a prefilled new lesson', async () => {
      const props = renderCalendar({ studentTimes: [mariTimes], windows: [{ teacherUid: 't1', teacherName: 'Pavel', slots: DAYS.map((day) => ({ id: `b${day}`, kind: 'busy', day, start: '18:00', end: '19:00' })) }] });
      fireEvent.click(await screen.findByRole('button', { name: /Järgmine periood/ }));
      fireEvent.click(await screen.findByRole('button', { name: /^Veel/ }));
      fireEvent.click(screen.getByRole('button', { name: /Sobivad ajad/ }));
      const panel = screen.getByRole('region', { name: 'Sobivad ajad' });
      // the unplanned students with their times; a student without times gets the card / link way
      expect(within(panel).getByText('Planeerimata õpilased (2)')).toBeInTheDocument();
      expect(within(panel).getAllByText(/E 16–19 \(★ 17–18\)/).length).toBeGreaterThan(0);
      expect(within(panel).getByText(/Sobivad ajad puuduvad/)).toBeInTheDocument();
      expect(within(panel).getByRole('link', { name: 'ava kaart' })).toHaveAttribute('href', '/students/s2#sobivad-ajad');
      fireEvent.click(within(panel).getByRole('button', { name: 'Mari Maas' }));
      // her teacher is chosen; the week grid is shaded
      expect(screen.getByRole('combobox', { name: 'Filtreeri õpetaja järgi' })).toHaveValue('t1');
      expect(document.querySelectorAll('.tg-fit.is-best').length).toBe(7);
      const times = within(panel).getByRole('list', { name: 'Vabad tunniajad' });
      // 60 min: 16:00, 16:30, ★17:00 — the teacher's red 18–19 removes 17:30 and 18:00
      const firstDay = within(times).getAllByRole('listitem')[0];
      expect(within(firstDay).getAllByRole('button').map((button) => button.textContent)).toEqual(['16:00', '16:30', '★ 17:00']);
      fireEvent.click(within(firstDay).getByRole('button', { name: '★ 17:00' }));
      const dialog = await screen.findByRole('dialog', { name: /Uus tund/ });
      expect(within(dialog).getByLabelText('Kellaaeg')).toHaveValue('17:00');
      expect(within(dialog).getByLabelText('Kordub igal nädalal')).toBeChecked();
      expect(within(dialog).queryByRole('list', { name: 'Hoiatused' })).toBeNull();
      expect(props.scheduleRepository.create).not.toHaveBeenCalled();
    });

    it('warns (does not block) when a new lesson is outside the student\'s times', async () => {
      const props = renderCalendar({ studentTimes: [mariTimes] });
      fireEvent.click(await screen.findByRole('button', { name: /Lisa tund/ }));
      fireEvent.focus(screen.getByRole('combobox', { name: /Õpilane/ }));
      fireEvent.click(await screen.findByRole('option', { name: /Mari Maas/ }));
      const dialog = screen.getByRole('dialog', { name: /Uus tund/ });
      expect(await within(dialog).findByText('Mari Maas: see aeg ei ole õpilase sobivate aegade hulgas.')).toBeInTheDocument();
      fireEvent.change(within(dialog).getByLabelText('Kellaaeg'), { target: { value: '16:00' } });
      expect(within(dialog).queryByRole('list', { name: 'Hoiatused' })).toBeNull();
      fireEvent.change(within(dialog).getByLabelText('Kellaaeg'), { target: { value: '09:00' } });
      fireEvent.click(within(dialog).getByRole('button', { name: 'Salvesta tund' }));
      await waitFor(() => expect(props.scheduleRepository.create).toHaveBeenCalledWith(expect.objectContaining({ time: '09:00', studentId: 's1' })));
    });

    it('a student without saved times: the form says so', async () => {
      renderCalendar({ studentTimes: [] });
      fireEvent.click(await screen.findByRole('button', { name: /Lisa tund/ }));
      fireEvent.focus(screen.getByRole('combobox', { name: /Õpilane/ }));
      fireEvent.click(await screen.findByRole('option', { name: /Jaan Tamm/ }));
      expect(await screen.findByText(/Jaan Tamm: sobivad ajad puuduvad/)).toBeInTheDocument();
    });
  });
});

describe('calendar: Planeerija', () => {
  it('opens the planner from the toolbar; „Lisa kõik õpilased” takes the calendar\'s students without a weekly lesson', async () => {
    const memory = new Map();
    vi.stubGlobal('localStorage', { getItem: (k) => memory.get(k) ?? null, setItem: (k, v) => memory.set(k, String(v)), removeItem: (k) => memory.delete(k) });
    const props = renderCalendar({ events: [lesson({ recurring: true, day: 'Mon' })] });
    fireEvent.click(await screen.findByRole('button', { name: /^Veel/ }));
    fireEvent.click(await screen.findByRole('button', { name: /Planeerija/ }));
    const planner = screen.getByRole('region', { name: 'Planeerija' });
    fireEvent.click(within(planner).getByRole('button', { name: /Lisa kõik õpilased/ }));
    // Mari has a weekly lesson ahead; Jaan has none
    expect(within(planner).getByRole('status')).toHaveTextContent('Lisatud 1 õppesuunda');
    fireEvent.click(within(planner).getByRole('button', { name: /Jaota/ }));
    expect(within(planner).getByLabelText('Aega ei leitud')).toHaveTextContent('Jaan Tamm');
    expect(props.scheduleRepository.create).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
  });
  it('„Värvid”: a teacher sees the school colour, overrides it in the own calendar and the choice is saved on the own account', async () => {
    auth.user = { uid: 't1', displayName: 'Pavel', roles: ['teacher'], profile: { calendarColors: { t1: 6 } } };
    const props = repositories({ events: [lesson()] });
    props.teacherRepository = { list: vi.fn().mockResolvedValue([{ id: 't1', name: 'Pavel', role: 'teacher', calendarTone: 4 }, { id: 't2', name: 'Jelena', role: 'teacher' }]), saveCalendarColors: vi.fn().mockImplementation(async (_uid, value) => value) };
    render(<MemoryRouter initialEntries={['/calendar']}><Routes><Route path="/calendar" element={<CalendarPage {...props} />} /></Routes></MemoryRouter>);
    const toned = () => screen.getByRole('button', { name: /10:00 Mari Maas/ }).closest('[class*="tone-"]').className;
    await screen.findByRole('button', { name: /10:00 Mari Maas/ });
    await waitFor(() => expect(props.teacherRepository.list).toHaveBeenCalled());
    expect(toned()).toContain('tone-6');
    fireEvent.click(await screen.findByRole('button', { name: /^Veel/ }));
    fireEvent.click(screen.getByRole('button', { name: /Värvid/ }));
    fireEvent.click(screen.getByRole('button', { name: /Taasta vaikimisi/ }));
    await waitFor(() => expect(props.teacherRepository.saveCalendarColors).toHaveBeenLastCalledWith('t1', {}));
    await waitFor(() => expect(toned()).toContain('tone-4'));
    fireEvent.click(screen.getByRole('button', { name: /Pavel/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Kollane' }));
    await waitFor(() => expect(props.teacherRepository.saveCalendarColors).toHaveBeenLastCalledWith('t1', { t1: 10 }));
    await waitFor(() => expect(toned()).toContain('tone-10'));
    auth.user = null;
  });
});
