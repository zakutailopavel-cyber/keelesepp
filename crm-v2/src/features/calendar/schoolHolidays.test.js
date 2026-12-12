import { describe, expect, it } from 'vitest';
import { SCHOOL_HOLIDAYS, holidayFor, holidayLine, holidayRuns, holidaySpan, holidaysInRange, isHatched } from './schoolHolidays.js';

describe('schoolHolidays', () => {
  it('keeps the official 2025/26 and 2026/27 dates (Riigi Teataja 119032025005)', () => {
    expect(SCHOOL_HOLIDAYS.map((holiday) => `${holiday.from}..${holiday.to}`)).toEqual([
      '2025-10-20..2025-10-26', '2025-12-22..2026-01-04', '2026-02-23..2026-03-01', '2026-04-13..2026-04-19', '2026-06-10..2026-08-31',
      '2026-10-26..2026-11-01', '2026-12-21..2027-01-03', '2027-02-22..2027-02-28', '2027-04-12..2027-04-18', '2027-06-09..2027-08-31',
    ]);
  });

  it('includes both ends and nothing outside', () => {
    expect(holidayFor('2026-12-20')).toBeNull();
    expect(holidayFor('2026-12-21')?.name).toBe('jõuluvaheaeg');
    expect(holidayFor('2027-01-03')?.name).toBe('jõuluvaheaeg');
    expect(holidayFor('2027-01-04')).toBeNull();
    expect(holidayFor('2026-10-25')).toBeNull();
    expect(holidayFor('2026-10-26')?.emoji).toBe('🍂');
    expect(holidayFor('2026-11-01')?.kind).toBe('autumn');
    expect(holidayFor('2026-11-02')).toBeNull();
    expect(holidayFor('2027-06-08')).toBeNull();
    expect(holidayFor('2027-06-09')?.kind).toBe('summer');
    expect(holidayFor('2027-08-31')?.kind).toBe('summer');
    expect(holidayFor('2027-09-01')).toBeNull();
  });

  it('crosses the new year and accepts a date-time string', () => {
    expect(holidayFor('2026-12-31')?.id).toBe('2026-2');
    expect(holidayFor('2027-01-01T10:00:00')?.id).toBe('2026-2');
    expect(holidayFor('2026-01-04')?.id).toBe('2025-2');
    expect(holidayFor('')).toBeNull();
    expect(holidayFor(undefined)).toBeNull();
    expect(holidayFor('31.12.2026')).toBeNull();
  });

  it('finds the holidays that overlap a period', () => {
    expect(holidaysInRange('2026-12-14', '2026-12-20')).toEqual([]);
    expect(holidaysInRange('2026-12-14', '2026-12-21').map((holiday) => holiday.id)).toEqual(['2026-2']);
    expect(holidaysInRange('2027-01-03', '2027-01-09').map((holiday) => holiday.id)).toEqual(['2026-2']);
    expect(holidaysInRange('2026-10-01', '2027-03-31').map((holiday) => holiday.id)).toEqual(['2026-1', '2026-2', '2026-3']);
    expect(holidaysInRange('2026-12-31', '2026-12-01')).toEqual([]);
  });

  it('hatches holidays I–IV but not the summer', () => {
    expect(isHatched(holidayFor('2026-12-24'))).toBe(true);
    expect(isHatched(holidayFor('2027-07-01'))).toBe(false);
    expect(isHatched(null)).toBe(false);
  });

  it('writes the band text', () => {
    const christmas = holidayFor('2026-12-24');
    expect(holidaySpan(christmas)).toBe('21.12 – 3.01');
    expect(holidayLine(christmas)).toBe('Koolivaheaeg · jõuluvaheaeg 21.12 – 3.01 · koolides tunde pole');
    expect(holidayLine(holidayFor('2027-04-14'))).toBe('Koolivaheaeg · kevadvaheaeg 12.04 – 18.04 · koolides tunde pole (v.a 12. kl)');
  });

  it('groups neighbouring columns into runs that start at the first holiday day', () => {
    const week = ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'];
    expect(holidayRuns(week.map((date) => ({ date })))).toEqual([]);
    const next = ['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27'];
    expect(holidayRuns(next.map((date) => ({ date })))).toMatchObject([{ start: 0, span: 7, startsHere: true }]);
    const autumn = ['2026-10-19', '2026-10-20', '2026-10-21', '2026-10-22', '2026-10-23', '2026-10-24', '2026-10-25', '2026-10-26'];
    expect(holidayRuns(autumn.map((date) => ({ date })))).toMatchObject([{ start: 7, span: 1, startsHere: true }]);
    const newYear = ['2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02', '2027-01-03'];
    expect(holidayRuns(newYear.map((date) => ({ date })))).toMatchObject([{ start: 0, span: 7, startsHere: false }]);
    // the day view: one column per teacher, all on the same date
    expect(holidayRuns([{ date: '2026-12-22' }, { date: '2026-12-22' }])).toMatchObject([{ start: 0, span: 2 }]);
  });
});
