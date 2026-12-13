import { chartScale, courseTarget, speechLevelView } from './speechLevelView.js';
import { speechBoundaryRecordings, speechGrowthRecordings } from '../../test/kokkuvoteLab/speechGrowthFixture.js';

// fictional learner only (public repo): 24 v2 lessons 8 Sept → 8 Dec 2026, growing from A2 towards B1
const AT = new Date('2026-12-09T12:00:00Z');
const B1 = { from: 'A2', to: 'B1', title: 'A2→B1' };

describe('courseTarget', () => {
  it('takes the level the card works towards, only on the formula scale and only for Estonian', () => {
    expect(courseTarget({ level: 'A2', targetLevel: 'B1', subject: 'Eesti keel' })).toEqual(B1);
    expect(courseTarget({ level: 'A2', subject: 'Eesti keel' })).toEqual(B1); // no target → the next level
    expect(courseTarget({ level: 'B1', targetLevel: 'B1', subject: 'Eesti keel' })).toEqual({ from: 'B1', to: 'B1', title: 'B1' });
    expect(courseTarget({ level: 'B2', targetLevel: 'C1', subject: 'Eesti keel' })).toBeNull(); // C1 is above the scale
    expect(courseTarget({ level: 'A2', targetLevel: 'B1', subject: 'Inglise keel' })).toBeNull();
    expect(courseTarget({ level: '', subject: 'Eesti keel' })).toBeNull();
    expect(courseTarget(null)).toBeNull();
  });
});

describe('speechLevelView', () => {
  const view = speechLevelView(speechGrowthRecordings(), { at: AT, target: B1 });

  it('gives the level now with its range, confidence and base', () => {
    expect(view.score).toBeCloseTo(2.81, 2);
    expect(view.text).toBe('A2+ … B1');
    expect(view.confidence).toBe('kindel');
    expect(view.base).toMatch(/^24 tundi · \d+ õpilase sõna · viimased 120 päeva/);
  });

  it('gives one point per month at the month end, rising, the last one „praegu”', () => {
    expect(view.months.map((m) => m.month)).toEqual(['sept', 'okt', 'nov', 'dets']);
    expect(view.months.map((m) => m.lessons)).toEqual([6, 14, 22, 24]);
    expect(view.months.at(-1)).toMatchObject({ current: true, score: view.score });
    for (let i = 1; i < view.months.length; i += 1) expect(view.months[i].score).toBeGreaterThan(view.months[i - 1].score);
  });

  it('compares the 6 measures with the target bar and estimates the time only past „esialgne”', () => {
    const { goal } = view;
    expect(goal.rows.map((r) => r.key)).toEqual(['len', 'sub', 'cas', 'ten', 'err', 'voc']);
    expect(goal.rows.find((r) => r.key === 'len')).toMatchObject({ ok: false, limit: 7, limitText: 'B1 ≥ 7 sõna' });
    expect(goal.rows.find((r) => r.key === 'err').limitText).toBe('B1 ≤ 6');
    expect(goal.rows.find((r) => r.key === 'cas').ok).toBe(true);
    expect(goal.distance).toBe('Sihini veel üks samm (B1− → B1)');
    expect(goal.eta.text).toBe('praeguse tempoga ≈ jaan 2027');

    const early = speechLevelView(speechGrowthRecordings({ count: 4, thin: false }), { at: AT, target: B1 });
    expect(early.confidence).toBe('esialgne');
    expect(early.goal.eta).toBeNull();
  });

  it('says in one sentence what raised the level and what holds it back', () => {
    expect(view.sentence.text).toMatch(/^Taset tõstsid .+; tagasi hoiab .+\.$/);
    expect(view.sentence.up.length).toBeGreaterThan(0);
    // the brake is a measure still under the target bar
    expect(view.goal.rows.find((r) => r.key === view.sentence.hold).ok).toBe(false);
  });

  it('works without a target and gives null without usable lessons', () => {
    const plain = speechLevelView(speechGrowthRecordings(), { at: AT });
    expect(plain.goal).toBeNull();
    expect(plain.sentence.text).toMatch(/tagasi hoiab/);
    expect(speechLevelView([], { at: AT })).toBeNull();
    expect(speechLevelView(speechGrowthRecordings({ count: 0 }), { at: AT })).toBeNull(); // only thin v1 lessons
  });

  it('does not count lessons after the date asked', () => {
    const nov = speechLevelView(speechGrowthRecordings(), { at: new Date('2026-11-30T23:00:00Z'), target: B1 });
    expect(nov.months.at(-1).month).toBe('nov');
    expect(nov.lessons).toBe(22);
  });
});

describe('chartScale', () => {
  it('spans from the step below the lowest point to the target', () => {
    const s = chartScale([{ score: 2.26 }, { score: 2.81 }], 3);
    expect(s.lo).toBe(2);
    expect(s.hi).toBe(3.33);
    expect(s.ticks.map((t) => t.label)).toEqual(['A2', 'A2+', 'B1−', 'B1', 'B1+']);
  });
});

// fictional lessons whose every measure sits at the same scale score `s` (so the level score is exactly `s`, range 0)
describe('the step start boundary (A2+ / B1− = 2,67): tile, chart label and „Sihini” agree', () => {
  const lessons = (s) => speechBoundaryRecordings(s, { at: AT.getTime() });

  it('2,668 (cut to 2,66, never rounded up to the step start 2,67): A2+ everywhere, two steps to B1', () => {
    const v = speechLevelView(lessons(2.668), { at: AT, target: B1 });
    expect(v.score).toBe(2.66); // the shown score is cut, so its label is the step (2,67 would read B1−)
    expect(v.text).toBe('A2+');
    expect(v.months.at(-1).label).toBe('A2+');
    expect(v.months.every((m) => m.label === m.text)).toBe(true);
    expect(v.goal).toMatchObject({ reached: false, steps: 2, distance: 'Sihini veel kaks sammu (A2+ → B1− → B1)' });
  });

  it('2,672 (also 2,67 rounded, just past the step start): B1− everywhere, one step to B1', () => {
    const v = speechLevelView(lessons(2.672), { at: AT, target: B1 });
    expect(v.score).toBe(2.67); // cut to 2,67 = the step start, label B1−
    expect(v.text).toBe('B1−');
    expect(v.months.at(-1).label).toBe('B1−');
    expect(v.goal).toMatchObject({ steps: 1, distance: 'Sihini veel üks samm (B1− → B1)' });
  });

  it('2,996 (cut to 2,99, not 3,00) is not yet B1: no „siht on käes”', () => {
    const v = speechLevelView(lessons(2.996), { at: AT, target: B1 });
    expect(v.score).toBe(2.99);
    expect(v.text).toBe('B1−');
    expect(v.goal.reached).toBe(false);
    expect(v.goal.distance).toBe('Sihini veel üks samm (B1− → B1)');
    expect(v.goal.eta?.reached).not.toBe(true);
  });
});
