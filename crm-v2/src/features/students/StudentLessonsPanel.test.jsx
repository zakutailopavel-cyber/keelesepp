import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { vi } from 'vitest';
import { onEntityChanged } from '../../components/entityDrawer/entityDrawer.js';
import StudentLessonsPanel from './StudentLessonsPanel.jsx';
import { shiftDate } from '../calendar/calendarView.js';
import { localDate } from '../../utils/localDate.js';
import { monthLabel, shiftMonth, weekOf } from './lessonMonths.js';
import { displayDate } from '../finance/finance.js';

const DAY_IDS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

it('a weekly series that started weeks ago still shows its next lessons (owner 2026-10-17)', () => {
  const now = localDate();
  const start = shiftDate(now, -14);
  const day = DAY_IDS[new Date(`${start}T12:00:00`).getDay()];
  const schedule = [
    { id: 'series', recurring: true, date: start, startDate: start, day, time: '15:00', status: 'Planeeritud', teacher: 'Mari' },
    { id: 'old', recurring: false, date: shiftDate(now, -3), time: '10:00', status: 'Toimunud' },
  ];
  render(<MemoryRouter><StudentLessonsPanel student={{ id: 's', name: 'Agata' }} lessons={[]} schedule={schedule} /></MemoryRouter>);
  expect(screen.queryByText('Tulevasi tunde ei ole')).toBeNull();
  expect(screen.getByText(`${displayDate(now)} · 15:00`)).toBeInTheDocument();
  expect(screen.getByText(`${displayDate(shiftDate(now, 7))} · 15:00`)).toBeInTheDocument();
  expect(screen.queryByText(/10:00/)).toBeNull();
});

// Oleksiy 2026-10-17 / 2026-10-24: after the card was renamed its future lessons disappeared. Lessons belong to the card
// by `studentId`; the name stored on the lesson (from the day it was planned) does not matter.
it('a renamed card still lists its next lessons, which carry the old name', () => {
  const now = localDate();
  const schedule = [{ id: 'one', studentId: 's', studentName: 'Agata', recurring: false, date: shiftDate(now, 2), time: '16:00', status: 'Planeeritud', teacher: 'Mari' }];
  render(<MemoryRouter><StudentLessonsPanel student={{ id: 's', name: 'Aita Kuusk' }} lessons={[]} schedule={schedule} /></MemoryRouter>);
  expect(screen.getByText(`${displayDate(shiftDate(now, 2))} · 16:00`)).toBeInTheDocument();
});

it('a card with two subjects says the subject of each next lesson', () => {
  const now = localDate();
  const student = { id: 's', name: 'Marek', subject: 'Eesti keel', teacher: 'Pavel', enrollments: [{ subject: 'Eesti keel', teacher: 'Pavel', teacherUid: 'p' }, { subject: 'Inglise keel', teacher: 'Anna', teacherUid: 'a' }] };
  const schedule = [
    { id: 'et', studentId: 's', date: shiftDate(now, 1), time: '15:00', teacher: 'Pavel', teacherUid: 'p' },
    { id: 'en', studentId: 's', date: shiftDate(now, 2), time: '17:00', teacher: 'Anna', teacherUid: 'a', subject: 'Inglise keel' },
  ];
  render(<MemoryRouter><StudentLessonsPanel student={student} lessons={[]} schedule={schedule} /></MemoryRouter>);
  expect(screen.getByText('Eesti keel · Pavel')).toBeInTheDocument();
  expect(screen.getByText('Inglise keel · Anna')).toBeInTheDocument();
});

it('shows how long each lesson is and marks double lessons (team 2026-10-29)', () => {
  const now = localDate();
  const schedule = [{ id: 'double', recurring: false, date: shiftDate(now, 1), time: '16:00', duration: 120, status: 'Planeeritud', teacher: 'Mari' }];
  const lessons = [
    { id: 'l1', date: shiftDate(now, -7), time: '16:00', duration: 120, status: 'Toimunud' },
    { id: 'l2', date: shiftDate(now, -14), time: '16:00', duration: 45, status: 'Toimunud' },
  ];
  render(<MemoryRouter><StudentLessonsPanel student={{ id: 's', name: 'Agata' }} lessons={lessons} schedule={schedule} /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText('Vali kuu'), { target: { value: 'all' } });
  expect(screen.getAllByText('120 min · Topelttund')).toHaveLength(2);
  expect(screen.getByText('45 min')).toBeInTheDocument();
  expect(screen.getByText(`${displayDate(shiftDate(now, 1))} · 16:00–18:00`, { exact: false })).toBeInTheDocument();
  expect(screen.getByText('2 tundi · 2,8 h · topelttunde 1')).toBeInTheDocument();
});

it('a mark changed on the card (also in the side drawer) tells the page underneath that a lesson changed', async () => {
  const now = localDate();
  const lessons = [{ id: 'l1', scheduleId: 'e1', date: shiftDate(now, -7), time: '16:00', duration: 60, status: 'Toimunud' }];
  const lessonApi = { changeMark: vi.fn(async () => ({ status: 'Puudus_p' })) };
  const onChanged = vi.fn();
  const changes = [];
  const stop = onEntityChanged('lesson', (change) => changes.push(change));
  render(<MemoryRouter><StudentLessonsPanel student={{ id: 's', name: 'Agata' }} lessons={lessons} schedule={[]} canManage lessonApi={lessonApi} user={{ uid: 'a1' }} onChanged={onChanged} /></MemoryRouter>);
  fireEvent.change(screen.getByLabelText('Vali kuu'), { target: { value: 'all' } });
  fireEvent.change(screen.getByLabelText(`Tunni ${lessons[0].date} staatus`), { target: { value: 'Puudus_p' } });
  await waitFor(() => expect(onChanged).toHaveBeenCalled());
  stop();
  expect(lessonApi.changeMark).toHaveBeenCalledWith(lessons[0], 'Puudus_p', { uid: 'a1' }, { scheduleRecurring: true });
  expect(changes).toEqual([{ kind: 'lesson', occurrenceId: 'e1', change: 'changed' }]);
});

// owner 2026-12-02: a child who only goes to the Sunday group had an empty „Tulevased tunnid” — a group keeps its
// lessons in groups/{id}.lessons, not in `schedule`. The card's group lessons are listed with the group's name.
it('lists the group lessons the child is enrolled in, and not the ones they are off', async () => {
  const { studentGroupEvents } = await import('./studentGroupLessons.js');
  const now = localDate();
  const start = shiftDate(now, 1);
  const day = DAY_IDS[new Date(`${start}T12:00:00`).getDay()];
  const groups = [
    { id: 'g1', name: 'Pühapäeva grupp', subject: 'Eesti keel', teacher: 'Mari', teacherUid: 'm', students: ['s', 'x'], studentLessonMap: { s: ['l1'] }, lessons: [{ id: 'l1', day, time: '10:00', startDate: start, duration: 120, recurring: true, status: 'Planeeritud' }, { id: 'l2', day, time: '13:00', startDate: start, duration: 60, recurring: true }] },
    { id: 'g2', name: 'Teine grupp', teacherUid: 'm', students: ['x'], lessons: [{ id: 'l3', day, time: '12:00', startDate: start, recurring: true }] },
  ];
  const groupSchedule = studentGroupEvents(groups, 's');
  expect(groupSchedule.map((event) => event.groupLessonId)).toEqual(['l1']);
  expect(studentGroupEvents(groups, 's', { teacherUid: 'other' })).toEqual([]);
  render(<MemoryRouter><StudentLessonsPanel student={{ id: 's', name: 'Mia' }} lessons={[]} schedule={[]} groupSchedule={groupSchedule} /></MemoryRouter>);
  expect(screen.queryByText('Tulevasi tunde ei ole')).toBeNull();
  expect(screen.getByText(`${displayDate(start)} · 10:00–12:00`)).toBeInTheDocument();
  expect(screen.getByText(`${displayDate(shiftDate(start, 7))} · 10:00–12:00`)).toBeInTheDocument();
  expect(screen.getAllByText(/Grupp: Pühapäeva grupp/).length).toBeGreaterThan(1);
  expect(screen.queryByText(/13:00/)).toBeNull();
  expect(screen.queryByText(/12:00 ·|· 12:00/)).toBeNull();
});

// owner 2026-12-04: „сделай так чтобы можно было удобно по месяцам смотреть” — the journal opens on the current month,
// shows the month's totals and the lessons by week; the arrows and the list change the month
it('shows the held lessons month by month with the month totals', () => {
  const now = localDate();
  const month = now.slice(0, 7);
  const prev = shiftMonth(month, -1);
  const lessons = [
    { id: 'a', date: `${month}-01`, time: '16:00', duration: 60, status: 'Toimunud', subject: 'Eesti keel' },
    { id: 'b', date: `${month}-01`, time: '17:00', duration: 60, status: 'Puudus_p', subject: 'Eesti keel' },
    { id: 'c', date: `${prev}-10`, time: '16:00', duration: 60, status: 'Toimunud', subject: 'Matemaatika' },
    { id: 'd', date: `${prev}-12`, time: '16:00', duration: 90, status: 'Toimunud', subject: 'Eesti keel' },
    { id: 'e', date: `${prev}-20`, time: '16:00', duration: 60, status: 'Puudus_eta', subject: 'Eesti keel' },
  ];
  render(<MemoryRouter><StudentLessonsPanel student={{ id: 's', name: 'Georg' }} lessons={lessons} schedule={[]} /></MemoryRouter>);
  expect(screen.getByLabelText('Vali kuu').value).toBe(month);
  expect(screen.getByRole('option', { name: monthLabel(prev) })).toBeInTheDocument();
  expect(screen.getAllByLabelText(`Ava tund ${month}-01`)).toHaveLength(2);
  expect(screen.queryByLabelText(`Ava tund ${prev}-10`)).toBeNull();
  const totals = () => [...document.querySelectorAll('.student-lessons__totals strong')].map((node) => node.textContent);
  expect(totals()).toEqual(['1', '1', '0', '1 h']);
  expect(screen.getByRole('region', { name: weekOf(`${month}-01`).label })).toBeInTheDocument();

  fireEvent.click(screen.getByLabelText('Eelmine kuu'));
  expect(screen.getByLabelText('Vali kuu').value).toBe(prev);
  expect(totals()).toEqual(['2', '0', '1', '2,5 h']);
  expect(screen.getByText('Eesti keel 1 · Matemaatika 1')).toBeInTheDocument();
  expect(screen.queryAllByLabelText(`Ava tund ${month}-01`)).toHaveLength(0);

  fireEvent.change(screen.getByLabelText('Vali kuu'), { target: { value: 'all' } });
  expect(screen.getByText('5 tundi · 5,5 h')).toBeInTheDocument();
});

it('month helpers: label, shift across the year, ISO week', () => {
  expect(monthLabel('2026-12')).toBe('Detsember 2026');
  expect(shiftMonth('2026-12', 1)).toBe('2027-01');
  expect(shiftMonth('2027-01', -1)).toBe('2026-12');
  expect(weekOf('2026-11-30').label).toBe('Nädal 49 · 30.11–06.12');
  expect(weekOf('2026-12-06').label).toBe('Nädal 49 · 30.11–06.12');
  expect(weekOf('2027-01-01').label).toBe('Nädal 53 · 28.12–03.01');
});
