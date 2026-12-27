// The 24-hour rule (tingimused.html §5, since 22.12.2026): a notice at least 24 hours before the lesson → the lesson
// is not charged („Puudus (teatas ette)”, Puudus_p); a later notice or no notice → the lesson counts as held and is
// charged („Puudus, ei teatanud”, Puudus_eta). The school may still waive one late lesson; only an admin, with a reason.
//
// Also: who cancelled a lesson („Kes tühistas?”) and how many hours before the lesson it was recorded. Old records
// without these fields stay as they are (unknown).
import { LATE_HOURS } from './rescheduleModel.js';

export const CANCELLED_BY = [
  { value: 'student', label: 'Õpilane (või lapsevanem)' },
  { value: 'teacher', label: 'Õpetaja' },
  { value: 'school', label: 'Kool' },
];
export const CANCELLED_BY_LABELS = Object.fromEntries(CANCELLED_BY.map((item) => [item.value, item.label]));
const VALID_BY = new Set(CANCELLED_BY.map((item) => item.value));

const startOf = (date, time) => new Date(`${date}T${time || '00:00'}:00`);
const toDate = (value) => {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value.toDate === 'function') return value.toDate();
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

// hours from `at` to the lesson start, one decimal (negative: after the lesson had started); null when unknown
export function hoursBefore(date, time, at) {
  const when = toDate(at);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) || !when) return null;
  return Math.round(((startOf(date, time) - when) / 3600000) * 10) / 10;
}

/**
 * A change request's notice: hours between the request's creation and the lesson start, computed again when the
 * teacher decides. `createdAtServer` (the Firestore server time, the rules accept only request.time) wins over
 * `createdAt` (written by the asker's device); the stored `late` flag is only a fallback for a request with neither.
 */
export function requestNotice(request = {}) {
  const hours = hoursBefore(request.occurrenceDate, request.occurrenceTime, request.createdAtServer || request.createdAt);
  if (hours === null) return { hours: null, late: Boolean(request.late) };
  return { hours, late: hours < LATE_HOURS };
}

export const noticeLabel = (hours) => (hours === null || hours === undefined ? '' : hours < 0
  ? 'teatas pärast tunni algust'
  : `teatas ${hours < 10 ? String(hours).replace('.', ',') : Math.round(hours)} h enne`);

/**
 * The lesson mark for a confirmed notice of absence.
 * Not late → Puudus_p (not charged). Late → Puudus_eta (charged), unless an admin waives it with a reason.
 */
export function absenceDecision(request, { waive = false, reason = '', isAdmin = false, user = null, now = new Date() } = {}) {
  const { hours, late } = requestNotice(request);
  const base = { cancelledBy: 'student', ...(hours === null ? {} : { noticeHours: hours }) };
  if (!late) return { ...base, late: false, status: 'Puudus_p' };
  if (!waive) return { ...base, late: true, status: 'Puudus_eta' };
  if (!isAdmin) throw new Error('Erandi (tundi ei arvestata) teeb administraator.');
  const why = String(reason || '').trim().slice(0, 300);
  if (!why) throw new Error('Kirjuta erandi põhjus.');
  return {
    ...base, late: true, status: 'Puudus_eta',
    billingWaived: true, billingWaivedReason: why,
    billingWaivedBy: user?.displayName || user?.email || '', billingWaivedAt: now.toISOString(),
  };
}

// the student's answer on a confirmed notice
export function absenceAnswer(decision) {
  if (!decision.late) return 'Puudumine märgitud.';
  if (decision.billingWaived) return 'Puudumine märgitud. Teade tuli vähem kui 24 h enne tundi, kuid seekord tundi ei arvestata.';
  return 'Puudumine märgitud. Teade tuli vähem kui 24 h enne tundi, seega tund arvestatakse (tingimused, p 5).';
}

// the fields stored with a cancelled lesson; an empty or unknown `cancelledBy` stores nothing (unknown, like old data)
export function cancellationFields({ cancelledBy, date, time, user = null, now = new Date() }) {
  if (!VALID_BY.has(cancelledBy)) return {};
  const hours = hoursBefore(date, time, now);
  return {
    cancelledBy,
    ...(hours === null ? {} : { noticeHours: hours }),
    cancelledAt: now.toISOString(),
    cancelledByUid: user?.uid || '',
  };
}

// the question in the cancel dialog; within 24 h it reminds that a student's late cancellation is a charged absence
export function cancelQuestion({ recurring = false, date, time, now = new Date(), first: own = '' }) {
  const first = own || (recurring ? 'Tühistada ainult see tund? Järgmised jäävad alles.' : 'Kas tühistada see tund?');
  const hours = hoursBefore(date, time, now);
  if (hours === null || hours >= LATE_HOURS) return first;
  return `${first} Tunnini on vähem kui 24 h: kui tühistab õpilane, kehtib 24 tunni reegel — märgi tund pigem „Puudus, ei teatanud” (tund arvestatakse).`;
}

// a lesson moved to another time: who asked and how many hours before the lesson's old time (null `hours`: unknown)
export function moveFields({ movedBy, hours = null, user = null, now = new Date() }) {
  if (!VALID_BY.has(movedBy)) return {};
  return {
    movedBy,
    ...(Number.isFinite(hours) ? { movedNoticeHours: hours } : {}),
    movedAt: now.toISOString(),
    movedByUid: user?.uid || '',
  };
}

// a drag within the last 24 h before the lesson asks „Kes palus tõsta?” (planning further ahead and fixing a past
// lesson do not ask)
export function moveNeedsWho(item, now = new Date()) {
  const hours = hoursBefore(item?.occurrenceDate || item?.date, item?.time, now);
  return hours !== null && hours >= 0 && hours < LATE_HOURS;
}
