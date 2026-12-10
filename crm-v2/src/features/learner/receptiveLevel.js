// Keeleprofiil, step 3 (docs/KEELEPROFIIL.md): lugemine and kuulamine from the sheets the learner already submitted.
// Pure math: no Firestore, no sheet engine, no UI. The per-sheet results come from receptiveEvidence.js.
//
// One observation = one submitted sheet × one skill: { stage (the sheet's level on the scale), ok, total, day }.
//  • The sheet's level („A2+”, „B1−”, „B2”) on the continuous scale of levelPercent.js: A2 = 2, A2+ = 2,33, B1− = 2,67.
//  • A sheet's result → a skill estimate: stage + (right % − PIVOT) / SPAN, kept in [stage − 1, stage + UP_CAP].
//    PIVOT = 75 %: course tasks are made so that a learner at the sheet's level gets about three quarters right (the
//    sheets are easier than the Harno exam, where 60 % passes). 100 % on one sheet proves at most half a level above
//    it: a B1 sheet cannot show C1.
//  • Skill score = weighted mean of the estimates: weight = min(items, ITEM_CAP) × ½^(age / HALF_LIFE_DAYS), only the
//    last WINDOW_DAYS. A long reading task weighs more than a three-item one; an old sheet fades.
//  • A result at the cap is a bound, not a value: 100 % on an easy sheet says „at least stage + ½”. Such a bound
//    that is below the mean of all sheets (or a floor result above it) is consistent with them and does not
//    pull the mean. Without this, an easy A2 sheet done perfectly lowers a B2 learner.
//  • Too little data → score null with a reason (no guessing): fewer than MIN_SHEETS sheets or MIN_ITEMS items, counted
//    first over all sheets and then again over the sheets left after the bounds are set aside ('few-valued'): a score
//    never rests on one sheet because a second, too easy one was done perfectly. `points` = the sheets left.
import { levelPercent, LEVEL_SCORE } from './levelPercent.js';

export const RECEPTIVE_SKILLS = ['lugemine', 'kuulamine'];
export const PIVOT = 75;
export const SPAN = 40;
export const UP_CAP = 0.5;
export const DOWN_CAP = 1;
export const ITEM_CAP = 12;
export const HALF_LIFE_DAYS = 60;
export const WINDOW_DAYS = 180;
export const MIN_SHEETS = 2;
export const MIN_ITEMS = 8;

export const REASON_TEXT = {
  'no-sheets': 'Esitatud töölehtedel pole selle oskuse ülesandeid.',
  'few-sheets': `Vähem kui ${MIN_SHEETS} esitatud töölehte selle oskuse ülesannetega.`,
  'few-items': `Vähem kui ${MIN_ITEMS} hinnatud vastust.`,
  'few-valued': `Tase selgub vähem kui ${MIN_SHEETS} töölehest või ${MIN_ITEMS} vastusest: teised lehed olid liiga kerged (näitavad ainult, et tase on kõrgem).`,
};

const THIRD = 1 / 3;

/**
 * a sheet's level text → a number on the scale, or null when it is no Estonian L2 level
 * („A2” 2 · „A2+” 2,33 · „B1-” / „B1−” 2,67 · „A2–B1” 2,5 · „English B1”, „9. klass emakeel”, „Lai” → null)
 */
export function stageScore(level) {
  const text = String(level || '').trim();
  if (!text || /english|inglise|klass|matemaatika|^lai/i.test(text)) return null;
  const one = (part) => {
    const m = /^(A1|A2|B1|B2|C1)\s*([+\-−]?)$/i.exec(part.trim());
    if (!m) return null;
    const base = LEVEL_SCORE[m[1].toUpperCase()];
    return m[2] === '+' ? base + THIRD : m[2] ? base - THIRD : base;
  };
  const parts = text.split(/\s*[–—]\s*|\s+-\s+|\s*\/\s*/);
  if (parts.length === 2) {
    const [a, b] = parts.map(one);
    return a !== null && b !== null ? (a + b) / 2 : null;
  }
  return one(text);
}

/** one sheet's result at a stage → a skill estimate on the scale */
export function sheetEstimate(stage, ok, total) {
  if (!Number.isFinite(stage) || !(total > 0)) return null;
  const pct = (Math.max(0, Math.min(ok, total)) / total) * 100;
  return Math.min(stage + UP_CAP, Math.max(stage - DOWN_CAP, stage + (pct - PIVOT) / SPAN));
}

const dayNumber = (day) => {
  const t = Date.parse(`${day}T12:00:00Z`);
  return Number.isFinite(t) ? t / 86400000 : null;
};

/**
 * observations of one skill → { skill, score, points, sheets, items, pct, level, reason, reasonText }
 * `score` is null when there is too little data; `sheets` = all sheets in the window, `points` = those the score rests
 * on (without the set-aside bounds); `level` = levelPercent(score, { points }).
 */
export function receptiveSkill(observations = [], { skill = '', today } = {}) {
  const now = dayNumber(today) ?? Math.max(...observations.map((o) => dayNumber(o.day) ?? 0), 0);
  const rows = observations
    .filter((o) => (!skill || o.skill === skill) && Number.isFinite(o.stage) && o.total > 0)
    .map((o) => ({ ...o, age: Math.max(0, now - (dayNumber(o.day) ?? now)) }))
    .filter((o) => o.age <= WINDOW_DAYS);
  const sheets = new Set(rows.map((o) => o.sheet ?? `${o.day}|${o.stage}`)).size;
  const items = rows.reduce((n, o) => n + o.total, 0);
  const ok = rows.reduce((n, o) => n + Math.min(o.ok, o.total), 0);
  const base = { skill, points: sheets, sheets, items, pct: items ? Math.round((ok / items) * 100) : null };
  const reason = !rows.length ? 'no-sheets' : sheets < MIN_SHEETS ? 'few-sheets' : items < MIN_ITEMS ? 'few-items' : '';
  if (reason) return { ...base, score: null, level: null, reason, reasonText: REASON_TEXT[reason] };
  const scored = rows.map((o) => {
    const estimate = sheetEstimate(o.stage, o.ok, o.total);
    const bound = estimate >= o.stage + UP_CAP - 1e-9 ? 'floor' : estimate <= o.stage - DOWN_CAP + 1e-9 ? 'ceiling' : '';
    return { ...o, estimate, bound, w: Math.min(o.total, ITEM_CAP) * 0.5 ** (o.age / HALF_LIFE_DAYS) };
  });
  const mean = (list) => list.reduce((s, o) => s + o.w * o.estimate, 0) / list.reduce((s, o) => s + o.w, 0);
  const first = mean(scored);
  const kept = scored.filter((o) => !(o.bound === 'floor' && o.estimate < first) && !(o.bound === 'ceiling' && o.estimate > first));
  const keptSheets = new Set(kept.map((o) => o.sheet ?? `${o.day}|${o.stage}`)).size;
  const keptItems = kept.reduce((n, o) => n + o.total, 0);
  if (keptSheets < MIN_SHEETS || keptItems < MIN_ITEMS) {
    return { ...base, points: keptSheets, score: null, level: null, reason: 'few-valued', reasonText: REASON_TEXT['few-valued'] };
  }
  const score = Math.round(mean(kept) * 100) / 100;
  return { ...base, points: keptSheets, score, level: levelPercent(score, { points: keptSheets }), reason: '', reasonText: '' };
}

/** both receptive skills → { lugemine, kuulamine }, each as receptiveSkill(); ready for overallLevel({ score, points }) */
export function receptiveLevels(observations = [], options = {}) {
  return Object.fromEntries(RECEPTIVE_SKILLS.map((skill) => [skill, receptiveSkill(observations, { ...options, skill })]));
}
