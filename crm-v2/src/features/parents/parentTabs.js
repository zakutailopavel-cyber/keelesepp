// „Minu pere” in tabs (owner 2026-12-13, mockup OK „ок, только тем кто не отметил”; idea from the administrator).
// Pure helpers for ParentDashboardPage: the tabs and the link (#tunniplaan …), the „Tunniplaan” list with the school
// holidays, and when the blue „märgi sobivad ajad” box is shown. No new data: everything comes from what the page reads.
import { holidaysInRange } from '../calendar/schoolHolidays.js';

// a phone shows the first four; a computer also „Tahvlid” and „Teated” (on a phone their content sits in „Areng” and
// „Ülevaade”, so nothing disappears)
export const PARENT_TABS = Object.freeze([
  { id: 'ulevaade', et: 'Ülevaade', ru: 'обзор' },
  { id: 'tunniplaan', et: 'Tunniplaan', ru: 'расписание' },
  { id: 'areng', et: 'Areng', ru: 'успехи' },
  { id: 'arved', et: 'Arved', ru: 'счета' },
  { id: 'tahvlid', et: 'Tahvlid', ru: 'доски', wideOnly: true },
  { id: 'teated', et: 'Teated', ru: 'объявления', wideOnly: true },
]);
export const DEFAULT_TAB = 'ulevaade';
export const WIDE_TABS_FROM = 900; // px: the same break as a tablet held sideways

// the old section links (#tunnid, #sobivad-ajad …) still land on the right tab
const OLD_LINKS = { tunnid: 'tunniplaan', 'sobivad-ajad': 'tunniplaan', ajad: 'tunniplaan', kokkuvotted: 'areng' };
// on a phone the two computer-only tabs open where their content is
const NARROW_HOME = { tahvlid: 'areng', teated: 'ulevaade' };

export function tabFromHash(hash = '', wide = true) {
  const raw = String(hash || '').replace(/^#/, '').trim().toLowerCase();
  const id = OLD_LINKS[raw] || raw;
  const tab = PARENT_TABS.find((item) => item.id === id);
  if (!tab) return DEFAULT_TAB;
  return !wide && tab.wideOnly ? NARROW_HOME[tab.id] : tab.id;
}
export const visibleTabs = (wide = true) => PARENT_TABS.filter((tab) => wide || !tab.wideOnly);

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const dayOf = (value) => (ISO.test(String(value || '').slice(0, 10)) ? String(value).slice(0, 10) : '');
const isActive = (announcement, today) => Boolean(announcement?.activeFrom) && announcement.activeFrom <= today && (!announcement.activeTo || today <= announcement.activeTo);

/**
 * The blue box „märgi sobivad ajad” (owner 2026-12-13: only for those who have not marked). Shown when the school is
 * collecting times — an active published „Sobivad ajad” announcement for this child (the same thing that makes the
 * announcement gate ask „Märgi ajad”) — AND this child's times are not marked or are older than the poll's start.
 * `announcements`: the /announcements/mine answer { pending, past }; `availability`: studentAvailability of the child.
 * → null, or { deadline: 'YYYY-MM-DD' | '', title }.
 */
export function timesAsk({ announcements, studentIds = [], availability = null, today }) {
  const ids = new Set(studentIds.filter(Boolean));
  const items = [...(announcements?.pending || []), ...(announcements?.past || [])]
    .filter((item) => item?.announcement?.responseType === 'availability' && isActive(item.announcement, today))
    .filter((item) => ids.has(item.target?.studentId));
  if (!items.length) return null;
  const hasTimes = Array.isArray(availability?.slots) && availability.slots.length > 0;
  const changed = String(availability?.changedAt || availability?.updatedAt || '');
  const open = items.filter((item) => {
    if (item.response) return false; // answered in the announcement itself
    const start = String(item.announcement.publishedAt || item.announcement.activeFrom || '');
    return !hasTimes || !changed || changed < start;
  });
  if (!open.length) return null;
  const deadlines = open.map((item) => dayOf(item.announcement.activeTo)).filter(Boolean).sort();
  return { deadline: deadlines[0] || '', title: open[0].announcement.title || '' };
}

// where the lesson is: „veebis” or the room when the schedule knows it, else nothing
export const placeOf = (lesson = {}) => (lesson.online ? 'veebis' : String(lesson.roomName || '').trim());

/**
 * „Järgmised tunnid” with the school holidays in between (the same source as the staff calendar band, PR #1723).
 * A holiday is listed when it overlaps today…`until`; it sits on its first day (or today, when it has begun).
 * → [{ kind: 'lesson', date, lesson } | { kind: 'holiday', date, holiday }] in date order (a holiday before the lessons
 * of its first day).
 */
export function scheduleRows(lessons = [], { today, until } = {}) {
  const end = until || lessons.at(-1)?.occurrenceDate || today;
  const rows = lessons.map((lesson) => ({ kind: 'lesson', date: lesson.occurrenceDate, lesson }));
  holidaysInRange(today, end < today ? today : end).forEach((holiday) => rows.push({ kind: 'holiday', date: holiday.from > today ? holiday.from : today, holiday }));
  const rank = (row) => (row.kind === 'holiday' ? '0' : `1 ${row.lesson.time || ''}`);
  return rows.sort((a, b) => `${a.date} ${rank(a)}`.localeCompare(`${b.date} ${rank(b)}`));
}
