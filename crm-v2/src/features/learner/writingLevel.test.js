import { describe, expect, it } from 'vitest';
import {
  ANCHORS, MIDS, WEIGHTS, subScore, textScore, textMeasures, writingLevel, writingTexts, usableTexts,
  PRELIMINARY_TEXTS, TIMED_WEIGHT, WRITING_PROFILE_VERSION,
} from './writingLevel.js';

const AT = '2026-12-09T12:00:00Z';
const MED = (i) => Object.fromEntries(Object.entries(ANCHORS).map(([k, v]) => [k, v[i]]));
const text = (m, extra = {}) => ({ key: 'w1:text', type: 'writing', words: 200, timed: false, m, ...extra });
const assignment = (id, completedAt, texts, over = {}) => ({ id, completedAt, writingProfile: { version: WRITING_PROFILE_VERSION, texts }, ...over });

describe('writing anchors (EVKK expert medians)', () => {
  it('weights sum to 1 and every anchor is monotone in its good direction', () => {
    expect(Object.values(WEIGHTS).reduce((a, b) => a + b, 0)).toBeCloseTo(1, 6);
    for (const [k, v] of Object.entries(ANCHORS)) {
      for (let i = 1; i < v.length; i++) (k === 'err' ? expect(v[i]).toBeLessThan(v[i - 1]) : expect(v[i]).toBeGreaterThan(v[i - 1]));
    }
  });
  it('a text at a level median is in the middle of that level', () => {
    MIDS.forEach((mid, i) => expect(textScore(text(MED(i)))).toBeCloseTo(mid, 6));
    for (const k of Object.keys(ANCHORS)) expect(subScore(k, ANCHORS[k][1])).toBeCloseTo(3.5, 6);
  });
  it('linear between medians, end segments extended, clamped 1 … 6', () => {
    expect(subScore('cas', 7)).toBeCloseTo(4, 6); // halfway B1 6 → B2 8
    expect(subScore('err', 4)).toBeCloseTo(4, 6); // fewer errors is better: halfway B1 4,7 → B2 3,3
    expect(subScore('cas', 12)).toBeCloseTo(6, 6);
    expect(subScore('cas', 40)).toBe(6);
    expect(subScore('err', 40)).toBe(1);
    expect(subScore('lexB1', 0)).toBe(1);
  });
  it('a missing measure is left out and the others are scaled up', () => {
    const m = { ...MED(2), lexB1: null };
    expect(textScore(text(m))).toBeCloseTo(4.5, 6);
    expect(textScore(text({}))).toBeNull();
  });
  it('reads a full profile.py profile too', () => {
    expect(textMeasures({ info: { lexB1Share: 20 }, caseKinds: 7, subordinate: { share: 30 }, sentenceLength: { avg: 9 }, errorsPer100: 5 }))
      .toEqual({ lexB1: 20, cas: 7, sub: 30, len: 9, err: 5 });
  });
});

describe('writingLevel', () => {
  it('nothing to read → no score', () => {
    expect(writingLevel([], { at: AT })).toMatchObject({ score: null, texts: 0 });
    expect(writingLevel([{ id: 'x' }, assignment('y', '2026-12-01', [text(MED(1), { words: 50 })])], { at: AT }).texts).toBe(0);
    // another stored version is not mixed in
    expect(writingTexts([{ id: 'z', completedAt: '2026-12-01', writingProfile: { version: 99, texts: [text(MED(1))] } }])).toEqual([]);
  });
  it('weighted mean; a timed text counts TIMED_WEIGHT times a homework text', () => {
    const r = writingLevel([
      assignment('a', '2026-12-08T10:00:00Z', [text(MED(0))]),
      assignment('b', '2026-12-08T10:00:00Z', [text(MED(2), { timed: true })]),
    ], { at: AT });
    expect(r.score).toBeCloseTo((2.5 + TIMED_WEIGHT * 4.5) / (1 + TIMED_WEIGHT), 2);
    expect(r).toMatchObject({ texts: 2, timed: 1, words: 400 });
  });
  it('older and shorter texts weigh less; texts outside the window are skipped', () => {
    const { used, skipped } = usableTexts([
      assignment('new', '2026-12-08T12:00:00Z', [text(MED(1))]),
      assignment('old', '2026-08-01T12:00:00Z', [text(MED(1))]),
      assignment('short', '2026-12-08T12:00:00Z', [text(MED(1), { words: 100 })]),
      assignment('gone', '2025-10-01T12:00:00Z', [text(MED(1))]),
      assignment('future', '2026-12-20T12:00:00Z', [text(MED(1))]),
    ], AT);
    const w = Object.fromEntries(used.map((u) => [u.assignmentId, u.weight]));
    expect(w.new).toBeGreaterThan(w.old);
    expect(w.new).toBeGreaterThan(w.short);
    expect(skipped.outside).toBe(2);
  });
  it('confidence: esialgne below PRELIMINARY_TEXTS texts, kindel with 6 texts of which 2 timed', () => {
    const few = writingLevel([assignment('a', '2026-12-01', [text(MED(1), { timed: true })])], { at: AT });
    expect(few).toMatchObject({ preliminary: true, confidence: 'esialgne' });
    const many = writingLevel(Array.from({ length: 6 }, (_, i) => assignment(`a${i}`, `2026-11-2${i}T10:00:00Z`, [text(MED(1), { timed: i < 2 })])), { at: AT });
    expect(many).toMatchObject({ preliminary: false, confidence: 'kindel', texts: 6, timed: 2 });
    expect(many.score).toBeCloseTo(3.5, 2);
    expect(many.sd).toBe(0);
    const mid = writingLevel(Array.from({ length: PRELIMINARY_TEXTS }, (_, i) => assignment(`b${i}`, '2026-12-01', [text(MED(1))])), { at: AT });
    expect(mid.confidence).toBe('keskmine');
  });
  it('shown through the shared levelPercent, with the writing confidence', () => {
    expect(writingLevel([], { at: AT }).level).toBeNull();
    const few = writingLevel([assignment('a', '2026-12-01', [text(MED(1), { timed: true })])], { at: AT });
    expect(few.level).toMatchObject({ level: 'B1', pct: 50, text: 'B1 · 50 %', confidence: 'esialgne', provisional: true });
    const many = writingLevel(Array.from({ length: 6 }, (_, i) => assignment(`a${i}`, `2026-11-2${i}T10:00:00Z`, [text(MED(1), { timed: i < 2 })])), { at: AT });
    expect(many.level).toMatchObject({ level: 'B1', confidence: 'kindel', provisional: false });
    // a C1-median text (5,5) is the middle of C1 (the last level of the scale, never „C2”)
    expect(writingLevel([assignment('c', '2026-12-01', [text(MED(3))])], { at: AT }).level).toMatchObject({ level: 'C1', pct: 50 });
  });
  it('per-measure means for the later UI', () => {
    const r = writingLevel([assignment('a', '2026-12-01', [text(MED(3))])], { at: AT });
    expect(r.per.cas).toEqual({ score: 5.5, value: 10 });
  });
  it('the stored timed flag of the profile applies when a text has none', () => {
    const t = text(MED(1));
    delete t.timed;
    const r = writingLevel([{ id: 'a', completedAt: '2026-12-01', writingProfile: { version: 1, timed: true, texts: [t] } }], { at: AT });
    expect(r.timed).toBe(1);
  });
});
