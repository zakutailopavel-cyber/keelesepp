// Estonian school holidays (koolivaheajad) in the staff calendar (owner 2026-12-12, mockup OK).
// The dates are public and fixed by regulation, so they live in code — no Firestore, no rules.
// Source: Riigi Teataja act 119032025005 (haridus- ja teadusministri määrus „Koolivaheajad 2025/2026 … 2027/2028”),
// mirrored at tallinn.ee/et/haridus/koolivaheajad. Add the next school year here when it is published.
// Only staff screens use this (calendar, lesson panel): students and parents see nothing new (owner rule 2026-12-10).

export const SCHOOL_HOLIDAYS = Object.freeze([
  { id: '2025-1', kind: 'autumn', name: 'sügisvaheaeg', emoji: '🍂', from: '2025-10-20', to: '2025-10-26', note: '' },
  { id: '2025-2', kind: 'christmas', name: 'jõuluvaheaeg', emoji: '🎄', from: '2025-12-22', to: '2026-01-04', note: '' },
  { id: '2025-3', kind: 'winter', name: 'talvevaheaeg', emoji: '❄️', from: '2026-02-23', to: '2026-03-01', note: '' },
  { id: '2025-4', kind: 'spring', name: 'kevadvaheaeg', emoji: '🌷', from: '2026-04-13', to: '2026-04-19', note: 'v.a 12. kl' },
  { id: '2025-5', kind: 'summer', name: 'suvevaheaeg', emoji: '☀️', from: '2026-06-10', to: '2026-08-31', note: 'v.a lõpuklassid' },
  { id: '2026-1', kind: 'autumn', name: 'sügisvaheaeg', emoji: '🍂', from: '2026-10-26', to: '2026-11-01', note: '' },
  { id: '2026-2', kind: 'christmas', name: 'jõuluvaheaeg', emoji: '🎄', from: '2026-12-21', to: '2027-01-03', note: '' },
  { id: '2026-3', kind: 'winter', name: 'talvevaheaeg', emoji: '❄️', from: '2027-02-22', to: '2027-02-28', note: '' },
  { id: '2026-4', kind: 'spring', name: 'kevadvaheaeg', emoji: '🌷', from: '2027-04-12', to: '2027-04-18', note: 'v.a 12. kl' },
  { id: '2026-5', kind: 'summer', name: 'suvevaheaeg', emoji: '☀️', from: '2027-06-09', to: '2027-08-31', note: 'v.a lõpuklassid' },
].map((holiday) => Object.freeze(holiday)));

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const day = (value) => (typeof value === 'string' && ISO.test(value.slice(0, 10)) ? value.slice(0, 10) : '');

/** The school holiday that covers this date (YYYY-MM-DD, both ends inclusive), or null. */
export function holidayFor(dateISO) {
  const date = day(dateISO);
  if (!date) return null;
  return SCHOOL_HOLIDAYS.find((holiday) => holiday.from <= date && date <= holiday.to) || null;
}

/** Every school holiday that overlaps the period from..to (inclusive), in date order. */
export function holidaysInRange(from, to) {
  const start = day(from);
  const end = day(to);
  if (!start || !end || end < start) return [];
  return SCHOOL_HOLIDAYS.filter((holiday) => holiday.from <= end && start <= holiday.to);
}

// the summer holiday is almost three months: only the band, no hatching (otherwise the whole summer is grey)
export const isHatched = (holiday) => Boolean(holiday) && holiday.kind !== 'summer';

const short = (dateISO) => `${Number(dateISO.slice(8, 10))}.${dateISO.slice(5, 7)}`;
/** „21.12 – 3.01” */
export const holidaySpan = (holiday) => `${short(holiday.from)} – ${short(holiday.to)}`;
const capital = (text) => text.charAt(0).toUpperCase() + text.slice(1);
/** „Jõuluvaheaeg” */
export const holidayTitle = (holiday) => capital(holiday.name);
/** „Koolivaheaeg · jõuluvaheaeg 21.12 – 3.01 · koolides tunde pole (v.a 12. kl)” */
export const holidayLine = (holiday) => `Koolivaheaeg · ${holiday.name} ${holidaySpan(holiday)} · koolides tunde pole${holiday.note ? ` (${holiday.note})` : ''}`;

/**
 * Runs of neighbouring columns that fall into the same holiday: [{ holiday, start, span, startsHere }] where start is
 * the 0-based column index. columns: [{ date }] (the week view's days or the day view's teacher columns).
 */
export function holidayRuns(columns) {
  const runs = [];
  (columns || []).forEach((column, index) => {
    const holiday = holidayFor(column?.date);
    const last = runs.at(-1);
    if (holiday && last && last.holiday.id === holiday.id && last.start + last.span === index) { last.span += 1; return; }
    if (holiday) runs.push({ holiday, start: index, span: 1, startsHere: column.date.slice(0, 10) === holiday.from });
  });
  return runs;
}
