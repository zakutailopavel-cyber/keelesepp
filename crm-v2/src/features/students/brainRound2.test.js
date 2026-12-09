// „Õpilase aju”, round 2 (kontrollija's re-check on production data 2026-12-09, office log 20261209-1848-kontrollija,
// part 2: N1–N10). Each case is the SHAPE kontrollija met; every learner here is invented (public repo).
import { describe, expect, it } from 'vitest';
import { speechBoundaryRecordings } from '../../test/kokkuvoteLab/speechGrowthFixture.js';
import { buildBrainSummary, courseAhead, etaRange } from './brainSummary.js';
import { buildStudentSummary, courseModules, isInstruction, recurringMistakes } from './studentSummary.js';

const now = Date.parse('2026-12-09T12:00:00Z');
const DAY = 864e5;
const daysAgo = (n) => new Date(now - n * DAY).toISOString().slice(0, 10);
const inDays = (n) => new Date(now + n * DAY).toISOString().slice(0, 10);
const pad = (n) => String(n).padStart(3, '0');
const KEYS = ['listening', 'reading', 'writing', 'speaking', 'grammar', 'vocabulary', 'attendance', 'homework'];
const summaryOf = (rows = {}, extra = {}) => ({
  criteria: KEYS.map((key) => (rows[key] ? { key, label: key, pct: rows[key][0], points: rows[key][1], trend: rows[key][2] ?? null, noData: false, basis: '' } : { key, label: key, pct: null, points: null, trend: null, noData: true, basis: '' })),
  mistakes: [], review: [], course: { noData: true }, ...extra,
});
const heldOn = (ago, topicLessonId = '') => ({ id: `l${ago}`, date: daysAgo(ago), status: 'Toimunud', topic: topicLessonId, topicLessonId });
const regular = [1, 4, 8, 11, 15, 18, 22, 25].map((d) => heldOn(d));
const lamp = (b, key) => b.lamps.find((l) => l.key === key);

// A2→B1 course (level B1, a2b1-001 … 100, modules of 5, the 5th = check) and B1→B2 (level B2, b1b2-001 … 100) + side
// lessons „Suuline osa” (b1b2-s01 …) at the end — the Õppevara shape
const course = (prefix, level, size = 100) => Array.from({ length: size }, (_, i) => ({ id: `${prefix}-${pad(i + 1)}`, title: `${level} tund ${i + 1}`, level, subject: 'Eesti keel',
  roadmapModuleTitle: `${level} moodul ${Math.floor(i / 5) + 1}`, roadmapModuleNumber: Math.floor(i / 5) + 1, roadmapLessonNumber: i + 1, roadmapKind: (i + 1) % 5 === 0 ? 'assessment' : 'lesson' }));
const side = Array.from({ length: 4 }, (_, i) => ({ id: `b1b2-s0${i + 1}`, title: `Suuline osa ${i + 1}`, level: 'B2', subject: 'Eesti keel', roadmapModuleTitle: 'Suuline osa', roadmapModuleNumber: 22, roadmapLessonNumber: 300 + i, roadmapKind: 'lesson' }));
const curriculum = [...course('a2b1', 'B1'), ...course('b1b2', 'B2'), ...side];

describe('N1 — the course by the newest main-line lessons, not by all history', () => {
  // card B1→B2; Sept–Oct six A2→B1 diagnostic lessons, since 20 Nov B1→B2 lessons 16–17 + two side lessons
  const student = { id: 'n1', name: 'Mari Tamm', level: 'B1', targetLevel: 'B2' };
  const lessons = [
    heldOn(95, 'a2b1-001'), heldOn(90, 'a2b1-002'), heldOn(85, 'a2b1-003'), heldOn(80, 'a2b1-004'), heldOn(75, 'a2b1-005'), heldOn(70, 'a2b1-087'),
    heldOn(19, 'b1b2-016'), heldOn(12, 'b1b2-s02'), heldOn(8, 'b1b2-017'), heldOn(5, 'b1b2-s03'),
  ];
  it('picks B1→B2 (B2), with no mismatch against the card', () => {
    const found = courseModules({ student, curriculum, lessons });
    expect(found.key).toBe('B2');
    expect(found.mismatch).toBe(false);
  });
  it('the next lesson is b1b2-018 and the check is the module 4 check, not a B1 mock exam', () => {
    const a = courseAhead({ student, curriculum, lessons });
    expect(a.next.id).toBe('b1b2-018');
    expect(a.check.id).toBe('b1b2-020');
  });
  it('a tie among the newest lessons → the card\'s course', () => {
    const tie = [heldOn(30, 'a2b1-010'), heldOn(20, 'b1b2-001'), heldOn(10, 'a2b1-011'), heldOn(5, 'b1b2-002')];
    // newest 3: b1b2-002, a2b1-011, b1b2-001 → B2 2:1
    expect(courseModules({ student, curriculum, lessons: tie }).key).toBe('B2');
    const even = [heldOn(20, 'a2b1-010'), heldOn(10, 'b1b2-001')];
    // 1:1 and only one B2 lesson in all (< 2) → the card decides: B2
    expect(courseModules({ student, curriculum, lessons: even }).key).toBe('B2');
  });
});

describe('N2 — the scale title is the same step as the scale; no 100 % before the card target', () => {
  // card A1→B1 (the course step is A2), speech level 2,5
  const student = { id: 'n2', name: 'Jaan Kask', level: 'A1', targetLevel: 'B1' };
  const recordings = speechBoundaryRecordings(2.5, { count: 8, at: now - DAY });
  const b = buildBrainSummary({ summary: summaryOf({ grammar: [40, 6], reading: [45, 6], attendance: [100, 8] }), student, lessons: regular, recordings, isAdmin: true, now });
  it('the scale runs to B1 with A2 on the way, titled „Tee sihini · B1”', () => {
    expect(b.goal.kind).toBe('speech');
    expect(b.goal.kicker).toBe('Tee sihini · B1');
    expect(b.goal.ticks.map((t) => t.label)).toContain('A2');
    expect(b.goal.ticks.at(-1).label).toBe('B1');
    expect(b.goal.lines[0]).toBe('Kõne tase 2,5 / B1 algab 3,0.');
  });
  it('the marker is well below 100 %', () => {
    expect(b.goal.marker).toBeLessThan(80);
    expect(b.goal.marker).toBeGreaterThan(30);
  });
  it('a target beyond the speech scale (C1): titled by the step and never 100 %', () => {
    const c1 = buildBrainSummary({ summary: summaryOf({ grammar: [40, 6], reading: [45, 6], attendance: [100, 8] }), student: { ...student, level: 'B1', targetLevel: 'C1' },
      lessons: regular, recordings: speechBoundaryRecordings(2.9, { count: 8, at: now - DAY }), isAdmin: true, now });
    expect(c1.goal.kind).toBe('speech');
    expect(c1.goal.kicker).toBe('Samm B2 · siht C1');
    expect(c1.goal.marker).toBeLessThanOrEqual(95);
  });
});

describe('N3 — homework without due dates: the lamp speaks of Harjuta, not of „kodune töö”', () => {
  const student = { id: 'n3', name: 'Mari Tamm', level: 'B1', targetLevel: 'B2' };
  // 8 sheets, none with a due date; 3 Harjuta days in 30
  const assignments = Array.from({ length: 8 }, (_, i) => ({ id: `s${i}`, status: i < 2 ? 'done' : 'in_progress', assignedAt: `${daysAgo(3 + i)}T10:00:00Z`, completedAt: i < 2 ? `${daysAgo(2)}T10:00:00Z` : null }));
  const practice = { learnDays: [daysAgo(2), daysAgo(9), daysAgo(20)] };
  const summary = summaryOf({ grammar: [40, 6], reading: [42, 6], attendance: [100, 8], homework: [23, null] });
  const b = buildBrainSummary({ summary, student, lessons: regular, assignments, practice, now });
  const reg = lamp(b, 'regularity');
  it('the lamp is named Harjuta and says homework is not measured', () => {
    expect(reg.said).toBe('Harjuta');
    expect(reg.valueNote).toBe('ainult Harjuta päevad');
    expect(reg.facts.find((f) => f.label === 'kodutööd').value).toBe('tähtajata — ei mõõdeta');
  });
  it('the hero and the step never call homework the weak spot', () => {
    expect(b.hero.sentence).not.toMatch(/kodune töö|kodutöö/i);
    expect(b.hero.sentence).toMatch(/Pidurdab Harjuta/);
    expect(JSON.stringify(b.steps)).not.toMatch(/Kodune töö on nõrgim|kodutöö ja Harjuta päevade/);
    expect(b.steps[0].title).toMatch(/Harjuta päevade kohta/);
  });
});

describe('N4 — a thin picture still shows the next lesson and the check; thin is the same for admin and teacher', () => {
  const student = { id: 'n4', name: 'Jaan Kask', level: 'B1', targetLevel: 'B2' };
  const lessons = [heldOn(14, 'b1b2-001'), heldOn(7, 'b1b2-002')];
  const occurrences = [{ occurrenceDate: inDays(2), time: '15:00' }, { occurrenceDate: inDays(9), time: '15:00' }, { occurrenceDate: inDays(16), time: '15:00' }];
  // speaking (worksheets / lesson analysis) and grammar firm; 3 recordings → the admin's speech level is esialgne
  const summary = summaryOf({ speaking: [50, 6], grammar: [45, 6], attendance: [100, 2] });
  const recordings = speechBoundaryRecordings(3.1, { count: 3, at: now - DAY });
  const admin = buildBrainSummary({ summary, student, lessons, recordings, curriculum, occurrences, isAdmin: true, now });
  const teacher = buildBrainSummary({ summary, student, lessons, recordings, curriculum, occurrences, isAdmin: false, now });
  it('admin and teacher agree on thin', () => {
    expect(admin.thin).toBe(teacher.thin);
    expect(admin.thin).toBe(false);
  });
  it('a thin learner gets „Järgmine tund” with the date and „Kontroll”, no Harjuta plan', () => {
    const thin = buildBrainSummary({ summary: summaryOf({ attendance: [100, 2] }), student, lessons, curriculum, occurrences, isAdmin: true, now });
    expect(thin.thin).toBe(true);
    expect(thin.steps.map((s) => s.key)).toEqual(['lesson', 'check']);
    expect(thin.steps[0].kicker).toMatch(/^Järgmine tund · /);
    expect(thin.steps[0].title).toBe('„B2 tund 3”');
    expect(thin.steps[1].kicker).toBe(`Kontroll · 2 tunni pärast (≈ ${inDays(16).slice(8, 10)}.${inDays(16).slice(5, 7)})`);
  });
});

describe('N5 — one language lamp: an absolute caption; a fall of ≥ 15 points goes to the hero', () => {
  const student = { id: 'n5', name: 'Mari Tamm', level: 'B1', targetLevel: 'B2' };
  const b = buildBrainSummary({ summary: summaryOf({ grammar: [40, 6, -24], attendance: [100, 8] }), student, lessons: regular, now });
  it('„40 % teest sihini — võrrelda pole veel millegagi”', () => {
    expect(lamp(b, 'grammar').caption).toBe('40 % teest sihini — võrrelda pole veel millegagi');
    expect(lamp(b, 'grammar').stateLabel).toBe('ainus mõõdetud');
  });
  it('the fall is said in the hero', () => {
    expect(b.hero.sentence).toMatch(/grammatika langes 24 punkti kuuga/i);
  });
});

describe('N6 — writing is a fact of „Grammatika ja täpsus” and may brake, without a lamp of its own', () => {
  const student = { id: 'n6', name: 'Jaan Kask', level: 'A2', targetLevel: 'B1' };
  const b = buildBrainSummary({ summary: summaryOf({ writing: [6, null], grammar: [40, 6], reading: [42, 6], attendance: [100, 8] }), student, lessons: regular, now });
  it('five lamps, writing inside grammar', () => {
    expect(b.lamps).toHaveLength(5);
    expect(lamp(b, 'grammar').facts).toContainEqual({ label: 'kirjutamine', value: '6 % õigeid' });
  });
  it('writing 6 % brakes', () => {
    expect(b.hero.sentence).toMatch(/[Pp]idurdab kirjutamine/);
    expect(b.steps[0].title).toMatch(/kirjutamisülesanne/);
  });
});

describe('N7 — two sentences, „Harjutuses kordame”', () => {
  it('no comma splice, no „Harjutas kordab”', () => {
    const student = { id: 'n7', name: 'Mari Tamm', level: 'B1', targetLevel: 'B2' };
    const review = [{ kind: 'word', id: 'w1', label: 'retsept' }];
    const b = buildBrainSummary({ summary: summaryOf({ grammar: [40, 6], reading: [42, 6], attendance: [100, 8], homework: [20, 6] }, { review }), student, lessons: regular,
      assignments: Array.from({ length: 6 }, (_, i) => ({ id: `h${i}`, dueDate: daysAgo(3 + i * 4), status: i ? 'assigned' : 'done', completedAt: i ? null : `${daysAgo(4)}T10:00:00Z` })), now });
    expect(b.hero.sentence).toMatch(/Järgmises tunnis lepi kokku kodutöö ja Harjuta päevad\. Harjutuses kordame 1 asja toimunud tundidest\./);
    expect(b.hero.sentence).not.toMatch(/Harjutas kordab|päevad, Harjut/);
  });
});

describe('N8 — sheet instructions are not error types', () => {
  it('„Paranda vead.” and „jah → ei.” are dropped; a real task stays', () => {
    const sheet = (id, errorLog) => ({ id, status: 'done', completedAt: `${daysAgo(2)}T10:00:00Z`, errorLog });
    const assignments = [
      sheet('a', [{ blockLabel: 'Paranda vead.', given: 'x', correct: 'y' }, { blockLabel: 'jah → ei.', given: 'jah', correct: 'ei' }, { blockLabel: 'Paranda vead.', given: 'a', correct: 'b' }]),
      sheet('b', [{ blockLabel: 'jah → ei.', given: 'jah', correct: 'ei' }, { blockLabel: 'Täida lüngad', given: 'maja', correct: 'majas' }, { blockLabel: 'Täida lüngad', given: 'kool', correct: 'koolis' }]),
    ];
    const labels = recurringMistakes({ assignments, since: daysAgo(30) }).map((m) => m.label);
    expect(labels.join(' ')).not.toMatch(/Paranda vead|jah → ei/);
    expect(isInstruction('Paranda vead.')).toBe(true);
    expect(isInstruction('jah → ei')).toBe(true);
    expect(isInstruction('Täida lüngad')).toBe(false);
  });
});

describe('N9 — the time estimate: ≥ 3 full months, smoothed, a season range', () => {
  const end = (y, m) => Date.UTC(y, m + 1, 1) - 1;
  it('39 days of data (Oct, Nov full + 9 Dec) → no date', () => {
    const months = [{ at: end(2026, 9), score: 3.21 }, { at: end(2026, 10), score: 3.27 }, { at: now, score: 3.33, current: true }];
    expect(etaRange(months, 3.33, 4, now)).toBeNull();
  });
  it('three full months rising 0,1 a month → a season range, not one month', () => {
    const months = [{ at: end(2026, 8), score: 3.0 }, { at: end(2026, 9), score: 3.1 }, { at: end(2026, 10), score: 3.2 }, { at: now, score: 3.25, current: true }];
    const r = etaRange(months, 3.25, 4, now);
    expect(r.text).toMatch(/^(talv|kevad|suvi|sügis)/);
    expect(r.text).not.toMatch(/jaanuar|juuli|november/);
    expect(r.to === null || r.to > r.from).toBe(true);
  });
  it('one noisy middle month does not set the slope: smoothed over 3 points', () => {
    const flat = [{ at: end(2026, 8), score: 3.0 }, { at: end(2026, 9), score: 3.3 }, { at: end(2026, 10), score: 3.02 }];
    expect(etaRange(flat, 3.02, 4, now)).toBeNull();
  });
});

describe('N10 — small things', () => {
  const student = { id: 'n10', name: 'Mari Tamm', level: 'B1', targetLevel: 'B2' };
  it('Sõnavara 0 % from 1–2 sources → „—”', () => {
    const b = buildBrainSummary({ summary: summaryOf({ vocabulary: [0, 1], grammar: [40, 6], reading: [42, 6], attendance: [100, 8] }), student, lessons: regular, now });
    expect(lamp(b, 'vocabulary')).toMatchObject({ value: '—', stateLabel: 'esialgne' });
  });
  it('a check held in the journal without a graded sheet → „tulemust pole salvestatud”', () => {
    const lessons = [heldOn(20, 'b1b2-004'), heldOn(15, 'b1b2-005'), heldOn(8, 'b1b2-006'), heldOn(2, 'b1b2-007')];
    const b = buildBrainSummary({ summary: summaryOf({ grammar: [40, 6], reading: [42, 6], attendance: [100, 8] }), student, lessons, curriculum, now });
    const check = b.steps.find((s) => s.key === 'check');
    expect(check.text).toMatch(/Varasema kontrolli tulemust pole salvestatud\./);
  });
  it('card A1, speech B1 → „kontrolli kaarti” for the admin only', () => {
    const card = { ...student, level: 'A1', targetLevel: 'B1' };
    const recordings = speechBoundaryRecordings(3.1, { count: 4, at: now - DAY });
    const summary = summaryOf({ grammar: [40, 6], reading: [42, 6], attendance: [100, 8] });
    const admin = buildBrainSummary({ summary, student: card, lessons: regular, recordings, isAdmin: true, now });
    expect(admin.unknown[0]).toMatchObject({ title: 'Kaart', text: expect.stringMatching(/^Kaardil A1, kõnes B1.* — kontrolli kaarti\./) });
    const teacher = buildBrainSummary({ summary, student: card, lessons: regular, recordings, isAdmin: false, now });
    expect(JSON.stringify(teacher)).not.toMatch(/kõnes B1/);
  });
  it('no Harjuta account → „Harjuta konto puudub”, no „lepi kokku Harjuta päevad”', () => {
    const b = buildBrainSummary({ summary: summaryOf({ grammar: [40, 6], reading: [42, 6], attendance: [100, 8] }), student, lessons: regular, hasAccount: false, practice: null, now });
    expect(lamp(b, 'regularity').facts.find((f) => f.label === 'viimane Harjuta päev').value).toBe('Harjuta konto puudub');
    expect(b.unknown.map((u) => u.title)).toContain('Harjuta');
    expect(JSON.stringify(b)).not.toMatch(/lepi kokku[^"]*Harjuta päevad|Harjuta päevade kohta/);
  });
  it('data on 2 of the 4 language directions → overall „keskmine”, not „kindel”', () => {
    const b = buildBrainSummary({ summary: summaryOf({ grammar: [40, 8], reading: [42, 8], attendance: [100, 8] }), student, lessons: regular, now });
    expect(b.hero.confidence.level).toBe('keskmine');
    expect(b.hero.confidence.note).toMatch(/andmed 2 keelesuunast 4-st/);
  });
  it('the teacher\'s certainty text does not name „Kõne tase”', () => {
    const summary = summaryOf({ grammar: [40, 8], reading: [42, 8], attendance: [100, 8] });
    expect(buildBrainSummary({ summary, student, lessons: regular, isAdmin: false, now }).certainty).not.toMatch(/kõne tase/i);
    expect(buildBrainSummary({ summary, student, lessons: regular, isAdmin: true, now }).certainty).toMatch(/kõne tasemel/);
  });
});

describe('the whole chain on the real shape (buildStudentSummary → buildBrainSummary)', () => {
  it('runs with the N1 learner without NaN or undefined', () => {
    const student = { id: 'nx', name: 'Mari Tamm', level: 'B1', targetLevel: 'B2' };
    const lessons = [heldOn(70, 'a2b1-087'), heldOn(19, 'b1b2-016'), heldOn(8, 'b1b2-017')];
    const summary = buildStudentSummary({ student, lessons, course: { curriculum }, now });
    const b = buildBrainSummary({ summary, student, lessons, curriculum, hasAccount: false, now });
    expect(JSON.stringify(b)).not.toMatch(/NaN|undefined/);
    expect(summary.course.courseTitle).not.toMatch(/^B1$/);
  });
});
