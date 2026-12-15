import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import CashPage from './CashPage.jsx';
import { entryDate, entryLine, euro, invoiceChoices, isOffBooksCash, monthInside, monthLabel, openReceipts, payoutLine, payoutMonthChoices, payoutTile } from './cashModel.js';
import { myCashTotals } from './myCashModel.js';

const people = [{ uid: 'admin-1', name: 'Pavel' }, { uid: 'teacher-1', name: 'Oleksiy' }];
const receipt = { id: 'r1', type: 'receipt', status: 'open', holderUid: 'teacher-1', holderName: 'Oleksiy', amountCents: 6000, receivedAt: '2026-10-15', studentId: 's1', studentName: 'Mia', payerName: 'Kati', createdAt: '2026-10-15T10:00:00Z' };

function renderPage(user, props) {
  render(<MemoryRouter initialEntries={['/kassa?student=s1']}><AuthContext.Provider value={{ user }}><CashPage {...props} /></AuthContext.Provider></MemoryRouter>);
}

describe('CashPage', () => {
  it('the accountant (finance role) only reads Kassa (owner 2026-11-11)', async () => {
    const api = { cashSummary: vi.fn().mockResolvedValue({ isAdmin: false, entries: [receipt], balances: [{ uid: 'teacher-1', name: 'Oleksiy', cents: 6000 }], people }) };
    const studentApi = { list: vi.fn() };
    renderPage({ uid: 'fin-1', displayName: 'Raamatupidaja', roles: ['finance'] }, { api, studentApi });
    expect(await screen.findByText('60,00 €', { selector: 'strong' })).toBeInTheDocument();
    expect(studentApi.list).not.toHaveBeenCalled();
    expect(screen.queryByRole('button', { name: /Märgi saaduks|Märgi üleantuks|Seo arvega|Sain kätte/ })).toBeNull();
    expect(screen.queryByRole('button', { name: 'Tühista kirje' })).toBeNull();
  });

  it('the admin records cash and a hand-over', async () => {
    const api = {
      cashSummary: vi.fn().mockResolvedValue({ isAdmin: true, entries: [receipt], balances: [{ uid: 'teacher-1', name: 'Oleksiy', cents: 6000 }], people }),
      recordCashReceipt: vi.fn().mockResolvedValue({}),
      recordCashHandover: vi.fn().mockResolvedValue({}),
    };
    const studentApi = { list: vi.fn().mockResolvedValue({ items: [{ id: 's1', name: 'Mia', parentName: 'Kati', payerMethod: 'cash' }] }) };
    renderPage({ uid: 'admin-1', displayName: 'Pavel', roles: ['admin'] }, { api, studentApi });
    expect(await screen.findAllByText('60,00 €', { selector: 'strong' })).not.toHaveLength(0);

    fireEvent.change(screen.getAllByLabelText('Summa (€)')[0], { target: { value: '45' } });
    fireEvent.click(screen.getByRole('button', { name: /Märgi saaduks/ }));
    await waitFor(() => expect(api.recordCashReceipt).toHaveBeenCalledWith(expect.objectContaining({ studentId: 's1', amount: '45', holderUid: undefined })));

    fireEvent.change(await screen.findByLabelText('Kellele'), { target: { value: 'teacher-1' } });
    fireEvent.change(screen.getAllByLabelText('Summa (€)')[1], { target: { value: '60' } });
    fireEvent.click(screen.getByRole('button', { name: /Märgi üleantuks/ }));
    await waitFor(() => expect(api.recordCashHandover).toHaveBeenCalledWith(expect.objectContaining({ toUid: 'teacher-1', amount: '60' })));
  });

  it('an administrator links an open receipt to the payer invoice', async () => {
    const api = {
      cashSummary: vi.fn().mockResolvedValue({ isAdmin: true, entries: [receipt], balances: [{ uid: 'teacher-1', name: 'Oleksiy', cents: 6000 }], people }),
      allocateCashReceipt: vi.fn().mockResolvedValue({}),
    };
    const studentApi = { list: vi.fn().mockResolvedValue({ items: [] }) };
    const invoiceApi = { listByStudent: vi.fn().mockResolvedValue([{ id: 'inv-1', num: 'KS-1', date: '2026-10-01', status: 'Ootel', balanceDueCents: 6000 }, { id: 'inv-0', num: 'KS-0', status: 'Makstud', balanceDueCents: 0 }]) };
    renderPage({ uid: 'admin-1', displayName: 'Pavel', roles: ['admin'] }, { api, studentApi, invoiceApi });
    fireEvent.click(await screen.findByRole('button', { name: /Seo arvega/ }));
    fireEvent.click(await screen.findByRole('radio'));
    expect(screen.queryByText('KS-0')).toBeNull();
    fireEvent.click(screen.getAllByRole('button', { name: /Seo arvega/ }).at(-1));
    await waitFor(() => expect(api.allocateCashReceipt).toHaveBeenCalledWith('r1', 'inv-1'));
  });

  it('„Õpetajate käes sularaha”: lesson cash is not linked to an invoice; „Sain kätte” takes a teacher’s cash (owner 2026-11-10)', async () => {
    const lessonReceipt = { ...receipt, id: 'lessoncash_1', source: 'lesson', offBooks: true, occurrenceDate: '2026-11-09', lessonTime: '16:00', subject: 'Eesti keel', amountCents: 2500 };
    const api = {
      cashSummary: vi.fn().mockResolvedValue({ isAdmin: true, entries: [lessonReceipt], balances: [{ uid: 'teacher-1', name: 'Oleksiy', cents: 2500 }, { uid: 'admin-1', name: 'Pavel', cents: 1000 }], people }),
      recordCashHandover: vi.fn().mockResolvedValue({}),
      allocateCashReceipt: vi.fn(),
    };
    const studentApi = { list: vi.fn().mockResolvedValue({ items: [] }) };
    const confirm = vi.spyOn(globalThis, 'confirm').mockReturnValue(true);
    renderPage({ uid: 'admin-1', displayName: 'Pavel', roles: ['admin'] }, { api, studentApi });
    const held = await screen.findByRole('region', { name: 'Õpetajate käes sularaha' });
    expect(held).toHaveTextContent('Oleksiy');
    expect(held).not.toHaveTextContent('Pavel');
    expect(screen.getByText(/tund 9\.11 kell 16:00 · Eesti keel/)).toBeInTheDocument();
    expect(screen.getByText('Kuuarvelt maha')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Seo arvega/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /Sain kätte/ }));
    await waitFor(() => expect(api.recordCashHandover).toHaveBeenCalledWith(expect.objectContaining({ fromUid: 'teacher-1', toUid: 'admin-1', amount: '25.00' })));
    confirm.mockRestore();
  });

  it('cash marked after that month’s invoice was made: the invoice is not edited, the admin sees the flag', async () => {
    const late = { ...receipt, id: 'lessoncash_2', source: 'lesson', offBooks: true, occurrenceDate: '2026-11-03', amountCents: 2500, invoicedBefore: [{ id: 'monthly_2026-11_s1', num: 'KS-2026-120' }] };
    const api = { cashSummary: vi.fn().mockResolvedValue({ isAdmin: true, entries: [late], balances: [], people }) };
    renderPage({ uid: 'admin-1', displayName: 'Pavel', roles: ['admin'] }, { api, studentApi: { list: vi.fn().mockResolvedValue({ items: [] }) } });
    expect(await screen.findByText('Makstud sularahas pärast arvet KS-2026-120')).toBeInTheDocument();
    expect(screen.queryByText('Kuuarvelt maha')).toBeNull();
  });

  it('the admin corrects a lesson’s cash amount (owner 2026-11-11)', async () => {
    const lessonReceipt = { ...receipt, id: 'lessoncash_3', source: 'lesson', offBooks: true, occurrenceDate: '2026-11-09', amountCents: 2500 };
    const api = { cashSummary: vi.fn().mockResolvedValue({ isAdmin: true, entries: [lessonReceipt], balances: [], people }), correctLessonCashAmount: vi.fn().mockResolvedValue({}) };
    const prompt = vi.spyOn(globalThis, 'prompt').mockReturnValue('20');
    renderPage({ uid: 'admin-1', displayName: 'Pavel', roles: ['admin'] }, { api, studentApi: { list: vi.fn().mockResolvedValue({ items: [] }) } });
    fireEvent.click(await screen.findByRole('button', { name: 'Paranda summa' }));
    await waitFor(() => expect(api.correctLessonCashAmount).toHaveBeenCalledWith('lessoncash_3', '20.00', expect.any(String)));
    prompt.mockRestore();
  });
});

describe('„Sain sularaha” in Kassa (owner 2026-11-26)', () => {
  const teacherCash = { ...receipt, id: 'cash_teacher-1', source: 'teacher', offBooks: true, studentName: 'Mari Tamm', payerName: 'Kati Tamm', studentId: 's1', purpose: 'lessons', lessons: 4, amountCents: 10000, receivedAt: '2026-11-26', holderName: 'Anna' };

  it('shows the badge „õpetaja märkis”, never „Seo arvega”, not an invoice to-do; the admin can correct it', async () => {
    const api = { cashSummary: vi.fn().mockResolvedValue({ isAdmin: true, entries: [teacherCash], balances: [], people }), editTeacherCash: vi.fn().mockResolvedValue({}) };
    renderPage({ uid: 'admin-1', displayName: 'Pavel', roles: ['admin'] }, { api, studentApi: { list: vi.fn().mockResolvedValue({ items: [{ id: 's1', name: 'Mari Tamm', active: true }] }) } });
    expect(await screen.findByText('õpetaja märkis')).toBeInTheDocument();
    expect(screen.getByText('Raamatupidamisest väljas')).toBeInTheDocument();
    expect(screen.getByText(/4 tundi · käes: Anna/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Seo arvega/ })).toBeNull();
    expect(screen.queryByText('Arvega sidumata')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Paranda kirjet' }));
    const dialog = screen.getByRole('dialog', { name: 'Paranda sularaha kirjet' });
    fireEvent.change(within(dialog).getByLabelText('Summa €'), { target: { value: '120' } });
    fireEvent.click(within(dialog).getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(api.editTeacherCash).toHaveBeenCalledWith('cash_teacher-1', expect.objectContaining({ studentId: 's1', amount: '120.00', lessons: 4 })));
  });

  it('off-books is the server’s flag: a receipt without it stays an invoice to-do', () => {
    expect(isOffBooksCash(teacherCash)).toBe(true);
    expect(isOffBooksCash({ ...teacherCash, offBooks: false })).toBe(false);
    expect(openReceipts([teacherCash, receipt]).map((entry) => entry.id)).toEqual(['r1']);
  });
});

describe('cash model', () => {
  it('offers the invoices still due, the same sum first', () => {
    const choices = invoiceChoices([
      { id: 'a', date: '2026-09-01', status: 'Ootel', balanceDueCents: 3000 },
      { id: 'b', date: '2026-10-01', status: 'Osaliselt makstud', balanceDue: 60 },
      { id: 'c', status: 'Tühistatud', balanceDueCents: 6000 },
    ], { amountCents: 6000 });
    expect(choices.map((invoice) => invoice.id)).toEqual(['b', 'a']);
    expect(openReceipts([receipt, { ...receipt, id: 'x', status: 'allocated' }]).map((entry) => entry.id)).toEqual(['r1']);
  });
});

describe('„Maksin välja” in Kassa (owner 2026-12-14)', () => {
  const month = new Date().toISOString().slice(0, 7);
  const payout = { id: 'p1', type: 'payout', status: 'active', offBooks: true, fromUid: 'admin-1', fromName: 'Jaan Kask', toUid: 'teacher-1', toName: 'Mari Tamm', category: 'palk', forMonth: '2026-11', amountCents: 42000, paidAt: '2026-12-14', note: '44 tundi × 10 €', createdAt: '2026-12-14T10:00:00Z' };
  const box = { onHandCents: 10400, availableCents: 10400, pendingOutCents: 0, gotCents: 52400, paidOutCents: 42000, ever: true, items: [], incoming: [], receivers: [{ uid: 'teacher-1', name: 'Mari Tamm' }] };
  const summary = { isAdmin: true, entries: [payout, receipt], balances: [{ uid: 'admin-1', name: 'Jaan Kask', cents: 10400 }], people: [{ uid: 'admin-1', name: 'Jaan Kask' }, { uid: 'teacher-1', name: 'Mari Tamm' }], payoutMonths: { [month]: { totalCents: 42000, palkCents: 42000, ostCents: 0, uurCents: 0, muuCents: 0, count: 1 } } };
  const adminUser = { uid: 'admin-1', displayName: 'Jaan Kask', roles: ['admin'] };

  it('shows how „Minu käes” is counted, the month tile and the payout row in red with a minus', async () => {
    const api = { cashSummary: vi.fn().mockResolvedValue(summary), cashMine: vi.fn().mockResolvedValue(box) };
    renderPage(adminUser, { api, studentApi: { list: vi.fn().mockResolvedValue({ items: [] }) } });
    const mine = await screen.findByRole('region', { name: 'Minu käes olev sularaha' });
    expect(mine).toHaveTextContent('104,00 €');
    expect(mine).toHaveTextContent('sain 524,00 € − välja makstud 420,00 € = 104,00 €');
    expect(screen.getByText(`${monthInside(month)} välja makstud`).closest('.cash-balance')).toHaveTextContent('420,00 €palgad 420,00 € · ostud 0,00 €');
    const row = screen.getByText('Jaan Kask → Mari Tamm').closest('[role="row"]');
    expect(row).toHaveTextContent('välja makstud');
    expect(row).toHaveTextContent('palk · november 2026 · 44 tundi × 10 €');
    expect(within(row).getByText('−420,00 €')).toHaveClass('is-out');
    expect(within(row).getByText('Raamatupidamisest väljas')).toBeInTheDocument();
    expect(within(row).queryByRole('button', { name: /Seo arvega/ })).toBeNull();
    expect(screen.queryByRole('region', { name: 'Maksin välja' })).toBeNull();
  });

  it('the admin opens the form, records a salary and can void a payout', async () => {
    const api = { cashSummary: vi.fn().mockResolvedValue(summary), cashMine: vi.fn().mockResolvedValue(box), recordCashPayout: vi.fn().mockResolvedValue({}), voidCashEntry: vi.fn().mockResolvedValue({}) };
    renderPage(adminUser, { api, studentApi: { list: vi.fn().mockResolvedValue({ items: [] }) } });
    fireEvent.click(await screen.findByRole('button', { name: /Maksin välja/ }));
    const form = screen.getByRole('region', { name: 'Maksin välja' });
    expect(within(form).getByRole('radio', { name: 'Palk' })).toBeChecked();
    expect(within(form).getByRole('button', { name: 'Märgi väljamakstuks' })).toBeDisabled();
    fireEvent.change(within(form).getByLabelText('Kellele'), { target: { value: 'teacher-1' } });
    fireEvent.change(within(form).getByLabelText('Mis kuu eest (palk)'), { target: { value: payoutMonthChoices()[0].value } });
    fireEvent.change(within(form).getByLabelText('Summa (€)'), { target: { value: '420,00' } });
    fireEvent.change(within(form).getByLabelText('Märkus (valikuline)'), { target: { value: '44 tundi × 10 €' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Märgi väljamakstuks' }));
    await waitFor(() => expect(api.recordCashPayout).toHaveBeenCalledWith(expect.objectContaining({ category: 'palk', toUid: 'teacher-1', forMonth: payoutMonthChoices()[0].value, amount: '420,00', note: '44 tundi × 10 €', requestId: expect.stringMatching(/^cash_payout/) })));
    expect(api.recordCashPayout.mock.calls[0][0]).not.toHaveProperty('toName');
    expect(await screen.findByText('Väljamakse on kirjas: 420,00 € · Mari Tamm.')).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Maksin välja' })).toBeNull();

    const prompt = vi.spyOn(globalThis, 'prompt').mockReturnValue('vale summa');
    fireEvent.click(within(screen.getByText('Jaan Kask → Mari Tamm').closest('[role="row"]')).getByRole('button', { name: 'Tühista kirje' }));
    await waitFor(() => expect(api.voidCashEntry).toHaveBeenCalledWith('p1', 'vale summa'));
    prompt.mockRestore();
  });

  it('a purchase: no salary month, a typed payee; the server error stays on the form', async () => {
    const api = { cashSummary: vi.fn().mockResolvedValue(summary), cashMine: vi.fn().mockResolvedValue(box), recordCashPayout: vi.fn().mockRejectedValue(new Error('Jaan Kask on kassas ainult 104.00 €. Märgi enne saadud sularaha.')) };
    renderPage(adminUser, { api, studentApi: { list: vi.fn().mockResolvedValue({ items: [] }) } });
    fireEvent.click(await screen.findByRole('button', { name: /Maksin välja/ }));
    const form = screen.getByRole('region', { name: 'Maksin välja' });
    fireEvent.click(within(form).getByRole('radio', { name: 'Ost' }));
    expect(within(form).queryByLabelText('Mis kuu eest (palk)')).toBeNull();
    fireEvent.change(within(form).getByLabelText('Kellele'), { target: { value: '__other' } });
    fireEvent.change(within(form).getByLabelText('Saaja nimi'), { target: { value: 'Kontoritarbed OÜ' } });
    fireEvent.change(within(form).getByLabelText('Summa (€)'), { target: { value: '500' } });
    fireEvent.click(within(form).getByRole('button', { name: 'Märgi väljamakstuks' }));
    await waitFor(() => expect(api.recordCashPayout).toHaveBeenCalledWith(expect.objectContaining({ category: 'ost', toName: 'Kontoritarbed OÜ', amount: '500' })));
    expect(api.recordCashPayout.mock.calls[0][0]).not.toHaveProperty('forMonth');
    expect(api.recordCashPayout.mock.calls[0][0]).not.toHaveProperty('toUid');
    expect(await within(form).findByRole('alert')).toHaveTextContent('on kassas ainult 104.00 €');
  });

  it('the accountant sees payouts and the tile but no button; a voided payout is marked', async () => {
    const api = { cashSummary: vi.fn().mockResolvedValue({ ...summary, isAdmin: false, entries: [{ ...payout, status: 'void' }] }), cashMine: vi.fn() };
    renderPage({ uid: 'fin-1', displayName: 'Raamatupidaja', roles: ['finance'] }, { api, studentApi: { list: vi.fn() } });
    const row = (await screen.findByText('Jaan Kask → Mari Tamm')).closest('[role="row"]');
    expect(row).toHaveClass('is-void');
    expect(within(row).getByText('Tühistatud')).toBeInTheDocument();
    expect(within(row).queryByText('Raamatupidamisest väljas')).toBeNull();
    expect(screen.getByText(`${monthInside(month)} välja makstud`)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Maksin välja|Tühista kirje/ })).toBeNull();
    expect(api.cashMine).not.toHaveBeenCalled();
  });

  it('model: names, months, the tile and the menu totals', () => {
    expect(entryDate(payout)).toBe('2026-12-14');
    expect(entryLine(payout)).toBe('Jaan Kask → Mari Tamm');
    expect(entryLine({ ...payout, toName: '', category: 'uur' })).toBe('Jaan Kask → Üür / kommunaal');
    expect(payoutLine({ ...payout, category: 'ost', forMonth: null, note: '' })).toBe('ost');
    expect(monthLabel('2026-11')).toBe('november 2026');
    expect(monthLabel('x')).toBe('');
    expect(['2026-01', '2026-05', '2026-09', '2026-12'].map(monthInside)).toEqual(['Jaanuaris', 'Mais', 'Septembris', 'Detsembris']);
    expect(payoutMonthChoices('2026-12-14', 4).map((item) => item.value)).toEqual(['2026-11', '2026-12', '2026-10', '2026-09']);
    expect(payoutMonthChoices('2027-01-02', 3).map((item) => item.label)).toEqual(['detsember 2026', 'jaanuar 2027', 'november 2026']);
    expect(payoutTile({ '2026-12': { totalCents: 51300, palkCents: 42000, ostCents: 300, uurCents: 9000, muuCents: 0 } }, '2026-12'))
      .toEqual({ title: 'Detsembris välja makstud', totalCents: 51300, parts: `palgad ${euro(42000)} · ostud ${euro(300)} · üür ${euro(9000)}` });
    expect(payoutTile(undefined, '2026-12').totalCents).toBe(0);
    // the menu / dashboard line: the payer's cash goes down, a void gives it back, the payee gets no cash box
    const own = [{ ...receipt, holderUid: 'admin-1', amountCents: 52400 }, payout];
    expect(myCashTotals(own, 'admin-1')).toMatchObject({ onHandCents: 10400, availableCents: 10400, ever: true });
    expect(myCashTotals([own[0], { ...payout, status: 'void' }], 'admin-1').onHandCents).toBe(52400);
    expect(myCashTotals([payout], 'teacher-1')).toMatchObject({ onHandCents: 0, pendingIn: 0, ever: false });
  });
});
