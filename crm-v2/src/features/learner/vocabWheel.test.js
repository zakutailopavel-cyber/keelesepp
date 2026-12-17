// fictional learner only (public repo)
import { describe, expect, it } from 'vitest';
import { activeSince, growthLine, nextSectorLine, vocabWheelView, windowRange, wordWeight } from './vocabWheel.js';

const DOC = {
  today: '2026-12-18', lessons: 6, from: '2026-10-20', to: '2026-12-15', general: 120,
  words: [
    { w: 'arst', s: 'TERV', l: 'A2', n: 4, last: '2026-12-15' },
    { w: 'haigla', s: 'TERV', l: 'A2', n: 1, last: '2026-10-20' },
    { w: 'kohver', s: 'REIS', l: 'B1', n: 2, last: '2026-12-01' },
    ...['buss', 'rong', 'pilet', 'reis', 'lend'].map((w) => ({ w, s: 'REIS', l: 'A2', n: 3, last: '2026-12-10' })),
  ],
  passive: [{ w: 'praam', s: 'REIS', src: 'leht' }],
  intents: [{ s: 'TOIT', ru: 'вкусно', et: 'Maitsev.', date: '2026-12-01', conf: 'high' }, { s: null, ru: 'x', et: 'y', date: '2026-12-02' }],
  coverage: { lemmas: 200, lemmasLeveled: 190, lemmasSectored: 60 },
};

describe('vocabWheelView', () => {
  const v = vocabWheelView(DOC);
  const by = Object.fromEntries(v.sectors.map((s) => [s.key, s]));
  it('puts words in sectors and rings, splits recent and old', () => {
    expect(by.TERV.words.map((w) => w.w)).toEqual(['arst', 'haigla']);
    expect(by.TERV.recent.map((w) => w.w)).toEqual(['arst']);
    expect(by.TERV.old.map((w) => w.w)).toEqual(['haigla']);
    expect(by.REIS.cells.B1.map((w) => w.w)).toEqual(['kohver']);
  });
  it('states: none, thin, ok', () => {
    expect(by.REIS.state).toBe('ok');
    expect(by.TERV.state).toBe('thin');
    expect(by.ISIK.state).toBe('none');
  });
  it('an unmet intent pulls its sector forward as the next one', () => {
    expect(v.next.key).toBe('TOIT');
    expect(v.noTopicIntents).toBe(1);
    expect(nextSectorLine(v)).toBe('Õhuke teema: Söök ja jook — pole sellest rääkinud, 1× ei leidnud sõna.');
  });
  it('weights: more lessons and recent words weigh more', () => {
    expect(wordWeight({ n: 3, days: 1 })).toBe(1);
    expect(wordWeight({ n: 1, days: 90 })).toBeCloseTo(0.4);
  });
  it('no document → null', () => {
    expect(vocabWheelView(null)).toBeNull();
  });
});

describe('time windows and active words', () => {
  const doc = {
    today: '2026-12-18',
    words: [
      { w: 'töö', s: 'TOO', l: 'A2', n: 3, last: '2026-12-10', d: ['2026-10-30', '2026-12-01', '2026-12-10'] },
      { w: 'palk', s: 'TOO', l: 'B1', n: 2, last: '2026-12-15', d: ['2026-12-05', '2026-12-15'] },
      { w: 'firma', s: 'TOO', l: 'A2', n: 1, last: '2026-11-01', d: ['2026-11-01'] },
      { w: 'buss', s: 'REIS', l: 'A2', n: 2, last: '2026-11-25', d: ['2026-11-03', '2026-11-25'] },
    ],
    intents: [{ s: 'TOIT', ru: 'x', et: 'y', date: '2026-11-01' }],
    weeks: [{ week: '2026-W49', start: '2026-12-01', newActive: 2, newBySector: { TOO: 2 } }, { week: '2026-W44', start: '2026-10-30', newActive: 0 }],
  };
  it('windows: last 4 weeks, the 4 before, all', () => {
    expect(windowRange('last4', '2026-12-18')).toEqual(['2026-11-21', '2026-12-18']);
    expect(windowRange('prev4', '2026-12-18')).toEqual(['2026-10-24', '2026-11-20']);
  });
  it('a word counts in a window only with a lesson inside it; active = 2 lessons up to the window end', () => {
    const last = vocabWheelView(doc, undefined, 'last4');
    const too = last.sectors.find((s) => s.key === 'TOO');
    expect(too.words.map((w) => `${w.w}:${w.n}`)).toEqual(['palk:2', 'töö:2']);
    expect(too.active.map((w) => w.w).sort()).toEqual(['palk', 'töö']);
    expect(too.grown.map((w) => w.w).sort()).toEqual(['palk', 'töö']);
    expect(last.sectors.find((s) => s.key === 'REIS').grown.map((w) => w.w)).toEqual(['buss']);
    expect(growthLine(last)).toBe('+3 aktiivset sõna: Töö ja ühiskond +2, Reisimine +1.');
    expect(last.sectors.find((s) => s.key === 'TOIT').intents).toEqual([]);
    expect(last.weeks.map((w) => w.week)).toEqual(['2026-W49']);
    const prev = vocabWheelView(doc, undefined, 'prev4');
    expect(prev.sectors.find((s) => s.key === 'TOO').words.map((w) => w.w).sort()).toEqual(['firma', 'töö']);
    expect(prev.sectors.find((s) => s.key === 'TOO').active).toEqual([]);
    expect(growthLine(vocabWheelView(doc))).toBe('');
  });
  it('activeSince = the second lesson', () => {
    expect(activeSince(['2026-12-05', '2026-11-01', '2026-12-01'])).toBe('2026-12-01');
    expect(activeSince(['2026-12-05'])).toBe('');
  });
});
