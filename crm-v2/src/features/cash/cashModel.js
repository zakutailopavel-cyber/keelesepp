// Cash box view helpers (owner 2026-10-18): the server keeps cashLedger; these only format and choose.

export const euro = (cents) => new Intl.NumberFormat('et-EE', { style: 'currency', currency: 'EUR' }).format((Number(cents) || 0) / 100);

export const todayIso = () => {
  const now = new Date();
  return [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
};

export const entryDate = (entry) => entry.receivedAt || entry.handedAt || entry.paidAt || String(entry.createdAt || '').slice(0, 10);

export const STATUS_LABEL = { open: 'Arveta', allocated: 'Arvega seotud', void: 'Tühistatud', active: '', pending: 'Ootab kinnitust', rejected: 'Ei saanud kätte' };

// a receipt still waiting for its invoice: the admin's to-do in the cash box. Cash a teacher took — for a lesson
// („Makstud sularahas”, `source: "lesson"`) or recorded in „Minu kassa” („Sain sularaha”, `source: "teacher"`, owner
// 2026-11-26) — is never linked to an invoice: it does not go to the accountant. The list of such sources lives only on
// the server (functions/cash-core.js OFF_BOOKS_SOURCES); /cash/summary and /cash/mine mark each entry `offBooks`.
export const isOffBooksCash = (entry = {}) => entry.type === 'receipt' && entry.offBooks === true;
export const isLessonCash = (entry = {}) => entry.type === 'receipt' && entry.source === 'lesson';
export const isTeacherCash = (entry = {}) => entry.type === 'receipt' && entry.source === 'teacher';
export const openReceipts = (entries = []) => entries.filter((entry) => entry.type === 'receipt' && entry.status === 'open' && !isOffBooksCash(entry));

// „Õpetajate käes sularaha”: everyone but the admin who looks, with cash in hand, most first
export const heldByOthers = (balances = [], uid = '') => balances.filter((row) => row.uid !== uid && row.cents > 0).sort((a, b) => b.cents - a.cents);

const shortDay = (iso) => (iso ? `${Number(iso.slice(8, 10))}.${Number(iso.slice(5, 7))}` : '');
// the lesson a lesson-cash receipt is for: „tund 9.11 kell 16:00 · Eesti keel”
export const lessonLine = (entry = {}) => [`tund ${shortDay(entry.occurrenceDate)}${entry.lessonTime ? ` kell ${entry.lessonTime}` : ''}`, entry.subject].filter(Boolean).join(' · ');

// invoices the receipt can pay: not cancelled, something still due; the payer's own first
export function invoiceChoices(invoices = [], receipt = {}) {
  const due = (invoice) => Number(invoice.balanceDueCents ?? Math.round(Number(invoice.balanceDue ?? invoice.amount ?? 0) * 100)) || 0;
  return invoices
    .filter((invoice) => invoice.status !== 'Tühistatud' && invoice.status !== 'Makstud' && due(invoice) > 0)
    .map((invoice) => ({ ...invoice, dueCents: due(invoice), exact: due(invoice) === Number(receipt.amountCents) }))
    .sort((left, right) => Number(right.exact) - Number(left.exact) || String(left.date || '').localeCompare(String(right.date || '')));
}

// one line describing an entry: who gave or got what
export function entryLine(entry) {
  if (isPayout(entry)) return `${entry.fromName || '—'} → ${entry.toName || payoutCategoryLabel(entry.category)}`;
  if (entry.type === 'handover') return `${entry.fromName || '—'} → ${entry.toName || '—'}`;
  return [entry.studentName, entry.payerName && entry.payerName !== entry.studentName ? `maksja ${entry.payerName}` : ''].filter(Boolean).join(' · ');
}

// ---- „Maksin välja” (owner 2026-12-14): cash that left the box — salary, purchase, rent, other ----
// The server keeps the rules (functions/cash-core.js payoutEntry) and the month sums (/cash/summary payoutMonths);
// these only name things and build the form's choices.
export const PAYOUT_CATEGORIES = Object.freeze([
  { id: 'palk', label: 'Palk' },
  { id: 'ost', label: 'Ost' },
  { id: 'uur', label: 'Üür / kommunaal' },
  { id: 'muu', label: 'Muu' },
]);
export const isPayout = (entry = {}) => entry.type === 'payout';
export const payoutCategoryLabel = (category) => PAYOUT_CATEGORIES.find((item) => item.id === category)?.label || 'Muu';

const MONTHS = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'];
const isMonth = (month) => /^\d{4}-(0[1-9]|1[0-2])$/.test(String(month || ''));
/** „november 2026” */
export const monthLabel = (month) => (isMonth(month) ? `${MONTHS[Number(month.slice(5, 7)) - 1]} ${month.slice(0, 4)}` : '');
const MONTHS_INSIDE = ['Jaanuaris', 'Veebruaris', 'Märtsis', 'Aprillis', 'Mais', 'Juunis', 'Juulis', 'Augustis', 'Septembris', 'Oktoobris', 'Novembris', 'Detsembris'];
/** „Detsembris” — the month of a tile title („Detsembris välja makstud”) */
export const monthInside = (month) => (isMonth(month) ? MONTHS_INSIDE[Number(month.slice(5, 7)) - 1] : '');

/** The months a salary can be for: the previous month first (the usual case), then this month, then older ones. */
export function payoutMonthChoices(today = todayIso(), count = 6) {
  const [year, month] = today.slice(0, 7).split('-').map(Number);
  const at = (back) => new Date(Date.UTC(year, month - 1 - back, 1)).toISOString().slice(0, 7);
  return [at(1), at(0), ...Array.from({ length: Math.max(0, count - 2) }, (_, index) => at(index + 2))].map((value) => ({ value, label: monthLabel(value) }));
}

/** The small line of a payout row: „palk · november 2026 · 44 tundi × 10 €”. */
export const payoutLine = (entry = {}) => [payoutCategoryLabel(entry.category).toLocaleLowerCase('et'), monthLabel(entry.forMonth), entry.note].filter(Boolean).join(' · ');

/** The tile „Detsembris välja makstud”: the month's sum and its parts (salaries and purchases always, the rest when any). */
export function payoutTile(payoutMonths = {}, month = todayIso().slice(0, 7)) {
  const row = (payoutMonths && payoutMonths[month]) || {};
  const cents = (key) => Math.round(Number(row[key]) || 0);
  const parts = [`palgad ${euro(cents('palkCents'))}`, `ostud ${euro(cents('ostCents'))}`];
  if (cents('uurCents')) parts.push(`üür ${euro(cents('uurCents'))}`);
  if (cents('muuCents')) parts.push(`muu ${euro(cents('muuCents'))}`);
  return { title: `${monthInside(month)} välja makstud`, totalCents: cents('totalCents'), parts: parts.join(' · ') };
}
