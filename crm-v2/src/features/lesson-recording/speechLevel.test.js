// Fictional profiles only (the repository is public).
import { describe, expect, it } from 'vitest';
import { enoughSpeech, lessonScore, speechLevel, stepLabel, subScore } from './speechLevel.js';

const AT = new Date('2026-12-09T12:00:00Z');
const day = (n) => new Date(AT.getTime() - n * 864e5).toISOString();
// a version-2 profile on the B1 boundary of every measure (score 3), changed by `over`
const prof = (over = {}) => ({ version: 2, words: 400, sentenceLength: { avg: 7 }, subordinate: { share: 18 }, caseKinds: 8, tenseKinds: 3,
  errorsPer100: 6, vocabulary: { aboveA1: 35 }, ...over });
const rec = (id, daysAgo, profile) => ({ id, startedAt: day(daysAgo), analysis: { profile } });

describe('speechLevel', () => {
  it('puts each measure on the scale: A2 starts = 2, B1 = 3, B2 = 4; errors the other way', () => {
    expect(subScore('len', 5)).toBe(2);
    expect(subScore('len', 7)).toBe(3);
    expect(subScore('len', 9.5)).toBe(4);
    expect(subScore('err', 10)).toBe(2);
    expect(subScore('err', 3)).toBe(4);
    expect(subScore('err', 30)).toBe(1);
    expect(lessonScore(prof())).toBeCloseTo(3);
  });

  it('vocabulary anchors fit real lessons (15–31 % above A1): A2 = 20, B1 = 35, B2 = 50, no top score', () => {
    expect(subScore('voc', 20)).toBe(2);
    expect(subScore('voc', 35)).toBe(3);
    expect(subScore('voc', 50)).toBe(4);
    expect(subScore('voc', 15)).toBeCloseTo(2 - 5 / 15);
    expect(subScore('voc', 31)).toBeLessThan(3);
  });

  it('a missing measure (no word levels) is left out, the others count fully', () => {
    expect(lessonScore(prof({ vocabulary: { aboveA1: null } }))).toBeCloseTo(3);
    expect(lessonScore(prof({ vocabulary: { levels: { '—': 90 } }, sentenceLength: { avg: 9.5 } }))).toBeCloseTo(3 + 0.2 / 0.9);
  });

  it('counts only version-2 profiles with at least 150 words in the last 120 days', () => {
    const r = speechLevel([
      rec('a', 1, prof()),
      rec('b', 2, { ...prof({ sentenceLength: { avg: 14 } }), version: 1 }), // read-aloud era: ignored
      rec('c', 3, prof({ words: 120, sentenceLength: { avg: 14 } })),         // too little speech: ignored
      rec('d', 200, prof({ sentenceLength: { avg: 14 } })),                   // outside the window
      { id: 'e', startedAt: day(1), analysis: { error: 'x' } },
    ], { at: AT });
    expect(r.lessons).toBe(1);
    expect(r.skipped).toEqual({ old: 1, short: 1, outside: 1 });
    expect(r.score).toBeCloseTo(3);
  });

  it('v3: a lesson of short exercise answers (< 60 words in own statements) is not free speech and does not count', () => {
    expect(enoughSpeech(prof({ statements: { words: 60 } }))).toBe(true);
    expect(enoughSpeech(prof({ statements: { words: 46 } }))).toBe(false);
    expect(enoughSpeech(prof())).toBe(true); // a profile without the count (older shape) is judged by words only
    expect(enoughSpeech(prof({ words: 120, statements: { words: 120 } }))).toBe(false);
    const r = speechLevel([
      rec('a', 1, prof({ statements: { words: 300 } })),
      rec('b', 2, prof({ statements: { words: 46 }, errorsPer100: 1 })), // 90 % „jah / ei / kolm” answers: ignored
    ], { at: AT });
    expect(r.lessons).toBe(1);
    expect(r.skipped.short).toBe(1);
    expect(r.score).toBeCloseTo(3);
  });

  it('fewer than 5 lessons is „esialgne”; 12 lessons and 5000 words is „kindel”', () => {
    expect(speechLevel([1, 2, 3, 4].map((d) => rec(`l${d}`, d, prof())), { at: AT })).toMatchObject({ confidence: 'esialgne', preliminary: true, lessons: 4 });
    expect(speechLevel([1, 2, 3, 4, 5].map((d) => rec(`l${d}`, d, prof())), { at: AT }).confidence).toBe('keskmine');
    expect(speechLevel(Array.from({ length: 13 }, (_, d) => rec(`l${d}`, d + 1, prof())), { at: AT }).confidence).toBe('kindel');
  });

  it('steady lessons: one label; lessons far apart: the range instead of a label', () => {
    const steady = speechLevel([1, 5, 9, 13, 17].map((d) => rec(`s${d}`, d, prof())), { at: AT });
    expect(steady.level).toBe('B1');
    expect(steady.text).toBe('B1');
    const a2 = prof({ sentenceLength: { avg: 5 }, subordinate: { share: 5 }, caseKinds: 5, tenseKinds: 1, errorsPer100: 10, vocabulary: { aboveA1: 20 } });
    const b2 = prof({ sentenceLength: { avg: 9.5 }, subordinate: { share: 30 }, caseKinds: 10, tenseKinds: 4, errorsPer100: 3, vocabulary: { aboveA1: 50 } });
    const mixed = speechLevel([rec('x1', 1, a2), rec('x2', 2, b2), rec('x3', 3, a2), rec('x4', 4, b2), rec('x5', 5, a2)], { at: AT });
    expect(mixed.level).toBeNull();
    expect(mixed.text).toBe('A2− … B2−');
    expect(mixed.sd).toBeGreaterThan(0.5);
  });

  it('newer and longer lessons weigh more', () => {
    const low = prof({ errorsPer100: 10, sentenceLength: { avg: 5 } });
    const newer = speechLevel([rec('new', 1, prof()), rec('old', 90, low)], { at: AT });
    const older = speechLevel([rec('new', 1, low), rec('old', 90, prof())], { at: AT });
    expect(newer.score).toBeGreaterThan(older.score);
    const short = speechLevel([rec('a', 1, prof()), rec('b', 1, { ...low, words: 160 })], { at: AT });
    const long = speechLevel([rec('a', 1, prof()), rec('b', 1, { ...low, words: 800 })], { at: AT });
    expect(short.score).toBeGreaterThan(long.score);
  });

  it('no usable lesson → no level', () => {
    expect(speechLevel([], { at: AT })).toMatchObject({ level: null, lessons: 0 });
    expect(stepLabel(2.1)).toBe('A2');
  });
});
