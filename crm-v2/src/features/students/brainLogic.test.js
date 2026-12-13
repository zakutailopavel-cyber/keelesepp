// „Õpilase aju” judgement rules on the shapes kontrollija met in production (2026-12-09, B4 B5 B7 B8 B10 B11 B12).
// `summary` here is what buildStudentSummary() returns (criteria rows { key, pct, points, trend, noData }); learners are
// invented (public repo).
import { describe, expect, it } from 'vitest';
import { speechGrowthRecordings } from '../../test/kokkuvoteLab/speechGrowthFixture.js';
import { buildBrainSummary, etaRange } from './brainSummary.js';
import { courseSummary, reviewList } from './studentSummary.js';

const now = Date.parse('2026-12-08T12:00:00Z');
const DAY = 864e5;
const daysAgo = (n) => new Date(now - n * DAY).toISOString().slice(0, 10);
const KEYS = ['listening', 'reading', 'writing', 'speaking', 'grammar', 'vocabulary', 'attendance', 'homework'];
// criteria rows: { key: [pct, points, trend] }; missing → noData
const summaryOf = (rows = {}, extra = {}) => ({
  criteria: KEYS.map((key) => (rows[key] ? { key, label: key, pct: rows[key][0], points: rows[key][1], trend: rows[key][2] ?? null, noData: false, basis: '' } : { key, label: key, pct: null, points: null, trend: null, noData: true, basis: '' })),
  mistakes: [], review: [], course: { noData: true }, ...extra,
});
const held = (ago) => ({ id: `l${ago}`, date: daysAgo(ago), status: 'Toimunud' });
const regularLessons = [1, 4, 8, 11, 15, 18, 22, 25].map(held);
const student = { id: 'x', name: 'Mari Tamm', level: 'A2', targetLevel: 'B1' };
const lamp = (b, key) => b.lamps.find((l) => l.key === key);
const brain = (summary, extra = {}) => buildBrainSummary({ summary, student, lessons: regularLessons, now, ...extra });

describe('B4 — language lamps against his own average, not 75 / 60', () => {
  // a beginner: every „% of the way” is low (15–34 %) — normal, not five red lamps
  const b = brain(summaryOf({ speaking: [15, 6], grammar: [27, 6], vocabulary: [34, 6], reading: [9, 6], attendance: [100, 8] }));
  it('no language lamp is red', () => {
    expect(b.lamps.filter((l) => l.state === 'alarm')).toEqual([]);
  });
  it('ees / samas tempos / jääb maha by the gap to his average (21 %)', () => {
    expect(lamp(b, 'vocabulary').stateLabel).toBe('ees');
    expect(lamp(b, 'speaking').stateLabel).toBe('samas tempos');
    expect(lamp(b, 'input')).toMatchObject({ stateLabel: 'jääb maha', state: 'watch' });
  });
  it('the one behind his average brakes', () => {
    expect(b.hero.sentence).toMatch(/pidurdab lugemine/i);
  });
});

describe('B5 — „siht käes” and confidence need enough data', () => {
  it('a speech level from 4 lessons (esialgne) never says the target is reached', () => {
    const card = { ...student, level: 'A1', targetLevel: 'A2' };
    const b = buildBrainSummary({ summary: summaryOf({ reading: [60, 6], grammar: [55, 6], attendance: [100, 8] }), student: card, lessons: regularLessons, recordings: speechGrowthRecordings({ count: 4 }), isAdmin: true, now });
    expect(b.hero.sentence).not.toMatch(/käes/);
    expect(b.hero.sentence).toMatch(/esialgu/);
    expect(lamp(b, 'speaking').state).not.toBe('good');
  });
  it('only attendance with data → overall esialgne and a thin picture, not „kindel”', () => {
    const b = brain(summaryOf({ attendance: [88, 9] }));
    expect(b.hero.confidence.level).toBe('esialgne');
    expect(b.thin).toBe(true);
    expect(b.hero.sentence).not.toMatch(/Pidurdab kohalkäimine/);
  });
  it('two lamps with data → at most keskmine', () => {
    const b = brain(summaryOf({ reading: [70, 8], attendance: [90, 9] }));
    expect(b.hero.confidence.level).toBe('keskmine');
  });
});

describe('B7 — the weakest is the minimum; „kasvab” from +5 and never for the weakest', () => {
  const b = brain(summaryOf({ speaking: [60, 6, 8], grammar: [30, 6, 7], vocabulary: [40, 6, 2], reading: [62, 6], attendance: [100, 8] }));
  it('brakes the lowest of the lamps behind (grammatika 30 %, not the first by order)', () => {
    expect(b.hero.sentence).toMatch(/pidurdab grammatika/);
  });
  it('the weakest does not „grow” in the same sentence; +2 is not growth', () => {
    expect(b.hero.sentence).toMatch(/Rääkimine kasvab; pidurdab grammatika/);
    expect(b.hero.sentence).not.toMatch(/sõnavara kasvab|grammatika kasvab/i);
  });
});

describe('B8 — esialgne never brakes; speech without growth data is esialgne', () => {
  it('a speaking lamp from 1–2 lessons is „esialgne” and not the brake, even when lowest', () => {
    const b = brain(summaryOf({ speaking: [5, 1], grammar: [50, 6], reading: [55, 6], attendance: [100, 8] }));
    expect(lamp(b, 'speaking')).toMatchObject({ stateLabel: 'esialgne', state: 'watch' });
    expect(b.hero.sentence).not.toMatch(/pidurdab rääkimine/);
  });
  it('admin speech level with no level 30 days ago → „esialgne”, not „jälgi”', () => {
    const recordings = speechGrowthRecordings({ count: 6 }).map((r) => ({ ...r, startedAt: `${daysAgo(3)}T09:00:00Z` }));
    const b = buildBrainSummary({ summary: summaryOf({ reading: [60, 6], grammar: [55, 6], attendance: [100, 8] }), student, lessons: regularLessons, recordings, isAdmin: true, now });
    const speaking = lamp(b, 'speaking');
    expect(speaking.speech).toBe(true);
    expect(speaking.stateLabel).toBe('esialgne');
    expect(b.hero.sentence).not.toMatch(/pidurdab rääkimine/);
  });
});

describe('B10 — 0 / 100 % by 1–2 points, a flipped card, listening missing', () => {
  it('vocabulary 0 % from 1 source and 100 % from 2 sources are esialgne, not red / green', () => {
    const b = brain(summaryOf({ vocabulary: [0, 1], grammar: [45, 6], reading: [50, 6], attendance: [100, 8] }));
    expect(lamp(b, 'vocabulary')).toMatchObject({ state: 'watch', stateLabel: 'esialgne' });
    const c = brain(summaryOf({ vocabulary: [100, 2], grammar: [45, 6], reading: [50, 6], attendance: [100, 8] }));
    expect(lamp(c, 'vocabulary').stateLabel).toBe('esialgne');
  });
  it('card level B2, target B1 → „kontrolli kaarti” instead of 100 %', () => {
    const card = { ...student, level: 'B2', targetLevel: 'B1' };
    const b = buildBrainSummary({ summary: summaryOf({ speaking: [100, 6], grammar: [100, 6], vocabulary: [100, 6], reading: [100, 6], attendance: [100, 8] }), student: card, lessons: regularLessons, recordings: speechGrowthRecordings({}), isAdmin: true, now });
    expect(b.lamps.filter((l) => l.key !== 'regularity' && l.value === '100 %')).toEqual([]);
    expect(lamp(b, 'grammar').need).toMatch(/kontrolli kaarti/);
    expect(b.hero.sentence).toMatch(/kontrolli kaarti/);
    expect(JSON.stringify(b)).not.toMatch(/käes/);
    expect(b.unknown[0].title).toBe('Kaart');
  });
  it('reading only, no listening → „Kuulamine” in „Mida veel ei tea”', () => {
    const b = brain(summaryOf({ reading: [100, 6], grammar: [60, 6], attendance: [100, 8] }));
    expect(b.unknown.map((u) => u.title)).toContain('Kuulamine');
  });
});

describe('B11 — the hero text', () => {
  const review = [{ kind: 'word', id: 'w1', label: 'Päeval tegi ta tööd aias.' }, { kind: 'word', id: 'w2', label: 'saaremaal' }];
  it('no Harjuta items in the hero, one dot, capital letters', () => {
    const b = brain(summaryOf({ speaking: [60, 6], grammar: [30, 6], reading: [62, 6], attendance: [100, 8] }, { review }));
    expect(b.hero.sentence).not.toMatch(/aias|saaremaal|\.\./);
    expect(b.hero.sentence).toMatch(/Järgmises tunnis grammatika\. Harjutuses kordame 2 asja toimunud tundidest\./);
  });
  it('a pupil\'s „word” card longer than 3 words (his own wrong sentence) is not a word to review', () => {
    const words = [{ id: 'a', word: 'ma õpin eesti kellt sestkeel', box: 0, reviews: 2 }, { id: 'b', word: 'retsept', box: 0, reviews: 2 }];
    expect(reviewList({ words, now }).map((r) => r.id)).toEqual(['b']);
  });
  it('weak attendance → a step about lesson times, not „Järgmises tunnis kohalkäimine”', () => {
    const lessons = [...[1, 8, 15].map(held), ...[4, 11, 18, 22, 25].map((d) => ({ id: `a${d}`, date: daysAgo(d), status: 'Puudus' }))];
    const b = buildBrainSummary({ summary: summaryOf({ speaking: [60, 6], grammar: [55, 6], reading: [62, 6], attendance: [38, 8] }), student, lessons, now });
    expect(b.hero.sentence).toMatch(/räägi tunniaegadest/);
    expect(b.hero.sentence).not.toMatch(/tunnis kohalkäimine/);
    expect(b.steps[0].title).toMatch(/tunniaegade/);
  });
});

describe('B12 — one target, the real module check, a trusted time estimate', () => {
  it('the course goal names the course step and the card target (N2: the A2 modules are not the way to B1)', () => {
    const course = { noData: false, courseTitle: 'A2', modulesTotal: 6, modulesDone: 1, currentModule: { title: 'Kodu' }, sideModules: [] };
    const card = { ...student, level: 'A1', targetLevel: 'B1' };
    const b = buildBrainSummary({ summary: summaryOf({ speaking: [60, 6], grammar: [55, 6], reading: [62, 6], attendance: [100, 8] }, { course }), student: card, lessons: regularLessons, now });
    expect(b.hero.sentence).toMatch(/siht B1/);
    expect(b.goal.kicker).toBe('Kursus A2 · siht B1');
  });
  it('„Viimane kontroll”: not a check of another course, not the final test beyond the current module, not 1 of 3 phases', () => {
    const lesson = (n, m, extra = {}) => ({ id: `a2b1-${String(n).padStart(3, '0')}`, title: `Tund ${n}`, level: 'B1', roadmapModuleTitle: `M${m}`, roadmapModuleNumber: m, roadmapLessonNumber: n, ...extra });
    const curriculum = [lesson(1, 1), lesson(2, 1, { roadmapKind: 'assessment', title: 'Kontroll 1' }), lesson(3, 2), lesson(4, 2, { roadmapKind: 'assessment', title: 'Kontroll 2' }), lesson(5, 3, { roadmapKind: 'assessment', title: 'Lõpphindamine' }),
      { id: 'ek12-010', title: 'Kontrolltöö', level: 'Eesti keel 12. klass', roadmapModuleTitle: 'X', roadmapModuleNumber: 1, roadmapLessonNumber: 10, roadmapKind: 'check' }];
    const sheet = (lessonId, ago, pct, phase = '') => ({ id: `${lessonId}-${phase || 'one'}`, lessonId, status: 'done', completedAt: `${daysAgo(ago)}T10:00:00Z`, phase, title: `Leht ${lessonId}`, score: { pct, correct: pct, total: 100 } });
    const lessons = [{ ...held(5), topicLessonId: 'a2b1-003' }, { ...held(12), topicLessonId: 'a2b1-001' }];
    const assignments = [
      sheet('a2b1-002', 20, 70, 'discover'), sheet('a2b1-002', 19, 80, 'practice'), sheet('a2b1-002', 18, 90, 'transfer'), // module 1 check, all phases → 80 %
      sheet('a2b1-004', 2, 40, 'discover'), // module 2 check: 1 of 3 phases
      sheet('a2b1-005', 60, 75), // the final test done as a diagnosis, module 3 > current 2
      sheet('ek12-010', 1, 30), // another course
    ];
    const c = courseSummary({ student, curriculum, assignments, lessons });
    expect(c.lastModuleCheck).toMatchObject({ pct: 80, title: 'Kontroll 1' });
  });
  it('the time estimate needs ≥ 3 full months and a rise (N9: etaRange)', () => {
    const m = (i, score) => ({ at: now - (4 - i) * 30 * DAY, score });
    expect(etaRange([m(0, 2.5), m(1, 2.6)], 2.6, 3, now)).toBeNull();
    expect(etaRange([m(0, 2.6), m(1, 2.62), m(2, 2.63)], 2.63, 3, now)).toBeNull();
    expect(etaRange([m(0, 2.5), m(1, 2.6), m(2, 2.7)], 2.7, 3, now)).not.toBeNull();
  });
});
