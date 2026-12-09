// „Kõne tase” (owner 2026-12-09: „если это будет точное — да”): the learner's speaking level from ALL their lessons'
// speech profiles (`analysis.profile`, version 2 of tools/lesson-transcriber/profile.py), never from one lesson.
// Pure functions: no Firestore, no React. The mockup with the full explanation: docs/review/kone-areng-2026-12/
// (PR „Kõne areng”); the contract: docs/LESSON_RECORDING.md „Kõne tase”.
//
// 1. Each lesson profile gives 6 measures; each is put on the level scale (A2 starts = 2, B1 = 3, B2 = 4, linear in
//    between, clamped 1 … 4.5) and the lesson score is their weighted sum. A missing measure (old lists: no word levels)
//    is left out and the other weights are scaled up.
// 2. Only profiles of ONE version (the newest, at least 2 — profileVersion.js) with ≥ 150 learner words (read-aloud sentences are already left out by profile.py) count,
//    and of those words ≥ 60 in own statements (sentences of ≥ 3 words; v3 2026-12-09: a lesson of short exercise
//    answers is not free speech — docs/LESSON_RECORDING.md „Kalibreerimine v3”).
//    Lessons of the last 120 days, weight = recency (half every 30 days) × amount of speech (words / 400, at most 1).
// 3. Level = weighted mean, range = ± one weighted standard deviation. The level label (A2, B1−, …) is shown only when
//    the range spans at most one step; otherwise the range itself („A2+ … B1”). Fewer than 5 lessons (or 1500 words) →
//    „esialgne”.
// The anchors are a first guess (CEFR descriptions + the lesson lab). Checked 2026-12-09 against the owner's level of 8
// pilot learners (speechCalibrationFixture.js): 4 of 8 exact, the rest ±1 (one +2); no anchor / weight / stretch set
// did better in leave-one-out, so they stay (docs/LESSON_RECORDING.md „Kalibreerimine”). Recalibrate with ≥ 20 ratings.
// v2 measures sentence length on own statements (≥ 3 words) and counts a case / tense only when it is really used
// (≥ 3 times and ≥ 0.5 per 100 words), so those two anchors are lower than in the first mockup.

import { newestVersion, profileVersion } from './profileVersion.js';

export const MIN_PROFILE_VERSION = 2;
export const MIN_WORDS = 150;
export const MIN_STATEMENT_WORDS = 60;
export const WINDOW_DAYS = 120;
export const HALF_LIFE_DAYS = 30;
export const FULL_WORDS = 400;
export const PRELIMINARY_LESSONS = 5;
export const PRELIMINARY_WORDS = 1500;
export const SOLID_LESSONS = 12;
export const SOLID_WORDS = 5000;

// [A2 starts, B1 starts, B2 starts]; for errors fewer is better
export const ANCHORS = { len: [5, 7, 9.5], sub: [5, 18, 30], cas: [5, 8, 10], ten: [1, 3, 4], err: [10, 6, 3], voc: [20, 35, 50] };
export const WEIGHTS = { len: 0.2, sub: 0.2, cas: 0.15, ten: 0.1, err: 0.25, voc: 0.1 };
export const STEPS = [[1.67, 'A1'], [2, 'A2−'], [2.33, 'A2'], [2.67, 'A2+'], [3, 'B1−'], [3.33, 'B1'], [3.67, 'B1+'], [4, 'B2−'], [Infinity, 'B2']];

const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));

// the 6 measures of one profile (null = not measured)
export function measures(profile) {
  const p = profile || {};
  return { len: num(p.sentenceLength?.avg), sub: num(p.subordinate?.share), cas: num(p.caseKinds), ten: num(p.tenseKinds),
    err: num(p.errorsPer100), voc: num(p.vocabulary?.aboveA1) };
}

// one measure on the level scale (2 = A2 starts, 3 = B1, 4 = B2), clamped 1 … 4.5
export function subScore(key, value) {
  const [a, b, c] = ANCHORS[key];
  let s;
  if (key === 'err') s = value >= a ? 2 - (value - a) / (a - b) : value >= b ? 2 + (a - value) / (a - b) : 3 + (b - value) / (b - c);
  else s = value <= a ? 2 - (a - value) / (b - a) : value <= b ? 2 + (value - a) / (b - a) : 3 + (value - b) / (c - b);
  return Math.max(1, Math.min(4.5, s));
}

// a lesson's score: the weighted sum of its measured measures (missing ones left out, weights scaled up)
export function lessonScore(profile) {
  const m = measures(profile);
  let w = 0;
  let s = 0;
  for (const k of Object.keys(WEIGHTS)) if (m[k] !== null) { w += WEIGHTS[k]; s += WEIGHTS[k] * subScore(k, m[k]); }
  return w ? s / w : null;
}

/** enough free speech in one lesson for the level: ≥ MIN_WORDS words, ≥ MIN_STATEMENT_WORDS of them in own statements */
export function enoughSpeech(profile) {
  const own = profile?.statements?.words;
  return Number(profile?.words) >= MIN_WORDS && (own === undefined || own === null || Number(own) >= MIN_STATEMENT_WORDS);
}

export const stepIndex = (score) => STEPS.findIndex(([top]) => score < top);
export const stepLabel = (score) => STEPS[stepIndex(score)][1];

const profileOf = (rec) => rec?.analysis?.profile || rec?.profile || null;
const timeOf = (rec) => Date.parse(rec?.startedAt || rec?.date || '');

/**
 * the one profile version the level is computed from: the newest one of the learner's profiles (at least
 * MIN_PROFILE_VERSION; 0 = none). Versions count differently (profileVersion.js), so they are never mixed.
 */
export function levelVersion(recordings = []) {
  const top = newestVersion((Array.isArray(recordings) ? recordings : []).filter((r) => !r?.analysis?.error).map(profileOf));
  return top >= MIN_PROFILE_VERSION ? top : 0;
}

// which lessons count, and why the others do not (`old` = another, older profile version)
export function usableLessons(recordings = [], at = new Date()) {
  const now = at instanceof Date ? at.getTime() : Date.parse(at);
  const skipped = { old: 0, short: 0, outside: 0 };
  const used = [];
  const version = levelVersion(recordings);
  for (const rec of Array.isArray(recordings) ? recordings : []) {
    const p = profileOf(rec);
    if (!p || rec?.analysis?.error) continue;
    const t = timeOf(rec);
    if (!Number.isFinite(t) || t > now || (now - t) / 864e5 > WINDOW_DAYS) { skipped.outside += 1; continue; }
    if (!version || profileVersion(p) !== version) { skipped.old += 1; continue; }
    if (!enoughSpeech(p)) { skipped.short += 1; continue; }
    const score = lessonScore(p);
    if (score === null) continue;
    const ageDays = (now - t) / 864e5;
    used.push({ id: rec.id, at: t, words: Number(p.words), score, weight: 0.5 ** (ageDays / HALF_LIFE_DAYS) * Math.min(1, Number(p.words) / FULL_WORDS), profile: p });
  }
  return { used, skipped };
}

// → the level from all lessons up to `at`, or null when no lesson counts
export function speechLevel(recordings = [], { at = new Date() } = {}) {
  const { used, skipped } = usableLessons(recordings, at);
  if (!used.length) return { level: null, lessons: 0, words: 0, skipped };
  const sw = used.reduce((t, l) => t + l.weight, 0);
  const score = used.reduce((t, l) => t + l.weight * l.score, 0) / sw;
  const sd = Math.sqrt(used.reduce((t, l) => t + l.weight * (l.score - score) ** 2, 0) / sw);
  const per = {};
  for (const k of Object.keys(WEIGHTS)) {
    const has = used.filter((l) => measures(l.profile)[k] !== null);
    const w = has.reduce((t, l) => t + l.weight, 0);
    per[k] = w ? { score: has.reduce((t, l) => t + l.weight * subScore(k, measures(l.profile)[k]), 0) / w,
      value: has.reduce((t, l) => t + l.weight * measures(l.profile)[k], 0) / w } : null;
  }
  // the shown score is cut (not rounded) to 2 decimals and every label comes from it, so `step` = stepLabel(score)
  // always: the step starts have ≤ 2 decimals, and rounding up crossed them (2,668 → 2,67 = B1− while the step was A2+)
  const shown = Math.floor(score * 100 + 1e-9) / 100;
  const shownSd = Math.round(sd * 100) / 100;
  const lo = stepLabel(shown - shownSd);
  const hi = stepLabel(shown + shownSd);
  const narrow = stepIndex(shown + shownSd) - stepIndex(shown - shownSd) <= 1;
  const lessons = used.length;
  const words = used.reduce((t, l) => t + l.words, 0);
  const confidence = lessons < PRELIMINARY_LESSONS || words < PRELIMINARY_WORDS ? 'esialgne' : lessons >= SOLID_LESSONS && words >= SOLID_WORDS ? 'kindel' : 'keskmine';
  const step = stepLabel(shown);
  return {
    level: narrow ? step : null, // the main label only when the range is at most one step
    text: narrow ? step : `${lo} … ${hi}`,
    step, stepIndex: stepIndex(shown), // the central step = stepLabel(score), also for the returned (cut) score
    score: shown, sd: shownSd, range: [lo, hi],
    confidence, preliminary: confidence === 'esialgne', lessons, words, per, skipped,
  };
}
