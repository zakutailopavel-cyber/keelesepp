// „Kõne tase” in „Kõne areng” (owner 2026-12-09: formula v2 OK, mockup docs/review/kone-areng-2026-12/ on PR 1636):
// what the student card shows from speechLevel.js — the level now, the course target with the 6 measures against its
// bar, the level month by month and one sentence „Taset tõstsid … ; tagasi hoiab …”. Pure functions: no Firestore, no
// React. An estimate from the lesson recordings, never an exam result (the block says so).
import { coursePath } from '../students/levelProgress.js';
import { mainSubject } from '../students/subjects.js';
import { ANCHORS, MIN_WORDS, STEPS, WEIGHTS, WINDOW_DAYS, levelVersion, speechLevel, stepIndex } from './speechLevel.js';
import { profileVersion } from './profileVersion.js';

// the score where a level starts (speechLevel.ANCHORS: A2 = 2, B1 = 3, B2 = 4); C1 is above the formula's scale
export const TARGET_SCORE = { A2: 2, B1: 3, B2: 4 };
const ANCHOR_INDEX = { A2: 0, B1: 1, B2: 2 };
// the step labels and where each starts on the scale (speechLevel.STEPS)
export const STEP_STARTS = [[1.67, 'A2−'], [2, 'A2'], [2.33, 'A2+'], [2.67, 'B1−'], [3, 'B1'], [3.33, 'B1+'], [3.67, 'B2−'], [4, 'B2']];
const MAX_MONTHS = 6;
const STEP_WORDS = ['', 'üks', 'kaks', 'kolm', 'neli', 'viis', 'kuus', 'seitse'];
const ETA_MAX_DAYS = 730;

export const MEASURES = {
  len: { label: 'lause pikkus', unit: 'sõna', up: 'pikemad laused', down: 'lause lühidus' },
  sub: { label: 'kõrvallaused', unit: '%', up: 'kõrvallaused (et, sest, kui)', down: 'vähe kõrvallauseid' },
  cas: { label: 'käänded', unit: '', up: 'rohkem käändeid', down: 'vähe käändeid' },
  ten: { label: 'ajad', unit: '', up: 'rohkem aegu', down: 'vähe aegu' },
  err: { label: 'vead', unit: '100 sõna kohta', up: 'vähem vigu', down: 'vigade hulk' },
  voc: { label: 'sõnavara', unit: '% üle A1', up: 'laiem sõnavara', down: 'lihtne sõnavara (vähe A2+ sõnu)' },
};
const KEYS = Object.keys(WEIGHTS);

const MONTH = ['jaan', 'veebr', 'märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov', 'dets'];
const MONTH_IN = ['jaanuarist', 'veebruarist', 'märtsist', 'aprillist', 'maist', 'juunist', 'juulist', 'augustist', 'septembrist', 'oktoobrist', 'novembrist', 'detsembrist'];
const fmt = (v, d = 1) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
const toMs = (at) => (at instanceof Date ? at.getTime() : Date.parse(at));
const join = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} ja ${xs.at(-1)}` : xs[0] || '');

/** the card's course target for the speech level: { from, to, title: 'A2→B1' } or null (unknown level, English, C1) */
export function courseTarget(student) {
  if (!student) return null;
  if (/inglise|english/i.test(mainSubject(student) || student.subject || '')) return null;
  const path = coursePath(student.level, student.targetLevel);
  if (!path.known) return null;
  const to = path.reached ? path.to : path.step;
  if (!(to in TARGET_SCORE)) return null;
  const from = path.reached ? path.levels[0] : path.from;
  return { from, to, title: from === to ? to : `${from}→${to}` };
}

// one month's level, at its last day (the current month: at `at`)
function monthPoints(recordings, at) {
  const now = toMs(at);
  const version = levelVersion(recordings);
  // the first lesson that counts anywhere (each month then takes its own 120 days; one profile version only)
  const times = (Array.isArray(recordings) ? recordings : []).filter((r) => {
    const p = r?.analysis?.profile || r?.profile;
    return p && !r?.analysis?.error && version && profileVersion(p) === version && Number(p.words) >= MIN_WORDS;
  }).map((r) => Date.parse(r?.startedAt || r?.date || '')).filter((t) => Number.isFinite(t) && t <= now);
  const earliest = Math.min(...times, now);
  const out = [];
  const d = new Date(earliest);
  let y = d.getUTCFullYear();
  let m = d.getUTCMonth();
  for (;;) {
    const end = Math.min(Date.UTC(y, m + 1, 1) - 1, now);
    const lv = speechLevel(recordings, { at: new Date(end) });
    if (lv.lessons) out.push({ key: `${y}-${m + 1}`, month: MONTH[m], year: y, at: end, score: lv.score, label: lv.level || lv.step, text: lv.text, lessons: lv.lessons, per: lv.per, current: end === now });
    if (end === now) break;
    m += 1;
    if (m === 12) { m = 0; y += 1; }
  }
  return out.slice(-MAX_MONTHS);
}

// the 6 measures against the target's bar (the anchor where that level starts)
function targetRows(per, to) {
  const i = ANCHOR_INDEX[to];
  return KEYS.map((key) => {
    const limit = ANCHORS[key][i];
    const value = per?.[key]?.value ?? null;
    const ok = value !== null && (key === 'err' ? value <= limit : value >= limit);
    const m = MEASURES[key];
    const unit = m.unit === '%' || m.unit === '% üle A1' ? ' %' : m.unit === 'sõna' ? ' sõna' : '';
    return { key, label: m.label, value, ok, limit,
      valueText: value === null ? '—' : `${fmt(value)}${unit}`, limitText: `${to} ${key === 'err' ? '≤' : '≥'} ${fmt(limit)}${unit}` };
  });
}

// when the target is reached at the pace of the months shown (null text when the estimate is preliminary)
function eta(points, score, targetScore, at, confidence, reached) {
  if (confidence === 'esialgne') return null;
  if (reached) return { reached: true, text: 'siht on käes' };
  const first = points[0];
  const last = points.at(-1);
  const days = last && first ? (last.at - first.at) / 864e5 : 0;
  if (points.length < 2 || days < 28) return { text: 'tempo hindamiseks on vaja vähemalt kaht kuud' };
  const slope = (last.score - first.score) / days;
  if (slope <= 0.0005) return { text: 'praeguse tempoga siht ei lähene' };
  const left = (targetScore - score) / slope;
  if (left > ETA_MAX_DAYS) return { text: 'praeguse tempoga üle kahe aasta' };
  const when = new Date(toMs(at) + left * 864e5);
  return { text: `praeguse tempoga ≈ ${MONTH[when.getUTCMonth()]} ${when.getUTCFullYear()}`, at: when.getTime() };
}

// „Taset tõstsid … ; tagasi hoiab …” from the per-measure scores (first month shown → now)
function sentence(points, now, rows) {
  const first = points[0];
  const up = points.length >= 2 && first.key !== points.at(-1).key
    ? KEYS.filter((k) => first.per?.[k] && now.per?.[k]).map((k) => ({ k, d: now.per[k].score - first.per[k].score })).filter((x) => x.d >= 0.2).sort((a, b) => b.d - a.d).slice(0, 2).map((x) => x.k)
    : [];
  const open = rows ? new Set(rows.filter((r) => !r.ok).map((r) => r.key)) : null;
  const candidates = KEYS.filter((k) => now.per?.[k] && !up.includes(k) && (!open || !open.size || open.has(k)));
  const hold = candidates.sort((a, b) => now.per[a].score - now.per[b].score)[0] || '';
  const parts = [];
  if (up.length) parts.push(`Taset tõstsid ${join(up.map((k) => MEASURES[k].up))}`);
  else if (points.length >= 2) parts.push('Tase on püsinud samal kohal');
  if (hold) parts.push(`${parts.length ? 'tagasi hoiab' : 'Tagasi hoiab'} ${MEASURES[hold].down}`);
  if (!parts.length) return null;
  const since = points.length >= 2 ? `suurim muutus ${MONTH_IN[new Date(first.at).getUTCMonth()]} praeguseni ja praegu kõige nõrgem näitaja` : 'praegu kõige nõrgem näitaja';
  return { text: `${parts.join('; ')}.`, up, hold, note: `Arvutatud näitajate skooridest: ${since}.` };
}

/**
 * The „Kõne tase” part of „Kõne areng” from the learner's raw recordings (parts as stored; speechLevel picks v2 profiles).
 * → null when no lesson counts.
 */
export function speechLevelView(recordings = [], { at = new Date(), target = null } = {}) {
  const now = speechLevel(recordings, { at });
  if (!now.lessons) return null;
  const points = monthPoints(recordings, at);
  const targetScore = target ? TARGET_SCORE[target.to] : null;
  const rows = target ? targetRows(now.per, target.to) : null;
  let goal = null;
  if (target) {
    // from the step the tile shows (speechLevel's exact score), not from the rounded score: 2,668 is A2+, not B1−
    const toIndex = stepIndex(targetScore);
    const reached = now.stepIndex >= toIndex;
    const steps = reached ? 0 : toIndex - now.stepIndex;
    const path = reached ? [] : STEPS.slice(now.stepIndex, toIndex + 1).map(([, label]) => label);
    goal = { ...target, score: targetScore, reached, steps, rows, ok: rows.filter((r) => r.ok).length,
      distance: reached ? `Siht ${target.to} on hinnangu järgi käes.` : `Sihini veel ${STEP_WORDS[steps] || steps} ${steps === 1 ? 'samm' : 'sammu'} (${path.join(' → ')})`,
      eta: eta(points, now.score, targetScore, at, now.confidence, reached) };
  }
  return {
    text: now.text, level: now.level, score: now.score, range: now.range, rangeText: now.range[0] === now.range[1] ? now.range[0] : `${now.range[0]} … ${now.range[1]}`,
    scoreText: fmt(now.score), confidence: now.confidence, lessons: now.lessons, words: now.words,
    base: `${now.lessons} ${now.lessons === 1 ? 'tund' : 'tundi'} · ${now.words} õpilase sõna · viimased ${WINDOW_DAYS} päeva, uuemad kaaluvad rohkem`,
    skipped: now.skipped, months: points, goal, sentence: sentence(points, now, rows),
  };
}

/** the chart's vertical range: the step starts from just below the lowest point to the target (or just above the top) */
export function chartScale(months, targetScore = null) {
  const scores = months.map((p) => p.score).concat(targetScore === null ? [] : [targetScore]);
  const min = Math.min(...scores);
  const max = Math.max(...scores);
  const lo = [...STEP_STARTS].reverse().find(([s]) => s <= min - 0.05)?.[0] ?? 1.5;
  const hi = STEP_STARTS.find(([s]) => s >= max + 0.05)?.[0] ?? 4.3;
  return { lo, hi, ticks: STEP_STARTS.filter(([s]) => s >= lo && s <= hi).map(([s, label]) => ({ score: s, label })) };
}
