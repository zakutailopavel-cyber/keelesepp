// The learner's worksheet queue (owner 2026-12-11, „да” to the mockup): too many sheets at once is no plan.
//   „Praegu”      at most NOW_LIMIT sheets at a time: the nearest deadline first; the same deadline → the order they
//                 were given in, inside one lesson Avasta → Harjuta → Kasuta; no deadline last. A sheet already begun
//                 and a sheet open on the Live board right now always stay here (never locked mid-work). A teacher's
//                 test (`alwaysOpen: true` on the assignment, owner 2026-12-14) is never queued either.
//   „Järgmisena”  the other open sheets, locked: the title is seen, a sheet opens when one of „Praegu” is handed in.
//   „Arhiiv”      work done more than ARCHIVE_DAYS days ago (completedAt + 7 days), still openable.
//   missed        an open sheet whose deadline passed more than MISSED_DAYS days ago leaves the learner's list; the
//                 teacher sees it under „Vahele jäänud” and may give it again with a new deadline („Määra uuesti”).
// Pure and computed only: nothing is deleted or changed in the database by this file. The same rules serve the
// learner's „Ülesanded”, the home page step, the parent's summary and the „Kodutööd” criterion (a locked sheet the
// learner cannot see yet never counts against him).
import { localDate } from '../../utils/localDate.js';

export const NOW_LIMIT = 3;
export const ARCHIVE_DAYS = 7;
export const MISSED_DAYS = 7;
// a sheet opened in a Live room within these hours counts as „in the lesson now”
export const LIVE_HOURS = 12;

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const PHASE_RANK = { discover: 1, practice: 2, transfer: 3, opik: 4 };
const PHASE_WORD = /·\s*(Avasta|Harjuta|Kasuta)\b/;

const stamp = (value) => {
  if (!value) return 0;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  if (typeof value?.toDate === 'function') return value.toDate().getTime();
  const time = Date.parse(String(value).length === 10 ? `${value}T12:00:00` : value);
  return Number.isFinite(time) ? time : 0;
};
const dayOfStamp = (value) => {
  if (!value) return '';
  const text = typeof value === 'string' ? value : '';
  if (/^\d{4}-\d{2}-\d{2}/.test(text) && text.length <= 10) return text.slice(0, 10);
  const time = stamp(value);
  return time ? localDate(new Date(time)) : '';
};
const dayMs = (iso) => Date.parse(`${iso}T12:00:00`);
const daysSince = (day, today) => (day && today ? Math.round((dayMs(today) - dayMs(day)) / DAY) : 0);

export const phaseOfSheet = (sheet = {}) => sheet.phase || sheet.worksheetDoc?.meta?.phase
  || ({ Avasta: 'discover', Harjuta: 'practice', Kasuta: 'transfer' })[String(sheet.title || '').match(PHASE_WORD)?.[1]] || '';
export const dueOf = (sheet = {}) => String(sheet.dueDate || sheet.due || '').slice(0, 10);
export const isSheetDone = (sheet = {}) => sheet.status === 'done' || Boolean(sheet.completedAt) || sheet.reviewStatus === 'reviewed';
export const isSheetStarted = (sheet = {}) => Object.keys(sheet.answers || {}).length > 0;
// a teacher's test (grammar control etc.): open at once, over the NOW_LIMIT, never locked (owner 2026-12-14)
export const isAlwaysOpen = (sheet = {}) => sheet.alwaysOpen === true;

// open on the Live board in a lesson now: a real room (not the „prep_” shelf of prepared sheets), opened lately
export function isLiveNow(sheet = {}, now = Date.now()) {
  const key = String(sheet.liveRoomKey || '');
  if (!key || key.startsWith('prep_')) return false;
  const opened = stamp(sheet.liveOpenedAt);
  return opened > 0 && now - opened >= -HOUR && now - opened < LIVE_HOURS * HOUR;
}

// open, the deadline more than MISSED_DAYS days ago, not on the board now
export function isSheetMissed(sheet = {}, today = localDate(), now = Date.now()) {
  if (isSheetDone(sheet)) return false;
  const due = dueOf(sheet);
  return Boolean(due) && daysSince(due, today) > MISSED_DAYS && !isLiveNow(sheet, now);
}

// done more than ARCHIVE_DAYS days ago
export const isArchivedDone = (doneAt, today = localDate()) => {
  const day = dayOfStamp(doneAt);
  return Boolean(day) && daysSince(day, today) > ARCHIVE_DAYS;
};

const minute = (value) => { const time = stamp(value); return time ? Math.floor(time / 60000) : Number.MAX_SAFE_INTEGER; };
/** The queue order: the nearest deadline; the order given (to the minute); one lesson's sheets Avasta → Harjuta → Kasuta. */
export function compareQueue(a = {}, b = {}) {
  return (dueOf(a) || '9999').localeCompare(dueOf(b) || '9999')
    || minute(a.assignedAt) - minute(b.assignedAt)
    || String(a.lessonId || '').localeCompare(String(b.lessonId || ''))
    || (PHASE_RANK[phaseOfSheet(a)] || 9) - (PHASE_RANK[phaseOfSheet(b)] || 9)
    || String(a.title || '').localeCompare(String(b.title || ''), 'et')
    || String(a.id || '').localeCompare(String(b.id || ''));
}

/**
 * Open sheets (raw worksheetAssignments, done ones are skipped) → { current, next, missed }, each in queue order.
 * `current`: at most NOW_LIMIT, plus any begun or live sheet beyond it (never locked while being done).
 */
export function sheetQueue(sheets = [], { today = localDate(), now = Date.now(), limit = NOW_LIMIT } = {}) {
  const open = sheets.filter((sheet) => sheet && !isSheetDone(sheet));
  const missed = open.filter((sheet) => isSheetMissed(sheet, today, now)).sort(compareQueue);
  const active = open.filter((sheet) => !missed.includes(sheet)).sort(compareQueue);
  const pinned = active.filter((sheet) => isSheetStarted(sheet) || isAlwaysOpen(sheet) || isLiveNow(sheet, now));
  const current = [...pinned];
  // a test takes no place in the queue: the limit counts the other sheets
  const used = () => current.filter((sheet) => !isAlwaysOpen(sheet)).length;
  active.forEach((sheet) => { if (used() < limit && !current.includes(sheet)) current.push(sheet); });
  current.sort(compareQueue);
  return { current, next: active.filter((sheet) => !current.includes(sheet)), missed };
}

// the sheets of one learner (card) queue on their own
const byStudent = (sheets) => {
  const groups = new Map();
  sheets.forEach((sheet) => { const key = sheet.studentId || ''; if (!groups.has(key)) groups.set(key, []); groups.get(key).push(sheet); });
  return [...groups.values()];
};

/**
 * Raw assignments (staff pages: „Õpilase pilt”, summaries) → ids of the sheets the learner cannot open yet
 * („Järgmisena”) as of `now`. Work done after `now` is open at `now`; work given after `now` does not exist yet.
 * Self-study sheets are not the teacher's tasks (taskList.js) and take no place in the queue.
 */
export function lockedSheetIds(assignments = [], now = Date.now()) {
  const at = typeof now === 'number' ? now : now instanceof Date ? now.getTime() : stamp(now) || Date.now();
  const today = localDate(new Date(at));
  const asOf = assignments
    .filter((sheet) => sheet && sheet.source !== 'self_study' && (!sheet.assignedAt || stamp(sheet.assignedAt) <= at))
    .map((sheet) => {
      const doneAt = stamp(sheet.completedAt);
      return isSheetDone(sheet) && doneAt > at ? { ...sheet, status: 'active', completedAt: '', reviewStatus: '', _raw: sheet } : { ...sheet, _raw: sheet };
    });
  const ids = new Set();
  byStudent(asOf).forEach((list) => sheetQueue(list, { today, now: at }).next.forEach((sheet) => ids.add(sheet._raw.id)));
  return ids;
}

/** The „Kodutööd” count without the locked sheets: what the learner could see is what he is measured on. */
export const visibleAssignments = (assignments = [], now = Date.now()) => {
  const locked = lockedSheetIds(assignments, now);
  return locked.size ? assignments.filter((sheet) => !locked.has(sheet?.id)) : assignments;
};

/**
 * The learner's own list (rows of taskList.js mergeTasks) →
 *   { visible: the open work he sees now (locked and missed sheets out) + done work of the last ARCHIVE_DAYS days,
 *     current: the open sheet rows of „Praegu”, next: the locked sheet rows („Järgmisena”), missed: the rows hidden for
 *     a deadline long gone, archive: done rows older than ARCHIVE_DAYS }.
 * Only sheets queue; a free task, an exercise or the monologue is listed as before.
 */
export function learnerView(tasks = [], { today = localDate(), now = Date.now(), limit = NOW_LIMIT } = {}) {
  const openSheets = tasks.filter((task) => task?.kind === 'sheet' && task.state === 'todo' && task.sheet);
  const rowOf = new Map(openSheets.map((task) => [task.sheet, task]));
  const current = []; const next = []; const missed = [];
  byStudent(openSheets.map((task) => task.sheet)).forEach((list) => {
    const queue = sheetQueue(list, { today, now, limit });
    queue.current.forEach((sheet) => current.push(rowOf.get(sheet)));
    queue.next.forEach((sheet) => next.push(rowOf.get(sheet)));
    queue.missed.forEach((sheet) => missed.push(rowOf.get(sheet)));
  });
  const hidden = new Set([...next, ...missed]);
  // the later of „done” and „reviewed”: fresh feedback on old work stays in sight for a week too
  const lastTouch = (task) => [task.doneAt, task.reviewedAt].map(stamp).reduce((max, time) => Math.max(max, time), 0);
  const archive = tasks.filter((task) => task && task.state !== 'todo' && lastTouch(task) && isArchivedDone(new Date(lastTouch(task)), today));
  const archived = new Set(archive);
  return {
    visible: tasks.filter((task) => !hidden.has(task) && !archived.has(task)),
    current,
    next,
    missed,
    archive: archive.sort((a, b) => lastTouch(b) - lastTouch(a)),
  };
}

/** Answered share of a sheet, 0–100 (null when the sheet has no blocks to count). */
export function sheetPercent(sheet = {}, progressOf = null) {
  const doc = sheet.worksheetDoc;
  if (!doc?.blocks?.length || typeof progressOf !== 'function') return null;
  const progress = progressOf(doc, sheet.answers || {});
  return progress?.total ? Math.round((progress.answered / progress.total) * 100) : null;
}

/** A new deadline for „Määra uuesti”: a week from today, never in the past. */
export function reassignDue(today = localDate(), days = 7) {
  return localDate(new Date(dayMs(today) + days * DAY));
}
