import { describe, expect, it } from 'vitest';
import { overallLevel } from './levelPercent.js';
import { receptiveLevels, receptiveSkill, sheetEstimate, stageScore, MIN_ITEMS, UP_CAP } from './receptiveLevel.js';

const obs = (skill, stage, ok, total, day = '2026-12-01', sheet) => ({ skill, stage, ok, total, day, sheet: sheet ?? `${skill}-${stage}-${ok}-${total}-${day}` });
const TODAY = '2026-12-10';

describe('stageScore', () => {
  it('reads a sheet level on the scale', () => {
    expect(stageScore('A2')).toBe(2);
    expect(stageScore('A2+')).toBeCloseTo(2.333, 3);
    expect(stageScore('B1-')).toBeCloseTo(2.667, 3);
    expect(stageScore('B1−')).toBeCloseTo(2.667, 3);
    expect(stageScore('b2')).toBe(4);
    expect(stageScore('A2–B1')).toBe(2.5);
    expect(stageScore('B1–B2')).toBe(3.5);
  });
  it('is null for anything that is no Estonian L2 level', () => {
    ['', null, 'English B1', '9. klass emakeel', 'Lai 10', '12. klass matemaatika lai', 'Käänded lauses'].forEach((level) => expect(stageScore(level)).toBeNull());
  });
});

describe('sheetEstimate', () => {
  it('75 % right on a sheet = the sheet level; 40 points of % = one level', () => {
    expect(sheetEstimate(3, 75, 100)).toBe(3);
    expect(sheetEstimate(3, 35, 100)).toBe(2);
  });
  it('one sheet proves at most half a level above it and one level below it', () => {
    expect(sheetEstimate(3, 10, 10)).toBe(3 + UP_CAP);
    expect(sheetEstimate(3, 0, 10)).toBe(2);
  });
  it('no items → null', () => expect(sheetEstimate(3, 0, 0)).toBeNull());
});

describe('receptiveSkill', () => {
  it('too little data → null with a reason, never a guess', () => {
    expect(receptiveSkill([], { skill: 'lugemine', today: TODAY })).toMatchObject({ score: null, reason: 'no-sheets', points: 0 });
    const one = receptiveSkill([obs('lugemine', 3, 9, 10)], { skill: 'lugemine', today: TODAY });
    expect(one).toMatchObject({ score: null, level: null, reason: 'few-sheets', points: 1, items: 10 });
    expect(one.reasonText).toMatch(/töölehte/);
    const tiny = receptiveSkill([obs('lugemine', 3, 2, 3), obs('lugemine', 3, 3, 3, '2026-12-02')], { skill: 'lugemine', today: TODAY });
    expect(tiny.items).toBeLessThan(MIN_ITEMS);
    expect(tiny).toMatchObject({ score: null, reason: 'few-items' });
  });

  it('an even B1 reader: two B1 sheets around 75 % → B1, esialgne with 2 sheets', () => {
    const r = receptiveSkill([obs('lugemine', 3, 8, 10), obs('lugemine', 3, 7, 10, '2026-12-05')], { skill: 'lugemine', today: TODAY });
    expect(r.score).toBe(3);
    expect(r.level).toMatchObject({ level: 'B1', pct: 0, confidence: 'esialgne' });
    expect(r.pct).toBe(75);
  });

  it('only the asked skill counts', () => {
    const list = [obs('kuulamine', 4, 10, 10), obs('kuulamine', 4, 10, 10, '2026-12-02'), obs('lugemine', 2, 5, 10)];
    expect(receptiveSkill(list, { skill: 'lugemine', today: TODAY }).reason).toBe('few-sheets');
    expect(receptiveSkill(list, { skill: 'kuulamine', today: TODAY }).score).toBe(4.5);
  });

  it('a perfect easy sheet does not pull a stronger learner down (it is a bound, not a value)', () => {
    const list = [obs('kuulamine', 3.67, 12, 15), obs('kuulamine', 2.33, 8, 8, '2026-12-02'), obs('kuulamine', 3.67, 20, 24, '2026-12-03')];
    const r = receptiveSkill(list, { skill: 'kuulamine', today: TODAY });
    expect(r).toMatchObject({ sheets: 3, points: 2 }); // the easy sheet is data, but the score rests on the other two
    expect(r.score).toBeGreaterThan(3.7);
  });

  it('a score never rests on one sheet because the second one was too easy (thresholds after the bounds)', () => {
    const list = [obs('kuulamine', 3.67, 12, 15), obs('kuulamine', 2.33, 8, 8, '2026-12-02')];
    const r = receptiveSkill(list, { skill: 'kuulamine', today: TODAY });
    expect(r).toMatchObject({ score: null, level: null, reason: 'few-valued', sheets: 2, points: 1, items: 23 });
    expect(r.reasonText).toMatch(/liiga kerged/);
  });

  it('the items threshold also counts only the sheets left', () => {
    const list = [obs('lugemine', 3, 3, 4), obs('lugemine', 3, 2, 3, '2026-12-02'), obs('lugemine', 2, 10, 10, '2026-12-03')];
    const r = receptiveSkill(list, { skill: 'lugemine', today: TODAY });
    expect(r).toMatchObject({ reason: 'few-valued', sheets: 3, points: 2, items: 17, score: null }); // 7 items left
  });

  it('a perfect sheet above the rest is a real result and lifts the mean', () => {
    const base = [obs('lugemine', 3, 15, 20), obs('lugemine', 3, 15, 20, '2026-12-02')];
    const up = receptiveSkill([...base, obs('lugemine', 3, 10, 10, '2026-12-03')], { skill: 'lugemine', today: TODAY });
    expect(up.score).toBeGreaterThan(3);
  });

  it('old sheets fade and sheets outside the window are ignored', () => {
    const old = obs('lugemine', 2, 10, 10, '2026-03-01');
    const fresh = [obs('lugemine', 3, 3, 4, '2026-12-01'), obs('lugemine', 3, 6, 8, '2026-12-05')];
    expect(receptiveSkill([old, ...fresh], { skill: 'lugemine', today: TODAY })).toMatchObject({ points: 2, score: 3 });
    const recent = receptiveSkill([obs('lugemine', 2, 6, 8, '2026-11-30'), obs('lugemine', 4, 6, 8, '2026-08-01')], { skill: 'lugemine', today: TODAY });
    expect(recent.score).toBeLessThan(3); // the newer A2 sheet weighs more than the four-month-old B2 one
  });

  it('a long task weighs more than a short one, but only up to the item cap', () => {
    const r = receptiveSkill([obs('lugemine', 3, 4, 4), obs('lugemine', 2, 9, 12, '2026-12-01', 'x')], { skill: 'lugemine', today: TODAY });
    expect(r.score).toBeLessThan(2.5);
  });
});

describe('receptiveLevels', () => {
  it('gives both skills, ready for overallLevel', () => {
    const list = [
      obs('lugemine', 2.33, 9, 10), obs('lugemine', 2.67, 8, 10, '2026-12-03'),
      obs('kuulamine', 2.33, 7, 10), obs('kuulamine', 2.33, 8, 10, '2026-12-04'),
    ];
    const r = receptiveLevels(list, { today: TODAY });
    expect(Object.keys(r)).toEqual(['lugemine', 'kuulamine']);
    expect(r.lugemine.level.level).toBe('A2');
    const overall = overallLevel({
      lugemine: { score: r.lugemine.score, points: r.lugemine.points },
      kuulamine: { score: r.kuulamine.score, points: r.kuulamine.points },
      kirjutamine: { score: 2.7, points: 6 }, raakimine: { score: 2.8, points: 6 },
    });
    expect(overall.level).toBe('A2');
    expect(overall.provisional).toBe(true); // two sheets per skill is still esialgne
  });
});
