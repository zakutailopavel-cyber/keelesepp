// „Kõne areng” (owner OK 2026-12-09, mockup docs/review/kone-areng-2026-12/): how the learner's speech changed over ALL
// recorded lessons, from each lesson's `analysis.profile` (tools/lesson-transcriber/profile.py, Vabamorf + rules, no
// AI). Computed in the browser from the recordings „Kokkuvõte” already reads — no summary field, no new query.
// Pure functions only: no Firestore, no React.
//
// Accuracy rules (the same for the student card block and the „kogu aeg” line of „Tunni analüüs”):
// - a lesson where the learner said fewer than MIN_WORDS Estonian words counts as „vähe andmeid”: shown grey, not
//   counted (profile.py itself gives no profile below 20 words);
// - an error the teacher marked „Pole viga” (errorReview) is taken off the error counts when it matches one of the
//   profile's example sentences of that kind (profile.py keeps at most 3 examples per kind — the rest cannot be matched);
// - „algus” = the mean of the first lessons, „praegu” = the mean of the last ones (3 each, fewer when there are under
//   6 lessons so the two never overlap); a direction („kasvab” / „langeb”) only with at least MIN_LESSONS lessons and a
//   change above the noise (see `direction`), otherwise „püsib”;
// - only profiles of ONE calculation version are compared (profileVersion.js): the block takes the newest version, the
//   „kogu aeg” line the version of the lesson itself; the others are counted („N tundi vanema arvutusega, võrdlusest
//   väljas”), never drawn or averaged.

import { isActiveDismissal } from './errorReview.js';
import { newestVersion, profileVersion, versionNote } from './profileVersion.js';

export const MIN_WORDS = 40;
export const MIN_LESSONS = 3;
const WINDOW = 3;
const ALL_CASES = 14;
const ALL_TENSES = 5;

const num = (v) => (Number.isFinite(Number(v)) ? Number(v) : 0);
export const fmt = (v) => String(Math.round(num(v) * 10) / 10).replace('.', ',');
const norm = (text) => String(text || '').toLocaleLowerCase('et').replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter(Boolean).join(' ');
const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || '';
const mean = (xs) => (xs.length ? xs.reduce((s, v) => s + v, 0) / xs.length : 0);
const round1 = (v) => Math.round(v * 10) / 10;

const MONTH_IN = ['jaanuaris', 'veebruaris', 'märtsis', 'aprillis', 'mais', 'juunis', 'juulis', 'augustis', 'septembris', 'oktoobris', 'novembris', 'detsembris'];
const MONTH_SHORT = ['jaan', 'veebr', 'märts', 'apr', 'mai', 'juuni', 'juuli', 'aug', 'sept', 'okt', 'nov', 'dets'];
const dayOf = (iso) => String(iso || '').slice(0, 10);
const dateMs = (iso) => { const t = Date.parse(dayOf(iso)); return Number.isNaN(t) ? 0 : t; };
export const monthIn = (iso) => MONTH_IN[new Date(dateMs(iso)).getUTCMonth()] || '';
export const monthShort = (iso) => MONTH_SHORT[new Date(dateMs(iso)).getUTCMonth()] || '';
export const shortDay = (iso) => (dateMs(iso) ? `${new Date(dateMs(iso)).getUTCDate()}. ${monthShort(iso)}` : '');

// a profile object with words and the construction map (the same test as speechProfileView.usableProfile)
function profileOf(recording) {
  const p = recording?.analysis?.profile;
  if (!p || typeof p !== 'object' || Array.isArray(p) || recording?.analysis?.error) return null;
  if (!num(p.words) || !Array.isArray(p.map)) return null;
  return p;
}

// „Pole viga” → profile error kind: a teacher's mark is on the Mac's GEC error (kind „sõnajärg”, „vorm”, …); it takes
// a profile error off only when the profile rule is of the same family and the sentence is the same
const FORM_KINDS = new Set(['agree', 'form', 'tense', 'neg', 'inf', 'obj', 'num', 'palju', 'dir', 'meeldima']);
const compatible = (markKind, profileKind) => {
  const k = String(markKind || '');
  if (k.includes('sõnajärg')) return profileKind === 'v2';
  if (k.includes('vorm')) return FORM_KINDS.has(profileKind);
  return false;
};
const sameSentence = (a, b) => { const x = norm(a); const y = norm(b); return Boolean(x && y) && (x === y || x.includes(y) || y.includes(x)); };
const nearTime = (a, b) => !Number.isFinite(Number(a)) || !Number.isFinite(Number(b)) || Math.abs(Number(a) - Number(b)) <= 2000;

/** errors of each profile kind the teacher marked „Pole viga” (matched on the profile's example sentences) */
export function dismissedByKind(recording) {
  const p = profileOf(recording);
  const marks = Object.values(recording?.errorReview && typeof recording.errorReview === 'object' ? recording.errorReview : {}).filter(isActiveDismissal);
  const out = {};
  if (!p || !marks.length) return out;
  for (const e of Array.isArray(p.errors) ? p.errors : []) {
    if (!e?.kind) continue;
    const used = new Set();
    let n = 0;
    for (const ex of e.examples || []) {
      const i = marks.findIndex((m, idx) => !used.has(idx) && compatible(m.kind, e.kind) && sameSentence(m.said, ex.said) && nearTime(m.startMs, ex.startMs));
      if (i >= 0) { used.add(i); n += 1; }
    }
    if (n) out[e.kind] = Math.min(n, num(e.count));
  }
  return out;
}

/**
 * One lesson's numbers for the growth: the profile's values with „Pole viga” taken off the error counts.
 * → null without a profile; `thin` = fewer than MIN_WORDS words (shown, not counted).
 */
export function lessonPoint(recording) {
  const p = profileOf(recording);
  if (!p) return null;
  const words = num(p.words);
  const off = dismissedByKind(recording);
  const offTotal = Object.values(off).reduce((s, v) => s + v, 0);
  const kinds = {};
  for (const e of Array.isArray(p.errors) ? p.errors : []) {
    if (e?.kind) kinds[e.kind] = { label: e.label || e.kind, count: Math.max(0, num(e.count) - num(off[e.kind])) };
  }
  const per100 = offTotal ? round1((100 * Math.max(0, num(p.errorCount) - offTotal)) / words) : num(p.errorsPer100);
  return {
    id: recording.id, date: dayOf(recording.startedAt), title: recording.title || 'Tund', words, thin: words < MIN_WORDS, dismissed: offTotal,
    version: profileVersion(p),
    values: {
      length: num(p.sentenceLength?.avg),
      subordinate: num(p.subordinate?.share),
      cases: num(p.caseKinds),
      tenses: num(p.tenseKinds),
      // distinct words per 100 words: the raw count grows with a longer lesson by itself (mockup's note)
      vocabulary: round1((100 * num(p.vocabulary?.lemmas)) / words),
      per100,
    },
    kinds,
  };
}

// the rows of the block: label, unit, which way is better and the plain sentence per direction
export const METRICS = [
  { key: 'length', label: 'Lause pikkus', hint: 'sõna lauses', unit: 'sõna', better: 'up',
    say: { kasvab: (m) => `Räägib pikemate lausetega kui ${m}`, langeb: (m) => `Laused on lühemad kui ${m}`, püsib: () => 'Lause pikkus on umbes sama' } },
  { key: 'subordinate', label: 'Kõrvallaused', hint: '% lausetest (et, kui, sest, mis)', unit: '%', better: 'up',
    say: { kasvab: () => 'Seob mõtteid sagedamini: „et”, „sest”, „kui”', langeb: (m) => `Kõrvallauseid on vähem kui ${m}`, püsib: () => 'Kõrvallauseid umbes sama palju' } },
  { key: 'cases', label: 'Käänded', hint: `erinevaid käändeid ${ALL_CASES}-st`, unit: '', better: 'up',
    say: { kasvab: () => 'Kasutab rohkem käändeid', langeb: (m) => `Kasutab vähem käändeid kui ${m}`, püsib: () => 'Käänete hulk püsib' } },
  { key: 'tenses', label: 'Ajad', hint: `erinevaid aegu ${ALL_TENSES}-st`, unit: '', better: 'up',
    say: { kasvab: () => 'Kasutab rohkem aegu', langeb: (m) => `Kasutab vähem aegu kui ${m}`, püsib: () => 'Aegade hulk püsib' } },
  { key: 'vocabulary', label: 'Erinevad sõnad', hint: '100 sõna kohta', unit: '', better: 'up',
    say: { kasvab: () => 'Sõnavara on mitmekesisem', langeb: (m) => `Kordab samu sõnu rohkem kui ${m}`, püsib: () => 'Sõnavara mitmekesisus püsib' } },
  { key: 'per100', label: 'Vead 100 sõna kohta', hint: 'reeglitega leitud, ilma „Pole viga”', unit: '', better: 'down',
    say: { kasvab: (m) => `Vigu on rohkem kui ${m}`, langeb: (m) => `Teeb vähem vigu kui ${m}`, püsib: () => 'Vigu umbes sama palju' } },
];
// the smallest change that can count at all, per metric (below it the change is rounding, not growth)
const MIN_STEP = { length: 0.5, subordinate: 3, cases: 1, tenses: 0.5, vocabulary: 3, per100: 0.5, kind: 0.3 };

/** the windows' size: 3 lessons, fewer when there are under 6 so „algus” and „praegu” never share a lesson */
export const windowSize = (n) => (n >= WINDOW * 2 ? WINDOW : Math.max(1, Math.floor(n / 2)));

/**
 * „kasvab” / „langeb” only when the change is above the noise: at least MIN_LESSONS lessons, at least the metric's
 * smallest step, at least 10 % of „algus” and larger than the usual lesson-to-lesson swing (mean distance of a lesson
 * from the mean of its neighbours). Otherwise „püsib”.
 */
export function direction(values, { minStep = 0 } = {}) {
  const n = values.length;
  if (n < MIN_LESSONS) return { word: 'püsib', start: values[0] ?? 0, now: values[n - 1] ?? 0, enough: false };
  const k = windowSize(n);
  const start = mean(values.slice(0, k));
  const now = mean(values.slice(-k));
  const delta = now - start;
  const swings = values.map((v, i) => Math.abs(v - mean(values.slice(Math.max(0, i - 1), i + 2))));
  const noise = mean(swings);
  const clear = Math.abs(delta) >= Math.max(minStep, Math.abs(start) * 0.1) && Math.abs(delta) > noise;
  return { word: clear ? (delta > 0 ? 'kasvab' : 'langeb') : 'püsib', start, now, enough: true };
}

// the 3-lesson moving average for the light band of the chart
const smooth = (values) => values.map((_, i) => mean(values.slice(Math.max(0, i - 1), i + 2)));

// the error kind found in most lessons (ties: more errors in all) — „põhiviga”
function topKind(points) {
  const by = new Map();
  for (const pt of points) {
    for (const [kind, k] of Object.entries(pt.kinds)) {
      if (!k.count) continue;
      const cur = by.get(kind) || { kind, label: k.label, lessons: 0, total: 0 };
      cur.lessons += 1; cur.total += k.count;
      by.set(kind, cur);
    }
  }
  return [...by.values()].sort((a, b) => b.lessons - a.lessons || b.total - a.total)[0] || null;
}

function row(metric, points, firstMonth) {
  const values = points.map((pt) => (metric.value ? metric.value(pt) : pt.values[metric.key]));
  const d = direction(values, { minStep: metric.minStep ?? MIN_STEP[metric.key] ?? 0 });
  const avgs = smooth(values);
  const tone = d.word === 'püsib' ? 'flat' : (d.word === 'kasvab') === (metric.better === 'up') ? 'good' : 'bad';
  const say = d.enough ? metric.say[d.word](firstMonth) : 'Vähe tunde — suunda veel ei näe';
  return {
    key: metric.key, label: metric.label, hint: metric.hint, unit: metric.unit, better: metric.better,
    start: round1(d.start), now: round1(d.now), startLabel: fmt(d.start), nowLabel: fmt(d.now),
    word: d.word, tone, enough: d.enough, say,
    points: points.map((pt, i) => ({ id: pt.id, date: pt.date, value: values[i], avg: round1(avgs[i]) })),
  };
}

const RANGES = { all: 'Kõik tunnid', '3m': '3 kuud', last10: 'Viimased 10' };
export const RANGE_LABELS = RANGES;

/**
 * „Kõne areng” of one learner.
 * recordings: the learner's lessons (parts already joined, „Pole viga” marks on `errorReview`), any order.
 * range: 'all' | '3m' (the last 3 months before the newest lesson) | 'last10'.
 * → null when no lesson has a profile.
 */
export function speechGrowth(recordings = [], { name = '', range = 'all' } = {}) {
  const seen = new Set();
  const every = (Array.isArray(recordings) ? recordings : [])
    .filter((r) => r && r.id && r.language !== 'en' && !seen.has(r.id) && seen.add(r.id))
    .map(lessonPoint).filter(Boolean)
    .sort((a, b) => a.date.localeCompare(b.date) || String(a.id).localeCompare(String(b.id)));
  if (!every.length) return null;
  // one calculation version only: the newest; the older lessons are named, not compared
  const version = newestVersion(every);
  const all = every.filter((pt) => pt.version === version);
  const older = every.length - all.length;
  let shown = all;
  if (range === '3m') {
    const last = new Date(dateMs(all[all.length - 1].date));
    const from = Date.UTC(last.getUTCFullYear(), last.getUTCMonth() - 3, last.getUTCDate());
    shown = all.filter((pt) => dateMs(pt.date) >= from);
  } else if (range === 'last10') {
    const counted = all.filter((pt) => !pt.thin).slice(-10);
    const firstId = counted[0]?.id;
    shown = firstId ? all.slice(all.findIndex((pt) => pt.id === firstId)) : all.slice(-10);
  }
  const points = shown.filter((pt) => !pt.thin);
  const thin = shown.filter((pt) => pt.thin);
  const who = firstName(name) || 'Õpilane';
  const first = points[0]?.date || shown[0].date;
  const last = points.at(-1)?.date || shown.at(-1).date;
  const firstMonth = monthIn(first);

  const top = topKind(points);
  const metrics = [...METRICS];
  if (top) {
    metrics.push({ key: `kind:${top.kind}`, label: `Põhiviga: ${top.label}`, hint: `100 sõna kohta · ${top.lessons} tunnis ${points.length}-st`, unit: '', better: 'down', minStep: MIN_STEP.kind,
      value: (pt) => round1((100 * num(pt.kinds[top.kind]?.count)) / pt.words),
      say: { kasvab: (m) => `Kordub sagedamini kui ${m} — teema nr 1`, langeb: () => (top.lessons === points.length ? 'Kordub ikka igas tunnis, aga harvem — teema nr 1' : 'Kordub harvem'), püsib: () => 'Kordub sama sageli — teema nr 1' } });
  }
  const rows = points.length ? metrics.map((m) => row(m, points, firstMonth)) : [];

  // the conclusion: the clear good moves first, then the main error
  const byKey = Object.fromEntries(rows.map((r) => [r.key, r]));
  const GOOD = { length: 'räägib pikemate lausetega', cases: 'kasutab rohkem käändeid', subordinate: 'seob mõtteid sagedamini kõrvallausetega', tenses: 'kasutab rohkem aegu', vocabulary: 'kasutab mitmekesisemat sõnavara', per100: 'teeb vähem vigu' };
  const good = Object.keys(GOOD).filter((k) => byKey[k]?.tone === 'good').slice(0, 2).map((k) => GOOD[k]);
  const enough = points.length >= MIN_LESSONS;
  let lead;
  if (!enough) lead = `${who}: ${points.length} ${points.length === 1 ? 'tund' : 'tundi'} piisava kõnega — suunda veel ei näe.`;
  else if (good.length) lead = `${who} ${good.join(' ja ')} kui ${firstMonth}.`;
  else if (rows.some((r) => r.tone === 'bad')) lead = `${who} kõnes on ${firstMonth} võrreldes midagi langenud — vaata ridu allpool.`;
  else lead = `${who} kõne on ${firstMonth} võrreldes umbes samal tasemel.`;
  const topRow = top ? byKey[`kind:${top.kind}`] : null;
  const sub = enough && topRow
    ? `${top.label[0].toLocaleUpperCase('et')}${top.label.slice(1)} on viga nr 1${topRow.word === 'langeb' ? ', aga harvem' : topRow.word === 'kasvab' ? ' ja sagedamini' : ''}: ${firstMonth} ${topRow.startLabel} korda 100 sõna kohta, nüüd ${topRow.nowLabel}.`
    : '';

  return {
    range, rangeLabel: RANGES[range] || RANGES.all, version, older, olderNote: versionNote(older),
    lessons: shown.map((pt) => ({ id: pt.id, date: pt.date, title: pt.title, words: pt.words, thin: pt.thin, dateLabel: shortDay(pt.date) })),
    counted: points.length, thin: thin.length, dismissed: points.reduce((s, pt) => s + pt.dismissed, 0),
    from: first, to: last, fromLabel: shortDay(first), toLabel: shortDay(last),
    meta: `${points.length} ${points.length === 1 ? 'tund' : 'tundi'} profiiliga · ${shortDay(first)} → ${shortDay(last)}`,
    lead, sub, rows, enough,
    windowSize: windowSize(points.length),
    months: monthTicks(shown),
  };
}

// month labels under the charts: the first lesson of each month, at its place on the time axis (0–1)
function monthTicks(shown) {
  if (!shown.length) return [];
  const t0 = dateMs(shown[0].date);
  const t1 = dateMs(shown.at(-1).date);
  const span = Math.max(1, t1 - t0);
  const out = [];
  for (const pt of shown) {
    const label = monthShort(pt.date);
    if (out.at(-1)?.label !== label) out.push({ label, x: (dateMs(pt.date) - t0) / span });
  }
  return out;
}

/** a lesson's place on the time axis of the block (0 = first shown lesson, 1 = last) */
export function axisX(view, date) {
  const t0 = dateMs(view.lessons[0]?.date);
  const t1 = dateMs(view.lessons.at(-1)?.date);
  return t1 > t0 ? (dateMs(date) - t0) / (t1 - t0) : 0.5;
}

/**
 * „Tunni analüüs”: the „kogu aeg” line of one row — the mean of the learner's first lessons (up to 3, with enough
 * speech, before this one, same profile version) → this lesson. Same rules as the block. → { [rowKey]: { month, start, now, startLabel,
 * nowLabel } } (empty without at least one earlier lesson with enough speech).
 */
export function allTimeLines({ recording, history = [], kinds = [] } = {}) {
  const here = lessonPoint(recording);
  if (!here) return {};
  const at = dayOf(recording?.startedAt);
  const seen = new Set();
  const earlier = (Array.isArray(history) ? history : [])
    .filter((r) => r && r.id && r.id !== recording.id && r.language !== 'en' && dayOf(r.startedAt) < at && !seen.has(r.id) && seen.add(r.id))
    .map(lessonPoint).filter((pt) => pt && !pt.thin && pt.version === here.version)
    .sort((a, b) => a.date.localeCompare(b.date));
  if (!earlier.length) return {};
  const firsts = earlier.slice(0, WINDOW);
  const month = monthShort(firsts[0].date);
  const out = {};
  const put = (key, value) => {
    const start = mean(firsts.map(value));
    out[key] = { month, start: round1(start), now: round1(value(here)), startLabel: fmt(start), nowLabel: fmt(value(here)) };
  };
  for (const key of ['length', 'subordinate', 'cases', 'tenses', 'vocabulary', 'per100']) put(key, (pt) => pt.values[key]);
  for (const kind of kinds) put(`kind:${kind}`, (pt) => round1((100 * num(pt.kinds[kind]?.count)) / pt.words));
  return out;
}
