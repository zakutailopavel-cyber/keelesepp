import { describe, expect, it } from 'vitest';
import { concordance, scoredLessons, slopePer30, speechQuality } from './speechQuality.js';

// fictional learners only (the repository is public): a v2 profile with the 6 measures speechLevel reads
const profile = (words, len, sub, cas, ten, err, voc, version = 2) => ({ version, words, sentenceLength: { avg: len },
  subordinate: { share: sub }, caseKinds: cas, tenseKinds: ten, errorsPer100: err, vocabulary: { aboveA1: voc } });
const lesson = (day, p, course = null) => ({ startedAt: `2026-11-${String(day).padStart(2, '0')}T10:00:00Z`, analysis: { profile: p }, course });
// a learner at a level: the six measures around the anchors of that level, a little noise per lesson
const learner = (lvl, days, { course = null, owner, drift = 0 } = {}) => ({
  course, owner,
  recordings: days.map((d, i) => {
    const t = lvl + drift * i + (i % 2 ? 0.05 : -0.05);
    return lesson(d, profile(400, 5 + 2 * (t - 2), 5 + 13 * (t - 2), 5 + 3 * (t - 2), 1 + 2 * (t - 2), 10 - 4 * (t - 2), 20 + 15 * (t - 2)), course);
  }),
});

describe('speechQuality', () => {
  it('counts only the lessons the level counts: one version, ≥ 150 words', () => {
    const recs = [lesson(1, profile(400, 6, 10, 6, 2, 8, 25)), lesson(2, profile(100, 6, 10, 6, 2, 8, 25)),
      lesson(3, profile(400, 6, 10, 6, 2, 8, 25, 1))];
    expect(scoredLessons(recs)).toHaveLength(1);
  });

  it('concordance: 1 when the groups are in order, 0.5 for ties, 0 reversed', () => {
    expect(concordance([{ y: 1, x: 2 }, { y: 2, x: 3 }, { y: 3, x: 4 }])).toBe(1);
    expect(concordance([{ y: 1, x: 3 }, { y: 2, x: 3 }])).toBe(0.5);
    expect(concordance([{ y: 1, x: 4 }, { y: 2, x: 3 }])).toBe(0);
    expect(Number.isNaN(concordance([{ y: 1, x: 4 }]))).toBe(true);
  });

  it('slope per 30 days', () => {
    const at = (d) => Date.UTC(2026, 10, d);
    expect(slopePer30([{ at: at(1), score: 2 }, { at: at(16), score: 2.5 }, { at: at(31), score: 3 }])).toBeCloseTo(1, 5);
  });

  it('separates three courses, keeps the retest noise small and sees growth', () => {
    const days = [2, 6, 9, 13, 16, 20];
    const q = speechQuality([
      learner(2.2, days, { course: 1, owner: 'A2' }), learner(2.4, days, { course: 1 }),
      learner(3.1, days, { course: 2, owner: 'B1' }), learner(2.9, days, { course: 2 }),
      learner(3.8, days, { course: 3 }), learner(3.9, days, { course: 3, drift: 0.02 }),
    ], { at: new Date('2026-11-21T00:00:00Z') });
    expect(q.learners).toBe(6);
    expect(q.separation.concordance).toBe(1);
    expect(q.separation.lessonConcordance).toBeGreaterThan(0.9);
    expect(q.separation.means.A2).toBeLessThan(q.separation.means.B1);
    expect(q.separation.means.B1).toBeLessThan(q.separation.means.B2);
    expect(q.retest.reliability).toBeGreaterThan(0.9);
    expect(q.retest.pairs).toBe(30);
    expect(q.growth.learners).toBe(6);
    expect(q.growth.meanPer30).toBeGreaterThanOrEqual(0);
    expect(q.owner).toMatchObject({ learners: 2, exact: 2, steps: 0 });
  });

  it('a noisy formula shows as low reliability, a learner below 3 lessons is left out', () => {
    const noisy = (lvl, course) => ({ course, recordings: [2, 4, 6, 8].map((d, i) => {
      const t = lvl + (i % 2 ? 0.8 : -0.8);
      return lesson(d, profile(400, 5 + 2 * (t - 2), 5 + 13 * (t - 2), 5 + 3 * (t - 2), 1 + 2 * (t - 2), 10 - 4 * (t - 2), 20 + 15 * (t - 2)));
    }) });
    const q = speechQuality([noisy(2.5, 1), noisy(3, 2), { course: 3, recordings: [lesson(3, profile(400, 9, 30, 10, 4, 3, 50))] }]);
    expect(q.learners).toBe(2);
    expect(q.retest.reliability).toBeLessThan(0.5);
  });
});
