// fictional learner only (public repo)
import { describe, expect, it } from 'vitest';
import { activeSince, growthLine, intentWeight, nextSectorLine, vocabWheelView, windowRange, wordWeight } from './vocabWheel.js';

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
  it('an unconfirmed intent does not move the next topic; a confirmed one pulls its sector forward', () => {
    expect(v.next.key).toBe('ISIK');
    expect(v.noTopicIntents).toBe(1);
    expect(nextSectorLine(v)).toBe('Õhuke teema: Mina ja isikuandmed — pole sellest rääkinud.');
    const sure = vocabWheelView({ ...DOC, intents: [{ ...DOC.intents[0], confirmed: true }] });
    expect(sure.next.key).toBe('TOIT');
    expect(nextSectorLine(sure)).toBe('Õhuke teema: Söök ja jook — pole sellest rääkinud, 1× kontrolli: ei leidnud sõna?.');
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
    expect(growthLine(last)).toBe('+3 uut korduvat teemasõna: Töö ja ühiskond +2, Reisimine +1.');
    expect(last.sectors.find((s) => s.key === 'TOIT').intents).toEqual([]);
    // weekly bars = the same words as the growth line, one per calendar week of the window (the first one cut at its start)
    expect(last.weeks.map((w) => `${w.start}:${w.newActive}`)).toEqual(['2026-11-21:0', '2026-11-23:1', '2026-11-30:1', '2026-12-07:0', '2026-12-14:1']);
    expect(last.weeks.reduce((a, w) => a + w.newActive, 0)).toBe(last.grownTotal);
    const prev = vocabWheelView(doc, undefined, 'prev4');
    expect(prev.sectors.find((s) => s.key === 'TOO').words.map((w) => w.w).sort()).toEqual(['firma', 'töö']);
    expect(prev.sectors.find((s) => s.key === 'TOO').active).toEqual([]);
    // recency is measured from the window's END: firma (01.11) is recent in the window ending 20.11
    expect(prev.sectors.find((s) => s.key === 'TOO').recent.map((w) => w.w).sort()).toEqual(['firma', 'töö']);
    expect(growthLine(vocabWheelView(doc))).toBe('');
  });
  it('activeSince = the second lesson', () => {
    expect(activeSince(['2026-12-05', '2026-11-01', '2026-12-01'])).toBe('2026-12-01');
    expect(activeSince(['2026-12-05'])).toBe('');
  });
  it('two lessons on one day make a word active', () => {
    expect(activeSince(['2026-12-05', '2026-12-05'])).toBe('2026-12-05');
  });
});

describe('Astra review 2026-12-18: warm-up and intents to check', () => {
  const doc = {
    today: '2026-12-18', from: '2026-11-10',
    words: [
      { w: 'arst', s: 'TERV', l: 'A2', n: 2, last: '2026-11-25', d: ['2026-11-20', '2026-11-25'] },   // active in the warm-up
      { w: 'palk', s: 'TOO', l: 'B1', n: 2, last: '2026-12-15', d: ['2026-12-10', '2026-12-15'] },
      ...['buss', 'rong', 'pilet', 'reis', 'lend'].map((w) => ({ w, s: 'REIS', l: 'A2', n: 1, last: '2026-12-10', d: ['2026-12-10'] })),
    ],
    intents: [{ s: 'REIS', ru: 'x', et: 'y', date: '2026-12-01' }],
  };
  it('growth starts after the first 28 days of the series', () => {
    const last = vocabWheelView(doc, undefined, 'last4');
    expect(last.growFrom).toBe('2026-12-08');
    expect(last.grownTotal).toBe(1);
    expect(growthLine(last)).toBe('+1 uut korduvat teemasõna (alates 08.12): Töö ja ühiskond +1.');
    expect(growthLine(vocabWheelView(doc, undefined, 'prev4'))).toBe('Kasvu veel ei näita: vaatluse esimesed 28 päeva (kuni 08.12) lähevad soojenduseks.');
  });
  it('an unconfirmed intent weighs 0 (only „Kontrolli”), a confirmed one 3', () => {
    expect(intentWeight({})).toBe(0);
    expect(intentWeight({ confirmed: true })).toBe(3);
  });
  it('the centre counts active topic words of the window', () => {
    expect(vocabWheelView(doc, undefined, 'last4').activeTopic).toBe(2);
  });
});
