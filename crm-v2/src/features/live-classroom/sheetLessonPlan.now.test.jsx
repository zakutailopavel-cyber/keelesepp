import { fireEvent, render, renderHook, screen } from '@testing-library/react';
import { vi } from 'vitest';
import { buildCourseSheet } from '../worksheet-generator/admin/course/courseSheet.js';
import * as suuline from '../worksheet-generator/admin/course/b2/suuline.js';
import { NowCard } from './LessonLayer.jsx';
import { defaultPlanSteps, emptyPlan, planClock, startPlan } from './lessonPlan.js';
import { sheetLessonPlan } from './sheetLessonPlan.js';
import { teacherPlanSteps } from './teacherPlanSteps.js';
import { useAdoptTeacherPlan } from './useLessonPlan.js';

const s08 = { id: 'a1', lessonId: 'lib-s08', phase: 'practice', worksheetDoc: buildCourseSheet(suuline, 'b1b2-s08', 'practice') };

describe('„Praegu” with a plan built from the sheet (b1b2-s08 Suuline osa)', () => {
  it('shows the monologue line when the room runs the sheet plan', () => {
    const teacherPlan = sheetLessonPlan([s08], { lessonMinutes: 45 });
    const t0 = Date.now() - 12 * 60_000;
    const plan = { ...startPlan(emptyPlan(teacherPlan.steps), t0), current: 2, stepStartedAt: new Date(t0 + 10 * 60_000).toISOString() };
    render(<NowCard planState={{ plan, clock: planClock(plan), save: vi.fn(), now: Date.now() }} teacherPlan={teacherPlan} />);
    expect(screen.getByRole('heading', { name: 'Monoloog 1' })).toBeInTheDocument();
    expect(screen.getByText(/Aga kas suurketid ei paku odavamaid hindu\?/)).toBeInTheDocument();
    expect(screen.getByText(/Ära katkesta/)).toBeInTheDocument();
    expect(screen.getByText('Monoloog 2')).toBeInTheDocument();
    expect(screen.queryByText(/Kohanda plaan lehe järgi/)).toBeNull();
  });

  it('a running general plan is not replaced by itself: one click „Kohanda plaan lehe järgi” takes the sheet plan, the clock runs on', () => {
    const teacherPlan = sheetLessonPlan([s08], { lessonMinutes: 60 });
    const t0 = Date.now() - 8 * 60_000;
    const plan = startPlan(emptyPlan(defaultPlanSteps({ minutes: 60 })), t0);
    const save = vi.fn();
    render(<NowCard planState={{ plan, clock: planClock(plan), save, now: Date.now() }} teacherPlan={teacherPlan} />);
    expect(screen.getByRole('heading', { name: 'Soojendus' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Kohanda plaan lehe järgi' }));
    const next = save.mock.calls[0][0];
    expect(next.steps.map((step) => step.label)).toEqual(teacherPlan.steps.map((step) => step.label));
    expect(next.startedAt).toBe(plan.startedAt);
    expect(next.steps[next.current].label).toBe('Skeem ja näidis');
  });
});

describe('useAdoptTeacherPlan with a plan built from the sheet', () => {
  const run = (teacherPlan, plan) => {
    const save = vi.fn();
    const planState = { plan, loaded: true, stored: true, save };
    renderHook(() => useAdoptTeacherPlan({ planState, teacherPlan, same: false }));
    return save;
  };
  it('a room default plan that has not started takes the sheet plan by itself', () => {
    const teacherPlan = sheetLessonPlan([s08], { lessonMinutes: 45 });
    const save = run(teacherPlan, emptyPlan(defaultPlanSteps({ minutes: 45 })));
    expect(save).toHaveBeenCalledTimes(1);
    expect(save.mock.calls[0][0].steps.map((step) => step.label)).toContain('Monoloog 1');
  });
  it('a running lesson keeps its plan (the teacher clicks „Kohanda plaan lehe järgi”)', () => {
    const teacherPlan = sheetLessonPlan([s08], { lessonMinutes: 45 });
    expect(run(teacherPlan, startPlan(emptyPlan(defaultPlanSteps({ minutes: 45 })), Date.now() - 60_000))).not.toHaveBeenCalled();
  });
  it('a lesson\'s own minute plan (teacher page) still replaces a running room default plan, as before', () => {
    const page = teacherPlanSteps({ plan: ['0–10: Avasta — loe', '10–40: Harjuta — tee'] });
    expect(run(page, startPlan(emptyPlan(defaultPlanSteps({ minutes: 45 })), Date.now() - 60_000))).toHaveBeenCalledTimes(1);
  });
});
