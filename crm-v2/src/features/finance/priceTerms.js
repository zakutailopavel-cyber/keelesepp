// Price terms of a student card (team request 2026-10-29): „Üldtingimused” = the school's standard hourly rate,
// „Soodustus” = one of the fixed discount rates or an own rate („Muu”), always with a required reason (brother /
// sister, several courses, the school's goodwill, …).
// The invoices keep reading the per-lesson price of studentRevenuePlans (lessonPriceCents + lessonMinutes,
// subjectPrices); the terms only decide how that price is set. Nothing here re-prices a stored plan by itself.

import { tracksOf } from '../students/subjects.js';
import { listHourlyCents, priceListAt, rateIssue, rateKeyFor, RATE_ROWS } from './priceList.js';

// Hinnakiri 2027 (owner 2026-12-13, ./priceList.js): a price that starts on or after the price list's first day is set
// by the list — „Hinnakirjast” = the rate of the subject and level, „Erihind põhjusega” = an own rate with a reason; the
// fixed discount rates below end the day before. Every function here takes the list terms as an optional last
// argument (listTermsFor); without it the price is set the old way, as for every price that starts earlier.

// The school's rates per 60 minutes before the price list. The one place to change them.
export const STANDARD_HOURLY_RATE_CENTS = 2500;
// owner 2026-10-29: „льгота … будет 20, 15 или 12 или свой вариант, который пропишет админ”
export const DISCOUNT_HOURLY_RATES_CENTS = [2000, 1500, 1200];
export const DISCOUNT_REASON_MAX = 300;
export const PRICE_TERMS = [
  { id: 'general', label: 'Üldtingimused' },
  { id: 'discount', label: 'Soodustus' },
];
// rate choices of a row (the card's main subject, or a further subject):
export const CUSTOM_RATE = 'custom'; // „Muu”: an own rate typed by the admin, > 0 and below the standard rate
export const GENERAL_RATE = 'general'; // the standard rate on a discounted card (one subject at 25, another discounted)
export const SAME_RATE = ''; // a further subject billed at the card's rate
// shown (never stored) for a card whose price differs from the standard and has no reason yet
export const LEGACY_REASON_PLACEHOLDER = 'Varasem kokkulepe — põhjus lisamata';

const minutesOf = (value) => Number(value) > 0 ? Number(value) : 60;

export const LIST_TERMS_LABELS = { general: 'Hinnakirjast', discount: 'Erihind põhjusega' };
export const MAX_HOURLY_RATE_CENTS = 1000000;
const NO_LIST_RATE = { level: 'Hinnakirjas pole hinda: õpilasel puudub tase. Lisa tase (Õppesuunad) või vali „Erihind põhjusega”.', subject: 'Seda ainet hinnakirjas ei ole. Vali „Erihind põhjusega”.' };

// The list terms of a price of this card that starts on `validFrom`: null before the list's first day, else
// { list, validFrom, rates: { subject: hourly cents, 0 = none }, issues: { subject: 'level' | 'subject' | '' }, rows }
export function listTermsFor({ priceList, validFrom, student }) {
  const list = priceList ? priceListAt(priceList, validFrom) : null;
  if (!list) return null;
  const rates = {};
  const issues = {};
  const rows = {};
  tracksOf(student || {}).forEach((track) => {
    // the subject's level: its first track that has one (a group and an individual track share the subject)
    if (rates[track.subject]) return;
    rates[track.subject] = listHourlyCents(list, track.subject, track.level);
    issues[track.subject] = rateIssue(track.subject, track.level);
    rows[track.subject] = RATE_ROWS.find((row) => row.key === rateKeyFor(track.subject, track.level))?.label || '';
  });
  return { list, validFrom: list.validFrom, rates, issues, rows };
}
const listRate = (terms, subject) => Math.round(Number(terms?.rates?.[subject]) || 0);
const noListRate = (terms, subject) => NO_LIST_RATE[terms?.issues?.[subject] || 'level'];

// price of one lesson of `minutes` at an hourly rate, whole cents
export function lessonCentsFromHourly(hourlyCents, minutes) {
  return Math.round((Number(hourlyCents) || 0) * minutesOf(minutes) / 60);
}

export function hourlyCentsFromLesson(lessonCents, minutes) {
  return Math.round((Number(lessonCents) || 0) * 60 / minutesOf(minutes));
}

export function centsText(cents) {
  return cents ? (Number(cents) / 100).toFixed(2).replace(/\.00$/, '').replace('.', ',') : '';
}

export function rateLabel(hourlyCents) {
  return `${centsText(hourlyCents)} € / h`;
}

export function isStandardLessonPrice(lessonCents, minutes) {
  return Number(lessonCents) === lessonCentsFromHourly(STANDARD_HOURLY_RATE_CENTS, minutes);
}

// The terms shown for a stored plan. A plan saved with terms keeps them; an older plan is read from its price only
// (all prices at the standard rate → general, otherwise discount with an empty reason). Nothing is written.
export function priceTermsOf(plan, listTerms = null) {
  if (!plan?.lessonPriceCents) return { priceTerms: 'general', discountReason: '', legacy: false };
  // under the price list the stored terms stand: a „hinnakirjast” card whose price no longer matches the list (the
  // level changed) is still a list card — the card says so and the next save re-prices it
  if (listTerms && plan.priceTerms === 'general') return { priceTerms: 'general', discountReason: '', legacy: false };
  const minutes = minutesOf(plan.lessonMinutes);
  const allStandard = isStandardLessonPrice(plan.lessonPriceCents, minutes)
    && Object.values(plan.subjectPrices || {}).every((own) => isStandardLessonPrice(own?.lessonPriceCents, own?.lessonMinutes || minutes));
  if (plan.priceTerms === 'discount') return { priceTerms: 'discount', discountReason: String(plan.discountReason || ''), legacy: false };
  if (allStandard) return { priceTerms: 'general', discountReason: '', legacy: !plan.priceTerms };
  // no terms yet, or stored as general but re-priced elsewhere: shown as a discount, never silently as 25 €/h
  return { priceTerms: 'discount', discountReason: String(plan.discountReason || ''), legacy: true };
}

// The row choice for a stored lesson price: the standard rate (where offered), a fixed discount rate, or „Muu” with
// the stored rate prefilled (`stored: true` — saved unchanged to the cent until the admin edits it).
// fixed: false (a price saved under the price list): an own rate that happens to equal an old fixed one is „Muu”;
// generalCents: the list rate that reads as „Hinnakirjast” there (before the list: the standard 25 €)
export function rateChoiceOf(lessonCents, minutes, { allowGeneral = false, fixed = true, generalCents = STANDARD_HOURLY_RATE_CENTS } = {}) {
  if (allowGeneral && generalCents && Number(lessonCents) === lessonCentsFromHourly(generalCents, minutes)) return { hourlyRate: GENERAL_RATE, customRate: '', stored: false };
  const rate = fixed ? DISCOUNT_HOURLY_RATES_CENTS.find((cents) => Number(lessonCents) === lessonCentsFromHourly(cents, minutes)) : 0;
  if (rate) return { hourlyRate: String(rate), customRate: '', stored: false };
  return { hourlyRate: CUSTOM_RATE, customRate: centsText(hourlyCentsFromLesson(lessonCents, minutes)), stored: true };
}

export function parseRateCents(text) {
  const value = Number(String(text ?? '').trim().replace(',', '.'));
  return Number.isFinite(value) && value > 0 ? Math.round(value * 100) : 0;
}

// a row still showing its stored price untouched: the stored cents are kept exactly
function keptRow(row, was) {
  return Boolean(was?.stored) && row?.hourlyRate === CUSTOM_RATE && was.hourlyRate === CUSTOM_RATE
    && String(row.customRate ?? '').trim() === String(was.customRate ?? '').trim()
    && String(row.lessonMinutes) === String(was.lessonMinutes);
}

function rowError(row, was, { allowSame, allowGeneral, listTerms = null, subject = '' }) {
  const choice = row?.hourlyRate ?? SAME_RATE;
  if (choice === SAME_RATE) return allowSame ? '' : 'Vali tunnitasu.';
  if (choice === GENERAL_RATE) {
    if (!allowGeneral) return 'Vali tunnitasu.';
    return listTerms && !listRate(listTerms, subject) ? noListRate(listTerms, subject) : '';
  }
  if (choice === CUSTOM_RATE) {
    if (keptRow(row, was)) return '';
    const cents = parseRateCents(row.customRate);
    // „Erihind”: any own rate (it may be above the list); before the list an own rate is a discount below 25 €
    if (listTerms) return cents > 0 && cents <= MAX_HOURLY_RATE_CENTS ? '' : 'Sisesta erihind eurodes tunnis, nt 18 või 18,50.';
    return cents > 0 && cents < STANDARD_HOURLY_RATE_CENTS ? '' : `Sisesta oma tunnitasu: üle 0 ja alla ${centsText(STANDARD_HOURLY_RATE_CENTS)} €.`;
  }
  if (!DISCOUNT_HOURLY_RATES_CENTS.includes(Number(choice))) return 'Vali tunnitasu.';
  // owner 2026-12-13: the fixed discount rates end the day before the price list starts
  return listTerms ? `Soodushind ${rateLabel(Number(choice))} lõpeb enne ${listTerms.validFrom.split('-').reverse().join('.')}. Vali „Hinnakirjast” või „Muu” (erihind põhjusega).` : '';
}

// form: { priceTerms, hourlyRate, customRate, discountReason, lessonMinutes, allowGeneral,
//         subjects: { [subject]: { hourlyRate, customRate, lessonMinutes } } }; initial: the form as first shown.
// hourlyRate is a fixed rate ('2000' …), CUSTOM_RATE, GENERAL_RATE or (subjects) SAME_RATE.
// listTerms (listTermsFor) + mainSubject: the price starts under the price list
export function validatePriceTerms(form = {}, initial = null, listTerms = null, mainSubject = '') {
  const errors = {};
  if (!PRICE_TERMS.some((item) => item.id === form.priceTerms)) errors.priceTerms = 'Vali hinnatingimused.';
  if (form.priceTerms === 'general' && listTerms) {
    // „Hinnakirjast”: every subject needs a rate in the list (a level for Estonian)
    if (!listRate(listTerms, mainSubject)) errors.hourlyRate = noListRate(listTerms, mainSubject);
    Object.keys(form.subjects || {}).forEach((subject) => { if (!listRate(listTerms, subject)) errors[`subject:${subject}`] = noListRate(listTerms, subject); });
  }
  if (form.priceTerms === 'discount') {
    const main = rowError(form, initial, { allowSame: false, allowGeneral: Boolean(form.allowGeneral), listTerms, subject: mainSubject });
    if (main) errors.hourlyRate = main;
    const reason = String(form.discountReason || '').trim();
    if (!reason) errors.discountReason = listTerms ? 'Kirjuta erihinna põhjus (nt kooli kulul, töötaja laps).' : 'Kirjuta soodustuse põhjus (nt vend või õde, mitu kursust).';
    else if (reason.length > DISCOUNT_REASON_MAX) errors.discountReason = `Põhjus on kuni ${DISCOUNT_REASON_MAX} märki.`;
    Object.entries(form.subjects || {}).forEach(([subject, row]) => {
      const error = rowError(row, initial?.subjects?.[subject], { allowSame: true, allowGeneral: true, listTerms, subject });
      if (error) errors[`subject:${subject}`] = error;
    });
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

// The price one subject of a card is billed at, read the way the invoices read it (monthlyBilling.js subjectParts,
// functions/combined-invoice-core.js planForSubject): the card's main subject is the card's price; a further subject
// its own entry in subjectPrices (its minutes fall back to the card's), else the card's price ({ fallback: true }).
// lessonPriceCents 0 = no price set.
export function billedSubjectPrice(plan, subject, main) {
  const card = { lessonPriceCents: Math.max(0, Math.round(Number(plan?.lessonPriceCents) || 0)), lessonMinutes: minutesOf(plan?.lessonMinutes) };
  const own = subject && subject !== main ? plan?.subjectPrices?.[subject] : null;
  if (own?.lessonPriceCents) return { lessonPriceCents: Math.round(Number(own.lessonPriceCents)), lessonMinutes: minutesOf(own.lessonMinutes || card.lessonMinutes), fallback: false };
  return { ...card, fallback: Boolean(subject && subject !== main) };
}

// Per-lesson prices for the plan from a valid terms form. An untouched stored „Muu” keeps its cents exactly;
// a subject „sama kui kaardil” stays unwritten while the card keeps its stored price (billed at the card's price).
// listTerms + mainSubject (Hinnakiri 2027): „Hinnakirjast” prices every subject at its own list rate (0 = the list
// has none: validatePriceTerms stops the save).
export function lessonPricesFromTerms(form, initial = null, plan = null, listTerms = null, mainSubject = '') {
  const minutes = minutesOf(form.lessonMinutes);
  const general = form.priceTerms === 'general';
  const standard = (subject) => (listTerms ? listRate(listTerms, subject) : STANDARD_HOURLY_RATE_CENTS);
  const rowHourly = (row, cardHourly, subject) => {
    const choice = row?.hourlyRate ?? SAME_RATE;
    if (choice === SAME_RATE) return cardHourly;
    if (choice === GENERAL_RATE) return standard(subject);
    if (choice === CUSTOM_RATE) return parseRateCents(row.customRate);
    return Number(choice) || 0;
  };
  const mainKept = !general && plan?.lessonPriceCents && keptRow(form, initial);
  const hourlyCents = general ? standard(mainSubject)
    : (mainKept ? hourlyCentsFromLesson(plan.lessonPriceCents, minutes) : rowHourly(form, 0, mainSubject));
  const lessonPriceCents = mainKept ? plan.lessonPriceCents : lessonCentsFromHourly(hourlyCents, minutes);
  const subjectPrices = {};
  Object.entries(form.subjects || {}).forEach(([subject, row]) => {
    const rowMinutes = minutesOf(row?.lessonMinutes);
    const stored = plan?.subjectPrices?.[subject];
    if (!general && stored?.lessonPriceCents && keptRow(row, initial?.subjects?.[subject])) {
      subjectPrices[subject] = { lessonPriceCents: stored.lessonPriceCents, lessonMinutes: stored.lessonMinutes || rowMinutes };
      return;
    }
    // left unwritten, the invoices bill it at the card's price AND length; a subject set to its own length gets the
    // card's hourly rate written explicitly, so the length on the screen is the length billed (#bug 2026-11-06)
    if (!general && (row?.hourlyRate ?? SAME_RATE) === SAME_RATE && mainKept && !stored?.lessonPriceCents && rowMinutes === minutes) return;
    const ownHourly = general ? standard(subject) : rowHourly(row, hourlyCents, subject);
    subjectPrices[subject] = { lessonPriceCents: lessonCentsFromHourly(ownHourly, rowMinutes), lessonMinutes: rowMinutes };
  });
  return { lessonPriceCents, hourlyRateCents: hourlyCents, subjectPrices };
}
