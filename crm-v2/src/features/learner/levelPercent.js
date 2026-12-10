// Keeleprofiil, step 2 (docs/KEELEPROFIIL.md): „A2 · 75 %” instead of „A2+”, and one overall level from the four
// Harno skills. Pure functions: no Firestore, no UI.
//
// The scale is continuous: A1 = 1, A2 = 2, B1 = 3, B2 = 4, C1 = 5 (the same scale as speechLevel.ANCHORS).
// A skill's „exam %” at level L = 60 + 40 × (skill − L), clipped to 0…100: at the start of the level it would just
// pass (60 %), ready for the next level = 100 %. Harno: 4 skills × 25 %, pass with ≥ 60 % in total and no skill at 0;
// our stand-in for „no 0” is „no skill more than one level below L”.
import { CONFIDENCE, confidenceOf } from '../students/confidence.js';

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
export const LEVEL_SCORE = { A1: 1, A2: 2, B1: 3, B2: 4, C1: 5 };
export const SKILLS = ['kuulamine', 'lugemine', 'kirjutamine', 'raakimine'];
export const PASS_PCT = 60;
// % inside a level moves in steps of 5 and never shows 100 (100 % is already the next level)
export const PCT_STEP = 5;
export const PCT_MAX = 95;

const MIN_SCORE = LEVEL_SCORE.A1;
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const levelIndexOf = (score) => Math.min(LEVELS.length - 1, Math.max(0, Math.floor(score + 1e-9) - 1));
const roundPct = (fraction) => Math.min(PCT_MAX, Math.max(0, Math.round((fraction * 100) / PCT_STEP) * PCT_STEP));

/** sub-step by thirds, as in speechLevelView.STEP_STARTS: A2 2,00 · A2+ 2,33 · B1− 2,67 */
function stepOf(index, fraction) {
  const level = LEVELS[index];
  if (fraction < 1 / 3 - 1e-9) return level;
  if (fraction < 2 / 3 - 1e-9 || index === LEVELS.length - 1) return `${level}+`;
  return `${LEVELS[index + 1]}−`;
}

/**
 * one score on the scale → { level, pct, step, score, confidence, provisional, text } or null.
 * `points` = data points behind the score (sheets, lessons, texts); below 3 → esialgne (students/confidence.js confidenceOf).
 * Without `points` the number counts as esialgne: a number with unknown data is never shown as sure.
 */
export function levelPercent(score, { points } = {}) {
  const s = num(score);
  if (s === null) return null;
  const clipped = Math.max(MIN_SCORE, s);
  const index = levelIndexOf(clipped);
  const fraction = clipped - (index + 1);
  const pct = roundPct(fraction);
  const confidence = confidenceOf(points);
  const level = LEVELS[index];
  return { level, pct, step: stepOf(index, Math.min(fraction, 0.999)), score: s, confidence,
    provisional: confidence === 'esialgne', text: `${level} · ${pct} %` };
}

/** a skill's exam % at a level: 60 + 40 × (skill − level), 0…100 */
export function examPct(score, level) {
  const s = num(score);
  if (s === null || !(level in LEVEL_SCORE)) return null;
  return Math.min(100, Math.max(0, PASS_PCT + 40 * (s - LEVEL_SCORE[level])));
}

/** skills given as numbers or { score, points } → [[name, score, points]] for the skills that have a number */
function skillRows(skills = {}) {
  return SKILLS.map((name) => {
    const v = skills?.[name];
    const score = num(v) ?? num(v?.score);
    return [name, score, v && typeof v === 'object' ? v.points : undefined];
  }).filter(([, score]) => score !== null);
}

/**
 * „would the learner pass the Harno exam of `level`?” → { level, avg (0…100, whole), pass, weakest, below }
 * `below` = skills more than one level under `level` (they fail the exam like a 0 at Harno).
 */
export function examAt(skills, level) {
  const rows = skillRows(skills);
  if (!rows.length || !(level in LEVEL_SCORE)) return null;
  const pcts = rows.map(([name, score]) => [name, examPct(score, level)]);
  const avg = pcts.reduce((sum, [, p]) => sum + p, 0) / pcts.length;
  const below = rows.filter(([, score]) => score < LEVEL_SCORE[level] - 1 - 1e-9).map(([name]) => name);
  const weakest = [...pcts].sort((a, b) => a[1] - b[1])[0][0];
  return { level, avg: Math.round(avg), pass: avg >= PASS_PCT - 1e-9 && !below.length, weakest, below };
}

/**
 * the overall level from kuulamine / lugemine / kirjutamine / raakimine (numbers or { score, points }):
 * the highest L whose exam average ≥ 60 and no skill below L − 1; % inside the level = mean of the skills − L.
 * A missing skill is left out of the average and makes the result esialgne (`missing` names it).
 * → { level, pct, step, text, mean, confidence, provisional, missing, exam (at the level), next (exam one level up) }
 */
export function overallLevel(skills) {
  const rows = skillRows(skills);
  if (!rows.length) return null;
  const mean = rows.reduce((sum, [, score]) => sum + score, 0) / rows.length;
  const index = [...LEVELS.keys()].reverse().find((i) => i === 0 || examAt(skills, LEVELS[i]).pass);
  const level = LEVELS[index];
  const fraction = Math.max(0, mean - LEVEL_SCORE[level]);
  const pct = roundPct(fraction);
  const missing = SKILLS.filter((name) => !rows.some(([n]) => n === name));
  const confidence = missing.length
    ? 'esialgne'
    : CONFIDENCE[Math.min(...rows.map(([, , points]) => CONFIDENCE.indexOf(confidenceOf(points))))];
  return {
    level, pct, step: stepOf(index, Math.min(fraction, 0.999)), text: `${level} · ${pct} %`,
    mean: Math.round(mean * 100) / 100, confidence, provisional: confidence === 'esialgne', missing,
    exam: examAt(skills, level), next: index < LEVELS.length - 1 ? examAt(skills, LEVELS[index + 1]) : null,
  };
}
