import { describe, expect, it, vi } from 'vitest';

const firestore = vi.hoisted(() => ({
  addDoc: vi.fn().mockResolvedValue({ id: 'req-1' }),
  collection: vi.fn((_db, name) => ({ name })),
  doc: vi.fn(), getDocs: vi.fn(), onSnapshot: vi.fn(), query: vi.fn(), updateDoc: vi.fn(), where: vi.fn(),
  serverTimestamp: vi.fn(() => 'SERVER_TIME'),
}));
vi.mock('firebase/firestore', () => firestore);
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: 'db' }) }));

import { lessonChangeRequestsService } from './lessonChangeRequests.js';

describe('lessonChangeRequests', () => {
  it('a new request carries the server time (createdAtServer); the returned copy keeps the device fields only', async () => {
    const request = { scheduleId: 's1', createdAt: '2027-01-12T10:00:00.000Z', status: 'pending' };
    const created = await lessonChangeRequestsService.create(request);
    expect(firestore.addDoc).toHaveBeenCalledWith({ name: 'lessonChangeRequests' }, { ...request, createdAtServer: 'SERVER_TIME' });
    expect(created).toEqual({ id: 'req-1', ...request });
  });
});
