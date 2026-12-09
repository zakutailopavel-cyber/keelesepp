import { describe, expect, it } from 'vitest';
import { examAt, examPct, levelPercent, overallLevel } from './levelPercent.js';

// the two learners of the mockup (made-up: Mari Tamm, Jaan Kask), docs/KEELEPROFIIL.md
const EVEN_A2 = { kuulamine: 2.65, lugemine: 2.8, kirjutamine: 2.7, raakimine: 2.8 };
const SPEAKS_B2 = { kuulamine: 3.4, lugemine: 3.85, kirjutamine: 3.7, raakimine: 4.1 };
const withPoints = (skills, points) => Object.fromEntries(Object.entries(skills).map(([k, score]) => [k, { score, points }]));

describe('levelPercent', () => {
  it('shows a score as level · % in steps of 5', () => {
    expect(levelPercent(2.74)).toMatchObject({ level: 'A2', pct: 75, text: 'A2 · 75 %', step: 'B1−' });
    expect(levelPercent(4.1)).toMatchObject({ level: 'B2', pct: 10, step: 'B2' });
    expect(levelPercent(3.7)).toMatchObject({ level: 'B1', pct: 70, step: 'B2−' });
    expect(levelPercent(2.4)).toMatchObject({ level: 'A2', pct: 40, step: 'A2+' });
    expect(levelPercent(3)).toMatchObject({ level: 'B1', pct: 0, step: 'B1' });
  });

  it('never shows 100 % and stays inside A1…C1', () => {
    expect(levelPercent(2.99)).toMatchObject({ level: 'A2', pct: 95 });
    expect(levelPercent(0.4)).toMatchObject({ level: 'A1', pct: 0 });
    expect(levelPercent(6.3)).toMatchObject({ level: 'C1', pct: 95, step: 'C1+' });
  });

  it('marks a score with few or unknown data points as esialgne', () => {
    expect(levelPercent(2.74)).toMatchObject({ confidence: 'esialgne', provisional: true });
    expect(levelPercent(2.74, { points: 2 }).provisional).toBe(true);
    expect(levelPercent(2.74, { points: 4 })).toMatchObject({ confidence: 'keskmine', provisional: false });
    expect(levelPercent(2.74, { points: 6 }).confidence).toBe('kindel');
  });

  it('gives null without a number', () => {
    expect(levelPercent(null)).toBeNull();
    expect(levelPercent(NaN)).toBeNull();
    expect(levelPercent('2.7')).toBeNull();
  });
});

describe('examPct / examAt', () => {
  it('maps a skill to its exam % at a level', () => {
    expect(examPct(2, 'A2')).toBe(60);
    expect(examPct(3, 'A2')).toBe(100);
    expect(examPct(3.6, 'A2')).toBe(100);
    expect(examPct(0.5, 'A2')).toBe(0);
  });

  it('even A2: would pass A2 (~90), not yet B1 (~50, weakest kuulamine)', () => {
    expect(examAt(EVEN_A2, 'A2')).toMatchObject({ avg: 90, pass: true });
    expect(examAt(EVEN_A2, 'B1')).toMatchObject({ avg: 50, pass: false, weakest: 'kuulamine', below: [] });
  });

  it('speaks B2: B2 exam ~51, not passed', () => {
    expect(examAt(SPEAKS_B2, 'B2')).toMatchObject({ avg: 51, pass: false, weakest: 'kuulamine' });
  });

  it('a skill more than a level below fails even with a high average', () => {
    const r = examAt({ kuulamine: 1.9, lugemine: 4.5, kirjutamine: 4.5, raakimine: 4.5 }, 'B1');
    expect(r.avg).toBeGreaterThanOrEqual(60);
    expect(r).toMatchObject({ pass: false, below: ['kuulamine'] });
  });
});

describe('overallLevel', () => {
  it('even A2 → A2 · 75 %', () => {
    const r = overallLevel(withPoints(EVEN_A2, 6));
    expect(r).toMatchObject({ level: 'A2', pct: 75, text: 'A2 · 75 %', mean: 2.74, confidence: 'kindel', provisional: false, missing: [] });
    expect(r.next).toMatchObject({ level: 'B1', avg: 50, pass: false });
  });

  it('speaks B2, writes B1 → B1 · 75 %, B2 exam ~51', () => {
    const r = overallLevel(withPoints(SPEAKS_B2, 4));
    expect(r).toMatchObject({ level: 'B1', pct: 75, confidence: 'keskmine' });
    expect(r.exam).toMatchObject({ level: 'B1', pass: true });
    expect(r.next).toMatchObject({ level: 'B2', avg: 51, pass: false });
  });

  it('one weak skill keeps the level down', () => {
    const r = overallLevel({ kuulamine: 1.8, lugemine: 3.5, kirjutamine: 3.5, raakimine: 3.5 });
    expect(r.level).toBe('A2');
    expect(r.pct).toBe(95);
    expect(r.next).toMatchObject({ level: 'B1', below: ['kuulamine'], pass: false });
  });

  it('the lowest confidence wins; a missing skill makes it esialgne', () => {
    expect(overallLevel({ ...withPoints(EVEN_A2, 6), kuulamine: { score: 2.65, points: 1 } }).confidence).toBe('esialgne');
    const { kuulamine, ...three } = withPoints(EVEN_A2, 6);
    const r = overallLevel(three);
    expect(kuulamine).toBeTruthy();
    expect(r).toMatchObject({ level: 'A2', missing: ['kuulamine'], confidence: 'esialgne', provisional: true });
  });

  it('A1 when nothing passes A2, C1 at the top', () => {
    expect(overallLevel({ kuulamine: 1.5, lugemine: 1.6, kirjutamine: 1.4, raakimine: 1.5 })).toMatchObject({ level: 'A1', pct: 50 });
    expect(overallLevel({ kuulamine: 5.2, lugemine: 5.3, kirjutamine: 5.1, raakimine: 5.4 })).toMatchObject({ level: 'C1', pct: 25, next: null });
  });

  it('null without any skill', () => {
    expect(overallLevel({})).toBeNull();
    expect(overallLevel(undefined)).toBeNull();
  });
});
