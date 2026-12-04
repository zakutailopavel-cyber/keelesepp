import { describe, expect, it } from 'vitest';
import { personalDays } from './personalDays.js';

// owner 2026-12-04: „добавь мои личные финансы” — his own students, his costs, his money until the 10th
const students = [{ id: 'own', name: 'Leon Test', teacher: 'Omanik' }, { id: 'firm', name: 'Mari', teacher: 'Jegor' }];
const plans = [{ studentId: 'own', lessonPriceCents: 2000, lessonMinutes: 60, paysOwnerDirectly: true }, { studentId: 'firm', lessonPriceCents: 2500, lessonMinutes: 60 }];
const lessons = [
  { id: 'l1', studentId: 'own', studentName: 'Leon Test', date: '2026-12-01', time: '10:00', duration: 60, status: 'Toimunud', teacher: 'Omanik' },
  { id: 'l2', studentId: 'own', studentName: 'Leon Test', date: '2026-12-03', time: '10:00', duration: 60, status: 'Toimunud', teacher: 'Omanik', cashPaid: { receiptId: 'r1', amountCents: 2000 } },
  { id: 'l3', studentId: 'firm', studentName: 'Mari', date: '2026-12-02', time: '10:00', duration: 60, status: 'Toimunud', teacher: 'Jegor' },
];
const schedule = [{ id: 'e1', studentId: 'own', date: '2026-12-10', time: '10:00', duration: 60, recurring: false, status: 'Planeeritud', teacher: 'Omanik' }];
const cashEntries = [
  { id: 'r1', type: 'receipt', source: 'teacher', studentId: 'own', amountCents: 2000, receivedAt: '2026-12-03T12:00:00Z' },
  { id: 'r9', type: 'receipt', source: 'teacher', studentId: 'firm', amountCents: 2500, receivedAt: '2026-12-03T12:00:00Z' },
];
const fiePayments = [{ id: 'f1', invoiceNum: 'FIE-1', amountCents: 5000, paidAt: '2026-12-02', method: 'bank', status: 'active' }];
const entries = [
  { id: 'x1', date: '2026-12-04', label: 'Sasha', amountCents: 10000, kind: 'in', method: 'bank', scope: 'personal' },
  { id: 'x2', date: '2026-12-04', label: 'Firma rida', amountCents: 99900, kind: 'in', method: 'cash' },
  { id: 'x3', date: '2026-12-02', label: 'Bensiin', amountCents: 3000, kind: 'out', method: 'cash', scope: 'personal' },
];
const personalCosts = [{ label: 'Kodu', cents: 100000, day: 1 }, { label: 'Autolaen', cents: 50000, day: 15 }, { label: 'Toit', cents: 31000, day: 0 }];
const run = (extra = {}) => personalDays({ month: '2026-12', today: '2026-12-04', students, plans, lessons, schedule, cashEntries, fiePayments, entries, personalCosts, balanceCents: 20000, ...extra });

describe('Minu raha', () => {
  it('earns only his own students’ marked lessons; forecast adds the planned ones', () => {
    const { totals, students: rows } = run();
    expect(totals.earnedCents).toBe(4000);
    expect(totals.lessons).toBe(2);
    expect(totals.forecastCents).toBe(6000);
    expect(rows[0]).toMatchObject({ studentId: 'own', lessons: 2, cents: 4000, plannedCents: 2000 });
  });

  it('receives FIE payments, cash at his lessons once, his private „in” lines — never the firm’s', () => {
    const { totals, feed } = run();
    expect(totals.bankCents).toBe(5000 + 10000);
    expect(totals.cashCents).toBe(2000);
    expect(feed.some((row) => row.label === 'Firma rida')).toBe(false);
  });

  it('costs on their day, food spread; until the 10th = now + still owed − costs still to go', () => {
    const { days, totals, tenth } = run();
    expect(days[0].costs).toBe(100000 + 1000);
    expect(days[14].costs).toBe(50000 + 1000);
    expect(totals.costsCents).toBe(100000 + 4 * 1000 + 3000);
    expect(totals.monthCostsCents).toBe(181000);
    // still owed: 60 € forecast − 170 € received → 0; to go: car 500 + food 27 days 270 + next month home 1000 + food 10 days 100
    expect(tenth).toMatchObject({ date: '2027-01-10', balanceCents: 20000, inCents: 0, outCents: 50000 + 27000 + 100000 + 10000 });
    expect(tenth.diffCents).toBe(20000 - 187000);
  });
});
