import { beforeEach, describe, expect, it, vi } from 'vitest';

const firestore = vi.hoisted(() => ({
  collection: vi.fn((_db, name) => ({ name })),
  doc: vi.fn((_db, name, id) => ({ path: `${name}/${id}` })),
  getDoc: vi.fn(),
  getDocs: vi.fn(),
  setDoc: vi.fn(),
  deleteDoc: vi.fn(),
  query: vi.fn((reference, ...constraints) => ({ reference, constraints })),
  where: vi.fn((field, operator, value) => ({ field, operator, value })),
}));
vi.mock('firebase/firestore', () => firestore);
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: 'firebase-db' }) }));

import { lessonStaffMarksService, staffMarkValue } from './lessonStaffMarks.js';

const lesson = { id: 'lesson-1', studentId: 'st-1', teacherUid: 't-1', date: '2026-12-10', time: '15:00', notes: 'Tegime: käänded.', studentName: 'Mari Tamm' };
const user = { uid: 't-1' };
const marksSnapshot = (rows) => ({ docs: rows.map(([id, data]) => ({ id, data: () => data })) });

describe('lessonStaffMarks (staff-only companion of a lesson record)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    firestore.setDoc.mockResolvedValue(undefined);
    firestore.deleteDoc.mockResolvedValue(undefined);
    firestore.getDocs.mockResolvedValue(marksSnapshot([]));
    vi.spyOn(globalThis.console, 'warn').mockImplementation(() => {});
  });

  it('stores only the keys the rules allow: no note, no name, known chips only', () => {
    const value = staffMarkValue(lesson, { difficulties: ['speaking', 'cases', 'nonsense'], noteSource: 'draft' }, user, '2026-12-10T16:00:00.000Z');
    expect(value).toEqual({ studentId: 'st-1', teacherUid: 't-1', date: '2026-12-10', time: '15:00', difficulties: ['cases', 'speaking'], noteSource: 'draft', updatedAt: '2026-12-10T16:00:00.000Z', updatedByUid: 't-1' });
    expect(staffMarkValue(lesson, { difficulties: [] }, user)).not.toHaveProperty('noteSource');
  });

  it('saves the mark under the lesson id and rewrites the learner\'s practice focus with grammar topic weights only', async () => {
    firestore.getDocs.mockResolvedValue(marksSnapshot([
      ['lesson-1', { studentId: 'st-1', date: '2026-12-10', time: '15:00', difficulties: ['cases', 'speaking'] }],
      ['lesson-0', { studentId: 'st-1', date: '2026-12-03', time: '15:00', difficulties: ['verb', 'listening'] }],
    ]));
    const mark = await lessonStaffMarksService.saveQuiet(lesson, { difficulties: ['cases', 'speaking'] }, user);
    expect(mark).toMatchObject({ id: 'lesson-1', difficulties: ['cases', 'speaking'] });
    expect(firestore.setDoc.mock.calls[0][0]).toEqual({ path: 'lessonStaffMarks/lesson-1' });
    expect(firestore.where).toHaveBeenCalledWith('studentId', '==', 'st-1');
    const [focusRef, focus] = firestore.setDoc.mock.calls[1];
    expect(focusRef).toEqual({ path: 'practiceFocus/st-1' });
    expect(focus).toEqual({ topics: { cases: 2, verb: 1 }, updatedAt: expect.any(String), updatedByUid: 't-1' });
  });

  it('never throws into the lesson mark: a refused write (rules not deployed yet) gives null', async () => {
    firestore.setDoc.mockRejectedValue(Object.assign(new Error('denied'), { code: 'permission-denied' }));
    await expect(lessonStaffMarksService.saveQuiet(lesson, { difficulties: ['cases'] }, user)).resolves.toBeNull();
    expect(firestore.setDoc).toHaveBeenCalledOnce(); // no focus rewrite after a failed mark
    firestore.deleteDoc.mockRejectedValue(new Error('offline'));
    await expect(lessonStaffMarksService.removeQuiet(lesson, user)).resolves.toBeUndefined();
  });

  it('writes nothing when the mark window had no chips', async () => {
    expect(await lessonStaffMarksService.saveQuiet(lesson, { notes: 'x' }, user)).toBeNull();
    expect(firestore.setDoc).not.toHaveBeenCalled();
  });

  it('removing a mark deletes the companion and refreshes the focus', async () => {
    await lessonStaffMarksService.removeQuiet(lesson, user);
    expect(firestore.deleteDoc).toHaveBeenCalledWith({ path: 'lessonStaffMarks/lesson-1' });
    expect(firestore.setDoc.mock.calls[0][1]).toMatchObject({ topics: {} });
  });

  it('the learner reads only the topics map', async () => {
    firestore.getDoc.mockResolvedValue({ exists: () => true, data: () => ({ topics: { order: 4 }, updatedByUid: 't-1' }) });
    expect(await lessonStaffMarksService.focusFor('st-1')).toEqual({ order: 4 });
    firestore.getDoc.mockResolvedValue({ exists: () => false });
    expect(await lessonStaffMarksService.focusFor('st-1')).toEqual({});
  });
});
