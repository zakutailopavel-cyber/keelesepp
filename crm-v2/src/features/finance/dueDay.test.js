import { describe, expect, it } from 'vitest';
import { defaultDueFor, dueDayFor } from './dueDay.js';
import { defaultBillingMonth, defaultDue } from './monthlyBilling.js';
import { defaultInvoiceDue } from './lessonAccounting.js';

describe('invoice due day (owner 2026-12-02)', () => {
  it('is the 10th until December 2026 and the 5th from January 2027', () => {
    expect(dueDayFor('2026-11')).toBe(10);
    expect(dueDayFor('2026-12')).toBe(10);
    expect(dueDayFor('2027-01')).toBe(5);
    expect(dueDayFor('2027-01-20')).toBe(5);
    expect(dueDayFor('2031-09')).toBe(5);
    expect(defaultDueFor('2026-12')).toBe('2026-12-10');
    expect(defaultDueFor('2027-01')).toBe('2027-01-05');
  });

  it('monthly billing: current/advance due in the month, actual in the next one', () => {
    expect(defaultDue('2026-12', 'current')).toBe('2026-12-10');
    expect(defaultDue('2027-01', 'advance')).toBe('2027-01-05');
    expect(defaultDue('2026-12', 'actual')).toBe('2027-01-05');
    expect(defaultDue('2026-11', 'actual')).toBe('2026-12-10');
  });

  it('billing month moves on after the due day', () => {
    expect(defaultBillingMonth(new Date(2026, 11, 10, 12))).toBe('2026-12');
    expect(defaultBillingMonth(new Date(2026, 11, 11, 12))).toBe('2027-01');
    expect(defaultBillingMonth(new Date(2027, 0, 5, 12))).toBe('2027-01');
    expect(defaultBillingMonth(new Date(2027, 0, 6, 12))).toBe('2027-02');
  });

  it('lesson invoice default due: next month by its rule', () => {
    expect(defaultInvoiceDue(new Date(2026, 10, 20, 12))).toBe('2026-12-10');
    expect(defaultInvoiceDue(new Date(2026, 11, 20, 12))).toBe('2027-01-05');
  });
});
