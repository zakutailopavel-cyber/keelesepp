import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import { shiftDate, toIsoDate } from '../calendar/calendarView.js';
import ParentDashboardPage from './ParentDashboardPage.jsx';

describe('ParentDashboardPage', () => {
  it('while the family loads: placeholder cards (no spinner) under one busy label', () => {
    const studentRepository = { listOwned: vi.fn(() => new Promise(() => {})) };
    const user = { uid: 'parent-1', displayName: 'Mari Ema', roles: ['parent'] };
    const { container } = render(<MemoryRouter><AuthContext.Provider value={{ user }}><ParentDashboardPage studentRepository={studentRepository} /></AuthContext.Provider></MemoryRouter>);
    const region = screen.getByRole('status');
    expect(region).toHaveAttribute('aria-busy', 'true');
    expect(region).toHaveTextContent('Laen pere ülevaadet…');
    expect(container.querySelector('.state-spinner')).toBeNull();
    expect(region.querySelector('.skeleton-row--split')).not.toBeNull();
  });

  it('loads only explicitly owned students; the first screen answers: next lesson, what to do, feedback, money due', async () => {
    const today = toIsoDate();
    const studentRepository = { listOwned: vi.fn().mockResolvedValue([{ id: 'student-1', name: 'Mari', subject: 'Eesti keel', level: 'A1', targetLevel: 'A2', teacher: 'Õpetaja' }]) };
    const homeworkRepository = { listByStudentIds: vi.fn().mockResolvedValue([{ id: 'homework-1', studentId: 'student-1', studentName: 'Mari', task: 'Õpi sõnad', due: shiftDate(today, 2), status: 'Ootel' }]) };
    const scheduleRepository = { listByStudent: vi.fn().mockResolvedValue([{ id: 'schedule-1', studentId: 'student-1', studentName: 'Mari', teacher: 'Õpetaja', date: shiftDate(today, 1), time: '16:00', duration: 60, status: 'Planeeritud' }]) };
    const invoiceRepository = { listByStudent: vi.fn().mockResolvedValue([{ id: 'invoice-1', studentId: 'student-1', amount: 40, paidAmount: 10 }]) };
    const user = { uid: 'parent-1', displayName: 'Mari Ema', roles: ['parent'] };

    render(<MemoryRouter><AuthContext.Provider value={{ user }}><ParentDashboardPage studentRepository={studentRepository} homeworkRepository={homeworkRepository} scheduleRepository={scheduleRepository} invoiceRepository={invoiceRepository} /></AuthContext.Provider></MemoryRouter>);

    expect(await screen.findByRole('heading', { name: 'Tere, Mari Ema!' })).toBeInTheDocument();
    const card = screen.getByRole('article', { name: 'Mari' });
    expect(card).toHaveTextContent('Eesti keel · A1 → A2 · Õpetaja');
    expect(card).toHaveTextContent('Järgmised tunnid');
    expect(card).toHaveTextContent('16:00');
    expect(card).toHaveTextContent('1 ülesanne vaja teha');
    expect(within(card).getByText('Õpi sõnad')).toBeInTheDocument();
    expect(within(card).getByRole('link', { name: /Vaata ülesandeid/ })).toHaveAttribute('href', '/homework');
    expect(card).toHaveTextContent('Tagasisidet veel ei ole');
    // the announcement dialog's inline loader is a status region too
    expect(screen.getAllByRole('status').map((el) => el.textContent).join(' ')).toContain('Tasumata 30,00');
    // none of the old technical tiles and words
    // („Kodutööd” is back as the card's name: owner 2026-11-04)
    ['Kõik oluline ühe pilguga', 'Õpilasi', 'õppesuund', 'Pooleli ülesanded'].forEach((word) => expect(document.body.textContent).not.toContain(word));
    expect(homeworkRepository.listWorksheetAssignmentsByStudentIds).toBeUndefined();
    expect(studentRepository.listOwned).toHaveBeenCalledWith('parent-1');
    expect(homeworkRepository.listByStudentIds).toHaveBeenCalledWith(['student-1']);
    expect(scheduleRepository.listByStudent).toHaveBeenCalledWith('student-1');
    expect(invoiceRepository.listByStudent).toHaveBeenCalledWith('student-1');
  });

  it('lists the family\'s invoices with their state and leaves out cancelled and credited ones', async () => {
    const studentRepository = { listOwned: vi.fn().mockResolvedValue([{ id: 'student-1', name: 'Mari' }]) };
    const empty = { listByStudentIds: vi.fn().mockResolvedValue([]), listByStudent: vi.fn().mockResolvedValue([]) };
    const invoiceRepository = { listByStudent: vi.fn().mockResolvedValue([
      { id: 'i1', num: 'KS-1', studentId: 'student-1', amountCents: 9000, paidAmountCents: 9000, status: 'Makstud', date: '2026-10-01' },
      { id: 'i2', num: 'KS-2', studentId: 'student-1', amountCents: 9000, paidAmountCents: 0, status: 'Ootel', date: '2026-10-02', due: '2020-01-01' },
      { id: 'i3', num: 'KS-3', studentId: 'student-1', amountCents: 9000, balanceDueCents: 0, status: 'Krediteeritud', date: '2026-10-03' },
      { id: 'i4', num: 'KS-4', studentId: 'student-1', amountCents: 9000, status: 'Tühistatud', date: '2026-10-04' },
    ]) };
    const user = { uid: 'parent-1', displayName: 'Mari Ema', roles: ['parent'] };
    render(<MemoryRouter><AuthContext.Provider value={{ user }}><ParentDashboardPage studentRepository={studentRepository} homeworkRepository={empty} scheduleRepository={empty} invoiceRepository={invoiceRepository} lessonRepository={empty} /></AuthContext.Provider></MemoryRouter>);
    fireEvent.click(await screen.findByRole('tab', { name: /^Arved/ }));
    const card = screen.getByRole('heading', { name: /Viimased arved/ }).closest('.card, section, article') || document.body;
    expect(within(card).getByText(/Arve KS-1/)).toBeInTheDocument();
    expect(within(card).getByText('Tasutud')).toBeInTheDocument();
    expect(within(card).getByText('Tähtaeg möödas')).toBeInTheDocument();
    expect(screen.queryByText(/Arve KS-3/)).not.toBeInTheDocument();
    expect(screen.queryByText(/Arve KS-4/)).not.toBeInTheDocument();
  });

  it('shows parents the last lessons, absences included: Õppevara topic, note, or "Individuaalne tund"', async () => {
    const studentRepository = { listOwned: vi.fn().mockResolvedValue([{ id: 'student-1', name: 'Mari' }]) };
    const empty = { listByStudentIds: vi.fn().mockResolvedValue([]), listByStudent: vi.fn().mockResolvedValue([]) };
    const lessonRepository = { listByStudent: vi.fn().mockResolvedValue([
      { id: 'l1', studentId: 'student-1', date: '2026-09-28', time: '16:00', status: 'Toimunud', topic: 'Partitiiv toidu juures', topicLevel: 'B1', topicModule: 'Toit ja teenindus', notes: 'Harjutasime tellimist kohvikus.' },
      { id: 'l2', studentId: 'student-1', date: '2026-09-21', time: '16:00', status: 'Toimunud', topic: 'Individuaalne tund', notes: 'Kooli kodutöö.' },
      { id: 'l3', studentId: 'student-1', date: '2026-09-14', time: '16:00', status: 'Puudus_eta', topic: '' },
      { id: 'l4', studentId: 'student-1', date: '2026-09-07', time: '16:00', status: 'Puudus_p', topic: '' },
    ]) };
    const user = { uid: 'parent-1', displayName: 'Mari Ema', roles: ['parent'] };
    render(<MemoryRouter><AuthContext.Provider value={{ user }}><ParentDashboardPage studentRepository={studentRepository} homeworkRepository={empty} scheduleRepository={empty} invoiceRepository={empty} lessonRepository={lessonRepository} /></AuthContext.Provider></MemoryRouter>);

    fireEvent.click(await screen.findByRole('tab', { name: /^Tunniplaan/ }));
    expect(screen.getByRole('heading', { name: /Viimased tunnid/ })).toBeInTheDocument();
    expect(screen.getByText('Partitiiv toidu juures')).toBeInTheDocument();
    expect(screen.getByText(/B1 · Toit ja teenindus/)).toBeInTheDocument();
    expect(screen.getByText('Harjutasime tellimist kohvikus.', { selector: '.parent-home-note' })).toBeInTheDocument();
    expect(screen.getByText('Individuaalne tund')).toBeInTheDocument();
    expect(screen.getAllByText('Toimus')).toHaveLength(2);
    // a missed lesson is shown too, with the same meaning as in the calendar
    expect(screen.getByText('Puudus (ei teatanud)')).toBeInTheDocument();
    expect(screen.getByText('Puudus (teatas ette)')).toBeInTheDocument();
    expect(screen.getAllByText('Tund jäi vahele')).toHaveLength(2);
  });

  it('never asks a recording question (recording is in the service contract)', async () => {
    const studentRepository = { listOwned: vi.fn().mockResolvedValue([{ id: 's1', name: 'Mia', linkedParentId: 'parent-1' }]) };
    const empty = { listByStudentIds: vi.fn().mockResolvedValue([]), listByStudent: vi.fn().mockResolvedValue([]) };
    const user = { uid: 'parent-1', displayName: 'Ema', roles: ['parent'] };
    const page = (auth) => <MemoryRouter><AuthContext.Provider value={auth}><ParentDashboardPage studentRepository={studentRepository} homeworkRepository={empty} scheduleRepository={empty} invoiceRepository={empty} lessonRepository={empty} /></AuthContext.Provider></MemoryRouter>;
    const own = render(page({ user }));
    expect(await screen.findByRole('article', { name: 'Mia' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: /Tunni salvestamine/ })).toBeNull();
    own.unmount();
    render(page({ user, preview: { readOnly: true } }));
    expect(await screen.findByRole('article', { name: 'Mia' })).toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: /Tunni salvestamine/ })).toBeNull();
  });

  it('one child with two subjects: one card, a subject switcher, each subject with its own lessons and homework', async () => {
    const today = toIsoDate();
    const studentRepository = { listOwned: vi.fn().mockResolvedValue([{ id: 's1', name: 'Marta', subject: 'Eesti keel', teacher: 'Pavel', enrollments: [
      { subject: 'Eesti keel', teacher: 'Pavel', teacherUid: 'p1', level: 'A2' }, { subject: 'Matemaatika', teacher: 'Yelyzaveta', teacherUid: 'y1', level: '5. klass' }] }]) };
    const homeworkRepository = { listByStudentIds: vi.fn().mockResolvedValue([
      { id: 'h1', studentId: 's1', task: 'Õpi sõnad', subject: 'Eesti keel', due: shiftDate(today, 2), status: 'Ootel' },
      { id: 'h2', studentId: 's1', task: 'Murrud lk 12', subject: 'Matemaatika', due: shiftDate(today, 2), status: 'Ootel' }]) };
    // an old schedule entry without a subject is placed by its teacher
    const scheduleRepository = { listByStudent: vi.fn().mockResolvedValue([
      { id: 'e1', studentId: 's1', teacher: 'Pavel', teacherUid: 'p1', date: shiftDate(today, 1), time: '15:00', duration: 60, status: 'Planeeritud' },
      { id: 'm1', studentId: 's1', teacher: 'Yelyzaveta', teacherUid: 'y1', date: shiftDate(today, 2), time: '17:00', duration: 60, status: 'Planeeritud' }]) };
    const empty = { listByStudent: vi.fn().mockResolvedValue([]) };
    const user = { uid: 'parent-1', displayName: 'Ema', roles: ['parent'] };
    render(<MemoryRouter><AuthContext.Provider value={{ user }}><ParentDashboardPage studentRepository={studentRepository} homeworkRepository={homeworkRepository} scheduleRepository={scheduleRepository} invoiceRepository={empty} /></AuthContext.Provider></MemoryRouter>);
    const tabs = await screen.findByRole('tablist', { name: 'Näita õppeainet' });
    expect(within(tabs).getAllByRole('tab').map((tab) => tab.textContent)).toEqual(['Kõik', 'Eesti keel', 'Matemaatika']);
    expect(screen.getByText('Õpi sõnad')).toBeInTheDocument();
    expect(screen.getByText('Murrud lk 12')).toBeInTheDocument();
    fireEvent.click(within(tabs).getByRole('tab', { name: 'Matemaatika' }));
    expect(screen.queryByText('Õpi sõnad')).toBeNull();
    expect(screen.getByText('Murrud lk 12')).toBeInTheDocument();
    expect(screen.getByText(/17:00/)).toBeInTheDocument();
    expect(screen.queryByText(/15:00/)).toBeNull();
  });

  const family = (extra = {}) => ({
    studentRepository: { listOwned: vi.fn().mockResolvedValue([{ id: 'c1', name: 'Mia Tamm', linkedParentId: 'parent-1', recordingConsent: false, recordingConsentAt: '2026-10-01' }, { id: 'c2', name: 'Oskar Tamm', linkedParentId: 'parent-1', recordingConsent: false, recordingConsentAt: '2026-10-01' }]) },
    homeworkRepository: {
      listByStudentIds: vi.fn().mockResolvedValue([
        { id: 'h1', studentId: 'c1', task: 'Mia ülesanne', status: 'Ootel', due: shiftDate(toIsoDate(), -3), worksheetAssignmentId: 's1' },
        { id: 'h2', studentId: 'c2', task: 'Oskari töö', status: 'Tehtud' },
      ]),
      listWorksheetAssignmentsByStudentIds: vi.fn().mockResolvedValue([{ id: 's1', studentId: 'c1', title: 'Minu päev · Avasta', lessonTitle: 'Minu päev', phase: 'discover', status: 'new', dueDate: shiftDate(toIsoDate(), -3), answers: {} }]),
      listSubmissionsByStudentIds: vi.fn().mockResolvedValue([{ id: 'r1', submissionKind: 'worksheet', studentId: 'c2', title: 'Pere · Kasuta', reviewStatus: 'reviewed', teacherFeedback: 'Oskar on tubli.', teacherGrade: 5, reviewedAt: '2026-10-20T10:00:00.000Z' }]),
    },
    scheduleRepository: { listByStudent: vi.fn().mockResolvedValue([]) },
    invoiceRepository: { listByStudent: vi.fn().mockResolvedValue([]) },
    lessonRepository: { listByStudent: vi.fn().mockResolvedValue([]) },
    ...extra,
  });
  const renderFamily = (data) => render(<MemoryRouter><AuthContext.Provider value={{ user: { uid: 'parent-1', displayName: 'Katrin Tamm', roles: ['parent'] } }}><ParentDashboardPage {...data} /></AuthContext.Provider></MemoryRouter>);

  it('two children: one card at a time, a clear switch, one merged list per child', async () => {
    renderFamily(family());
    const switcher = await screen.findByRole('tablist', { name: /Laps/ });
    expect(within(switcher).getByRole('tab', { name: /Mia/ })).toHaveAttribute('aria-selected', 'true');
    expect(within(switcher).getByRole('tab', { name: /Mia/ })).toHaveTextContent('1 vaja teha');
    expect(within(switcher).getByRole('tab', { name: /Oskar/ })).toHaveTextContent('kõik tehtud');
    const mia = screen.getByRole('article', { name: 'Mia Tamm' });
    // a homework and its sheet are one task, and it is late
    expect(mia).toHaveTextContent('1 ülesanne vaja teha · 1 hilineb');
    expect(within(mia).getByText('Minu päev')).toBeInTheDocument();
    expect(mia).toHaveTextContent('Tagasisidet veel ei ole');
    fireEvent.click(within(switcher).getByRole('tab', { name: /Oskar/ }));
    const oskar = screen.getByRole('article', { name: 'Oskar Tamm' });
    expect(oskar).toHaveTextContent('Kõik on tehtud');
    expect(oskar).toHaveTextContent('Oskar on tubli.');
    expect(oskar).toHaveTextContent('Hinne 5 · Pere');
    expect(screen.queryByRole('article', { name: 'Mia Tamm' })).toBeNull();
  });

  it('nothing about money when nothing is due, and the first screen reads no section behind a closed door', async () => {
    const wordsService = { subscribeForStudent: vi.fn(() => () => {}) };
    renderFamily(family({ wordsService, invoiceRepository: { listByStudent: vi.fn().mockResolvedValue([{ id: 'i', amountCents: 9000, paidAmountCents: 9000, status: 'Makstud' }]) } }));
    await screen.findByRole('tablist', { name: /Laps/ });
    expect(screen.queryByText(/Tasumata/)).toBeNull();
    expect(screen.getByRole('region', { name: 'Arved' })).toHaveTextContent('Kõik arved on tasutud');
    expect(wordsService.subscribeForStudent).not.toHaveBeenCalled();
    expect(screen.queryByText('Sõnad')).toBeNull();
  });

  it('keeps the absence message: „Ei saa tulla?” on the card opens the dialog', async () => {
    const today = toIsoDate();
    const data = family({ scheduleRepository: { listByStudent: vi.fn(async (id) => (id === 'c1' ? [{ id: 'e1', studentId: 'c1', teacher: 'Pavel', date: shiftDate(today, 1), time: '15:00', duration: 60, status: 'Planeeritud' }] : [])) }, changeRequests: { listForStudents: vi.fn().mockResolvedValue([]), create: vi.fn() } });
    renderFamily(data);
    fireEvent.click(await screen.findByRole('button', { name: /Ei saa tulla/ }));
    expect(await screen.findByRole('dialog')).toBeInTheDocument();
  });

  // „Minu pere” in tabs (owner 2026-12-13)
  const ask = (studentId, extra = {}) => ({ pending: [{ announcement: { id: 'a1', title: 'Jaanuari tunniplaan', responseType: 'availability', activeFrom: shiftDate(toIsoDate(), -2), activeTo: '2099-12-20', publishedAt: `${shiftDate(toIsoDate(), -2)}T08:00:00.000Z` }, target: { key: `c_${studentId}`, kind: 'parent', studentId }, response: null, active: true, ...extra }], past: [] });
  const renderAt = (data, hash = '') => render(<MemoryRouter initialEntries={[`/parent${hash}`]}><AuthContext.Provider value={{ user: { uid: 'parent-1', displayName: 'Katrin Tamm', roles: ['parent'] } }}><ParentDashboardPage {...data} /></AuthContext.Provider></MemoryRouter>);

  it('tabs: Ülevaade by default, the link opens a tab (#tunniplaan), old links still land, nothing of the content is lost', async () => {
    const availabilityService = { get: vi.fn().mockResolvedValue(null), save: vi.fn() };
    const view = renderAt(family({ availabilityService }));
    const nav = await screen.findByRole('navigation', { name: /Lapse lehed/ });
    expect(within(nav).getAllByRole('tab').map((tab) => tab.querySelector('strong').textContent)).toEqual(['Ülevaade', 'Tunniplaan', 'Areng', 'Arved', 'Tahvlid', 'Teated']);
    expect(within(nav).getByRole('tab', { name: /^Ülevaade/ })).toHaveAttribute('aria-selected', 'true');
    fireEvent.click(within(nav).getByRole('tab', { name: /^Tunniplaan/ }));
    expect(await screen.findByRole('heading', { name: /Millal sulle tund sobib/ })).toBeInTheDocument();
    expect(within(nav).getByRole('tab', { name: /^Tunniplaan/ })).toHaveAttribute('aria-selected', 'true');
    view.unmount();
    renderAt(family({ availabilityService }), '#tunnid');
    expect(await screen.findByRole('heading', { name: /Viimased tunnid/ })).toBeInTheDocument();
  });

  it('the blue box: only while the school collects times and this child has none (or older ones); it goes after marking', async () => {
    const announcementService = { mine: vi.fn().mockResolvedValue(ask('c1')) };
    const old = { slots: ['Mon-16:00'], changedAt: '2020-01-01T00:00:00.000Z' };
    const fresh = { slots: ['Mon-16:00'], changedAt: '2099-01-01T00:00:00.000Z' };
    const first = renderAt(family({ announcementService, availabilityService: { get: vi.fn().mockResolvedValue(old), save: vi.fn() } }));
    const box = await screen.findByRole('region', { name: 'Märgi sobivad ajad' });
    expect(box).toHaveTextContent('Märgi, millal Mia saab tunnis olla');
    expect(box).toHaveTextContent('20. detsember');
    fireEvent.click(within(box).getByRole('button', { name: /Märgi ajad/ }));
    expect(await screen.findByText(/Märgi KÕIK ajad/)).toBeInTheDocument();
    first.unmount();
    // marked after the poll began: no box
    const second = renderAt(family({ announcementService, availabilityService: { get: vi.fn().mockResolvedValue(fresh), save: vi.fn() } }));
    await screen.findByRole('navigation', { name: /Lapse lehed/ });
    await screen.findByText('Kõik arved on tasutud').catch(() => null);
    expect(screen.queryByRole('region', { name: 'Märgi sobivad ajad' })).toBeNull();
    second.unmount();
    // no poll: no box, even without times
    renderAt(family({ announcementService: { mine: vi.fn().mockResolvedValue({ pending: [], past: [] }) }, availabilityService: { get: vi.fn().mockResolvedValue(null), save: vi.fn() } }));
    await screen.findByRole('navigation', { name: /Lapse lehed/ });
    expect(screen.queryByRole('region', { name: 'Märgi sobivad ajad' })).toBeNull();
  });

  it('the administrator\'s preview: the tabs work, the box has no button and „Ei saa tulla?” is hidden', async () => {
    const today = toIsoDate();
    const data = family({ announcementService: { mine: vi.fn().mockResolvedValue(ask('c1')) }, availabilityService: { get: vi.fn().mockResolvedValue(null), save: vi.fn() },
      scheduleRepository: { listByStudent: vi.fn(async (id) => (id === 'c1' ? [{ id: 'e1', studentId: 'c1', teacher: 'Pavel', date: shiftDate(today, 1), time: '15:00', duration: 60, status: 'Planeeritud', online: true }] : [])) } });
    render(<MemoryRouter initialEntries={['/parent#tunniplaan']}><AuthContext.Provider value={{ user: { uid: 'parent-1', roles: ['parent'] }, preview: { readOnly: true } }}><ParentDashboardPage {...data} /></AuthContext.Provider></MemoryRouter>);
    const plan = await screen.findByRole('region', { name: 'Järgmised tunnid' });
    expect(plan).toHaveTextContent('15:00–16:00');
    expect(plan).toHaveTextContent('Pavel · veebis');
    expect(within(plan).queryByRole('button', { name: /Ei saa tulla/ })).toBeNull();
    const box = await screen.findByRole('region', { name: 'Märgi sobivad ajad' });
    expect(within(box).queryByRole('button')).toBeNull();
  });
});

