import { describe, expect, it, vi } from 'vitest';

const addDoc = vi.fn();
vi.mock('firebase/firestore', () => ({
  addDoc: (...args) => addDoc(...args), collection: vi.fn(), deleteDoc: vi.fn(), getDoc: vi.fn(), getDocs: vi.fn(), query: vi.fn(), setDoc: vi.fn(), where: vi.fn(),
  doc: vi.fn(), updateDoc: vi.fn(), arrayUnion: vi.fn(), arrayRemove: vi.fn(),
}));
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: {} }) }));

const { scheduleService, substituteRefusal, SUBSTITUTE_BY_ADMIN } = await import('./schedule.js');

// owner 2026-12-01: a teacher cannot put a lesson for another teacher's student in the calendar — the substitute is
// assigned by the administrator; the refusal says so instead of a generic error
describe('schedule create for a card the teacher does not teach', () => {
  it('says that the administrator assigns substitutes', async () => {
    addDoc.mockRejectedValueOnce(Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' }));
    await expect(scheduleService.create({ studentId: 's1', date: '2026-12-02', time: '10:00' })).rejects.toThrow(SUBSTITUTE_BY_ADMIN);
    expect(SUBSTITUTE_BY_ADMIN).toBe('Asendust määrab administraator.');
    const { firebaseErrorMessage } = await import('../../utils/firebaseErrors.js');
    expect(firebaseErrorMessage(substituteRefusal({ code: 'permission-denied' }))).toBe(SUBSTITUTE_BY_ADMIN);
  });

  it('keeps other errors as they are', () => {
    const offline = Object.assign(new Error('offline'), { code: 'unavailable' });
    expect(substituteRefusal(offline)).toBe(offline);
  });
});
