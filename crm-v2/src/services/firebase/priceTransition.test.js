import { beforeEach, describe, expect, it, vi } from 'vitest';

const firestore = vi.hoisted(() => ({
  collection: vi.fn((_db, name) => name),
  doc: vi.fn((...parts) => parts.length === 1 ? `${parts[0]}:new` : parts.join(':')),
  runTransaction: vi.fn(),
  tx: { get: vi.fn(), set: vi.fn(), delete: vi.fn(), update: vi.fn() },
}));

vi.mock('firebase/firestore', () => firestore);
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: 'db' }) }));

import { priceTransitionService } from './priceTransition.js';
import { transitionRows } from '../../features/finance/priceTransition.js';
import { DEFAULT_PRICE_LIST } from '../../features/finance/priceList.js';

const admin = { uid: 'admin-1', displayName: 'Admin', roles: ['admin'] };
const students = [
  { id: 's1', name: 'Mari Tamm', subject: 'Eesti keel', level: 'B1', active: true, parentEmail: 'ema@example.com' },
  { id: 's2', name: 'Jaan Kask', subject: 'Eesti keel', level: 'A2', active: true, parentEmail: 'isa@example.com' },
];
const plan = (id, extra = {}) => ({ studentId: id, studentName: id, lessonPriceCents: 2500, lessonMinutes: 60, weeklyLessons: 2, currency: 'EUR', active: true, priceTerms: 'general', hourlyRateCents: 2500, validFrom: '2026-09-01', priceHistory: [], updatedAt: '2026-12-01T10:00:00.000Z', updatedByUid: 'admin-1', billingMode: 'actual', ...extra });
const snap = (data) => ({ id: data?.studentId, exists: () => Boolean(data), data: () => data });

let stored;
const preview = () => transitionRows({ students, plans: Object.values(stored), priceList: DEFAULT_PRICE_LIST });

describe('priceTransitionService.apply', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    stored = { s1: plan('s1'), s2: plan('s2', { lessonPriceCents: 2000, priceTerms: 'discount', hourlyRateCents: 2000, discountReason: 'Kaks last' }) };
    firestore.tx.get.mockImplementation(async (reference) => snap(stored[String(reference).split(':').pop()]));
    firestore.runTransaction.mockImplementation(async (_db, callback) => callback(firestore.tx));
  });

  it('writes only the price fields with mergeFields, keeps the old price in the history and logs no price', async () => {
    const results = await priceTransitionService.apply({ rows: preview(), priceList: DEFAULT_PRICE_LIST }, admin);
    expect(results.map((item) => [item.studentId, item.status])).toEqual([['s2', 'applied'], ['s1', 'applied']]);
    const planWrites = firestore.tx.set.mock.calls.filter(([reference]) => String(reference).startsWith('db:studentRevenuePlans:'));
    expect(planWrites).toHaveLength(2);
    const [reference, fields, options] = planWrites.find(([path]) => path.endsWith(':s1'));
    expect(reference).toBe('db:studentRevenuePlans:s1');
    expect(fields).toMatchObject({ lessonPriceCents: 3000, priceTerms: 'general', hourlyRateCents: 3000, discountReason: '', validFrom: '2027-01-01', updatedBy: 'Admin', updatedByUid: 'admin-1' });
    expect(fields.priceHistory).toEqual([{ lessonPriceCents: 2500, lessonMinutes: 60, validFrom: '2026-09-01', validTo: '2027-01-01', priceTerms: 'general' }]);
    expect(options).toEqual({ mergeFields: Object.keys(fields) });
    expect(Object.keys(fields).sort()).toEqual(['discountReason', 'hourlyRateCents', 'lessonPriceCents', 'priceHistory', 'priceTerms', 'priceTermsChangedAt', 'priceTermsChangedBy', 'priceTermsChangedByUid', 'subjectPrices', 'updatedAt', 'updatedBy', 'updatedByUid', 'validFrom']);
    // the old discount of s2 is remembered with its reason
    expect(planWrites.find(([path]) => path.endsWith(':s2'))[1].priceHistory[0]).toMatchObject({ lessonPriceCents: 2000, priceTerms: 'discount', discountReason: 'Kaks last', validTo: '2027-01-01' });
    const logs = firestore.tx.set.mock.calls.filter(([reference]) => String(reference).startsWith('activityLog'));
    expect(logs).toHaveLength(2);
    expect(logs[0][1]).toMatchObject({ type: 'finance.revenue_plan_updated', byUid: 'admin-1', byRole: 'admin' });
    expect(JSON.stringify(logs)).not.toMatch(/2000|2500|3000|discount|general|Kaks last/);
    expect(firestore.tx.delete).not.toHaveBeenCalled();
  });

  it('skips a plan somebody changed after the preview', async () => {
    const rows = preview();
    stored.s1 = plan('s1', { updatedAt: '2026-12-13T09:00:00.000Z', weeklyLessons: 3 });
    const results = await priceTransitionService.apply({ rows: rows.filter((row) => row.studentId === 's1'), priceList: DEFAULT_PRICE_LIST }, admin);
    expect(results).toEqual([{ studentId: 's1', studentName: 'Mari Tamm', status: 'changed', message: expect.stringContaining('muudetud vahepeal') }]);
    expect(firestore.tx.set).not.toHaveBeenCalled();
  });

  it('is idempotent: a second press with the same preview writes nothing', async () => {
    const rows = preview();
    firestore.tx.set.mockImplementation((reference, fields) => {
      const id = String(reference).split(':').pop();
      if (String(reference).startsWith('db:studentRevenuePlans:')) stored[id] = { ...stored[id], ...fields };
    });
    await priceTransitionService.apply({ rows, priceList: DEFAULT_PRICE_LIST }, admin);
    firestore.tx.set.mockClear();
    const again = await priceTransitionService.apply({ rows, priceList: DEFAULT_PRICE_LIST }, admin);
    expect(again.map((item) => item.status)).toEqual(['already', 'already']);
    expect(firestore.tx.set).not.toHaveBeenCalled();
  });

  it('never creates a missing plan and never applies a row that cannot be applied', async () => {
    const rows = preview();
    delete stored.s1;
    const blocked = { ...rows.find((row) => row.studentId === 's2'), applicable: false };
    const results = await priceTransitionService.apply({ rows: [rows.find((row) => row.studentId === 's1'), blocked], priceList: DEFAULT_PRICE_LIST }, admin);
    expect(results.map((item) => item.status)).toEqual(['missing', 'skipped']);
    expect(firestore.tx.set).not.toHaveBeenCalled();
  });

  it('reports a refused write for its row and goes on with the next one', async () => {
    firestore.runTransaction.mockImplementationOnce(async () => { throw new Error('Missing or insufficient permissions.'); });
    const results = await priceTransitionService.apply({ rows: preview(), priceList: DEFAULT_PRICE_LIST }, admin);
    expect(results.map((item) => item.status)).toEqual(['error', 'applied']);
    expect(results[0].message).toContain('permissions');
  });

  it('is for administrators only', async () => {
    await expect(priceTransitionService.apply({ rows: preview(), priceList: DEFAULT_PRICE_LIST }, { uid: 'f', roles: ['finance'] })).rejects.toThrow('Ainult administraator');
    expect(firestore.runTransaction).not.toHaveBeenCalled();
  });
});
