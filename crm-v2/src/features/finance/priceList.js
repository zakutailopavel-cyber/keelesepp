// Hinnakiri 2027 (owner 2026-12-13, docs/ACCOUNTING.md „Hinnakiri ja mitme kursuse soodustus”).
// One place for the school's hourly rates and the multi-course discount of one payer:
//   from 2027-01-01, € / 60 min: A1–A2 25 · B1–B2 30 · C1 35 · emakeel 35 · matemaatika 25 · inglise keel 25;
//   one payer with 2 courses −10 % on all, 3 or more −20 % on all (course = student × subject).
// The list lives in accountingSettings/priceList (written only by financeApi /price-list, admin); without a stored
// document the values below are in force, so the invoices work the owner's way before anybody saves anything.
//
// A plan (studentRevenuePlans) keeps storing the price it is billed at — the list only says what a card „hinnakirjast”
// should cost, and the discount is one extra line on the invoice. Every amount is whole cents; the discount of an
// invoice is rounded once: Math.round(base × percent / 100).
//
// The browser copy of functions/price-list-core.js (the server prices invoices with that file; its test
// price-list-core.test.js runs both files on the same cases). Keep the two files the same.

const PRICE_LIST_COLLECTION = 'accountingSettings';
const PRICE_LIST_ID = 'priceList';
const RATE_ROWS = [
  { key: 'a1a2', label: 'A1 · A2' },
  { key: 'b1b2', label: 'B1 · B2' },
  { key: 'c1', label: 'C1' },
  { key: 'emakeel', label: 'Emakeel' },
  { key: 'matemaatika', label: 'Matemaatika' },
  { key: 'inglise', label: 'Inglise keel' },
];
const DEFAULT_PRICE_LIST = {
  validFrom: '2027-01-01',
  rates: { a1a2: 2500, b1b2: 3000, c1: 3500, emakeel: 3500, matemaatika: 2500, inglise: 2500 },
  multiCourse: { two: 10, threePlus: 20 },
};
const DISCOUNT_LINE_TYPE = 'multi_course_discount';
const MAX_RATE_CENTS = 1000000;
const MAX_PERCENT = 90;
const HISTORY_MAX = 20;

const clean = (value) => String(value == null ? '' : value).trim();
const lower = (value) => clean(value).toLocaleLowerCase('et');
const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));
const wholeCents = (value) => Math.round(Number(value) || 0);

function versionOf(raw, fallback) {
  const source = raw && typeof raw === 'object' ? raw : {};
  const rates = {};
  RATE_ROWS.forEach(({ key }) => {
    const cents = wholeCents(source.rates && source.rates[key]);
    rates[key] = cents > 0 && cents <= MAX_RATE_CENTS ? cents : fallback.rates[key];
  });
  const percent = (value, base) => (Number.isInteger(Number(value)) && value !== null && value !== '' && Number(value) >= 0 && Number(value) <= MAX_PERCENT ? Number(value) : base);
  return {
    validFrom: isDate(source.validFrom) ? source.validFrom : fallback.validFrom,
    rates,
    multiCourse: {
      two: percent(source.multiCourse && source.multiCourse.two, fallback.multiCourse.two),
      threePlus: percent(source.multiCourse && source.multiCourse.threePlus, fallback.multiCourse.threePlus),
    },
  };
}

// the stored document (or nothing) → a complete list; a broken field falls back to the owner's decided value
function normalizePriceList(raw) {
  const list = versionOf(raw, DEFAULT_PRICE_LIST);
  const history = (raw && Array.isArray(raw.history) ? raw.history : [])
    .filter((item) => item && isDate(item.validFrom) && isDate(item.validTo))
    .map((item) => ({ ...versionOf(item, DEFAULT_PRICE_LIST), validTo: item.validTo }))
    .slice(-HISTORY_MAX);
  return { ...list, history };
}

// form values (cents and whole percents) → the list to store, or an error per field
function validatePriceList(values) {
  const source = values && typeof values === 'object' ? values : {};
  const errors = {};
  const rates = {};
  RATE_ROWS.forEach(({ key, label }) => {
    const cents = Number(source.rates && source.rates[key]);
    if (!Number.isInteger(cents) || cents <= 0 || cents > MAX_RATE_CENTS) errors[`rate:${key}`] = `${label}: sisesta tunnihind (üle 0 euro).`;
    else rates[key] = cents;
  });
  const multiCourse = {};
  [['two', '2 kursust'], ['threePlus', '3 ja rohkem']].forEach(([key, label]) => {
    const raw = source.multiCourse ? source.multiCourse[key] : undefined;
    const percent = Number(raw);
    if (raw === '' || raw === null || raw === undefined || !Number.isInteger(percent) || percent < 0 || percent > MAX_PERCENT) errors[`multi:${key}`] = `${label}: sisesta soodustus 0–${MAX_PERCENT} % (täisarv).`;
    else multiCourse[key] = percent;
  });
  if (!isDate(source.validFrom) || Number.isNaN(new Date(`${source.validFrom}T12:00:00Z`).getTime())) errors.validFrom = 'Vali kuupäev, millest hinnakiri kehtib.';
  return { valid: Object.keys(errors).length === 0, errors, list: { validFrom: source.validFrom, rates, multiCourse } };
}

// What to store when the admin saves: a new start date keeps the list it replaces in `history` (lessons before the new
// date keep the old discount); the same start date corrects the list in place.
function nextPriceListDoc(storedRaw, next) {
  if (!storedRaw) return { ...next, history: [] };
  const stored = normalizePriceList(storedRaw);
  if (stored.validFrom === next.validFrom) return { ...next, history: stored.history };
  const kept = { validFrom: stored.validFrom, validTo: next.validFrom, rates: stored.rates, multiCourse: stored.multiCourse };
  return { ...next, history: [...stored.history.filter((item) => item.validTo <= next.validFrom), kept].slice(-HISTORY_MAX) };
}

// the list in force on a date; null = no price list yet (before the first one starts: the old 25 € / 20 / 15 / 12 world)
function priceListAt(listRaw, date) {
  const list = listRaw && listRaw.rates && Array.isArray(listRaw.history) ? listRaw : normalizePriceList(listRaw);
  const day = String(date || '');
  if (day >= list.validFrom) return list;
  const earlier = list.history.filter((item) => item.validFrom <= day && day < item.validTo).pop();
  return earlier || null;
}

// which row of the list a course is priced by ('' = none: the level is missing, or the subject is not in the list)
function rateKeyFor(subject, level) {
  const name = lower(subject);
  const stage = lower(level);
  if (name.includes('emakeel') || stage.includes('emakeel')) return 'emakeel';
  if (name.includes('matemaatika')) return 'matemaatika';
  if (name.includes('inglise')) return 'inglise';
  if (name && !name.includes('eesti')) return '';
  const found = stage.match(/(a0|a1|a2|b1|b2|c1|c2)/);
  if (!found) return '';
  if (found[1].startsWith('a')) return 'a1a2';
  if (found[1].startsWith('b')) return 'b1b2';
  return 'c1';
}

// why a course has no list price: 'level' (Estonian without a level) | 'subject' (not in the list) | '' (it has one)
function rateIssue(subject, level) {
  if (rateKeyFor(subject, level)) return '';
  const name = lower(subject);
  return !name || name.includes('eesti') ? 'level' : 'subject';
}

function listHourlyCents(list, subject, level) {
  const key = rateKeyFor(subject, level);
  return key && list && list.rates ? wholeCents(list.rates[key]) : 0;
}

// price of one lesson of `minutes` at an hourly rate, whole cents (the same rounding as priceTerms.js)
function lessonCentsFromHourly(hourlyCents, minutes) {
  const length = Number(minutes) > 0 ? Number(minutes) : 60;
  return Math.round((Number(hourlyCents) || 0) * length / 60);
}

// ---- the plan as of a date („Kehtib alates”) ----
// A plan's price starts on plan.validFrom; what it replaced is in plan.priceHistory ({ lessonPriceCents, lessonMinutes,
// validFrom, validTo, subjectPrices?, priceTerms? }). A date before validFrom is billed by the history entry in force
// then (no entry reaching back that far → the oldest one; no history at all → the plan itself, as before).
function planAt(plan, date) {
  const day = String(date || '');
  if (!plan || !isDate(day) || !isDate(plan.validFrom) || day >= plan.validFrom) return plan;
  const history = (Array.isArray(plan.priceHistory) ? plan.priceHistory : [])
    .filter((item) => item && wholeCents(item.lessonPriceCents) > 0 && isDate(item.validTo) && item.validTo > day);
  if (!history.length) return plan;
  const entry = history.find((item) => String(item.validFrom || '') <= day) || history[0];
  const terms = entry.priceTerms ? { priceTerms: entry.priceTerms, discountReason: clean(entry.discountReason) } : {};
  return {
    ...plan,
    lessonPriceCents: wholeCents(entry.lessonPriceCents),
    lessonMinutes: Number(entry.lessonMinutes) || 60,
    ...(entry.subjectPrices && typeof entry.subjectPrices === 'object' ? { subjectPrices: entry.subjectPrices } : {}),
    ...terms,
    validFrom: clean(entry.validFrom),
    pricedAsOf: day,
  };
}

const monthEnd = (month) => {
  const [year, index] = String(month).slice(0, 7).split('-').map(Number);
  return `${String(month).slice(0, 7)}-${String(new Date(Date.UTC(year, index, 0)).getUTCDate()).padStart(2, '0')}`;
};
const previousMonth = (month) => {
  const [year, index] = String(month).slice(0, 7).split('-').map(Number);
  const date = new Date(Date.UTC(year, index - 2, 1));
  return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
};

// ---- multi-course discount ----
// who pays for a card: the linked parent account ('' = the learner pays alone)
const payerIdOf = (card) => clean(card && (card.linkedParentId || card.parentUid || card.guardianUid));
const cardCounts = (card) => Boolean(card) && card.active !== false && !card.mergedIntoStudentId && !card.mergedInto;

function subjectLabel(value) {
  const text = clean(value).replace(/\s+/g, ' ');
  if (!text) return 'Eesti keel';
  const low = text.toLocaleLowerCase('et');
  return low.charAt(0).toLocaleUpperCase('et') + low.slice(1);
}

// the courses of a card: its active subjects that are neither paused nor ended (group and individual of one subject = one)
function cardCourses(card) {
  if (!cardCounts(card)) return [];
  const list = Array.isArray(card.enrollments) && card.enrollments.length ? card.enrollments.filter(Boolean) : [{}];
  const subjects = list
    .filter((track) => track.active !== false && !['paused', 'ended'].includes(clean(track.status)))
    .map((track) => subjectLabel(track.subject || card.subject));
  return [...new Set(subjects)];
}

// the courses one payer pays for: the cards on the invoice plus every other card of the same parent account
// cards: [{ id, ...card }] → [{ studentId, studentName, subject }]
function payerCourses(invoiceCards, payerCards) {
  const seen = new Set();
  const courses = [];
  [...(invoiceCards || []), ...(payerCards || [])].forEach((card) => {
    cardCourses(card).forEach((subject) => {
      const key = `${card.id}|${subject}`;
      if (seen.has(key)) return;
      seen.add(key);
      courses.push({ studentId: card.id, studentName: clean(card.name), subject });
    });
  });
  return courses;
}

function multiCoursePercent(list, courseCount) {
  if (!list || !list.multiCourse) return 0;
  if (courseCount >= 3) return list.multiCourse.threePlus;
  if (courseCount === 2) return list.multiCourse.two;
  return 0;
}

// the discount of an invoice dated `date`: { courses, percent } (percent 0 = none; before the first list: none)
function multiCourseDiscount({ priceList, date, invoiceCards, payerCards }) {
  const list = priceListAt(priceList, date);
  const courses = payerCourses(invoiceCards, payerCards).length;
  return { courses, percent: list ? multiCoursePercent(list, courses) : 0 };
}

// only a card priced „hinnakirjast” gets the discount; „Erihind põhjusega” is already the agreed price (it still counts
// as a course of its payer). A plan saved before price terms existed has no terms: no discount until it is saved.
const planDiscountable = (plan) => Boolean(plan) && plan.priceTerms === 'general';

// the one rounding rule of the discount
function discountCents(baseCents, percent) {
  const base = wholeCents(baseCents);
  const share = Number(percent) || 0;
  if (base <= 0 || share <= 0) return 0;
  return Math.round(base * share / 100);
}

const discountLabel = (courses, percent) => `Mitme kursuse soodustus (${courses} kursust) −${percent} %`;

// the invoice line, or null when nothing comes off
function discountLine({ courses, percent, baseCents }) {
  const cents = discountCents(baseCents, percent);
  if (!cents) return null;
  return {
    type: DISCOUNT_LINE_TYPE,
    description: discountLabel(courses, percent),
    quantity: 1,
    unitPriceCents: -cents,
    amountCents: -cents,
    amount: -cents / 100,
    discountPercent: percent,
    discountCourses: courses,
    discountBaseCents: wholeCents(baseCents),
  };
}

// split a discount over the parts it was counted from, in whole cents, so the shares add up exactly
// (largest remainder; ties go to the earlier part)
function allocateCents(totalCents, weights) {
  const total = wholeCents(totalCents);
  const list = (weights || []).map((weight) => Math.max(0, wholeCents(weight)));
  const sum = list.reduce((all, weight) => all + weight, 0);
  if (!total || !sum) return list.map(() => 0);
  const exact = list.map((weight) => total * weight / sum);
  const shares = exact.map((value) => Math.floor(value));
  let left = total - shares.reduce((all, value) => all + value, 0);
  const order = exact.map((value, index) => ({ index, rest: value - Math.floor(value) })).sort((a, b) => b.rest - a.rest || a.index - b.index);
  for (let at = 0; left > 0 && at < order.length; at += 1, left -= 1) shares[order[at].index] += 1;
  return shares;
}

export {
  PRICE_LIST_COLLECTION, PRICE_LIST_ID, RATE_ROWS, DEFAULT_PRICE_LIST, DISCOUNT_LINE_TYPE, normalizePriceList, validatePriceList, nextPriceListDoc, priceListAt, rateKeyFor, rateIssue, listHourlyCents, lessonCentsFromHourly, planAt, monthEnd, previousMonth, payerIdOf, cardCourses, payerCourses, multiCoursePercent, multiCourseDiscount, planDiscountable, discountCents, discountLabel, discountLine, allocateCents,
};
