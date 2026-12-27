import { groupCalendarEvents, occurrencesForDates, toIsoDate } from '../calendar/calendarView.js';
import { itemSubject, mainSubject, subjectName, subjectsOf } from '../students/subjects.js';
import { cardPayerEmail, firstEmail, linkedParentIds } from './invoicePayer.js';
import { cardBillingMode, cardMonthlyMode, hasSubjectBilling, subjectBilling } from './subjectBilling.js';
import { formatOf, groupSubjects, lessonFormat, planForFormat, subjectFormatLabel } from '../students/directionFormat.js';
import { defaultDueFor, dueDayFor, LEGACY_DUE_DAY } from './dueDay.js';
import { discountCents, monthEnd, multiCourseDiscount, payerIdOf, planAt, planDiscountable, priceListAt } from './priceList.js';

// Finance v2 §2: one invoice per student per month for the lessons planned in the calendar.
// "current": invoiced at the start of the month. "advance": invoiced the month before. Both are due by the 10th (owner 2026-11-01);
// from January 2027 by the 5th (owner 2026-12-02, ./dueDay.js).
// The card keeps a balance of invoiced lessons: a held lesson takes one, and what the earlier invoices paid beyond the lessons
// held (lessons not held, notified absences, waived no-shows) or lessons held beyond them comes on the next invoice as a
// correction line, so the client never pays for a lesson twice.

// the legacy day (months before 2027-01); the day of a month is dueDayFor(month)
export const PAYMENT_DUE_DAY = LEGACY_DUE_DAY;

const round2 = (value) => Math.round(value * 100) / 100;

export function monthDates(month) {
  const [year, index] = month.split('-').map(Number);
  const days = new Date(year, index, 0).getDate();
  return Array.from({ length: days }, (_, day) => toIsoDate(new Date(year, index - 1, day + 1, 12)));
}

export function shiftMonth(month, amount) {
  const [year, index] = month.split('-').map(Number);
  const date = new Date(year, index - 1 + amount, 1, 12);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

// the month to bill by default: this month until its due day (10th, from 2027-01 the 5th), afterwards next month
export function currentMonth(today = new Date()) {
  return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
}

export function defaultBillingMonth(today = new Date()) {
  const month = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  return today.getDate() <= dueDayFor(month) ? month : shiftMonth(month, 1);
}

export function defaultDue(month, mode) {
  return defaultDueFor(mode === 'actual' ? shiftMonth(month, 1) : month);
}

// lesson length in plan units (a 90 min lesson on a 60 min price = 1.5)
const unitsOf = (minutes, plan) => (Number(minutes) || plan.lessonMinutes || 60) / (plan.lessonMinutes || 60);

// „Makstud sularahas” (owner 2026-11-10): the teacher took cash for this lesson — the server's flag on the lesson
// record (functions cash-core lessonCashFlag; only financeApi writes it). Undoing the cash mark removes it.
export const isCashPaid = (lesson = {}) => Boolean(lesson.cashPaid && lesson.cashPaid.receiptId);

export function isChargeable(lesson, plan) {
  // paid in cash: held, the teacher's hour counts, never charged on an invoice (like a lesson not held)
  if (isCashPaid(lesson)) return false;
  // „Kooli kulul”: held, the teacher's hour counts, the student is not charged (owner 2026-10-19)
  if (lesson.status === 'Toimunud') return lesson.billingStatus !== 'school_covered';
  if (lesson.status === 'Puudus_eta') return plan.chargeNoShow !== false && !lesson.billingWaived;
  return false;
}

// a card's invoice for a month: its own, or its part of a combined invoice (several cards of one payer) — then the
// part's units, so next month's difference is counted per card
// with a subject (a card with several): only that subject's part; an invoice from before subjects is the main one's
// cancelled or fully credited („Krediteeritud”, or replaced by a corrected invoice): it bills nothing, so the month is
// open again (Fable Д4; the same rule as functions/finance-core.js invoiceIsVoidOrCredited). A corrected invoice's
// replacement keeps the planMonth and is the month's invoice. A partially credited invoice still bills the month.
export function invoiceBillsNothing(invoice = {}) {
  return invoice.status === 'Tühistatud' || invoice.status === 'Krediteeritud'
    || ['fully_credited', 'corrected'].includes(invoice.correctionStatus);
}

// format ('individual' | 'group', a subject split by „Õppesuunad: individuaalne / grupp”): only that direction's
// part; an invoice or part without a format is individual (every invoice made before 2026-11-18)
function invoiceForCard(invoices, studentId, forMonth, subject = '', main = '', format = '') {
  const found = invoices.find((invoice) => invoice.planMonth === forMonth && !invoiceBillsNothing(invoice)
    && (invoice.studentId === studentId || (Array.isArray(invoice.studentIds) && invoice.studentIds.includes(studentId))));
  if (!found) return found;
  const sameFormat = (item) => !format || formatOf(item.format) === format;
  if (subject) {
    if (!found.combined) return (subjectName(found.subject) === subject || (!found.subject && subject === main)) && sameFormat(found) ? found : null;
    const parts = (found.cardParts || []).filter((item) => item.studentId === studentId && sameFormat(item));
    const part = parts.find((item) => subjectName(item.subject) === subject) || (subject === main ? parts.find((item) => !item.subject) : null);
    return part ? { ...found, plannedUnits: part.plannedUnits || 0, correctionUnits: part.correctionUnits || 0, amountCents: part.amountCents ?? found.amountCents, partOfCombined: true } : null;
  }
  if (!found.combined) return found;
  const part = (found.cardParts || []).find((item) => item.studentId === studentId) || {};
  return { ...found, plannedUnits: part.plannedUnits || 0, correctionUnits: part.correctionUnits || 0, amountCents: part.amountCents ?? found.amountCents, partOfCombined: true };
}

// The lessons a card's monthly invoices paid for, from its first one through `upto`, against the lessons held (owner 2026-11-01:
// a held lesson is minus one, the admin sees what is left). Invoices before the monthly flow record no lesson count, so the
// balance starts at the first monthly invoice; a correction on that first one spent lessons paid before it, so it adds nothing.
// A month without an invoice (holiday, or the correction covered it) keeps the balance. Lessons of the calendar not marked
// yet (`expected`) are not taken off the next invoice: a teacher who has not marked a lesson must not make it free.
// null: no monthly invoice yet.
// format + groupStart (a subject split by format): the direction's own lessons. A group lesson before groupStart (the
// first month with a group line for the subject) was paid by the subject's old invoices, so it counts as individual.
function lessonBalance({ student, plan, invoices, lessons, events, upto, subject = '', main = '', format = '', groupStart = '' }) {
  const belongs = (item) => (!subject || (itemSubject(item, student) || main) === subject) && (!format || directionFormatOf(item, groupStart) === format);
  const months = [...new Set(invoices
    .filter((invoice) => invoice.planMonth && invoice.planMonth <= upto && (invoice.studentId === student.id || (invoice.studentIds || []).includes(student.id)))
    .map((invoice) => invoice.planMonth))].sort();
  let start = '';
  let paid = 0;
  months.forEach((month) => {
    const invoice = invoiceForCard(invoices, student.id, month, subject, main, format);
    if (!invoice) return;
    paid += (Number(invoice.plannedUnits) || 0) + (start ? Number(invoice.correctionUnits) || 0 : 0);
    if (!start) start = month;
  });
  if (!start) return null;
  // „Lõpeta õpe” (docs/ACCOUNTING.md „Õppe lõpetamine”): lessons credited back to the family are no longer paid
  invoices.filter((invoice) => invoice.planMonth && invoice.planMonth >= start && invoice.planMonth <= upto).forEach((invoice) => {
    (invoice.leaveCredits || []).forEach((credit) => {
      if (credit?.studentId === student.id && (!subject || !credit.subject || credit.subject === subject)) paid -= Number(credit.lessons) || 0;
    });
  });
  const dates = [];
  for (let month = start; month <= upto; month = shiftMonth(month, 1)) dates.push(...monthDates(month));
  const own = lessons.filter((lesson) => lesson.studentId === student.id);
  const inRange = own.filter((lesson) => String(lesson.date || '') >= dates[0] && String(lesson.date || '') <= dates[dates.length - 1] && belongs(lesson));
  const used = inRange.filter((lesson) => isChargeable(lesson, plan)).reduce((sum, lesson) => sum + unitsOf(lesson.duration, plan), 0);
  const marked = new Set();
  own.forEach((lesson) => {
    if (lesson.scheduleId && (lesson.occurrenceDate || lesson.date)) marked.add(`${lesson.scheduleId}:${lesson.occurrenceDate || lesson.date}`);
    if (lesson.date) marked.add(`@${lesson.date}`);
  });
  const waiting = occurrencesForDates(events.filter((event) => event.studentId === student.id || (event.studentIds || []).includes(student.id)), dates)
    .filter((item) => belongs(item) && (item.status || 'Planeeritud') === 'Planeeritud' && !marked.has(`${item.id}:${item.occurrenceDate}`) && !marked.has(`@${item.occurrenceDate}`));
  const expected = waiting.reduce((sum, item) => sum + unitsOf(item.duration, plan), 0);
  return { start, paid: round2(paid), used: round2(used), expected: round2(expected), left: round2(paid - used) };
}

// the direction a lesson / event is billed in: a group lesson from groupStart on is the group direction, every other
// lesson (and a group lesson the subject's old invoices paid) the individual one
function directionFormatOf(item = {}, groupStart = '') {
  if (lessonFormat(item) !== 'group') return 'individual';
  const date = String(item.occurrenceDate || item.date || '');
  return groupStart && date && date.slice(0, 7) >= groupStart ? 'group' : 'individual';
}

// the first month a group line of this subject was invoiced for the card ('' = never)
function firstGroupMonth(invoices = [], studentId, subject) {
  const months = invoices.filter((invoice) => invoice.planMonth && !invoiceBillsNothing(invoice)).flatMap((invoice) => {
    if (!invoice.combined) return invoice.studentId === studentId && subjectName(invoice.subject) === subject && formatOf(invoice.format) === 'group' ? [invoice.planMonth] : [];
    return (invoice.cardParts || []).some((part) => part.studentId === studentId && subjectName(part.subject) === subject && formatOf(part.format) === 'group') ? [invoice.planMonth] : [];
  }).sort();
  return months[0] || '';
}

// the formats a subject of the card is billed in: ['individual', 'group'] when the card has a stored group direction or
// a group price for it (students/directionFormat.js groupSubjects), else [''] = the subject as one, exactly as before
const formatsOfSubject = (formatSubjects, subject) => (formatSubjects.some((item) => subjectName(item) === subjectName(subject)) ? ['individual', 'group'] : ['']);

function correctionFor({ student, plan, balance, previousLessons }) {
  if (!balance) return { units: 0, note: '', noShows: [], unmarked: 0 };
  // held beyond what was paid is charged; paid beyond what was held comes off, except lessons that may still be marked as held
  const units = balance.used >= balance.paid ? round2(balance.used - balance.paid) : Math.min(0, round2(balance.used + balance.expected - balance.paid));
  const notified = previousLessons.filter((lesson) => lesson.status === 'Puudus_p').length;
  const cash = previousLessons.filter(isCashPaid).length;
  const waived = previousLessons.filter((lesson) => lesson.status === 'Puudus_eta' && !isCashPaid(lesson) && !isChargeable(lesson, plan)).length;
  const covered = previousLessons.filter((lesson) => lesson.status === 'Toimunud' && !isCashPaid(lesson) && lesson.billingStatus === 'school_covered').length;
  const parts = [];
  if (notified) parts.push(`${notified} ette teatatud puudumist`);
  if (cash) parts.push(`${cash} makstud sularahas`);
  if (covered) parts.push(`${covered} kooli kulul`);
  if (waived) parts.push(`${waived} erandit`);
  if (units && !parts.length) parts.push(units < 0 ? 'tunde toimus vähem' : 'lisatunnid');
  return {
    units,
    note: units ? parts.join(', ') : '',
    noShows: previousLessons.filter((lesson) => lesson.status === 'Puudus_eta'),
    unmarked: balance.expected,
    studentId: student.id,
  };
}

// the student card: lessons left per subject (one line without a subject on a one-subject card). A subject billed
// „Pärast toimunud tunde” or by lesson packages has no monthly balance (owner 2026-11-06: the mode may differ per subject).
export function studentLessonBalances({ student, plan, invoices = [], lessons = [], month }) {
  if (!plan) return [];
  const subjects = subjectsOf(student);
  const main = mainSubject(student);
  const one = { student, plan, invoices, lessons, events: [], upto: month };
  const formatSubjects = groupSubjects(student, plan);
  if (subjects.length < 2 && !formatSubjects.length) {
    if (['actual', 'package'].includes(cardBillingMode(plan))) return [];
    const balance = lessonBalance(one);
    return balance ? [{ subject: '', ...balance }] : [];
  }
  const split = hasSubjectBilling(plan);
  return subjects.map((subject) => {
    const billing = subjectBilling(plan, subject, main);
    if (billing.billingMode === 'actual' || billing.billingMode === 'package') return null;
    const own = plan.subjectPrices?.[subject];
    const base = own && subject !== main ? { ...plan, lessonMinutes: own.lessonMinutes || plan.lessonMinutes } : plan;
    const groupStart = firstGroupMonth(invoices, student.id, subject);
    // a subject split by format (2026-11-18): a balance per direction, the group one counted by its own lesson length
    return formatsOfSubject(formatSubjects, subject).map((format) => {
      const priced = format === 'group' ? planForFormat(base, plan, subject, 'group').plan : base;
      const balance = lessonBalance({ ...one, plan: split ? { ...priced, chargeNoShow: billing.chargeNoShow } : priced, subject, main, ...(format ? { format, groupStart } : {}) });
      return balance ? { subject, ...(format ? { format, label: subjectFormatLabel(subject, format) } : {}), ...balance } : null;
    });
  }).flat().filter(Boolean);
}

// payer e-mail: the student card first, then the parent account linked to the card (Lapsevanemad)
// (the same resolution the server stores and sends to: invoicePayer.js ↔ functions/invoice-payer-core.js)
export function payerEmailOf(student, parents = []) {
  const own = cardPayerEmail(student);
  if (own) return own;
  const parentIds = linkedParentIds(student);
  return parents.find((parent) => parentIds.includes(parent.id) && firstEmail(parent.email))?.email || '';
}

const NO_CORRECTION = { units: 0, note: '', noShows: [], unmarked: 0 };

// one subject of a card with several: its lessons, its price (subjectPrices) and its own billing (subjectBilling)
// format ('individual' | 'group', 2026-11-18): one direction of a subject split by format — its lessons (lessonFormat:
// a calendar group's lesson is a group lesson), its price (groupPrices; none → the individual price and priceFallback)
// and its own balance. '' = the subject as one, exactly as before.
// the price of one direction of a plan (the subject's own price, a group direction's group price), as subjectPart reads it
function directionPriceCents(plan, subject, main, format = '') {
  if (!plan) return 0;
  const own = plan.subjectPrices?.[subject];
  const individual = own && subject !== main ? { ...plan, lessonPriceCents: own.lessonPriceCents, lessonMinutes: own.lessonMinutes || plan.lessonMinutes } : plan;
  return Math.max(0, Math.round(Number(planForFormat(individual, plan, subject, format || 'individual').plan.lessonPriceCents) || 0));
}

// planBefore (Hinnakiri 2027): the plan in force last month — last month's difference is settled at that price
function subjectPart({ student, plan, planBefore = null, subject, main, mode, mine, actualLessons, previousLessons, invoices, lessons, events, previousMonth, split, month = '', format = '' }) {
  const groupStart = format ? (firstGroupMonth(invoices, student.id, subject) || month) : '';
  const belongs = (item) => (itemSubject(item, student) || main) === subject && (!format || directionFormatOf(item, groupStart) === format);
  const own = plan.subjectPrices?.[subject];
  const individual = own && subject !== main ? { ...plan, lessonPriceCents: own.lessonPriceCents, lessonMinutes: own.lessonMinutes || plan.lessonMinutes } : plan;
  const direction = planForFormat(individual, plan, subject, format || 'individual');
  const priced = direction.plan;
  // per-subject billing (owner 2026-11-06): the subject's own no-show rule; a plan without it stays exactly as it was
  const subjectPlan = split ? { ...priced, chargeNoShow: subjectBilling(plan, subject, main).chargeNoShow } : priced;
  const balanced = mode !== 'actual' && mode !== 'package';
  const held = mode === 'actual' ? actualLessons.filter((lesson) => belongs(lesson) && (!split || isChargeable(lesson, subjectPlan))) : mine.filter(belongs);
  const units = round2(held.reduce((sum, event) => sum + unitsOf(event.duration, subjectPlan), 0));
  const balance = balanced ? lessonBalance({ student, plan: subjectPlan, invoices, lessons, events, upto: previousMonth, subject, main, ...(format ? { format, groupStart } : {}) }) : null;
  const fix = mode !== 'actual' ? correctionFor({ student, plan: subjectPlan, balance, previousLessons: previousLessons.filter(belongs) }) : NO_CORRECTION;
  const price = subjectPlan.lessonPriceCents || 0;
  const correctionPrice = (planBefore && planBefore !== plan ? directionPriceCents(planBefore, subject, main, format) : 0) || price;
  // the lines as the server makes them (functions/monthly-invoice-core.js): each rounded to whole cents
  const plannedCents = Math.round(units * price);
  const correctionCents = Math.round(fix.units * correctionPrice);
  return {
    subject,
    ...(format ? { format, label: subjectFormatLabel(subject, format) } : {}),
    // a group line without a group price is billed at the individual price: the admin sees a warning (formatWarnings)
    ...(direction.fallback ? { priceFallback: true } : {}),
    plannedUnits: units, correction: fix, priceCents: price, minutes: subjectPlan.lessonMinutes || 60, lessonCount: held.length, plannedCents, correctionCents, totalCents: plannedCents + correctionCents, balance,
  };
}

export const GROUP_PRICE_MISSING = 'grupi hind puudub — grupitunnid arveldatakse individuaalse hinnaga. Määra grupi hind: õpilase kaart → Finantsid → Arveldus.';

// priceList (Hinnakiri 2027, ./priceList.js): with it every row carries the multi-course discount of its payer
// (`discount: { percent, courses, cents }`, `grossCents`; `totalCents` is what the invoice will ask). Prices are read by
// date: the month at the plan in force at its end, last month's difference at the plan in force then (planAt). The
// server counts the same way (functions/combined-invoice-core.js monthlyPriced) and its sum is the one that is stored.
export function monthlyBillingRows({ month, students = [], plans = [], schedule = [], groups = [], lessons = [], invoices = [], parents = [], priceList = null }) {
  const dates = monthDates(month);
  const end = monthEnd(month);
  const endBefore = monthEnd(shiftMonth(month, -1));
  const listNow = priceList ? priceListAt(priceList, end) : null;
  const listBefore = priceList ? priceListAt(priceList, endBefore) : null;
  const counted = students.filter((student) => !student.mergedIntoStudentId);
  const previousMonth = shiftMonth(month, -1);
  const events = [...schedule, ...groupCalendarEvents(groups)];
  const occurrences = occurrencesForDates(events, dates);
  const planByStudent = new Map(plans.map((plan) => [plan.studentId || plan.id, plan]));
  const invoiceFor = (studentId, forMonth, subject = '', main = '') => invoiceForCard(invoices, studentId, forMonth, subject, main);

  return students
    .filter((student) => student.active !== false && !student.mergedIntoStudentId)
    .map((student) => {
      const stored = planByStudent.get(student.id) || null;
      const plan = planAt(stored, end);
      const planBefore = planAt(stored, endBefore);
      const subjects = subjectsOf(student);
      const main = mainSubject(student);
      // the row's mode from its subjects' modes (subjectBilling.js); a plan without per-subject billing: the card's mode
      const layout = cardMonthlyMode(plan, subjects, main);
      const mode = layout.mode;
      // per-subject billing on a card with several subjects: only the subjects billed monthly count on this row
      const split = Boolean(plan) && subjects.length > 1 && hasSubjectBilling(plan);
      const counts = (item) => !split || layout.monthlySubjects.includes(itemSubject(item, student) || main);
      const mine = occurrences.filter((event) => (event.studentId === student.id || (event.studentIds || []).includes(student.id)) && counts(event));
      const actualLessons = mode === 'actual' && plan ? lessons.filter((lesson) => lesson.studentId === student.id && String(lesson.date || '').startsWith(`${month}-`) && counts(lesson) && (split || isChargeable(lesson, plan))) : [];
      const previousLessons = lessons.filter((lesson) => lesson.studentId === student.id && String(lesson.date || '').startsWith(`${previousMonth}-`) && counts(lesson));
      const balanced = plan && mode !== 'actual' && mode !== 'package';
      const shared = { student, plan, planBefore, main, mode, mine, actualLessons, previousLessons, invoices, lessons, events, previousMonth, split, month };
      // „Õppesuunad: individuaalne / grupp” (2026-11-18): a subject with a stored group direction or a group price is
      // billed as two directions; a card without them is billed exactly as before
      const formatSubjects = plan ? groupSubjects(student, plan) : [];
      const directionParts = (subject) => formatsOfSubject(formatSubjects, subject).map((format) => subjectPart({ ...shared, subject, format }));
      let plannedUnits;
      let correction;
      let lessonsLeft;
      let lessonCount;
      let subjectParts = null;
      if (split) {
        // every subject by its own billing; the row is the sum of its monthly subjects
        const parts = mode === 'package' || layout.mixedTiming ? [] : layout.monthlySubjects.flatMap(directionParts);
        plannedUnits = round2(parts.reduce((sum, part) => sum + part.plannedUnits, 0));
        correction = {
          units: round2(parts.reduce((sum, part) => sum + part.correction.units, 0)),
          note: parts.filter((part) => part.correction.note).map((part) => `${part.label || part.subject}: ${part.correction.note}`).join('; '),
          noShows: parts.flatMap((part) => part.correction.noShows || []),
          unmarked: round2(parts.reduce((sum, part) => sum + (part.correction.unmarked || 0), 0)),
          studentId: student.id,
        };
        const balances = parts.map((part) => part.balance).filter(Boolean);
        lessonsLeft = balanced && balances.length ? round2(balances.reduce((sum, balance) => sum + balance.left, 0)) : null;
        lessonCount = parts.reduce((sum, part) => sum + part.lessonCount, 0);
        subjectParts = parts.filter((part) => part.plannedUnits || part.correction.units).map(({ balance, ...part }) => part); // eslint-disable-line no-unused-vars
      } else {
        plannedUnits = plan ? round2((mode === 'actual' ? actualLessons : mine).reduce((sum, event) => sum + unitsOf(event.duration, plan), 0)) : 0;
        correction = plan && mode !== 'actual' ? correctionFor({ student, plan, balance: balanced ? lessonBalance({ student, plan, invoices, lessons, events, upto: previousMonth }) : null, previousLessons }) : NO_CORRECTION;
        lessonsLeft = balanced ? lessonBalance({ student, plan, invoices, lessons, events, upto: month })?.left ?? null : null;
        lessonCount = mode === 'actual' ? actualLessons.length : mine.length;
        // several subjects (owner 2026-10-20): each its lessons, its price and its own line on the one invoice
        subjectParts = plan && (subjects.length > 1 || formatSubjects.length) && mode !== 'package'
          ? subjects.flatMap(directionParts).filter((part) => part.plannedUnits || part.correction.units).map(({ balance, ...part }) => part) // eslint-disable-line no-unused-vars
          : null;
      }
      const priceCents = plan?.lessonPriceCents || 0;
      const correctionPriceCents = (planBefore && planBefore !== plan ? planBefore.lessonPriceCents : 0) || priceCents;
      let plannedCents = Math.round(plannedUnits * priceCents);
      let correctionCents = Math.round(correction.units * correctionPriceCents);
      if (subjectParts) {
        plannedCents = subjectParts.reduce((sum, part) => sum + part.plannedCents, 0);
        correctionCents = subjectParts.reduce((sum, part) => sum + part.correctionCents, 0);
      }
      const grossCents = plannedCents + correctionCents;
      // „Mitme kursuse soodustus”: by the courses of the payer (the cards of the same parent account), only for a card
      // priced „hinnakirjast”, only for months the price list is in force; rounded once per invoice
      const payerId = payerIdOf(student);
      const offer = priceList && plan ? multiCourseDiscount({ priceList, date: end, invoiceCards: [student], payerCards: payerId ? counted.filter((card) => String(card.linkedParentId || '').trim() === payerId) : [] }) : { courses: 0, percent: 0 };
      const discountBaseCents = (listNow && planDiscountable(plan) ? plannedCents : 0) + (listBefore && planDiscountable(planBefore) ? correctionCents : 0);
      const cut = grossCents > 0 ? discountCents(discountBaseCents, offer.percent) : 0;
      const discount = cut > 0 && cut < grossCents ? { percent: offer.percent, courses: offer.courses, cents: cut, baseCents: discountBaseCents } : null;
      const totalCents = grossCents - (discount ? discount.cents : 0);
      const existing = invoiceFor(student.id, month);
      let status = 'ready';
      if (existing) status = 'invoiced';
      // a lesson-package card pays by package invoices (Tunnipakett), its lessons take credits — never a monthly invoice
      else if (mode === 'package') status = 'package';
      // „Maksab otse omanikule” (owner 2026-12-04): paid to the owner directly — never a school invoice
      else if (plan?.paysOwnerDirectly) status = 'owner-direct';
      // „Pärast toimunud tunde” next to a subject billed ahead: one monthly invoice cannot hold both (subjectBilling.js)
      else if (layout.mixedTiming) status = 'mixed-timing';
      else if (!plan || !priceCents || (subjectParts || []).some((part) => !part.priceCents)) status = 'no-price';
      else if (!plannedUnits && correction.units <= 0) status = 'no-lessons';
      else if (grossCents <= 0) status = 'nothing-to-pay';
      // group lines billed at the individual price (no group price): never silently — the row says so
      const formatWarnings = (subjectParts || []).filter((part) => part.priceFallback && (part.plannedUnits || part.correction.units)).map((part) => `${part.label}: ${GROUP_PRICE_MISSING}`);
      return {
        student,
        plan,
        mode,
        formatWarnings,
        lessonCount,
        lessonsLeft,
        plannedUnits,
        correction,
        priceCents,
        totalCents: layout.mixedTiming ? 0 : totalCents,
        grossCents: layout.mixedTiming ? 0 : grossCents,
        discount: layout.mixedTiming ? null : discount,
        subjectParts,
        // subjects of the card paid by lesson packages (no monthly line)
        packageSubjects: subjects.length > 1 ? layout.packageSubjects : [],
        due: defaultDue(month, mode),
        payerEmail: payerEmailOf(student, parents),
        existing,
        status,
      };
    })
    .filter((row) => row.plan || row.lessonCount)
    .sort((left, right) => String(left.student.name || '').localeCompare(String(right.student.name || ''), 'et'));
}

export function monthlyInvoicePayload(row, month, due = row.due) {
  return {
    studentId: row.student.id,
    month,
    due,
    plannedUnits: row.plannedUnits,
    correctionUnits: row.correction.units,
    correctionNote: row.correction.note,
  };
}

// who pays for the card (the server checks the same: functions/combined-invoice-core.js payerKey)
export function payerKey(student = {}) {
  const parentUid = String(student.linkedParentId || student.parentUid || student.guardianUid || '').trim();
  if (parentUid) return `parent:${parentUid}`;
  const email = String(student.payerEmail || student.parentEmail || student.contactEmail || student.email || '').trim().toLowerCase();
  if (email) return `email:${email}`;
  return `name:${String(student.name || '').trim().toLocaleLowerCase('et')}`;
}

// the chosen rows as invoices: one per payer when `combine` (owner 2026-10-14: English and Estonian of one student, or
// all children of one parent, on one invoice), else one per card. → [{ rows, payerKey }]
export function invoiceGroups(rows = [], combine = true) {
  if (!combine) return rows.map((row) => ({ rows: [row], payerKey: payerKey(row.student) }));
  const groups = new Map();
  rows.forEach((row) => {
    const key = payerKey(row.student);
    groups.set(key, [...(groups.get(key) || []), row]);
  });
  return [...groups.entries()].map(([key, list]) => ({ rows: list, payerKey: key }));
}

// one item per card, or per subject of a card with several (then the item names its subject)
// a group direction's part names its format: the server prices it at the group price, „Eesti keel · grupp”
const formatField = (part) => (part?.format === 'group' ? { format: 'group' } : {});
export function invoiceItems(rows = []) {
  return rows.flatMap((row) => (row.subjectParts?.length > 1
    ? row.subjectParts.map((part) => ({ studentId: row.student.id, subject: part.subject, ...formatField(part), plannedUnits: part.plannedUnits, correctionUnits: part.correction.units, correctionNote: part.correction.note }))
    : [{ studentId: row.student.id, ...(row.subjectParts?.length === 1 ? { subject: row.subjectParts[0].subject, ...formatField(row.subjectParts[0]) } : {}), plannedUnits: row.subjectParts?.[0]?.plannedUnits ?? row.plannedUnits, correctionUnits: row.subjectParts?.[0]?.correction.units ?? row.correction.units, correctionNote: row.subjectParts?.[0]?.correction.note ?? row.correction.note }]));
}

export function combinedMonthlyPayload(rows, month, due = rows[0]?.due) {
  return { month, due, items: invoiceItems(rows) };
}
