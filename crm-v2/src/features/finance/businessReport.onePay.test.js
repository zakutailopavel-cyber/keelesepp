import { describe, expect, it } from 'vitest';
import { businessReport, lessonPayCents } from './businessReport.js';

// review 2026-12-17: one pay rule for every report (fictional people and prices)
describe('one teacher-pay rule', () => {
  it('lessonPayCents: a group hour at the group rate, else the rate; no rate → null', () => {
    expect(lessonPayCents({ minutes: 60, group: true }, 1500, 1700)).toBe(1700);
    expect(lessonPayCents({ minutes: 60, group: true }, 1500, null)).toBe(1500);
    expect(lessonPayCents({ minutes: 60, group: false }, 1500, 1700)).toBe(1500);
    expect(lessonPayCents({ minutes: 60, group: false }, null, 1700)).toBeNull();
  });

  // a group of five children, 20 two-hour… here: one 60-min group lesson a week in October (5 lessons), 5 € per child
  const kids = ['k1', 'k2', 'k3', 'k4', 'k5'].map((id) => ({ id, name: `Laps ${id}`, active: true, teacher: 'Test Õpetaja' }));
  const plans = kids.map((kid) => ({ studentId: kid.id, lessonPriceCents: 500, lessonMinutes: 60 }));
  const groups = [{ id: 'g', name: 'Grupp', teacher: 'Test Õpetaja', students: kids.map((kid) => kid.id), lessons: [{ id: 'l', recurring: true, day: 'Mon', time: '16:00', duration: 60, startDate: '2026-10-01' }] }];
  const base = { current: '2026-10', months: 1, today: '2026-11-01', students: kids, plans, groups };

  it('the P&L pays group hours like the teacher table (it paid 15 € where the table paid 17 €)', () => {
    const report = businessReport({ ...base, teachers: [{ id: 't', name: 'Test Õpetaja', workHourlyRateCents: 1500, workGroupHourlyRateCents: 1700 }] });
    const table = report.byTeacher.reduce((sum, row) => sum + (row.payCents || 0), 0);
    expect(table).toBe(4 * 1700); // 4 Mondays in Oct 2026 from the 1st: 5, 12, 19, 26
    expect(report.pnl.teacherPayCents).toBe(table);
    expect(report.pay.payCents).toBe(table);
  });

  it('a teacher with only a group rate is paid and not listed as unrated', () => {
    const report = businessReport({ ...base, teachers: [{ id: 't', name: 'Test Õpetaja', workGroupHourlyRateCents: 1700 }] });
    expect(report.pay.unrated).toEqual([]);
    expect(report.pnl.teacherPayCents).toBe(4 * 1700);
  });
});

describe('the owner with a staff rate is not paid twice', () => {
  const people = [{ id: 's1', name: 'Õ1', active: true, teacher: 'Palgaline Õpetaja' }, { id: 's2', name: 'Õ2', active: true, teacher: 'Omanik' }];
  const plans = [{ studentId: 's1', lessonPriceCents: 2000, lessonMinutes: 60 }, { studentId: 's2', lessonPriceCents: 2000, lessonMinutes: 60 }];
  const schedule = [
    { id: 'a', studentId: 's1', teacher: 'Palgaline Õpetaja', recurring: true, day: 'Mon', startDate: '2026-10-01', duration: 60 },
    { id: 'b', studentId: 's2', teacher: 'Omanik', recurring: true, day: 'Tue', startDate: '2026-10-01', duration: 60 },
  ];
  const settings = { fixedCosts: [{ label: 'Ruum', cents: 3000 }], ownerTeacher: 'Omanik', ownerRateCents: 1000 };
  const run = (ownerStaffRate) => businessReport({ current: '2026-10', months: 1, today: '2026-11-01', students: people, plans, schedule, settings,
    teachers: [{ id: 'h', name: 'Palgaline Õpetaja', workHourlyRateCents: 1200 }, { id: 'o', name: 'Omanik', ...(ownerStaffRate ? { workHourlyRateCents: ownerStaffRate } : {}) }] });

  it('„without the owner” and „after the owner’s pay” do not depend on whether he also has a staff rate', () => {
    const plain = run(0).pnl.owner;
    const staff = run(1500).pnl.owner;
    // 4 Mondays (hired) + 4 Tuesdays (owner) in October 2026: 80 € each side; hired pay 4 × 12 €; fixed 30 €
    expect(plain.withoutOwnerCents).toBe(8000 - 4800 - 3000);
    expect(staff.withoutOwnerCents).toBe(plain.withoutOwnerCents);
    expect(staff.profitAfterOwnerPayCents).toBe(plain.profitAfterOwnerPayCents);
    expect(plain.profitAfterOwnerPayCents).toBe(16000 - 4800 - 3000 - 4 * 1000);
  });
});
