// „Kõne sujuvus” (owner 2026-12-18 „Делай беглость речи”, docs/MEASURES_SPEC.md §9): the learner's fluency, complexity
// and accuracy measures of every analysed lesson (`analysis.profile.fluency`, written on the Mac by fluency.py), as
// weekly points and „viimased 4 nädalat” against „eelmised 4 nädalat”. Pure; computed on the screen from the recordings
// the tab already reads (staff only: a teacher gets only their own recordings) — no stored document, no new rules.

const DAY = 24 * 60 * 60 * 1000;
export const WINDOW_DAYS = 28;

// the four measures the teacher sees; `weight` = what a lesson's value weighs; up/down = a neutral description of the
// change (Astra 2026-12-18: slower speech on a harder task may be a success — the screen shows „muutus”, not a grade)
export const MEASURES = [
  { key: 'artRate', label: 'Kõnetempo', plain: 'kui kiiresti räägib, kui räägib', weight: 'speechSec', unit: 'silpi/s', digits: 1,
    up: 'räägib kiiremini', down: 'räägib aeglasemalt' },
  { key: 'mlr', label: 'Ilma peatumata', plain: 'kui pikalt räägib järjest, ilma pausita', weight: 'runs', unit: 'silpi lõigus', digits: 1,
    up: 'pikemad lõigud järjest', down: 'lühemad lõigud' },
  { key: 'midPer100', label: 'Peatub lause keskel', plain: 'pausid poole lause pealt (otsib sõna või vormi)', weight: 'syllables', unit: '/ 100 silpi', digits: 1,
    up: 'peatub sagedamini', down: 'peatub harvem' },
  { key: 'efc', label: 'Laused ilma veata', plain: 'osalaused, kus vigu ei leitud', weight: 'judged', unit: '%', digits: 0,
    up: 'rohkem veata lauseid', down: 'vähem veata lauseid' },
];
// admins only: the technical rest (docs/MEASURES_SPEC.md)
export const ADMIN_MEASURES = [
  { key: 'speechRate', label: 'Speech rate (silpi/s pausidega)', weight: 'speechSec', digits: 2 },
  { key: 'endPer100', label: 'Pausid osalause lõpus / 100 silpi', weight: 'syllables', digits: 1 },
  { key: 'pauseMeanMs', label: 'Pausi keskmine pikkus (ms)', weight: 'pauses', digits: 0 },
  { key: 'mattr', label: 'MATTR (lemmad, aken 50)', weight: 'lemmaTokens', digits: 3 },
  { key: 'subShare', label: 'Kõrvallaused / osalaused (%)', weight: 'clauses', digits: 1 },
  { key: 'coverage', label: 'Hinnatud osalaused (katvus %)', weight: 'clauses', digits: 0 },
];
const LOW_LEVELS = ['A1', 'A2'];
// a change smaller than this share of the earlier value is „sama”
const SAME = 0.05;
// an arrow only when each window holds at least this many lessons with the measure (Astra 2026-12-18)
export const MIN_LESSONS = 2;

const dayOf = (iso) => String(iso || '').slice(0, 10);

/** the analysed lessons with fluency: [{ date, f }], oldest first (first parts only: they carry the profile) */
export function fluencyLessons(recordings = []) {
  return (Array.isArray(recordings) ? recordings : [])
    .filter((r) => r?.analysis?.profile?.fluency && (!Array.isArray(r.analysis.parts) || r.analysis.parts[0] === r.id))
    .map((r) => ({ date: dayOf(r.startedAt), f: r.analysis.profile.fluency }))
    .filter((x) => x.date)
    .sort((a, b) => a.date.localeCompare(b.date));
}

/** weighted mean of one measure over lessons (a lesson without the value — too little speech — is left out) */
export function weightedMean(lessons, key, weightKey) {
  let sum = 0; let w = 0; let n = 0;
  for (const { f } of lessons) {
    const v = f?.[key];
    if (!Number.isFinite(v)) continue;
    const wt = Math.max(1, Number(f?.[weightKey]) || 1);
    sum += v * wt; w += wt; n += 1;
  }
  return n ? { value: sum / w, lessons: n } : null;
}

export function isoWeek(day) {
  const d = new Date(`${day}T12:00:00Z`);
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const wd = t.getUTCDay() || 7;
  t.setUTCDate(t.getUTCDate() + 4 - wd);
  const y = t.getUTCFullYear();
  const w = Math.ceil(((t - Date.UTC(y, 0, 1)) / DAY + 1) / 7);
  return `${y}-W${String(w).padStart(2, '0')}`;
}

/** weekly aggregation per learner: ISO week → each measure's weighted mean that week and the lessons */
export function fluencyWeeks(lessons) {
  const by = new Map();
  for (const x of lessons) { const k = isoWeek(x.date); if (!by.has(k)) by.set(k, []); by.get(k).push(x); }
  return [...by.keys()].sort().map((week) => {
    const ls = by.get(week);
    const out = { week, lessons: ls.length };
    for (const m of [...MEASURES, ...ADMIN_MEASURES]) { const r = weightedMean(ls, m.key, m.weight); out[m.key] = r ? r.value : null; }
    return out;
  });
}

function trend(m, now, prev) {
  if (!now || !prev || now.lessons < MIN_LESSONS || prev.lessons < MIN_LESSONS) return { dir: null, text: 'vähe andmeid' };
  const d = now.value - prev.value;
  if (Math.abs(d) <= SAME * Math.max(Math.abs(prev.value), 1e-9)) return { dir: 0, text: 'sama' };
  const dir = d > 0 ? 1 : -1;
  return { dir, text: `muutus: ${dir > 0 ? m.up : m.down}` };
}

/** the clauses judged / all clauses of a window („Laused ilma veata” is counted only over judged clauses) */
function judgedOf(lessons) {
  let judged = 0; let clauses = 0;
  for (const { f } of lessons) { judged += Number(f?.judged) || 0; clauses += Number(f?.clauses) || 0; }
  return { judged, clauses };
}

/**
 * The block's view: per measure the last 4 weeks against the 4 before (today − 27 … today, today − 55 … today − 28),
 * the weekly series, the A1/A2 warning. `level` = the card's level. Null values stay null („vähe andmeid”).
 */
export function fluencyView(recordings, { now = Date.now(), level = '' } = {}) {
  const lessons = fluencyLessons(recordings);
  const today = new Date(now).toISOString().slice(0, 10);
  const from = (days) => new Date(now - days * DAY).toISOString().slice(0, 10);
  const recent = lessons.filter((x) => x.date >= from(WINDOW_DAYS - 1) && x.date <= today);
  const before = lessons.filter((x) => x.date >= from(2 * WINDOW_DAYS - 1) && x.date < from(WINDOW_DAYS - 1));
  const row = (m) => {
    const a = weightedMean(recent, m.key, m.weight);
    const b = weightedMean(before, m.key, m.weight);
    const out = { ...m, now: a ? round(a.value, m.digits) : null, prev: b ? round(b.value, m.digits) : null, lessons: a?.lessons || 0, prevLessons: b?.lessons || 0, trend: trend(m, a, b) };
    if (m.key === 'efc') out.cover = judgedOf(recent.filter((x) => Number.isFinite(x.f?.efc)));
    return out;
  };
  const timed = lessons.filter((x) => Number(x.f.timedLines) > 0).length;
  return {
    lessons: lessons.length, recent: recent.length, before: before.length, timed,
    measures: MEASURES.map(row), admin: ADMIN_MEASURES.map(row),
    weeks: fluencyWeeks(lessons),
    lowLevel: LOW_LEVELS.includes(String(level || '').slice(0, 2).toUpperCase()),
    speechSec: Math.round(recent.reduce((s, x) => s + (Number(x.f.speechSec) || 0), 0)),
  };
}

function round(v, digits) { const k = 10 ** digits; return Math.round(v * k) / k; }

/** „3,4” — Estonian decimal comma */
export const fmt = (v, digits = 1) => (Number.isFinite(v) ? v.toFixed(digits).replace('.', ',') : '—');
