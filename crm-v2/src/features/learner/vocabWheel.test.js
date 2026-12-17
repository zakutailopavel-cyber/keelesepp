// fictional learner only (public repo)
import { describe, expect, it } from 'vitest';
import { nextSectorLine, vocabWheelView, wordWeight } from './vocabWheel.js';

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
