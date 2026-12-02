import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { vi } from 'vitest';
import MonthlyInvoicePanel from './MonthlyInvoicePanel.jsx';

vi.mock('./monthlyBilling.js', async (importOriginal) => ({ ...(await importOriginal()), defaultBillingMonth: () => '2031-10' }));

const props = () => ({
  students: [{ id: 's1', name: 'Mari', active: true, parentEmail: 'mari@example.com' }, { id: 's2', name: 'Jaan', active: true }],
  plans: [{ studentId: 's1', lessonPriceCents: 2500, lessonMinutes: 60, billingMode: 'current' }],
  lessons: [{ id: 'l3', studentId: 's1', date: '2031-09-17', status: 'Puudus_eta', duration: 60 }],
  invoices: [{ studentId: 's1', planMonth: '2031-09', plannedUnits: 1, status: 'Ootel' }],
  scheduleRepository: { list: vi.fn().mockResolvedValue([{ id: 'e1', studentId: 's1', recurring: true, day: 'Wed', startDate: '2031-10-01', duration: 60 }, { id: 'e2', studentId: 's2', recurring: true, day: 'Wed', startDate: '2031-10-01', duration: 60 }]) },
  groupRepository: { list: vi.fn().mockResolvedValue([]) },
  invoiceApi: { createMonthly: vi.fn().mockResolvedValue({ invoice: { id: 'inv1' } }) },
  deliveryApi: { send: vi.fn().mockResolvedValue({}) },
  lessonRepository: { setBillingWaived: vi.fn().mockResolvedValue({}) },
  onChanged: vi.fn(),
  user: { displayName: 'Admin' },
});

describe('MonthlyInvoicePanel', () => {
  it('creates and e-mails the selected monthly invoices', async () => {
    const p = props();
    render(<MonthlyInvoicePanel {...p} />);
    const table = await screen.findByRole('table', { name: 'Kuuarved 2031-10' });
    expect(within(table).getByText('Hind puudub')).toBeInTheDocument();
    expect(screen.getByTestId('due-day-note')).toHaveTextContent('Maksetähtaeg: 5. kuupäev (alates jaanuarist 2027; varem 10.)');
    expect(await screen.findByText(/Valitud 1 \/ 1 rida/)).toBeInTheDocument();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Koosta ja saada/ })); });
    expect(p.invoiceApi.createMonthly).toHaveBeenCalledWith({ studentId: 's1', month: '2031-10', due: '2031-10-05', plannedUnits: 5, correctionUnits: 0, correctionNote: '' });
    expect(p.deliveryApi.send).toHaveBeenCalledWith('inv1');
    expect(screen.getByRole('status')).toHaveTextContent('Valmis: 1 arvet, e-postiga saadetud 1');
    expect(p.onChanged).toHaveBeenCalled();
  });

  it('billing per subject (owner 2026-11-06): a package subject has no line; actual next to advance is not offered', async () => {
    const p = props();
    const enrollments = [{ subject: 'Eesti keel', teacherUid: 'p1' }, { subject: 'Inglise keel', teacherUid: 'a1' }];
    p.students = [
      { id: 'k1', name: 'Kristjan', subject: 'Eesti keel', enrollments, active: true, parentEmail: 'k1@example.com' },
      { id: 'k2', name: 'Liisa', subject: 'Eesti keel', enrollments, active: true, parentEmail: 'k2@example.com' },
    ];
    p.plans = [
      { studentId: 'k1', lessonPriceCents: 2000, lessonMinutes: 60, billingMode: 'advance', subjectBilling: { 'Inglise keel': { billingMode: 'package' } } },
      { studentId: 'k2', lessonPriceCents: 2000, lessonMinutes: 60, billingMode: 'advance', subjectBilling: { 'Inglise keel': { billingMode: 'actual' } } },
    ];
    p.lessons = [];
    p.invoices = [];
    p.scheduleRepository = { list: vi.fn().mockResolvedValue(['k1', 'k2'].flatMap((id) => [
      { id: `${id}-est`, studentId: id, subject: 'Eesti keel', recurring: true, day: 'Wed', startDate: '2031-10-01', duration: 60 },
      { id: `${id}-eng`, studentId: id, subject: 'Inglise keel', recurring: true, day: 'Mon', startDate: '2031-10-01', duration: 60 },
    ])) };
    render(<MonthlyInvoicePanel {...p} />);
    const table = await screen.findByRole('table', { name: 'Kuuarved 2031-10' });
    expect(within(table).getByText(/tunnipaketiga: Inglise keel/)).toBeInTheDocument();
    expect(within(table).getByText('Arveldusviisid ei sobi')).toBeInTheDocument();
    expect(await screen.findByText(/Valitud 1 \/ 1 rida/)).toBeInTheDocument();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Koosta kõik/ })); });
    expect(p.invoiceApi.createMonthly).toHaveBeenCalledWith(expect.objectContaining({ studentId: 'k1', subject: 'Eesti keel', plannedUnits: 5 }));
    expect(p.invoiceApi.createMonthly).toHaveBeenCalledTimes(1);
  });

  it('two subjects of one student (two cards, one payer) go on one invoice', async () => {
    const p = props();
    p.students = [
      { id: 'en', name: 'Aleksandr', subject: 'Inglise keel', active: true, parentEmail: 'ema@example.com' },
      { id: 'et', name: 'Aleksandr', subject: 'Eesti keel', active: true, parentEmail: 'ema@example.com' },
    ];
    p.plans = [{ studentId: 'en', lessonPriceCents: 2500, lessonMinutes: 60, billingMode: 'current' }, { studentId: 'et', lessonPriceCents: 2000, lessonMinutes: 60, billingMode: 'current' }];
    p.lessons = [];
    p.invoices = [];
    p.scheduleRepository = { list: vi.fn().mockResolvedValue([{ id: 'e1', studentId: 'en', recurring: true, day: 'Wed', startDate: '2031-09-03', duration: 60 }, { id: 'e2', studentId: 'et', recurring: true, day: 'Fri', startDate: '2031-09-03', duration: 60 }]) };
    p.invoiceApi = { createMonthly: vi.fn(), createMonthlyCombined: vi.fn().mockResolvedValue({ invoice: { id: 'combined1' } }) };
    render(<MonthlyInvoicePanel {...p} />);
    expect(await screen.findByText(/Valitud 2 \/ 2 rida → 1 arvet/)).toBeInTheDocument();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Koosta ja saada/ })); });
    expect(p.invoiceApi.createMonthlyCombined).toHaveBeenCalledWith(expect.objectContaining({ month: '2031-10', items: [expect.objectContaining({ studentId: 'en', plannedUnits: 5 }), expect.objectContaining({ studentId: 'et', plannedUnits: 5 })] }));
    expect(p.invoiceApi.createMonthly).not.toHaveBeenCalled();
    expect(p.deliveryApi.send).toHaveBeenCalledWith('combined1');
    expect(p.deliveryApi.send).toHaveBeenCalledTimes(1);
  });

  it('a card already on a combined invoice shows its own part and is not billed again', async () => {
    const p = props();
    p.students = [{ id: 'en', name: 'Aleksandr', subject: 'Inglise keel', active: true, parentEmail: 'ema@example.com' }];
    p.plans = [{ studentId: 'en', lessonPriceCents: 2500, lessonMinutes: 60, billingMode: 'current' }];
    p.lessons = [];
    p.invoices = [{ id: 'c', num: 'KS-2031-010', combined: true, studentId: 'et', studentIds: ['et', 'en'], planMonth: '2031-10', status: 'Ootel', amountCents: 22500, cardParts: [{ studentId: 'et', plannedUnits: 5, amountCents: 10000 }, { studentId: 'en', plannedUnits: 5, amountCents: 12500 }] }];
    render(<MonthlyInvoicePanel {...p} />);
    const table = await screen.findByRole('table', { name: 'Kuuarved 2031-10' });
    expect(within(table).getByText(/KS-2031-010 \(ühisarve\)/)).toBeInTheDocument();
    expect(within(table).getByText(/125,00/)).toBeInTheDocument();
  });

  it('lets the admin waive last month no-show and the correction follows', async () => {
    const p = props();
    render(<MonthlyInvoicePanel {...p} />);
    await screen.findByRole('table', { name: 'Kuuarved 2031-10' });
    fireEvent.click(screen.getByRole('button', { name: '0' }));
    await act(async () => { fireEvent.click(screen.getByLabelText(/erand, ära arvesta/)); });
    expect(p.lessonRepository.setBillingWaived).toHaveBeenCalledWith('l3', true, p.user);
    await waitFor(() => expect(screen.getByRole('button', { name: '-1' })).toBeInTheDocument());
  });

  it('the admin enters a missing price and payer e-mail in the row and it becomes ready at once', async () => {
    const p = props();
    p.user = { uid: 'a', displayName: 'Admin', roles: ['admin'] };
    p.parentRepository = { list: vi.fn().mockResolvedValue([]) };
    p.planRepository = { save: vi.fn().mockImplementation(async (student, values) => ({ studentId: student.id, lessonPriceCents: 2000, lessonMinutes: Number(values.lessonMinutes), billingMode: 'current', weeklyLessons: values.weeklyLessons })) };
    p.studentRepository = { update: vi.fn().mockResolvedValue({}) };
    render(<MonthlyInvoicePanel {...p} />);
    const priceForm = await screen.findByRole('form', { name: 'Tunni hind: Jaan' });
    fireEvent.change(within(priceForm).getByLabelText('Tunni hind (€)'), { target: { value: '20' } });
    await act(async () => { fireEvent.click(within(priceForm).getByRole('button', { name: 'Salvesta hind' })); });
    expect(p.planRepository.save).toHaveBeenCalledWith(expect.objectContaining({ id: 's2' }), expect.objectContaining({ lessonPrice: '20', lessonMinutes: '60', weeklyLessons: 1 }), p.user, null);
    const emailForm = screen.getByRole('form', { name: 'Maksja e-post: Jaan' });
    fireEvent.change(within(emailForm).getByLabelText('Maksja e-post'), { target: { value: 'jaan.isa@example.com' } });
    await act(async () => { fireEvent.click(within(emailForm).getByRole('button', { name: 'Salvesta e-post' })); });
    expect(p.studentRepository.update).toHaveBeenCalledWith('s2', { parentEmail: 'jaan.isa@example.com' });
    await waitFor(() => expect(screen.queryByRole('form', { name: /Jaan/ })).not.toBeInTheDocument());
    expect(screen.getByText(/Valitud 2 \/ 2 rida/)).toBeInTheDocument();
  });

  it('keeps completed invoices and shows progress when a batch stops on an error', async () => {
    const p = props();
    p.plans.push({ studentId: 's2', lessonPriceCents: 2000, lessonMinutes: 60, billingMode: 'current' });
    p.students[1].parentEmail = 'jaan@example.com';
    p.invoiceApi.createMonthly
      .mockResolvedValueOnce({ invoice: { id: 'inv1' } })
      .mockRejectedValueOnce(new Error('Teine arve ebaõnnestus'));
    render(<MonthlyInvoicePanel {...p} />);
    await screen.findByRole('table', { name: 'Kuuarved 2031-10' });
    await screen.findByText(/Valitud 2 \/ 2 rida/);
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Koosta kõik/ })); });
    expect(p.invoiceApi.createMonthly).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('alert')).toHaveTextContent('Juba loodud arved (1) jäid alles');
  });

  it('searches the invoice preparation list and batches only visible students', async () => {
    const p = props();
    p.plans.push({ studentId: 's2', lessonPriceCents: 2000, lessonMinutes: 60, billingMode: 'current' });
    p.students[1].parentEmail = 'jaan@example.com';
    render(<MonthlyInvoicePanel {...p} />);
    await screen.findByText(/Valitud 2 \/ 2 rida/);
    fireEvent.change(screen.getByLabelText('Otsi õpilast või maksjat'), { target: { value: 'JAAN@EXAMPLE.COM' } });
    const table = screen.getByRole('table', { name: 'Kuuarved 2031-10' });
    expect(within(table).getByText('Jaan')).toBeInTheDocument();
    expect(within(table).queryByText('Mari')).not.toBeInTheDocument();
    expect(screen.getByText(/Valitud 1 \/ 1 rida/)).toBeInTheDocument();
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Koosta kõik/ })); });
    expect(p.invoiceApi.createMonthly).toHaveBeenCalledTimes(1);
    expect(p.invoiceApi.createMonthly).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's2' }));
  });
});
