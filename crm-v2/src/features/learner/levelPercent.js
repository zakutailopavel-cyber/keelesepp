// „Keeleprofiil” (owner 2026-12-09): every aspect (speech, writing, …) is shown the same way — the CEFR level and how far
// the learner is inside it, „B1 · 45 %”. One shared scale for all aspects: score 1 = A1 starts, 2 = A2 starts,
// 3 = B1 starts, 4 = B2 starts, 5 = C1 starts, 6 = C2 starts (speechLevel.js and writingLevel.js both use it).
// Pure function, no Firestore, no React. Contract: docs/KEELEPROFIIL.md.

export const LEVEL_NAMES = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
export const PCT_STEP = 5;

/**
 * score (1 … 6) → { level: 'A2', pct: 75, provisional, text: 'A2 · 75 %' }, or null without a score.
 * The percent is cut down to a 5 % step (never rounded up: 2,999 is „A2 · 95 %”, not „B1 · 0 %”), so a learner is never
 * shown above what the numbers say. Below 1 → A1 · 0 %, from 6 on → C2 (6 and above is the scale's end, pct 0).
 * provisional: the caller's own „esialgne” flag (too few lessons / texts) — passed through, never computed here.
 */
export function levelPercent(score, { provisional = false } = {}) {
  if (score === null || score === undefined || score === '' || !Number.isFinite(Number(score))) return null;
  const s = Math.max(1, Math.min(6, Number(score)));
  const whole = Math.min(6, Math.floor(s + 1e-9));
  const pct = whole >= 6 ? 0 : Math.min(100 - PCT_STEP, Math.floor((s - whole) * (100 / PCT_STEP) + 1e-9) * PCT_STEP);
  const level = LEVEL_NAMES[whole - 1];
  return { level, pct, provisional: Boolean(provisional), text: `${level} · ${pct} %` };
}
