import {
  billingCheckRange, markingSplit, monthRange, summarizeUnmarked, unmarkedAuditCheck, unmarkedByTeacher, unmarkedGateState, unmarkedGroupLessons, unmarkedLessons,
} from './unmarkedLessons.js';

// 2026-12-25: group lessons are counted too, and the finance gate („Märkimata tunnid: N”) reads the same list
const today = '2026-11-12'; // a Thursday
const group = (extra = {}) => ({
  id: 'g1', name: 'Grupp A', active: true, teacher: 'Õpetaja A', teacherUid: 't1', students: ['s1', 's2'],
  lessons: [{ id: 'l1', recurring: true, day: 'Tue', startDate: '2026-11-03', time: '15:00', duration: 90, attendance: {} }],
  ...extra,
});
const withLesson = (lesson) => group({ lessons: [{ ...group().lessons[0], ...lesson }] });
const ids = (items) => items.map((item) => item.occurrenceId);

describe('group lessons in „Märkimata tunnid”', () => {
  it('a past planned group lesson without any attendance counts as kind „group”', () => {
    const items = unmarkedLessons({ groups: [group()], today });
    expect(ids(items)).toEqual(['group:g1:l1:2026-11-03', 'group:g1:l1:2026-11-10']);
    expect(items[0]).toMatchObject({ isGroup: true, kind: 'group', studentId: '', studentIds: ['s1', 's2'], teacherUid: 't1', studentName: 'Grupp A' });
    expect(items[0].attendance).toBeUndefined();
    expect(summarizeUnmarked(items)).toMatchObject({ total: 2, group: 2 });
  });
  it('one member marked (attendance map or an attendance record) = the lesson is marked', () => {
    const marked = withLesson({ attendance: { 's2_2026-11-03': { status: 'absent' } } });
    expect(ids(unmarkedLessons({ groups: [marked], today }))).toEqual(['group:g1:l1:2026-11-10']);
    const record = { id: 'r1', groupId: 'g1', groupLessonId: 'l1', occurrenceDate: '2026-11-10', studentId: 's1', status: 'Toimunud' };
    expect(ids(unmarkedLessons({ groups: [group()], lessons: [record], today }))).toEqual(['group:g1:l1:2026-11-03']);
    // an older record without the group ids: same member, teacher and time
    const old = { id: 'r2', studentId: 's1', date: '2026-11-03', time: '15:05', teacherUid: 't1', status: 'Toimunud' };
    expect(ids(unmarkedLessons({ groups: [group()], lessons: [old], today }))).toEqual(['group:g1:l1:2026-11-10']);
  });
  it('a cancelled date, an inactive group, a group without members and today do not count', () => {
    expect(unmarkedLessons({ groups: [withLesson({ excludedDates: ['2026-11-03', '2026-11-10'] })], today })).toEqual([]);
    expect(unmarkedLessons({ groups: [group({ active: false })], today })).toEqual([]);
    expect(unmarkedLessons({ groups: [group({ students: [] })], today })).toEqual([]);
    expect(ids(unmarkedLessons({ groups: [group()], today: '2026-11-10' }))).toEqual(['group:g1:l1:2026-11-03']);
  });
  it('a teacher sees only his own groups; a group without a teacher goes to „Vajab admini”', () => {
    expect(unmarkedLessons({ groups: [group()], today, teacherUid: 't2' })).toEqual([]);
    expect(unmarkedLessons({ groups: [group()], today, teacherUid: 't1' })).toHaveLength(2);
    const split = markingSplit({ groups: [group({ teacherUid: '', teacher: '' })], today });
    expect(split.items).toEqual([]);
    expect(split.adminItems.map((item) => item.reason)).toEqual(['no-teacher', 'no-teacher']);
  });
  it('the pure helper takes the window dates', () => {
    expect(unmarkedGroupLessons({ groups: [group()], dates: ['2026-11-10'] })).toHaveLength(1);
    expect(unmarkedGroupLessons({ groups: [], dates: ['2026-11-10'] })).toEqual([]);
  });
});

describe('the finance gate', () => {
  it('month ranges: the close checks the month, the invoices the month before and the month', () => {
    expect(monthRange('2026-11')).toEqual({ from: '2026-11-01', to: '2026-11-30' });
    expect(monthRange('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' });
    expect(monthRange('bad')).toBeNull();
    expect(billingCheckRange('2027-01')).toEqual({ from: '2026-12-01', to: '2027-01-31' });
    expect(billingCheckRange('2026-12')).toEqual({ from: '2026-11-01', to: '2026-12-31' });
  });
  it('a range checks exactly its days (to is clipped at yesterday)', () => {
    const schedule = [{ id: 'w', studentId: 's9', teacherUid: 't2', teacher: 'Õpetaja B', recurring: true, day: 'Mon', startDate: '2026-10-05', time: '10:00', status: 'Planeeritud' }];
    const october = markingSplit({ schedule, groups: [group()], today, ...monthRange('2026-10') }).items;
    expect(october.map((item) => item.occurrenceDate)).toEqual(['2026-10-05', '2026-10-12', '2026-10-19', '2026-10-26']);
    const november = markingSplit({ schedule, groups: [group()], today, ...monthRange('2026-11') }).items;
    expect(ids(november)).toEqual(['w:2026-11-02', 'group:g1:l1:2026-11-03', 'w:2026-11-09', 'group:g1:l1:2026-11-10']);
  });
  it('per teacher: most first, group lessons and the oldest day', () => {
    const items = [
      { teacherUid: 't1', teacher: 'Õpetaja A', occurrenceDate: '2026-11-10', kind: 'group' },
      { teacherUid: 't2', teacher: 'Õpetaja B', occurrenceDate: '2026-11-09', kind: 'teacher' },
      { teacherUid: 't2', teacher: 'Õpetaja B', occurrenceDate: '2026-11-02', kind: 'evidence' },
    ];
    expect(unmarkedByTeacher(items)).toEqual([
      { teacherUid: 't2', teacher: 'Õpetaja B', count: 2, group: 0, oldest: '2026-11-02' },
      { teacherUid: 't1', teacher: 'Õpetaja A', count: 1, group: 1, oldest: '2026-11-10' },
    ]);
  });
  it('goes on with 0, or with „… ikkagi” and a reason of at least 5 characters; a failed check needs the reason too', () => {
    expect(unmarkedGateState({ loading: true })).toEqual({ ok: false, needsReason: false });
    expect(unmarkedGateState({ total: 0 })).toEqual({ ok: true, needsReason: false });
    expect(unmarkedGateState({ total: 2 })).toEqual({ ok: false, needsReason: true });
    expect(unmarkedGateState({ total: 2, force: true, reason: 'abc ' })).toMatchObject({ ok: false });
    expect(unmarkedGateState({ total: 2, force: true, reason: 'puhkus' })).toMatchObject({ ok: true });
    expect(unmarkedGateState({ error: 'x', force: true, reason: 'puhkus' })).toMatchObject({ ok: true, needsReason: true });
  });
  it('the audit check carries counts and teachers, the reason only when it was used', () => {
    const byTeacher = [{ teacherUid: 't1', teacher: 'Õpetaja A', count: 3, group: 1, oldest: '2026-11-03' }];
    expect(unmarkedAuditCheck({ total: 3, byTeacher, from: '2026-11-01', to: '2026-11-30', force: true, reason: '  puhkus  ' })).toEqual({
      count: 3, groupCount: 1, from: '2026-11-01', to: '2026-11-30', checkFailed: false,
      teachers: [{ teacherUid: 't1', teacher: 'Õpetaja A', count: 3 }], override: true, overrideReason: 'puhkus',
    });
    expect(unmarkedAuditCheck({ total: 0, force: true, reason: 'x' })).toMatchObject({ count: 0, override: false, overrideReason: '' });
  });
});
