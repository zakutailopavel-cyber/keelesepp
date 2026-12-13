// „Kirjutamise tase” research (docs/KEELEPROFIIL.md): norms for the written level from the EVKK expert subcorpus
// („Eesti keel teise keelena”, cFOoRQekA: level assessed by ≥ 2 specialists) and a check of how well they order texts.
// Input: $EVKK_DIR/measures.json from `evkk.py profile` (per text numbers only, never committed). Output: the anchors
// (medians per level), single-measure AUC of adjacent levels, the leave-one-out AUC / accuracy of the combined score on
// the expert texts and the external check on the exam subcorpus (level = the exam taken).
//   node tools/speech-calibration/evkk-writing.mjs [--min 80] [--measures lexB1,cas,sub,len,err]
import fs from 'node:fs';
import path from 'node:path';

const DIR = process.env.EVKK_DIR || '/tmp/evkk/data';
const arg = (n, d) => { const i = process.argv.indexOf(n); return i >= 0 ? process.argv[i + 1] : d; };
const MIN = Number(arg('--min', 80));
const ALL = ['lexB1', 'cas', 'sub', 'len', 'err', 'voc', 'conn', 'ten'];
const USE = arg('--measures', 'lexB1,cas,sub,len,err').split(',');
const LEVELS = ['A2', 'B1', 'B2', 'C1'];
const MID = { A2: 2.5, B1: 3.5, B2: 4.5, C1: 5.5 };
const LOWER_BETTER = new Set(['err']);

const rows = JSON.parse(fs.readFileSync(path.join(DIR, 'measures.json'), 'utf8')).filter((r) => r.words >= MIN);
const expert = rows.filter((r) => r.corpus === 'l2');
const exam = rows.filter((r) => r.corpus === 'exam');

const median = (a) => { const s = a.filter((x) => x !== null && x !== undefined && Number.isFinite(x)).sort((x, y) => x - y); if (!s.length) return null; const m = s.length / 2; return s.length % 2 ? s[Math.floor(m)] : (s[m - 1] + s[m]) / 2; };
const q = (a, p) => { const s = a.filter(Number.isFinite).sort((x, y) => x - y); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : null; };

// AUC: share of (lower, higher) pairs that the value puts in the right order (ties = ½)
function auc(lo, hi) {
  let good = 0; let n = 0;
  for (const a of lo) for (const b of hi) { if (a === null || b === null) continue; n += 1; good += b > a ? 1 : b === a ? 0.5 : 0; }
  return n ? good / n : null;
}
const adjAuc = (data, val) => LEVELS.slice(0, -1).map((lv, i) => auc(data.filter((r) => r.level === lv).map(val), data.filter((r) => r.level === LEVELS[i + 1]).map(val)));

// anchors: the median of each level, made monotone (pool adjacent violators) in the measure's good direction
function anchors(data, k) {
  const sign = LOWER_BETTER.has(k) ? -1 : 1;
  let pts = LEVELS.map((lv) => ({ x: [MID[lv]], y: sign * median(data.filter((r) => r.level === lv).map((r) => r[k])) }));
  for (let changed = true; changed;) {
    changed = false;
    for (let i = 0; i + 1 < pts.length; i++) if (pts[i].y >= pts[i + 1].y) {
      pts.splice(i, 2, { x: [...pts[i].x, ...pts[i + 1].x], y: (pts[i].y * pts[i].x.length + pts[i + 1].y * pts[i + 1].x.length) / (pts[i].x.length + pts[i + 1].x.length) });
      changed = true; break;
    }
  }
  return pts.map((p) => [p.x.reduce((a, b) => a + b) / p.x.length, sign * p.y]);
}
function sub(anch, k, v) {
  const sign = LOWER_BETTER.has(k) ? -1 : 1;
  const pts = anch.map(([x, y]) => [x, sign * y]);
  const y = sign * v;
  if (pts.length === 1) return pts[0][0];
  let i = 0;
  while (i < pts.length - 2 && y > pts[i + 1][1]) i += 1;
  const [x0, y0] = pts[i]; const [x1, y1] = pts[i + 1];
  return Math.max(1, Math.min(6, x0 + (y - y0) * (x1 - x0) / (y1 - y0)));
}
function model(data, keys) {
  const a = {}; const w = {};
  for (const k of keys) {
    a[k] = anchors(data, k);
    const aucs = adjAuc(data, (r) => r[k] ?? null).map((x) => (LOWER_BETTER.has(k) ? 1 - x : x));
    w[k] = Math.max(0.01, aucs.reduce((s, x) => s + x, 0) / aucs.length - 0.5);
  }
  const sw = Object.values(w).reduce((s, x) => s + x, 0);
  for (const k of keys) w[k] = w[k] / sw;
  return { a, w };
}
function score(m, r) {
  let s = 0; let w = 0;
  for (const k of Object.keys(m.w)) if (r[k] !== null && r[k] !== undefined && Number.isFinite(r[k])) { s += m.w[k] * sub(m.a[k], k, r[k]); w += m.w[k]; }
  return w ? s / w : null;
}
const levelOf = (s) => (s < 3 ? 'A2' : s < 4 ? 'B1' : s < 5 ? 'B2' : 'C1');
function report(name, data, scores) {
  const withS = data.map((r, i) => ({ ...r, s: scores[i] })).filter((r) => r.s !== null);
  const ad = adjAuc(withS, (r) => r.s);
  const exact = withS.filter((r) => levelOf(r.s) === r.level).length / withS.length;
  const near = withS.filter((r) => Math.abs(LEVELS.indexOf(levelOf(r.s)) - LEVELS.indexOf(r.level)) <= 1).length / withS.length;
  const med = LEVELS.map((lv) => median(withS.filter((r) => r.level === lv).map((r) => r.s))?.toFixed(2));
  console.log(`${name}: n ${withS.length} · AUC A2/B1 ${ad[0].toFixed(3)} B1/B2 ${ad[1].toFixed(3)} B2/C1 ${ad[2].toFixed(3)} · exact ${(100 * exact).toFixed(0)} % · ±1 ${(100 * near).toFixed(0)} % · median score ${med.join(' / ')}`);
  return ad;
}

console.log(`texts ≥ ${MIN} words: expert ${expert.length} (${LEVELS.map((l) => `${l} ${expert.filter((r) => r.level === l).length}`).join(', ')}), exam ${exam.length}`);
console.log('\nmedians (expert) and single-measure adjacent AUC (expert | exam):');
for (const k of ALL) {
  const meds = LEVELS.map((lv) => median(expert.filter((r) => r.level === lv).map((r) => r[k])));
  const qs = LEVELS.map((lv) => { const v = expert.filter((r) => r.level === lv).map((r) => r[k]); return `${q(v, 0.25)}–${q(v, 0.75)}`; });
  const flip = (x) => (LOWER_BETTER.has(k) ? 1 - x : x);
  console.log(`  ${k.padEnd(6)} ${meds.map((m) => (m === null ? '—' : +m.toFixed(2))).join(' / ').padEnd(28)} IQR ${qs.join(' / ').padEnd(40)} AUC ${adjAuc(expert, (r) => r[k] ?? null).map((x) => flip(x).toFixed(2)).join(' ')} | ${adjAuc(exam, (r) => r[k] ?? null).map((x) => flip(x).toFixed(2)).join(' ')}`);
}
const full = model(expert, USE);
console.log('\nmodel', USE.join(','), '\n anchors', JSON.stringify(Object.fromEntries(Object.entries(full.a).map(([k, v]) => [k, v.map(([x, y]) => [+x.toFixed(2), +y.toFixed(2)])]))), '\n weights', JSON.stringify(Object.fromEntries(Object.entries(full.w).map(([k, v]) => [k, +v.toFixed(3)]))));
report('in-sample expert', expert, expert.map((r) => score(full, r)));
report('leave-one-out expert', expert, expert.map((r, i) => score(model(expert.filter((_, j) => j !== i), USE), r)));
report('external exam (expert model)', exam, exam.map((r) => score(full, r)));

// the frozen anchors / weights of crm-v2 writingLevel.js (rounded from the model above) on the same texts
const W = await import(new URL('../../crm-v2/src/features/learner/writingLevel.js', import.meta.url));
const frozen = (r) => W.textScore({ m: { lexB1: r.lexB1, cas: r.cas, sub: r.sub, len: r.len, err: r.err } });
report('writingLevel.js frozen, expert', expert, expert.map(frozen));
report('writingLevel.js frozen, exam', exam, exam.map(frozen));
