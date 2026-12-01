import { describe, expect, it } from 'vitest';
import { WEEK_GOAL, weekOf } from './progress.js';

// owner 2026-11-28: the week goal is 5 learning days of 7 — one missed day does not zero anything
describe('weekOf', () => {
  it('Monday first, ticks from learnDays, today marked, later days ahead', () => {
    const week = weekOf(['2026-11-23', '2026-11-25', '2026-11-20'], '2026-11-26'); // Thursday
    expect(week.days.map((day) => day.letter)).toEqual(['E', 'T', 'K', 'N', 'R', 'L', 'P']);
    expect(week.days[0].date).toBe('2026-11-23');
    expect(week.days.map((day) => day.done)).toEqual([true, false, true, false, false, false, false]);
    expect(week.days[3]).toMatchObject({ today: true, future: false });
    expect(week.days[4].future).toBe(true);
    expect(week).toMatchObject({ done: 2, goal: WEEK_GOAL, reached: false, left: 3 });
  });

  it('a missed day still lets the goal be reached; Sunday belongs to the week that began on Monday', () => {
    const days = ['2026-11-23', '2026-11-24', '2026-11-26', '2026-11-27', '2026-11-29'];
    const week = weekOf(days, '2026-11-29');
    expect(week.days[0].date).toBe('2026-11-23');
    expect(week).toMatchObject({ done: 5, reached: true, left: 0 });
  });

  it('a broken date gives an empty week, not a crash', () => {
    expect(weekOf([], 'x')).toMatchObject({ days: [], done: 0, reached: false });
  });
});
