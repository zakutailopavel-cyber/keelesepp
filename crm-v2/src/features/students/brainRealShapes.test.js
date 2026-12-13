// „Õpilase aju” on the SHAPE of the production data (kontrollija 2026-12-09, office log 20261209-1809-kontrollija):
// users.practice with learnDays + old days, a b2 course with the side modules 21–22 at the end of the list, a card with
// two subjects, a card whose course differs from the lessons held. Every learner here is invented (public repo).
import { describe, expect, it } from 'vitest';
import { buildBrainSummary, courseAhead } from './brainSummary.js';
import { forSubject, studentForSubject, summarySubject, workSubject } from './kokkuvoteSubject.js';
import { buildStudentSummary, courseSummary, isSpineLesson } from './studentSummary.js';

const now = Date.parse('2026-12-09T12:00:00Z');
const DAY = 864e5;
const daysAgo = (n) => new Date(now - n * DAY).toISOString().slice(0, 10);
const pad = (n) => String(n).padStart(3, '0');

// B2 course (B1→B2) as Õppevara lists it: 20 main modules × 5 lessons (b1b2-001 …), then the side modules
// „Käänete kordamine” (module 21, b1b2-k01 …) and „Suuline osa” (module 22, b1b2-s01 …) at the END
function b2Course() {
  const main = Array.from({ length: 20 }, (_, m) => [1, 2, 3, 4, 5].map((k) => {
    const n = m * 5 + k;
    return { id: `b1b2-${pad(n)}`, title: `Teema ${m + 1}.${k}`, level: 'B2', subject: 'Eesti keel', roadmapModuleTitle: `Moodul ${m + 1}`, roadmapModuleNumber: m + 1, roadmapLessonNumber: n, roadmapKind: k === 5 ? 'assessment' : 'lesson' };
  })).flat();
  const side = (prefix, title, number, count) => Array.from({ length: count }, (_, i) => ({ id: `b1b2-${prefix}${String(i + 1).padStart(2, '0')}`, title: `${title} ${i + 1}`, level: 'B2', subject: 'Eesti keel', roadmapModuleTitle: title, roadmapModuleNumber: number, roadmapLessonNumber: 200 + number * 10 + i, roadmapKind: 'lesson' }));
  return [...main, ...side('k', 'Käänete kordamine', 21, 6), ...side('s', 'Suuline osa', 22, 8)];
}
// A2→B1 course (a2b1-…, level B1), 4 modules × 5
const b1Course = () => Array.from({ length: 20 }, (_, i) => ({ id: `a2b1-${pad(i + 1)}`, title: `B1 tund ${i + 1}`, level: 'B1', subject: 'Eesti keel', roadmapModuleTitle: `B1 moodul ${Math.floor(i / 5) + 1}`, roadmapModuleNumber: Math.floor(i / 5) + 1, roadmapLessonNumber: i + 1, roadmapKind: (i + 1) % 5 === 0 ? 'assessment' : 'lesson' }));
const enCourse = () => Array.from({ length: 5 }, (_, i) => ({ id: `en-a2-${pad(i + 1)}`, title: `Unit ${i + 1}`, level: 'English A2', subject: 'Inglise keel', roadmapModuleTitle: 'Unit block', roadmapModuleNumber: 1, roadmapLessonNumber: i + 1, roadmapKind: 'theme' }));

const held = (ago, topicLessonId, extra = {}) => ({ id: `l${ago}`, date: daysAgo(ago), status: 'Toimunud', topic: topicLessonId, topicLessonId, ...extra });

describe('B1 — Harjuta activity is practice.learnDays, not practice.days („Minu vead”)', () => {
  const student = { id: 'x1', name: 'Mari Tamm', level: 'B1', targetLevel: 'B2' };
  const lessons = [held(2, 'b1b2-003'), held(9, 'b1b2-002'), held(16, 'b1b2-001')];
  // production shape: 13 learnDays incl. today; one old „Minu vead” day 35 days ago
  const practice = { learnDays: [0, 1, 2, 4, 6, 8, 10, 12, 15, 18, 21, 24, 27].map(daysAgo), days: [daysAgo(35)] };
  const summary = buildStudentSummary({ student, lessons, harjuta: { days: practice.learnDays }, course: { curriculum: b2Course() }, now });
  const brain = buildBrainSummary({ summary, student, lessons, practice, curriculum: b2Course(), now });
  const regularity = brain.lamps.find((l) => l.key === 'regularity');

  it('„viimane Harjuta päev” = today, not 35 days ago', () => {
    expect(regularity.facts.find((f) => f.label === 'viimane Harjuta päev').value).toBe('täna');
  });
  it('the homework + Harjuta criterion counts the learnDays', () => {
    expect(summary.criteria.find((c) => c.key === 'homework').basis).toMatch(/Harjuta 13 päeva \/ 30 p/);
  });
  it('the weekly activity line sees Harjuta days', () => {
    expect(regularity.series.reduce((n, x) => n + x, 0)).toBeGreaterThanOrEqual(13);
  });
  it('a practice with only the old days key counts as no Harjuta', () => {
    const old = buildBrainSummary({ summary, student, lessons, practice: { days: [daysAgo(1)] }, curriculum: b2Course(), now });
    expect(old.lamps.find((l) => l.key === 'regularity').facts.find((f) => f.label === 'viimane Harjuta päev').value).toBe('pole veel');
  });
});

describe('B3 — a card with two subjects: works, recordings and words of the chosen subject only', () => {
  const student = { id: 'x2', name: 'Jaan Kask', subject: 'Eesti keel', level: 'A2', targetLevel: 'B1',
    enrollments: [{ subject: 'Eesti keel', level: 'A2', targetLevel: 'B1', teacherUid: 't-et' }, { subject: 'Inglise keel', level: 'A2', targetLevel: 'B1', teacherUid: 't-en' }] };
  const curriculum = [...b1Course(), ...enCourse()];
  // homework.js writes the card's MAIN subject on every sheet: the English sheets say „Eesti keel” too
  const sheet = (id, lessonId, extra = {}) => ({ id, lessonId, subject: 'Eesti keel', status: 'done', completedAt: `${daysAgo(3)}T10:00:00Z`, score: { correct: 3, total: 10, pct: 30, perGoal: { g_read: { ok: 3, total: 10 } } }, errorLog: [{ blockLabel: 'negatives and questions', given: 'he not go', correct: "he doesn't go" }], ...extra });
  const assignments = [sheet('a1', 'en-a2-001'), sheet('a2', 'en-a2-002'), sheet('a3', 'a2b1-001', { errorLog: [{ blockLabel: 'Osastav', given: 'kaks kass', correct: 'kaks kassi' }] }), sheet('a4', '', { assignedBy: 't-en', title: 'Own English sheet' })];
  const recordings = [{ id: 'r-en', invitationId: 'inv-en', language: 'en', status: 'done', startedAt: `${daysAgo(2)}T09:00:00Z` }, { id: 'r-et', invitationId: 'inv-et', language: 'et', status: 'done', startedAt: `${daysAgo(4)}T09:00:00Z` }];
  const words = [{ id: 'w-en', word: 'although', invitationId: 'inv-en', box: 0, reviews: 1 }, { id: 'w-et', word: 'retsept', invitationId: 'inv-et', box: 0, reviews: 1 }, { id: 'w-own', word: 'õun', invitationId: '', box: 0, reviews: 1 }];
  const practice = { learnDays: [daysAgo(1)] };

  it('a sheet\'s subject comes from its Õppevara lesson / en- id / teacher, not from the stored main subject', () => {
    const byId = new Map(curriculum.map((c) => [c.id, c]));
    expect(workSubject(assignments[0], { student, curriculumById: byId })).toBe('Inglise keel');
    expect(workSubject(assignments[2], { student, curriculumById: byId })).toBe('Eesti keel');
    expect(workSubject(assignments[3], { student, curriculumById: byId })).toBe('Inglise keel');
  });
  it('Eesti keel: no English sheets, no English recording, no English word; Harjuta stays', () => {
    const et = forSubject({ subject: 'Eesti keel', student, assignments, recordings, words, practice, curriculum });
    expect(et.assignments.map((a) => a.id)).toEqual(['a3']);
    expect(et.recordings.map((r) => r.id)).toEqual(['r-et']);
    expect(et.words.map((w) => w.id)).toEqual(['w-et', 'w-own']);
    expect(et.practice).toBe(practice);
  });
  it('Inglise keel: only English works and recordings; no Harjuta (it is Estonian only)', () => {
    const en = forSubject({ subject: 'Inglise keel', student, assignments, recordings, words, practice, curriculum });
    expect(en.assignments.map((a) => a.id)).toEqual(['a1', 'a2', 'a4']);
    expect(en.recordings.map((r) => r.id)).toEqual(['r-en']);
    expect(en.words.map((w) => w.id)).toEqual(['w-en']);
    expect(en.practice).toBeNull();
  });
  it('the mistakes of the Estonian summary have no English sheet tasks', () => {
    const et = forSubject({ subject: 'Eesti keel', student, assignments, recordings, words, practice, curriculum });
    const s = buildStudentSummary({ student: studentForSubject(student, 'Eesti keel'), lessons: [], assignments: et.assignments, now });
    expect(s.mistakes.map((m) => m.label).join(' ')).not.toMatch(/negatives/);
  });
  it('„all” on a card with two subjects means its main subject; one subject → as is', () => {
    expect(summarySubject(student, '')).toBe('Eesti keel');
    expect(summarySubject(student, 'inglise keel')).toBe('Inglise keel');
    expect(summarySubject({ subject: 'Eesti keel' }, '')).toBe('');
    expect(studentForSubject(student, 'Inglise keel').enrollments).toHaveLength(1);
  });
});

describe('B2 — the next lesson is on the main line; side modules 21–22 never pull it to the end', () => {
  const student = { id: 'x3', name: 'Mari Tamm', level: 'B1', targetLevel: 'B2' };
  const curriculum = b2Course();

  it('side lessons are told apart by their id', () => {
    expect(isSpineLesson({ id: 'b1b2-006' })).toBe(true);
    expect(isSpineLesson({ id: 'b1b2-k04' })).toBe(false);
    expect(isSpineLesson({ id: 'a2b1-s03' })).toBe(false);
    expect(isSpineLesson({ id: 'a2b1-ee1-l' })).toBe(false);
    expect(isSpineLesson({ id: 'a2-kt01' })).toBe(false);
  });
  it('one held „Suuline osa” lesson (newest) → still the next main-line lesson', () => {
    const lessons = [held(1, 'b1b2-s01'), held(4, 'b1b2-006'), held(8, 'b1b2-005'), held(11, 'b1b2-004')];
    const ahead = courseAhead({ student, curriculum, lessons });
    expect(ahead.next.id).toBe('b1b2-007');
    expect(ahead.next.module).toBe(2);
    expect(ahead.check.id).toBe('b1b2-010');
  });
  it('„Kursuse tee” agrees: current module = the newest held main-line module; 20 modules, side ones apart', () => {
    const lessons = [held(1, 'b1b2-s01'), held(4, 'b1b2-006'), held(8, 'b1b2-005')];
    const c = courseSummary({ student, curriculum, lessons });
    expect(c.modulesTotal).toBe(20);
    expect(c.currentModule.title).toBe('Moodul 2');
    expect(c.sideModules).toEqual([{ key: expect.any(String), title: 'Suuline osa', done: 1, total: 8 }]);
  });
  it('one lesson held far ahead long ago does not move the next lesson when the newest are back on the line', () => {
    const lessons = [held(40, 'b1b2-078'), held(3, 'b1b2-015'), held(7, 'b1b2-014'), held(10, 'b1b2-013')];
    expect(courseAhead({ student, curriculum, lessons }).next.id).toBe('b1b2-016');
  });
});

describe('B6 — the course is the one most held lessons belong to', () => {
  // the card still says A2 → B1, the teacher holds B1 → B2 lessons
  const student = { id: 'x4', name: 'Jaan Kask', level: 'A2', targetLevel: 'B1' };
  const curriculum = [...b1Course(), ...b2Course()];
  const lessons = Array.from({ length: 11 }, (_, i) => held(40 - i * 3, `b1b2-${pad(i + 1)}`));

  it('course B2 from the lessons, marked as different from the card (B1)', () => {
    const c = courseSummary({ student, curriculum, lessons });
    expect(c.courseTitle).toBe('B2');
    expect(c.mismatch).toBe(true);
    expect(c.cardCourse).toBe('B1');
    expect(c.modulesDone).toBe(2);
  });
  it('the next lesson continues the B2 lessons, not „B1 tund 1”', () => {
    const ahead = courseAhead({ student, curriculum, lessons });
    expect(ahead.next.id).toBe('b1b2-012');
    expect(ahead.mismatch).toBe(true);
  });
  it('the brain says it under the goal and in the step', () => {
    const assignments = [];
    const summary = buildStudentSummary({ student, lessons, assignments, course: { curriculum }, now });
    const brain = buildBrainSummary({ summary, student, lessons, assignments, curriculum, now });
    // lessons only, no sheets: a thin picture — the mark is in the line under it
    expect(brain.thin).toBe(true);
    expect(brain.hero.sub).toMatch(/Kursus tundide järgi: B2 \(kaardi järgi B1\)/);
  });
  it('no held course lessons → the card\'s course, no mark', () => {
    const c = courseSummary({ student, curriculum, lessons: [] });
    expect(c.courseTitle).toBe('B1');
    expect(c.mismatch).toBe(false);
  });
});

describe('B9 — Regularity: one 30-day window for the number, the facts and the trend', () => {
  const student = { id: 'x5', name: 'Mari Tamm', level: 'B1', targetLevel: 'B2' };
  // 30 days: 7 held of 11; 30–60 days ago: all held (the verdict's 60-day number would be higher)
  const lessons = [
    ...[1, 4, 8, 11, 15, 18, 22].map((d) => held(d, '')), ...[2, 6, 13, 25].map((d) => ({ id: `a${d}`, date: daysAgo(d), status: 'Puudus' })),
    ...[32, 36, 40, 44, 48, 52].map((d) => held(d, '')),
  ];
  // homework: 1 of 8 done in 30 days
  const assignments = Array.from({ length: 8 }, (_, i) => ({ id: `h${i}`, dueDate: daysAgo(3 + i * 3), status: i === 0 ? 'done' : 'assigned', completedAt: i === 0 ? `${daysAgo(4)}T10:00:00Z` : null }));
  const summary = buildStudentSummary({ student, lessons, assignments, now });
  const brain = buildBrainSummary({ summary, student, lessons, assignments, now });
  const lamp = brain.lamps.find((l) => l.key === 'regularity');
  const att = summary.criteria.find((c) => c.key === 'attendance');

  it('the attendance criterion is the 30-day 7 / 11 (64 %), the same as the lamp\'s fact', () => {
    expect(att.pct).toBe(64);
    expect(lamp.facts.find((f) => f.label === 'tunnid').value).toBe('7 / 11 toimus');
  });
  it('the lamp shows the weaker habit (homework 13 %), named and coloured by it', () => {
    expect(lamp.value).toBe('13 %');
    expect(lamp.valueNote).toBe('kodutöö');
    expect(lamp.said).toBe('kodune töö');
    expect(lamp.state).toBe('alarm');
    expect(lamp.facts.find((f) => f.label === 'kodutööd').value).toBe('1 / 8 tehtud');
  });
});
