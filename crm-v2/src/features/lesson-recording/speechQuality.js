// „Kõne tase” quality without labels (owner 2026-12-09: „калибровка самой системы, а не ученика; для учителя минимум
// действий”). Three numbers that say how well speechLevel.js measures, from data the school already has — no tests, no
// forms, no teacher's clicks. Any change of the formula or of the profile (tools/lesson-transcriber/profile.py) must not
// make them worse; docs/LESSON_RECORDING.md „Kalibreerimine v3” has the table. Pure functions: no Firestore, no React.
// The read-only run on production: node tools/speech-calibration/quality.mjs.
//
// 1a. Test-retest: two lessons of one learner at most RETEST_DAYS apart measure (almost) the same speech. `reliability`
//     = 1 − (mean squared difference / 2) / variance of all lesson scores (1 = no noise; scale-free, so a formula that
//     only squeezes every score towards the middle does not win). `levelJump` = how far the shown level moves between
//     those two lessons.
// 1b. Growth: per learner the least-squares slope of his lesson scores (per 30 days); the school mean must not be < 0.
// 1c. Separation: learners of the A2 / B1 / B2 course (by their held lessons) must come out in that order; `concordance`
//     = share of learner pairs from two courses in the right order (0.5 = chance, 1 = no overlap). Also per lesson.
// Owner check (optional): learners with the owner's own level (`owner`: 'A2+', …) — exact steps and the sum of step
// distances. A check only, never something to fit the formula to.

import { STEPS, enoughSpeech, lessonScore, levelVersion, speechLevel } from './speechLevel.js';
import { profileVersion } from './profileVersion.js';

export const RETEST_DAYS = 14;
export const GROWTH_MIN_DAYS = 14;
const DAY = 864e5;

const profileOf = (rec) => rec?.analysis?.profile || rec?.profile || null;
const timeOf = (rec) => Date.parse(rec?.startedAt || rec?.date || '');
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : NaN);
const variance = (xs) => { const m = mean(xs); return mean(xs.map((x) => (x - m) ** 2)); };
const round = (x, d = 3) => (Number.isFinite(x) ? Math.round(x * 10 ** d) / 10 ** d : null);

/** every lesson that the level counts (same version and enoughSpeech rule as speechLevel, but without the 120-day window), oldest first */
export function scoredLessons(recordings = []) {
  const version = levelVersion(recordings);
  if (!version) return [];
  const out = [];
  for (const rec of Array.isArray(recordings) ? recordings : []) {
    const p = profileOf(rec);
    const at = timeOf(rec);
    if (!p || rec?.analysis?.error || profileVersion(p) !== version || !enoughSpeech(p) || !Number.isFinite(at)) continue;
    const score = lessonScore(p);
    if (score !== null) out.push({ at, score, course: rec.course ?? null });
  }
  return out.sort((a, b) => a.at - b.at);
}

/** share of pairs from two different groups (y) in the right order of x (ties count half); NaN without such pairs */
export function concordance(items = []) {
  let ok = 0;
  let n = 0;
  for (const a of items) for (const b of items) {
    if (!(a.y < b.y)) continue;
    n += 1;
    ok += a.x < b.x ? 1 : a.x === b.x ? 0.5 : 0;
  }
  return n ? ok / n : NaN;
}

/** least-squares slope of (days, score) per 30 days */
export function slopePer30(lessons) {
  const xs = lessons.map((l) => (l.at - lessons[0].at) / DAY);
  const ys = lessons.map((l) => l.score);
  const mx = mean(xs);
  const my = mean(ys);
  const den = xs.reduce((t, x) => t + (x - mx) ** 2, 0);
  return den ? (30 * xs.reduce((t, x, i) => t + (x - mx) * (ys[i] - my), 0)) / den : NaN;
}

const levelAt = (recordings, at) => speechLevel(recordings, { at: new Date(at) });

/**
 * learners: [{ recordings (raw, as speechLevel takes them; a recording may carry `course` = the course of that lesson),
 *              course: 1 | 2 | 3 | null (A2 / B1 / B2 course by held lessons), owner: 'A2+' | undefined }]
 * at: the moment of the owner check. → { lessons, learners, retest, growth, separation, owner }
 */
export function speechQuality(learners = [], { at = new Date(), minLessons = 3 } = {}) {
  const rows = (Array.isArray(learners) ? learners : []).map((l) => ({ ...l, lessons: scoredLessons(l.recordings) }))
    .filter((l) => l.lessons.length >= minLessons);
  const all = rows.flatMap((l) => l.lessons.map((x) => x.score));
  const diffs = [];
  const jumps = [];
  const slopes = [];
  for (const l of rows) {
    const L = l.lessons;
    for (let i = 1; i < L.length; i += 1) {
      if ((L[i].at - L[i - 1].at) / DAY > RETEST_DAYS) continue;
      diffs.push(L[i].score - L[i - 1].score);
      const a = levelAt(l.recordings, L[i - 1].at);
      const b = levelAt(l.recordings, L[i].at);
      if (a.lessons && b.lessons) jumps.push(Math.abs(b.score - a.score));
    }
    if (L.length >= 3 && (L.at(-1).at - L[0].at) / DAY >= GROWTH_MIN_DAYS) slopes.push(slopePer30(L));
  }
  const noise = mean(diffs.map((d) => d * d)) / 2;
  const between = Math.sqrt(variance(rows.map((l) => mean(l.lessons.map((x) => x.score)))));
  const byLearner = rows.filter((l) => l.course).map((l) => ({ y: l.course, x: levelAt(l.recordings, l.lessons.at(-1).at).score }));
  const byLesson = rows.flatMap((l) => l.lessons.filter((x) => x.course).map((x) => ({ y: x.course, x: x.score })));
  const groupMean = (c) => round(mean(byLearner.filter((v) => v.y === c).map((v) => v.x)), 2);
  const owned = rows.filter((l) => l.owner && STEPS.some(([, s]) => s === l.owner));
  const ownerDiffs = owned.map((l) => {
    const lv = levelAt(l.recordings, at instanceof Date ? at.getTime() : Date.parse(at));
    return lv.lessons ? lv.stepIndex - STEPS.findIndex(([, s]) => s === l.owner) : null;
  }).filter((d) => d !== null);
  return {
    lessons: all.length,
    learners: rows.length,
    retest: { pairs: diffs.length, reliability: round(1 - noise / variance(all)), meanDiff: round(mean(diffs.map(Math.abs))),
      noiseToSpread: round(Math.sqrt(noise) / between, 2), levelJump: round(mean(jumps)) },
    growth: { learners: slopes.length, meanPer30: round(mean(slopes)), falling: slopes.filter((s) => s < 0).length },
    separation: { learners: byLearner.length, concordance: round(concordance(byLearner)), lessons: byLesson.length,
      lessonConcordance: round(concordance(byLesson)), means: { A2: groupMean(1), B1: groupMean(2), B2: groupMean(3) } },
    owner: { learners: ownerDiffs.length, exact: ownerDiffs.filter((d) => d === 0).length,
      steps: ownerDiffs.reduce((t, d) => t + Math.abs(d), 0), diffs: ownerDiffs },
  };
}
