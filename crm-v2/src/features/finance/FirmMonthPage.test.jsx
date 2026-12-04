import { render, screen } from '@testing-library/react';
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
  ownerSettings: async () => ({ extraCosts: [], cashTeachers: [], bankBalanceCents: null, bankBalanceDate: '' }),
  saveOwnerSettings: vi.fn(),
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
  expect(screen.getByText('Minu isiklik tulu')).toBeInTheDocument();
});
