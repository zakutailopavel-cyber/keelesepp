import { describe, expect, it } from 'vitest';
import { firmMonth, normalizeOwnerFinance } from './firmMonth.js';

// owner 2026-12-04: „Firma kuu” — the firm's month for the owner alone, his own students' money kept apart
const students = [
  { id: 'firm', name: 'Firma Õpilane', teacher: 'Mari', subject: 'Eesti keel' },
  { id: 'own', name: 'Oma Õpilane', teacher: 'Omanik', subject: 'Eesti keel' },
  { id: 'fie', name: 'FIE Õpilane', teacher: 'Omanik', subject: 'Eesti keel' },
];
const plans = [
  { studentId: 'firm', lessonPriceCents: 2500, lessonMinutes: 60, billingMode: 'advance' },
  { studentId: 'own', lessonPriceCents: 2000, lessonMinutes: 60, billingMode: 'advance', paysOwnerDirectly: true, cashSubjects: ['*'] },
  { studentId: 'fie', lessonPriceCents: 2500, lessonMinutes: 60, billingMode: 'advance', paysOwnerDirectly: true },
];
const invoices = [
  { id: 'i1', studentId: 'firm', planMonth: '2026-11', amountCents: 10000, paidAmountCents: 10000, balanceDueCents: 0, status: 'Makstud', due: '2026-11-10' },
  { id: 'i2', studentId: 'firm', planMonth: '2026-11', amountCents: 5000, paidAmountCents: 0, balanceDueCents: 5000, status: 'Ootel', due: '2026-12-10' },
  { id: 'i3', studentId: 'firm', planMonth: '2026-11', amountCents: 9000, status: 'Tühistatud' },
  { id: 'f1', studentId: 'fie', planMonth: '2026-11', issuer: 'fie', amountCents: 22000, paidAmountCents: 22000, balanceDueCents: 0, status: 'Makstud' },
];
const lessons = [
  { id: 'l1', studentId: 'firm', date: '2026-11-05', status: 'Toimunud', duration: 60, teacher: 'Mari' },
  { id: 'l2', studentId: 'firm', date: '2026-11-12', status: 'Toimunud', duration: 60, teacher: 'Mari', cashPaid: { receiptId: 'r1', amountCents: 2500 } },
  { id: 'l3', studentId: 'own', date: '2026-11-06', status: 'Toimunud', duration: 60, teacher: 'Omanik' },
  { id: 'l4', studentId: 'own', date: '2026-11-13', status: 'Toimunud', duration: 90, teacher: 'Omanik', cashPaid: { receiptId: 'r2', amountCents: 3000 } },
  { id: 'l5', studentId: 'own', date: '2026-11-20', status: 'Puudus_p', duration: 60, teacher: 'Omanik' },
  { id: 'l6', studentId: 'fie', date: '2026-11-07', status: 'Toimunud', duration: 60, teacher: 'Omanik' },
];
const teachers = [{ name: 'Mari', workHourlyRateCents: 1000 }];
const businessSettings = { fixedCosts: [{ label: 'Kooli ülalpidamine', cents: 40000 }] };
const ownerSettings = { extraCosts: [{ label: 'Palgamaksud', cents: 30000 }, { label: 'Admin', cents: 70000, cash: true }], cashTeachers: ['Mari'], bankBalanceCents: 123400, bankBalanceDate: '2026-11-30' };
const model = () => firmMonth({ month: '2026-11', today: '2026-12-04', students, plans, invoices, lessons, teachers, businessSettings, ownerSettings });

describe('Firma kuu', () => {
  it('counts the firm invoices of the month and the school cash, never the owner’s own money', () => {
    const { income } = model();
    expect(income.paidCents).toBe(10000);
    expect(income.pendingCents).toBe(5000);
    expect(income.invoiceCount).toBe(2);
    // the firm student's cash at the lesson; the owner's student's 30 € cash is his
    expect(income.schoolCashCents).toBe(2500);
    expect(income.totalCents).toBe(17500);
  });

  it('adds teacher pay, the fixed costs and the owner’s own lines', () => {
    const { costs, profitCents } = model();
    expect(costs.teachers).toEqual([{ name: 'Mari', hours: 2, cents: 2000, cash: true }]);
    expect(costs.teacherCashCents).toBe(2000);
    expect(costs.fixed).toEqual([{ label: 'Kooli ülalpidamine', cents: 40000, source: 'fixed' }]);
    expect(costs.totalCents).toBe(2000 + 40000 + 30000 + 70000);
    expect(profitCents).toBe(17500 - 142000);
  });

  it('keeps the owner’s income apart: direct students’ lessons at the card price + FIE payments, no double count', () => {
    const { personal, bank, untilTenth } = model();
    expect(personal.students).toEqual([{ studentId: 'own', name: 'Oma Õpilane', lessons: 2, cents: 2000 + 3000, cash: true }]);
    expect(personal.fieCents).toBe(22000);
    expect(personal.totalCents).toBe(27000);
    expect(personal.directCount).toBe(2);
    expect(bank).toEqual({ cents: 123400, date: '2026-11-30' });
    expect(untilTenth).toEqual({ date: '2026-12-10', inCents: 5000, outCents: 142000, diffCents: 5000 - 142000 });
  });

  it('cleans the owner’s settings', () => {
    expect(normalizeOwnerFinance({ extraCosts: [{ label: ' ', cents: 5 }, { label: 'Üür', cents: 51000.4 }], cashTeachers: ['A', 'A', ''], bankBalanceCents: '', personalCosts: [{ label: 'Kodu', cents: 100000, day: 40 }, { label: '', cents: 1 }], personalBalanceCents: 'x' }))
      .toEqual({ extraCosts: [{ label: 'Üür', cents: 51000, cash: false }], cashTeachers: ['A'], personalCosts: [{ label: 'Kodu', cents: 100000, day: 31 }], personalBalanceCents: null, personalBalanceDate: '', personalBankCents: null, personalBankDate: '', personalCashCents: null, bankBalanceCents: null, bankBalanceDate: '' });
  });
});
