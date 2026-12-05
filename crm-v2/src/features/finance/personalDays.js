// „Minu raha” (owner 2026-12-04: „добавь мои личные финансы”): the owner's own money by day, next to „Firma kuu”.
// Pure. Only his own students („Maksab otse omanikule”):
// - earned: their lessons a teacher marked held (and charged no-shows) at the card price; planned lessons = forecast;
// - received: his FIE invoices' payments (by date), cash taken at their lessons, teachers' cash receipts for them not
//   on a lesson, and his own private „in” lines (money to the personal account is recorded nowhere else);
// - costs: his monthly costs (home, car, food… on their day, or spread) and his private „out” lines;
// - until the 10th of next month: his money now (typed in) + what his students still owe for the month − the costs
//   still to go out by then.
import { lessonFacts } from './businessReport.js';
import { dayCurves, normalizeEntry, unmarkedSplit } from './firmDays.js';
import { monthDates, shiftMonth } from './monthlyBilling.js';

const clean = (value) => String(value ?? '').trim();
const day = (value) => clean(value).slice(0, 10);
const EARNED = new Set(['held', 'absentCharged']);

export function personalDays({
  month, today, students = [], plans = [], lessons = [], schedule = [], groups = [],
  fiePayments = [], cashEntries = [], entries = [], personalCosts = [], balanceCents = null, ownerTeacher = '',
} = {}) {
  const dates = monthDates(month);
  const direct = new Set(plans.filter((plan) => plan.paysOwnerDirectly === true).map((plan) => plan.studentId || plan.id));
  const own = students.filter((student) => direct.has(student.id));
  const index = new Map(dates.map((date, at) => [date, at]));
  const blank = () => dates.map(() => 0);
  const earned = blank(); const planned = blank(); const bank = blank(); const cash = blank(); const costs = blank();
  const feed = [];
  const add = (list, date, cents) => { if (index.has(date)) list[index.get(date)] += cents; };

  // ---- earned: his students' marked lessons ----
  const facts = lessonFacts({ from: dates[0], to: dates[dates.length - 1], today, students: own, plans, schedule, groups, lessons });
  const marked = new Map();
  const byStudent = new Map();
  // his own lessons count by the calendar; another teacher's unmarked lesson waits for the mark
  const { isOwners, unmarked } = unmarkedSplit(facts, ownerTeacher);
  let calendarCents = 0;
  facts.forEach((fact) => {
    const byCalendar = fact.state === 'unmarked' && (isOwners(fact) || !clean(fact.teacher));
    if (byCalendar) calendarCents += fact.cents;
    if (EARNED.has(fact.state) || byCalendar) {
      add(earned, fact.date, fact.cents);
      const row = marked.get(fact.date) || { count: 0, cents: 0, names: [] };
      row.count += 1; row.cents += fact.cents; if (byCalendar) row.calendar = (row.calendar || 0) + 1; row.names.push(String(fact.studentName || '').split(' ')[0]);
      marked.set(fact.date, row);
      const student = byStudent.get(fact.studentId) || { studentId: fact.studentId, name: fact.studentName || 'Õpilane', lessons: 0, cents: 0, plannedCents: 0 };
      student.lessons += 1; student.cents += fact.cents;
      byStudent.set(fact.studentId, student);
    } else if (fact.state === 'planned') {
      add(planned, fact.date, fact.cents);
      const student = byStudent.get(fact.studentId) || { studentId: fact.studentId, name: fact.studentName || 'Õpilane', lessons: 0, cents: 0, plannedCents: 0 };
      student.plannedCents += fact.cents;
      byStudent.set(fact.studentId, student);
    }
  });
  marked.forEach((row, date) => {
    const names = [...new Set(row.names.filter(Boolean))].join(', ');
    feed.push({ key: `lessons-${date}`, date, kind: 'lessons', label: `${row.count} ${row.count === 1 ? 'tund' : 'tundi'} ${row.calendar ? (row.calendar === row.count ? 'kalendri järgi' : `märgitud, ${row.calendar} kalendri järgi`) : 'märgitud'}${names ? ` (${names})` : ''}`, method: 'tunnid', cents: row.cents, sign: 1, earned: true });
  });

  // ---- received ----
  fiePayments.filter((payment) => payment.status !== 'void' && payment.status !== 'voided' && payment.status !== 'cancelled' && index.has(day(payment.paidAt || payment.createdAt))).forEach((payment) => {
    const date = day(payment.paidAt || payment.createdAt);
    const cents = Math.max(0, Math.round(Number(payment.amountCents) || 0));
    add(payment.method === 'cash' ? cash : bank, date, cents);
    feed.push({ key: `fie-${payment.id || `${date}-${cents}`}`, date, kind: 'payment', label: `FIE ${payment.invoiceNum ? `arve ${payment.invoiceNum}` : 'makse'}${payment.payerName || payment.studentName ? ` · ${payment.payerName || payment.studentName}` : ''}`, method: payment.method === 'cash' ? 'sularaha' : 'konto', cents, sign: 1 });
  });
  const onLesson = new Set();
  lessons.filter((lesson) => lesson.cashPaid?.receiptId && direct.has(lesson.studentId) && index.has(day(lesson.date))).forEach((lesson) => {
    const cents = Math.max(0, Math.round(Number(lesson.cashPaid.amountCents) || 0));
    add(cash, day(lesson.date), cents);
    onLesson.add(clean(lesson.cashPaid.receiptId));
    feed.push({ key: `lcash-${lesson.id}`, date: day(lesson.date), kind: 'cash', label: `${lesson.studentName || 'Õpilane'} · tasus tunnis`, method: 'sularaha', cents, sign: 1 });
  });
  cashEntries.filter((entry) => entry.type === 'receipt' && entry.source === 'teacher' && entry.status !== 'void' && entry.purpose !== 'other' && direct.has(entry.studentId) && !onLesson.has(clean(entry.id)) && index.has(day(entry.receivedAt))).forEach((entry) => {
    const cents = Math.max(0, Math.round(Number(entry.amountCents) || 0));
    add(cash, day(entry.receivedAt), cents);
    feed.push({ key: `rcpt-${entry.id}`, date: day(entry.receivedAt), kind: 'cash', label: `${entry.studentName || 'Sularaha'} · õpetaja sai`, method: 'sularaha', cents, sign: 1 });
  });

  // ---- his monthly costs ----
  const last = dates.length;
  personalCosts.forEach((item) => {
    if (!item.day) dates.forEach((date, at) => { costs[at] += item.cents / last; });
    else add(costs, dates[Math.min(item.day, last) - 1], item.cents);
  });

  // ---- his private lines ----
  entries.map(normalizeEntry).filter((entry) => !entry.void && entry.scope === 'personal' && entry.amountCents > 0 && index.has(entry.date)).forEach((entry) => {
    if (entry.kind === 'out') add(costs, entry.date, entry.amountCents);
    else add(entry.method === 'bank' ? bank : cash, entry.date, entry.amountCents);
    feed.push({ key: `own-${entry.id}`, id: entry.id, date: entry.date, kind: 'own', label: entry.label, method: entry.method === 'bank' ? 'konto' : 'sularaha', cents: entry.amountCents, sign: entry.kind === 'out' ? -1 : 1, own: true });
  });
  // the monthly costs show as rows on their day (the spread ones once, on the 1st)
  personalCosts.forEach((item, at) => {
    const date = item.day ? dates[Math.min(item.day, last) - 1] : dates[0];
    feed.push({ key: `pc-${at}`, date, kind: 'cost', label: `${item.label}${item.day ? '' : ' · kuu jooksul'}`, method: 'igakuine', cents: item.cents, sign: -1 });
  });

  const curve = dayCurves({ dates, index, today, earned, planned, bank, cash, costs });

  // ---- until the 10th of next month ----
  const monthCostsCents = personalCosts.reduce((total, item) => total + item.cents, 0);
  const forecastCents = curve.totals.forecastCents;
  const stillOwedCents = Math.max(0, forecastCents - curve.totals.receivedCents);
  const after = (item) => (item.day ? dates[Math.min(item.day, last) - 1] > today : true);
  const restOfMonth = personalCosts.reduce((total, item) => {
    if (!item.day) { const left = dates.filter((date) => date > today).length; return total + Math.round((item.cents * left) / last); }
    return total + (after(item) ? item.cents : 0);
  }, 0);
  const nextMonth = shiftMonth(month, 1);
  const nextDays = monthDates(nextMonth).length;
  const byTenth = personalCosts.reduce((total, item) => total + (item.day ? (item.day <= 10 ? item.cents : 0) : Math.round((item.cents * 10) / nextDays)), 0);
  const outCents = restOfMonth + byTenth;
  const tenth = {
    date: `${nextMonth}-10`,
    balanceCents,
    inCents: stillOwedCents,
    outCents,
    diffCents: (balanceCents || 0) + stillOwedCents - outCents,
  };

  return {
    dates,
    days: curve.days,
    lines: curve.lines,
    totals: { ...curve.totals, lessons: [...marked.values()].reduce((total, row) => total + row.count, 0), monthCostsCents, stillOwedCents, calendarCents },
    unmarked: unmarked.map((row) => ({ ...row, lessons: row.lessons })).filter((row) => row.teacher !== 'Õpetaja määramata'),
    tenth,
    students: [...byStudent.values()].sort((a, b) => (b.cents + b.plannedCents) - (a.cents + a.plannedCents) || a.name.localeCompare(b.name, 'et')),
    directCount: direct.size,
    feed: feed.sort((a, b) => b.date.localeCompare(a.date) || (b.earned ? 1 : 0) - (a.earned ? 1 : 0)),
  };
}
