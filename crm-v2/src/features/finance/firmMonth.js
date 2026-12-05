// „Firma kuu” (owner 2026-12-04: „ты мой финансовый аналитик … полная картина фирмы”; „эта вкладка только для меня и
// никого больше”). One month of the firm on one screen, for the owner alone: what came in and is still to come, what
// the month costs, the firm's result, the money in and out until the 10th — and the owner's own income from the
// students who pay him directly („Maksab otse omanikule”), kept apart from the firm.
//
// Pure: the page loads the data. Sources:
// - income: the firm's invoices of the month (planMonth, else the date; FIE invoices are the owner's, not the firm's)
//   and the school's cash (a lesson's „Makstud sularahas”, teachers' „Sain sularaha” receipts) — not from the owner's
//   own students, whose cash is his;
// - costs: teacher pay of the month (Ärinäitajad: the staff account's hourly rate × minutes given), the fixed costs of
//   „Ärinäitajad” (businessSettings) and the owner's own extra lines (ownerFinance/settings, owner only);
// - the owner's income: held (and charged no-show) lessons of his direct students at their card price + FIE payments.
import { businessReport } from './businessReport.js';
import { financeRowState } from './financeRows.js';
import { invoiceMonth, lessonPriceCents } from './monthReconciliation.js';
import { invoiceBillsNothing, shiftMonth } from './monthlyBilling.js';

const clean = (value) => String(value ?? '').trim();
const cents = (value) => Math.max(0, Math.round(Number(value) || 0));
const sum = (list, pick = (item) => item) => list.reduce((total, item) => total + (Number(pick(item)) || 0), 0);
const inMonth = (date, month) => String(date || '').slice(0, 7) === month;
const PAID_STATES = new Set(['held', 'absentCharged']);

// ownerFinance/settings: the owner's own cost lines, which teachers he pays in cash, and the bank balance he typed in
export function normalizeOwnerFinance(data = {}) {
  const extraCosts = (Array.isArray(data?.extraCosts) ? data.extraCosts : [])
    .map((item) => ({ label: clean(item?.label).slice(0, 80), cents: cents(item?.cents), cash: item?.cash === true }))
    .filter((item) => item.label && item.cents > 0)
    .slice(0, 30);
  const cashTeachers = [...new Set((Array.isArray(data?.cashTeachers) ? data.cashTeachers : []).map((name) => clean(name).slice(0, 80)).filter(Boolean))].slice(0, 30);
  const bankBalanceCents = Number.isFinite(Number(data?.bankBalanceCents)) ? Math.round(Number(data.bankBalanceCents)) : null;
  const bankBalanceDate = /^\d{4}-\d{2}-\d{2}$/.test(clean(data?.bankBalanceDate)) ? clean(data.bankBalanceDate) : '';
  // „Minu raha” (owner 2026-12-04): his own monthly costs (home, car, food…) — day of the month they go out, 0 = spread
  // over the month — and his own money now (personal account + cash), typed in
  const personalCosts = (Array.isArray(data?.personalCosts) ? data.personalCosts : [])
    .map((item) => ({ label: clean(item?.label).slice(0, 80), cents: cents(item?.cents), day: Math.min(31, Math.max(0, Math.round(Number(item?.day) || 0))) }))
    .filter((item) => item.label && item.cents > 0)
    .slice(0, 30);
  const personalBalanceCents = data?.personalBalanceCents === undefined || data?.personalBalanceCents === null || data?.personalBalanceCents === '' || !Number.isFinite(Number(data.personalBalanceCents)) ? null : Math.round(Number(data.personalBalanceCents));
  const personalBalanceDate = /^\d{4}-\d{2}-\d{2}$/.test(clean(data?.personalBalanceDate)) ? clean(data.personalBalanceDate) : '';
  // „Minu konto” (2026-12-05): the personal account's balance on a day (the statement's lines move it) + cash in hand
  const intOrNull = (value) => (value === undefined || value === null || value === '' || !Number.isFinite(Number(value)) ? null : Math.round(Number(value)));
  const personalBankCents = intOrNull(data?.personalBankCents);
  const personalBankDate = /^\d{4}-\d{2}-\d{2}$/.test(clean(data?.personalBankDate)) ? clean(data.personalBankDate) : '';
  const personalCashCents = intOrNull(data?.personalCashCents);
  return { extraCosts, cashTeachers, personalCosts, personalBalanceCents, personalBalanceDate, personalBankCents, personalBankDate, personalCashCents, bankBalanceCents: data?.bankBalanceCents === undefined || data?.bankBalanceCents === null || data?.bankBalanceCents === '' ? null : bankBalanceCents, bankBalanceDate };
}

const studentIdsOf = (invoice = {}) => [...new Set([invoice.studentId, ...(Array.isArray(invoice.studentIds) ? invoice.studentIds : [])].map(clean).filter(Boolean))];

export function firmMonth({
  month, today, invoices = [], plans = [], students = [], lessons = [], schedule = [], groups = [], teachers = [],
  cashEntries = [], businessSettings = {}, ownerSettings = {},
} = {}) {
  const owner = normalizeOwnerFinance(ownerSettings);
  const planById = new Map(plans.map((plan) => [plan.studentId || plan.id, plan]));
  const studentById = new Map(students.map((student) => [student.id, student]));
  const direct = new Set(plans.filter((plan) => plan.paysOwnerDirectly === true).map((plan) => plan.studentId || plan.id));
  const todayIso = clean(today) || new Date().toISOString().slice(0, 10);
  const todayDate = new Date(`${todayIso}T12:00:00`);

  // ---- income: the firm's invoices of the month ----
  const live = invoices.filter((invoice) => !invoiceBillsNothing(invoice) && invoice.status !== 'Tühistatud');
  const firmInvoices = live.filter((invoice) => invoice.issuer !== 'fie' && invoiceMonth(invoice) === month);
  const invoiceStates = firmInvoices.map((invoice) => ({ invoice, ...financeRowState(invoice, todayDate) }));
  const paidCents = sum(invoiceStates, (row) => row.paidCents);
  const pendingCents = sum(invoiceStates, (row) => row.balanceCents);
  const overdueCents = sum(invoiceStates.filter((row) => row.overdue), (row) => row.balanceCents);

  // ---- the school's cash (not the owner's own students' cash) ----
  const schoolLesson = (lesson) => lesson.studentId && !direct.has(lesson.studentId);
  const lessonCash = lessons.filter((lesson) => inMonth(lesson.date, month) && lesson.cashPaid?.receiptId);
  const receipts = cashEntries.filter((entry) => entry.type === 'receipt' && entry.source === 'teacher' && entry.status !== 'void' && entry.purpose !== 'other' && inMonth(entry.receivedAt, month));
  const schoolCashCents = sum(lessonCash.filter(schoolLesson), (lesson) => lesson.cashPaid.amountCents) + sum(receipts.filter((entry) => !direct.has(entry.studentId)), (entry) => entry.amountCents);
  const incomeCents = paidCents + pendingCents + schoolCashCents;

  // ---- costs ----
  const report = businessReport({ current: month, months: 1, today: todayIso, students, plans, schedule, groups, lessons, teachers, settings: businessSettings });
  const cashTeacher = new Set(owner.cashTeachers.map((name) => name.toLocaleLowerCase('et')));
  const teacherRows = report.byTeacher
    .filter((row) => row.payCents)
    .map((row) => ({ name: row.name, hours: row.hours, cents: row.payCents, cash: cashTeacher.has(String(row.name).toLocaleLowerCase('et')) }))
    .sort((a, b) => b.cents - a.cents);
  const fixed = (report.pnl?.fixedCosts || []).map((item) => ({ label: item.label, cents: item.cents, source: 'fixed' }));
  const extra = owner.extraCosts.map((item) => ({ ...item, source: 'owner' }));
  const teacherBankCents = sum(teacherRows.filter((row) => !row.cash), (row) => row.cents);
  const teacherCashCents = sum(teacherRows.filter((row) => row.cash), (row) => row.cents);
  const costsCents = teacherBankCents + teacherCashCents + sum(fixed, (item) => item.cents) + sum(extra, (item) => item.cents);

  // ---- until the 10th of the next month: the open invoices come in, the month's costs go out ----
  const tenth = `${shiftMonth(month, 1)}-10`;
  const comingCents = sum(live.filter((invoice) => invoice.issuer !== 'fie' && invoiceMonth(invoice) <= month).map((invoice) => financeRowState(invoice, todayDate)), (row) => row.balanceCents);

  // ---- the owner's own money ----
  // a direct student billed by the owner's FIE this month: the FIE payment counts, not his lessons (no double count)
  const fieThisMonth = live.filter((invoice) => invoice.issuer === 'fie' && invoiceMonth(invoice) === month);
  const onFie = new Set(fieThisMonth.flatMap(studentIdsOf));
  const ownLessons = lessons.filter((lesson) => direct.has(lesson.studentId) && !onFie.has(lesson.studentId) && inMonth(lesson.date, month) && (lesson.status === 'Toimunud' || !lesson.status || lesson.status === 'Puudus_eta'));
  const lessonRows = new Map();
  ownLessons.forEach((lesson) => {
    if (lesson.status === 'Puudus_eta' && planById.get(lesson.studentId)?.chargeNoShow === false) return;
    const student = studentById.get(lesson.studentId) || { id: lesson.studentId, name: lesson.studentName || 'Õpilane' };
    const row = lessonRows.get(lesson.studentId) || { studentId: lesson.studentId, name: student.name || 'Õpilane', lessons: 0, cents: 0, cash: Array.isArray(planById.get(lesson.studentId)?.cashSubjects) && planById.get(lesson.studentId).cashSubjects.length > 0 };
    row.lessons += 1;
    row.cents += lessonPriceCents(lesson, planById.get(lesson.studentId) || {}, student);
    lessonRows.set(lesson.studentId, row);
  });
  const ownStudents = [...lessonRows.values()].sort((a, b) => b.cents - a.cents || a.name.localeCompare(b.name, 'et'));
  const fieCents = sum(fieThisMonth.map((invoice) => financeRowState(invoice, todayDate)), (row) => row.paidCents);
  const personalLessonsCents = sum(ownStudents, (row) => row.cents);

  return {
    month,
    income: { paidCents, pendingCents, overdueCents, schoolCashCents, totalCents: incomeCents, invoiceCount: firmInvoices.length },
    costs: { teachers: teacherRows, teacherBankCents, teacherCashCents, fixed, extra, unrated: report.pay?.unrated || [], totalCents: costsCents },
    profitCents: incomeCents - costsCents,
    untilTenth: { date: tenth, inCents: comingCents, outCents: costsCents, diffCents: comingCents - costsCents },
    bank: owner.bankBalanceCents === null ? null : { cents: owner.bankBalanceCents, date: owner.bankBalanceDate },
    personal: {
      students: ownStudents,
      lessonsCents: personalLessonsCents,
      cashCents: sum(ownStudents.filter((row) => row.cash), (row) => row.cents),
      fieCents,
      totalCents: personalLessonsCents + fieCents,
      directCount: direct.size,
    },
  };
}
