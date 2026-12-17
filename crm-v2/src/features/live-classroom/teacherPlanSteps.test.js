import { describe, expect, it } from 'vitest';
import { planClock, startPlan, nextStep } from './lessonPlan.js';
import { roomTeacherPage, samePlan, scheduleState, teacherPlanSteps } from './teacherPlanSteps.js';

// invented lesson data (public repo)
const PAGE = {
  plan: [
    '0–7: Alusta — olukord ja «Esimene mõte»: kolm sõna.',
    '7–22: Avasta — kaart, kaks fotot, kaks häälsõnumit → «Kellele mis sobib?».',
    '22–30: Märka — kolm paari kus / kuhu / kust.',
    'Märkus ilma ajata jääb välja.',
    '30–90: Kasuta — intervjuu ja oma valik.',
  ],
  short: '45 min: Märka koju.',
  errors: ['«Ma elan Mustamäes» → Mustamäel.', ''],
};

describe('teacherPlanSteps', () => {
  it('turns the minute plan into room steps with names, minutes and the step texts', () => {
    const plan = teacherPlanSteps(PAGE);
    expect(plan.steps).toEqual([
      { id: 'tp1', label: 'Alusta', minutes: 7, spentMs: 0 },
      { id: 'tp2', label: 'Avasta', minutes: 15, spentMs: 0 },
      { id: 'tp3', label: 'Märka', minutes: 8, spentMs: 0 },
      { id: 'tp4', label: 'Kasuta', minutes: 60, spentMs: 0 },
    ]);
    expect(plan.details.tp2).toEqual({ do: 'kaart, kaks fotot, kaks häälsõnumit → «Kellele mis sobib?».' });
    expect(plan).toMatchObject({ planMinutes: 90, lessonMinutes: 90, scaled: false, short: '45 min: Märka koju.', errors: ['«Ma elan Mustamäes» → Mustamäel.'] });
  });

  it('scales the steps to the booked lesson length, the sum exactly the lesson', () => {
    const plan = teacherPlanSteps(PAGE, { lessonMinutes: 60 });
    expect(plan.scaled).toBe(true);
    expect(plan.lessonMinutes).toBe(60);
    expect(plan.steps.reduce((sum, step) => sum + step.minutes, 0)).toBe(60);
    expect(plan.steps.map((step) => step.id)).toEqual(['tp1', 'tp2', 'tp3', 'tp4']);
    expect(teacherPlanSteps(PAGE, { lessonMinutes: 90 }).scaled).toBe(false);
  });

  it('reads a step given as an object with say / wait / silent', () => {
    const plan = teacherPlanSteps({ plan: [
      { from: 0, to: 5, label: 'Alusta', do: 'Näita pilti.', say: 'Mida sa näed?', wait: 'Kolm sõna.' },
      { minutes: 10, label: 'Avasta', do: 'Kuula.', silent: ['Kas see on suur või väike?', ''], error: 'kus → kuhu' },
    ] });
    expect(plan.steps.map((step) => step.minutes)).toEqual([5, 10]);
    expect(plan.details.tp1).toEqual({ do: 'Näita pilti.', say: 'Mida sa näed?', wait: 'Kolm sõna.' });
    expect(plan.details.tp2).toEqual({ do: 'Kuula.', silent: ['Kas see on suur või väike?'], error: 'kus → kuhu' });
  });

  it('a long line without a short name gets its first words as the name', () => {
    const plan = teacherPlanSteps({ plan: ['0–10: kordame eelmise tunni sõnu paaris', '10–20: uus tekst'] });
    expect(plan.steps[0].label).toBe('kordame eelmise');
    expect(plan.details.tp1.do).toBe('kordame eelmise tunni sõnu paaris');
  });

  it('no usable plan → null (the room keeps its general plan)', () => {
    expect(teacherPlanSteps(null)).toBeNull();
    expect(teacherPlanSteps({})).toBeNull();
    expect(teacherPlanSteps({ plan: ['0–7: Alusta — üks samm'] })).toBeNull();
    expect(teacherPlanSteps({ plan: ['Alusta', 'Avasta'] })).toBeNull();
    expect(teacherPlanSteps({ plan: ['7–7: Alusta — 0 min', '9–3: tagurpidi'] })).toBeNull();
  });
});

describe('roomTeacherPage', () => {
  const sheet = (page) => ({ worksheetDoc: { meta: { teacherPage: page } } });
  it('takes the open sheet first, then the room sheets, and skips pages without a plan', () => {
    const other = { plan: ['0–5: A — a', '5–10: B — b'] };
    expect(roomTeacherPage(sheet(PAGE), [sheet(other)])).toBe(PAGE);
    expect(roomTeacherPage(null, [sheet({ goal: 'x' }), sheet(other)])).toBe(other);
    expect(roomTeacherPage(null, [{ worksheetDoc: { meta: {} } }])).toBeNull();
  });
});

describe('samePlan and scheduleState', () => {
  const steps = teacherPlanSteps(PAGE).steps;
  it('samePlan: the stored steps are the teacher plan', () => {
    expect(samePlan(steps.map((step) => ({ ...step, spentMs: 5 })), steps)).toBe(true);
    expect(samePlan([{ id: 'warmup', label: 'Soojendus' }], steps)).toBe(false);
  });

  it('on schedule while the step runs; minutes behind once the lesson passes the step’s planned end', () => {
    const t0 = Date.parse('2026-12-17T10:00:00Z');
    let plan = startPlan({ steps }, t0);
    expect(scheduleState(steps, planClock(plan, t0 + 5 * 60_000))).toEqual({ totalMin: 5, behindMin: 0 });
    expect(scheduleState(steps, planClock(plan, t0 + 10 * 60_000))).toEqual({ totalMin: 10, behindMin: 3 });
    plan = nextStep(plan, t0 + 10 * 60_000);
    expect(scheduleState(steps, planClock(plan, t0 + 13 * 60_000))).toEqual({ totalMin: 13, behindMin: 0 });
    expect(scheduleState(steps, { started: false })).toEqual({ totalMin: 0, behindMin: 0 });
  });
});
