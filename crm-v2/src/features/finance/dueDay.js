// Invoice due day (owner 2026-12-02): invoices due from January 2027 are paid by the 5th, earlier months by the 10th —
// rent goes out on the 7th and salaries on the 10th, so the money must arrive first. The same rule is on the server
// (functions/due-day-core.js); already stored invoices keep their own `due`.

export const NEW_DUE_DAY = 5;
export const LEGACY_DUE_DAY = 10;
export const NEW_DUE_DAY_FROM = '2027-01';

// month = 'YYYY-MM' (a longer ISO date works too)
export function dueDayFor(month) {
  return String(month || '').slice(0, 7) >= NEW_DUE_DAY_FROM ? NEW_DUE_DAY : LEGACY_DUE_DAY;
}

// the default due date of an invoice that falls due in this month
export function defaultDueFor(month) {
  const key = String(month || '').slice(0, 7);
  return `${key}-${String(dueDayFor(key)).padStart(2, '0')}`;
}

export const DUE_DAY_NOTE = `Maksetähtaeg: ${NEW_DUE_DAY}. kuupäev (alates jaanuarist 2027; varem ${LEGACY_DUE_DAY}.)`;
