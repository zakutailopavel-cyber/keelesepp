// Fictional learners only (the repository is public).
import { describe, expect, it } from 'vitest';
import { keeleprofiilView, profileSentence, rulerPos, trendPoints } from './keeleprofiilView.js';
import { fixtureB1, fixtureFew } from './keeleprofiilFixture.js';
import { receptiveLevels } from './receptiveLevel.js';
import { receptiveObservations } from './receptiveEvidence.js';
import { writingLevel } from './writingLevel.js';
import { speechLevel } from '../lesson-recording/speechLevel.js';
import { levelPercent } from './levelPercent.js';

const NOW = Date.parse('2026-12-10T12:00:00Z');

describe('keeleprofiilView', () => {
  const data = fixtureB1(NOW);
  const view = keeleprofiilView({ ...data, now: NOW });
  const by = Object.fromEntries(view.skills.map((s) => [s.key, s]));

  it('takes each skill from the existing functions, not a formula of its own', () => {
    const rec = receptiveLevels(receptiveObservations(data.assignments), { today: '2026-12-10' });
    expect(by.lugemine.score).toBe(rec.lugemine.score);
    expect(by.lugemine.level.text).toBe(rec.lugemine.level.text);
    const w = writingLevel(data.assignments, { at: new Date(NOW) });
    expect(by.kirjutamine.score).toBe(w.score);
    expect(by.kirjutamine.confidence).toBe(w.confidence);
    const sp = speechLevel(data.recordings, { at: new Date(NOW) });
    expect(by.raakimine.score).toBe(sp.score);
    expect(by.raakimine.level.text).toBe(levelPercent(sp.score).text);
    expect(by.raakimine.confidence).toBe(sp.confidence);
  });

  it('gives the overall level by the Harno rule with the exam lines, and a sentence from the numbers', () => {
    expect(view.overall).toBeTruthy();
    expect(view.overall.level).toBe('B1');
    expect(view.overall.missing).toEqual([]);
    expect(view.harno.complete).toBe(true);
    expect(view.harno.rows.map((r) => r.level)).toEqual(['B1', 'B2']);
    expect(view.harno.rows[0].pass).toBe(true);
    expect(view.harno.rows[1].pass).toBe(false);
    expect(view.sentence).toMatch(/^Räägib juba B2/);
    expect(view.sentence).toMatch(/B2 eksam jääks praegu .* taha\./);
  });

  it('grammar and vocabulary are facts only, never a made-up level', () => {
    expect(view.base.map((b) => b.level)).toEqual([null, null]);
    expect(view.base[0].facts[0][1]).toBe('2 · neist 1 selgeks õpitud');
    expect(view.unknown.some(([k]) => k === 'Grammatika ja sõnavara')).toBe(true);
  });

  it('counts the data behind the profile', () => {
    expect(view.counts).toMatchObject({ sheets: 4, texts: 4, lessons: 8 });
    expect(view.counts.harjutaDays).toBeGreaterThan(0);
  });

  it('a learner with little data gets „andmeid vähe”: no overall number, reasons instead', () => {
    const few = keeleprofiilView({ ...fixtureFew(NOW), now: NOW });
    expect(few.overall).toBeNull();
    expect(few.harno).toBeNull();
    expect(few.trend).toBeNull();
    expect(few.skills.find((s) => s.key === 'lugemine').level).toBeNull();
    expect(few.skills.find((s) => s.key === 'kirjutamine').level).toBeNull();
    const text = few.unknown.map(([k, t]) => `${k}: ${t}`).join('\n');
    expect(text).toMatch(/Lugemine: ainult 1 tööleht lugemisega \(vaja ≥ 2\)/);
    expect(text).toMatch(/Kirjutamine: ühtegi mõõdetud kirjatööd/);
    expect(text).toMatch(/Rääkimine: 1 tund · 200 sõna/);
    expect(few.sentence).toMatch(/^Andmeid on veel vähe: teada on ainult rääkimine/);
  });

  it('no data at all → no numbers', () => {
    const none = keeleprofiilView({ now: NOW });
    expect(none.overall).toBeNull();
    expect(none.skills.every((s) => s.level === null && s.trend === null)).toBe(true);
    expect(none.sentence).toBe('Andmeid on veel vähe: ühtegi osaoskust ei saa veel hinnata.');
  });
});

describe('helpers', () => {
  it('trend in % points of the scale, steps of 5', () => {
    expect(trendPoints(3.75, 3.7)).toBe(5);
    expect(trendPoints(3.7, 3.7)).toBe(0);
    expect(trendPoints(3.6, null)).toBeNull();
  });
  it('ruler: A1 start = 0 %, B1 start = 40 %, end of C1 = 100 %', () => {
    expect(rulerPos(1)).toBe(0);
    expect(rulerPos(3)).toBe(40);
    expect(rulerPos(6.5)).toBe(100);
  });
  it('a missing skill → no word about the next exam (as in the Harno box)', () => {
    const lv = (s) => ({ score: s, level: levelPercent(s, { points: 6 }) });
    const skills = { kuulamine: { level: null }, lugemine: lv(3.8), kirjutamine: { level: null }, raakimine: lv(3.35) };
    const overall = { level: 'B1', missing: ['kuulamine', 'kirjutamine'], next: { level: 'B2', pass: false } };
    expect(profileSentence(skills, overall)).toBe('Ühtlane B1: teadaolevad osaoskused samal tasemel. Veel ei tea: kuulamine ja kirjutamine.');
  });
  it('close skills on both sides of a level start are not called the same level', () => {
    const lv = (s) => ({ score: s, level: levelPercent(s, { points: 6 }) });
    const skills = { kuulamine: lv(2.9), lugemine: lv(3.4), kirjutamine: lv(3.4), raakimine: lv(3.4) };
    const overall = { level: 'B1', missing: [], next: { level: 'B2', pass: true } };
    expect(profileSentence(skills, overall)).toBe('Ühtlane B1: kõik neli osaoskust on lähestikku.');
  });
  it('no trend against an „esialgne” starting point', () => {
    const view = keeleprofiilView({ ...fixtureB1(NOW), now: NOW });
    // 30 days ago there were only two reading sheets (esialgne): today's keskmine number has nothing sure to compare with
    expect(view.skills.find((s) => s.key === 'lugemine')).toMatchObject({ confidence: 'keskmine', trend: null });
  });
  it('even skills → „Ühtlane”', () => {
    const lv = (s) => ({ score: s, level: levelPercent(s, { points: 6 }) });
    const skills = { kuulamine: lv(2.65), lugemine: lv(2.8), kirjutamine: lv(2.7), raakimine: lv(2.8) };
    const overall = { level: 'A2', missing: [], next: { level: 'B1', pass: false } };
    expect(profileSentence(skills, overall)).toBe('Ühtlane A2: kõik neli osaoskust samal tasemel. B1 eksam jääks praegu kuulamise ja kirjutamise taha.');
  });
});
