import { occurrencesForDates } from '../calendar/calendarView.js';
import { studentGroupEvents } from '../students/studentGroupLessons.js';
import { mainSubject, subjectsOf } from '../students/subjects.js';
import { subjectBilling } from './subjectBilling.js';
import { payerKey } from './monthlyBilling.js';
import { formatsFor, planForFormat, subjectFormatLabel } from '../students/directionFormat.js';
import { discountCents, multiCourseDiscount, payerIdOf, planAt, planDiscountable, priceListAt } from './priceList.js';

// The lines of the „Tunnipakett” dialog (TokenInvoiceDialog.jsx). „Ühine tunnipakett” (owner 2026-11-04): several lines
// of one payer become ONE invoice (manualInvoiceApi /create-tokens-combined); the server checks the same rules
// (functions/lesson-tokens-core.js combinedTokenInput, functions/combined-invoice-core.js combinedTokenRecord).

// „Ühine tunnipakett”: at most 12 lines on one invoice (the same limit as the combined monthly / manual invoice)
export const TOKEN_ROWS_MAX = 12;
export const MIXED_PAYER_MESSAGE = 'Kaartidel on erinev maksja: ühine tunnipakett on ühe maksja (sama lapsevanema) lastele. Tee teisele maksjale eraldi arve.';

// one line of the dialog: its card, the subjects it may take, the chosen subject and that subject's price
// (studentRevenuePlans.subjectPrices[subject], else the card's price — the server prices it the same way)
// today (Hinnakiri 2027): a package is priced by the plan in force on the day the invoice is made (./priceList.js planAt)
export function tokenRowState(row, { cards = [], plans = [], schoolSubjects = [], today = '' } = {}) {
  const card = cards.find((item) => item.id === row.studentId) || null;
  const plan = planAt(plans.find((item) => (item.studentId || item.id) === row.studentId) || null, today);
  const ownSubjects = card ? subjectsOf(card) : [];
  // the card's subjects; a card that names none (every track ended) is offered the school's subjects
  const subjects = ownSubjects.length ? ownSubjects : schoolSubjects;
  const subject = subjects.includes(row.pickedSubject) ? row.pickedSubject : ownSubjects.length === 1 ? ownSubjects[0] : '';
  // „Individuaalne / Grupp” (2026-11-18): groups are billed by the monthly invoice (owner): a group package is offered
  // only for a subject that is itself on lesson packages and has a group direction (or a group price); its package
  // pays only that subject's group lessons. Default: individual.
  const onPackages = Boolean(card && subject && plan) && subjectBilling(plan, subject, mainSubject(card)).billingMode === 'package';
  const formats = onPackages ? formatsFor(card, plan, subject) : ['individual'];
  const format = formats.includes(row.pickedFormat) ? row.pickedFormat : 'individual';
  // no total before the subject is chosen: each subject may have its own price
  const { priceCents, minutes, fallback } = subject ? tokenPlanPrice(plan, subject, format) : { priceCents: 0, minutes: 60, fallback: false };
  const count = Math.max(0, Math.floor(Number(row.lessons) || 0));
  return { card, plan, ownSubjects, subjects, subject, formats, format, label: subject ? subjectFormatLabel(subject, format) : '', priceFallback: Boolean(fallback), priceCents, minutes, count, amountCents: priceCents * count };
}

// the price of one lesson exactly as the server takes it (functions/combined-invoice-core.js planForSubject →
// functions/lesson-tokens-core.js tokenInvoiceLines): the subject's own entry in subjectPrices replaces the card's
// price (its minutes fall back to the card's), the price is rounded to whole cents, no minutes = 60
// format 'group' (functions/combined-invoice-core.js planForDirection): the subject's group price; without one the
// individual price (fallback: true — the dialog warns)
export function tokenPlanPrice(plan, subject = '', format = 'individual') {
  const own = subject && plan?.subjectPrices && typeof plan.subjectPrices === 'object' ? plan.subjectPrices[subject] : null;
  const individual = own ? { lessonPriceCents: own.lessonPriceCents, lessonMinutes: own.lessonMinutes || plan?.lessonMinutes } : plan || {};
  const { plan: source, fallback } = subject ? planForFormat(individual, plan || {}, subject, format) : { plan: individual, fallback: false };
  return {
    priceCents: Math.max(0, Math.round(Number(source.lessonPriceCents) || 0)),
    minutes: Number(source.lessonMinutes) || 60,
    ...(fallback ? { fallback: true } : {}),
  };
}

export const tokenMoney = (cents) => new Intl.NumberFormat('et-EE', { style: 'currency', currency: 'EUR' }).format((Number(cents) || 0) / 100);
export const TOKEN_PRICE_MISSING = 'Hind määramata — lisa see õpilase kaardil (Finantsid → Arveldus)';
export const TOKEN_GROUP_PRICE_MISSING = 'Grupi hind puudub — pakett arveldatakse individuaalse hinnaga. Määra grupi hind õpilase kaardil (Finantsid → Arveldus).';

// „Tunnihind” for control (Oleksiy 2026-11-06): the server's price is per lesson; the price per hour is derived from it
// (price × 60 / minutes, rounded to cents) and is shown only — the invoice is always lessons × the lesson price
export function tokenRowPriceView(state = {}) {
  if (!state.subject) return { status: 'no-subject' };
  if (!state.priceCents) return { status: 'missing', warning: TOKEN_PRICE_MISSING };
  const hourlyCents = Math.round((state.priceCents * 60) / state.minutes);
  return {
    status: 'ok',
    ...(state.priceFallback ? { warning: TOKEN_GROUP_PRICE_MISSING } : {}),
    hourlyCents,
    hourly: `Tunnihind: ${tokenMoney(hourlyCents)} / h`,
    lesson: state.minutes === 60 ? '' : `Tund ${state.minutes} min = ${tokenMoney(state.priceCents)}`,
    amount: state.count ? `${state.count} tundi × ${tokenMoney(state.priceCents)} = ${tokenMoney(state.amountCents)}` : '',
  };
}

// „Mitme kursuse soodustus” of a package invoice (Hinnakiri 2027), counted the way the server does
// (functions/combined-invoice-core.js combinedTokenRecord): by the courses of the payer — the lines' cards plus every
// card of the same parent account —, only from lines of a card priced „hinnakirjast”, rounded once per invoice.
// → { percent, courses, cents, grossCents, totalCents } (cents 0 = no discount)
export function tokenDiscount(states = [], { cards = [], priceList = null, today = '' } = {}) {
  const grossCents = states.reduce((sum, state) => sum + (state.amountCents || 0), 0);
  const none = { percent: 0, courses: 0, cents: 0, grossCents, totalCents: grossCents };
  const invoiceCards = [...new Map(states.filter((state) => state.card).map((state) => [state.card.id, state.card])).values()];
  if (!priceList || !today || !invoiceCards.length || !priceListAt(priceList, today)) return none;
  const payerId = payerIdOf(invoiceCards[0]);
  const payerCards = payerId ? cards.filter((card) => String(card.linkedParentId || '').trim() === payerId && !card.mergedIntoStudentId) : [];
  const offer = multiCourseDiscount({ priceList, date: today, invoiceCards, payerCards });
  const baseCents = states.reduce((sum, state) => sum + (planDiscountable(state.plan) ? state.amountCents || 0 : 0), 0);
  const cents = discountCents(baseCents, offer.percent);
  if (!cents || cents >= grossCents) return none;
  return { percent: offer.percent, courses: offer.courses, cents, grossCents, totalCents: grossCents - cents };
}

// why these lines cannot be one invoice ('' = they can): every line complete, one payer, a card and subject once
export function tokenRowsError(states = []) {
  for (const [index, state] of states.entries()) {
    const label = states.length > 1 ? `Rida ${index + 1}: ` : '';
    if (!state.card) return `${label}Vali õpilane.`;
    if (!state.subject) return `${label}Vali aine: pakett kuulub ühele ainele ja ainult selle aine tunnid võtavad sellest.`;
    if (!state.priceCents) return `${label}${TOKEN_PRICE_MISSING}.`;
    if (state.count < 1 || state.count > 100) return `${label}Tundide arv peab olema 1–100.`;
  }
  if (new Set(states.map((state) => payerKey(state.card))).size > 1) return MIXED_PAYER_MESSAGE;
  const keys = states.map((state) => `${state.card.id}|${state.subject}|${state.format || 'individual'}`);
  if (new Set(keys).size !== keys.length) return 'Iga õpilane ja aine võib ühisel tunnipaketil olla üks kord.';
  return '';
}

// Oleksiy 2026-11-06 („Убрать автоматическую отправку счета по туннипакету!!”): the „Tunnipakett” dialog only creates
// the invoice; it is e-mailed by hand from its row in the invoice list („Saada”) after the administrator has checked it
export const TOKEN_INVOICE_NOT_SENT = 'Arve on loodud, aga EI OLE saadetud. Saada see arvete nimekirjast, kui oled kontrollinud.';
export const TOKEN_INVOICE_NOT_SENT_HINT = 'Arvet ei saadeta automaatselt: pärast loomist kontrolli see üle ja saada arvete nimekirjast („Saada”).';
export const tokenInvoiceCreatedMessage = (invoice = {}) => `Tunnipaketi arve${invoice.num ? ` ${invoice.num}` : ''}: ${TOKEN_INVOICE_NOT_SENT} Tunnid lisatakse pärast makset.`;


// a group child's package defaults to the month's group lessons (owner 2026-12-02: „у детей, которые ходят только на
// группы, должен быть месячный пакет априори на все уроки по воскресеньям, а там мы сами скорректируем”): picking a
// card that is in a group and has no individual lesson of its own that month (`schedule`, the card's own entries) gives
// N = the group lessons of the billing month (4 or 5 Sundays) and the group form. A child with individual lessons too
// keeps the old default — the admin chooses.
export function groupPackageDefault({ groups = [], studentId = '', schedule = [], month = '' } = {}) {
  if (!studentId || !month) return null;
  const [year, monthIndex] = month.split('-').map(Number);
  const days = new Date(year, monthIndex, 0).getDate();
  const dates = Array.from({ length: days }, (_, index) => `${month}-${String(index + 1).padStart(2, '0')}`);
  const open = (item) => item.status !== 'Tühistatud';
  if (occurrencesForDates(schedule, dates).some(open)) return null;
  const occurrences = occurrencesForDates(studentGroupEvents(groups, studentId), dates).filter(open);
  if (!occurrences.length) return null;
  return { lessons: occurrences.length, groupName: occurrences[0].groupName, month };
}
