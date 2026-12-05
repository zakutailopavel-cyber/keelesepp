import { beforeEach, describe, expect, it, vi } from 'vitest';

const firestore = vi.hoisted(() => ({
  collection: vi.fn((_db, name) => name),
  doc: vi.fn((...parts) => parts.length === 1 ? { id: 'generated-group', path: `${parts[0]}:generated-group` } : parts.join(':')),
  getDocs: vi.fn(),
  getDoc: vi.fn(),
  runTransaction: vi.fn(),
  batch: { set: vi.fn(), delete: vi.fn(), commit: vi.fn().mockResolvedValue(undefined) },
  writeBatch: vi.fn(),
}));

vi.mock('firebase/firestore', () => firestore);
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: 'firebase-db' }) }));
const lessons = vi.hoisted(() => ({ removeMarkOnServer: vi.fn().mockResolvedValue({ deleted: true }) }));
vi.mock('./lessons.js', () => ({
  lessonHasPackageMovement: (record = {}) => ['consumed', 'needs_attention'].includes(record.packageConsumptionStatus || ''),
  removeMarkOnServer: lessons.removeMarkOnServer,
}));

import { groupsService, normalizeGroup } from './groups.js';

const admin = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };

describe('groupsService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    firestore.writeBatch.mockReturnValue(firestore.batch);
    firestore.runTransaction.mockImplementation(async (_db, callback) => {
      const result = await callback({ set: firestore.batch.set, delete: firestore.batch.delete, get: firestore.getDoc });
      await firestore.batch.commit();
      return result;
    });
  });

  it('normalizes legacy members, lessons and student lesson assignments', () => {
    expect(normalizeGroup('group-1', {
      name: ' A1 õhturühm ',
      students: ['student-1', 'student-1', ''],
      lessons: [{ id: 'lesson-1', day: 'Tue', time: '17:30' }],
      studentLessonMap: { 'student-1': ['lesson-1', 'deleted-lesson'] },
    })).toMatchObject({
      id: 'group-1',
      name: 'A1 õhturühm',
      students: ['student-1'],
      lessons: [expect.objectContaining({ id: 'lesson-1', day: 'Tue', time: '17:30', recurring: true })],
      studentLessonMap: { 'student-1': ['lesson-1'] },
    });
  });

  it('uses one canonical name for legacy teacher spellings', () => {
    expect(normalizeGroup('group-1', { name: 'A1', teacher: 'Jelena' }).teacher).toBe('Elena Zakutailo');
  });

  it('keeps a teacher inside UID scope while supporting legacy teacher names', async () => {
    firestore.getDocs.mockResolvedValue({ docs: [
      { id: 'group-1', data: () => ({ name: 'UID grupp', teacherUid: 'teacher-1', teacher: 'Õpetaja' }) },
      { id: 'group-2', data: () => ({ name: 'Legacy grupp', teacher: 'Õpetaja' }) },
      { id: 'group-3', data: () => ({ name: 'Teine grupp', teacherUid: 'teacher-2', teacher: 'Teine' }) },
    ] });

    await expect(groupsService.list({ teacherUid: 'teacher-1', teacherName: 'Õpetaja' })).resolves.toEqual([
      expect.objectContaining({ id: 'group-2' }),
      expect.objectContaining({ id: 'group-1' }),
    ]);
  });

  it('creates a legacy-compatible group together with an audit event', async () => {
    await expect(groupsService.create({ name: 'A1 õhturühm', teacher: 'Õpetaja', teacherUid: 'teacher-1', subject: 'Eesti keel', level: 'A1' }, admin)).resolves.toMatchObject({
      id: 'generated-group', name: 'A1 õhturühm', students: [], lessons: [], active: true,
    });
    expect(firestore.batch.set).toHaveBeenCalledTimes(2);
    expect(firestore.batch.set.mock.calls[0][1]).toMatchObject({ teacher: 'Õpetaja', teacherUid: 'teacher-1', studentLessonMap: {} });
    expect(firestore.batch.set.mock.calls[1][1]).toMatchObject({ type: 'group.created', byUid: 'admin-1' });
    expect(firestore.batch.commit).toHaveBeenCalledOnce();
  });

  it('atomically updates both group membership and the student card', async () => {
    const group = { id: 'group-1', name: 'A1 õhturühm', students: [], lessons: [{ id: 'lesson-1' }], studentLessonMap: {} };
    firestore.getDoc.mockResolvedValue({ exists: () => true, id: group.id, data: () => group });
    await groupsService.setStudent(group, { id: 'student-1', name: 'Mari' }, true, admin);

    expect(firestore.batch.set).toHaveBeenCalledTimes(3);
    expect(firestore.batch.set.mock.calls[0]).toEqual([
      'firebase-db:groups:group-1',
      expect.objectContaining({ students: ['student-1'], studentLessonMap: { 'student-1': ['lesson-1'] } }),
      { merge: true },
    ]);
    expect(firestore.batch.set.mock.calls[1]).toEqual([
      'firebase-db:students:student-1',
      expect.objectContaining({ group: 'A1 õhturühm' }),
      { merge: true },
    ]);
    expect(firestore.batch.set.mock.calls[2][1]).toMatchObject({ type: 'group.student_added', meta: expect.objectContaining({ studentId: 'student-1' }) });
  });

  it('edits an existing group: new name on the members cards, new teacher from a date, the old teacher keeps the past', async () => {
    const stored = { name: 'Vana nimi', teacher: 'Vana Õpetaja', teacherUid: 'old', subject: 'Eesti keel', level: 'A1', students: ['s1', 's2'], lessons: [{ id: 'l1', day: 'Tue', time: '17:00', startDate: '2026-10-06' }] };
    firestore.getDoc.mockResolvedValue({ exists: () => true, id: 'g1', data: () => stored });
    const result = await groupsService.update({ id: 'g1' }, { name: 'Uus nimi', teacher: 'Uus Õpetaja', teacherUid: 'new', subject: 'Eesti keel', level: 'A2', audience: 'adult', capacity: '10' }, admin, {
      students: [{ id: 's1', group: 'Vana nimi' }, { id: 's2', group: 'Teine grupp' }], teacherFrom: '2026-11-03',
    });
    expect(result).toMatchObject({ name: 'Uus nimi', teacherUid: 'new', level: 'A2', capacity: 10 });
    expect(firestore.batch.set.mock.calls[0]).toEqual(['firebase-db:groups:g1', expect.objectContaining({
      name: 'Uus nimi', teacher: 'Uus Õpetaja', teacherUid: 'new', level: 'A2', audience: 'adult', capacity: 10,
      teacherHistory: [{ teacher: 'Vana Õpetaja', teacherUid: 'old', until: '2026-11-02' }],
    }), { merge: true }]);
    // only the card that carried the old name gets the new one
    expect(firestore.batch.set.mock.calls[1]).toEqual(['firebase-db:students:s1', expect.objectContaining({ group: 'Uus nimi' }), { merge: true }]);
    expect(firestore.batch.set.mock.calls[2][1]).toMatchObject({ type: 'group.updated', meta: expect.objectContaining({ teacherFrom: '2026-11-03', changes: expect.objectContaining({ name: { from: 'Vana nimi', to: 'Uus nimi' } }) }) });
    expect(firestore.batch.set).toHaveBeenCalledTimes(3);
  });

  it('marks an attendance before a teacher change for the teacher of that day', async () => {
    const group = { id: 'g1', name: 'G', teacher: 'Uus', teacherUid: 'new', teacherHistory: [{ teacher: 'Vana', teacherUid: 'old', until: '2026-11-02' }], lessons: [{ id: 'l1', attendance: {}, duration: 90 }] };
    firestore.getDoc.mockResolvedValue({ exists: () => true, id: 'g1', data: () => group });
    await groupsService.setAttendance(group, 'l1', '2026-10-27', 's1', 'coming', admin, 'Mari');
    expect(firestore.batch.set.mock.calls[1][1]).toMatchObject({ teacher: 'Vana', teacherUid: 'old', duration: 90 });
    vi.clearAllMocks();
    firestore.writeBatch.mockReturnValue(firestore.batch);
    await groupsService.setAttendance(group, 'l1', '2026-11-03', 's1', 'coming', admin, 'Mari');
    expect(firestore.batch.set.mock.calls[1][1]).toMatchObject({ teacher: 'Uus', teacherUid: 'new' });
  });

  it('stores the chosen length of a new group lesson', async () => {
    firestore.getDoc.mockResolvedValue({ exists: () => true, id: 'g1', data: () => ({ name: 'G', students: [], lessons: [] }) });
    const lesson = await groupsService.addLesson({ id: 'g1' }, { day: 'Wed', time: '18:00', duration: 90, startDate: '2026-11-04' }, admin);
    expect(lesson).toMatchObject({ day: 'Wed', time: '18:00', duration: 90 });
  });

  it('rejects group mutations outside the administrator role', async () => {
    await expect(groupsService.create({ name: 'Test' }, { uid: 'teacher-1', roles: ['teacher'] })).rejects.toThrow('administraator');
    expect(firestore.batch.commit).not.toHaveBeenCalled();
  });

  it('lets a teacher store occurrence attendance on the legacy group lesson', async () => {
    const group = { id: 'group-1', name: 'A1 õhturühm', lessons: [{ id: 'lesson-1', attendance: {} }] };
    const teacher = { uid: 'teacher-1', displayName: 'Õpetaja', roles: ['teacher'] };
    firestore.getDoc.mockResolvedValue({ exists: () => true, id: group.id, data: () => group });
    await expect(groupsService.setAttendance(group, 'lesson-1', '2026-08-04', 'student-1', 'coming', teacher)).resolves.toMatchObject({
      'student-1_2026-08-04': { status: 'coming', by: 'teacher-1' },
    });
    expect(firestore.batch.set.mock.calls[0][1]).toMatchObject({ lessons: [expect.objectContaining({ attendance: expect.objectContaining({ 'student-1_2026-08-04': expect.objectContaining({ status: 'coming' }) }) })] });
    expect(firestore.batch.set.mock.calls[1][1]).toMatchObject({ studentId: 'student-1', status: 'Toimunud', accountingSource: 'crm_v2' });
    expect(firestore.batch.set.mock.calls[2][1]).toMatchObject({ type: 'group.attendance_updated', meta: expect.objectContaining({ occurrenceDate: '2026-08-04', studentId: 'student-1' }) });
  });
});

it('keeps other students attendance when the caller has a stale group snapshot', async () => {
 const stale = { id: 'g', name: 'Group', lessons: [{ id: 'l', attendance: {} }] };
 const latest = { ...stale, lessons: [{ id: 'l', attendance: { 'other_2026-10-05': { status: 'coming' } } }] };
 firestore.getDoc.mockResolvedValue({ exists: () => true, id: 'g', data: () => latest });
 await groupsService.setAttendance(stale, 'l', '2026-10-05', 's', 'coming', admin);
 expect(firestore.batch.set.mock.calls.at(-3)[1].lessons[0].attendance).toMatchObject({ 'other_2026-10-05': { status: 'coming' }, 's_2026-10-05': { status: 'coming' } });
});

describe('clearing a group attendance mark', () => {
  const group = { id: 'g', name: 'Pühapäev', lessons: [{ id: 'l', attendance: { 's_2026-11-29': { status: 'coming' } } }] };
  const snap = (data) => ({ exists: () => Boolean(data), id: 'x', data: () => data });
  beforeEach(() => {
    vi.clearAllMocks();
    firestore.runTransaction.mockImplementation(async (_db, callback) => {
      const result = await callback({ set: firestore.batch.set, delete: firestore.batch.delete, get: firestore.getDoc });
      await firestore.batch.commit();
      return result;
    });
  });

  it('removes a plain mark directly', async () => {
    firestore.getDoc.mockImplementation(async (ref) => (String(ref).includes('lessons') ? snap({ status: 'Toimunud', accountingSource: 'crm_v2' }) : snap(group)));
    const result = await groupsService.setAttendance(group, 'l', '2026-11-29', 's', 'clear', admin);
    expect(result).toEqual({});
    expect(firestore.batch.delete).toHaveBeenCalledTimes(1);
    expect(lessons.removeMarkOnServer).not.toHaveBeenCalled();
  });

  it('lets the server remove a mark that took a package credit, then clears the attendance', async () => {
    let removed = false;
    lessons.removeMarkOnServer.mockImplementation(async () => { removed = true; return { deleted: true }; });
    firestore.getDoc.mockImplementation(async (ref) => (String(ref).includes('lessons') ? snap(removed ? null : { status: 'Toimunud', accountingSource: 'crm_v2', packageConsumptionStatus: 'consumed' }) : snap(group)));
    const result = await groupsService.setAttendance(group, 'l', '2026-11-29', 's', 'clear', admin);
    expect(lessons.removeMarkOnServer).toHaveBeenCalledWith({ id: expect.stringContaining('2026-11-29') });
    expect(firestore.batch.delete).not.toHaveBeenCalled();
    expect(result).toEqual({});
    expect(firestore.batch.set.mock.calls.at(-1)[1]).toMatchObject({ meta: expect.objectContaining({ status: 'clear', packageCreditReturned: true }) });
  });

  it('goes to the server when the credit was taken between the read and the write', async () => {
    let reads = 0; let removed = false;
    lessons.removeMarkOnServer.mockImplementation(async () => { removed = true; return { deleted: true }; });
    firestore.getDoc.mockImplementation(async (ref) => {
      if (!String(ref).includes('lessons')) return snap(group);
      reads += 1;
      if (removed) return snap(null);
      return snap({ status: 'Toimunud', accountingSource: 'crm_v2', ...(reads > 1 ? { packageConsumptionStatus: 'consumed' } : {}) });
    });
    await groupsService.setAttendance(group, 'l', '2026-11-29', 's', 'clear', admin);
    expect(lessons.removeMarkOnServer).toHaveBeenCalledTimes(1);
    expect(firestore.batch.delete).not.toHaveBeenCalled();
  });

  it('refuses a lesson already on an invoice', async () => {
    firestore.getDoc.mockImplementation(async (ref) => (String(ref).includes('lessons') ? snap({ status: 'Toimunud', invoiceId: 'inv' }) : snap(group)));
    await expect(groupsService.setAttendance(group, 'l', '2026-11-29', 's', 'clear', admin)).rejects.toThrow('arvel');
    expect(lessons.removeMarkOnServer).not.toHaveBeenCalled();
  });
});
