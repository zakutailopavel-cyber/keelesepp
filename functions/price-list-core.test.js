'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const core = require('./price-list-core');
const { monthlyInvoiceLines, withDiscount, discountFields } = require('./monthly-invoice-core');
const { monthlyPriced, combinedMonthlyRecord, combinedTokenRecord } = require('./combined-invoice-core');
const { tokenInvoiceParts } = require('./lesson-tokens-core');

// invented people only (the repository is public)
const LIST = core.normalizePriceList(null);
const parent = 'parent-kask';
const mari = { id: 'mari', name: 'Mari Kask', linkedParentId: parent, subject: 'Eesti keel', enrollments: [{ subject: 'Eesti keel', level: 'B1' }, { subject: 'Matemaatika', level: '9. klass' }] };
const jaan = { id: 'jaan', name: 'Jaan Kask', linkedParentId: parent, subject: 'Eesti keel', level: 'A2' };
const general = (cents, more = {}) => ({ lessonPriceCents: cents, lessonMinutes: 60, priceTerms: 'general', ...more });
const record = { invoiceNum: 'KS-2027-001', nowIso: '2027-01-02T08:00:00.000Z', actor: { decoded: { uid: 'admin' }, profile: {} }, requestId: 'r1', signature: 's' };

test('the owner’s list of 2026-12-13 is in force without a stored document', () => {
  assert.equal(LIST.validFrom, '2027-01-01');
  assert.deepEqual(LIST.rates, { a1a2: 2500, b1b2: 3000, c1: 3500, emakeel: 3500, matemaatika: 2500, inglise: 2500 });
  assert.deepEqual(LIST.multiCourse, { two: 10, threePlus: 20 });
  // a broken stored field falls back to the decided value, a good one is kept
  const stored = core.normalizePriceList({ validFrom: 'soon', rates: { b1b2: 3200, c1: -1 }, multiCourse: { two: 15, threePlus: 'x' } });
  assert.equal(stored.validFrom, '2027-01-01');
  assert.equal(stored.rates.b1b2, 3200);
  assert.equal(stored.rates.c1, 3500);
  assert.deepEqual(stored.multiCourse, { two: 15, threePlus: 20 });
});

test('a course is priced by its subject and level', () => {
  const rate = (subject, level) => core.listHourlyCents(LIST, subject, level);
  assert.equal(rate('Eesti keel', 'A1'), 2500);
  assert.equal(rate('Eesti keel', 'A2+'), 2500);
  assert.equal(rate('Eesti keel', 'B1.2'), 3000);
  assert.equal(rate('eesti keel', 'b2'), 3000);
  assert.equal(rate('Eesti keel', 'C1'), 3500);
  assert.equal(rate('Eesti keel', 'emakeel'), 3500);
  assert.equal(rate('Emakeel', ''), 3500);
  assert.equal(rate('Matemaatika', '9. klass'), 2500);
  assert.equal(rate('Inglise keel', 'B2'), 2500);
  // no level, or a subject the list does not name: no list price — the admin decides
  assert.equal(rate('Eesti keel', ''), 0);
  assert.equal(core.rateIssue('Eesti keel', ''), 'level');
  assert.equal(rate('Vene keel', 'A1'), 0);
  assert.equal(core.rateIssue('Vene keel', 'A1'), 'subject');
  assert.equal(core.rateIssue('Eesti keel', 'B1'), '');
  // 45 minutes of 30 € / h, whole cents
  assert.equal(core.lessonCentsFromHourly(3000, 45), 2250);
  assert.equal(core.lessonCentsFromHourly(2500, 45), 1875);
});

test('validatePriceList: whole cents and whole percents only', () => {
  const ok = core.validatePriceList({ validFrom: '2027-01-01', rates: LIST.rates, multiCourse: { two: 10, threePlus: 20 } });
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.list, { validFrom: '2027-01-01', rates: LIST.rates, multiCourse: { two: 10, threePlus: 20 } });
  const bad = core.validatePriceList({ validFrom: '2027-13-40', rates: { ...LIST.rates, c1: 0, a1a2: 25.5 }, multiCourse: { two: '', threePlus: 95 } });
  assert.equal(bad.valid, false);
  assert.deepEqual(Object.keys(bad.errors).sort(), ['multi:threePlus', 'multi:two', 'rate:a1a2', 'rate:c1', 'validFrom']);
});

test('a new start date keeps the replaced list; the list in force is found by date', () => {
  const first = core.nextPriceListDoc(null, { validFrom: '2027-01-01', rates: LIST.rates, multiCourse: LIST.multiCourse });
  assert.deepEqual(first.history, []);
  // the same start date: corrected in place
  const fixed = core.nextPriceListDoc(first, { ...first, rates: { ...LIST.rates, c1: 3600 } });
  assert.deepEqual(fixed.history, []);
  const second = core.nextPriceListDoc(fixed, { validFrom: '2028-01-01', rates: { ...LIST.rates, b1b2: 3200 }, multiCourse: { two: 5, threePlus: 15 } });
  assert.equal(second.history.length, 1);
  assert.equal(second.history[0].validTo, '2028-01-01');
  assert.equal(core.priceListAt(second, '2026-12-31'), null);
  assert.equal(core.priceListAt(second, '2027-06-30').rates.c1, 3600);
  assert.equal(core.priceListAt(second, '2027-06-30').multiCourse.two, 10);
  assert.equal(core.priceListAt(second, '2028-01-01').multiCourse.two, 5);
});

test('planAt: lessons before „Kehtib alates” keep the old price', () => {
  const plan = {
    lessonPriceCents: 3000, lessonMinutes: 60, priceTerms: 'general', validFrom: '2027-01-01', subjectPrices: { Matemaatika: { lessonPriceCents: 2500, lessonMinutes: 60 } },
    priceHistory: [
      { lessonPriceCents: 1500, lessonMinutes: 60, validFrom: '2026-01-10', validTo: '2026-09-01' },
      { lessonPriceCents: 2000, lessonMinutes: 60, validFrom: '2026-09-01', validTo: '2027-01-01', priceTerms: 'discount', discountReason: 'Varasem kokkulepe', subjectPrices: { Matemaatika: { lessonPriceCents: 1800, lessonMinutes: 60 } } },
    ],
  };
  assert.equal(core.planAt(plan, '2027-01-01'), plan);
  assert.equal(core.planAt(plan, '2027-03-31'), plan);
  const december = core.planAt(plan, '2026-12-31');
  assert.equal(december.lessonPriceCents, 2000);
  assert.equal(december.priceTerms, 'discount');
  assert.equal(december.subjectPrices.Matemaatika.lessonPriceCents, 1800);
  assert.equal(core.planAt(plan, '2026-05-15').lessonPriceCents, 1500);
  // before the oldest known price: the oldest one; an old entry without subject prices keeps the plan's
  const old = core.planAt(plan, '2025-12-31');
  assert.equal(old.lessonPriceCents, 1500);
  assert.equal(old.subjectPrices.Matemaatika.lessonPriceCents, 2500);
  // a plan without history, without a date or already in force is returned as it is (existing plans bill as before)
  const plain = { lessonPriceCents: 2500, lessonMinutes: 60, validFrom: '2027-01-01' };
  assert.equal(core.planAt(plain, '2026-12-31'), plain);
  const noDate = { lessonPriceCents: 2500, priceHistory: plan.priceHistory };
  assert.equal(core.planAt(noDate, '2026-12-31'), noDate);
  assert.equal(core.planAt(null, '2026-12-31'), null);
  assert.equal(core.monthEnd('2027-02'), '2027-02-28');
  assert.equal(core.monthEnd('2028-02'), '2028-02-29');
  assert.equal(core.previousMonth('2027-01'), '2026-12');
});

test('courses of one payer: student × subject; paused, ended and inactive do not count', () => {
  assert.deepEqual(core.cardCourses(mari), ['Eesti keel', 'Matemaatika']);
  assert.deepEqual(core.cardCourses(jaan), ['Eesti keel']);
  assert.deepEqual(core.cardCourses({ ...jaan, active: false }), []);
  assert.deepEqual(core.cardCourses({ ...jaan, mergedIntoStudentId: 'x' }), []);
  assert.deepEqual(core.cardCourses({ id: 'a', enrollments: [{ subject: 'Eesti keel', status: 'paused' }, { subject: 'inglise  Keel' }, { subject: 'Matemaatika', active: false }, { subject: 'Inglise keel', format: 'group' }] }), ['Inglise keel']);
  // the invoice's own card is counted once even when the payer's list has it too
  assert.equal(core.payerCourses([mari], [mari, jaan]).length, 3);
  const at = (date, invoiceCards, payerCards) => core.multiCourseDiscount({ priceList: LIST, date, invoiceCards, payerCards });
  assert.deepEqual(at('2027-01-31', [mari], [mari, jaan]), { courses: 3, percent: 20 });
  assert.deepEqual(at('2027-01-31', [jaan], [jaan]), { courses: 1, percent: 0 });
  assert.deepEqual(at('2027-01-31', [mari], []), { courses: 2, percent: 10 });
  assert.deepEqual(at('2027-01-31', [jaan], [jaan, { ...mari, enrollments: [{ subject: 'Eesti keel' }] }]), { courses: 2, percent: 10 });
  // before the list starts: nothing
  assert.deepEqual(at('2026-12-31', [mari], [mari, jaan]), { courses: 3, percent: 0 });
  assert.equal(core.payerIdOf(mari), parent);
  assert.equal(core.payerIdOf({ name: 'Täiskasvanu' }), '');
});

test('the discount is rounded once per invoice and its shares add up', () => {
  assert.equal(core.discountCents(44000, 20), 8800);
  assert.equal(core.discountCents(1875, 10), 188); // 187,5 → 188
  assert.equal(core.discountCents(1874, 10), 187);
  assert.equal(core.discountCents(0, 20), 0);
  assert.equal(core.discountCents(-500, 20), 0);
  assert.equal(core.discountCents(5000, 0), 0);
  assert.equal(core.discountLine({ courses: 1, percent: 0, baseCents: 5000 }), null);
  const line = core.discountLine({ courses: 3, percent: 20, baseCents: 44000 });
  assert.equal(line.description, 'Mitme kursuse soodustus (3 kursust) −20 %');
  assert.equal(line.amountCents, -8800);
  assert.equal(line.type, 'multi_course_discount');
  assert.deepEqual(core.allocateCents(8800, [24000, 10000, 10000]), [4800, 2000, 2000]);
  assert.deepEqual(core.allocateCents(188, [625, 625, 625]), [63, 63, 62]);
  assert.deepEqual(core.allocateCents(188, [625, 0, 1250]), [63, 0, 125]);
  assert.deepEqual(core.allocateCents(0, [1, 2]), [0, 0]);
  for (const [total, weights] of [[101, [1, 1, 1]], [999, [7, 13, 5, 0]], [1, [3, 3]]]) {
    assert.equal(core.allocateCents(total, weights).reduce((sum, cents) => sum + cents, 0), total);
  }
});

test('the January invoice of the mockup: 240 + 100 + 100 − 20 % = 352,00', () => {
  const invoice = combinedMonthlyRecord({
    ...record, month: '2027-01', due: '2027-01-10', priceList: LIST, payerCards: [mari, jaan],
    parts: [
      { card: mari, plan: general(3000, { subjectPrices: { Matemaatika: { lessonPriceCents: 2500, lessonMinutes: 60 } } }), subject: 'Eesti keel', plannedUnits: 8, correctionUnits: 0 },
      { card: mari, plan: general(3000, { subjectPrices: { Matemaatika: { lessonPriceCents: 2500, lessonMinutes: 60 } } }), subject: 'Matemaatika', plannedUnits: 4, correctionUnits: 0 },
      { card: jaan, plan: general(2500), subject: 'Eesti keel', plannedUnits: 4, correctionUnits: 0 },
    ],
  });
  assert.equal(invoice.amountCents, 35200);
  assert.equal(invoice.balanceDueCents, 35200);
  assert.equal(invoice.grossAmountCents, 44000);
  assert.equal(invoice.discountCents, 8800);
  assert.equal(invoice.discountPercent, 20);
  assert.equal(invoice.discountCourses, 3);
  assert.equal(invoice.lines.length, 4);
  assert.equal(invoice.lines[3].description, 'Mitme kursuse soodustus (3 kursust) −20 %');
  assert.equal(invoice.lines[3].amountCents, -8800);
  assert.equal(invoice.lines.reduce((sum, line) => sum + line.amountCents, 0), invoice.amountCents);
  // every card's part is what it really pays; the parts add up to the invoice
  assert.deepEqual(invoice.cardParts.map((part) => [part.grossCents, part.discountCents, part.amountCents]), [[24000, 4800, 19200], [10000, 2000, 8000], [10000, 2000, 8000]]);
  assert.equal(invoice.cardParts.reduce((sum, part) => sum + part.amountCents, 0), invoice.amountCents);
});

test('„Erihind” counts as a course but is not discounted; a plan without terms gets no discount', () => {
  const invoice = combinedMonthlyRecord({
    ...record, month: '2027-01', due: '2027-01-10', priceList: LIST, payerCards: [mari, jaan],
    parts: [
      { card: mari, plan: general(3000), plannedUnits: 8, correctionUnits: 0 },
      { card: jaan, plan: { lessonPriceCents: 1200, lessonMinutes: 60, priceTerms: 'discount', discountReason: 'Kooli kulul pool' }, plannedUnits: 4, correctionUnits: 0 },
    ],
  });
  // 3 courses → 20 %, counted only from the list-priced 240,00
  assert.equal(invoice.discountCents, 4800);
  assert.equal(invoice.amountCents, 24000 + 4800 - 4800);
  assert.deepEqual(invoice.cardParts.map((part) => part.amountCents), [19200, 4800]);
  assert.equal(invoice.cardParts[1].discountCents, undefined);
  const legacy = combinedMonthlyRecord({
    ...record, month: '2027-01', due: '2027-01-10', priceList: LIST, payerCards: [mari, jaan],
    parts: [{ card: mari, plan: { lessonPriceCents: 2500 }, plannedUnits: 4, correctionUnits: 0 }, { card: jaan, plan: { lessonPriceCents: 2500 }, plannedUnits: 4, correctionUnits: 0 }],
  });
  assert.equal(legacy.amountCents, 20000);
  assert.equal(legacy.discountCents, undefined);
  assert.equal(legacy.lines.length, 2);
});

test('December is billed the old way whenever its invoice is made', () => {
  // the plan was switched to the 2027 price (starts 1 January); December is billed „Pärast toimunud tunde” in January
  const plan = general(3000, { validFrom: '2027-01-01', priceHistory: [{ lessonPriceCents: 2000, lessonMinutes: 60, validFrom: '2026-09-01', validTo: '2027-01-01', priceTerms: 'discount', discountReason: 'Varasem kokkulepe' }] });
  const december = monthlyPriced({ input: { month: '2026-12', plannedUnits: 8, correctionUnits: 0 }, plan, priceList: LIST });
  assert.equal(december.priceCents, 2000);
  assert.equal(december.amountCents, 16000);
  assert.equal(december.discountBaseCents, 0);
  // January: the new price; December's difference (one lesson not held) comes off at December's price, undiscounted
  const january = monthlyPriced({ input: { month: '2027-01', plannedUnits: 8, correctionUnits: -1, correctionNote: '1 ette teatatud puudumist' }, plan, priceList: LIST });
  assert.equal(january.priceCents, 3000);
  assert.deepEqual(january.lines.map((line) => [line.unitPriceCents, line.amountCents]), [[3000, 24000], [2000, -2000]]);
  assert.equal(january.amountCents, 22000);
  assert.equal(january.discountBaseCents, 24000);
  const invoice = withDiscount(january, { courses: 2, percent: 10 });
  assert.equal(invoice.amountCents, 22000 - 2400);
  assert.deepEqual(discountFields(invoice), { grossAmountCents: 22000, discountPercent: 10, discountCourses: 2, discountCents: 2400 });
  // February: January's difference is discounted like January was
  const february = monthlyPriced({ input: { month: '2027-02', plannedUnits: 8, correctionUnits: -1 }, plan, priceList: LIST });
  assert.equal(february.discountBaseCents, 24000 - 3000);
  // a subject's own price follows the date too
  const two = general(3000, { validFrom: '2027-01-01', subjectPrices: { Matemaatika: { lessonPriceCents: 2500, lessonMinutes: 60 } }, priceHistory: [{ lessonPriceCents: 2000, lessonMinutes: 60, validFrom: '', validTo: '2027-01-01', subjectPrices: { Matemaatika: { lessonPriceCents: 1500, lessonMinutes: 60 } } }] });
  assert.equal(monthlyPriced({ input: { month: '2026-12', plannedUnits: 4, correctionUnits: 0 }, plan: two, subject: 'Matemaatika', priceList: LIST }).priceCents, 1500);
  assert.equal(monthlyPriced({ input: { month: '2027-01', plannedUnits: 4, correctionUnits: 0 }, plan: two, subject: 'Matemaatika', priceList: LIST }).priceCents, 2500);
});

test('an invoice without a discount is exactly the invoice as before', () => {
  const plain = monthlyInvoiceLines({ month: '2026-11', plannedUnits: 8, correctionUnits: -1, correctionNote: '' }, { lessonPriceCents: 2500, lessonMinutes: 60 });
  const dated = monthlyPriced({ input: { month: '2026-11', plannedUnits: 8, correctionUnits: -1, correctionNote: '' }, plan: { lessonPriceCents: 2500, lessonMinutes: 60 }, priceList: LIST });
  assert.deepEqual(dated.lines, plain.lines);
  assert.equal(dated.amountCents, plain.amountCents);
  assert.equal(withDiscount(dated, { courses: 3, percent: 20 }), dated);
  assert.deepEqual(discountFields(dated), {});
  assert.equal(withDiscount({ ...dated, discountBaseCents: dated.amountCents }, { courses: 1, percent: 0 }).lines.length, 2);
});

test('a family lesson package: one discount line, each package keeps the price really paid', () => {
  const invoice = combinedTokenRecord({
    ...record, due: '2027-01-10', priceList: LIST, payerCards: [mari, jaan], today: '2027-01-02',
    parts: [{ card: mari, plan: general(3000), subject: 'Eesti keel', lessons: 8 }, { card: jaan, plan: general(2500), subject: 'Eesti keel', lessons: 4 }],
  });
  assert.equal(invoice.grossAmountCents, 34000);
  assert.equal(invoice.discountCents, 6800);
  assert.equal(invoice.amountCents, 27200);
  assert.equal(invoice.tokenCredits, 12);
  const parts = tokenInvoiceParts('inv1', invoice);
  assert.deepEqual(parts.map((part) => [part.tokenCredits, part.amountCents, part.priceCents]), [[8, 19200, 2400], [4, 8000, 2000]]);
  // bought in December (before the list starts): the old price, no discount
  const early = combinedTokenRecord({
    ...record, due: '2026-12-20', priceList: LIST, payerCards: [mari, jaan], today: '2026-12-15',
    parts: [{ card: mari, plan: general(3000, { validFrom: '2027-01-01', priceHistory: [{ lessonPriceCents: 2500, lessonMinutes: 60, validFrom: '', validTo: '2027-01-01' }] }), subject: 'Eesti keel', lessons: 8 }, { card: jaan, plan: general(2500), subject: 'Eesti keel', lessons: 4 }],
  });
  assert.equal(early.amountCents, 8 * 2500 + 4 * 2500);
  assert.equal(early.discountCents, undefined);
});

test('the browser copy (crm-v2 finance/priceList.js) gives the same answers', async () => {
  const client = await import(pathToFileURL(path.join(__dirname, '../crm-v2/src/features/finance/priceList.js')).href);
  assert.deepEqual(Object.keys(client).sort(), Object.keys(core).sort());
  assert.deepEqual(client.DEFAULT_PRICE_LIST, core.DEFAULT_PRICE_LIST);
  assert.deepEqual(client.RATE_ROWS, core.RATE_ROWS);
  const plan = general(3000, { validFrom: '2027-01-01', priceHistory: [{ lessonPriceCents: 2000, lessonMinutes: 45, validFrom: '2026-09-01', validTo: '2027-01-01' }] });
  const cases = [
    (lib) => lib.normalizePriceList({ rates: { c1: 3600 }, history: [{ validFrom: '2026-01-01', validTo: '2027-01-01', rates: { c1: 3000 } }] }),
    (lib) => lib.validatePriceList({ validFrom: '2027-01-01', rates: lib.DEFAULT_PRICE_LIST.rates, multiCourse: { two: 10, threePlus: 20 } }),
    (lib) => ['A1', 'B2', 'C1', '', 'emakeel'].map((level) => [lib.rateKeyFor('Eesti keel', level), lib.rateIssue('Eesti keel', level), lib.listHourlyCents(lib.normalizePriceList(null), 'Eesti keel', level)]),
    (lib) => [lib.rateKeyFor('Matemaatika', ''), lib.rateKeyFor('Inglise keel', 'B1'), lib.rateKeyFor('Vene keel', 'B1')],
    (lib) => [lib.planAt(plan, '2026-12-31'), lib.planAt(plan, '2027-01-01')],
    (lib) => lib.payerCourses([mari], [mari, jaan]),
    (lib) => lib.multiCourseDiscount({ priceList: lib.normalizePriceList(null), date: '2027-01-31', invoiceCards: [mari], payerCards: [mari, jaan] }),
    (lib) => [lib.discountCents(1875, 10), lib.discountLine({ courses: 2, percent: 10, baseCents: 1875 }), lib.allocateCents(188, [625, 625, 625])],
    (lib) => [lib.planDiscountable(plan), lib.planDiscountable({ priceTerms: 'discount' }), lib.planDiscountable({}), lib.lessonCentsFromHourly(3500, 90)],
  ];
  for (const run of cases) assert.deepEqual(JSON.parse(JSON.stringify(run(client))), JSON.parse(JSON.stringify(run(core))));
});
