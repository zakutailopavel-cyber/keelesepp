import { beforeEach, describe, expect, it, vi } from 'vitest';

const firestore = vi.hoisted(() => ({
  collection: vi.fn((_db, name) => name),
  doc: vi.fn((_db, name, id) => `${name}/${id}`),
  documentId: vi.fn(() => '__name__'),
  where: vi.fn((field, op, value) => ({ field, op, value })),
  query: vi.fn((name, clause) => ({ name, clause })),
  getDocs: vi.fn(),
  getDoc: vi.fn(),
}));

vi.mock('firebase/firestore', () => firestore);
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: 'firebase-db' }) }));

import { readUserDocs } from './userDocs.js';
import { parentsService } from './parents.js';

const snap = (id, data = {}, exists = true) => ({ id, data: () => data, exists: () => exists });

describe('readUserDocs', () => {
  beforeEach(() => vi.clearAllMocks());

  it('reads the ids in batches of at most 30, each id once', async () => {
    firestore.getDocs.mockResolvedValue({ docs: [snap('a')] });
    const ids = Array.from({ length: 31 }, (_, index) => `u${index}`);
    await readUserDocs('db', [...ids, 'u0', '', null]);
    expect(firestore.getDocs).toHaveBeenCalledTimes(2);
    expect(firestore.where.mock.calls.map((call) => call[2].length)).toEqual([30, 1]);
  });

  it('when the rules refuse a batch, reads each id alone and leaves the refused ones out', async () => {
    firestore.getDocs.mockRejectedValue(Object.assign(new Error('denied'), { code: 'permission-denied' }));
    firestore.getDoc.mockImplementation(async (ref) => {
      if (ref === 'users/own') return snap('own', { role: 'parent' });
      if (ref === 'users/gone') return snap('gone', {}, false);
      throw Object.assign(new Error('denied'), { code: 'permission-denied' });
    });
    const docs = await readUserDocs('db', ['own', 'other', 'gone']);
    expect(docs.map((item) => item.id)).toEqual(['own']);
  });

  it('nothing to read: no request', async () => {
    await expect(readUserDocs('db', [])).resolves.toEqual([]);
    expect(firestore.getDocs).not.toHaveBeenCalled();
  });
});

describe('parentsService.listForStudents', () => {
  beforeEach(() => vi.clearAllMocks());

  it('reads only the parent accounts linked to the given cards, never the whole collection', async () => {
    firestore.getDocs.mockResolvedValue({ docs: [snap('p1', { role: 'parent', displayName: 'B' }), snap('p2', { role: 'parent', displayName: 'A' })] });
    const result = await parentsService.listForStudents([
      { id: 's1', linkedParentId: 'p1', linkedParentIds: ['p1', 'p2'] },
      { id: 's2', parentUid: 'p2' },
      { id: 's3' },
    ]);
    expect(firestore.where).toHaveBeenCalledWith('__name__', 'in', ['p1', 'p2']);
    expect(firestore.getDocs).toHaveBeenCalledTimes(1);
    expect(firestore.getDocs).not.toHaveBeenCalledWith('users');
    expect(result.map((parent) => parent.id)).toEqual(['p2', 'p1']);
  });
});
