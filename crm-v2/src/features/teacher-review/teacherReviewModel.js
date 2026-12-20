// „Tunni tagasiside õpetajale” (owner 2026-12-20, docs/TEACHER_LESSON_REVIEW.md): what the review page, the teacher's
// home card and the owner's list show. The review itself is made on the school Mac
// (tools/lesson-transcriber/teacherReview.js); here only formatting and choosing.
const MINUTE = 60 * 1000;
const LANG_WORD = { et: 'eesti', en: 'inglise' };
export const inLanguage = (lang) => `${LANG_WORD[lang] || 'eesti'} keeles`;

export const minutes = (ms) => Math.round((Number(ms) || 0) / MINUTE);
export const clock = (ms) => {
  const s = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
export function duration(ms) {
  const value = Number(ms) || 0;
  if (value < MINUTE) return `${Math.max(1, Math.round(value / 1000))} s`;
  return `${String(Math.round(value / 30000) / 2).replace('.', ',')} min`;
}
const pct = (x) => Math.round((Number(x) || 0) * 100);

const tallinn = (iso, options) => {
  const d = new Date(iso || '');
  return Number.isNaN(d.getTime()) ? '' : new Intl.DateTimeFormat('et-EE', { timeZone: 'Europe/Tallinn', ...options }).format(d);
};
/** the local (Tallinn) day of a moment: 2026-12-19 */
export const tallinnDayOf = (iso) => {
  const d = new Date(iso || '');
  if (Number.isNaN(d.getTime())) return '';
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Tallinn', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
};
export const timeOf = (iso) => tallinn(iso, { hour: '2-digit', minute: '2-digit' });
export const dateOf = (iso) => tallinn(iso, { day: '2-digit', month: '2-digit' });

/** the four numbers at the top of the review (mockup): value, label, tone ok | warn | '' */
export function statCards(review) {
  const n = review?.numbers || {};
  const lang = inLanguage(review?.lang || n.lang);
  if (!n.separated) {
    return [
      { key: 'length', value: `${minutes(n.lessonMs)} min`, label: 'tunni pikkus', tone: '' },
      { key: 'all', value: `${pct(n.allTargetShare)} %`, label: `tunni kõnest ${lang} (hääled koos)`, tone: n.allTargetShare >= 0.5 ? 'ok' : 'warn' },
    ];
  }
  const goal = minutes(n.goalMs);
  const student = minutes(n.studentTargetMs);
  const longest = n.longestTurn?.ms || 0;
  return [
    { key: 'student', value: `${student} min`, label: `õpilane rääkis ${lang} (eesmärk ≥ ${goal})`, tone: student >= goal ? 'ok' : student < goal / 2 ? 'warn' : '' },
    { key: 'talk', value: `${minutes(n.teacherMs)} / ${minutes(n.studentMs)}`, label: 'min räägiti: õpetaja / õpilane', tone: n.teacherTalkShare >= 0.75 ? 'warn' : '' },
    { key: 'teacher', value: `${pct(n.teacherTargetShare)} %`, label: `õpetaja kõnest ${lang}`, tone: n.teacherTargetShare >= 0.7 ? 'ok' : n.teacherTargetShare < 0.5 ? 'warn' : '' },
    { key: 'turn', value: String(n.longTurns || 0), label: n.longTurns ? `pikk vastus õpilaselt (pikim ${duration(longest)})` : `pikka vastust (pikim ${longest ? duration(longest) : '—'})`, tone: n.longTurns ? 'ok' : '' },
  ];
}

/** the language bar: runs of 't' (lesson language), 'o' (other), '-' (quiet) → [{ kind, share }] in % */
export function timelineRuns(timeline = '') {
  const chars = String(timeline || '').split('').filter((c) => c === 't' || c === 'o' || c === '-');
  const runs = [];
  for (const c of chars) {
    const last = runs[runs.length - 1];
    if (last && last.kind === c) last.count += 1; else runs.push({ kind: c, count: 1 });
  }
  return runs.map((r) => ({ kind: r.kind === 't' ? 'target' : r.kind === 'o' ? 'other' : 'quiet', share: (r.count / chars.length) * 100 }));
}

/** 'new' | 'read' | 'disagree' */
export const responseStatus = (response) => (response?.status === 'disagree' ? 'disagree' : response?.status === 'read' ? 'read' : 'new');
export const STATUS_LABEL = { new: 'Lugemata', read: 'Loetud', disagree: 'Ei ole nõus' };
export const LIGHT_LABEL = { green: 'hästi', yellow: 'saab paremini', red: 'vajab tähelepanu', grey: 'hääled koos' };

/**
 * „Minu eilsed tunnid”: the reviews of the latest lesson day before today (normally yesterday), at most `days` back;
 * { day, items } or null. Items in lesson order.
 */
export function latestDay(items = [], now = new Date(), { days = 7 } = {}) {
  const today = tallinnDayOf(now.toISOString());
  const oldest = tallinnDayOf(new Date(now.getTime() - days * 24 * 60 * MINUTE).toISOString());
  const byDay = new Map();
  for (const item of Array.isArray(items) ? items : []) {
    const day = tallinnDayOf(item?.startedAt);
    if (!day || day >= today || day < oldest) continue;
    if (!byDay.has(day)) byDay.set(day, []);
    byDay.get(day).push(item);
  }
  const day = [...byDay.keys()].sort().pop();
  if (!day) return null;
  return { day, items: byDay.get(day).sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt))) };
}

/** „eile” when the day is yesterday, else „19.12” */
export function dayLabel(day, now = new Date()) {
  const yesterday = tallinnDayOf(new Date(now.getTime() - 24 * 60 * MINUTE).toISOString());
  if (day === yesterday) return 'eile';
  const [, m, d] = String(day).split('-');
  return d && m ? `${d}.${m}` : '';
}

/** the owner's list: newest first, only the last `days` */
export function recentItems(items = [], now = new Date(), { days = 30, limit = 80 } = {}) {
  const since = now.getTime() - days * 24 * 60 * MINUTE;
  return (Array.isArray(items) ? items : []).filter((x) => x?.recordingId && Date.parse(x.startedAt || '') >= since)
    .sort((a, b) => String(b.startedAt).localeCompare(String(a.startedAt))).slice(0, limit);
}

// which track to play for an item: advice about the teacher's own speech plays the teacher's microphone
const TEACHER_KEYS = new Set(['more-target', 'less-talk', 'teacher-target', 'recasts', 'feedback']);
export const trackFor = (item) => (TEACHER_KEYS.has(item?.key) ? 'teacher' : 'student');
