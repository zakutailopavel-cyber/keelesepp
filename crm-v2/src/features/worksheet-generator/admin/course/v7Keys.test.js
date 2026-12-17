import { describe, expect, it } from 'vitest';
import { before, between, branchTable, budget, byBranch, calcRows, clock, days, duration, estDate, euro, firstPayment, hours, keyLine, minutes, monthCost, perHour, shortfall, sum } from './v7Keys.js';

const NB = ' ';

describe('v7Keys money', () => {
  it('adds, budgets and finds the shortfall', () => {
    expect(sum(480, 100, [15, 0.5])).toBe(595.5);
    expect(budget(820, { rent: 480, extra: 100, net: 15, food: 220, phone: 20, fun: 50 })).toEqual({ income: 820, total: 885, left: -65 });
    expect(shortfall(35, 100)).toBe(65);
    expect(shortfall(150, 100)).toBe(0);
    expect(perHour(180, 24)).toBe(7.5);
  });
  it('first payment and month cost of a rental (module 1 offers)', () => {
    expect(firstPayment({ rent: 480 })).toBe(960);
    expect(firstPayment({ rent: 390, deposit: 390 })).toBe(780);
    expect(monthCost({ rent: 390, extra: 120, more: [15] })).toBe(525);
  });
  it('writes euros the Estonian way', () => {
    expect(euro(1200)).toBe(`1${NB}200${NB}€`);
    expect(euro(7.5)).toBe(`7,50${NB}€`);
    expect(euro(-65)).toBe(`−65${NB}€`);
    expect(euro(0)).toBe(`0${NB}€`);
  });
  it('refuses a missing number instead of writing NaN into a key', () => {
    expect(() => sum(480, undefined)).toThrow(/not a number/);
  });
});

describe('v7Keys time', () => {
  it('reads and writes clock times', () => {
    expect(minutes('7.30')).toBe(450);
    expect(minutes('18:00')).toBe(1080);
    expect(minutes('9')).toBe(540);
    expect(clock(450)).toBe('7.30');
    expect(clock(1500)).toBe('1.00');
    expect(() => minutes('7.75')).toThrow();
  });
  it('counts the time between two moments of the week (lesson 008: Monday 8.00 → dentist Monday 18.00 = 10 h)', () => {
    expect(hours(between({ day: 'esmaspäev', time: '8.00' }, { day: 'esmaspäeval', time: '18.00' }))).toBe(10);
    expect(hours(between({ day: 'esmaspäev', time: '8.00' }, { day: 'teisipäev', time: '7.30' }))).toBe(23.5);
    expect(between({ day: 'pühapäev', time: '20.00' }, { day: 'esmaspäev', time: '8.00' })).toBe(12 * 60);
    expect(between('22.00', '6.30')).toBe(510);
  });
  it('„enne kella 12”: 11.59 is before, 12.00 is not', () => {
    expect(before('11.59', '12.00')).toBe(true);
    expect(before('12.00', '12.00')).toBe(false);
    expect(before('12.00', '12.00', { inclusive: true })).toBe(true);
    expect(before('13.00', '12.00')).toBe(false);
    expect(before({ day: 'reede', time: '9.00' }, { day: 'neljapäev', time: '17.00' })).toBe(false);
  });
  it('durations and dates', () => {
    expect(duration(150)).toBe('2 h 30 min');
    expect(duration(45)).toBe('45 min');
    expect(duration(120)).toBe('2 h');
    expect(days('2026-09-01', '2026-09-15')).toBe(14);
    expect(estDate('2026-09-15')).toBe('15. september');
    expect(estDate('2026-09-15', { case: 'l' })).toBe('15. septembril');
    expect(estDate('2026-05-01', { case: 'ks' })).toBe('1. maiks');
  });
});

describe('v7Keys branches', () => {
  const OFFERS = { A: { rent: 480, extra: 100 }, B: { rent: 390, extra: 120 }, C: { rent: 300, extra: 80 } };
  const NEWS = { enne: { money: 1500 }, parast: { money: 1200 } };
  const rows = branchTable(OFFERS, NEWS, (o, s) => ({ first: firstPayment(o), month: monthCost(o), left: s.money - firstPayment(o) }));

  it('computes every branch in every scenario, nothing skipped', () => {
    expect(rows).toHaveLength(6);
    expect(byBranch(rows, 'left', { scenario: 'parast' })).toEqual({ A: 240, B: 420, C: 600 });
  });
  it('gives the teacher key line and the calc rows from the same numbers', () => {
    expect(keyLine(rows, 'first', { scenario: 'enne' })).toBe(`A: 960${NB}€, B: 780${NB}€, C: 600${NB}€`);
    expect(calcRows(rows, ['first', 'month'], { scenario: 'enne' })).toEqual([{ label: 'A', values: [960, 580] }, { label: 'B', values: [780, 510] }, { label: 'C', values: [600, 380] }]);
  });
  it('works without scenarios and fails loudly on a broken branch', () => {
    expect(branchTable({ K: { pay: 45, n: 4 } }, null, (b) => ({ total: b.pay * b.n }))).toEqual([{ branch: 'K', scenario: '', total: 180 }]);
    expect(() => branchTable({ X: {} }, null, (b) => ({ total: b.pay / 0 }))).toThrow(/not finite/);
  });
});
