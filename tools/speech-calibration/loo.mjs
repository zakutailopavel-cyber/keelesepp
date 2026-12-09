// Leave-one-out check of the speech level formula against the owner's own levels (docs/LESSON_RECORDING.md
// „Kalibreerimine”). Read-only, no Firestore: the anonymous fixture crm-v2/src/features/lesson-recording/
// speechCalibrationFixture.js. Run: node tools/speech-calibration/loo.mjs
// Family searched (small on purpose, 8 learners): every weight move of 0.05 / 0.1 between two measures, 4 voc anchor
// sets, 5 err anchor sets, a final stretch score' = c + k (score − c). For each learner the best set on the other 7
// (fewest > 1 step off, then most exact, then squared step error) predicts the left-out one.
import * as SL from '../../crm-v2/src/features/lesson-recording/speechLevel.js';
import { CALIBRATION_AT, CALIBRATION_LEARNERS, calibrationRecordings } from '../../crm-v2/src/features/lesson-recording/speechCalibrationFixture.js';

const { ANCHORS, WEIGHTS, STEPS, measures, subScore, usableLessons } = SL;
const at = new Date(CALIBRATION_AT);
const K = Object.keys(WEIGHTS);
const W0 = K.map((k) => WEIGHTS[k]);
const VOC = [ANCHORS.voc, [15, 25, 35], [12, 20, 28], [14, 22, 30]];
const ERR = [ANCHORS.err, [9, 6, 3.5], [8, 5, 3], [8, 5.5, 3.5], [7, 5, 3]];
const KS = [1, 1.25, 1.5, 1.75, 2];
const CS = [2.75, 3, 3.25];
const base = { voc: ANCHORS.voc, err: ANCHORS.err };
const lab = (s) => STEPS.findIndex(([top]) => s < top);
const idx = (l) => STEPS.findIndex(([, x]) => x === l);

const learners = CALIBRATION_LEARNERS.map((s) => {
  const { used } = usableLessons(calibrationRecordings(s), at);
  const sw = used.reduce((t, u) => t + u.weight, 0);
  const per = {};
  VOC.forEach((v, vi) => ERR.forEach((e, ei) => {
    ANCHORS.voc = v; ANCHORS.err = e;
    per[`${vi},${ei}`] = K.map((k) => used.reduce((t, u) => t + u.weight * subScore(k, measures(u.profile)[k]), 0) / sw);
  }));
  Object.assign(ANCHORS, base);
  return { id: s.id, owner: idx(s.owner), per };
});

const weights = [W0];
for (let a = 0; a < K.length; a += 1) for (let b = 0; b < K.length; b += 1) for (const d of [0.05, 0.1]) {
  if (a === b || W0[a] - d < 0.049) continue;
  const w = [...W0]; w[a] -= d; w[b] += d; weights.push(w);
}
const sets = [];
for (const w of weights) for (const a of Object.keys(learners[0].per)) for (const k of KS) for (const c of CS) sets.push({ w, a, k, c });
const score = (l, p) => p.c + p.k * (l.per[p.a].reduce((t, x, j) => t + x * p.w[j], 0) - p.c);
const judge = (ls, p) => ls.reduce((r, l) => { const d = lab(score(l, p)) - l.owner; return { exact: r.exact + (d === 0), far: r.far + (Math.abs(d) > 1), sq: r.sq + d * d }; }, { exact: 0, far: 0, sq: 0 });
const better = (a, b) => a.far !== b.far ? a.far < b.far : a.exact !== b.exact ? a.exact > b.exact : a.sq < b.sq;
const best = (ls) => sets.reduce((b, p) => { const r = judge(ls, p); return !b || better(r, b.r) ? { p, r } : b; }, null);

const now = { w: W0, a: '0,0', k: 1, c: 3 };
const fit = best(learners);
const loo = learners.map((l) => lab(score(l, best(learners.filter((x) => x !== l)).p)) - l.owner);
const line = (diffs) => `${diffs.filter((d) => d === 0).length}/8 exact, ${diffs.filter((d) => Math.abs(d) > 1).length} more than 1 step off (${learners.map((l, i) => `${l.id}${diffs[i] > 0 ? '+' : ''}${diffs[i]}`).join(' ')})`;
console.log(`sets searched: ${sets.length}`);
console.log(`today's formula:        ${line(learners.map((l) => lab(score(l, now)) - l.owner))}`);
console.log(`best fit on all 8:      ${line(learners.map((l) => lab(score(l, fit.p)) - l.owner))}  ${JSON.stringify(fit.p)}`);
console.log(`leave-one-out (honest): ${line(loo)}`);
