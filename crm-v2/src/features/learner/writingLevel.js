// „Kirjutamise tase” (owner 2026-12-09, „Keeleprofiil”): the learner's WRITTEN level from all the free texts they handed
// in (worksheetAssignments: answers of ≥ 80 words in a `writing` / `examwriting` / `guidedletter` block), never from one
// text. Pure functions: no Firestore, no React. Contract and research: docs/KEELEPROFIIL.md.
//
// Where the numbers come from: the Mac transcriber (tools/lesson-transcriber/writing_profiles.js) runs every handed-in
// text through the SAME profile.py as the lesson recordings and stores per text only the numbers in
// `worksheetAssignments/{id}.writingProfile` (WRITING_PROFILE_VERSION). This file only reads them.
//
// 1. Each text gives 5 measures. Their anchors are the MEDIANS of the EVKK expert subcorpus („Eesti keel teise
//    keelena”, level assessed by ≥ 2 specialists, 553 texts of ≥ 80 words; tools/speech-calibration/evkk-writing.mjs):
//    a text at the A2 median is in the MIDDLE of A2 (2,5), at the B1 median 3,5, B2 4,5, C1 5,5 — linear in between,
//    the end segments extended, clamped 1 … 6 (the scale of levelPercent.js: A1 = 1 … C1 = 5; above 5 shows „C1 · 95 %”). Weights = how well each measure
//    alone separates neighbouring levels on EVKK (adjacent AUC − 0,5), normalised.
//    Leave-one-out on the expert texts: AUC A2/B1 0,79 · B1/B2 0,81 · B2/C1 0,92; on the exam subcorpus (not used for
//    the anchors) 0,76 · 0,95 · 0,91 (profile.py revision 2, 2026-12-10).
// 2. Texts of the last WINDOW_DAYS count; weight = recency (half every HALF_LIFE_DAYS) × length (words / FULL_WORDS, at
//    most 1) × TIMED_WEIGHT for work written on time (exam / proovieksam / kontrolltöö — no help, no dictionary, so it
//    shows the learner's own level best).
// 3. Level = weighted mean, ± one weighted standard deviation. Fewer than PRELIMINARY_TEXTS texts (or no timed one and
//    fewer than PRELIMINARY_WORDS words) → „esialgne”.
// 4. Shown like every Keeleprofiil skill through the shared levelPercent.js („B1 · 35 %”), with the writing's own
//    confidence (texts and timed texts, not the plain data-point count of confidenceOf).

import { levelPercent } from './levelPercent.js';

export const WRITING_PROFILE_VERSION = 1;
export const MIN_TEXT_WORDS = 80;
export const WINDOW_DAYS = 365;
export const HALF_LIFE_DAYS = 120;
export const FULL_WORDS = 250;
export const TIMED_WEIGHT = 3;
export const PRELIMINARY_TEXTS = 3;
export const PRELIMINARY_WORDS = 600;
export const SOLID_TEXTS = 6;
export const SOLID_TIMED = 2;

// the level middles the medians stand for
export const MIDS = [2.5, 3.5, 4.5, 5.5];
// EVKK expert medians A2 / B1 / B2 / C1 (2026-12-10, profile.py v2 revision 2); for errors fewer is better
export const ANCHORS = {
  lexB1: [14, 18.25, 25.6, 34.2], // % of distinct content lemmas of level B1 or higher (profile info.lexB1Share)
  cas: [5, 6, 8, 10], // cases really used (caseKinds)
  sub: [18, 33, 39, 45], // % of own statements with a subordinate clause (subordinate.share)
  len: [8.4, 9.8, 11.2, 13.1], // words per own statement (sentenceLength.avg)
  err: [6.8, 4.7, 3.3, 1.6], // errors found per 100 words (errorsPer100; profile.py revision 2)
};
export const WEIGHTS = { lexB1: 0.24, cas: 0.22, sub: 0.12, len: 0.17, err: 0.25 };
export const LOWER_BETTER = { err: true };

const num = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));

/** the 5 measures of one text: a stored text entry ({ m: {...} }) or a full profile.py profile */
export function textMeasures(t) {
  const m = t?.m;
  if (m) return { lexB1: num(m.lexB1), cas: num(m.cas), sub: num(m.sub), len: num(m.len), err: num(m.err) };
  const p = t || {};
  return { lexB1: num(p.info?.lexB1Share), cas: num(p.caseKinds), sub: num(p.subordinate?.share), len: num(p.sentenceLength?.avg),
    err: num(p.errorsPer100) };
}

/** one measure on the shared scale (2,5 = A2 median … 5,5 = C1 median), linear, end segments extended, clamped 1 … 6 */
export function subScore(key, value) {
  const sign = LOWER_BETTER[key] ? -1 : 1;
  const ys = ANCHORS[key].map((y) => sign * y);
  const y = sign * value;
  let i = 0;
  while (i < ys.length - 2 && y > ys[i + 1]) i += 1;
  const s = MIDS[i] + ((y - ys[i]) * (MIDS[i + 1] - MIDS[i])) / (ys[i + 1] - ys[i]);
  return Math.max(1, Math.min(6, s));
}

/** a text's score: the weighted mean of its measured measures (a missing one is left out, the others scaled up) */
export function textScore(t) {
  const m = textMeasures(t);
  let w = 0;
  let s = 0;
  for (const k of Object.keys(WEIGHTS)) if (m[k] !== null) { w += WEIGHTS[k]; s += WEIGHTS[k] * subScore(k, m[k]); }
  return w ? s / w : null;
}

const timeOf = (a) => Date.parse(a?.completedAt || a?.writingProfile?.completedAt || a?.updatedAt || '');

/** every stored text of the learner's assignments, with its date and the timed flag */
export function writingTexts(assignments = []) {
  const out = [];
  for (const a of Array.isArray(assignments) ? assignments : []) {
    const wp = a?.writingProfile;
    if (!wp || Number(wp.version) !== WRITING_PROFILE_VERSION || !Array.isArray(wp.texts)) continue;
    for (const t of wp.texts) {
      if (!t || Number(t.words) < MIN_TEXT_WORDS) continue;
      out.push({ assignmentId: a.id, key: t.key, type: t.type, words: Number(t.words), timed: Boolean(t.timed ?? wp.timed), at: timeOf(a), text: t });
    }
  }
  return out;
}

/** which texts count, and why the others do not */
export function usableTexts(assignments = [], at = new Date()) {
  const now = at instanceof Date ? at.getTime() : Date.parse(at);
  const skipped = { outside: 0, unscored: 0 };
  const used = [];
  for (const t of writingTexts(assignments)) {
    if (!Number.isFinite(t.at) || t.at > now || (now - t.at) / 864e5 > WINDOW_DAYS) { skipped.outside += 1; continue; }
    const score = textScore(t.text);
    if (score === null) { skipped.unscored += 1; continue; }
    const weight = 0.5 ** ((now - t.at) / 864e5 / HALF_LIFE_DAYS) * Math.min(1, t.words / FULL_WORDS) * (t.timed ? TIMED_WEIGHT : 1);
    used.push({ ...t, score, weight });
  }
  return { used, skipped };
}

/**
 * → the written level from all texts up to `at`:
 *   { score, sd, texts, timed, words, confidence, preliminary, per, skipped, level }
 * `level` = levelPercent(score) („B1 · 35 %”, step, …) with this writing confidence; null without texts.
 */
export function writingLevel(assignments = [], { at = new Date() } = {}) {
  const { used, skipped } = usableTexts(assignments, at);
  if (!used.length) return { score: null, texts: 0, timed: 0, words: 0, skipped, level: null };
  const sw = used.reduce((t, x) => t + x.weight, 0);
  const score = used.reduce((t, x) => t + x.weight * x.score, 0) / sw;
  const sd = Math.sqrt(used.reduce((t, x) => t + x.weight * (x.score - score) ** 2, 0) / sw);
  const per = {};
  for (const k of Object.keys(WEIGHTS)) {
    const has = used.filter((x) => textMeasures(x.text)[k] !== null);
    const w = has.reduce((t, x) => t + x.weight, 0);
    per[k] = w ? { score: has.reduce((t, x) => t + x.weight * subScore(k, textMeasures(x.text)[k]), 0) / w,
      value: has.reduce((t, x) => t + x.weight * textMeasures(x.text)[k], 0) / w } : null;
  }
  const texts = used.length;
  const timed = used.filter((x) => x.timed).length;
  const words = used.reduce((t, x) => t + x.words, 0);
  const preliminary = texts < PRELIMINARY_TEXTS || (!timed && words < PRELIMINARY_WORDS);
  const confidence = preliminary ? 'esialgne' : texts >= SOLID_TEXTS && timed >= SOLID_TIMED ? 'kindel' : 'keskmine';
  const rounded = Math.floor(score * 100 + 1e-9) / 100;
  const shown = levelPercent(rounded, { points: texts });
  return {
    score: rounded, sd: Math.round(sd * 100) / 100,
    texts, timed, words, confidence, preliminary, per, skipped,
    level: shown && { ...shown, confidence, provisional: preliminary },
  };
}
