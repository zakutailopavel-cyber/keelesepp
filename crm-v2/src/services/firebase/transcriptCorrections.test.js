import { beforeEach, describe, expect, it, vi } from 'vitest';

const firestore = vi.hoisted(() => ({
  collection: vi.fn((_db, name) => name),
  doc: vi.fn((_db, ...parts) => parts.join('/')),
  getDocs: vi.fn(),
  query: vi.fn((name, ...constraints) => ({ name, constraints })),
  setDoc: vi.fn().mockResolvedValue(undefined),
  where: vi.fn((field, operator, value) => ({ field, operator, value })),
}));
vi.mock('firebase/firestore', () => firestore);
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: 'firebase-db' }) }));

import { transcriptCorrectionsService } from './transcriptCorrections.js';

const recording = { id: 'inv_1', teacherUid: 't1', transcript: [{ speaker: 'student', lang: 'et', startMs: 900, text: 'Ma lähen pood.' }] };
const user = { uid: 't1', displayName: 'Õpetaja A' };

describe('transcriptCorrectionsService', () => {
  beforeEach(() => vi.clearAllMocks());

  it('save writes transcriptCorrections/{recordingId}_{lineIdx} with the correctionEntry fields', async () => {
    const entry = await transcriptCorrectionsService.save({ recording, lineIdx: 0, text: 'Ma lähen poodi.', user, level: 'A2' });
    expect(firestore.setDoc).toHaveBeenCalledWith('transcriptCorrections/inv_1_0', entry);
    expect(Object.keys(entry).sort()).toEqual(['at', 'byName', 'byUid', 'corrected', 'lang', 'level', 'lineIdx', 'original', 'recordingId', 'speaker', 'startMs', 'teacherUid']);
    expect(entry).toMatchObject({ recordingId: 'inv_1', lineIdx: 0, original: 'Ma lähen pood.', corrected: 'Ma lähen poodi.', teacherUid: 't1', byUid: 't1', level: 'A2' });
  });

  it('save writes nothing when the text did not change, unless an earlier correction is taken back', async () => {
    expect(await transcriptCorrectionsService.save({ recording, lineIdx: 0, text: 'Ma lähen pood.', user })).toBeNull();
    expect(firestore.setDoc).not.toHaveBeenCalled();
    await transcriptCorrectionsService.save({ recording, lineIdx: 0, text: 'Ma lähen pood.', user, keepSame: true });
    expect(firestore.setDoc).toHaveBeenCalledTimes(1);
  });

  it('listForLesson: one `in` query per 30 parts, a teacher only their own', async () => {
    firestore.getDocs.mockResolvedValue({ docs: [{ id: 'inv_1_0', data: () => ({ corrected: 'x' }) }] });
    expect(await transcriptCorrectionsService.listForLesson({ ids: ['inv_1', 'inv_1'], user })).toEqual({ inv_1_0: { corrected: 'x' } });
    expect(firestore.where.mock.calls).toEqual([['recordingId', 'in', ['inv_1']], ['teacherUid', '==', 't1']]);
    firestore.where.mockClear();
    await transcriptCorrectionsService.listForLesson({ ids: ['a', 'b'], user, isAdmin: true });
    expect(firestore.where.mock.calls).toEqual([['recordingId', 'in', ['a', 'b']]]);
    expect(await transcriptCorrectionsService.listForLesson({ ids: [], user })).toEqual({});
  });
});
