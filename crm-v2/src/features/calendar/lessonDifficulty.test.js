import { describe, expect, it } from 'vitest';
import { GRAMMAR_BY_ID } from '../practice/engine/grammar.js';
import { TOPIC_LABEL } from '../lesson-recording/errorReview.js';
import { DIFFICULTIES, cleanDifficulties, difficultiesFromAnalysis, difficultyOfMacKey, difficultyTrend, practiceDifficulties, toggleDifficulty } from './lessonDifficulty.js';

const held = (date, difficulties, extra = {}) => ({ studentId: 's1', date, status: 'Toimunud', ...(difficulties ? { difficulties } : {}), ...extra });

describe('lessonDifficulty: one list of keys', () => {
  it('has the seven chips of the mockup, in its order', () => {
    expect(DIFFICULTIES.map((d) => d.label)).toEqual(['Käänded', 'Sõnajärg', 'Verbivormid', 'Hääldus', 'Sõnavara', 'Kuulamine', 'Julgus rääkida']);
  });
  it('uses the school Mac topic keys and real practice grammar points', () => {
    DIFFICULTIES.flatMap((d) => d.mac).forEach((key) => expect(TOPIC_LABEL[key], key).toBeTruthy());
    DIFFICULTIES.flatMap((d) => d.grammar).forEach((id) => expect(GRAMMAR_BY_ID[id], id).toBeTruthy());
    expect(difficultyOfMacKey('form')).toBe('cases');
    expect(difficultyOfMacKey('missing')).toBe('');
  });
  it('cleans a stored list: known keys, once, in the chips order', () => {
    expect(cleanDifficulties(['verb', 'x', 'cases', 'verb', null])).toEqual(['cases', 'verb']);
    expect(cleanDifficulties('cases')).toEqual([]);
    expect(toggleDifficulty(['cases'], 'order')).toEqual(['cases', 'order']);
    expect(toggleDifficulty(['cases', 'order'], 'cases')).toEqual(['order']);
  });
});

describe('difficultiesFromAnalysis', () => {
  it('pre-selects the topics counted at least twice', () => {
    const analysis = { focus: [{ key: 'cases', topic: 'x', count: 4 }, { key: 'order', topic: 'y', count: 1 }, { key: 'verb', topic: 'z', count: 2 }, { key: 'missing', topic: 'm', count: 5 }] };
    expect(difficultiesFromAnalysis(analysis)).toEqual(['cases', 'verb']);
  });
  it('adds „form” to „cases” and „Julgus rääkida” for a quiet learner', () => {
    expect(difficultiesFromAnalysis({ focus: [{ key: 'cases', count: 1 }, { key: 'form', count: 1 }] }, { share: 12 })).toEqual(['cases', 'speaking']);
    expect(difficultiesFromAnalysis({ focus: [] }, { share: 45 })).toEqual([]);
    expect(difficultiesFromAnalysis({ focus: [] }, { share: null })).toEqual([]);
  });
  it('falls back to the error kinds of an older analysis and never counts unsure errors', () => {
    const errors = [{ kind: 'sõnajärg' }, { kind: 'sõnajärg, vorm' }, { kind: 'vorm', unsure: true }, { kind: 'sõnavara', guard: 'x' }];
    expect(difficultiesFromAnalysis({ errors })).toEqual(['order']);
    expect(difficultiesFromAnalysis(null)).toEqual([]);
  });
});

describe('difficultyTrend („Raskused · viimased 8 tundi”)', () => {
  const lessons = [
    held('2026-12-08', ['cases']), held('2026-12-07', []), held('2026-12-06', ['cases']), held('2026-12-05', ['cases', 'verb']),
    held('2026-12-04', ['cases', 'verb', 'pronunciation']), held('2026-12-03', ['cases', 'verb']), held('2026-12-02', ['cases']), held('2026-12-01', ['cases']),
    held('2026-11-30', ['listening']), // the ninth: outside the window
    held('2026-12-09', null), // marked before the chips: not counted
    held('2026-12-10', ['speaking'], { status: 'Puudus_p' }),
    held('2026-12-10', ['speaking'], { studentId: 's2' }),
  ];
  it('counts only the learner\'s held lessons that carry the answer', () => {
    const trend = difficultyTrend(lessons, { studentId: 's1' });
    expect(trend.total).toBe(8);
    expect(trend.rows.map((r) => [r.key, r.count])).toEqual([['cases', 7], ['verb', 3], ['pronunciation', 1]]);
  });
  it('says whether a topic gets rarer and when it is gone', () => {
    const rows = Object.fromEntries(difficultyTrend(lessons, { studentId: 's1' }).rows.map((r) => [r.key, r]));
    expect(rows.cases.trend).toBe('down'); // 3 of the newer four, 4 of the older four
    expect(rows.verb.trend).toBe('down');
    expect(rows.pronunciation.solved).toBe(true);
    expect(rows.cases.solved).toBe(false);
    expect(rows.cases.lastDate).toBe('2026-12-08');
  });
  it('gives no trend from fewer than four lessons', () => {
    const trend = difficultyTrend([held('2026-12-02', ['cases']), held('2026-12-01', [])]);
    expect(trend.rows).toEqual([expect.objectContaining({ key: 'cases', count: 1, total: 2, trend: '', solved: false })]);
    expect(difficultyTrend([]).rows).toEqual([]);
  });
});

describe('practiceDifficulties (what Harjuta repeats)', () => {
  it('weighs the newest lesson most and names the practice grammar points', () => {
    const found = practiceDifficulties([held('2026-12-03', ['order']), held('2026-12-02', ['cases']), held('2026-12-01', ['cases', 'listening'])]);
    // order: 3 (newest lesson); cases: 2 + 1 = 3 — a tie keeps the newer lesson's chip first; listening: 1
    expect(found.keys).toEqual(['order', 'cases', 'listening']);
    expect(found.grammar.locatives).toBeGreaterThan(0);
    expect(found.grammar['word-order']).toBe(3);
    expect(Object.keys(practiceDifficulties([held('2026-12-01', ['listening'])]).grammar)).toEqual([]);
  });
  it('is empty without marked chips', () => {
    expect(practiceDifficulties([held('2026-12-01', null)])).toEqual({ keys: [], grammar: {} });
  });
});
