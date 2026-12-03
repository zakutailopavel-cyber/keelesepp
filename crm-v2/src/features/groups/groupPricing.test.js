import { describe, expect, it } from 'vitest';
import { normalizeRevenuePlan, validateGroupPrices, validateRevenuePlan, validateSubjectBilling, validateSubjectPrices } from '../../services/firebase/revenuePlans.js';
import { groupPriceRows, groupStandardPrice, planValuesWithGroupPrice, weeklyGroupLessons } from './groupPricing.js';

const group = { id: 'g', subject: 'Eesti keel', lessons: [{ id: 'l', day: 'Sun', recurring: true }] };
const gp = (cents, minutes = 120) => ({ 'Eesti keel': { lessonPriceCents: cents, lessonMinutes: minutes } });

describe('groupPriceRows', () => {
  it('the most common price is the group price; another one is the child own price', () => {
    const members = [{ id: 'a' }, { id: 'b' }, { id: 'c' }, { id: 'd' }];
    const plans = [{ studentId: 'a', groupPrices: gp(4000) }, { studentId: 'b', groupPrices: gp(4000) }, { studentId: 'c', groupPrices: gp(3000) }];
    const rows = groupPriceRows({ group, members, plans, packages: [{ studentId: 'a', status: 'active', balanceCredits: 3, tokenSubject: 'Eesti keel', tokenFormat: 'group' }] });
    expect(rows.map((row) => row.status)).toEqual(['group', 'group', 'own', 'none']);
    expect(rows[0].left).toBe(3);
    expect(rows[3].left).toBeNull();
    expect(groupStandardPrice(rows)).toEqual({ lessonPriceCents: 4000, lessonMinutes: 120 });
  });
});

describe('planValuesWithGroupPrice', () => {
  it('a child without a plan gets the group price as its price, on lesson packages', () => {
    const values = planValuesWithGroupPrice(null, { subject: 'Eesti keel', priceCents: 4000, minutes: 120, weekly: 1 });
    expect(values).toEqual({ lessonPrice: '40', weeklyLessons: '1', lessonMinutes: 120, billingMode: 'package', groupPrices: { 'Eesti keel': { lessonPrice: '40', lessonMinutes: 120, weeklyLessons: '1' } } });
    expect(validateRevenuePlan(values).valid).toBe(true);
  });

  it('an existing plan keeps every other value exactly; only this subject group price changes', () => {
    const plan = normalizeRevenuePlan('a', {
      studentId: 'a', lessonPriceCents: 2550, weeklyLessons: 2, lessonMinutes: 45, billingMode: 'advance', chargeNoShow: false, validFrom: '2026-09-01',
      subjectPrices: { Matemaatika: { lessonPriceCents: 3000, lessonMinutes: 60 } },
      subjectBilling: { Matemaatika: { billingMode: 'package', weeklyLessons: 1, chargeNoShow: true } },
      groupPrices: { 'Eesti keel': { lessonPriceCents: 3000, lessonMinutes: 120, weeklyLessons: 1 }, 'Inglise keel': { lessonPriceCents: 2000, lessonMinutes: 60 } },
      cashSubjects: ['Matemaatika'],
    });
    const values = planValuesWithGroupPrice(plan, { subject: 'Eesti keel', priceCents: 4000, minutes: 120 });
    expect(values).toMatchObject({ lessonPrice: '25.5', weeklyLessons: '2', lessonMinutes: 45, billingMode: 'advance', chargeNoShow: false, validFrom: '2026-09-01', cashSubjects: ['Matemaatika'] });
    expect(validateSubjectPrices(values.subjectPrices).prices).toEqual(plan.subjectPrices);
    expect(validateSubjectBilling(values.subjectBilling).billing).toEqual(plan.subjectBilling);
    expect(validateGroupPrices(values.groupPrices).prices).toEqual({
      'Eesti keel': { lessonPriceCents: 4000, lessonMinutes: 120, weeklyLessons: 1 },
      'Inglise keel': { lessonPriceCents: 2000, lessonMinutes: 60 },
    });
    expect(validateRevenuePlan(values)).toMatchObject({ valid: true, lessonPriceCents: 2550 });
  });
});

describe('weeklyGroupLessons', () => {
  it('the recurring lesson times, at least one', () => {
    expect(weeklyGroupLessons(group)).toBe(1);
    expect(weeklyGroupLessons({ lessons: [{ recurring: true }, { recurring: true }, { recurring: true, endDate: '2026-01-01' }] })).toBe(2);
    expect(weeklyGroupLessons({})).toBe(1);
  });
});
