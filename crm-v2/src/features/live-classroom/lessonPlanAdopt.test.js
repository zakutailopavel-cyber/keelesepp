import { adoptSteps, defaultPlanSteps, isDefaultPlan, planClock } from './lessonPlan.js';

// One plan per lesson (owner OK on the mockup 2026-12-20, LEIUD 1.4): the room's own default plan gives way to the
// lesson's minute plan; a plan the teacher wrote stays.
const lesson = [
  { id: 'tp1', label: 'punkt 1', minutes: 13, spentMs: 0 },
  { id: 'tp2', label: 'punkt 2', minutes: 12, spentMs: 0 },
  { id: 'tp3', label: 'punkt 3', minutes: 20, spentMs: 0 },
];
const at = (min) => new Date(Date.UTC(2026, 11, 20, 10, min)).toISOString();
const ms = (min) => Date.parse(at(min));

describe('isDefaultPlan', () => {
  it('knows the room default (scaled or narrowed to phases) and nothing else', () => {
    expect(isDefaultPlan(defaultPlanSteps({ minutes: 60 }))).toBe(true);
    expect(isDefaultPlan(defaultPlanSteps({ minutes: 45, phases: ['practice'] }))).toBe(true);
    expect(isDefaultPlan(lesson)).toBe(false);
    expect(isDefaultPlan([{ id: 'warmup', label: 'Minu soojendus', minutes: 5 }])).toBe(false);
    expect(isDefaultPlan([])).toBe(false);
  });
});

describe('adoptSteps', () => {
  it('a plan that has not started takes the lesson steps from the first one', () => {
    const plan = { steps: defaultPlanSteps({ minutes: 60 }), current: 2, startedAt: '', stepStartedAt: '' };
    const next = adoptSteps(plan, lesson, ms(0));
    expect(next.steps.map((s) => s.id)).toEqual(['tp1', 'tp2', 'tp3']);
    expect(next.current).toBe(0);
    expect(next.startedAt).toBe('');
  });

  it('a running plan keeps its clock: the time so far lands on the lesson step it falls into', () => {
    const plan = { steps: defaultPlanSteps({ minutes: 60 }), current: 2, startedAt: at(0), stepStartedAt: at(7) };
    const next = adoptSteps(plan, lesson, ms(20));
    expect(next.startedAt).toBe(at(0));
    expect(next.current).toBe(1);
    expect(next.steps[0].spentMs).toBe(13 * 60_000);
    expect(next.steps[1].spentMs).toBe(7 * 60_000);
    const clock = planClock(next, ms(20));
    expect(clock.totalMs).toBe(20 * 60_000);
    expect(clock.stepMs).toBe(7 * 60_000);
  });

  it('past the plan the time stays on the last step; a finished plan is left alone', () => {
    const running = { steps: defaultPlanSteps({ minutes: 60 }), current: 0, startedAt: at(0), stepStartedAt: at(0) };
    const late = adoptSteps(running, lesson, ms(50));
    expect(late.current).toBe(2);
    expect(late.steps[2].spentMs).toBe(25 * 60_000);
    const done = { steps: defaultPlanSteps({ minutes: 60 }), current: 5, startedAt: at(0), stepStartedAt: '' };
    expect(adoptSteps(done, lesson, ms(61))).toBeNull();
    expect(adoptSteps(running, [], ms(1))).toBeNull();
  });
});
