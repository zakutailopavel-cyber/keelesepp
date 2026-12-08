// „Kokkuvõte” tab (owner 2026-12-08, step 2 of 2): small pure helpers of the view. The numbers themselves come only from
// buildStudentSummary() (studentSummary.js); here they are only worded and laid out. Fields: docs/KOKKUVOTE_MODEL.md.
import { WINDOW_DAYS, harjutaOf } from './studentSummary.js';

const DAY = 24 * 60 * 60 * 1000;
const time = (value) => {
  if (!value) return 0;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  const t = Date.parse(value);
  return Number.isNaN(t) ? 0 : t;
};

// trend in percentage points: ▲ 6 / ▼ 4 / = 0; no trend → ''
export function trendOf(trend) {
  if (trend === null || trend === undefined || !Number.isFinite(trend)) return { text: '', tone: '' };
  if (trend > 0) return { text: `▲ ${trend}`, tone: 'up' };
  if (trend < 0) return { text: `▼ ${Math.abs(trend)}`, tone: 'down' };
  return { text: '= 0', tone: 'same' };
}

// '2026-12-05' → '05.12'
export const shortDate = (value) => {
  const [, m, d] = String(value || '').slice(0, 10).split('-');
  return m && d ? `${d}.${m}` : '';
};

export const TAG_LABEL = { 'hästi': 'hästi', kordame: 'kordame', puudus: 'puudus' };
export const REVIEW_KIND = { grammar: 'grammatika', sentence: 'minu vead', word: 'sõna' };

// the module segments of „Kursuse tee”: 'done' for the modules passed, 'current' for the one going on
export function courseSegments(course) {
  if (!course || course.noData || !course.modulesTotal) return [];
  const done = Math.min(course.modulesDone || 0, course.modulesTotal);
  return Array.from({ length: course.modulesTotal }, (_, index) => {
    if (index < done) return 'done';
    if (index === done && course.currentModule) return 'current';
    return '';
  });
}

// one line under the verdict: what the summary stands on (the last WINDOW_DAYS days); nothing measured → ''
export function evidenceLine({ lessons = [], assignments = [], recordings = [], harjutaDays = [], now = Date.now() } = {}) {
  const from = now - WINDOW_DAYS * DAY;
  const inWindow = (value) => { const t = time(value); return t > from && t <= now; };
  const held = lessons.filter((l) => (!l?.status || l.status === 'Toimunud') && inWindow(l?.date)).length;
  const sheets = assignments.filter((a) => a?.status === 'done' && inWindow(a.completedAt)).length;
  const recorded = new Set(recordings.filter((r) => r?.status === 'done' && inWindow(r.startedAt)).map((r) => r.invitationId || r.id)).size;
  const harjuta = harjutaOf(harjutaDays, now).days;
  const parts = [];
  if (held) parts.push(`${held} ${held === 1 ? 'tund' : 'tundi'}`);
  if (sheets) parts.push(`${sheets} ${sheets === 1 ? 'tööleht' : 'töölehte'}`);
  if (recorded) parts.push(`${recorded} salvestatud ${recorded === 1 ? 'tund' : 'tundi'}`);
  if (harjuta) parts.push(`Harjuta ${harjuta} ${harjuta === 1 ? 'päev' : 'päeva'}`);
  return parts.length ? `Viimase ${WINDOW_DAYS} päeva põhjal · ${parts.join(' · ')}` : '';
}
