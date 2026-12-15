import { describe, expect, it } from 'vitest';
import { normalizePriceList } from './priceList.js';
import { monthlyBillingRows } from './monthlyBilling.js';
import { listTermsFor, lessonPricesFromTerms, priceTermsOf, validatePriceTerms, CUSTOM_RATE, GENERAL_RATE, SAME_RATE } from './priceTerms.js';
import { tokenDiscount, tokenRowState } from './tokenInvoiceRows.js';
import { nextPriceHistory } from '../../services/firebase/revenuePlans.js';

// Hinnakiri 2027 in the browser (the pure list rules are tested with the server copy: functions/price-list-core.test.js).
// Invented people only. January 2031 / 2027 calendars: lessons once a week.
const LIST = normalizePriceList(null);
const mari = { id: 'mari', name: 'Mari Kask', active: true, linkedParentId: 'p1', subject: 'Eesti keel', parentEmail: 'vanem@example.com', enrollments: [{ subject: 'Eesti keel', level: 'B1' }, { subject: 'Matemaatika', level: '9. klass' }] };
const jaan = { id: 'jaan', name: 'Jaan Kask', active: true, linkedParentId: 'p1', subject: 'Eesti keel', level: 'A2', parentEmail: 'vanem@example.com' };
const tiit = { id: 'tiit', name: 'Tiit Tamm', active: true, subject: 'Eesti keel', level: 'C1', email: 'tiit@example.com' };
// 2027: January has 4 Wednesdays (6, 13, 20, 27), 4 Thursdays (7, 14, 21, 28), 4 Tuesdays (5, 12, 19, 26)
const schedule = [
  { id: 'm-et', studentId: 'mari', recurring: true, day: 'Wed', startDate: '2026-09-02', time: '16:00', duration: 60, subject: 'Eesti keel' },
  { id: 'm-ma', studentId: 'mari', recurring: true, day: 'Thu', startDate: '2026-09-03', time: '16:00', duration: 60, subject: 'Matemaatika' },
  { id: 'j-et', studentId: 'jaan', recurring: true, day: 'Tue', startDate: '2026-09-01', time: '16:00', duration: 60, subject: 'Eesti keel' },
  { id: 't-et', studentId: 'tiit', recurring: true, day: 'Tue', startDate: '2026-09-01', time: '17:00', duration: 60, subject: 'Eesti keel' },
];
const history = (cents, more = {}) => [{ lessonPriceCents: cents, lessonMinutes: 60, validFrom: '2026-09-01', validTo: '2027-01-01', ...more }];
const plans = [
  { studentId: 'mari', lessonPriceCents: 3000, lessonMinutes: 60, billingMode: 'advance', priceTerms: 'general', validFrom: '2027-01-01', subjectPrices: { Matemaatika: { lessonPriceCents: 2500, lessonMinutes: 60 } }, priceHistory: history(2000, { priceTerms: 'discount', subjectPrices: { Matemaatika: { lessonPriceCents: 2000, lessonMinutes: 60 } } }) },
  { studentId: 'jaan', lessonPriceCents: 2500, lessonMinutes: 60, billingMode: 'advance', priceTerms: 'general', validFrom: '2027-01-01', priceHistory: history(2000, { priceTerms: 'discount' }) },
  { studentId: 'tiit', lessonPriceCents: 3500, lessonMinutes: 60, billingMode: 'advance', priceTerms: 'general', validFrom: '2027-01-01', priceHistory: history(2500) },
];
const rows = (month, extra = {}) => monthlyBillingRows({ month, students: [mari, jaan, tiit], plans, schedule, groups: [], lessons: [], invoices: [], priceList: LIST, ...extra });
const byId = (list, id) => list.find((row) => row.student.id === id);

describe('monthly rows under the price list', () => {
  it('January 2027: the new prices and the payer’s −20 % (3 courses); a lone learner gets none', () => {
    const january = rows('2027-01');
    const m = byId(january, 'mari');
    expect(m.subjectParts.map((part) => [part.subject, part.plannedUnits, part.priceCents])).toEqual([['Eesti keel', 4, 3000], ['Matemaatika', 4, 2500]]);
    expect(m.grossCents).toBe(22000);
    expect(m.discount).toEqual({ percent: 20, courses: 3, cents: 4400, baseCents: 22000 });
    expect(m.totalCents).toBe(17600);
    const j = byId(january, 'jaan');
    expect([j.grossCents, j.discount.cents, j.totalCents]).toEqual([10000, 2000, 8000]);
    const t = byId(january, 'tiit');
    expect(t.discount).toBeNull();
    expect(t.totalCents).toBe(4 * 3500);
    expect(t.grossCents).toBe(t.totalCents);
  });

  it('December 2026 is still the old price without a discount, whenever it is looked at', () => {
    const december = rows('2026-12');
    // December 2026: Wednesdays 2, 9, 16, 23, 30 · Thursdays 3, 10, 17, 24, 31 · Tuesdays 1, 8, 15, 22, 29
    const m = byId(december, 'mari');
    expect(m.subjectParts.map((part) => part.priceCents)).toEqual([2000, 2000]);
    expect(m.discount).toBeNull();
    expect(m.totalCents).toBe(10 * 2000);
    expect(byId(december, 'tiit').totalCents).toBe(5 * 2500);
  });

  it('an „Erihind” card counts as a course but is not discounted; without a list nothing changes', () => {
    const special = plans.map((plan) => (plan.studentId === 'jaan' ? { ...plan, lessonPriceCents: 1200, priceTerms: 'discount', discountReason: 'Kooli kulul pool' } : plan));
    const january = rows('2027-01', { plans: special });
    expect(byId(january, 'jaan').discount).toBeNull();
    expect(byId(january, 'jaan').totalCents).toBe(4800);
    expect(byId(january, 'mari').discount.percent).toBe(20);
    const plain = monthlyBillingRows({ month: '2027-01', students: [mari, jaan, tiit], plans, schedule, groups: [], lessons: [], invoices: [] });
    expect(plain.every((row) => row.discount === null && row.totalCents === row.grossCents)).toBe(true);
  });

  it('a paused course does not count', () => {
    const paused = { ...mari, enrollments: [{ subject: 'Eesti keel', level: 'B1' }, { subject: 'Matemaatika', level: '9. klass', status: 'paused' }] };
    const january = rows('2027-01', { students: [paused, jaan, tiit] });
    expect(byId(january, 'jaan').discount.percent).toBe(10);
  });
});

describe('price terms under the price list', () => {
  const termsFor = (validFrom, student = mari) => listTermsFor({ priceList: LIST, validFrom, student });
  it('before the list’s first day the old terms stand', () => {
    expect(termsFor('2026-12-31')).toBeNull();
    expect(termsFor('2027-01-01').rates).toEqual({ 'Eesti keel': 3000, Matemaatika: 2500 });
    expect(termsFor('2027-01-01').rows['Eesti keel']).toBe('B1 · B2');
  });

  it('„Hinnakirjast”: every subject at its own list rate', () => {
    const form = { priceTerms: 'general', lessonMinutes: '45', subjects: { Matemaatika: { hourlyRate: SAME_RATE, lessonMinutes: '60' } } };
    const terms = termsFor('2027-01-01');
    expect(validatePriceTerms(form, null, terms, 'Eesti keel').valid).toBe(true);
    expect(lessonPricesFromTerms(form, null, null, terms, 'Eesti keel')).toEqual({ lessonPriceCents: 2250, hourlyRateCents: 3000, subjectPrices: { Matemaatika: { lessonPriceCents: 2500, lessonMinutes: 60 } } });
    // without the list: the old 25 € for everything
    expect(lessonPricesFromTerms(form, null, null).hourlyRateCents).toBe(2500);
  });

  it('no level → no list price: the save is stopped with a clear reason', () => {
    const noLevel = { id: 'x', subject: 'Eesti keel' };
    const check = validatePriceTerms({ priceTerms: 'general', lessonMinutes: '60', subjects: {} }, null, termsFor('2027-01-01', noLevel), 'Eesti keel');
    expect(check.valid).toBe(false);
    expect(check.errors.hourlyRate).toMatch(/puudub tase/);
    const russian = { id: 'y', subject: 'Vene keel', level: 'A1' };
    expect(validatePriceTerms({ priceTerms: 'general', lessonMinutes: '60', subjects: {} }, null, termsFor('2027-01-01', russian), 'Vene keel').errors.hourlyRate).toMatch(/hinnakirjas ei ole/);
  });

  it('„Erihind”: an own rate with a reason; the fixed 20 / 15 / 12 are refused', () => {
    const terms = termsFor('2027-01-01');
    const special = { priceTerms: 'discount', hourlyRate: CUSTOM_RATE, customRate: '18,50', discountReason: 'Töötaja laps', lessonMinutes: '60', subjects: { Matemaatika: { hourlyRate: GENERAL_RATE, lessonMinutes: '60' } } };
    expect(validatePriceTerms(special, null, terms, 'Eesti keel').valid).toBe(true);
    expect(lessonPricesFromTerms(special, null, null, terms, 'Eesti keel')).toEqual({ lessonPriceCents: 1850, hourlyRateCents: 1850, subjectPrices: { Matemaatika: { lessonPriceCents: 2500, lessonMinutes: 60 } } });
    // an own rate above the list is allowed now (before the list it had to be under 25 €)
    expect(validatePriceTerms({ ...special, customRate: '40' }, null, terms, 'Eesti keel').valid).toBe(true);
    expect(validatePriceTerms({ ...special, customRate: '40' }, null).valid).toBe(false);
    expect(validatePriceTerms({ ...special, discountReason: ' ' }, null, terms, 'Eesti keel').errors.discountReason).toMatch(/erihinna põhjus/);
    const fixed = validatePriceTerms({ ...special, hourlyRate: '2000' }, null, terms, 'Eesti keel');
    expect(fixed.errors.hourlyRate).toMatch(/Soodushind 20 € \/ h lõpeb enne 01\.01\.2027/);
    expect(validatePriceTerms({ ...special, hourlyRate: '2000' }, null).valid).toBe(true);
  });

  it('a list card whose level changed stays a list card (the card shows the mismatch)', () => {
    const stored = { lessonPriceCents: 2500, lessonMinutes: 60, priceTerms: 'general', validFrom: '2027-01-01' };
    expect(priceTermsOf(stored, termsFor('2027-01-01')).priceTerms).toBe('general');
    // the old reading: a general plan off 25 € is shown as a discount
    expect(priceTermsOf({ ...stored, lessonPriceCents: 3000 }).priceTerms).toBe('discount');
  });
});

describe('lesson packages under the price list', () => {
  const cards = [mari, jaan, tiit];
  const state = (studentId, subject, lessons, today) => tokenRowState({ studentId, pickedSubject: subject, lessons }, { cards, plans, schoolSubjects: [], today });
  it('a package bought in January: the new price and the payer’s discount; in December the old price, none', () => {
    const january = [state('mari', 'Eesti keel', 8, '2027-01-04'), state('jaan', 'Eesti keel', 4, '2027-01-04')];
    expect(january.map((item) => item.priceCents)).toEqual([3000, 2500]);
    expect(tokenDiscount(january, { cards, priceList: LIST, today: '2027-01-04' })).toEqual({ percent: 20, courses: 3, cents: 6800, grossCents: 34000, totalCents: 27200 });
    const december = [state('mari', 'Eesti keel', 8, '2026-12-20')];
    expect(december[0].priceCents).toBe(2000);
    expect(tokenDiscount(december, { cards, priceList: LIST, today: '2026-12-20' }).cents).toBe(0);
    expect(tokenDiscount([state('tiit', 'Eesti keel', 4, '2027-01-04')], { cards, priceList: LIST, today: '2027-01-04' }).cents).toBe(0);
  });
});

describe('price history keeps what the invoices need', () => {
  it('a changed subject price starts a new entry that keeps the replaced subject prices', () => {
    const previous = { lessonPriceCents: 2500, lessonMinutes: 60, validFrom: '2026-09-01', priceTerms: 'general', subjectPrices: { Matemaatika: { lessonPriceCents: 2000, lessonMinutes: 60 } }, priceHistory: [] };
    const next = { lessonPriceCents: 2500, lessonMinutes: 60, validFrom: '2027-01-01', subjectPrices: { Matemaatika: { lessonPriceCents: 2500, lessonMinutes: 60 } } };
    expect(nextPriceHistory(previous, next)).toEqual([{ lessonPriceCents: 2500, lessonMinutes: 60, validFrom: '2026-09-01', validTo: '2027-01-01', priceTerms: 'general', subjectPrices: { Matemaatika: { lessonPriceCents: 2000, lessonMinutes: 60 } } }]);
    // nothing changed (or the form sent no subject prices): no new entry
    expect(nextPriceHistory(previous, { ...next, subjectPrices: previous.subjectPrices })).toEqual([]);
    expect(nextPriceHistory(previous, { lessonPriceCents: 2500, lessonMinutes: 60, validFrom: '2027-01-01' })).toEqual([]);
  });
});
