// „Lõpeta õpe” (end of studies, docs/ACCOUNTING.md „Õppe lõpetamine”): the rules of the wizard, no Firebase here.
// A family leaves: the weekly series end on the last day, every child + subject is settled (paid lessons − held
// lessons = refund or debt), and the server credits the unused lessons (financeApi /students/leave/settle).
import { eventOccursOn, occurrencesForDates, shiftDate } from '../../calendar/calendarView.js';
import { invoiceBillsNothing, isChargeable, payerKey, studentLessonBalances } from '../../finance/monthlyBilling.js';
import { cardBillingMode, subjectBilling } from '../../finance/subjectBilling.js';
import { itemSubject, mainSubject, subjectsOf } from '../subjects.js';

const PACKAGE_COUNTED = new Set(['active', 'depleted']);
const round2 = (value) => Math.round(value * 100) / 100;
const dateOf = (value) => String(value || '').slice(0, 10);
const isoMonth = (date) => String(date || '').slice(0, 7);

export const euro = (cents) => `${((Number(cents) || 0) / 100).toFixed(2).replace('.', ',')}`;
export const shortDate = (date) => String(date || '').split('-').reverse().join('.');
const num = (value) => String(round2(Number(value) || 0)).replace('.', ',');

// the other cards of the same payer (the server's combined-invoice payerKey): offered with a tick, the shown card first
export function samePayerCards(student, students = []) {
  if (!student) return [];
  const key = payerKey(student);
  const others = students.filter((item) => item && item.id !== student.id && item.active !== false && !item.trashedAt && payerKey(item) === key);
  return [student, ...others.sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'et'))];
}

// days from..to (both included)
function daysBetween(from, to) {
  const days = [];
  for (let day = from; day <= to && days.length < 800; day = shiftDate(day, 1)) days.push(day);
  return days;
}

// Step 2: what happens to the calendar. A weekly series that still runs after the last day gets endDate = lastDay (the
// series and its history stay; a series that starts after the last day is cancelled as a whole); a one-off lesson after
// the last day becomes „Tühistatud”. Group lessons are only listed (the child leaves the group on the group's page).
export function schedulePlan({ entries = [], groupEvents = [], lastDay, horizonDays = 182 }) {
  const horizon = daysBetween(shiftDate(lastDay, 1), shiftDate(lastDay, horizonDays));
  const actions = entries.filter((entry) => entry && !entry.isGroup && entry.status !== 'Tühistatud').map((entry) => {
    const futureCount = horizon.filter((date) => eventOccursOn(entry, date)).length;
    if (entry.recurring) {
      const start = entry.startDate || entry.date || '';
      if (entry.endDate && entry.endDate <= lastDay) return null;
      if (!futureCount && !(start > lastDay)) return null;
      return { entry, kind: start > lastDay ? 'cancel' : 'end', futureCount };
    }
    return (entry.date || '') > lastDay ? { entry, kind: 'cancel', futureCount: 1 } : null;
  }).filter(Boolean);
  const groups = groupEvents.filter((event) => horizon.some((date) => eventOccursOn(event, date)));
  return { actions, groups: [...new Map(groups.map((event) => [event.groupId || event.id, event])).values()] };
}

// lessons in the calendar up to the last day that have no mark: they must be marked first (a held lesson takes a
// lesson, a notified absence does not — the settlement would be wrong). from = the start of the counted period.
export function unmarkedLessons({ student, entries = [], groupEvents = [], lessons = [], from, lastDay }) {
  if (!from || from > lastDay) return [];
  const own = lessons.filter((lesson) => lesson.studentId === student.id);
  const marked = new Set();
  own.forEach((lesson) => {
    if (lesson.scheduleId && (lesson.occurrenceDate || lesson.date)) marked.add(`${lesson.scheduleId}:${lesson.occurrenceDate || lesson.date}`);
    if (lesson.groupLessonId && lesson.date) marked.add(`${lesson.groupLessonId}@${lesson.date}`);
    if (lesson.date) marked.add(`@${lesson.date}`);
  });
  const events = [...entries.filter((entry) => !entry.isGroup), ...groupEvents];
  return occurrencesForDates(events, daysBetween(from, lastDay))
    .filter((item) => (item.status || 'Planeeritud') === 'Planeeritud'
      && !marked.has(`${item.id}:${item.occurrenceDate}`)
      && !(item.groupLessonId && marked.has(`${item.groupLessonId}@${item.occurrenceDate}`))
      && !marked.has(`@${item.occurrenceDate}`))
    .map((item) => ({ date: item.occurrenceDate, time: item.time || '', subject: itemSubject(item, student) || mainSubject(student), studentId: student.id }));
}

// the marks of one child + subject from..lastDay: Toimunud / Puudus_eta (both take a lesson when chargeable) / Puudus_p
function markCounts(lessons, student, subject, main, from, lastDay) {
  const mine = lessons.filter((lesson) => lesson.studentId === student.id
    && dateOf(lesson.date) >= from && dateOf(lesson.date) <= lastDay
    && (!subject || (itemSubject(lesson, student) || main) === subject));
  const count = (status) => mine.filter((lesson) => lesson.status === status).length;
  return { held: count('Toimunud'), noShow: count('Puudus_eta'), notified: count('Puudus_p') };
}

const subjectPriceCents = (plan, subject, main) => {
  const own = plan?.subjectPrices?.[subject];
  return Math.max(0, Math.round(Number(own && subject !== main ? own.lessonPriceCents : plan?.lessonPriceCents) || 0));
};

// the price of one lesson of a package: its own lesson price, else its amount / lessons
const packageUnitCents = (item) => Math.max(0, Math.round(Number(item.lessonPriceCents) || ((Number(item.priceCents) || 0) / Math.max(1, Number(item.grantedCredits) || 1))));

// what can still be credited on an invoice (its original amount minus earlier credit notes) — the server's check
export function invoiceOpenCents(invoice = {}) {
  const original = Number.isInteger(invoice.amountCents) ? invoice.amountCents : Math.round((Number(invoice.amount) || 0) * 100);
  return Math.max(0, original - (Number(invoice.creditedAmountCents) || 0));
}

// the owner's own FIE invoices are not credited here (functions/invoice-issuer-core.js isFieInvoice)
const isFie = (invoice = {}) => invoice?.issuer === 'fie';

// Step 3: one row per child + subject.
// - lesson packages (Tunnipakett): paid = bought, held = taken, left × the package's lesson price comes back; owed
//   lessons (held with no package left) are a debt at the card's price;
// - monthly invoices: the card's balance (monthlyBilling studentLessonBalances: paid by invoices − held) × the price;
//   a minus balance is a debt.
// amountCents > 0 = refund, < 0 = debt. sources: where the money is credited (newest invoice first) and which packages
// lose their lessons.
export function settlementRows({ student, plan = null, invoices = [], lessons = [], packages = [], owed = [], unmarked = [], lastDay }) {
  const main = mainSubject(student);
  const rows = [];
  const counted = packages.filter((item) => item.studentId === student.id && PACKAGE_COUNTED.has(item.status));
  const packageSubjects = [...new Set(counted.map((item) => String(item.tokenSubject || '').trim()))];
  packageSubjects.forEach((key) => {
    const subject = key || main;
    const mine = counted.filter((item) => String(item.tokenSubject || '').trim() === key)
      .sort((a, b) => `${a.issuedAt || ''}:${a.createdAt || ''}`.localeCompare(`${b.issuedAt || ''}:${b.createdAt || ''}`));
    const from = dateOf(mine[0]?.issuedAt || mine[0]?.createdAt) || lastDay;
    const owedHere = owed.filter((item) => item.studentId === student.id && item.status === 'needs_attention' && (!key || String(item.subject || '') === key || !item.subject));
    const owedCredits = owedHere.reduce((n, item) => n + (Number(item.credits) || 1), 0);
    const sources = mine.filter((item) => Number(item.balanceCredits) > 0).map((item) => {
      const credits = Math.max(0, Math.floor(Number(item.balanceCredits) || 0));
      const unit = packageUnitCents(item);
      const invoice = invoices.find((entry) => entry.id === item.sourceInvoiceId);
      const usable = Boolean(item.sourceInvoiceId) && !isFie(invoice);
      // share = the lessons left at the package's price; max = what its invoice can still credit (a changed amount)
      const maxCents = usable ? (invoice ? invoiceOpenCents(invoice) : credits * unit) : 0;
      return { invoiceId: usable ? item.sourceInvoiceId : '', invoiceNum: item.sourceInvoiceNum || '', studentPackageId: item.id, credits, unitCents: unit, shareCents: Math.min(credits * unit, maxCents), maxCents };
    });
    const left = mine.reduce((n, item) => n + (Number(item.balanceCredits) || 0), 0) - owedCredits;
    const ownPrice = subjectPriceCents(plan, subject, main) || packageUnitCents(mine[mine.length - 1] || {});
    const amountCents = sources.reduce((sum, item) => sum + item.credits * item.unitCents, 0) - owedCredits * ownPrice;
    rows.push({
      key: `${student.id}|${subject}|package`,
      studentId: student.id,
      studentName: student.name || '',
      subject,
      billing: 'package',
      sourceLabel: `Pakett ${[...new Set(mine.map((item) => item.sourceInvoiceNum).filter(Boolean))].join(', ') || '(arveta)'}`,
      paid: mine.reduce((n, item) => n + (Number(item.grantedCredits) || 0), 0),
      ...markCounts(lessons, student, key ? subject : '', main, from, lastDay),
      unmarked: unmarked.filter((item) => item.studentId === student.id && (!key || item.subject === subject)).length,
      left,
      unitPriceCents: sources[0]?.unitCents || ownPrice,
      amountCents,
      sources,
      noInvoice: sources.some((item) => !item.invoiceId),
      shareCents: sources.reduce((sum, item) => sum + item.credits * item.unitCents, 0),
    });
  });
  const month = isoMonth(lastDay);
  const balances = plan ? studentLessonBalances({ student, plan, invoices, lessons, month }) : [];
  balances.forEach((balance) => {
    const subject = balance.subject || main;
    if (rows.some((row) => row.subject === subject && row.billing === 'package')) return;
    const price = subjectPriceCents(plan, subject, main);
    const monthly = invoices.filter((invoice) => invoice.planMonth && invoice.planMonth <= month && !invoiceBillsNothing(invoice)
      && (invoice.studentId === student.id || (invoice.studentIds || []).includes(student.id)) && !isFie(invoice))
      .sort((a, b) => `${b.planMonth}:${b.date || ''}`.localeCompare(`${a.planMonth}:${a.date || ''}`));
    const from = `${balance.start}-01`;
    rows.push({
      key: `${student.id}|${subject}|${balance.format || 'monthly'}`,
      studentId: student.id,
      studentName: student.name || '',
      subject: balance.label || subject,
      creditSubject: subject,
      billing: 'monthly',
      sourceLabel: `Kuuarved alates ${balance.start}`,
      paid: balance.paid,
      ...markCounts(lessons, student, balances.length > 1 || balance.subject ? subject : '', main, from, lastDay),
      unmarked: unmarked.filter((item) => item.studentId === student.id && (!balance.subject || item.subject === subject)).length,
      left: balance.left,
      unitPriceCents: price,
      amountCents: Math.round(balance.left * price),
      sources: monthly.map((invoice) => ({ invoiceId: invoice.id, invoiceNum: invoice.num || '', studentPackageId: '', credits: 0, shareCents: invoiceOpenCents(invoice), maxCents: invoiceOpenCents(invoice) })),
    });
  });
  // a subject billed after the lessons („Tegelikud tunnid”) or with nothing to settle: shown, nothing credited
  subjectsOf(student).forEach((subject) => {
    if (rows.some((row) => (row.creditSubject || row.subject) === subject)) return;
    const mode = plan ? (subjectBilling(plan, subject, main)?.billingMode || cardBillingMode(plan)) : '';
    rows.push({
      key: `${student.id}|${subject}|none`, studentId: student.id, studentName: student.name || '', subject,
      billing: mode === 'actual' ? 'actual' : 'none',
      sourceLabel: mode === 'actual' ? 'Arve tegelike tundide järgi' : 'Makstud tunde pole',
      paid: 0, ...markCounts(lessons, student, subject, main, `${month}-01`, lastDay),
      unmarked: unmarked.filter((item) => item.studentId === student.id && item.subject === subject).length,
      left: 0, unitPriceCents: subjectPriceCents(plan, subject, main), amountCents: 0, sources: [],
    });
  });
  return rows;
}

// a row's chargeable lessons that were held after its start (for a check in tests / the summary)
export const chargeableCount = (lessons, plan) => lessons.filter((lesson) => isChargeable(lesson, plan || {})).length;

export function parseEuro(value) {
  const text = String(value ?? '').replace(/\s/g, '').replace(',', '.');
  if (!text) return null;
  const amount = Number(text);
  return Number.isFinite(amount) ? Math.round(amount * 100) : NaN;
}

// the amount that is settled for a row: the admin's changed amount, else the computed one
export function finalAmount(row, overrides = {}) {
  const changed = overrides[row.key];
  return changed === undefined || changed === null || Number.isNaN(changed) ? row.amountCents : changed;
}

// the server items of one row: the money goes to its sources in order (a package first takes its own lessons' share,
// then — for a changed, larger amount — what its invoice can still credit; monthly invoices newest first), every package
// of the row loses the lessons it has left, also when no money comes back (the family leaves).
// → { items, unallocatedCents }
export function rowItems(row, amountCents) {
  let rest = Math.max(0, amountCents);
  const given = row.sources.map((source) => {
    const money = Math.min(rest, Math.max(0, source.invoiceId ? source.shareCents : 0));
    rest -= money;
    return money;
  });
  row.sources.forEach((source, index) => {
    if (rest <= 0 || !source.invoiceId) return;
    const extra = Math.min(rest, Math.max(0, source.maxCents - given[index]));
    given[index] += extra;
    rest -= extra;
  });
  const items = row.sources.map((source, index) => {
    const money = given[index];
    const unit = source.unitCents || row.unitPriceCents || 0;
    return {
      invoiceId: money > 0 ? source.invoiceId : '',
      invoiceNum: source.invoiceNum || '',
      studentId: row.studentId,
      subject: row.creditSubject || row.subject,
      studentPackageId: source.studentPackageId || '',
      credits: source.credits || 0,
      lessons: unit ? round2(money / unit) : 0,
      amountCents: money,
    };
  }).filter((item) => item.amountCents > 0 || item.credits > 0);
  return { items, unallocatedCents: rest };
}

// everything step 3 decides: the items for the server, the totals and what stops the wizard
export function settlementPlan(rows = [], overrides = {}, reasons = '') {
  const problems = [];
  const items = [];
  let refundCents = 0;
  let debtCents = 0;
  rows.forEach((row) => {
    const amount = finalAmount(row, overrides);
    if (Number.isNaN(amount)) problems.push(`${row.studentName} · ${row.subject}: summa on vigane.`);
    if (row.unmarked > 0) problems.push(`${row.studentName} · ${row.subject}: ${row.unmarked} märkimata ${row.unmarked === 1 ? 'tund' : 'tundi'} — märgi enne kalendris.`);
    if (Number.isNaN(amount)) return;
    if (amount > 0) refundCents += amount; else debtCents += -amount;
    const { items: rowLines, unallocatedCents } = rowItems(row, amount);
    if (unallocatedCents > 0) problems.push(`${row.studentName} · ${row.subject}: ${euro(unallocatedCents)} € ei mahu arvetele (krediteerida saab ainult makstud arvetelt).`);
    if (amount > 0 && row.noInvoice) problems.push(`${row.studentName} · ${row.subject}: arveta paketi raha tagastatakse käsitsi.`);
    items.push(...rowLines);
  });
  const changed = rows.some((row) => overrides[row.key] !== undefined && overrides[row.key] !== null && overrides[row.key] !== row.amountCents);
  if (changed && String(reasons || '').trim().length < 10) problems.push('Muudetud summa vajab põhjust (vähemalt 10 märki).');
  return { items, refundCents, debtCents, netCents: refundCents - debtCents, problems, changed };
}

const RU_SUBJECTS = { 'Eesti keel': 'Эстонский язык', 'Inglise keel': 'Английский язык', Matemaatika: 'Математика', 'Vene keel': 'Русский язык', 'Soome keel': 'Финский язык', 'Saksa keel': 'Немецкий язык' };
const ruSubject = (subject) => RU_SUBJECTS[subject] || subject;
const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || '';

// The text for the family (Estonian and Russian): printed or copied by the admin, never sent by the CRM.
// refund: { mode: 'now' | 'later', date, method: 'bank' | 'cash' }
export function familySummary({ payerName = '', lastDay, rows = [], overrides = {}, refund = {}, lang = 'et' }) {
  const ru = lang === 'ru';
  const lines = [];
  lines.push(ru ? 'Окончание обучения — расчёт' : 'Õppe lõpetamine — tasaarveldus');
  lines.push(ru ? `Плательщик: ${payerName} · последний день занятий ${shortDate(lastDay)}` : `Maksja: ${payerName} · viimane õppepäev ${shortDate(lastDay)}`);
  lines.push('');
  let refundCents = 0;
  let debtCents = 0;
  rows.filter((row) => row.billing === 'package' || row.billing === 'monthly' || row.held || row.noShow).forEach((row) => {
    const amount = finalAmount(row, overrides);
    const parts = ru
      ? [`оплачено ${num(row.paid)}`, `проведено ${row.held}`, row.noShow ? `пропуск без предупреждения ${row.noShow}` : '', row.notified ? `пропуск с предупреждением ${row.notified} (не списан)` : '', row.left > 0 ? `осталось ${num(row.left)}` : '']
      : [`makstud ${num(row.paid)}`, `toimunud ${row.held}`, row.noShow ? `puudumine ette teatamata ${row.noShow}` : '', row.notified ? `teatatud puudumine ${row.notified} (ei arvestata)` : '', row.left > 0 ? `alles ${num(row.left)}` : ''];
    const changed = amount !== row.amountCents;
    let result;
    if (amount > 0) { refundCents += amount; result = ru ? `возвращаем ${euro(amount)} €` : `tagastame ${euro(amount)} €`; }
    else if (amount < 0) { debtCents += -amount; result = ru ? `к оплате ${euro(-amount)} €` : `tasuda ${euro(-amount)} €`; }
    else result = '0,00 €';
    if (changed) result += ru ? ' (по договорённости)' : ' (kokkuleppel)';
    lines.push(`${firstName(row.studentName)} · ${ru ? ruSubject(row.subject) : row.subject}: ${parts.filter(Boolean).join(', ')} → ${result}`);
  });
  lines.push('');
  const net = refundCents - debtCents;
  if (net > 0) lines.push(ru ? `Итого возвращаем: ${euro(net)} €` : `Kokku tagastame: ${euro(net)} €`);
  else if (net < 0) lines.push(ru ? `Итого к оплате: ${euro(-net)} €` : `Kokku tasuda: ${euro(-net)} €`);
  else lines.push(ru ? 'Взаимных долгов нет.' : 'Vastastikuseid võlgu ei ole.');
  if (net > 0) {
    const how = refund.method === 'cash' ? (ru ? 'наличными' : 'sularahas') : (ru ? 'банковским переводом' : 'pangaülekandega');
    if (refund.mode === 'now' && refund.date) lines.push(ru ? `Возврат: ${shortDate(refund.date)} ${how}.` : `Tagastus: ${shortDate(refund.date)} ${how}.`);
    else lines.push(ru ? `Возврат сделаем ${how} в ближайшие дни.` : `Tagastame ${how} lähipäevil.`);
  }
  lines.push(ru ? 'Спасибо, что учились в KeeleSepp!' : 'Aitäh, et õppisite KeeleSepas!');
  return lines.join('\n');
}

// the accounts that can be switched off: the cards' own logins and parent logins that have no other active child
export function accountsToDisable(cards = [], allStudents = []) {
  const leaving = new Set(cards.map((card) => card.id));
  const students = new Set();
  const parents = new Set();
  cards.forEach((card) => {
    [card.linkedUserId, card.studentUid, ...(card.linkedUserIds || [])].filter(Boolean).forEach((uid) => students.add(String(uid)));
    [card.linkedParentId, card.parentUid, card.guardianUid, ...(card.linkedParentIds || [])].filter(Boolean).forEach((uid) => parents.add(String(uid)));
  });
  const stays = (uid) => allStudents.some((other) => !leaving.has(other.id) && other.active !== false
    && [other.linkedParentId, other.parentUid, other.guardianUid, ...(other.linkedParentIds || []), other.linkedUserId, other.studentUid, ...(other.linkedUserIds || [])].includes(uid));
  return {
    students: [...students].filter((uid) => !stays(uid)),
    parents: [...parents].filter((uid) => !stays(uid)),
    keptParents: [...parents].filter((uid) => stays(uid)),
  };
}
