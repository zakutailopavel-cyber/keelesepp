import { describe, expect, it } from 'vitest';
import {
  changeMessage, conditionChange, conditionHint, learningDays, petCondition, readSeenCondition, todayDone, writeSeenCondition,
} from './petCondition.js';
import { petSvg } from './petArt.js';
import { roomSvg } from './petRoom.js';

const TODAY = '2026-12-11';
// days before TODAY, e.g. ago(1) = yesterday
const ago = (n) => new Date(Date.parse(`${TODAY}T12:00:00`) - n * 86400000).toISOString().slice(0, 10);
const cond = (daysAgo, startedAgo = 10) => petCondition({ days: daysAgo.map(ago), startedAt: ago(startedAgo), today: TODAY });

describe('petCondition: the rule', () => {
  it('starts at 3 on the day the pet is chosen', () => {
    expect(petCondition({ days: [], startedAt: `${TODAY}T09:00:00Z`, today: TODAY }).level).toBe(3);
  });

  it('a learning day lifts one step, up to 5 and not above', () => {
    expect(cond([0], 0).level).toBe(4);
    expect(cond([1, 0], 1).level).toBe(5);
    expect(cond([3, 2, 1, 0], 3).level).toBe(5);
  });

  it('two days in a row without learning take one step down; one missed day does nothing', () => {
    expect(cond([], 1).level).toBe(3); // the chosen day missed: 1 idle day
    expect(cond([], 2).level).toBe(2); // 2 idle days
    expect(cond([], 4).level).toBe(1); // 4 idle days
  });

  it('never falls below 1, however long the pause', () => {
    expect(cond([], 59).level).toBe(1);
    expect(petCondition({ days: [], today: TODAY }).level).toBe(1);
  });

  it('today is not a missed day before it is over', () => {
    // learned yesterday only: today without learning still keeps the level
    expect(cond([1], 1).level).toBe(4);
    expect(cond([1], 1).idle).toBe(0);
  });

  it('coming back after a pause: the first learning day lifts 2 steps at once', () => {
    // chosen 6 days ago, nothing for 6 days (3 → 0 idle … 6 idle = -3 → 1), then today +2 → 3
    expect(cond([], 6).level).toBe(1);
    expect(cond([0], 6).level).toBe(3);
    // one missed day is not a pause: +1 only
    expect(cond([2, 0], 2).level).toBe(5);
    expect(cond([3, 1], 3).level).toBe(5);
  });

  it('counts down how many learning days are left to shine', () => {
    expect(cond([], 0).daysToShine).toBe(2);
    expect(cond([0], 0).daysToShine).toBe(1);
    expect(cond([1, 0], 1).daysToShine).toBe(0);
    expect(cond([], 6).daysToShine).toBe(3); // back after the pause: 1 → 3, then 4, then 5
  });
});

describe('petCondition: data', () => {
  it('a learning day comes from Harjuta days, done homework, submitted sheets and repeated words', () => {
    const days = learningDays({
      learnDays: [ago(5), 'bad'],
      homework: [{ status: 'Tehtud', submittedAt: `${ago(4)}T10:00:00` }, { status: 'Uus', createdAt: `${ago(3)}T10:00:00` }],
      submissions: [{ completedAt: `${ago(2)}T10:00:00` }],
      words: [{ reviewedAt: `${ago(1)}T10:00:00` }, { reviewedAt: '' }],
    });
    expect([...days].sort()).toEqual([ago(5), ago(4), ago(2), ago(1)]);
  });

  it('marks what was done today: Harjuta, homework, feeding with words', () => {
    expect(todayDone({ today: TODAY })).toEqual({ harjuta: false, homework: false, words: false });
    expect(todayDone({
      today: TODAY,
      practice: { today: { date: TODAY, done: ['words'], xp: 0 } },
      submissions: [{ completedAt: `${TODAY}T10:00:00` }],
      words: [{ reviewedAt: `${TODAY}T08:00:00` }],
    })).toEqual({ harjuta: true, homework: true, words: true });
    // yesterday's practice map is not today's
    expect(todayDone({ today: TODAY, practice: { today: { date: ago(1), done: ['words'], xp: 5 } } }).harjuta).toBe(false);
  });
});

describe('petCondition: words on screen', () => {
  it('the hint always looks forward', () => {
    expect(conditionHint({ level: 3, daysToShine: 2, todayActive: false }).et).toBe('Veel 2 õppepäeva — ja ta on särav. Alusta täna!');
    expect(conditionHint({ level: 4, daysToShine: 1, todayActive: true }).et).toBe('Veel 1 õppepäev — ja ta on särav. Homme jätka!');
    expect(conditionHint({ level: 5, daysToShine: 0 }).et).toMatch(/särav/);
  });

  it('a change shows once: up with joy, down without reproach', () => {
    expect(conditionChange(0, 3)).toBe('');
    expect(conditionChange(3, 3)).toBe('');
    expect(conditionChange(3, 4)).toBe('up');
    expect(conditionChange(3, 2)).toBe('down');
    expect(changeMessage('up', 'Siil').et).toBe('Siil kasvas!');
    expect(changeMessage('down', 'Siil').et).toBe('Siil igatseb sind. Õpi 5 minutit — ja ta ärkab.');
    expect(changeMessage('', 'Siil')).toBeNull();
  });

  it('remembers the last level in this browser only', () => {
    const store = new Map();
    const storage = { getItem: (k) => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) };
    expect(readSeenCondition('u1', storage)).toBe(0);
    writeSeenCondition('u1', 4, storage);
    expect(readSeenCondition('u1', storage)).toBe(4);
    expect(readSeenCondition('u1', { getItem: () => { throw new Error('blocked'); } })).toBe(0);
  });
});

describe('petArt + petRoom with a condition', () => {
  const KINDS = ['siil', 'rebane', 'kakk', 'draakon'];
  it('condition 3 is the usual pet and room', () => {
    for (const kind of KINDS) expect(petSvg(kind, 'calm', 2, {}, 3)).toBe(petSvg(kind, 'calm', 2, {}));
    const now = Date.parse('2026-06-10T12:00:00');
    expect(roomSvg({ progress: { streak: 3 }, now, condition: 3 })).toBe(roomSvg({ progress: { streak: 3 }, now }));
  });

  it('draws every species in every condition with its own layers', () => {
    for (const kind of KINDS) {
      const one = petSvg(kind, 'calm', 2, {}, 1);
      expect(one).toContain('m-sleep');
      expect(one).toContain('filter="url(#pcond-1)"');
      expect(petSvg(kind, 'calm', 2, {}, 2)).toContain('class="tear"');
      const four = petSvg(kind, 'calm', 2, {}, 4);
      expect(four).toContain('m-happy');
      expect(four).toContain('fill="#2563eb"'); // bow tie
      const five = petSvg(kind, 'calm', 3, {}, 5);
      expect(five).toContain('pet-glow');
      expect(five).toContain('class="spark');
      expect(five).toContain('fill="#f5b301" stroke'); // crown
      expect(five).toContain('särav');
    }
  });

  it('own clothes stay on: no bow tie over a medal, no crown over a hat', () => {
    const svg = petSvg('rebane', 'calm', 3, { neck: 'medal', hat: 'wizard' }, 5);
    expect(svg).toContain('#6d28d9');
    expect(svg).not.toContain('l-15 -8');
  });

  it('a woken pet (a word in the lesson) is glad even in condition 1', () => {
    expect(petSvg('kakk', 'happy', 2, {}, 1)).toContain('m-happy');
  });

  it('the room is dim with a wilted plant at 1 and sunny with toys at 5', () => {
    const now = Date.parse('2026-06-10T12:00:00');
    const dim = roomSvg({ progress: { streak: 20 }, now, condition: 1 });
    expect(dim).toContain('room-dim');
    expect(dim).not.toContain('#f9a8d4'); // no flower
    const bright = roomSvg({ progress: {}, now, condition: 5 });
    expect(bright).toContain('room-sun');
    expect(bright).toContain('#f9a8d4'); // the flower blooms
    expect(bright).toContain('r="8" fill="#2563eb"'); // the ball
  });
});
