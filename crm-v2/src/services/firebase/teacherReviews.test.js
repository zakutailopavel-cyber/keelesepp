import { beforeEach, describe, expect, it, vi } from 'vitest';

// „Tunni tagasiside õpetajale”: Storage only; the answer carries the teacher's uid as custom metadata (storage.rules)
const st = vi.hoisted(() => ({ uploads: [], files: {} }));
vi.mock('./storageClient.js', () => ({}));
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: { name: 'db' }, storage: { name: 'storage' } }) }));
vi.mock('./lessonRecordings.js', () => ({ normalizeRecording: (id, d) => ({ id, ...d }) }));
vi.mock('firebase/firestore', () => ({ doc: (_db, c, id) => ({ path: `${c}/${id}` }), getDoc: vi.fn(async (ref) => ({ exists: () => ref.path.endsWith('a'), id: ref.path.split('/')[1], data: () => ({ status: 'done' }) })) }));
vi.mock('firebase/storage', () => ({
  ref: (_s, path) => ({ path }),
  getDownloadURL: vi.fn(async (r) => `url:${r.path}`),
  uploadBytes: vi.fn(async (r, blob, meta) => { st.uploads.push([r.path, meta, await blob.text()]); }),
  getBytes: vi.fn(async (r) => {
    if (!(r.path in st.files)) throw Object.assign(new Error('none'), { code: 'storage/object-not-found' });
    return new globalThis.TextEncoder().encode(st.files[r.path]).buffer;
  }),
}));

const { teacherReviewsService, responseEntry, reviewPath, responsePath, teacherIndexPath, OWNER_INDEX_PATH } = await import('./teacherReviews.js');

describe('teacherReviewsService', () => {
  beforeEach(() => { st.uploads.length = 0; st.files = {}; });

  it('reads the files the Mac writes; a missing file is null / an empty list', async () => {
    expect(await teacherReviewsService.review('r1')).toBe(null);
    expect(await teacherReviewsService.myIndex('t1')).toEqual([]);
    expect(await teacherReviewsService.ownerIndex()).toEqual([]);
    st.files[reviewPath('r1')] = JSON.stringify({ v: 1, recordingId: 'r1' });
    st.files[teacherIndexPath('t1')] = JSON.stringify({ items: [{ recordingId: 'r1' }] });
    st.files[OWNER_INDEX_PATH] = JSON.stringify({ items: [{ recordingId: 'r1' }, { recordingId: 'r2' }] });
    expect((await teacherReviewsService.review('r1')).recordingId).toBe('r1');
    expect(await teacherReviewsService.myIndex('t1')).toHaveLength(1);
    expect(await teacherReviewsService.ownerIndex()).toHaveLength(2);
    expect(reviewPath('r1')).toBe('lessonRecordings/r1/teacher-review.json');
    expect(responsePath('r1')).toBe('lessonRecordings/r1/teacher-review-response.json');
  });

  it('saves the answer as small JSON with the teacher\'s uid in the metadata', async () => {
    const user = { uid: 't1', displayName: 'Õpetaja' };
    await teacherReviewsService.saveResponse({ recordingId: 'r1', status: 'disagree', text: '  Õpilane   palus. ', user });
    const [path, meta, body] = st.uploads[0];
    expect(path).toBe('lessonRecordings/r1/teacher-review-response.json');
    expect(meta).toEqual({ contentType: 'application/json', customMetadata: { teacherUid: 't1' } });
    expect(JSON.parse(body)).toMatchObject({ v: 1, status: 'disagree', text: 'Õpilane palus.', byUid: 't1' });
    await expect(teacherReviewsService.saveResponse({ recordingId: 'r1', status: 'disagree', text: ' ', user })).rejects.toThrow(/miks/);
    expect(responseEntry({ status: 'read', text: 'ignored', user })).not.toHaveProperty('text');
  });

  it('loads the recording parts for „Ava tunni tekst”', async () => {
    expect((await teacherReviewsService.recordingParts(['a', 'b'])).map((r) => r.id)).toEqual(['a']);
  });
});
