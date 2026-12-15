// „Üleminek 1.01.2027” (owner 2026-12-13, Hinnakiri 2027): one screen that moves every active card from its present
// price to the price list — what each card pays now, what it pays from the list's start date, and which cards a person
// has to look at first. Pure logic, no Firestore: transitionRows() is the preview, nextPlanFields() is exactly what
// services/firebase/priceTransition.js writes for one applied row.
//
// Decision rules (per card):
//   moves to the list   „Üldtingimused”, or an old fixed discount 20 / 15 / 12 €/h (they end with the list's start)
//   „Erihind jääb”      „Soodustus” with another own rate — never changed here; without a reason: „vaata üle”
//   cannot be applied   Estonian without a level, a subject that is not in the list, no plan / no price,
//                       a price that already starts later than the list
//   warnings            no payer on the card (the price still applies); a subject rising by more than 10 €/h is
//                       applied only when its box is ticked
//   „juba hinnakirjas”  already at the list price with that start date — not written
// Only individual prices move (the card's price = its main subject, further subjects = subjectPrices); group prices
// stay as they are. Every amount is whole cents.

import {
  discountCents, lessonCentsFromHourly, listHourlyCents, multiCoursePercent, normalizePriceList, payerIdOf, cardCourses, rateIssue, rateKeyFor,
} from './priceList.js';
import { DISCOUNT_HOURLY_RATES_CENTS, STANDARD_HOURLY_RATE_CENTS, billedSubjectPrice, centsText, hourlyCentsFromLesson, priceTermsOf } from './priceTerms.js';
import { weeklyForecastCents } from './subjectBilling.js';
import { mainSubject, tracksOf } from '../students/subjects.js';
import { nextPriceHistory, priceTermsRecord, subjectPricesOf } from '../../services/firebase/revenuePlans.js';

export const BIG_JUMP_CENTS = 1000; // a subject rising by MORE than this per hour waits for a tick
const PAYER_EMAIL_FIELDS = ['payerEmail', 'parentEmail', 'billingEmail', 'contactEmail', 'guardianEmail', 'email'];
const ISSUE_LABELS = {
  level: 'lisa tase',
  subject: 'aine pole hinnakirjas',
  price: 'hind puudub',
  later: 'hind algab hiljem — muuda kaardil',
};

const clean = (value) => String(value ?? '').trim();
const sameSubject = (left, right) => clean(left).toLocaleLowerCase('et') === clean(right).toLocaleLowerCase('et');
const cardCounts = (card) => Boolean(card) && card.active !== false && !card.mergedIntoStudentId && !card.mergedInto;
const euro = (cents) => `${centsText(cents) || '0'} €`;
const dmy = (date) => { const [year, month, day] = String(date || '').split('-').map(Number); return year ? `${day}.${String(month).padStart(2, '0')}.${year}` : ''; };
export const shortDate = (date) => { const [, month, day] = String(date || '').split('-').map(Number); return month ? `${day}.${String(month).padStart(2, '0')}` : ''; };
export const fullDate = dmy;

// the individual subjects of a card with the level each is priced by: [{ subject, level }]
function cardSubjects(student) {
  // the same tracks, in the same order, as students/subjects.js tracksOf (which drops the format)
  const stored = (Array.isArray(student.enrollments) && student.enrollments.length ? student.enrollments : [student]).filter((track) => track && track.active !== false);
  const bySubject = new Map();
  tracksOf(student).forEach((track, index) => {
    const entry = bySubject.get(track.subject) || { subject: track.subject, level: '', individual: false };
    // the level of the individual track wins over a group track of the same subject
    const individual = clean(stored[index]?.format) !== 'group';
    if (track.level && (!entry.level || (individual && !entry.individual))) { entry.level = track.level; entry.individual = individual; }
    bySubject.set(track.subject, entry);
  });
  return [...bySubject.values()].map(({ subject, level }) => ({ subject, level }));
}

function shortSubject(subject, level) {
  const name = clean(subject).toLocaleLowerCase('et');
  if (!name || name.includes('eesti')) return clean(level) || 'tase puudu';
  if (name.includes('matemaatika')) return 'matem.';
  if (name.includes('inglise')) return 'inglise k.';
  return name;
}

// What a card is billed at once it is on the list: { lessonPriceCents, lessonMinutes, hourlyRateCents, subjectPrices }.
// subjects: the row's subjects ({ subject, level, main, priceKey, lessonMinutes }). A subject price of a subject the card
// no longer studies stays as it is.
export function listTarget(subjects, plan, priceList) {
  const minutes = Number(plan?.lessonMinutes) > 0 ? Number(plan.lessonMinutes) : 60;
  const main = subjects.find((item) => item.main) || subjects[0];
  const hourlyRateCents = main ? listHourlyCents(priceList, main.subject, main.level) : 0;
  const subjectPrices = { ...subjectPricesOf(plan?.subjectPrices) };
  subjects.filter((item) => item !== main).forEach((item) => {
    const hourly = listHourlyCents(priceList, item.subject, item.level);
    const own = Number(item.lessonMinutes) > 0 ? Number(item.lessonMinutes) : minutes;
    subjectPrices[item.priceKey || item.subject] = { lessonPriceCents: lessonCentsFromHourly(hourly, own), lessonMinutes: own };
  });
  return { lessonPriceCents: lessonCentsFromHourly(hourlyRateCents, minutes), lessonMinutes: minutes, hourlyRateCents, subjectPrices };
}

const sortedPrices = (value) => JSON.stringify(Object.entries(subjectPricesOf(value)).sort(([left], [right]) => left.localeCompare(right)));

// already „Üldtingimused” at the list price, starting on (or after) the list's date: nothing to write
export function isOnList(plan, target, priceList) {
  return Boolean(plan) && plan.priceTerms === 'general'
    && clean(plan.validFrom) >= priceList.validFrom
    && Math.round(Number(plan.lessonPriceCents) || 0) === target.lessonPriceCents
    && sortedPrices(plan.subjectPrices) === sortedPrices(target.subjectPrices);
}

const monthlyFromWeekly = (weeklyCents) => Math.round(weeklyCents * 52 / 12);

function rowFor(student, plan, list, payer) {
  const main = mainSubject(student);
  const priced = Boolean(plan && Math.round(Number(plan.lessonPriceCents) || 0) > 0);
  const terms = priceTermsOf(plan);
  const priceKeys = Object.keys(plan?.subjectPrices || {});
  const subjects = cardSubjects(student).map(({ subject, level }) => {
    const isMain = sameSubject(subject, main);
    const priceKey = isMain ? '' : (priceKeys.find((key) => sameSubject(key, subject)) || subject);
    const billed = billedSubjectPrice(plan, isMain ? main : priceKey, main);
    const stored = !isMain && plan?.subjectPrices?.[priceKey]?.lessonPriceCents ? plan.subjectPrices[priceKey] : null;
    const issue = rateIssue(subject, level);
    const currentHourlyCents = priced ? hourlyCentsFromLesson(billed.lessonPriceCents, billed.lessonMinutes) : 0;
    const newHourlyCents = listHourlyCents(list, subject, level);
    return {
      subject, level, main: isMain, priceKey,
      // its own lesson length only when the subject had its own price; else the card's (nextPlanFields)
      lessonMinutes: stored ? billed.lessonMinutes : 0,
      currentHourlyCents, currentLessonCents: priced ? billed.lessonPriceCents : 0, currentMinutes: billed.lessonMinutes,
      rateKey: rateKeyFor(subject, level), issue,
      newHourlyCents,
      newNetHourlyCents: newHourlyCents - discountCents(newHourlyCents, payer.percent),
    };
  });
  if (!subjects.some((item) => item.main) && subjects.length) subjects[0].main = true;

  const fixedRates = [STANDARD_HOURLY_RATE_CENTS, ...DISCOUNT_HOURLY_RATES_CENTS];
  const ownRate = priced && subjects.some((item) => !fixedRates.includes(item.currentHourlyCents));
  const oldDiscount = priced && !ownRate && subjects.some((item) => DISCOUNT_HOURLY_RATES_CENTS.includes(item.currentHourlyCents));
  // a plan stored as „Üldtingimused” always follows the list, whatever its rate; an own rate with „Soodustus” (or a
  // plan from before price terms existed) is an agreed price
  const special = priced && ownRate && plan.priceTerms !== 'general';
  const hasPayer = Boolean(payerIdOf(student)) || PAYER_EMAIL_FIELDS.some((field) => clean(student[field]));

  const flags = [];
  let status = 'apply';
  const target = priced && !special ? listTarget(subjects, plan, list) : null;
  if (!priced) {
    status = 'blocked';
    flags.push({ code: 'price', tone: 'warn', label: ISSUE_LABELS.price });
  } else if (special) {
    status = 'special';
    flags.push({ code: 'special', tone: 'dark', label: 'Erihind jääb' });
    if (!clean(plan.discountReason)) flags.push({ code: 'special-no-reason', tone: 'warn', label: 'Erihind põhjuseta — vaata üle' });
  } else {
    const issues = [...new Set(subjects.map((item) => item.issue).filter(Boolean))];
    if (issues.length) {
      status = 'blocked';
      issues.forEach((code) => flags.push({ code, tone: 'warn', label: ISSUE_LABELS[code] }));
    } else if (isOnList(plan, target, list)) {
      status = 'already';
      flags.push({ code: 'already', tone: 'muted', label: 'juba hinnakirjas' });
    } else if (clean(plan.validFrom) > list.validFrom) {
      status = 'blocked';
      flags.push({ code: 'later', tone: 'warn', label: ISSUE_LABELS.later });
    } else {
      flags.push({ code: 'list', tone: 'blue', label: 'hinnakiri' });
      const jump = Math.max(...subjects.map((item) => item.newHourlyCents - item.currentHourlyCents));
      if (jump > BIG_JUMP_CENTS) {
        status = 'review';
        flags.push({ code: 'jump', tone: 'warn', label: `+${euro(jump)} · vaata üle` });
      }
    }
  }
  const moves = status === 'apply' || status === 'review' || status === 'already';
  if (moves && payer.percent > 0) flags.push({ code: 'multi', tone: 'blue', label: `−${payer.percent} %` });
  if (!hasPayer) flags.push({ code: 'payer', tone: 'warn', label: 'maksja puudu' });

  // forecast only: the plan's lessons per week × 52 / 12, the new one less the payer's multi-course discount
  let monthlyNowCents = priced ? monthlyFromWeekly(weeklyForecastCents(plan)) : 0;
  let monthlyNewCents = monthlyNowCents;
  if (status === 'apply' || status === 'review') {
    const gross = monthlyFromWeekly(weeklyForecastCents({ ...plan, lessonPriceCents: target.lessonPriceCents, subjectPrices: target.subjectPrices }));
    monthlyNewCents = gross - discountCents(gross, payer.percent);
  }
  if (!priced) { monthlyNowCents = 0; monthlyNewCents = 0; }

  const name = clean(student.name) || clean(plan?.studentName) || 'Nimetu õpilane';
  return {
    studentId: student.id,
    studentName: name,
    label: `${name} · ${subjects.map((item) => shortSubject(item.subject, item.level)).join(' + ')}`,
    subjects,
    hasPlan: Boolean(plan),
    planUpdatedAt: clean(plan?.updatedAt),
    planValidFrom: clean(plan?.validFrom),
    priceTerms: terms.priceTerms,
    discountReason: clean(plan?.discountReason),
    currentKind: !priced ? 'none' : special ? 'special' : oldDiscount ? 'discount' : 'general',
    payerId: payer.id,
    payerCourses: payer.courses,
    discountPercent: moves ? payer.percent : 0,
    hasPayer,
    status,
    flags,
    // 'apply' is ticked from the start, a big jump ('review') only by hand; the rest cannot be applied
    applicable: status === 'apply' || status === 'review',
    defaultSelected: status === 'apply',
    needsDecision: status === 'blocked' || status === 'review' || flags.some((flag) => flag.code === 'special-no-reason'),
    monthlyNowCents,
    monthlyNewCents,
    monthlyChangeCents: monthlyNewCents - monthlyNowCents,
  };
}

// students: the cards (students collection), plans: studentRevenuePlans, priceList: accountingSettings/priceList (or
// nothing: the owner's decided list) → one row per active card
export function transitionRows({ students = [], plans = [], priceList = null } = {}) {
  const list = normalizePriceList(priceList);
  const planById = new Map((plans || []).filter(Boolean).map((plan) => [clean(plan.studentId || plan.id), plan]));
  const cards = (students || []).filter((card) => cardCounts(card) && card.id);
  // a payer's courses = every active card of the same parent account; a card without one counts alone
  const coursesByPayer = new Map();
  cards.forEach((card) => {
    const payerId = payerIdOf(card);
    if (payerId) coursesByPayer.set(payerId, (coursesByPayer.get(payerId) || 0) + cardCourses(card).length);
  });
  return cards
    .filter((card) => planById.has(card.id) || tracksOf(card).length > 0)
    .map((card) => {
      const payerId = payerIdOf(card);
      const courses = payerId ? coursesByPayer.get(payerId) : cardCourses(card).length;
      return rowFor(card, planById.get(card.id) || null, list, { id: payerId, courses, percent: multiCoursePercent(list, courses) });
    })
    .sort((left, right) => left.studentName.localeCompare(right.studentName, 'et', { sensitivity: 'base' }));
}

// the three tiles; selectedIds (optional) narrows the forecast and the count to the rows that will be applied
export function transitionSummary(rows = [], selectedIds = null) {
  const chosen = (row) => row.applicable && (!selectedIds || selectedIds.has(row.studentId));
  return {
    students: rows.length,
    monthlyChangeCents: rows.filter(chosen).reduce((sum, row) => sum + row.monthlyChangeCents, 0),
    needsDecision: rows.filter((row) => row.needsDecision).length,
    toApply: rows.filter(chosen).length,
  };
}

export const defaultSelection = (rows = []) => new Set(rows.filter((row) => row.defaultSelected).map((row) => row.studentId));

// Exactly the fields written for an applied row; everything else in the plan stays untouched. The price it replaces
// goes to priceHistory (never deleted), so lessons before validFrom keep the old price (priceList.js planAt).
// actor: { name, uid }.
export function nextPlanFields(row, plan, priceListRaw, actor = {}, nowIso = new Date().toISOString()) {
  const priceList = normalizePriceList(priceListRaw);
  const target = listTarget(row.subjects, plan, priceList);
  const next = { lessonPriceCents: target.lessonPriceCents, lessonMinutes: target.lessonMinutes, subjectPrices: target.subjectPrices, validFrom: priceList.validFrom };
  const terms = priceTermsRecord({ priceTerms: 'general', hourlyRateCents: target.hourlyRateCents }, plan, { at: nowIso, name: actor.name, uid: actor.uid });
  return {
    lessonPriceCents: target.lessonPriceCents,
    subjectPrices: target.subjectPrices,
    ...terms,
    validFrom: priceList.validFrom,
    priceHistory: nextPriceHistory(plan, next),
    updatedAt: nowIso,
    updatedBy: clean(actor.name),
    updatedByUid: clean(actor.uid),
  };
}

// ---- „Laadi Excel” ----
const STATUS_LABELS = { apply: 'läheb hinnakirja', review: 'suur hüpe — vaata üle', special: 'erihind jääb', blocked: 'ei saa rakendada', already: 'juba hinnakirjas' };
const KIND_LABELS = { general: 'üldtingimused', discount: 'vana soodushind', special: 'erihind', none: '' };
const amount = (cents) => Math.round(Number(cents) || 0) / 100;
export const EXPORT_HEADER = ['Õpilane', 'Kaardi kood', 'Aine', 'Tase', 'Praegu €/h', 'Praegune tunnihind €', 'Tunni pikkus (min)', 'Praegused tingimused', 'Põhjus', 'Hinnakiri €/h', 'Kursusi maksjal', 'Soodustus %', 'Pärast soodustust €/h', 'Muutus kuus € (prognoos)', 'Olek', 'Märkused'];

// one line per subject of a card; the card's monthly change stands on its first line only (so the column adds up)
export function exportRows(rows = []) {
  const lines = [EXPORT_HEADER];
  rows.forEach((row) => {
    const moves = row.status === 'apply' || row.status === 'review' || row.status === 'already';
    const subjects = row.subjects.length ? row.subjects : [{ subject: '', level: '' }];
    subjects.forEach((item, index) => {
      lines.push([
        row.studentName, row.studentId, item.subject, item.level,
        item.currentHourlyCents ? amount(item.currentHourlyCents) : '', item.currentLessonCents ? amount(item.currentLessonCents) : '', item.currentLessonCents ? item.currentMinutes : '',
        KIND_LABELS[row.currentKind] || '', row.discountReason,
        moves && item.newHourlyCents ? amount(item.newHourlyCents) : '', row.payerCourses, row.discountPercent,
        moves && item.newHourlyCents ? amount(item.newNetHourlyCents) : '',
        index === 0 ? amount(row.monthlyChangeCents) : '',
        STATUS_LABELS[row.status] || '', row.flags.filter((flag) => flag.tone === 'warn').map((flag) => flag.label).join('; '),
      ]);
    });
  });
  return lines;
}

// the stored plans as they are now, one per line (the backup taken before „Rakenda”)
export function backupRows(rows = [], plans = []) {
  const planById = new Map((plans || []).filter(Boolean).map((plan) => [clean(plan.studentId || plan.id), plan]));
  return [['Kaardi kood', 'Õpilane', 'Plaan (JSON)'], ...rows.filter((row) => planById.has(row.studentId)).map((row) => [row.studentId, row.studentName, JSON.stringify(planById.get(row.studentId))])];
}

const esc = (value) => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cell = (value, style = '') => `<Cell${style ? ` ss:StyleID="${style}"` : ''}><Data ss:Type="${typeof value === 'number' ? 'Number' : 'String'}">${esc(value)}</Data></Cell>`;
const sheet = (name, widths, lines) => `<Worksheet ss:Name="${esc(name)}"><Table>${widths.map((width) => `<Column ss:Width="${width}"/>`).join('')}${lines.map((line, index) => `<Row>${line.map((value) => cell(value, index === 0 ? 'head' : '')).join('')}</Row>`).join('\n')}</Table></Worksheet>`;

// SpreadsheetML 2003 (the same format as accounting/accountingExcel.js: opens in Excel, LibreOffice and Numbers)
export function transitionWorkbook(rows, plans, priceListRaw) {
  const priceList = normalizePriceList(priceListRaw);
  return `<?xml version="1.0" encoding="UTF-8"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
<Styles><Style ss:ID="head"><Font ss:Bold="1"/><Interior ss:Color="#EEF1FF" ss:Pattern="Solid"/></Style></Styles>
${sheet(`Hinnad ${dmy(priceList.validFrom)}`, [150, 130, 100, 60, 70, 90, 80, 110, 160, 80, 80, 70, 100, 110, 130, 220], exportRows(rows))}
${sheet('Varukoopia', [130, 150, 600], backupRows(rows, plans))}
</Workbook>`;
}

export const exportFileName = (priceListRaw) => `hinnad-uleminek-${normalizePriceList(priceListRaw).validFrom}.xls`;

// texts shared by the panel and its tests
export function hourlyText(subjects, field) {
  const values = [...new Set(subjects.map((item) => item[field]))];
  return values.map((cents) => (cents ? euro(cents) : '?')).join(' · ');
}
export const changeText = (cents) => `${cents > 0 ? '+' : cents < 0 ? '−' : ''}${euro(Math.abs(cents))}`;
