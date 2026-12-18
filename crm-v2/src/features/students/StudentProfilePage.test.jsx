import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterAll, beforeAll, vi } from 'vitest';
import StudentProfilePage from './StudentProfilePage.jsx';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

// Invoice fixtures are dated October 2026: pin the clock (Date only) so "partly paid" does not turn into "overdue".
beforeAll(() => { vi.useFakeTimers({ toFake: ['Date'] }); vi.setSystemTime(new Date('2026-10-01T09:00:00Z')); });
afterAll(() => { vi.useRealTimers(); });

function renderProfile({
  actor = { roles: ['admin'], displayName: 'Admin' },
  student = { id: 's1', name: 'Mari Maas', teacher: 'Pavel', active: true, skillMap: {} },
  lessons = [],
  invoices = [],
  schedule = [],
} = {}) {
  const apis = {
    studentApi: { getById: vi.fn().mockResolvedValue(student), update: vi.fn() },
    lessonApi: { listByStudent: vi.fn().mockResolvedValue(lessons) },
    invoiceApi: { listByStudent: vi.fn().mockResolvedValue(invoices) },
    scheduleApi: { listByStudent: vi.fn().mockResolvedValue(schedule) },
  };
  render(
    <MemoryRouter initialEntries={['/students/s1']}>
      <Routes>
        <Route path="/students/:studentId" element={<StudentProfilePage {...apis} actor={actor} />} />
      </Routes>
    </MemoryRouter>,
  );
  return apis;
}

// a money figure „1 234,56 €” whose number and euro sign are separate spans (MoneyValue)
const moneyText = (text) => (_, element) => Boolean(element?.classList?.contains('money-value')) && element.textContent.replace(/\s/g, ' ') === text;

describe('student profile tabs and role access', () => {
  it('the second subject\'s teacher opens the shared card, reads only their lessons and sees only their subject', async () => {
    const apis = renderProfile({
      actor: { uid: 'y1', roles: ['teacher'], displayName: 'Yelyzaveta' },
      student: { id: 's1', name: 'Marta', teacher: 'Pavel', active: true, skillMap: {}, enrollments: [{ subject: 'Eesti keel', teacher: 'Pavel', teacherUid: 'p1' }, { subject: 'Matemaatika', teacher: 'Yelyzaveta', teacherUid: 'y1' }] },
    });
    expect(await screen.findByRole('heading', { name: 'Marta' }, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.queryByText('Ligipääs puudub')).toBeNull();
    expect(apis.lessonApi.listByStudent).toHaveBeenCalledWith('s1', { teacherUid: 'y1' });
    expect(apis.scheduleApi.listByStudent).toHaveBeenCalledWith('s1', { teacherUid: 'y1' });
    expect(screen.queryByRole('tablist', { name: 'Õpilase õppeained' })).toBeNull();
    expect(screen.queryByText(/Eesti keel/)).toBeNull();
    expect(screen.getByText(/Matemaatika · Yelyzaveta/)).toBeInTheDocument();
  });

  it('a card with two subjects shows both tracks and the lessons of one subject at a time', async () => {
    renderProfile({
      student: { id: 's1', name: 'Marta', teacher: 'Pavel', active: true, skillMap: {}, enrollments: [{ subject: 'Eesti keel', teacher: 'Pavel', teacherUid: 'p1' }, { subject: 'Matemaatika', teacher: 'Yelyzaveta', teacherUid: 'y1' }] },
      schedule: [{ id: 'e1', date: '2026-10-10', time: '15:00', teacher: 'Pavel', teacherUid: 'p1' }, { id: 'm1', date: '2026-10-11', time: '17:00', teacher: 'Yelyzaveta', subject: 'Matemaatika' }],
    });
    const tabs = await screen.findByRole('tablist', { name: 'Õpilase õppeained' }, { timeout: 4000 });
    expect(screen.getByText(/Matemaatika · Yelyzaveta/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('tab', { name: 'Tunnid' }));
    expect(await screen.findByText('10.10.2026 · 15:00', {}, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.getByText('11.10.2026 · 17:00')).toBeInTheDocument();
    fireEvent.click(within(tabs).getByRole('tab', { name: 'Matemaatika' }));
    expect(screen.queryByText('10.10.2026 · 15:00')).toBeNull();
    expect(screen.getByText('11.10.2026 · 17:00')).toBeInTheDocument();
  });

  it('an admin archives the student from the card after a confirmation, and can restore them', async () => {
    const apis = renderProfile();
    apis.studentApi.archive = vi.fn().mockResolvedValue({ active: false });
    apis.studentApi.restore = vi.fn().mockResolvedValue({ active: true });
    fireEvent.click(await screen.findByRole('button', { name: /Arhiveeri/ }));
    const dialog = screen.getByRole('dialog', { name: 'Arhiveeri õpilane' });
    expect(dialog).toHaveTextContent('ajalugu säilivad');
    fireEvent.click(within(dialog).getByRole('button', { name: 'Arhiveeri' }));
    expect(await screen.findByText('Arhiveeritud')).toBeInTheDocument();
    expect(apis.studentApi.archive).toHaveBeenCalledWith(['s1']);
    fireEvent.click(screen.getByRole('button', { name: /Taasta/ }));
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Taasta õpilane' })).getByRole('button', { name: 'Taasta' }));
    expect(await screen.findByText('Aktiivne õpilane')).toBeInTheDocument();
  });

  it('a teacher does not see the archive button', async () => {
    renderProfile({ actor: { uid: 't1', roles: ['teacher'], displayName: 'Pavel' } });
    await screen.findByRole('heading', { name: 'Mari Maas' });
    expect(screen.queryByRole('button', { name: /Arhiveeri/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Kustuta/ })).toBeNull();
  });

  it('„Kustuta” (administrator 2026-11-03): the card goes to the trash after a confirmation and comes back with „Taasta”', async () => {
    let card = { id: 's1', name: 'Mari Maas', teacher: 'Pavel', active: true, skillMap: {} };
    const trashApi = {
      trash: vi.fn(async () => { card = { ...card, active: false, deletedAt: '2026-10-01T09:00:00.000Z', purgeAfter: '2026-10-08T09:00:00.000Z', trashState: { active: true } }; return { purgeAfter: card.purgeAfter }; }),
      restore: vi.fn(async () => { card = { id: 's1', name: 'Mari Maas', teacher: 'Pavel', active: true, skillMap: {} }; return { restored: true }; }),
    };
    const studentApi = { getById: vi.fn(async () => card), update: vi.fn() };
    render(
      <MemoryRouter initialEntries={['/students/s1']}>
        <Routes>
          <Route path="/students/:studentId" element={<StudentProfilePage studentApi={studentApi} lessonApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} invoiceApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} scheduleApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} trashApi={trashApi} actor={{ roles: ['admin'], displayName: 'Admin' }} />} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(await screen.findByRole('button', { name: /Kustuta/ }));
    const dialog = screen.getByRole('dialog', { name: 'Kustuta õpilase kaart' });
    expect(dialog).toHaveTextContent('7 päeva');
    fireEvent.click(within(dialog).getByRole('button', { name: /Vii prügikasti/ }));
    await waitFor(() => expect(trashApi.trash).toHaveBeenCalledWith('student', 's1'));
    expect(await screen.findByText('Prügikastis')).toBeInTheDocument();
    expect(screen.getByText('Kaart on prügikastis')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Arhiveeri/ })).toBeNull();
    expect(screen.queryByRole('button', { name: /Kustuta/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Taasta/ }));
    await waitFor(() => expect(trashApi.restore).toHaveBeenCalledWith('student', 's1'));
    expect(await screen.findByText('Aktiivne õpilane')).toBeInTheDocument();
  });

  it('shows a concise overview first and switches to the lessons tab with planned and unmarked lessons', async () => {
    renderProfile({
      schedule: [{ id: 'sc1', date: '2026-10-10', time: '15:00', teacher: 'Pavel' }, { id: 'sc0', date: '2026-08-10', time: '15:00', teacher: 'Pavel', status: 'Planeeritud' }],
    });

    expect(await screen.findByRole('tab', { name: 'Ülevaade' }, { timeout: 4000 })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('heading', { name: 'Mari Maas' })).toBeInTheDocument();
    expect(screen.getByText('MM')).toBeInTheDocument();
    expect(screen.getByText('2', { selector: '.student-profile-hero__stats strong' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Põhiandmed' })).toBeInTheDocument();
    expect(screen.queryByText('10.10.2026 · 15:00')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Tunnid' }));

    expect(screen.getByRole('tab', { name: 'Tunnid' })).toHaveAttribute('aria-selected', 'true');
    expect(await screen.findByText('10.10.2026 · 15:00', {}, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.getByText(/1 möödunud tund on märkimata \(10\.08\.2026\)/)).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Põhiandmed' })).not.toBeInTheDocument();
  });

  it('shows held lessons in Tunnid and progress in Areng', async () => {
    renderProfile({
      student: {
        id: 's1',
        name: 'Mari Maas',
        teacher: 'Pavel',
        active: true,
        skillMap: { Lugemine: 82 },
      },
      lessons: [{ id: 'l1', date: '2026-08-04', time: '14:00', status: 'Toimunud', subject: 'Eesti keel' }],
    });

    await screen.findByRole('tab', { name: 'Tunnid' }, { timeout: 4000 });
    expect(screen.queryByText('T 04.08.2026 · 14:00')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Tunnid' }));
    expect(await screen.findByText('T 04.08.2026 · 14:00', {}, { timeout: 4000 })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Areng' }));
    expect(await screen.findByText('Lugemine')).toBeInTheDocument();
    expect(screen.getByText('82%')).toBeInTheDocument();
  });

  it('renders detailed finance history only after an administrator opens the finance tab', async () => {
    renderProfile({
      invoices: [
        { id: 'i1', num: 'KS-101', date: '2026-10-01', due: '2026-10-10', amountCents: 8000, paidAmountCents: 3000, balanceDueCents: 5000, status: 'Ootel' },
        { id: 'i2', num: 'KS-100', date: '2026-07-01', due: '2026-07-10', amountCents: 4000, paidAmountCents: 4000, balanceDueCents: 0, status: 'Makstud' },
      ],
    });

    await screen.findByRole('tab', { name: 'Finantsid' }, { timeout: 4000 });
    expect(screen.queryByText('KS-101')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Finantsid' }));

    const finance = (await screen.findByRole('heading', { name: 'Arved ja maksed' }, { timeout: 4000 })).closest('section');
    expect(await screen.findByText('KS-101', {}, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.getByText('KS-100')).toBeInTheDocument();
    expect(screen.getByText('Osaliselt makstud')).toBeInTheDocument();
    expect(screen.getAllByText('Makstud').length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /Loo arve/ })).toHaveAttribute('href', '/finance#kuuarved');
    expect(within(finance).getAllByText(moneyText('50,00 €')).length).toBeGreaterThan(0);
  });

  it('shows a clear empty finance state in the finance tab', async () => {
    renderProfile();
    await screen.findByRole('tab', { name: 'Finantsid' }, { timeout: 4000 });
    fireEvent.click(screen.getByRole('tab', { name: 'Finantsid' }));

    expect(await screen.findByText('Õpilasel ei ole veel arveid', {}, { timeout: 4000 })).toBeInTheDocument();
    // the summary cards show the euro sign in its own lighter span (components/charts/MetricCard)
    expect(screen.getAllByText(moneyText('0,00 €'))).toHaveLength(3);
  });

  it('„Tunnistused” is an administrator-only tab: a teacher does not see it, the admin opens the certificates', async () => {
    renderProfile({ actor: { uid: 't1', roles: ['teacher'], displayName: 'Pavel' } });
    await screen.findByRole('heading', { name: 'Mari Maas' }, { timeout: 4000 });
    expect(screen.queryByRole('tab', { name: 'Tunnistused' })).toBeNull();
  });

  it('the administrator opens „Tunnistused” and the certificates of the card are read', async () => {
    const certificatesApi = { listForStudent: vi.fn().mockResolvedValue([]) };
    render(
      <MemoryRouter initialEntries={['/students/s1?tab=certificates']}>
        <Routes>
          <Route path="/students/:studentId" element={<StudentProfilePage studentApi={{ getById: vi.fn().mockResolvedValue({ id: 's1', name: 'Mari Maas', teacher: 'Pavel', active: true, skillMap: {} }) }} lessonApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} invoiceApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} scheduleApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} certificatesApi={certificatesApi} actor={{ uid: 'a1', roles: ['admin'], displayName: 'Admin' }} />} />
        </Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByRole('heading', { name: 'Riigieksamite tunnistused' }, { timeout: 4000 })).toBeInTheDocument();
    expect(certificatesApi.listForStudent).toHaveBeenCalledWith('s1');
  });

  it('an admin sees „Teekond sihttasemeni” on the overview', async () => {
    renderProfile();
    expect(await screen.findByRole('heading', { name: 'Teekond sihttasemeni' }, { timeout: 4000 })).toBeInTheDocument();
  });

  it('blocks a teacher from another teacher’s student before loading related data', async () => {
    const apis = renderProfile({
      actor: { roles: ['teacher'], displayName: 'Pavel Zakutailo' },
      student: { id: 's1', name: 'Mari', teacher: 'Jelena' },
    });

    expect(await screen.findByText('Ligipääs puudub')).toBeInTheDocument();
    expect(apis.lessonApi.listByStudent).not.toHaveBeenCalled();
    expect(apis.scheduleApi.listByStudent).not.toHaveBeenCalled();
    expect(apis.invoiceApi.listByStudent).not.toHaveBeenCalled();
  });

  it('shows an assigned student to a teacher without exposing the finance tab', async () => {
    const apis = renderProfile({
      actor: { roles: ['teacher'], displayName: 'Pavel Zakutailo' },
      schedule: [{ id: 'sc1', day: 'Mon', time: '12:00' }],
    });

    expect(await screen.findByText('Mari Maas')).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Finantsid' })).not.toBeInTheDocument();
    // „Profiil” (owner OK 2026-12-16) = the former „Kokkuvõte” + „Keeleprofiil” in one tab, the teacher sees it too
    expect(screen.getByRole('tab', { name: 'Profiil' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Keeleprofiil' })).toBeNull();
    expect(screen.queryByRole('tab', { name: 'Kokkuvõte' })).toBeNull();
    // „Teekond sihttasemeni” is the administrator's (owner 2026-11-04)
    expect(screen.queryByRole('heading', { name: 'Teekond sihttasemeni' })).toBeNull();
    fireEvent.click(screen.getByRole('tab', { name: 'Tunnid' }));
    expect(await screen.findByText('Iganädalane · Mon · 12:00', {}, { timeout: 4000 })).toBeInTheDocument();
    expect(apis.invoiceApi.listByStudent).not.toHaveBeenCalled();
  });

  it('shows an admin the Facebook and Instagram contact with message links; a teacher does not see them', async () => {
    renderProfile({ student: { id: 's1', name: 'Mari Maas', teacher: 'Pavel Zakutailo', active: true, skillMap: {}, facebook: 'mari.maasikas', instagram: '@mari_m' } });
    expect(await screen.findByRole('link', { name: 'mari.maasikas' }, { timeout: 4000 })).toHaveAttribute('href', 'https://www.facebook.com/mari.maasikas');
    const write = screen.getAllByRole('link', { name: 'Kirjuta' });
    expect(write.map((link) => link.getAttribute('href'))).toEqual(['https://m.me/mari.maasikas', 'https://ig.me/m/mari_m']);
  });

  it('hides the social contacts from a teacher', async () => {
    renderProfile({ actor: { roles: ['teacher'], displayName: 'Pavel Zakutailo' }, student: { id: 's1', name: 'Mari Maas', teacher: 'Pavel Zakutailo', active: true, skillMap: {}, facebook: 'mari.maasikas' } });
    expect(await screen.findByRole('heading', { name: 'Põhiandmed' }, { timeout: 4000 })).toBeInTheDocument();
    expect(screen.queryByText('Facebook')).not.toBeInTheDocument();
  });

  it('lets an admin mark a held lesson checked, change and remove a mark; a teacher only sees the mark', async () => {
    const lesson = { id: 'l1', date: '2026-09-04', time: '14:00', status: 'Toimunud', subject: 'Eesti keel', studentName: 'Mari Maas' };
    const apis = renderProfile({ lessons: [lesson, { id: 'l2', date: '2026-09-02', status: 'Puudus_p' }] });
    apis.lessonApi.setVerified = vi.fn().mockImplementation(async (record, verified) => ({ ...record, verified, verifiedByName: 'Admin' }));
    apis.lessonApi.changeMark = vi.fn().mockImplementation(async (record, status) => ({ ...record, status, verified: false }));
    apis.lessonApi.removeMark = vi.fn().mockResolvedValue(undefined);
    fireEvent.click(await screen.findByRole('tab', { name: 'Tunnid' }, { timeout: 4000 }));

    const mark = await screen.findByRole('combobox', { name: 'Tunni 2026-09-04 staatus' });
    expect(mark).toHaveValue('Toimunud');
    fireEvent.change(mark, { target: { value: 'verified' } });
    expect(await screen.findByText(/Kontrollis Admin/)).toBeInTheDocument();
    expect(apis.lessonApi.setVerified).toHaveBeenCalledWith(expect.objectContaining({ id: 'l1' }), true, expect.anything());
    expect(screen.getByRole('combobox', { name: 'Tunni 2026-09-04 staatus' })).toHaveValue('verified');

    fireEvent.change(screen.getByRole('combobox', { name: 'Tunni 2026-09-04 staatus' }), { target: { value: 'Puudus_eta' } });
    expect(await screen.findByText(/Puudus \(ei teatanud\)\./)).toBeInTheDocument();
    expect(apis.lessonApi.changeMark).toHaveBeenCalledWith(expect.objectContaining({ id: 'l1' }), 'Puudus_eta', expect.anything(), { scheduleRecurring: true });

    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    fireEvent.change(screen.getByRole('combobox', { name: 'Tunni 2026-09-02 staatus' }), { target: { value: 'remove' } });
    expect(await screen.findByText(/Märge eemaldati/)).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Tunni 2026-09-02 staatus' })).not.toBeInTheDocument();
    confirm.mockRestore();
  });

  it('shows a teacher the marks without the status control', async () => {
    renderProfile({
      actor: { roles: ['teacher'], displayName: 'Pavel Zakutailo' },
      lessons: [{ id: 'l1', date: '2026-09-04', status: 'Toimunud', verified: true, verifiedByName: 'Admin' }],
    });
    fireEvent.click(await screen.findByRole('tab', { name: 'Tunnid' }, { timeout: 4000 }));
    expect(await screen.findByText('Toimunud ja kontrollitud')).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: /staatus/ })).not.toBeInTheDocument();
  });

  it('lists the student\'s works; checking one with skill grades updates the skill map in Areng', async () => {
    const work = { id: 'w1', submissionKind: 'worksheet', studentId: 's1', studentName: 'Mari Maas', title: 'Pere tööleht', completedAt: '2026-09-20T10:00:00.000Z', percentage: 80, score: { correct: 4, total: 5 }, answers: { a: 'ema' }, reviewStatus: 'pending', skillGrades: {}, source: {} };
    const homeworkApi = {
      listSubmissionsByStudentIds: vi.fn().mockResolvedValue([work]),
      saveSubmissionAnnotations: vi.fn(),
      reviewSubmission: vi.fn().mockImplementation(async ({ submission, skillGrades }) => ({ ...submission, reviewStatus: 'reviewed', skillGrades, skillMap: { Lugemine: 82, Grammatika: 80 } })),
    };
    render(
      <MemoryRouter initialEntries={['/students/s1']}>
        <Routes><Route path="/students/:studentId" element={<StudentProfilePage studentApi={{ getById: vi.fn().mockResolvedValue({ id: 's1', name: 'Mari Maas', teacher: 'Pavel', active: true, skillMap: { Lugemine: 82 } }) }} lessonApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} invoiceApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} scheduleApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} homeworkApi={homeworkApi} actor={{ uid: 'a', roles: ['admin'], displayName: 'Admin' }} />} /></Routes>
      </MemoryRouter>,
    );
    fireEvent.click(await screen.findByRole('tab', { name: 'Tööd' }, { timeout: 4000 }));
    fireEvent.click(await screen.findByRole('button', { name: /Pere tööleht/ }, { timeout: 8000 }));
    const dialog = await screen.findByRole('dialog', { name: 'Pere tööleht' });
    expect(within(dialog).getByText('Lugemine')).toBeInTheDocument();
    fireEvent.change(within(dialog).getByRole('combobox', { name: 'Oskus Grammatika' }), { target: { value: '4' } });
    fireEvent.click(within(dialog).getByRole('button', { name: /Saada tagasiside/ }));
    expect(await screen.findByText(/Oskuste hinnang on arengukaardil/)).toBeInTheDocument();
    expect(homeworkApi.reviewSubmission).toHaveBeenCalledWith(expect.objectContaining({ skillGrades: { Grammatika: 4 } }));

    fireEvent.click(screen.getByRole('tab', { name: 'Areng' }));
    expect(await screen.findByText('Grammatika')).toBeInTheDocument();
    expect(screen.getByText('80%')).toBeInTheDocument();
  });

  it('shows a worksheet that is given but not handed in, live with the answers as they are now', async () => {
    const doc = { schema: 'keelesepp.worksheet/1', meta: { title: 'Pere tööleht', level: 'A2', goals: {} }, blocks: [{ id: 'b1', type: 'gaps', data: { title: 'Täida', sentences: 'Minu [ema] nimi on Mari.' } }] };
    const assignment = { id: 'a1', studentId: 's1', title: 'Pere tööleht', status: 'new', assignedAt: '2026-10-01T10:00:00.000Z', dueDate: '2099-10-08', answers: { 'b1:0.0': 'ema' }, worksheetDoc: doc };
    const homeworkApi = {
      listSubmissionsByStudentIds: vi.fn().mockResolvedValue([]),
      listWorksheetAssignmentsByStudentIds: vi.fn().mockResolvedValue([assignment, { ...assignment, id: 'a2', title: 'Valmis', status: 'done' }]),
      subscribeWorksheetAssignment: vi.fn((id, onData) => { onData(assignment); return () => {}; }),
    };
    render(
      <MemoryRouter initialEntries={['/students/s1']}>
        <Routes><Route path="/students/:studentId" element={<StudentProfilePage studentApi={{ getById: vi.fn().mockResolvedValue({ id: 's1', name: 'Mari Maas', teacher: 'Pavel', active: true, skillMap: {} }) }} lessonApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} invoiceApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} scheduleApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} homeworkApi={homeworkApi} actor={{ uid: 'a', roles: ['admin'], displayName: 'Admin' }} />} /></Routes>
      </MemoryRouter>,
    );
    fireEvent.click(await screen.findByRole('tab', { name: 'Tööd' }, { timeout: 4000 }));
    const open = await screen.findByRole('region', { name: 'Määratud, veel esitamata' });
    expect(within(open).getByText('Pooleli · 1/1 vastust')).toBeInTheDocument();
    expect(within(open).queryByText('Valmis')).toBeNull();
    fireEvent.click(within(open).getByRole('button', { name: /Pere tööleht/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Pere tööleht · praegune seis' });
    expect(dialog).toHaveTextContent('ei ole tööd veel esitanud');
    expect(homeworkApi.subscribeWorksheetAssignment).toHaveBeenCalledWith('a1', expect.any(Function), expect.any(Function));
  });

  it('takes back a sheet given by mistake before it is handed in („Eemalda õpilaselt”)', async () => {
    const doc = { schema: 'keelesepp.worksheet/1', meta: { title: 'Vale leht', level: 'A2', goals: {} }, blocks: [{ id: 'b1', type: 'gaps', data: { title: 'Täida', sentences: 'Minu [ema] nimi on Mari.' } }] };
    const assignment = { id: 'a1', studentId: 's1', title: 'Vale leht', status: 'new', assignedAt: '2026-10-01T10:00:00.000Z', answers: {}, worksheetDoc: doc };
    let list = [assignment];
    const homeworkApi = {
      listSubmissionsByStudentIds: vi.fn().mockResolvedValue([]),
      listWorksheetAssignmentsByStudentIds: vi.fn(() => Promise.resolve(list)),
      subscribeWorksheetAssignment: vi.fn((id, onData) => { onData(assignment); return () => {}; }),
      removeWorksheetAssignment: vi.fn(async () => { list = []; }),
    };
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    render(
      <MemoryRouter initialEntries={['/students/s1']}>
        <Routes><Route path="/students/:studentId" element={<StudentProfilePage studentApi={{ getById: vi.fn().mockResolvedValue({ id: 's1', name: 'Mari Maas', teacher: 'Pavel', active: true, skillMap: {} }) }} lessonApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} invoiceApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} scheduleApi={{ listByStudent: vi.fn().mockResolvedValue([]) }} homeworkApi={homeworkApi} actor={{ uid: 'a', roles: ['admin'], displayName: 'Admin' }} />} /></Routes>
      </MemoryRouter>,
    );
    fireEvent.click(await screen.findByRole('tab', { name: 'Tööd' }, { timeout: 4000 }));
    const open = await screen.findByRole('region', { name: 'Määratud, veel esitamata' });
    fireEvent.click(within(open).getByRole('button', { name: /Vale leht/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Vale leht · praegune seis' });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Eemalda õpilaselt' }));
    expect(await screen.findByText('„Vale leht” eemaldati õpilaselt.')).toBeInTheDocument();
    expect(homeworkApi.removeWorksheetAssignment).toHaveBeenCalledWith('a1');
    expect(confirm).toHaveBeenCalled();
    await waitFor(() => expect(screen.queryByRole('region', { name: 'Määratud, veel esitamata' })).toBeNull());
    confirm.mockRestore();
  });

  it('the admin adds a second subject with its own teacher on the same card (Oleksiy 2026-10-24)', async () => {
    const apis = renderProfile({ student: { id: 's1', name: 'Marek', teacher: 'Pavel', subject: 'Eesti keel', active: true, skillMap: {}, enrollments: [{ id: 'et', subject: 'Eesti keel', teacher: 'Pavel', teacherUid: 'p1' }] } });
    const withEnglish = { id: 's1', name: 'Marek', teacher: 'Pavel', subject: 'Eesti keel', active: true, skillMap: {}, enrollments: [{ id: 'et', subject: 'Eesti keel', teacher: 'Pavel', teacherUid: 'p1' }, { id: 'en', subject: 'Inglise keel', teacher: 'Elena Zakutailo', teacherUid: 'j1', level: 'A2' }] };
    apis.studentApi.addEnrollment = vi.fn().mockResolvedValue(withEnglish);
    await screen.findByRole('heading', { name: 'Marek' }, { timeout: 4000 });
    fireEvent.click(screen.getByRole('button', { name: '+ Lisa aine teise õpetajaga' }));
    const dialog = screen.getByRole('dialog', { name: 'Õppesuunad: Marek' });
    const fresh = within(dialog).getByText('Lisa uus õppesuund').closest('section');
    fireEvent.change(within(fresh).getByLabelText('Õppeaine'), { target: { value: 'Inglise keel' } });
    fireEvent.change(within(fresh).getByLabelText('Õpetaja'), { target: { value: 'Elena Zakutailo' } });
    fireEvent.change(within(fresh).getByLabelText('Praegune tase'), { target: { value: 'A2' } });
    apis.studentApi.getById.mockResolvedValue(withEnglish);
    fireEvent.click(within(fresh).getByRole('button', { name: /Lisa õppesuund/ }));
    await waitFor(() => expect(apis.studentApi.addEnrollment).toHaveBeenCalledWith('s1', expect.objectContaining({ subject: 'Inglise keel', teacher: 'Elena Zakutailo', level: 'A2' })));
    expect(await screen.findByText(/Õppesuund lisatud: Inglise keel · Elena Zakutailo/)).toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: 'Õppesuunad: Marek' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Valmis' }));
    expect(await screen.findByText(/Inglise keel — Elena Zakutailo · A2/)).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: 'Õpilase õppeained' })).toBeInTheDocument();
  });

  it('the same subject with the same teacher is not added twice', async () => {
    const apis = renderProfile({ student: { id: 's1', name: 'Marek', teacher: 'Pavel', subject: 'Eesti keel', active: true, skillMap: {}, enrollments: [{ id: 'et', subject: 'Eesti keel', teacher: 'Pavel', teacherUid: 'p1' }] } });
    apis.studentApi.addEnrollment = vi.fn();
    await screen.findByRole('heading', { name: 'Marek' }, { timeout: 4000 });
    fireEvent.click(screen.getByRole('button', { name: /Õppesuunad/ }));
    const fresh = within(screen.getByRole('dialog')).getByText('Lisa uus õppesuund').closest('section');
    fireEvent.change(within(fresh).getByLabelText('Õppeaine'), { target: { value: 'Eesti keel' } });
    fireEvent.change(within(fresh).getByLabelText('Õpetaja'), { target: { value: 'Pavel Zakutailo' } });
    fireEvent.click(within(fresh).getByRole('button', { name: /Lisa õppesuund/ }));
    expect(await screen.findByText(/on sellel kaardil juba olemas/)).toBeInTheDocument();
    expect(apis.studentApi.addEnrollment).not.toHaveBeenCalled();
  });

  it('a teacher does not get the study-track editor', async () => {
    renderProfile({ actor: { uid: 'p1', roles: ['teacher'], displayName: 'Pavel' } });
    await screen.findByRole('heading', { name: 'Mari Maas' }, { timeout: 4000 });
    expect(screen.queryByRole('button', { name: /Õppesuunad/ })).toBeNull();
    expect(screen.queryByRole('button', { name: '+ Lisa aine teise õpetajaga' })).toBeNull();
  });

  it('a card linked to its parent only by e-mail still has „Ava lapsevanema kaart”', async () => {
    renderProfile({ student: { id: 's1', name: 'Karl', teacher: 'Pavel', active: true, skillMap: {}, parentName: 'Teine Vanem', parentEmail: 'teine@example.com' } });
    const link = await screen.findByRole('link', { name: 'Ava lapsevanema kaart' }, { timeout: 4000 });
    expect(link).toHaveAttribute('href', '/parents?student=s1');
  });
});
