import { monthSteps } from './monthSteps.js';

const now = Date.parse('2026-10-23T12:00:00Z');
const day = (n) => new Date(now - n * 86400000).toISOString();
const doc = (goals) => ({ meta: { title: 'X', goals }, blocks: [] });

describe('Kuu sammud (owner 2026-10-23)', () => {
  it('the month\'s lesson steps, the three sheets of one lesson together, each with its mastery', () => {
    const goals = { g1: 'Ma oskan ennast tutvustada', g2: 'Ma saan aru lühikesest tekstist' };
    const result = monthSteps([
      { lessonTitle: 'Tutvumine', status: 'done', completedAt: day(3), worksheetDoc: doc(goals), score: { perGoal: { g1: { ok: 9, total: 10 }, g2: { ok: 2, total: 5 } } } },
      { lessonTitle: 'Tutvumine', status: 'done', completedAt: day(2), worksheetDoc: doc(goals), score: { perGoal: { g2: { ok: 3, total: 5 } } } },
      { lessonTitle: 'Pere', status: 'new', assignedAt: day(1), worksheetDoc: doc({ g1: 'Ma räägin oma perest' }) },
      { lessonTitle: 'Vana', status: 'done', completedAt: day(50), worksheetDoc: doc({ g1: 'Vana samm' }), score: { perGoal: { g1: { ok: 1, total: 1 } } } },
    ], { now });
    // 2026-12-10 one rule (learner/goalMastery.js): 90 % from ONE sheet is not „Selge” yet; two sheets ≥ 70 % are
    expect(result.steps.map((step) => [step.lesson, step.goal, step.pct, step.sheets, step.state])).toEqual([
      ['Tutvumine', 'Ma oskan ennast tutvustada', 90, 1, 'practise'],
      ['Tutvumine', 'Ma saan aru lühikesest tekstist', 50, 2, 'practise'],
      ['Pere', 'Ma räägin oma perest', null, 0, 'todo'],
    ]);
    expect(result).toMatchObject({ total: 3, mastered: 0, practise: 2, review: 0, todo: 1 });
  });

  it('a learner never reads a goal written for the teacher: the lesson\'s promise takes its place, with its results', () => {
    const sheet = (meta, perGoal) => ({ status: 'done', completedAt: new Date(now).toISOString(), lessonTitle: 'Minu päev', score: { perGoal }, worksheetDoc: { meta } });
    const month = monthSteps([sheet({
      canDo: 'Ma räägin oma päevast.',
      goals: { a: 'Õpilane mõistab teksti põhiideed.', b: 'Õpilane kasutab päeva sõnu.', c: 'Kirjutan lauseid.' },
    }, { a: { ok: 1, total: 2 }, b: { ok: 1, total: 2 }, c: { ok: 2, total: 2 } })], { now });
    expect(month.steps.map((step) => step.goal)).toEqual(['Ma räägin oma päevast.', 'Kirjutan lauseid.']);
    expect(month.steps[0].pct).toBe(50);
    expect(monthSteps([sheet({ goals: { a: 'Õpilane mõistab teksti.' } }, {})], { now }).total).toBe(0);
  });
});

describe('one „omandatud” rule (docs/SYSTEM_MAP.md fix 8)', () => {
  it('staff „Kuu sammud”, the family lights and the level curve agree on every goal', async () => {
    const { monthGoalSteps } = await import('./goalLights.js');
    const { goalResults, masteredOn } = await import('../progress-points/levelCurve.js');
    const sheet = (id, n, perGoal) => ({ id, lessonTitle: 'Kodu', lessonId: 'a2b1-001', status: 'done', completedAt: day(n), worksheetDoc: { id: `ws_a2b1-001_${id}`, meta: { title: 'Kodu', goals: { g1: 'Ma kirjeldan kodu', g2: 'Ma loen kuulutust', g3: 'Ma kirjutan sõnumi' } } }, score: { perGoal } });
    const sheets = [
      sheet('discover', 5, { g1: { ok: 9, total: 10 }, g2: { ok: 10, total: 10 }, g3: { ok: 3, total: 10 } }),
      sheet('practice', 4, { g1: { ok: 6, total: 10 }, g3: { ok: 4, total: 10 } }),
    ];
    const staff = Object.fromEntries(monthSteps(sheets, { now }).steps.map((s) => [s.goal, s.state]));
    const family = Object.fromEntries(monthGoalSteps(sheets, { now }).steps.map((s) => [s.goal, s.state]));
    expect(staff).toEqual({ 'Ma kirjeldan kodu': 'mastered', 'Ma loen kuulutust': 'practise', 'Ma kirjutan sõnumi': 'review' });
    expect(family).toEqual(staff);
    const keys = new Set(['a2b1-001|g1', 'a2b1-001|g2', 'a2b1-001|g3']);
    expect(masteredOn(goalResults(sheets, keys), new Date(now).toISOString().slice(0, 10))).toBe(1);
  });
});
