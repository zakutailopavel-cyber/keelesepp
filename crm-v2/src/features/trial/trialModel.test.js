import { describe, expect, it } from 'vitest';
import { COURSE_LOADERS } from '../worksheet-generator/admin/course/courseLoaders.js';
import { loadCoursePool, loadStudentPractice, practiceCourseFor } from '../practice/studentPractice.js';
import {
  filterRows, isTrialLessonId, newTrialLearner, sortRows, TRIAL_TRACKS, trialHeldLessons, trialLessonResult, trialPath,
  trialPracticeStudent, trialRow, trialUserProfile, trialVisible,
} from './trialModel.js';
import { loadTrialPool, loadTrialPractice } from './trialPractice.js';

const NOW = Date.parse('2030-01-20T12:00:00Z');
const daysAgo = (n) => new Date(NOW - n * 86400000).toISOString();
const done = (ids) => Object.fromEntries(ids.map((id) => [id, { at: daysAgo(1), pct: 80 }]));
const ADMIN = { roles: ['admin'] };
const TRIAL = { roles: ['trial'] };
const STUDENT = { roles: ['student'] };

describe('trial accounts and learner docs', () => {
  it('the users profile has exactly the fields the rules allow, never an approval wait', () => {
    const p = trialUserProfile({ displayName: ' Anna ', email: 'Anna@Example.com', acceptedTerms: true, termsVersion: '2025-08-10' }, new Date('2030-01-10T10:00:00Z'));
    expect(p).toEqual({ role: 'trial', displayName: 'Anna', email: 'anna@example.com', createdAt: '2030-01-10', termsAcceptedAt: '2030-01-10T10:00:00.000Z', termsVersion: '2025-08-10' });
    expect(() => trialUserProfile({ displayName: 'A', email: 'a@b.c' })).toThrow(/tingimustega/);
  });

  it('a new learner starts on A2 or B1 with 0 conversations; unknown values fall back', () => {
    const t = newTrialLearner({ uid: 'u1', name: 'Anna', track: 'c1', lang: 'xx', goal: 'too' }, new Date(NOW));
    expect(t).toMatchObject({ uid: 'u1', track: 'a2', lang: 'ru', goal: 'too', done: {}, talksUsed: 0 });
    expect(Object.keys(t).sort()).toEqual(['createdAt', 'done', 'goal', 'lang', 'lastActiveAt', 'name', 'talksUsed', 'track', 'uid']);
  });

  it('only lessons 1–5 of the two module-1s are trial lessons (the rules use the same list)', () => {
    expect(['a2-001', 'a2-005', 'a2b1-003', 'a2-006', 'a2b1-006', 'b1b2-001'].map(isTrialLessonId)).toEqual([true, true, true, false, false, false]);
  });

  it('a lesson is done when Avasta and Harjuta are submitted; the path goes one lesson at a time, module 2 locked', () => {
    const sheets = { 'a2-001_discover': { status: 'done', score: { pct: 70 } }, 'a2-001_practice': { status: 'done', score: { pct: 90 } }, 'a2-002_discover': { status: 'in_progress' } };
    expect(trialLessonResult('a2-001', sheets)).toMatchObject({ done: true, pct: 80 });
    expect(trialLessonResult('a2-002', sheets)).toMatchObject({ done: false, pct: null });
    const path = trialPath({ track: 'a2', done: done(['a2-001', 'a2-002']) });
    expect(path.lessons.map((l) => l.state)).toEqual(['done', 'done', 'next', 'later', 'later']);
    expect(path).toMatchObject({ done: 2, total: 5, complete: false, locked: TRIAL_TRACKS.a2.next });
    expect(path.next.id).toBe('a2-003');
  });
});

describe('Harjuta for the trial: completed trial lessons count as held', () => {
  it('maps the trial to the practice engine\'s learner and held lessons — only its own module 1', () => {
    expect(practiceCourseFor(trialPracticeStudent({ track: 'a2' }))).toBe('a2');
    expect(practiceCourseFor(trialPracticeStudent({ track: 'b1' }))).toBe('b1');
    const held = trialHeldLessons({ track: 'a2', done: { ...done(['a2-001', 'a2-002']), 'a2b1-001': { at: daysAgo(1) }, 'a2-006': { at: daysAgo(1) } } });
    expect(held.map((l) => l.topicLessonId)).toEqual(['a2-001', 'a2-002']);
    expect(held.every((l) => l.status === 'Toimunud')).toBe(true);
  });

  it('the pool has only the completed lessons, never a later one; nothing completed → nothing', async () => {
    const trial = { uid: 'u1', track: 'a2', done: done(['a2-001', 'a2-002']) };
    const { course, pool } = await loadTrialPool({ trial, user: TRIAL, loaders: COURSE_LOADERS });
    expect(course).toBe('a2');
    expect(pool.length).toBeGreaterThan(0);
    expect([...new Set(pool.map((item) => item.lessonId))].every((id) => ['a2-001', 'a2-002'].includes(id))).toBe(true);
    expect((await loadTrialPool({ trial: { uid: 'u1', track: 'a2', done: {} }, user: TRIAL, loaders: COURSE_LOADERS })).pool).toEqual([]);
  });

  it('a practice lesson comes out of the completed B1 lessons', async () => {
    const trial = { uid: 'u2', track: 'b1', done: done(['a2b1-001', 'a2b1-002', 'a2b1-003']) };
    const out = await loadTrialPractice({ trial, user: TRIAL, loaders: COURSE_LOADERS, seed: 't', loadMeanings: async () => ({}), loadScenes: async () => ({ visualsFor: () => [], visualSrc: () => '' }) });
    expect(out.course).toBe('b1');
    expect(out.items.length).toBeGreaterThan(0);
    expect(out.items.filter((item) => item.course).every((item) => ['a2b1-001', 'a2b1-002', 'a2b1-003'].includes(item.lessonId))).toBe(true);
  });

  it('behind the flag: a non-trial account gets nothing while the trial is closed', async () => {
    const trial = { uid: 'u1', track: 'a2', done: done(['a2-001']) };
    expect(trialVisible(STUDENT, { open: false })).toBe(false);
    expect(trialVisible(STUDENT, null)).toBe(false);
    expect(trialVisible(ADMIN, { open: false })).toBe(true);
    expect(trialVisible(TRIAL, { open: false })).toBe(true);
    expect(trialVisible(STUDENT, { open: true })).toBe(true);
    expect((await loadTrialPool({ trial, user: STUDENT, flag: { open: false }, loaders: COURSE_LOADERS })).pool).toEqual([]);
    expect((await loadTrialPractice({ trial, user: STUDENT, flag: { open: false }, loaders: COURSE_LOADERS })).items).toEqual([]);
  });

  it('a real student\'s Harjuta is unchanged: the same held lessons give the same pool as before', async () => {
    const student = { level: 'A1', targetLevel: 'A2', subject: 'Eesti keel' };
    const lessons = [{ topicLessonId: 'a2-001', status: 'Toimunud', date: '2030-01-10' }];
    const direct = await loadCoursePool({ student, lessons, loaders: COURSE_LOADERS });
    const viaTrial = await loadTrialPool({ trial: { uid: 'x', track: 'a2', done: { 'a2-001': { at: '2030-01-10' } } }, user: TRIAL, loaders: COURSE_LOADERS });
    expect(viaTrial.pool.map((i) => i.id || i.sentence)).toEqual(direct.pool.map((i) => i.id || i.sentence));
    const none = await loadStudentPractice({ student, lessons: [], loaders: COURSE_LOADERS, loadMeanings: async () => ({}) });
    expect(none.items.filter((item) => item.course)).toEqual([]);
  });
});

describe('admin list „Proovijad”', () => {
  const rows = [
    { uid: 'a', name: 'Õppija 1', track: 'a2', done: done(TRIAL_TRACKS.a2.lessons), talksUsed: 3, goal: 'too', lastActiveAt: daysAgo(0) },
    { uid: 'b', name: 'Õppija 2', track: 'b1', done: done(['a2b1-001', 'a2b1-002', 'a2b1-003']), talksUsed: 1, goal: 'eksam', lastActiveAt: daysAgo(1) },
    { uid: 'c', name: 'Õppija 3', track: 'a2', done: done(['a2-001']), talksUsed: 0, goal: 'igapaev', lastActiveAt: daysAgo(6) },
    { uid: 'd', name: 'Õppija 4', track: 'b1', done: {}, talksUsed: 0, goal: '', lastActiveAt: daysAgo(9), adminState: 'kontakteeritud' },
  ].map((t) => trialRow(t, NOW));

  it('shows module, progress, conversations, goal, last seen and the state as in the mockup', () => {
    expect(rows[0]).toMatchObject({ module: 'A2 · 1', progress: '5 / 5 ✓', talks: '3 / 3', goal: 'Töö', last: 'täna', stateLabel: 'Pakkumine' });
    expect(rows[1]).toMatchObject({ module: 'B1 · 1', progress: '3 / 5', talks: '1 / 3', goal: 'Eksam', last: 'eile', stateLabel: 'Ootab' });
    expect(rows[2]).toMatchObject({ progress: '1 / 5', last: '6 päeva', stale: true, stateLabel: 'Seisab' });
    expect(rows[3]).toMatchObject({ goal: '—', stateLabel: 'Kontakteeritud', stale: true });
  });

  it('filters Kõik / Lõpetanud / Seisab > 5 päeva and sorts newest first', () => {
    expect(filterRows(rows, 'all')).toHaveLength(4);
    expect(filterRows(rows, 'done').map((r) => r.id)).toEqual(['a']);
    expect(filterRows(rows, 'stale').map((r) => r.id)).toEqual(['c', 'd']);
    expect(sortRows([rows[3], rows[0], rows[2]]).map((r) => r.id)).toEqual(['a', 'c', 'd']);
  });
});
