'use strict';

// One invoice for several student cards of one payer (owner / Oleksiy 2026-10-14, high priority): a student learning
// English and Estonian (two cards, one per subject) and a parent with several children get ONE invoice — one number,
// one PDF, one e-mail, one payment. Every line keeps its card (studentId, subject), and `cardParts` keeps the month's
// units per card, so next month's difference and every card's balance are still counted per card.
// Pure helpers; the routes are /monthly-combined and /create-combined in manual-invoice-api.js.

const { manualInvoiceRecord } = require('./manual-invoice-core');
const { monthlyInvoiceLines, monthLabel } = require('./monthly-invoice-core');
const { planAt, monthEnd, previousMonth, priceListAt, planDiscountable, multiCourseDiscount, discountLine, allocateCents } = require('./price-list-core');
const { subjectName, enrollmentsOf, mainSubject } = require('./student-enrollments-core');
const { cardMonthlyMode, hasSubjectBilling, subjectBilling } = require('./subject-billing-core');
const { tokenInvoiceLines, tokenInvoiceSubject, tokenSubjectKey } = require('./lesson-tokens-core');
const { invoiceIsVoidOrCredited } = require('./finance-core');
const { planForFormat, requestedFormat, subjectFormatLabel } = require('./direction-format-core');

const clean = (value, max = 160) => String(value || '').trim().slice(0, max);
const fail = (status, message) => Object.assign(new Error(message), { status });

// who pays for this card: the linked parent account, else the payer / parent e-mail, else the learner's name
function payerKey(card = {}) {
  const parentUid = clean(card.linkedParentId || card.parentUid || card.guardianUid);
  if (parentUid) return `parent:${parentUid}`;
  const email = clean(card.payerEmail || card.parentEmail || card.contactEmail || card.email, 254).toLowerCase();
  if (email) return `email:${email}`;
  return `name:${clean(card.name).toLocaleLowerCase('et')}`;
}

function sameCardsInput(items = []) {
  if (!Array.isArray(items) || items.length < 2 || items.length > 12) throw fail(400, 'Ühisarvele vali 2–12 kaarti.');
  const ids = items.map((item) => clean(item?.studentId));
  if (ids.some((id) => !id) || new Set(ids).size !== ids.length) throw fail(400, 'Iga kaart võib ühisarvel olla üks kord.');
  return ids;
}

// monthly items: one per card and subject (owner 2026-10-20: one child, several subjects, each its own price and
// line) → [{ studentId, subject }]; a card may come twice with different subjects
function monthlyItemsInput(items = []) {
  if (!Array.isArray(items) || items.length < 2 || items.length > 12) throw fail(400, 'Ühisarvele vali 2–12 rida.');
  // a group direction's line (2026-11-18) carries format 'group'; the individual line of the same subject is another line
  const list = items.map((item) => ({ studentId: clean(item?.studentId), subject: subjectName(item?.subject), ...(requestedFormat(item?.format) ? { format: 'group' } : {}) }));
  const keys = list.map((item) => `${item.studentId}|${item.subject}|${item.format || ''}`);
  if (list.some((item) => !item.studentId) || new Set(keys).size !== keys.length) throw fail(400, 'Iga kaart ja õppeaine võib ühisarvel olla üks kord.');
  return list;
}

// the price of one subject of a card: its own price in the plan (`subjectPrices`), else the card's price
function planForSubject(plan = {}, subject = '') {
  const own = subject && plan.subjectPrices && typeof plan.subjectPrices === 'object' ? plan.subjectPrices[subject] : null;
  if (!own) return plan;
  return { ...plan, lessonPriceCents: own.lessonPriceCents, lessonMinutes: own.lessonMinutes || plan.lessonMinutes };
}

// the price of one direction (subject + format, 2026-11-18): a group line takes groupPrices[subject]; without it the
// subject's individual price (planForSubject) — the browser warns the admin before the invoice is made
// (crm-v2 monthlyBilling.js formatWarnings, tokenInvoiceRows.js). An individual / legacy line is planForSubject as before.
function planForDirection(plan = {}, subject = '', format = '') {
  return planForFormat(planForSubject(plan, subject), plan, subject, format).plan;
}

// Hinnakiri 2027: one monthly line priced by date. The month's lessons at the plan in force at the end of that month,
// last month's difference at the plan in force then („Kehtib alates”, price-list-core planAt) — so a plan that starts
// on 1 January bills December at the old price whenever the invoice is made. A plan without a later start date and
// history prices exactly as before. `discountBaseCents` = what the multi-course discount is counted from: only lines
// of a card priced „hinnakirjast”, only months the price list is in force.
function monthlyPriced({ input, plan = {}, subject = '', format = '', title = '', priceList = null }) {
  const end = monthEnd(input.month);
  const endBefore = monthEnd(previousMonth(input.month));
  const now = planAt(plan, end);
  const before = planAt(plan, endBefore);
  const direction = (value) => (subject ? planForDirection(value || {}, subject, format) : (value || {}));
  return monthlyInvoiceLines({
    ...input,
    title,
    correctionPriceCents: Math.max(0, Math.round(Number(direction(before).lessonPriceCents) || 0)),
    discountPlanned: planDiscountable(now) && Boolean(priceListAt(priceList, end)),
    discountCorrection: planDiscountable(before) && Boolean(priceListAt(priceList, endBefore)),
  }, direction(now));
}

// one discount line for a whole combined invoice, and every part's share of it (whole cents, the shares add up):
// parts[i].amountCents becomes what the card really pays, grossCents keeps the sum of its lines
function addCombinedDiscount({ lines, cardParts, bases, discount }) {
  const baseCents = bases.reduce((sum, cents) => sum + cents, 0);
  const total = lines.reduce((sum, line) => sum + line.amountCents, 0);
  const line = discount && discount.percent > 0 ? discountLine({ courses: discount.courses, percent: discount.percent, baseCents }) : null;
  if (!line || total + line.amountCents <= 0) return {};
  const shares = allocateCents(-line.amountCents, bases);
  cardParts.forEach((part, index) => {
    if (!shares[index]) return;
    part.grossCents = part.amountCents;
    part.discountCents = shares[index];
    part.amountCents -= shares[index];
  });
  lines.push(line);
  return { grossAmountCents: total, discountPercent: discount.percent, discountCourses: discount.courses, discountCents: -line.amountCents };
}

// Billing per subject (owner 2026-11-06, subject-billing-core.js): why this card / subject gets no monthly invoice line
// ('' = it may). A subject on lesson packages pays by package invoices; „Pärast toimunud tunde” next to a subject billed
// ahead cannot share one monthly invoice. A plan without per-subject billing is never stopped here (exactly as before).
function monthlyBillingBlocker(card = {}, plan = {}, subject = '') {
  if (!hasSubjectBilling(plan)) return '';
  const main = mainSubject(card);
  const name = subjectName(subject);
  if (subjectBilling(plan, name, main).billingMode === 'package') return `${name || clean(card.name) || 'Õpilane'}: tasub tunnipaketiga — kuuarvet selle eest ei tehta.`;
  const subjects = [...new Set(enrollmentsOf(card).filter((track) => track.active).map((track) => track.subject))];
  if (cardMonthlyMode(plan, subjects, main).mixedTiming) return `${clean(card.name) || 'Õpilane'}: „Pärast toimunud tunde” ja ettemaksuga aine ei saa olla ühel kuuarvel — muuda õpilase kaardil ühe aine arveldusviisi.`;
  return '';
}

function checkOnePayer(cards = []) {
  const keys = new Set(cards.map(payerKey));
  if (keys.size > 1) throw fail(409, 'Kaartidel on erinev maksja: ühisarve on ühe maksja kaartidele (sama õpilane või ühe lapsevanema lapsed).');
}

const nameList = (cards) => [...new Set(cards.map((card) => clean(card.name)).filter(Boolean))];
const subjectOf = (card, subject = '') => clean(subject || card.subject, 80);
const lineLabel = (card, many, subject = '') => [many ? clean(card.name) : '', subjectOf(card, subject)].filter(Boolean).join(' · ');

// the fields every combined invoice carries on top of the one-card record
function combinedFields(cards, lines, cardParts) {
  const names = nameList(cards);
  const amountCents = lines.reduce((sum, line) => sum + line.amountCents, 0);
  return {
    combined: true,
    invoiceTargetType: names.length > 1 ? 'parent' : 'student',
    studentIds: cards.map((card) => card.id),
    studentName: names.join(', '),
    subject: '',
    subjects: [...new Set([...cardParts.map((part) => part.subject), ...cards.map((card) => subjectOf(card))].filter(Boolean))],
    lines: lines.map((line) => ({ ...line, amount: line.amountCents / 100 })),
    cardParts,
    amountCents,
    amount: amountCents / 100,
    balanceDueCents: amountCents,
    balanceDue: amountCents / 100,
  };
}

// month: [{ card, plan, plannedUnits, correctionUnits, correctionNote }] → { record, amountCents }
// a part may name its subject: then the subject's price and a line of its own (one card, several subjects)
function combinedMonthlyRecord({ month, due, parts, invoiceNum, nowIso, actor, requestId, signature, linkedAccountEmail = '', priceList = null, payerCards = [] }) {
  const cards = [...new Map(parts.map((part) => [part.card.id, part.card])).values()];
  checkOnePayer(cards);
  const many = nameList(cards).length > 1;
  const lines = [];
  const cardParts = [];
  const bases = [];
  for (const part of parts) {
    const blocked = monthlyBillingBlocker(part.card, part.plan || {}, part.subject);
    if (blocked) throw fail(400, blocked);
    let priced;
    try {
      // a subject that is not a language is billed as „Tunnid”, not „Keeletunnid”
      const title = part.subject && !/keel/i.test(part.subject) ? 'Tunnid' : '';
      priced = monthlyPriced({ input: { month, plannedUnits: part.plannedUnits, correctionUnits: part.correctionUnits, correctionNote: part.correctionNote }, plan: part.plan || {}, subject: part.subject, format: part.format, title, priceList });
    } catch (error) {
      throw fail(400, `${lineLabel(part.card, true, part.subject)}: ${error.message === 'Lesson price missing' ? 'tunnihind puudub' : 'summa peab olema positiivne'}`);
    }
    const format = part.subject ? requestedFormat(part.format) : '';
    const label = lineLabel(part.card, many, part.subject ? subjectFormatLabel(part.subject, format) : '');
    const subject = subjectOf(part.card, part.subject);
    const formatField = format ? { format } : {};
    priced.lines.forEach((line) => lines.push({ ...line, description: label ? `${label}: ${line.description}` : line.description, studentId: part.card.id, studentName: clean(part.card.name), subject, ...formatField }));
    cardParts.push({ studentId: part.card.id, studentName: clean(part.card.name), subject, ...formatField, plannedUnits: part.plannedUnits, correctionUnits: part.correctionUnits, priceCents: priced.priceCents, minutes: priced.minutes, amountCents: priced.amountCents });
    bases.push(priced.discountBaseCents);
  }
  // „Mitme kursuse soodustus” (Hinnakiri 2027): one line for the whole invoice, by the payer's courses
  const discounted = addCombinedDiscount({ lines, cardParts, bases, discount: multiCourseDiscount({ priceList, date: monthEnd(month), invoiceCards: cards, payerCards }) });
  const fields = { ...combinedFields(cards, lines, cardParts), ...discounted };
  const base = manualInvoiceRecord({
    input: { studentId: cards[0].id, description: `Keeletunnid, ${monthLabel(month)}`, amountCents: fields.amountCents, amount: fields.amount, due, note: '' },
    student: cards[0], invoiceNum, nowIso, actor, requestId, signature, linkedAccountEmail,
  });
  return {
    ...base,
    ...fields,
    paymentDueRule: 'monthly',
    billingMode: 'monthly_plan_v1',
    pricingMode: 'plan',
    planMonth: month,
    lessonCount: cardParts.reduce((sum, part) => sum + part.plannedUnits, 0),
  };
}

// manual charge: [{ card, amountCents }] with one description
function combinedManualRecord({ description, due, note, parts, invoiceNum, nowIso, actor, requestId, signature, linkedAccountEmail = '' }) {
  const cards = parts.map((part) => part.card);
  checkOnePayer(cards);
  const many = nameList(cards).length > 1;
  const lines = parts.map((part) => {
    const label = lineLabel(part.card, many);
    return { type: 'manual_charge', description: label ? `${description} · ${label}` : description, amountCents: part.amountCents, studentId: part.card.id, studentName: clean(part.card.name), subject: subjectOf(part.card) };
  });
  const cardParts = parts.map((part) => ({ studentId: part.card.id, studentName: clean(part.card.name), subject: subjectOf(part.card), amountCents: part.amountCents }));
  const fields = combinedFields(cards, lines, cardParts);
  const base = manualInvoiceRecord({
    input: { studentId: cards[0].id, description, amountCents: fields.amountCents, amount: fields.amount, due, note },
    student: cards[0], invoiceNum, nowIso, actor, requestId, signature, linkedAccountEmail,
  });
  return { ...base, ...fields };
}

// „Ühine tunnipakett” (owner 2026-11-04): one lesson package invoice for several cards / subjects of one payer.
// parts: [{ card, plan, subject, lessons }]. Every line is priced from its own card's plan (the subject's price, else the
// card's price — never the request's) and keeps its card, subject and lessons (cardParts[i].tokenCredits); after payment
// „Lisa tunnid” gives every line its own package (lesson-tokens-core tokenInvoiceParts).
function combinedTokenRecord({ due, note = '', parts, invoiceNum, nowIso, actor, requestId, signature, linkedAccountEmail = '', priceList = null, payerCards = [], today = '' }) {
  const cards = [...new Map(parts.map((part) => [part.card.id, part.card])).values()];
  checkOnePayer(cards);
  const many = nameList(cards).length > 1;
  const lines = [];
  const cardParts = [];
  const bases = [];
  const seen = new Set();
  // Hinnakiri 2027: a package is priced by the plan in force on the day the invoice is made
  const listNow = today ? priceListAt(priceList, today) : null;
  for (const part of parts) {
    let subject;
    let priced;
    const plan = planAt(part.plan || {}, today);
    try {
      subject = tokenInvoiceSubject(part.subject, part.card);
      priced = tokenInvoiceLines({ lessons: part.lessons, plan: planForDirection(plan, subject, part.format), subject: subject || clean(part.card.subject, 80), format: part.format });
    } catch (error) {
      throw fail(error.status || 400, `${lineLabel(part.card, true, part.subject)}: ${error.message}`);
    }
    const format = requestedFormat(part.format);
    const key = `${part.card.id}|${tokenSubjectKey(subject)}|${format}`;
    if (seen.has(key)) throw fail(400, 'Iga õpilane ja aine võib ühisel tunnipaketil olla üks kord.');
    seen.add(key);
    const studentName = clean(part.card.name);
    const formatField = format ? { format } : {};
    priced.lines.forEach((line) => lines.push({ ...line, description: many ? `${studentName} · ${line.description}` : line.description, studentId: part.card.id, studentName, subject, ...formatField, tokenCredits: part.lessons }));
    cardParts.push({ studentId: part.card.id, studentName, subject, ...formatField, tokenCredits: part.lessons, priceCents: priced.priceCents, minutes: priced.minutes, amountCents: priced.amountCents });
    bases.push(listNow && planDiscountable(plan) ? priced.amountCents : 0);
  }
  const discounted = addCombinedDiscount({ lines, cardParts, bases, discount: multiCourseDiscount({ priceList, date: today, invoiceCards: cards, payerCards }) });
  // what one lesson of a discounted line really cost (the package made from it keeps this price)
  cardParts.forEach((part) => { if (part.discountCents) part.netPriceCents = Math.round(part.amountCents / part.tokenCredits); });
  const fields = { ...combinedFields(cards, lines, cardParts), ...discounted };
  const credits = cardParts.reduce((sum, part) => sum + part.tokenCredits, 0);
  const base = manualInvoiceRecord({
    input: { studentId: cards[0].id, description: `Tunnipakett: ${credits} tundi`, amountCents: fields.amountCents, amount: fields.amount, due, note },
    student: cards[0], invoiceNum, nowIso, actor, requestId, signature, linkedAccountEmail,
  });
  return {
    ...base,
    ...fields,
    billingMode: 'lesson_tokens_v1',
    pricingMode: 'plan',
    lessonCount: credits,
    tokenCredits: credits,
    tokenStatus: 'pending',
  };
}

// does this invoice already bill the card for the month (an own monthly invoice or a part of a combined one)?
// a cancelled or fully credited one does not (Fable Д4): the month can be billed again; a corrected invoice's
// replacement keeps the planMonth, so it still blocks
function billsCardForMonth(invoice = {}, cardId, month) {
  if (invoiceIsVoidOrCredited(invoice) || invoice.planMonth !== month) return false;
  return invoice.studentId === cardId || (Array.isArray(invoice.studentIds) && invoice.studentIds.includes(cardId));
}

module.exports = {
  monthlyBillingBlocker, payerKey, sameCardsInput, monthlyItemsInput, planForSubject, planForDirection, monthlyPriced, addCombinedDiscount, checkOnePayer, combinedMonthlyRecord, combinedManualRecord, combinedTokenRecord, billsCardForMonth };
