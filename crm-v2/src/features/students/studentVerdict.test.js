import { describe, expect, it } from 'vitest';
import { HABIT_WINDOW_DAYS, attendanceOf, bandOf, homeworkOf, studentVerdict } from './studentVerdict.js';
import { WINDOW_DAYS, buildStudentSummary } from './studentSummary.js';

const now = Date.parse('2026-12-08T10:00:00Z');
const skill = (key, label, pct, enough = true) => ({ key, label, pct, enough, basis: 'x', trend: null });
const estimate = (rows) => ({ from: 'B1', to: 'B2', skills: rows });

describe('habits', () => {
  it('attendance: held vs absences in the habit window; a cancelled lesson does not count', () => {
    const lessons = [
      { date: '2026-12-01', status: 'Toimunud' }, { date: '2026-11-24', status: 'Toimunud' }, { date: '2026-11-17', status: 'Puudus_p' },
      { date: '2026-11-10', status: 'Tühistatud' }, { date: '2026-08-01', status: 'Puudus_p' },
    ];
    expect(attendanceOf(lessons, now)).toMatchObject({ held: 2, absent: 1, pct: 67, enough: true });
    expect(attendanceOf([], now)).toMatchObject({ pct: null, enough: false });
  });
  it('homework: only sheets whose deadline has passed; done and on time', () => {
    const assignments = [
      { dueDate: '2026-12-01', status: 'done', completedAt: '2026-12-01T18:00:00Z' },
      { dueDate: '2026-11-20', status: 'done', completedAt: '2026-11-28T18:00:00Z' },
      { dueDate: '2026-11-25', status: 'new' },
      { dueDate: '2026-12-10', status: 'new' },
      { status: 'done', completedAt: '2026-12-01' },
    ];
    expect(homeworkOf(assignments, now)).toMatchObject({ given: 3, done: 2, onTime: 1, pct: 67, enough: true });
  });
  it('one habit window for „Õpilase hinnang” and „Kokkuvõte” (SYSTEM_MAP fix 8): a lesson 45 days ago counts in neither', () => {
    expect(WINDOW_DAYS).toBe(HABIT_WINDOW_DAYS);
    const lessons = [
      { date: '2026-12-01', status: 'Toimunud' }, { date: '2026-11-24', status: 'Toimunud' }, { date: '2026-11-17', status: 'Toimunud' },
      { date: '2026-10-24', status: 'Puudus_p' },
    ];
    expect(attendanceOf(lessons, now)).toMatchObject({ held: 3, absent: 0, pct: 100 });
    const summary = buildStudentSummary({ student: { level: 'B1', targetLevel: 'B2' }, lessons, now });
    expect(summary.criteria.find((row) => row.key === 'attendance')).toMatchObject({ pct: 100 });
  });
  it('bands', () => {
    expect(bandOf(90).label).toBe('Väga hea');
    expect(bandOf(30).label).toBe('Vajab tähelepanu');
    expect(bandOf(null)).toBeNull();
  });
});

describe('studentVerdict', () => {
  it('names the skill ahead and the one behind, with a next step', () => {
    const v = studentVerdict({ estimate: estimate([skill('reading', 'Lugemine', 60), skill('grammar', 'Grammatika täpsus', 20), skill('speaking', 'Kõnelemine', 40)]), now });
    expect(v.languageAvg).toBe(40);
    expect(v.strongest.key).toBe('reading');
    expect(v.weakest.key).toBe('grammar');
    expect(v.next).toMatch(/Minu vead/);
    expect(v.tone).toBe('watch');
    expect(v.verdict).toBe('Teekond B1 → B2: keskmiselt 40% läbitud. Ees: lugemine (60%). Maha jääb: grammatika täpsus (20%).');
    expect(v.criteria.find((c) => c.key === 'speaking').standing).toBe('even');
  });
  it('a habit problem comes before the skills', () => {
    const lessons = [{ date: '2026-12-01', status: 'Toimunud' }, { date: '2026-11-24', status: 'Puudus_p' }, { date: '2026-11-17', status: 'Puudus_p' }];
    const v = studentVerdict({ estimate: estimate([skill('reading', 'Lugemine', 60), skill('grammar', 'Grammatika täpsus', 20)]), lessons, now });
    expect(v.weakest.key).toBe('attendance');
    expect(v.tone).toBe('alarm');
    expect(v.verdict).toMatch(/Probleem: kohalolek \(33%\)/);
  });
  it('even skills and good habits: good, raise the difficulty', () => {
    const v = studentVerdict({ estimate: estimate([skill('reading', 'Lugemine', 50), skill('grammar', 'Grammatika täpsus', 45)]), writing: { pct: 88, basis: '2 töölehte' }, now });
    expect(v.tone).toBe('good');
    expect(v.strongest.key).toBe('writing');
    expect(v.weakest).toBeNull();
    expect(v.next).toMatch(/tõsta raskust/);
  });
  it('no data: says so, no criterion claimed', () => {
    const v = studentVerdict({ estimate: estimate([skill('reading', 'Lugemine', null, false)]), now });
    expect(v.tone).toBe('none');
    expect(v.verdict).toMatch(/vähe/);
    expect(v.thin).toContain('lugemine');
  });
  it('only habits known: says the language is not measured yet, no „skills even” claim', () => {
    const lessons = ['2026-12-01', '2026-11-24', '2026-11-17'].map((date) => ({ date, status: 'Toimunud' }));
    const v = studentVerdict({ estimate: estimate([skill('reading', 'Lugemine', null, false)]), lessons, now });
    expect(v.tone).toBe('none');
    expect(v.verdict).toBe('Keeleoskuse kohta andmeid veel pole. Kohalolek: 100% (väga hea).');
    expect(v.next).toMatch(/anna töölehti/);
  });
  it('writing from too few answers is „vähe andmeid”, not a problem', () => {
    const v = studentVerdict({ estimate: estimate([skill('reading', 'Lugemine', 50), skill('grammar', 'Grammatika täpsus', 45)]), writing: { pct: 0, items: 2, basis: '1 tööleht · 2 vastust' }, now });
    expect(v.criteria.find((c) => c.key === 'writing')).toMatchObject({ enough: false });
    expect(v.weakest).toBeNull();
    expect(v.tone).toBe('good');
  });
});

describe('homeworkOf and the learner\'s queue (owner 2026-12-11)', () => {
  it('a sheet still locked under „Järgmisena” does not count against the learner', () => {
    const now = Date.parse('2026-12-11T10:00:00');
    const given = '2026-12-01T09:00:00.000Z';
    const sheet = (id, dueDate, extra = {}) => ({ id, studentId: 's1', status: 'active', answers: {}, assignedAt: given, dueDate, ...extra });
    // four open sheets, all late: the learner sees three („Praegu”), the fourth waits locked
    const list = [sheet('a', '2026-12-07'), sheet('b', '2026-12-08'), sheet('c', '2026-12-09'), sheet('d', '2026-12-10'),
      sheet('e', '2026-12-06', { status: 'done', completedAt: '2026-12-06T10:00:00' })];
    expect(homeworkOf(list, now)).toMatchObject({ given: 4, done: 1 });
  });
});
