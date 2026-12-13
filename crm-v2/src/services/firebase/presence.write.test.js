import { describe, expect, it, vi } from 'vitest';
import { presenceService } from './presence.js';

const store = vi.hoisted(() => ({ practice: { today: { date: '2026-11-30', day: 20787, done: ['words'], xp: 10 }, xp: 50, days: ['2026-11-29'] }, writes: [] }));
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: 'db' }) }));
vi.mock('firebase/firestore', () => ({
  collection: vi.fn(), documentId: vi.fn(), getDocs: vi.fn(), onSnapshot: vi.fn(), query: vi.fn(), serverTimestamp: vi.fn(), where: vi.fn(),
  doc: (_db, collection, uid) => `${collection}/${uid}`,
  getDoc: vi.fn(async () => ({ exists: () => true, data: () => ({ practice: JSON.parse(JSON.stringify(store.practice)) }) })),
  setDoc: vi.fn(async (_ref, value) => { store.writes.push(value); store.practice = { ...store.practice, ...value.practice }; }),
}));

describe('„Minu vead” practice write', () => {
  it('writes only its own keys, after the „Täna” write of the same moment', async () => {
    await Promise.all([
      presenceService.saveToday('u1', { date: '2026-11-30', done: ['sentences'], xp: 5 }),
      presenceService.savePractice('u1', { date: '2026-11-30', pct: 75 }),
    ]);
    expect(Object.keys(store.writes[1].practice).sort()).toEqual(['days', 'errorsDate', 'errorsPct']);
    expect(store.practice.xp).toBe(55);
    expect(store.practice.errorsPct).toBe(75);
    expect(store.practice.days).toEqual(['2026-11-29', '2026-11-30']);
  });
});
