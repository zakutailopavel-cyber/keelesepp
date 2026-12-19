import { describe, expect, it } from 'vitest';
import { fluencyLessons, fluencyView, fluencyWeeks, fmt, isoWeek, weightedMean } from './fluencyView.js';

// fictional recordings only
const NOW = Date.parse('2026-12-31T12:00:00Z');
const rec = (id, day, f, parts = [id]) => ({ id, startedAt: `${day}T10:00:00Z`, analysis: { parts, profile: { version: 2, fluency: { version: 1, ...f } } } });
const F = (over = {}) => ({ timedLines: 10, speechSec: 80, syllables: 300, runs: 40, judged: 40, clauses: 50, pauses: 25, lemmaTokens: 200,
  artRate: 3, mlr: 4, midPer100: 6, efc: 60, speechRate: 2.5, endPer100: 3, pauseMeanMs: 600, mattr: 0.7, subShare: 20, coverage: 80, ...over });

describe('fluencyView', () => {
  it('keeps only first parts with fluency, oldest first', () => {
    const ls = fluencyLessons([rec('b', '2026-12-20', F()), rec('a', '2026-12-10', F()), rec('c', '2026-12-21', F(), ['x', 'c']), { id: 'd', startedAt: '2026-12-22', analysis: { profile: {} } }]);
    expect(ls.map((x) => x.date)).toEqual(['2026-12-10', '2026-12-20']);
  });

  it('weights a lesson by its amount of speech and leaves null lessons out', () => {
    const ls = [{ f: F({ artRate: 2, speechSec: 100 }) }, { f: F({ artRate: 4, speechSec: 300 }) }, { f: F({ artRate: null }) }];
    expect(weightedMean(ls, 'artRate', 'speechSec')).toEqual({ value: 3.5, lessons: 2 });
    expect(weightedMean([{ f: F({ artRate: null }) }], 'artRate', 'speechSec')).toBeNull();
  });

  it('compares the last 4 weeks with the 4 before (≥ 2 lessons each); the label is a neutral „muutus”', () => {
    const view = fluencyView([
      rec('p1', '2026-11-20', F({ artRate: 2.5, midPer100: 9, efc: 50 })),
      rec('p2', '2026-11-25', F({ artRate: 2.5, midPer100: 9, efc: 50 })),
      rec('n1', '2026-12-20', F({ artRate: 3.0, midPer100: 6, efc: 51 })),
      rec('n2', '2026-12-22', F({ artRate: 3.0, midPer100: 6, efc: 51 })),
    ], { now: NOW, level: 'B1' });
    const by = Object.fromEntries(view.measures.map((m) => [m.key, m]));
    expect(by.artRate.trend).toEqual({ dir: 1, text: 'muutus: räägib kiiremini' });
    expect(by.midPer100.trend).toEqual({ dir: -1, text: 'muutus: peatub harvem' });
    expect(by.efc.trend).toMatchObject({ dir: 0, text: 'sama' });   // 50 → 51 is within 5 %
    expect(by.efc.cover).toEqual({ judged: 80, clauses: 100 });     // „Laused ilma veata” with its coverage
    expect(view.lowLevel).toBe(false);
    expect([view.recent, view.before]).toEqual([2, 2]);
  });

  it('one lesson in a window is not enough for an arrow', () => {
    const view = fluencyView([
      rec('p1', '2026-11-20', F({ artRate: 2 })),
      rec('n1', '2026-12-20', F({ artRate: 3 })), rec('n2', '2026-12-22', F({ artRate: 3 })),
    ], { now: NOW });
    expect(view.measures[0].trend).toEqual({ dir: null, text: 'vähe andmeid' });
  });

  it('says „vähe andmeid” instead of a zero', () => {
    const view = fluencyView([rec('n1', '2026-12-20', F({ mlr: null }))], { now: NOW, level: 'A2' });
    const by = Object.fromEntries(view.measures.map((m) => [m.key, m]));
    expect(by.mlr.now).toBeNull();
    expect(by.mlr.trend.text).toBe('vähe andmeid');
    expect(by.artRate.trend.text).toBe('vähe andmeid');
    expect(view.lowLevel).toBe(true);
  });

  it('aggregates by ISO week', () => {
    expect(isoWeek('2026-12-31')).toBe('2026-W53');
    expect(isoWeek('2027-01-04')).toBe('2027-W01');
    const weeks = fluencyWeeks(fluencyLessons([rec('a', '2026-12-14', F({ artRate: 2 })), rec('b', '2026-12-16', F({ artRate: 4 })), rec('c', '2026-12-21', F())]));
    expect(weeks.map((w) => [w.week, w.lessons, w.artRate])).toEqual([['2026-W51', 2, 3], ['2026-W52', 1, 3]]);
  });

  it('formats with a decimal comma', () => {
    expect(fmt(3.25, 1)).toBe('3,3');
    expect(fmt(null)).toBe('—');
  });
});
