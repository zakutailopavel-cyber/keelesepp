// V7 computed keys (docs/V7_LESSON_PLAYBOOK.md, step 6): every number of a new V7 lesson's key — on the learner's
// sheet (answersAtHome / calc rows), on the teacher page (sources) and in EXPLAIN — comes from these functions and from
// the module's constants, never typed by hand. One lesson's data → `branchTable` → the same numbers in all three places.
//
// Times are Estonian clock strings ('7.30', '18.00'); a moment in the week is { day: 'esmaspäev', time: '18.00' }.
// Money is whole euros or cents as a number; `euro()` writes it the Estonian way („1 200 €”, „7,50 €”).

const DAYS = ['esmaspäev', 'teisipäev', 'kolmapäev', 'neljapäev', 'reede', 'laupäev', 'pühapäev'];
const NBSP = ' ';

const num = (value, what = 'value') => {
  const n = Number(value);
  if (!Number.isFinite(n)) throw new Error(`v7Keys: ${what} is not a number: ${value}`);
  return n;
};
const round2 = (n) => Math.round(n * 100) / 100;

// ---- money ----------------------------------------------------------------------------------------------------------
export const sum = (...values) => round2(values.flat().reduce((total, v) => total + num(v), 0));

// costs: an object { label: amount } or a list of numbers; → { total, left } (left may be negative = shortfall)
export function budget(income, costs) {
  const total = sum(Array.isArray(costs) ? costs : Object.values(costs || {}));
  return { income: num(income, 'income'), total, left: round2(num(income, 'income') - total) };
}

// the first payment of a rental: the first month's rent + the deposit (+ a one-off fee); extras are paid at month end
export const firstPayment = ({ rent, deposit = rent, fee = 0 }) => sum(rent, deposit, fee);
export const monthCost = ({ rent, extra = 0, more = [] }) => sum(rent, extra, more);

// how much is still missing to reach a target (0 when the target is met)
export const shortfall = (have, need) => Math.max(0, round2(num(need, 'need') - num(have, 'have')));
export const perHour = (pay, hours) => round2(num(pay, 'pay') / num(hours, 'hours'));

// 1200 → „1 200 €”, 7.5 → „7,50 €”, -65 → „−65 €”
export function euro(value) {
  const n = round2(num(value));
  const abs = Math.abs(n);
  const whole = Math.trunc(abs).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const cents = Number.isInteger(abs) ? '' : `,${Math.round((abs % 1) * 100).toString().padStart(2, '0')}`;
  return `${n < 0 ? '−' : ''}${whole}${cents}${NBSP}€`;
}

// ---- clock, days, dates -----------------------------------------------------------------------------------------------
// '7.30' / '07:30' / '18' → minutes after midnight
export function minutes(clock) {
  const m = String(clock).trim().match(/^(\d{1,2})(?:[.:](\d{2}))?$/);
  if (!m || Number(m[1]) > 24 || Number(m[2] || 0) > 59) throw new Error(`v7Keys: not a clock time: ${clock}`);
  return Number(m[1]) * 60 + Number(m[2] || 0);
}
// minutes after midnight → '7.30' (Estonian: a dot, no leading zero)
export const clock = (mins) => { const m = ((Math.round(num(mins)) % 1440) + 1440) % 1440; return `${Math.floor(m / 60)}.${String(m % 60).padStart(2, '0')}`; };

// { day: 'teisipäev', time: '7.30' } → minutes after Monday 0.00 (days by their Estonian name, any case)
export function weekMinute({ day, time }) {
  const i = DAYS.indexOf(String(day).toLowerCase().replace(/al$/, '')); // „teisipäeval” → „teisipäev”
  if (i < 0) throw new Error(`v7Keys: not a day: ${day}`);
  return i * 1440 + minutes(time);
}
// the time from one moment to the next in minutes; a later day of the next week when `to` is earlier in the week
export function between(from, to, { nextWeek = false } = {}) {
  const a = typeof from === 'object' ? weekMinute(from) : minutes(from);
  const b = typeof to === 'object' ? weekMinute(to) : minutes(to);
  const d = b - a;
  return d < 0 || (nextWeek && d === 0) ? d + (typeof from === 'object' ? 7 * 1440 : 1440) : d;
}
export const hours = (mins) => round2(num(mins) / 60);
// 150 → „2 h 30 min”, 45 → „45 min”, 120 → „2 h”
export function duration(mins) {
  const m = Math.round(num(mins)); const h = Math.floor(m / 60); const r = m % 60;
  return [h ? `${h} h` : '', r || !h ? `${r} min` : ''].filter(Boolean).join(' ');
}
// is a moment before a deadline? „enne kella 12”: 11.59 yes, 12.00 no (inclusive: false). Both clock strings (one day)
// or both { day, time } (one week, Monday first).
export function before(moment, deadline, { inclusive = false } = {}) {
  const at = (x) => (typeof x === 'object' ? weekMinute(x) : minutes(x));
  return inclusive ? at(moment) <= at(deadline) : at(moment) < at(deadline);
}
// whole days between two ISO dates ('2026-09-01' → '2026-09-15' = 14)
export function days(fromIso, toIso) {
  const a = Date.parse(`${fromIso}T00:00:00Z`); const b = Date.parse(`${toIso}T00:00:00Z`);
  if (Number.isNaN(a) || Number.isNaN(b)) throw new Error(`v7Keys: not an ISO date: ${fromIso} / ${toIso}`);
  return Math.round((b - a) / 86400000);
}
const MONTHS = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'];
const MONTHS_GEN = ['jaanuari', 'veebruari', 'märtsi', 'aprilli', 'mai', 'juuni', 'juuli', 'augusti', 'septembri', 'oktoobri', 'novembri', 'detsembri'];
// '2026-09-15' → „15. september” (+ { case: 'l' } → „15. septembril”, { case: 'ks' } → „15. septembriks”)
export function estDate(iso, { case: c = '' } = {}) {
  const m = String(iso).match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) throw new Error(`v7Keys: not an ISO date: ${iso}`);
  const i = Number(m[2]) - 1;
  return `${Number(m[3])}. ${c ? `${MONTHS_GEN[i]}${c}` : MONTHS[i]}`;
}

// ---- branches: one key for every choice of the learner ----------------------------------------------------------------
// branchTable(branches, scenarios, compute)
//   branches  { A: {…data…}, B: {…}, … } — every option of the learner's decision (also „ei tea veel”, refusal)
//   scenarios { enne: {…}, parast: {…} } — what changes between runs (the news, a discount, a missed lesson); optional
//   compute   (branch, scenario, ids) → { number fields } — plain numbers only
// → [{ branch, scenario, ...numbers }] in a fixed order: every branch × every scenario, nothing skipped
export function branchTable(branches, scenarios, compute) {
  const runs = scenarios && Object.keys(scenarios).length ? Object.entries(scenarios) : [['', {}]];
  const rows = [];
  for (const [branchId, branch] of Object.entries(branches || {})) {
    for (const [scenarioId, scenario] of runs) {
      const out = compute(branch, scenario, { branch: branchId, scenario: scenarioId });
      for (const [k, v] of Object.entries(out || {})) if (typeof v === 'number' && !Number.isFinite(v)) throw new Error(`v7Keys: ${branchId}/${scenarioId}: ${k} is not finite`);
      rows.push({ branch: branchId, scenario: scenarioId, ...out });
    }
  }
  return rows;
}
// one field across the branches of one scenario, as the teacher key writes it: „A: 960 €, B: 780 €, C: 600 €”
export function keyLine(rows, field, { scenario = '', format = euro } = {}) {
  return rows.filter((r) => r.scenario === scenario).map((r) => `${r.branch}: ${format(r[field])}`).join(', ');
}
// a calc block's rows and answers from the same table: calcRows(rows, ['first', 'month']) → [{ label: 'A', values: [960, 580] }, …]
export function calcRows(rows, fields, { scenario = '' } = {}) {
  return rows.filter((r) => r.scenario === scenario).map((r) => ({ label: r.branch, values: fields.map((f) => r[f]) }));
}
// the numbers of one field per branch: { A: 960, B: 780 } (for calc `answers` and for tests)
export function byBranch(rows, field, { scenario = '' } = {}) {
  return Object.fromEntries(rows.filter((r) => r.scenario === scenario).map((r) => [r.branch, r[field]]));
}

export const V7_DAYS = Object.freeze([...DAYS]);
