import { describe, expect, it } from 'vitest';
import { coveredDates, packageBillingRows, packageInvoiceGroups, packageInvoiceRequest, packageSubjects } from './packageBilling.js';

// December 2031: Wednesdays 3, 10, 17, 24, 31; Sundays 7, 14, 21, 28
const student = (id, extra = {}) => ({ id, name: `Õpilane ${id}`, subject: 'Eesti keel', parentEmail: `${id}@example.test`, ...extra });
const plan = (studentId, extra = {}) => ({ studentId, billingMode: 'package', lessonPriceCents: 2500, lessonMinutes: 60, ...extra });
const weekly = (studentId) => ({ id: `w-${studentId}`, studentId, recurring: true, day: 'Wed', startDate: '2031-01-01', duration: 60, subject: 'Eesti keel' });
const pkg = (studentId, balanceCredits, extra = {}) => ({ id: `p-${studentId}`, studentId, status: 'active', balanceCredits, ...extra });
const base = { month: '2031-12', today: '2031-12-01', groups: [], lessons: [], invoices: [], packages: [], owed: [], parents: [] };

describe('packageBillingRows', () => {
  it('bills the lessons ahead that the package does not cover', () => {
    const [row] = packageBillingRows({ ...base, students: [student('a')], plans: [plan('a')], schedule: [weekly('a')], packages: [pkg('a', 2)] });
    expect(row).toMatchObject({ lessonsInMonth: 5, aheadCredits: 5, left: 2, need: 3, amountCents: 7500, status: 'ready' });
  });

  it('never bills twice: an unpaid package invoice covers its lessons', () => {
    const invoice = { id: 'i1', num: 'KS-1', billingMode: 'lesson_tokens_v1', tokenStatus: 'pending', status: 'Ootel', studentId: 'a', subject: 'Eesti keel', tokenCredits: 3 };
    const [row] = packageBillingRows({ ...base, students: [student('a')], plans: [plan('a')], schedule: [weekly('a')], packages: [pkg('a', 2)], invoices: [invoice] });
    expect(row).toMatchObject({ need: 0, pendingCredits: 3, pendingNums: ['KS-1'], status: 'covered' });
  });

  it('a cancelled or credited package invoice covers nothing', () => {
    const cancelled = { billingMode: 'lesson_tokens_v1', tokenStatus: 'pending', status: 'Tühistatud', studentId: 'a', tokenCredits: 5 };
    const credited = { billingMode: 'lesson_tokens_v1', tokenStatus: 'credited', status: 'Makstud', studentId: 'a', tokenCredits: 5 };
    const [row] = packageBillingRows({ ...base, students: [student('a')], plans: [plan('a')], schedule: [weekly('a')], invoices: [cancelled, credited] });
    expect(row.need).toBe(5);
  });

  it('counts only the lessons from today on, and not a lesson already marked today', () => {
    const lessons = [{ id: 'l1', studentId: 'a', scheduleId: 'w-a', date: '2031-12-10', status: 'Toimunud' }];
    const [row] = packageBillingRows({ ...base, today: '2031-12-10', students: [student('a')], plans: [plan('a')], schedule: [weekly('a')], lessons });
    expect(row.aheadCredits).toBe(3);
  });

  it('adds the lessons held without credits (owed)', () => {
    const owed = [{ id: 'o1', studentId: 'a', status: 'needs_attention', credits: 1 }];
    const [row] = packageBillingRows({ ...base, students: [student('a')], plans: [plan('a')], schedule: [weekly('a')], owed });
    expect(row).toMatchObject({ owedCredits: 1, need: 6 });
  });

  it('a group child gets every Sunday of the month on a group line', () => {
    const groups = [{ id: 'g1', name: 'Pühapäev', students: ['k'], lessons: [{ id: 'gl', recurring: true, day: 'Sun', startDate: '2031-01-01', duration: 120 }] }];
    const kid = student('k', { tracks: [{ subject: 'Eesti keel', format: 'group', groupId: 'g1' }] });
    const kidPlan = plan('k', { lessonMinutes: 120, lessonPriceCents: 4000, groupPrices: { 'Eesti keel': { lessonPriceCents: 4000, lessonMinutes: 120 } } });
    const rows = packageBillingRows({ ...base, students: [kid], plans: [kidPlan], schedule: [], groups });
    const group = rows.find((row) => row.format === 'group');
    expect(group).toMatchObject({ lessonsInMonth: 4, need: 4, amountCents: 16000, label: 'Eesti keel · grupp' });
    expect(rows.find((row) => row.format !== 'group')?.status).toBe('no-lessons');
  });

  it('marks a line without a price and skips a past month', () => {
    const [noPrice] = packageBillingRows({ ...base, students: [student('a')], plans: [plan('a', { lessonPriceCents: 0 })], schedule: [weekly('a')] });
    expect(noPrice.status).toBe('no-price');
    const [past] = packageBillingRows({ ...base, today: '2032-01-05', students: [student('a')], plans: [plan('a')], schedule: [weekly('a')] });
    expect(past.status).toBe('past');
  });

  it('only cards on lesson packages', () => {
    const rows = packageBillingRows({ ...base, students: [student('a'), student('m')], plans: [plan('a'), plan('m', { billingMode: 'advance' })], schedule: [weekly('a'), weekly('m')] });
    expect(rows.map((row) => row.student.id)).toEqual(['a']);
  });
});

describe('packageSubjects', () => {
  it('a card with per-subject billing: only the package subjects', () => {
    const card = student('a', { enrollments: [{ subject: 'Eesti keel' }, { subject: 'Inglise keel' }] });
    const own = plan('a', { billingMode: 'advance', subjectBilling: { 'Inglise keel': { billingMode: 'package' } } });
    expect(packageSubjects(card, own)).toEqual(['Inglise keel']);
  });
});

describe('coveredDates', () => {
  it('from today to the end of the billing month', () => {
    expect(coveredDates('2031-12', '2031-12-30')).toEqual(['2031-12-30', '2031-12-31']);
    expect(coveredDates('2032-01', '2031-12-31')[0]).toBe('2031-12-31');
    expect(coveredDates('2031-11', '2031-12-01')).toEqual([]);
  });
});

describe('packageInvoiceGroups / packageInvoiceRequest', () => {
  const row = (id, payer, extra = {}) => ({ student: { id }, payerKey: payer, subject: 'Eesti keel', format: '', need: 4, ...extra });
  it('one invoice per payer; one line → single, several → combined', () => {
    const groups = packageInvoiceGroups([row('a', 'p1'), row('b', 'p1', { format: 'group' }), row('c', 'p2')]);
    expect(groups.map((group) => group.rows.length)).toEqual([2, 1]);
    expect(packageInvoiceRequest(groups[0], { due: '2031-12-10' })).toEqual({ combined: true, payload: { due: '2031-12-10', items: [{ studentId: 'a', lessons: 4, subject: 'Eesti keel' }, { studentId: 'b', lessons: 4, subject: 'Eesti keel', format: 'group' }] } });
    expect(packageInvoiceRequest(groups[1], { due: '2031-12-10', lessonsOf: () => 2 })).toEqual({ combined: false, payload: { studentId: 'c', lessons: 2, subject: 'Eesti keel', due: '2031-12-10' } });
  });
});
