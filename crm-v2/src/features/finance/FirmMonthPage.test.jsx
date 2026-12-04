import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import FirmMonthPage from './FirmMonthPage.jsx';

// owner 2026-12-04: „эта вкладка только для меня и никого больше”
beforeEach(() => vi.stubEnv('VITE_SUPER_ADMIN_EMAILS', 'owner@example.com'));
afterEach(() => vi.unstubAllEnvs());

const repository = {
  invoices: async () => [{ id: 'i1', studentId: 's', planMonth: '2026-12', amountCents: 10000, paidAmountCents: 10000, balanceDueCents: 0, status: 'Makstud' }],
  plans: async () => [{ studentId: 's', lessonPriceCents: 2500, lessonMinutes: 60 }],
  students: async () => [{ id: 's', name: 'Mari' }],
  lessons: async () => [],
  schedule: async () => [], groups: async () => [], teachers: async () => [],
  businessSettings: async () => ({ fixedCosts: [{ label: 'Kooli ülalpidamine', cents: 40000 }] }),
  cash: async () => [],
  ownerSettings: async () => ({ extraCosts: [{ label: 'Palgamaksud', cents: 30000 }], cashTeachers: [], bankBalanceCents: null, bankBalanceDate: '', personalCosts: [{ label: 'Kodu', cents: 100000, day: 1 }], personalBalanceCents: 50000, personalBalanceDate: '2026-12-04' }),
  saveOwnerSettings: vi.fn(async (values) => values),
  fiePayments: async () => [],
  payments: async () => [{ id: 'p', invoiceNum: 'KS-9', amountCents: 4000, paidAt: '2026-12-02', method: 'bank', status: 'active' }],
  entries: async () => [],
  addEntry: vi.fn(async () => ({})),
  removeEntry: vi.fn(),
};
const as = (email) => render(<AuthContext.Provider value={{ user: { uid: 'u', email, roles: ['admin'] } }}><MemoryRouter><FirmMonthPage repository={repository} today="2026-12-04" /></MemoryRouter></AuthContext.Provider>);

it('another admin (or the accountant) sees nothing and loads nothing', () => {
  const spy = vi.spyOn(repository, 'invoices');
  as('admin@example.com');
  expect(screen.getByText('Ainult omanikule')).toBeInTheDocument();
  expect(spy).not.toHaveBeenCalled();
  spy.mockRestore();
});

it('the owner sees the month: income, costs and his own line', async () => {
  as('owner@example.com');
  expect(await screen.findByText('Firma kuu')).toBeInTheDocument();
  expect(screen.getByText('Arved makstud')).toBeInTheDocument();
  expect(screen.getByText('Kooli ülalpidamine')).toBeInTheDocument();
  expect(screen.getByText('Teenitud (tunnid)')).toBeInTheDocument();
  expect(screen.getByRole('img', { name: /päevade kaupa/ })).toBeInTheDocument();
  expect(screen.getByText('Arve KS-9')).toBeInTheDocument();
});

it('the owner adds a cash line from „Sain sularaha”', async () => {
  as('owner@example.com');
  fireEvent.click(await screen.findByRole('button', { name: /Sain sularaha/ }));
  fireEvent.change(screen.getByLabelText('Nimetus'), { target: { value: 'Milan' } });
  fireEvent.change(screen.getByLabelText('Summa eurodes'), { target: { value: '410' } });
  fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
  await waitFor(() => expect(repository.addEntry).toHaveBeenCalled());
  expect(repository.addEntry.mock.calls[0][0]).toMatchObject({ date: '2026-12-04', label: 'Milan', amountCents: 41000, kind: 'in', method: 'cash', scope: 'firm' });
});

it('„Minu raha”: his own costs, his money until the 10th; a private line and a cost edit keep the firm settings', async () => {
  repository.addEntry.mockClear();
  as('owner@example.com');
  fireEvent.click(await screen.findByRole('tab', { name: 'Minu raha' }));
  expect(screen.getByText('Teenitud (minu õpilased)')).toBeInTheDocument();
  expect(screen.getAllByText('Kodu').length).toBeGreaterThan(0);
  expect(screen.getByText(/Kuni 10\.01/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: /Sain sularaha/ }));
  fireEvent.change(screen.getByLabelText('Nimetus'), { target: { value: 'Leon' } });
  fireEvent.change(screen.getByLabelText('Summa eurodes'), { target: { value: '80' } });
  fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
  await waitFor(() => expect(repository.addEntry).toHaveBeenCalled());
  expect(repository.addEntry.mock.calls[0][0]).toMatchObject({ label: 'Leon', amountCents: 8000, scope: 'personal' });
  fireEvent.click(screen.getByRole('button', { name: 'Muuda' }));
  fireEvent.change(screen.getByLabelText('Minu kulu 1 summa'), { target: { value: '1100' } });
  fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
  await waitFor(() => expect(repository.saveOwnerSettings).toHaveBeenCalled());
  expect(repository.saveOwnerSettings.mock.calls[0][0]).toMatchObject({ extraCosts: [{ label: 'Palgamaksud', cents: 30000 }], personalCosts: [{ label: 'Kodu', cents: 110000, day: 1 }] });
});
