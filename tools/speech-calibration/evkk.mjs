// EVKK check of the „Kõne tase” norms — the numbers part (evkk.py makes $EVKK_DIR/measures.json from the corpus, which is
// never committed). Prints only aggregates: per subcorpus and level n, quartiles of the 6 measures, the share of texts our
// formula (speechLevel.js lessonScore) puts at each step, and where the corpus level medians fall against ANCHORS.
//   node tools/speech-calibration/evkk.mjs [--min-words 150] [--json]
import { readFileSync } from 'node:fs';
import * as SL from '../../crm-v2/src/features/lesson-recording/speechLevel.js';

const DIR = process.env.EVKK_DIR || '/tmp/evkk/data';
const arg = (name, d) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : d; };
const MIN_WORDS = Number(arg('--min-words', 150));
const KEYS = ['len', 'sub', 'cas', 'ten', 'err', 'voc'];
const LEVELS = ['A2', 'B1', 'B2', 'C1'];

export const quantile = (xs, q) => {
  const s = xs.filter(Number.isFinite).sort((a, b) => a - b);
  if (!s.length) return null;
  const p = (s.length - 1) * q;
  const lo = Math.floor(p);
  return s[lo] + (s[Math.min(lo + 1, s.length - 1)] - s[lo]) * (p - lo);
};
const r1 = (x) => (x === null ? null : Math.round(x * 10) / 10);

// a text's score with today's formula (missing measures left out, as for a lesson)
const toProfile = (t) => ({ sentenceLength: { avg: t.len }, subordinate: { share: t.sub }, caseKinds: t.cas, tenseKinds: t.ten,
  errorsPer100: t.err, vocabulary: { aboveA1: t.voc } });

// share of text pairs from two different levels that the score puts in the right order (ties half; 0.5 = chance)
export function levelOrder(rows, scoreOf) {
  const xs = rows.map((t) => ({ l: LEVELS.indexOf(t.level), s: scoreOf(t) })).filter((x) => Number.isFinite(x.s));
  let ok = 0;
  let n = 0;
  for (const a of xs) for (const b of xs) if (a.l < b.l) { n += 1; ok += a.s < b.s ? 1 : a.s === b.s ? 0.5 : 0; }
  return n ? Math.round((ok / n) * 1000) / 1000 : null;
}

export function summarise(rows) {
  const out = {};
  for (const corpus of ['exam', 'l2', 'all']) {
    out[corpus] = {};
    for (const level of LEVELS) {
      const g = rows.filter((t) => (corpus === 'all' || t.corpus === corpus) && t.level === level);
      if (!g.length) continue;
      const m = { n: g.length, words: r1(quantile(g.map((t) => t.words), 0.5)) };
      for (const k of KEYS) m[k] = [0.25, 0.5, 0.75].map((q) => r1(quantile(g.map((t) => t[k]), q)));
      const scores = g.map((t) => SL.lessonScore(toProfile(t)));
      m.score = [0.25, 0.5, 0.75].map((q) => Math.round(quantile(scores, q) * 100) / 100);
      m.step = SL.stepLabel(quantile(scores, 0.5));
      m.subScoreMedian = Object.fromEntries(KEYS.map((k) => [k, r1(SL.subScore(k, quantile(g.map((t) => t[k]), 0.5)))]));
      out[corpus][level] = m;
    }
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const all = JSON.parse(readFileSync(`${DIR}/measures.json`, 'utf8'));
  const rows = all.filter((t) => t.words >= MIN_WORDS);
  const s = summarise(rows);
  if (process.argv.includes('--json')) { console.log(JSON.stringify({ minWords: MIN_WORDS, texts: rows.length, of: all.length, s })); process.exit(0); }
  console.log(`EVKK texts with ≥ ${MIN_WORDS} words: ${rows.length} of ${all.length}`);
  console.log(`ANCHORS (A2, B1, B2 starts): ${JSON.stringify(SL.ANCHORS)}`);
  console.log(`level order (pairs of texts of two levels in the right order): formula ${levelOrder(rows, (t) => SL.lessonScore(toProfile(t)))}; `
    + KEYS.map((k) => `${k} ${levelOrder(rows, (t) => (t[k] === null ? NaN : k === 'err' ? -t[k] : t[k]))}`).join(', '));
  for (const [corpus, byLevel] of Object.entries(s)) {
    console.log(`\n${corpus}: level n words | ${KEYS.map((k) => `${k} q1/med/q3`).join(' | ')} | score q1/med/q3 → step`);
    for (const [level, m] of Object.entries(byLevel)) {
      console.log(`  ${level} ${m.n} ${m.words} | ${KEYS.map((k) => m[k].join('/')).join(' | ')} | ${m.score.join('/')} → ${m.step}`);
      console.log(`     subScore of the medians: ${KEYS.map((k) => `${k} ${m.subScoreMedian[k]}`).join(', ')}`);
    }
  }
}
