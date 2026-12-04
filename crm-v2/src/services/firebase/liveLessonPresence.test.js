import { beforeEach, describe, expect, it, vi } from 'vitest';

const firestore = vi.hoisted(() => ({
  status: 'accepted',
  cached: 'accepted',
  offline: false,
  setDoc: vi.fn(async () => {}),
}));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  doc: vi.fn((_db, ...segments) => ({ path: segments.join('/') })),
  getDoc: vi.fn(async () => ({ exists: () => firestore.cached !== null, data: () => ({ status: firestore.cached }) })),
  getDocFromServer: vi.fn(async () => { if (firestore.offline) throw new Error('offline'); return { exists: () => firestore.status !== null, data: () => ({ status: firestore.status, teacherUid: firestore.teacherUid ?? 't1', studentUid: 's1' }) }; }),
  onSnapshot: vi.fn(),
  serverTimestamp: vi.fn(() => 'SERVER_TIME'),
  setDoc: firestore.setDoc,
}));
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: {} }) }));
const reporter = vi.hoisted(() => ({ reportPermissionDenied: vi.fn() }));
vi.mock('../../features/client-errors/clientErrorReporter.js', () => ({ clientErrors: reporter, isPermissionDenied: (error) => error?.code === 'permission-denied' }));

const { liveLessonPresenceService } = await import('./liveLessonPresence.js');
const teacher = { uid: 't1', role: 'teacher', displayName: 'Kati' };

describe('leaving the room (markOffline)', () => {
  beforeEach(() => { firestore.setDoc.mockClear(); });

  it('an open lesson: the participant is marked offline', async () => {
    firestore.status = 'accepted';
    await expect(liveLessonPresenceService.markOffline('inv-1', teacher)).resolves.toBe(true);
    expect(firestore.setDoc).toHaveBeenCalledWith({ path: 'liveLessonInvitations/inv-1/presence/t1' }, expect.objectContaining({ online: false, role: 'teacher' }));
  });

  it('a lesson just closed (the rules would refuse): no write', async () => {
    for (const status of ['closed', 'cancelled', null]) {
      firestore.status = status;
      await expect(liveLessonPresenceService.markOffline('inv-1', teacher)).resolves.toBe(false);
    }
    expect(firestore.setDoc).not.toHaveBeenCalled();
  });

  it('the cache still says open but the server has closed it: no write', async () => {
    firestore.status = 'closed'; firestore.cached = 'accepted';
    await expect(liveLessonPresenceService.markOffline('inv-1', teacher)).resolves.toBe(false);
    expect(firestore.setDoc).not.toHaveBeenCalled();
  });

  it('offline: falls back to the cached status', async () => {
    firestore.offline = true; firestore.cached = 'accepted';
    await expect(liveLessonPresenceService.markOffline('inv-1', teacher)).resolves.toBe(true);
    firestore.offline = false;
  });
});

describe('a refused heartbeat (2026-12-03)', () => {
  const denied = () => Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
  beforeEach(() => { reporter.reportPermissionDenied.mockClear(); firestore.setDoc.mockReset(); });

  it('the room has closed: silent', async () => {
    firestore.status = 'closed';
    firestore.setDoc.mockRejectedValueOnce(denied());
    await expect(liveLessonPresenceService.heartbeat('inv-1', teacher)).rejects.toThrow();
    expect(reporter.reportPermissionDenied).not.toHaveBeenCalled();
  });

  it('the room is still open: reported once', async () => {
    firestore.status = 'accepted';
    firestore.setDoc.mockRejectedValueOnce(denied());
    await expect(liveLessonPresenceService.heartbeat('inv-1', teacher)).rejects.toThrow();
    expect(reporter.reportPermissionDenied).toHaveBeenCalledWith('liveLessonInvitations/inv-1/presence/t1', 'set');
  });

  it('an administrator who is not the lesson’s teacher or student: refused, not reported', async () => {
    firestore.status = 'accepted';
    firestore.teacherUid = 'other-teacher';
    firestore.setDoc.mockRejectedValueOnce(denied());
    await expect(liveLessonPresenceService.heartbeat('inv-1', teacher)).rejects.toThrow();
    expect(reporter.reportPermissionDenied).not.toHaveBeenCalled();
    firestore.teacherUid = undefined;
  });
});
