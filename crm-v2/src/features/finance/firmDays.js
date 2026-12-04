// „Firma kuu” by day (owner 2026-12-04: „урок проведён и отмечен учителем — это плюс в кассу, потом будем сверять по
// платежам … возможность отметить наличку … новые строки добавлять и динамичный график с кривой по дням”).
// Pure. Per day of the month, for the firm (the owner's own students — „Maksab otse omanikule” — are his, not here):
// - earned: lessons a teacher marked held (and charged no-shows) at the card price; planned lessons ahead = the forecast;
// - received: payments recorded on invoices (bank or cash, by their date), cash taken at a lesson, teachers' cash
//   receipts not yet put on an invoice, and the owner's own „in” lines;
// - costs: teacher pay of the lessons given that day (hourly rate × minutes, a group lesson once), the monthly fixed
//   costs spread over the days, and the owner's own „out” lines.
import { lessonFacts, teacherNames } from './businessReport.js';
import { monthDates } from './monthlyBilling.js';

const clean = (value) => String(value ?? '').trim();
const day = (value) => clean(value).slice(0, 10);
const EARNED = new Set(['held', 'absentCharged']);
const TEACHER_PAID = new Set(['held', 'unmarked', 'covered', 'absentCharged']);

// ownerFinanceEntries: the owner's own lines (owner only). kind 'in' | 'out', method 'cash' | 'bank'
export function normalizeEntry(data = {}) {
  return {
    id: clean(data.id),
    date: /^\d{4}-\d{2}-\d{2}$/.test(day(data.date)) ? day(data.date) : '',
    label: clean(data.label).slice(0, 120),
    amountCents: Math.max(0, Math.round(Number(data.amountCents) || 0)),
    kind: data.kind === 'out' ? 'out' : 'in',
    method: data.method === 'bank' ? 'bank' : 'cash',
    void: data.void === true,
    // „Minu raha” (owner 2026-12-04): the owner's private lines; old lines without a scope are the firm's
    scope: data.scope === 'personal' ? 'personal' : 'firm',
  };
}

// owner 2026-12-04 (point 4): a lesson a teacher has not marked is not „earned” yet — listed by teacher instead; the
// owner's own lessons count by the calendar (he rarely marks them). Returns { isOwners, earnedFrom, unmarked }.
export function unmarkedSplit(facts, ownerTeacher) {
  const teacherOf = teacherNames([...facts.map((fact) => fact.teacher), ownerTeacher].filter(Boolean));
  const owner = clean(ownerTeacher) ? teacherOf(ownerTeacher) : '';
  const isOwners = (fact) => Boolean(owner) && teacherOf(fact.teacher) === owner;
  const byTeacher = new Map();
  facts.filter((fact) => fact.state === 'unmarked' && !isOwners(fact)).forEach((fact) => {
    const name = clean(fact.teacher) ? teacherOf(fact.teacher) : 'Õpetaja määramata';
    const row = byTeacher.get(name) || { teacher: name, count: 0, cents: 0, oldest: fact.date, lessons: [] };
    row.count += 1; row.cents += fact.cents;
    if (fact.date < row.oldest) row.oldest = fact.date;
    row.lessons.push({ date: fact.date, studentName: fact.studentName || 'Õpilane', cents: fact.cents });
    byTeacher.set(name, row);
  });
  const unmarked = [...byTeacher.values()].map((row) => ({ ...row, lessons: row.lessons.sort((a, b) => a.date.localeCompare(b.date)) })).sort((a, b) => b.count - a.count || a.teacher.localeCompare(b.teacher, 'et'));
  return { isOwners, unmarked };
}

export function firmDays({
  month, today, students = [], plans = [], lessons = [], schedule = [], groups = [], teachers = [],
  payments = [], cashEntries = [], entries = [], fixedMonthCents = 0, ownerTeacher = '',
} = {}) {
  const dates = monthDates(month);
  const direct = new Set(plans.filter((plan) => plan.paysOwnerDirectly === true).map((plan) => plan.studentId || plan.id));
  const firmStudents = students.filter((student) => !direct.has(student.id));
  const index = new Map(dates.map((date, at) => [date, at]));
  const blank = () => dates.map(() => 0);
  const earned = blank(); const planned = blank(); const bank = blank(); const cash = blank(); const costs = blank();
  const feed = [];
  const add = (list, date, cents) => { if (index.has(date)) list[index.get(date)] += cents; };

  // ---- earned: the lessons teachers marked (the same facts as „Ärinäitajad”) ----
  const facts = lessonFacts({ from: dates[0], to: dates[dates.length - 1], today, students: firmStudents, plans, schedule, groups, lessons });
  const marked = new Map();
  const { isOwners, unmarked } = unmarkedSplit(facts, ownerTeacher);
  let calendarCents = 0;
  facts.forEach((fact) => {
    const byCalendar = fact.state === 'unmarked' && isOwners(fact);
    if (byCalendar) calendarCents += fact.cents;
    if (EARNED.has(fact.state) || byCalendar) {
      add(earned, fact.date, fact.cents);
      const row = marked.get(fact.date) || { count: 0, cents: 0, teachers: new Map() };
      row.count += 1; row.cents += fact.cents; if (byCalendar) row.calendar = (row.calendar || 0) + 1;
      row.teachers.set(fact.teacher || '—', (row.teachers.get(fact.teacher || '—') || 0) + 1);
      marked.set(fact.date, row);
    } else if (fact.state === 'planned') add(planned, fact.date, fact.cents);
  });
  marked.forEach((row, date) => {
    const who = [...row.teachers].sort((a, b) => b[1] - a[1]).map(([name, count]) => `${name.split(' ')[0]} ${count}`).join(', ');
    feed.push({ key: `lessons-${date}`, date, kind: 'lessons', label: `${row.count} ${row.count === 1 ? 'tund' : 'tundi'} ${row.calendar ? (row.calendar === row.count ? 'kalendri järgi' : `märgitud, ${row.calendar} kalendri järgi`) : 'märgitud'} (${who})`, method: 'tunnid', cents: row.cents, sign: 1, earned: true });
  });

  // ---- teacher pay by day: a teacher's lesson once (a group lesson is one occurrence) ----
  const teacherOf = teacherNames([...facts.map((fact) => fact.teacher), ...teachers.map((teacher) => teacher.name)]);
  const rates = new Map(teachers.filter((teacher) => Number(teacher.workHourlyRateCents) > 0).map((teacher) => [teacherOf(teacher.name), Number(teacher.workHourlyRateCents)]));
  const groupRates = new Map(teachers.filter((teacher) => Number(teacher.workGroupHourlyRateCents) > 0).map((teacher) => [teacherOf(teacher.name), Number(teacher.workGroupHourlyRateCents)]));
  const given = new Map();
  facts.filter((fact) => TEACHER_PAID.has(fact.state)).forEach((fact) => given.set(`${teacherOf(fact.teacher)}|${fact.occurrence}`, { ...fact, teacher: teacherOf(fact.teacher) }));
  let payCents = 0;
  given.forEach((fact) => {
    const rate = fact.group ? (groupRates.get(fact.teacher) || rates.get(fact.teacher)) : rates.get(fact.teacher);
    if (!rate) return;
    const cents = Math.round((fact.minutes / 60) * rate);
    payCents += cents;
    add(costs, fact.date, cents);
  });

  // ---- the monthly fixed costs, spread evenly over the days ----
  const perDay = dates.length ? fixedMonthCents / dates.length : 0;
  dates.forEach((date, at) => { costs[at] += perDay; });

  // ---- received: invoice payments by their date ----
  const allocatedReceipts = new Set(payments.map((payment) => clean(payment.cashReceiptId)).filter(Boolean));
  payments.filter((payment) => payment.status !== 'void' && payment.status !== 'cancelled' && index.has(day(payment.paidAt || payment.createdAt))).forEach((payment) => {
    const date = day(payment.paidAt || payment.createdAt);
    const cents = Math.max(0, Math.round(Number(payment.amountCents) || 0));
    const isCash = payment.method === 'cash';
    add(isCash ? cash : bank, date, cents);
    feed.push({ key: `pay-${payment.id || `${date}-${cents}`}`, date, kind: 'payment', label: `${payment.invoiceNum ? `Arve ${payment.invoiceNum}` : 'Makse'}${payment.payerName || payment.studentName ? ` · ${payment.payerName || payment.studentName}` : ''}`, method: isCash ? 'sularaha' : 'pank', cents, sign: 1 });
  });
  // cash taken at a lesson (never on an invoice) and teachers' receipts not yet put on an invoice
  lessons.filter((lesson) => lesson.cashPaid?.receiptId && !direct.has(lesson.studentId) && index.has(day(lesson.date))).forEach((lesson) => {
    const cents = Math.max(0, Math.round(Number(lesson.cashPaid.amountCents) || 0));
    add(cash, day(lesson.date), cents);
    allocatedReceipts.add(clean(lesson.cashPaid.receiptId));
    feed.push({ key: `lcash-${lesson.id}`, date: day(lesson.date), kind: 'cash', label: `${lesson.studentName || 'Õpilane'} · tasus tunnis`, method: 'sularaha', cents, sign: 1 });
  });
  cashEntries.filter((entry) => entry.type === 'receipt' && entry.source === 'teacher' && entry.status !== 'void' && entry.purpose !== 'other' && !direct.has(entry.studentId) && !allocatedReceipts.has(clean(entry.id)) && index.has(day(entry.receivedAt))).forEach((entry) => {
    const cents = Math.max(0, Math.round(Number(entry.amountCents) || 0));
    add(cash, day(entry.receivedAt), cents);
    feed.push({ key: `rcpt-${entry.id}`, date: day(entry.receivedAt), kind: 'cash', label: `${entry.studentName || 'Sularaha'} · õpetaja sai`, method: 'sularaha', cents, sign: 1 });
  });

  // ---- the owner's own lines ----
  entries.map(normalizeEntry).filter((entry) => !entry.void && entry.scope === 'firm' && entry.amountCents > 0 && index.has(entry.date)).forEach((entry) => {
    if (entry.kind === 'out') add(costs, entry.date, entry.amountCents);
    else add(entry.method === 'bank' ? bank : cash, entry.date, entry.amountCents);
    feed.push({ key: `own-${entry.id}`, id: entry.id, date: entry.date, kind: 'own', label: entry.label, method: entry.method === 'bank' ? 'pank' : 'sularaha', cents: entry.amountCents, sign: entry.kind === 'out' ? -1 : 1, own: true });
  });

  const curve = dayCurves({ dates, index, today, earned, planned, bank, cash, costs });
  return {
    dates,
    days: curve.days,
    lines: curve.lines,
    totals: {
      ...curve.totals,
      teacherPayCents: payCents,
      lessons: [...marked.values()].reduce((total, row) => total + row.count, 0),
      calendarCents,
      unmarkedCount: unmarked.reduce((total, row) => total + row.count, 0),
      unmarkedCents: unmarked.reduce((total, row) => total + row.cents, 0),
    },
    unmarked,
    feed: feed.sort((a, b) => b.date.localeCompare(a.date) || (b.earned ? 1 : 0) - (a.earned ? 1 : 0)),
  };
}

// Running totals through the month (shown until today) and the forecast after today: earned so far + planned lessons.
// Shared by „Firma kuu” and „Minu raha”.
export function dayCurves({ dates, index, today, earned, planned, bank, cash, costs }) {
  const running = (list, upto) => { let total = 0; return list.map((value, at) => { total += value; return at < upto ? Math.round(total) : null; }); };
  const todayAt = today < dates[0] ? -1 : today > dates[dates.length - 1] ? dates.length - 1 : index.get(today);
  const shown = todayAt + 1;
  const received = dates.map((_, at) => bank[at] + cash[at]);
  const earnedLine = running(earned, shown);
  const forecast = dates.map(() => null);
  if (todayAt >= 0 && todayAt < dates.length - 1) {
    let total = earnedLine[todayAt] || 0;
    forecast[todayAt] = total;
    for (let at = todayAt + 1; at < dates.length; at += 1) { total += planned[at]; forecast[at] = Math.round(total); }
  } else if (todayAt < 0) {
    let total = 0;
    for (let at = 0; at < dates.length; at += 1) { total += planned[at]; forecast[at] = Math.round(total); }
  }
  const sum = (list) => Math.round(list.reduce((total, value) => total + value, 0));
  const earnedCents = sum(earned.slice(0, shown));
  const bankCents = sum(bank.slice(0, shown));
  const cashCents = sum(cash.slice(0, shown));
  return {
    days: dates.map((date, at) => ({ date, earned: Math.round(earned[at]), received: Math.round(received[at]), bank: Math.round(bank[at]), cash: Math.round(cash[at]), costs: Math.round(costs[at]), planned: Math.round(planned[at]) })),
    lines: { earned: earnedLine, received: running(received, shown), costs: running(costs, shown), forecast },
    totals: {
      earnedCents, receivedCents: bankCents + cashCents, bankCents, cashCents,
      toCollectCents: earnedCents - (bankCents + cashCents),
      costsCents: sum(costs.slice(0, shown)),
      forecastCents: forecast[dates.length - 1] ?? earnedCents,
    },
  };
}
