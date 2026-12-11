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
  it('starts at 7 on the day the pet is chosen', () => {
    expect(petCondition({ days: [], startedAt: `${TODAY}T09:00:00Z`, today: TODAY }).level).toBe(7);
  });

  it('a learning day lifts one step, up to 9 and not above', () => {
    expect(cond([0], 0).level).toBe(8);
    expect(cond([1, 0], 1).level).toBe(9);
    expect(cond([3, 2, 1, 0], 3).level).toBe(9);
  });

  it('two days in a row without learning take one step down; one missed day does nothing', () => {
    expect(cond([], 1).level).toBe(7); // the chosen day missed: 1 idle day
    expect(cond([], 2).level).toBe(6); // 2 idle days
    expect(cond([], 4).level).toBe(5); // 4 idle days
    expect(cond([], 8).level).toBe(3); // 8 idle days: alone in the corner
    expect(cond([], 10).level).toBe(2); // hungry
    expect(cond([], 12).level).toBe(1); // no strength left
  });

  it('never falls below 1, however long the pause', () => {
    expect(cond([], 59).level).toBe(1);
    expect(petCondition({ days: [], today: TODAY }).level).toBe(1);
  });

  it('today is not a missed day before it is over', () => {
    // learned yesterday only: today without learning still keeps the level
    expect(cond([1], 1).level).toBe(8);
    expect(cond([1], 1).idle).toBe(0);
  });

  it('coming back after a pause: the first learning day lifts 2 steps at once', () => {
    expect(cond([], 14).level).toBe(1);
    expect(cond([0], 14).level).toBe(3);
    expect(cond([1, 0], 14).level).toBe(4); // then +1 a day
    // one missed day is not a pause: +1 only
    expect(cond([2, 0], 2).level).toBe(9);
    expect(cond([4, 2], 4).level).toBe(9);
    expect(cond([2], 2).level).toBe(8);
  });

  it('counts down how many learning days are left to shine', () => {
    expect(cond([], 0).daysToShine).toBe(2);
    expect(cond([0], 0).daysToShine).toBe(1);
    expect(cond([1, 0], 1).daysToShine).toBe(0);
    expect(cond([], 14).daysToShine).toBe(7); // back after the pause: 1 → 3, then 4 … 9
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
    expect(conditionHint({ level: 7, daysToShine: 2, todayActive: false }).et).toBe('Veel 2 õppepäeva — ja ta on särav. Alusta täna!');
    expect(conditionHint({ level: 8, daysToShine: 1, todayActive: true }).et).toBe('Veel 1 õppepäev — ja ta on särav. Homme jätka!');
    expect(conditionHint({ level: 5, daysToShine: 5, todayActive: false }).ru).toBe('Ещё 5 дней учёбы — и он засияет.');
    expect(conditionHint({ level: 9, daysToShine: 0 }).et).toMatch(/särav/);
  });

  it('every low state (1–4) names one clear way to help', () => {
    expect(conditionHint({ level: 1, daysToShine: 7 }).et).toBe('Tal pole jõudu — õpi täna 5 minutit ja toida teda sõnadega.');
    expect(conditionHint({ level: 2, daysToShine: 7 }).et).toBe('Ta on näljane — toida teda 3 sõnaga.');
    expect(conditionHint({ level: 3, daysToShine: 6 }).et).toBe('Ta on üksi — tee temaga koos üks Harjuta.');
    expect(conditionHint({ level: 4, daysToShine: 5 }).et).toBe('Ta on väsinud — õpi 5 minutit, siis ta puhkab välja.');
    for (const level of [1, 2, 3, 4]) expect(conditionHint({ level, daysToShine: 5 }).ru).toBeTruthy();
    // once helped today: thanks, no second request
    expect(conditionHint({ level: 3, daysToShine: 6, todayActive: true }).et).toMatch(/^Aitäh!/);
  });

  it('a change shows once: up with joy, down without reproach', () => {
    expect(conditionChange(0, 3)).toBe('');
    expect(conditionChange(3, 3)).toBe('');
    expect(conditionChange(3, 4)).toBe('up');
    expect(conditionChange(3, 2)).toBe('down');
    expect(changeMessage('down', 'Siil', 2).et).toBe('Siil vajab sinu abi. Õpi 5 minutit — ja tal hakkab parem.');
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
  it('condition 7 is the usual pet and room', () => {
    for (const kind of KINDS) expect(petSvg(kind, 'calm', 2, {}, 7)).toBe(petSvg(kind, 'calm', 2, {}));
    const now = Date.parse('2026-06-10T12:00:00');
    expect(roomSvg({ progress: { streak: 3 }, now, condition: 7 })).toBe(roomSvg({ progress: { streak: 3 }, now }));
  });

  it('draws every species in every condition with its own layers', () => {
    for (const kind of KINDS) {
      for (let c = 1; c <= 9; c += 1) expect(petSvg(kind, 'calm', 2, {}, c)).toContain('<svg');
      const one = petSvg(kind, 'calm', 2, {}, 1);
      expect(one).toContain('m-weary');
      expect(one).toContain('kurnatud');
      expect(one).toContain('pet-bowl');
      expect(one).toContain('eye-bag');
      const two = petSvg(kind, 'calm', 2, {}, 2);
      expect(two).toContain('pet-bowl');
      expect(two).toContain('>urr<');
      expect(two).toContain('m-sad');
      const three = petSvg(kind, 'calm', 2, {}, 3);
      expect(three).toContain('pet-rain');
      expect(three).not.toContain('pet-bowl');
      expect(petSvg(kind, 'calm', 2, {}, 4)).toContain('eye-bag');
      if (kind !== 'siil') expect(petSvg(kind, 'calm', 2, {}, 4)).toContain('ear-droop');
      const five = petSvg(kind, 'calm', 2, {}, 5);
      expect(five).toContain('m-sleep');
      expect(five).toContain('filter="url(#pcond-5)"');
      expect(petSvg(kind, 'calm', 2, {}, 6)).toContain('class="tear"');
      const eight = petSvg(kind, 'calm', 2, {}, 8);
      expect(eight).toContain('m-happy');
      expect(eight).toContain('fill="#2563eb"'); // bow tie
      const nine = petSvg(kind, 'calm', 3, {}, 9);
      expect(nine).toContain('pet-glow');
      expect(nine).toContain('class="spark');
      expect(nine).toContain('fill="#f5b301" stroke'); // crown
      expect(nine).toContain('särav');
    }
  });

  it('nothing frightening in the low states: no X-eyes, no red', () => {
    for (const kind of KINDS) for (const c of [1, 2, 3, 4]) {
      const svg = petSvg(kind, 'calm', 2, {}, c);
      expect(svg).not.toContain('#dc2626');
      expect(svg).not.toMatch(/m-(dead|ill)/);
    }
  });

  it('own clothes stay on: no bow tie over a medal, no crown over a hat', () => {
    const svg = petSvg('rebane', 'calm', 3, { neck: 'medal', hat: 'wizard' }, 9);
    expect(svg).toContain('#6d28d9');
    expect(svg).not.toContain('l-15 -8');
  });

  it('a woken pet (a word in the lesson) is glad even in condition 1', () => {
    expect(petSvg('kakk', 'happy', 2, {}, 1)).toContain('m-happy');
  });

  it('an unknown condition draws the usual pet', () => {
    expect(petSvg('siil', 'calm', 2, {}, 12)).toBe(petSvg('siil', 'calm', 2, {}));
  });

  it('the room gets darker step by step, a cobweb at 1; sunny with toys at 9', () => {
    const now = Date.parse('2026-06-10T12:00:00');
    const dim = roomSvg({ progress: { streak: 20 }, now, condition: 1 });
    expect(dim).toContain('room-dim');
    expect(dim).toContain('room-cobweb');
    expect(dim).not.toContain('#f9a8d4'); // no flower
    const opacity = (c) => Number(roomSvg({ progress: {}, now, condition: c }).match(/room-dim[^>]*opacity="([\d.]+)"/)[1]);
    for (let c = 1; c < 6; c += 1) expect(opacity(c)).toBeGreaterThan(opacity(c + 1));
    expect(roomSvg({ progress: {}, now, condition: 2 })).not.toContain('room-cobweb');
    const bright = roomSvg({ progress: {}, now, condition: 9 });
    expect(bright).toContain('room-sun');
    expect(bright).toContain('#f9a8d4'); // the flower blooms
    expect(bright).toContain('r="8" fill="#2563eb"'); // the ball
  });
});
