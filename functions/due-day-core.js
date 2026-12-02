"use strict";

// Invoice due day (owner 2026-12-02): invoices due from January 2027 are paid by the 5th, earlier months by the 10th —
// rent goes out on the 7th and salaries on the 10th, so the money must arrive first. The client has the same rule
// (crm-v2/src/features/finance/dueDay.js). Stored invoices keep their own `due` and `paymentDueRule`.

const NEW_DUE_DAY = 5;
const LEGACY_DUE_DAY = 10;
const NEW_DUE_DAY_FROM = "2027-01";
// the pre-due reminder („due10”, name kept for stored data): from the 1st for a 10th due date (unchanged), from the 3rd
// for a 5th due date (owner's mockup 2026-12-02: two days before, not on New Year's Day)
const NEW_REMINDER_LEAD_DAYS = 2;

const pad = (value) => String(value).padStart(2, "0");
const monthOf = (value) => String(value || "").slice(0, 7);

// month = "YYYY-MM" (a longer ISO date works too)
function dueDayFor(month) {
  return monthOf(month) >= NEW_DUE_DAY_FROM ? NEW_DUE_DAY : LEGACY_DUE_DAY;
}

function defaultDueFor(month) {
  const key = monthOf(month);
  return `${key}-${pad(dueDayFor(key))}`;
}

// stored on a new invoice; the old constant was "monthly_10"
function dueRuleFor(month) {
  return `monthly_${dueDayFor(month)}`;
}

function nextMonth(month) {
  const [year, index] = monthOf(month).split("-").map(Number);
  return index === 12 ? `${year + 1}-01` : `${year}-${pad(index + 1)}`;
}

// the next due date from a day (Tallinn ISO date): this month's due day, or next month's once it has passed
function nextDueDate(todayIso) {
  const month = monthOf(todayIso);
  const day = Number(String(todayIso).slice(8, 10));
  return day > dueDayFor(month) ? defaultDueFor(nextMonth(month)) : defaultDueFor(month);
}

// the day of the month of an invoice's own due date (texts: „tasumine kuni 5. kuupäevani”)
function dueDayOfDate(isoDate, fallback = LEGACY_DUE_DAY) {
  const match = /^\d{4}-\d{2}-(\d{2})$/.exec(String(isoDate || "").slice(0, 10));
  return match ? Number(match[1]) : fallback;
}

// first day of the month on which the pre-due reminder may go
function reminderFromDay(month) {
  const dueDay = dueDayFor(month);
  return dueDay === LEGACY_DUE_DAY ? 1 : Math.max(1, dueDay - NEW_REMINDER_LEAD_DAYS);
}

// the pre-due reminder: an invoice due this month on the month's standard due day, sent once, between
// reminderFromDay and the due day itself
function inPreDueWindow(invoice = {}, todayIso) {
  const month = monthOf(todayIso);
  const day = Number(String(todayIso).slice(8, 10));
  return day >= reminderFromDay(month)
    && day <= dueDayFor(month)
    && String(invoice.due || "") === defaultDueFor(month)
    && invoice.due10ReminderMonth !== month;
}

module.exports = {
  NEW_DUE_DAY,
  LEGACY_DUE_DAY,
  NEW_DUE_DAY_FROM,
  dueDayFor,
  defaultDueFor,
  dueRuleFor,
  nextDueDate,
  dueDayOfDate,
  reminderFromDay,
  inPreDueWindow,
};
