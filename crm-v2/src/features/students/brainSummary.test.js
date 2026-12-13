import { describe, expect, it } from 'vitest';
import { kokkuvoteFixture } from '../../test/kokkuvoteLab/fixture.js';
import { speechGrowthRecordings } from '../../test/kokkuvoteLab/speechGrowthFixture.js';
import { buildBrainSummary, confidenceOf, courseAhead, lampState } from './brainSummary.js';
import { buildStudentSummary } from './studentSummary.js';

// fictional learners only (public repo): the lab fixture „Mari Tamm” + 24 invented recorded lessons with a speech profile
const fx = kokkuvoteFixture();
const DAY = 864e5;
const inDays = (n) => new Date(fx.now + n * DAY).toISOString().slice(0, 10);

async function brainOf({ isAdmin = true, recordings = null, occurrences = [3, 6, 10, 13].map((d) => ({ occurrenceDate: inDays(d), time: '15:00' })) } = {}) {
  const r = fx.repository;
  const [assignments, base, words, presence, curriculum] = await Promise.all([r.assignments(), r.recordings(), r.words(), r.presence(), r.curriculum()]);
  const recs = recordings ?? [...base, ...speechGrowthRecordings({})];
  const summary = buildStudentSummary({ student: fx.student, lessons: fx.lessons, assignments, recordings: recs, harjuta: { words, days: presence.practice.learnDays, items: [] }, course: { curriculum }, now: fx.now });
  return buildBrainSummary({ summary, student: fx.student, lessons: fx.lessons, assignments, recordings: recs, words, practice: presence.practice, curriculum, occurrences, isAdmin, now: fx.now });
}

describe('lamp rules', () => {
  it('uses the verdictSentence thresholds 75 / 60', () => {
    expect(lampState(75)).toBe('good');
    expect(lampState(74)).toBe('watch');
    expect(lampState(60)).toBe('watch');
    expect(lampState(59)).toBe('alarm');
    expect(lampState(null)).toBe('none');
  });
  it('turns data points into kindel / keskmine / esialgne', () => {
    expect(confidenceOf(0)).toBe('esialgne');
    expect(confidenceOf(2)).toBe('esialgne');
    expect(confidenceOf(3)).toBe('keskmine');
    expect(confidenceOf(6)).toBe('kindel');
  });
});

describe('buildBrainSummary — admin', () => {
  it('has five lamps in the mockup order, each with a state, a confidence or a need', async () => {
    const b = await brainOf();
    expect(b.lamps.map((l) => l.label)).toEqual(['Rääkimine', 'Grammatika ja täpsus', 'Sõnavara', 'Lugemine ja kuulamine', 'Regulaarsus']);
    for (const l of b.lamps) {
      expect(['good', 'watch', 'alarm', 'none']).toContain(l.state);
      if (l.state === 'none') { expect(l.need).toBeTruthy(); expect(l.value).toBe(''); } else expect(['esialgne', 'keskmine', 'kindel']).toContain(l.confidence);
      expect(l.facts.length).toBeLessThanOrEqual(3);
      expect(l.source).toBeTruthy();
    }
  });
  it('takes Rääkimine from the speech level (Kõne tase) with its own confidence and trend', async () => {
    const speaking = (await brainOf()).lamps[0];
    expect(speaking.speech).toBe(true);
    expect(speaking.value).toBe('A2+ … B1');
    expect(speaking.confidence).toBe('kindel');
    expect(speaking.trend.text).toMatch(/taset kuuga$/);
    expect(speaking.facts.map((f) => f.label)).toEqual(['lause pikkus', 'kõrvallaused', 'käänded']);
  });
  it('says level, target and the next step in one sentence; the goal scale shows the ETA only from speechLevelView', async () => {
    const b = await brainOf();
    expect(b.thin).toBe(false);
    expect(b.hero.sentence).toMatch(/^Mari on A2\+ … B1 piiril ja liigub B1 poole\./);
    // nothing lags behind his own average with a firm confidence: no brake; Harjuta in plain words, not its items (B11)
    expect(b.hero.sentence).toMatch(/Rääkimine kasvab\. Harjutuses kordame 2 asja toimunud tundidest\.$/);
    expect(b.hero.sentence).not.toMatch(/retsept|palavik|\.\./);
    expect(b.goal.kind).toBe('speech');
    expect(b.goal.ticks.map((t) => t.label)).toEqual(['A2', 'A2+', 'B1−', 'B1']);
    expect(b.goal.lines[0]).toBe('Kõne tase 2,8 / B1 algab 3,0.');
    expect(b.goal.lines.join(' ')).toMatch(/Praeguse tempoga B1 ≈ \w+ 20\d\d\./);
  });
  it('no ETA when the speech level is preliminary (4 lessons)', async () => {
    const b = await brainOf({ recordings: speechGrowthRecordings({ count: 4 }) });
    expect(b.lamps[0].confidence).toBe('esialgne');
    expect(JSON.stringify(b.goal || {})).not.toMatch(/tempoga/);
  });
  it('plans the next 3 steps: next course lesson with the calendar date, Harjuta from held lessons, the module check', async () => {
    const [lesson, harjuta, check] = (await brainOf()).steps;
    expect(lesson.kicker).toBe(`Järgmine tund · reede ${inDays(3).slice(8, 10)}.${inDays(3).slice(5, 7)}`);
    expect(lesson.title).toBe('„Tervis 3”');
    expect(lesson.tags.map((t) => t.text)).toContain('moodul 3 · tund 3 / 5');
    expect(harjuta.key).toBe('harjuta');
    expect(harjuta.text).toMatch(/Ainult juba toimunud tundidest\./);
    expect(check.title).toBe('„Kontroll 3: tervis” mooduli 3 lõpus');
    expect(check.kicker).toBe(`Kontroll · 2 tunni pärast (≈ ${inDays(10).slice(8, 10)}.${inDays(10).slice(5, 7)})`);
    expect(check.text).toMatch(/Viimane kontroll: 78 %, hinne 4\./);
  });
  it('a day already in the journal is not the next lesson', async () => {
    const [lesson] = (await brainOf({ occurrences: [{ occurrenceDate: fx.lessons[0].date, time: '15:00' }, { occurrenceDate: inDays(3), time: '15:00' }] })).steps;
    expect(lesson.kicker).toMatch(/^Järgmine tund · reede /);
  });
  it('without a calendar the next lesson says the date is missing', async () => {
    const [lesson, , check] = (await brainOf({ occurrences: [] })).steps;
    expect(lesson.kicker).toBe('Järgmine tund · kuupäev graafikus puudub');
    expect(check.kicker).toBe('Kontroll · 2 tunni pärast');
  });
  it('„Mida veel ei tea” never says 0 %', async () => {
    const b = await brainOf();
    expect(b.unknown.length).toBeGreaterThan(0);
    for (const u of b.unknown) expect(u.text).not.toMatch(/\b0 ?%/);
    expect(b.unknown.map((u) => u.title)).toContain('Kirjutamine');
  });
});

describe('buildBrainSummary — teacher', () => {
  it('never shows the speech level, its ETA or speech facts', async () => {
    const b = await brainOf({ isAdmin: false });
    const text = JSON.stringify(b);
    expect(text).not.toMatch(/Kõne tase|A2\+ … B1|tempoga|vead kõnes|kõnes üle A1/);
    expect(b.lamps[0].speech).toBeUndefined();
    // without the speech level only one language lamp (lugemine) has firm data: an honest „esialgne pilt” (B5)
    expect(b.thin).toBe(true);
    expect(b.hero.sentence).toMatch(/Keeleoskuste kohta on mõõtmisi veel vähe: rääkimine, grammatika ja täpsus, sõnavara\.$/);
  });
});

describe('buildBrainSummary — a new learner with little data', () => {
  it('says how much is still needed instead of judging', () => {
    const lessons = fx.lessons.slice(0, 2);
    const assignments = [{ id: 's', status: 'done', completedAt: `${inDays(-3)}T10:00:00Z`, score: { pct: 80 } }];
    const summary = buildStudentSummary({ student: fx.student, lessons, assignments, now: fx.now });
    const b = buildBrainSummary({ summary, student: { ...fx.student, name: 'Jaan Kask' }, lessons, assignments, isAdmin: true, now: fx.now });
    expect(b.thin).toBe(true);
    expect(b.hero.sentence).toBe('Esialgne pilt: 2 tundi, 1 tööleht, salvestusi pole. Kindla järelduse jaoks on vaja veel 3 tundi ja 2 töölehte.');
    expect(b.hero.kicker).toBe('Kus Jaan praegu on');
    expect(b.goal).toBeNull();
    expect(b.steps).toEqual([]);
    expect(b.lamps[0]).toMatchObject({ state: 'none', need: expect.stringMatching(/≥ 5 salvestatud tundi/) });
    for (const u of b.unknown) expect(u.text).not.toMatch(/\b0 ?%/);
  });
});

describe('courseAhead', () => {
  it('finds the next course lesson after the furthest held one and the check of its module', async () => {
    const curriculum = await fx.repository.curriculum();
    const a = courseAhead({ student: fx.student, curriculum, assignments: [], lessons: fx.lessons });
    expect(a.next).toMatchObject({ id: 'b1-13', module: 3, inModule: 3, moduleSize: 5 });
    expect(a.check).toMatchObject({ id: 'b1-15', ahead: 2 });
  });
  it('null without a course in Õppevara', () => {
    expect(courseAhead({ student: fx.student, curriculum: [], lessons: fx.lessons })).toBeNull();
  });
});
