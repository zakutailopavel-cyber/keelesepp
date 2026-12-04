// Student card „Tunnid” → „Toimunud tunnid” by month (owner 2026-12-04: „удобно по месяцам смотреть”):
// a month switcher, the month's totals and the lessons grouped by week.

const MONTHS = ['Jaanuar', 'Veebruar', 'Märts', 'Aprill', 'Mai', 'Juuni', 'Juuli', 'August', 'September', 'Oktoober', 'November', 'Detsember'];
const WEEKDAYS = ['P', 'E', 'T', 'K', 'N', 'R', 'L'];

export const ALL_MONTHS = 'all';
export const monthOf = (date) => String(date || '').slice(0, 7);
export function monthLabel(month) {
  const [year, index] = month.split('-').map(Number);
  return MONTHS[index - 1] ? `${MONTHS[index - 1]} ${year}` : month;
}
export function shiftMonth(month, by) {
  const [year, index] = month.split('-').map(Number);
  const total = year * 12 + (index - 1) + by;
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`;
}
// the months that have lessons, plus the current one, newest first
export function lessonMonths(lessons, current) {
  return [...new Set([current, ...lessons.map((lesson) => monthOf(lesson.date)).filter((month) => /^\d{4}-\d{2}$/.test(month))])].sort().reverse();
}

const asDate = (date) => new Date(`${date}T12:00:00`);
const ymd = (value) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')}`;
const dm = (date) => `${date.slice(8, 10)}.${date.slice(5, 7)}`;
export const weekdayOf = (date) => (/^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) ? WEEKDAYS[asDate(date).getDay()] : '');

// ISO week: number and Monday–Sunday range
export function weekOf(date) {
  const day = asDate(date);
  const monday = new Date(day); monday.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6);
  const thursday = new Date(monday); thursday.setDate(monday.getDate() + 3);
  const firstThursday = new Date(thursday.getFullYear(), 0, 4);
  const number = 1 + Math.round(((thursday - firstThursday) / 86400000 - 3 + ((firstThursday.getDay() + 6) % 7)) / 7);
  return { key: ymd(monday), label: `Nädal ${number} · ${dm(ymd(monday))}–${dm(ymd(sunday))}` };
}

// consecutive lessons of one week share one heading; lessons without a date go to the end under „Kuupäev puudub”
export function groupByWeek(lessons) {
  const groups = [];
  for (const lesson of lessons) {
    const week = /^\d{4}-\d{2}-\d{2}$/.test(String(lesson.date || '')) ? weekOf(lesson.date) : { key: 'none', label: 'Kuupäev puudub' };
    const last = groups[groups.length - 1];
    if (last && last.key === week.key) last.lessons.push(lesson);
    else groups.push({ ...week, lessons: [lesson] });
  }
  return groups;
}

const isHeld = (lesson) => !lesson.status || lesson.status === 'Toimunud';
export function monthTotals(lessons, fallbackSubject = '') {
  const held = lessons.filter(isHeld);
  const bySubject = new Map();
  for (const lesson of held) {
    const subject = lesson.subject || fallbackSubject;
    if (subject) bySubject.set(subject, (bySubject.get(subject) || 0) + 1);
  }
  return {
    held: held.length,
    excused: lessons.filter((lesson) => lesson.status === 'Puudus_p').length,
    absent: lessons.filter((lesson) => lesson.status === 'Puudus_eta').length,
    minutes: held.reduce((sum, lesson) => sum + (Number(lesson.duration) || 0), 0),
    subjects: [...bySubject].sort((a, b) => b[1] - a[1]),
  };
}
