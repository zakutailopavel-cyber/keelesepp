import { describe, expect, it } from 'vitest';
import { firmDays, normalizeEntry } from './firmDays.js';

// owner 2026-12-04: a lesson the teacher marked held is a plus at once; then it is matched with the payments
const students = [{ id: 'a', name: 'Mari', teacher: 'Jegor' }, { id: 'own', name: 'Oma', teacher: 'Omanik' }];
const plans = [{ studentId: 'a', lessonPriceCents: 2500, lessonMinutes: 60 }, { studentId: 'own', lessonPriceCents: 2000, lessonMinutes: 60, paysOwnerDirectly: true }];
const lessons = [
  { id: 'l1', studentId: 'a', studentName: 'Mari', date: '2026-12-01', time: '10:00', duration: 60, status: 'Toimunud', teacher: 'Jegor' },
  { id: 'l2', studentId: 'a', studentName: 'Mari', date: '2026-12-02', time: '10:00', duration: 60, status: 'Toimunud', teacher: 'Jegor', cashPaid: { receiptId: 'r1', amountCents: 2500 } },
  { id: 'l3', studentId: 'a', studentName: 'Mari', date: '2026-12-03', time: '10:00', duration: 60, status: 'Puudus_p', teacher: 'Jegor' },
  { id: 'l4', studentId: 'own', studentName: 'Oma', date: '2026-12-02', time: '12:00', duration: 60, status: 'Toimunud', teacher: 'Omanik' },
];
const schedule = [{ id: 'e1', studentId: 'a', date: '2026-12-08', time: '10:00', duration: 60, recurring: false, status: 'Planeeritud', teacher: 'Jegor' }];
const teachers = [{ name: 'Jegor', workHourlyRateCents: 1000 }];
const payments = [
  { id: 'p1', invoiceNum: 'KS-1', payerName: 'Mari ema', amountCents: 5000, paidAt: '2026-12-03', method: 'bank', status: 'active' },
  { id: 'p2', invoiceNum: 'KS-0', amountCents: 9999, paidAt: '2026-11-30', method: 'bank', status: 'active' },
];
const cashEntries = [
  { id: 'r1', type: 'receipt', source: 'teacher', studentId: 'a', amountCents: 2500, receivedAt: '2026-12-02T12:00:00Z' },
  { id: 'r2', type: 'receipt', source: 'teacher', studentId: 'a', studentName: 'Mari', amountCents: 1000, receivedAt: '2026-12-04T12:00:00Z' },
  { id: 'r3', type: 'receipt', source: 'teacher', studentId: 'own', amountCents: 2000, receivedAt: '2026-12-04T12:00:00Z' },
];
const entries = [
  { id: 'x1', date: '2026-12-02', label: 'Admin', amountCents: 70000, kind: 'out', method: 'cash' },
  { id: 'x2', date: '2026-12-04', label: 'Milan', amountCents: 41000, kind: 'in', method: 'cash' },
  { id: 'x3', date: '2026-12-04', label: 'Vale', amountCents: 100, kind: 'in', method: 'cash', void: true },
];
const run = () => firmDays({ month: '2026-12', today: '2026-12-04', students, plans, lessons, schedule, teachers, payments, cashEntries, entries, fixedMonthCents: 31000 });

describe('Firma kuu by day', () => {
  it('earns the marked lessons at the card price, never the owner’s own students', () => {
    const { totals, days } = run();
    expect(totals.earnedCents).toBe(5000);
    expect(totals.lessons).toBe(2);
    expect(days[0].earned).toBe(2500);
    expect(days[7].planned).toBe(2500);
    expect(totals.forecastCents).toBe(7500);
  });

  it('receives payments by their date, cash at the lesson once, unallocated receipts and the owner’s „in” lines', () => {
    const { totals } = run();
    // bank 50 €; cash: lesson 25 € (its receipt r1 not twice) + r2 10 € + Milan 410 € (r3 is the owner's, x3 void)
    expect(totals.bankCents).toBe(5000);
    expect(totals.cashCents).toBe(2500 + 1000 + 41000);
    expect(totals.toCollectCents).toBe(5000 - (5000 + 44500));
  });

  it('costs: teacher pay on the lesson day, fixed costs spread, the owner’s „out” lines; running totals stop at today', () => {
    const { totals, lines, days, feed } = run();
    expect(totals.teacherPayCents).toBe(2000);
    expect(days[1].costs).toBe(1000 + 1000 + 70000);
    expect(totals.costsCents).toBe(2000 + 4 * 1000 + 70000);
    expect(lines.earned.slice(0, 5)).toEqual([2500, 5000, 5000, 5000, null]);
    expect(lines.forecast[3]).toBe(5000);
    expect(lines.forecast[30]).toBe(7500);
    expect(feed[0].date).toBe('2026-12-04');
    expect(feed.find((row) => row.kind === 'lessons' && row.date === '2026-12-01').label).toBe('1 tund märgitud (Jegor 1)');
    expect(feed.find((row) => row.id === 'x1')).toMatchObject({ sign: -1, own: true, method: 'sularaha' });
  });

  it('cleans an own line', () => {
    expect(normalizeEntry({ date: '2026-12-01T10:00', label: ' Üür ', amountCents: 51000.6, kind: 'x', method: 'bank' }))
      .toEqual({ id: '', date: '2026-12-01', label: 'Üür', amountCents: 51001, kind: 'in', method: 'bank', void: false, scope: 'firm' });
  });

  it('point 4: another teacher’s unmarked lesson waits by teacher; the owner’s own counts by the calendar', () => {
    const more = [
      ...schedule,
      { id: 'u1', studentId: 'c', date: '2026-12-03', time: '15:00', duration: 60, recurring: false, status: 'Planeeritud', teacher: 'Jegor' },
      { id: 'u2', studentId: 'b', date: '2026-12-02', time: '15:00', duration: 60, recurring: false, status: 'Planeeritud', teacher: 'Omanik' },
    ];
    const result = firmDays({ month: '2026-12', today: '2026-12-04', students: [...students, { id: 'b', name: 'Kai', teacher: 'Omanik' }, { id: 'c', name: 'Tõnu', teacher: 'Jegor' }], plans: [...plans, { studentId: 'b', lessonPriceCents: 3000, lessonMinutes: 60 }, { studentId: 'c', lessonPriceCents: 2500, lessonMinutes: 60 }], lessons, schedule: more, teachers, ownerTeacher: 'Omanik' });
    expect(result.unmarked).toEqual([{ teacher: 'Jegor Fjodorov', count: 1, cents: 2500, oldest: '2026-12-03', lessons: [{ date: '2026-12-03', studentName: 'Tõnu', cents: 2500 }] }]);
    expect(result.totals).toMatchObject({ earnedCents: 5000 + 3000, calendarCents: 3000, unmarkedCount: 1, unmarkedCents: 2500 });
    expect(result.feed.find((row) => row.kind === 'lessons' && row.date === '2026-12-02').label).toBe('2 tundi märgitud, 1 kalendri järgi (Omanik 1, Jegor 1)');
  });
});
