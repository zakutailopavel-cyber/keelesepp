import { groupCalendarEvents, occurrencesForDates, toIsoDate } from '../calendar/calendarView.js';
import { itemSubject, mainSubject, subjectsOf } from '../students/subjects.js';
import { formatsFor, lessonFormat, subjectFormatLabel } from '../students/directionFormat.js';
import { isGroupPackage, lessonTokenCost, subjectBalance, tokenSubjectKey } from '../../services/firebase/lessonTokens.js';
import { cardBillingMode, hasSubjectBilling, subjectBilling } from './subjectBilling.js';
import { invoiceBillsNothing, monthDates, payerEmailOf, payerKey } from './monthlyBilling.js';
import { tokenPlanPrice, TOKEN_ROWS_MAX } from './tokenInvoiceRows.js';
import { defaultDueFor } from './dueDay.js';

// „Tunnipaketi arved” (owner 2026-12-03, mockup 3): every card on lesson packages, one line per subject (and per
// direction when the subject is split individual / group), with the lessons it still needs paid up to the end of the
// billing month. Nothing is invoiced twice: the lessons left in its packages AND the lessons on its package invoices
// not paid yet cover the lessons ahead first; only the rest goes on a new invoice. The admin can switch every line off
// or change the number; the server prices every line from the card (functions/lesson-tokens-core.js).

const isTokenInvoice = (invoice = {}) => invoice.billingMode === 'lesson_tokens_v1';
// a package invoice whose lessons have not reached the card yet: not paid / not added, not cancelled or credited
export const isPendingTokenInvoice = (invoice = {}) => isTokenInvoice(invoice) && !invoiceBillsNothing(invoice)
  && invoice.tokenStatus !== 'credited' && invoice.tokenStatus !== 'voided';
const groupFormat = (value) => (value === 'group' ? 'group' : '');

// the lines of a package invoice: { studentId, subjectKey, format, credits, num }
export function tokenInvoiceLines(invoice = {}) {
  const parts = invoice.combined === true && Array.isArray(invoice.cardParts) && invoice.cardParts.length
    ? invoice.cardParts
    : [{ studentId: invoice.studentId, subject: invoice.subject, format: invoice.format, tokenCredits: invoice.tokenCredits }];
  return parts.map((part) => ({
    studentId: part.studentId || '',
    subjectKey: tokenSubjectKey(part.subject),
    format: groupFormat(part.format),
    credits: Number(part.tokenCredits) || 0,
    num: invoice.num || '',
  }));
}

// the package subjects of a card: the subjects billed by packages ('' = a card that names no subject)
export function packageSubjects(student = {}, plan = null) {
  if (!plan) return [];
  const subjects = subjectsOf(student);
  const main = mainSubject(student);
  if (subjects.length > 1 && hasSubjectBilling(plan)) return subjects.filter((subject) => subjectBilling(plan, subject, main).billingMode === 'package');
  if (cardBillingMode(plan) !== 'package') return [];
  return subjects.length ? subjects : [''];
}

const dayAfter = (iso) => {
  const date = new Date(`${iso}T12:00:00`);
  date.setDate(date.getDate() + 1);
  return toIsoDate(date);
};

// the dates whose lessons the new invoice must cover: from today (lessons held before took their credits already or
// are owed) to the end of the billing month; a past month has none
export function coveredDates(month, today = toIsoDate(new Date())) {
  const dates = monthDates(month);
  const last = dates[dates.length - 1];
  if (last < today) return [];
  const out = [];
  for (let day = today; day <= last; day = dayAfter(day)) out.push(day);
  return out;
}

export function packageBillingRows({ month, today = toIsoDate(new Date()), students = [], plans = [], schedule = [], groups = [], lessons = [], invoices = [], packages = [], owed = [], parents = [] }) {
  const dates = coveredDates(month, today);
  const monthSet = new Set(monthDates(month));
  const events = [...schedule, ...groupCalendarEvents(groups)];
  const occurrences = dates.length ? occurrencesForDates(events, dates).filter((item) => (item.status || 'Planeeritud') !== 'Tühistatud') : [];
  const planByStudent = new Map(plans.map((plan) => [plan.studentId || plan.id, plan]));
  const lessonById = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const pendingLines = invoices.filter(isPendingTokenInvoice).flatMap(tokenInvoiceLines);
  const rows = [];

  students.filter((student) => student.active !== false && !student.mergedIntoStudentId && !student.convertedToParent).forEach((student) => {
    const plan = planByStudent.get(student.id) || null;
    const subjects = packageSubjects(student, plan);
    if (!subjects.length) return;
    const main = mainSubject(student);
    const own = packages.filter((item) => item.studentId === student.id);
    // a lesson already marked (today's, held before the invoice is made) took its credit or is owed: not ahead
    const marked = new Set();
    lessons.filter((lesson) => lesson.studentId === student.id).forEach((lesson) => {
      if (lesson.scheduleId && (lesson.occurrenceDate || lesson.date)) marked.add(`${lesson.scheduleId}:${lesson.occurrenceDate || lesson.date}`);
      if (lesson.groupId && lesson.date) marked.add(`${lesson.groupId}:${lesson.date}`);
    });
    const mine = occurrences.filter((event) => (event.studentId === student.id || (event.studentIds || []).includes(student.id))
      && !marked.has(`${event.id}:${event.occurrenceDate}`) && !(event.groupId && marked.has(`${event.groupId}:${event.occurrenceDate}`)));
    const myOwed = owed.filter((item) => item.studentId === student.id && item.status !== 'cleared' && item.status !== 'consumed');
    const lines = subjects.flatMap((subject) => (subject ? formatsFor(student, plan, subject) : ['individual']).map((format) => ({ subject, format })));
    const split = (subject) => lines.filter((line) => line.subject === subject).length > 1;
    const belongs = (item, line) => (!line.subject || (itemSubject(item, student) || main) === line.subject)
      && (!split(line.subject) || lessonFormat(item) === line.format);
    // an owed lesson is matched to its line through the lesson record; one it cannot match goes on the first line
    const owedOf = (line, index) => myOwed.filter((item) => {
      const lesson = lessonById.get(item.lessonId || item.id);
      if (!lesson) return index === 0;
      return belongs(lesson, line) || (index === 0 && !lines.some((other) => belongs(lesson, other)));
    });
    lines.forEach((line, index) => {
      const format = line.format === 'group' && split(line.subject) ? 'group' : '';
      const ahead = mine.filter((item) => belongs(item, line));
      const aheadCredits = ahead.reduce((sum, item) => sum + lessonTokenCost({ ...item, subject: line.subject }, plan), 0);
      const inMonth = ahead.filter((item) => monthSet.has(item.occurrenceDate || item.date)).length;
      const owedCredits = owedOf(line, index).reduce((sum, item) => sum + (Number(item.credits) || 1), 0);
      // a group line of a card with no group package yet: its lessons still take from the individual packages
      const groupOwn = format === 'group' && own.some((item) => isGroupPackage(item) && tokenSubjectKey(item.tokenSubject) === tokenSubjectKey(line.subject));
      const left = format === 'group' && !groupOwn ? 0 : subjectBalance(own, line.subject, format);
      const key = tokenSubjectKey(line.subject);
      const pending = pendingLines.filter((item) => item.studentId === student.id && (!key || !item.subjectKey || item.subjectKey === key) && item.format === format);
      const pendingCredits = pending.reduce((sum, item) => sum + item.credits, 0);
      const need = Math.max(0, aheadCredits + owedCredits - left - pendingCredits);
      const price = tokenPlanPrice(plan, line.subject, format || 'individual');
      let status = 'ready';
      if (!dates.length) status = 'past';
      else if (!aheadCredits && !owedCredits) status = 'no-lessons';
      else if (!need) status = 'covered';
      else if (!price.priceCents) status = 'no-price';
      rows.push({
        key: `${student.id}|${line.subject}|${format}`,
        student,
        plan,
        subject: line.subject,
        format,
        label: line.subject ? subjectFormatLabel(line.subject, format) : 'Tunnipakett',
        lessonsInMonth: inMonth,
        aheadCredits,
        left,
        owedCredits,
        pendingCredits,
        pendingNums: [...new Set(pending.map((item) => item.num).filter(Boolean))],
        need,
        priceCents: price.priceCents,
        priceFallback: Boolean(price.fallback),
        amountCents: need * price.priceCents,
        payerKey: payerKey(student),
        payerEmail: payerEmailOf(student, parents),
        status,
      });
    });
  });
  // one payer's lines together (they become one invoice): by the payer's name, then the student's
  const payerName = (row) => String(row.student.parentName || row.student.payerName || row.student.name || '');
  return rows.sort((a, b) => payerName(a).localeCompare(payerName(b), 'et') || a.payerKey.localeCompare(b.payerKey)
    || String(a.student.name || '').localeCompare(String(b.student.name || ''), 'et') || a.label.localeCompare(b.label, 'et'));
}

// the chosen lines as invoices: one per payer (all subjects of a card and all children of a parent on one invoice),
// at most TOKEN_ROWS_MAX lines each → [{ payerKey, rows }]
export function packageInvoiceGroups(rows = []) {
  const byPayer = new Map();
  rows.forEach((row) => byPayer.set(row.payerKey, [...(byPayer.get(row.payerKey) || []), row]));
  return [...byPayer.entries()].flatMap(([key, list]) => {
    const chunks = [];
    for (let start = 0; start < list.length; start += TOKEN_ROWS_MAX) chunks.push({ payerKey: key, rows: list.slice(start, start + TOKEN_ROWS_MAX) });
    return chunks;
  });
}

// the request of one invoice: one line → /create-tokens, several → /create-tokens-combined
export function packageInvoiceRequest(group, { due, lessonsOf = (row) => row.need } = {}) {
  const items = group.rows.map((row) => ({ studentId: row.student.id, lessons: lessonsOf(row), ...(row.subject ? { subject: row.subject } : {}), ...(row.format === 'group' ? { format: 'group' } : {}) }));
  if (items.length === 1) return { combined: false, payload: { ...items[0], due } };
  return { combined: true, payload: { items, due } };
}

// the due date: the month's due day (10th, from 2027 the 5th), or a week from today when that day has passed
export function packageDue(month, today = toIsoDate(new Date())) {
  const due = defaultDueFor(month);
  if (due > today) return due;
  const date = new Date(`${today}T12:00:00`);
  date.setDate(date.getDate() + 7);
  return toIsoDate(date);
}
