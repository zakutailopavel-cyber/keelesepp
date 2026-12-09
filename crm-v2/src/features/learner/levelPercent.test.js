import { describe, expect, it } from 'vitest';
import { levelPercent, LEVEL_NAMES } from './levelPercent.js';
import { speechLevel } from '../lesson-recording/speechLevel.js';
import { writingLevel } from './writingLevel.js';

describe('levelPercent', () => {
  it('level = whole part of the score, percent cut down to a 5 % step', () => {
    expect(levelPercent(2.75)).toEqual({ level: 'A2', pct: 75, provisional: false, text: 'A2 · 75 %' });
    expect(levelPercent(3)).toMatchObject({ level: 'B1', pct: 0 });
    expect(levelPercent(3.449)).toMatchObject({ level: 'B1', pct: 40 });
    expect(levelPercent(3.45)).toMatchObject({ level: 'B1', pct: 45 });
    expect(levelPercent(2.999)).toMatchObject({ level: 'A2', pct: 95 }); // never rounded up into the next level
    expect(levelPercent(4.5)).toMatchObject({ level: 'B2', pct: 50 });
    expect(levelPercent(5.55)).toMatchObject({ level: 'C1', pct: 55 });
  });
  it('float noise does not drop a step (2.35 is 35 %, not 30 %)', () => {
    expect(levelPercent(2.35).pct).toBe(35);
    expect(levelPercent(4.1).pct).toBe(10);
  });
  it('clamps to the scale: below 1 → A1 · 0 %, 6 and above → C2 · 0 %', () => {
    expect(levelPercent(0.4)).toMatchObject({ level: 'A1', pct: 0 });
    expect(levelPercent(6)).toMatchObject({ level: 'C2', pct: 0 });
    expect(levelPercent(9)).toMatchObject({ level: 'C2', pct: 0 });
    expect(LEVEL_NAMES).toHaveLength(6);
  });
  it('no score → null; numeric strings are accepted', () => {
    expect(levelPercent(null)).toBeNull();
    expect(levelPercent(undefined)).toBeNull();
    expect(levelPercent('')).toBeNull();
    expect(levelPercent(NaN)).toBeNull();
    expect(levelPercent('3.5')).toMatchObject({ level: 'B1', pct: 50 });
  });
  it('provisional is passed through from the caller', () => {
    expect(levelPercent(3.2, { provisional: true })).toMatchObject({ provisional: true, text: 'B1 · 20 %' });
  });
  it('works for both aspects: speech and writing scores share the scale', () => {
    const at = '2026-12-09T12:00:00Z';
    const lesson = (d) => ({ startedAt: d, analysis: { profile: { version: 2, words: 500, statements: { words: 400 }, sentenceLength: { avg: 8 },
      subordinate: { share: 24 }, caseKinds: 9, tenseKinds: 2, errorsPer100: 4.5, vocabulary: { aboveA1: 30 } } } });
    const sp = speechLevel([lesson('2026-12-01T10:00:00Z'), lesson('2026-12-05T10:00:00Z')], { at });
    const lp = levelPercent(sp.score, { provisional: sp.preliminary });
    expect(lp.level).toBe('B1');
    expect(lp.provisional).toBe(true);
    const wl = writingLevel([{ id: 'a', completedAt: '2026-12-01T10:00:00Z', writingProfile: { version: 1, texts: [{ key: 'w:text', words: 200, timed: true,
      m: { lexB1: 18.25, cas: 6, sub: 33, len: 9.8, err: 4.9 } }] } }], { at });
    expect(levelPercent(wl.score, { provisional: wl.preliminary })).toEqual({ level: 'B1', pct: 50, provisional: true, text: 'B1 · 50 %' });
  });
});
