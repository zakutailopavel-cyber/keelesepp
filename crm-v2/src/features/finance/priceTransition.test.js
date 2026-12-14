import { describe, expect, it } from 'vitest';
import {
  backupRows, defaultSelection, exportFileName, exportRows, EXPORT_HEADER, isOnList, listTarget, nextPlanFields, transitionRows, transitionSummary, transitionWorkbook,
} from './priceTransition.js';
import { DEFAULT_PRICE_LIST, planAt } from './priceList.js';

// invented cards only (the repository is public)
const card = (id, name, extra = {}) => ({ id, name, subject: 'Eesti keel', active: true, parentEmail: `${id}@example.com`, ...extra });
const plan = (id, extra = {}) => ({ id, studentId: id, studentName: id, lessonPriceCents: 2500, lessonMinutes: 60, weeklyLessons: 2, priceTerms: 'general', hourlyRateCents: 2500, discountReason: '', validFrom: '2026-09-01', priceHistory: [], updatedAt: '2026-12-01T10:00:00.000Z', ...extra });
const discount = (id, hourly, extra = {}) => plan(id, { lessonPriceCents: hourly, priceTerms: 'discount', hourlyRateCents: hourly, discountReason: 'Kaks last', ...extra });
const rowsOf = (students, plans, priceList = DEFAULT_PRICE_LIST) => transitionRows({ students, plans, priceList });
const one = (student, studentPlan) => rowsOf([student], studentPlan ? [studentPlan] : [])[0];
const codes = (row) => row.flags.map((flag) => flag.code);
const actor = { name: 'Admin', uid: 'admin-1' };
const NOW = '2026-12-13T12:00:00.000Z';

describe('transitionRows: who moves to the price list', () => {
  it('„Üldtingimused” moves to the list price of its level', () => {
    const row = one(card('a', 'Õpilane A', { level: 'B1' }), plan('a'));
    expect(row).toMatchObject({ status: 'apply', applicable: true, defaultSelected: true, needsDecision: false, currentKind: 'general', label: 'Õpilane A · B1' });
    expect(row.subjects).toEqual([expect.objectContaining({ subject: 'Eesti keel', level: 'B1', currentHourlyCents: 2500, newHourlyCents: 3000, rateKey: 'b1b2', main: true })]);
    expect(codes(row)).toEqual(['list']);
    // 2 lessons a week: (3000 − 2500) × 2 × 52 / 12
    expect(row.monthlyChangeCents).toBe(Math.round(6000 * 52 / 12) - Math.round(5000 * 52 / 12));
  });

  it('the old fixed discounts 20 / 15 / 12 end: the card moves to the list (also a legacy plan without terms)', () => {
    expect(one(card('a', 'A', { level: 'A2' }), discount('a', 2000))).toMatchObject({ status: 'apply', currentKind: 'discount' });
    expect(one(card('a', 'A', { level: 'A2' }), discount('a', 1200, { lessonMinutes: 45, lessonPriceCents: 900 }))).toMatchObject({ status: 'review', currentKind: 'discount' });
    const legacy = plan('a', { lessonPriceCents: 1500 }); delete legacy.priceTerms;
    expect(one(card('a', 'A', { level: 'A2' }), legacy)).toMatchObject({ status: 'apply', currentKind: 'discount' });
  });

  it('„Erihind” (an own rate) is never changed; without a reason it asks for a look', () => {
    const withReason = one(card('e', 'Õpilane E', { level: 'B2' }), discount('e', 1800, { discountReason: 'Kooli kulul' }));
    expect(withReason).toMatchObject({ status: 'special', applicable: false, needsDecision: false, monthlyChangeCents: 0, currentKind: 'special' });
    expect(withReason.flags.map((flag) => flag.label)).toEqual(['Erihind jääb']);
    const noReason = one(card('e', 'Õpilane E', { level: 'B2' }), discount('e', 1800, { discountReason: ' ' }));
    expect(noReason).toMatchObject({ status: 'special', applicable: false, needsDecision: true });
    expect(noReason.flags.map((flag) => flag.label)).toEqual(['Erihind jääb', 'Erihind põhjuseta — vaata üle']);
    // a plan from before price terms existed, at an own rate: an agreed price nobody wrote a reason for
    const legacy = plan('e', { lessonPriceCents: 2200 }); delete legacy.priceTerms;
    expect(one(card('e', 'E', { level: 'B2' }), legacy)).toMatchObject({ status: 'special', needsDecision: true });
    // stored as „Üldtingimused”: follows the list whatever its rate
    expect(one(card('e', 'E', { level: 'B2' }), plan('e', { lessonPriceCents: 2800 }))).toMatchObject({ status: 'apply' });
  });

  it('blockers: no level, a subject outside the list, no plan or no price', () => {
    const noLevel = one(card('d', 'Õpilane D'), plan('d'));
    expect(noLevel).toMatchObject({ status: 'blocked', applicable: false, needsDecision: true, label: 'Õpilane D · tase puudu', monthlyChangeCents: 0 });
    expect(noLevel.flags.map((flag) => flag.label)).toEqual(['lisa tase']);
    expect(noLevel.subjects[0]).toMatchObject({ newHourlyCents: 0, issue: 'level' });
    expect(one(card('v', 'V', { subject: 'Vene keel', level: 'A1' }), plan('v')).flags.map((flag) => flag.label)).toEqual(['aine pole hinnakirjas']);
    expect(one(card('n', 'N', { level: 'A2' }), null)).toMatchObject({ status: 'blocked', hasPlan: false, flags: [expect.objectContaining({ label: 'hind puudub' })] });
    expect(one(card('n', 'N', { level: 'A2' }), plan('n', { lessonPriceCents: 0 }))).toMatchObject({ status: 'blocked' });
    // a price that starts after the list does: not moved back
    expect(one(card('l', 'L', { level: 'B1' }), plan('l', { validFrom: '2027-02-01' }))).toMatchObject({ status: 'blocked', flags: [expect.objectContaining({ code: 'later' })] });
  });

  it('a rise of more than 10 €/h waits for a tick; exactly +10 does not', () => {
    const big = one(card('c', 'Õpilane C', { level: 'C1' }), discount('c', 1500));
    expect(big).toMatchObject({ status: 'review', applicable: true, defaultSelected: false, needsDecision: true });
    expect(big.flags.map((flag) => flag.label)).toEqual(['hinnakiri', '+20 € · vaata üle']);
    expect(one(card('c', 'C', { level: 'C1' }), plan('c'))).toMatchObject({ status: 'apply', defaultSelected: true });
    expect(one(card('c', 'C', { level: 'B1' }), discount('c', 2000)).status).toBe('apply');
  });

  it('„maksja puudu” is a warning: the price still applies', () => {
    const row = one({ id: 'm', name: 'Õpilane M', subject: 'Eesti keel', level: 'B1', active: true }, plan('m'));
    expect(row).toMatchObject({ status: 'apply', applicable: true, hasPayer: false });
    expect(codes(row)).toEqual(['list', 'payer']);
    expect(one({ id: 'm', name: 'M', level: 'B1', active: true, linkedParentId: 'p1' }, plan('m')).hasPayer).toBe(true);
  });

  it('already on the list from that date: not written', () => {
    const row = one(card('j', 'J', { level: 'B1' }), plan('j', { lessonPriceCents: 3000, hourlyRateCents: 3000, validFrom: '2027-01-01' }));
    expect(row).toMatchObject({ status: 'already', applicable: false, needsDecision: false, monthlyChangeCents: 0 });
    expect(row.flags.map((flag) => flag.label)).toEqual(['juba hinnakirjas']);
    // the same price but an older start date (A2 stays 25 €): written once, so the card is „hinnakirjast” from the date
    expect(one(card('j', 'J', { level: 'A2' }), plan('j'))).toMatchObject({ status: 'apply', monthlyChangeCents: 0 });
  });

  it('leaves out inactive and merged cards', () => {
    const rows = rowsOf([card('a', 'A', { level: 'A2' }), card('x', 'X', { active: false }), card('y', 'Y', { mergedIntoStudentId: 'a' })], [plan('a'), plan('x'), plan('y')]);
    expect(rows.map((row) => row.studentId)).toEqual(['a']);
  });
});

describe('several subjects and the payer’s multi-course discount', () => {
  const two = card('b', 'Õpilane B', {
    linkedParentId: 'p1',
    enrollments: [{ subject: 'Eesti keel', level: 'A2', active: true }, { subject: 'Matemaatika', level: '9. klass', active: true }, { subject: 'Inglise keel', level: 'A1', active: false }],
  });
  const twoPlan = discount('b', 2000, { subjectPrices: { Matemaatika: { lessonPriceCents: 1500, lessonMinutes: 45 }, 'Inglise keel': { lessonPriceCents: 1800, lessonMinutes: 60 } } });

  it('one card with two courses: −10 % on the list price (25 → 22,50)', () => {
    const row = one(two, twoPlan);
    expect(row).toMatchObject({ status: 'apply', payerCourses: 2, discountPercent: 10, label: 'Õpilane B · A2 + matem.' });
    expect(row.subjects.map((item) => [item.subject, item.currentHourlyCents, item.newHourlyCents, item.newNetHourlyCents])).toEqual([['Eesti keel', 2000, 2500, 2250], ['Matemaatika', 2000, 2500, 2250]]);
    expect(codes(row)).toEqual(['list', 'multi']);
    // forecast: the card's 2 lessons a week at 2500, less 10 %, against 2 × 2000 now
    const gross = Math.round(5000 * 52 / 12);
    expect(row.monthlyNewCents).toBe(gross - Math.round(gross * 10 / 100));
    expect(row.monthlyNowCents).toBe(Math.round(4000 * 52 / 12));
  });

  it('siblings share a payer: 3 courses → −20 %; „Erihind” counts as a course but gets no discount', () => {
    const sibling = card('s', 'Õpilane S', { level: 'B1', linkedParentId: 'p1' });
    const rows = rowsOf([two, sibling], [twoPlan, discount('s', 1800, { discountReason: 'Kooli kulul' })]);
    expect(rows.map((row) => [row.studentId, row.payerCourses, row.discountPercent, row.status])).toEqual([['b', 3, 20, 'apply'], ['s', 3, 0, 'special']]);
    expect(rows[0].subjects[0].newNetHourlyCents).toBe(2000);
    // a card without a payer account counts alone, even with the same e-mail
    const alone = rowsOf([card('a', 'A', { level: 'A2', parentEmail: 'x@example.com' }), card('c', 'C', { level: 'A2', parentEmail: 'x@example.com' })], [plan('a'), plan('c')]);
    expect(alone.map((row) => row.discountPercent)).toEqual([0, 0]);
  });

  it('nextPlanFields: every active further subject gets its list price at its own lesson length; the rest is kept', () => {
    const fields = nextPlanFields(one(two, twoPlan), twoPlan, DEFAULT_PRICE_LIST, actor, NOW);
    expect(fields.lessonPriceCents).toBe(2500);
    expect(fields.subjectPrices).toEqual({ Matemaatika: { lessonPriceCents: 1875, lessonMinutes: 45 }, 'Inglise keel': { lessonPriceCents: 1800, lessonMinutes: 60 } });
    expect(fields.priceHistory).toEqual([{ lessonPriceCents: 2000, lessonMinutes: 60, validFrom: '2026-09-01', validTo: '2027-01-01', priceTerms: 'discount', discountReason: 'Kaks last', subjectPrices: twoPlan.subjectPrices }]);
  });

  it('a further subject without its own price is written at the card’s lesson length', () => {
    const noOwn = discount('b', 2000, { lessonMinutes: 45, lessonPriceCents: 1500 });
    const row = one(two, noOwn);
    expect(row.subjects[1]).toMatchObject({ subject: 'Matemaatika', currentHourlyCents: 2000, lessonMinutes: 0 });
    expect(nextPlanFields(row, noOwn, DEFAULT_PRICE_LIST, actor, NOW)).toMatchObject({ lessonPriceCents: 1875, subjectPrices: { Matemaatika: { lessonPriceCents: 1875, lessonMinutes: 45 } } });
  });

  it('group prices are not touched', () => {
    const grouped = plan('g', { groupPrices: { 'Eesti keel': { lessonPriceCents: 1800, lessonMinutes: 90, weeklyLessons: 1 } } });
    const fields = nextPlanFields(one(card('g', 'G', { level: 'B1' }), grouped), grouped, DEFAULT_PRICE_LIST, actor, NOW);
    expect(fields).not.toHaveProperty('groupPrices');
    expect(fields).not.toHaveProperty('weeklyLessons');
    expect(fields).not.toHaveProperty('lessonMinutes');
  });
});

describe('nextPlanFields: whole cents and the kept old price', () => {
  it('45-minute lessons round like the invoices: 30 €/h → 22,50, 25 €/h → 18,75', () => {
    const b1 = plan('a', { lessonMinutes: 45, lessonPriceCents: 1875 });
    expect(nextPlanFields(one(card('a', 'A', { level: 'B1' }), b1), b1, DEFAULT_PRICE_LIST, actor, NOW).lessonPriceCents).toBe(2250);
    const a2 = discount('a', 2000, { lessonMinutes: 45, lessonPriceCents: 1500 });
    expect(nextPlanFields(one(card('a', 'A', { level: 'A2' }), a2), a2, DEFAULT_PRICE_LIST, actor, NOW).lessonPriceCents).toBe(1875);
    const c1 = plan('a', { lessonMinutes: 75, lessonPriceCents: 3125 });
    const fields = nextPlanFields(one(card('a', 'A', { level: 'C1' }), c1), c1, DEFAULT_PRICE_LIST, actor, NOW);
    expect(fields.lessonPriceCents).toBe(4375);
    expect(Number.isInteger(fields.lessonPriceCents) && Number.isInteger(fields.hourlyRateCents)).toBe(true);
  });

  it('writes the terms, the start date and who did it; December stays at the old price', () => {
    const stored = discount('a', 2000);
    const fields = nextPlanFields(one(card('a', 'A', { level: 'B1' }), stored), stored, DEFAULT_PRICE_LIST, actor, NOW);
    expect(fields).toEqual({
      lessonPriceCents: 3000, subjectPrices: {}, priceTerms: 'general', hourlyRateCents: 3000, discountReason: '',
      priceTermsChangedAt: NOW, priceTermsChangedBy: 'Admin', priceTermsChangedByUid: 'admin-1',
      validFrom: '2027-01-01',
      priceHistory: [{ lessonPriceCents: 2000, lessonMinutes: 60, validFrom: '2026-09-01', validTo: '2027-01-01', priceTerms: 'discount', discountReason: 'Kaks last' }],
      updatedAt: NOW, updatedBy: 'Admin', updatedByUid: 'admin-1',
    });
    const after = { ...stored, ...fields };
    expect(planAt(after, '2026-12-20')).toMatchObject({ lessonPriceCents: 2000, priceTerms: 'discount' });
    expect(planAt(after, '2027-01-04')).toMatchObject({ lessonPriceCents: 3000, priceTerms: 'general' });
    // and the written plan is „juba hinnakirjas”
    expect(one(card('a', 'A', { level: 'B1' }), after).status).toBe('already');
    expect(isOnList(after, listTarget(one(card('a', 'A', { level: 'B1' }), after).subjects, after, DEFAULT_PRICE_LIST), DEFAULT_PRICE_LIST)).toBe(true);
  });

  it('earlier history entries are kept', () => {
    const stored = plan('a', { priceHistory: [{ lessonPriceCents: 2200, lessonMinutes: 60, validFrom: '2026-01-01', validTo: '2026-09-01' }] });
    const fields = nextPlanFields(one(card('a', 'A', { level: 'C1' }), stored), stored, DEFAULT_PRICE_LIST, actor, NOW);
    expect(fields.priceHistory).toHaveLength(2);
    expect(fields.priceHistory[0]).toEqual(stored.priceHistory[0]);
  });
});

describe('summary and export', () => {
  const students = [
    card('a', 'Õpilane A', { level: 'B1' }),
    card('b', 'Õpilane B', { linkedParentId: 'p1', enrollments: [{ subject: 'Eesti keel', level: 'A2', active: true }, { subject: 'Matemaatika', level: '9. klass', active: true }] }),
    card('c', 'Õpilane C', { level: 'C1' }),
    card('d', 'Õpilane D'),
    card('e', 'Õpilane E', { level: 'B2' }),
  ];
  const plans = [plan('a', { weeklyLessons: 1.5 }), discount('b', 2000, { lessonMinutes: 45, lessonPriceCents: 1500, weeklyLessons: 3 }), discount('c', 1500), plan('d'), discount('e', 1800, { discountReason: '' })];
  const rows = rowsOf(students, plans);

  it('the totals are the sums of the rows, in whole cents', () => {
    const summary = transitionSummary(rows);
    expect(summary).toMatchObject({ students: 5, needsDecision: 3, toApply: 3 });
    expect(summary.monthlyChangeCents).toBe(rows.reduce((sum, row) => sum + row.monthlyChangeCents, 0));
    expect(rows.every((row) => Number.isInteger(row.monthlyChangeCents) && Number.isInteger(row.monthlyNewCents))).toBe(true);
    // only the ticked rows: the big jump (c) is not ticked from the start
    const selected = defaultSelection(rows);
    expect([...selected]).toEqual(['a', 'b']);
    const chosen = transitionSummary(rows, selected);
    expect(chosen.toApply).toBe(2);
    expect(chosen.monthlyChangeCents).toBe(rows.filter((row) => selected.has(row.studentId)).reduce((sum, row) => sum + row.monthlyChangeCents, 0));
  });

  it('exports one line per subject and the plans as a backup', () => {
    const lines = exportRows(rows);
    expect(lines[0]).toBe(EXPORT_HEADER);
    expect(lines).toHaveLength(1 + 6);
    expect(lines.every((line) => line.length === EXPORT_HEADER.length)).toBe(true);
    expect(lines[1]).toEqual(['Õpilane A', 'a', 'Eesti keel', 'B1', 25, 25, 60, 'üldtingimused', '', 30, 1, 0, 30, rows[0].monthlyChangeCents / 100, 'läheb hinnakirja', '']);
    expect(lines[2].slice(0, 13)).toEqual(['Õpilane B', 'b', 'Eesti keel', 'A2', 20, 15, 45, 'vana soodushind', 'Kaks last', 25, 2, 10, 22.5]);
    expect(lines[3][13]).toBe(''); // the card's monthly change stands once
    expect(lines[5].slice(9)).toEqual(['', 1, 0, '', 0, 'ei saa rakendada', 'lisa tase']);
    const monthColumn = lines.slice(1).reduce((sum, line) => sum + (Number(line[13]) || 0) * 100, 0);
    expect(Math.round(monthColumn)).toBe(transitionSummary(rows).monthlyChangeCents);

    const backup = backupRows(rows, plans);
    expect(backup).toHaveLength(6);
    expect(JSON.parse(backup[2][2])).toEqual(plans[1]);

    const xml = transitionWorkbook(rows, plans, DEFAULT_PRICE_LIST);
    expect(xml).toContain('<Worksheet ss:Name="Hinnad 1.01.2027">');
    expect(xml).toContain('<Worksheet ss:Name="Varukoopia">');
    expect(xml).toContain('<Data ss:Type="Number">22.5</Data>');
    expect(xml).toContain('&quot;lessonPriceCents&quot;:1500');
    expect(exportFileName(DEFAULT_PRICE_LIST)).toBe('hinnad-uleminek-2027-01-01.xls');
  });
});
