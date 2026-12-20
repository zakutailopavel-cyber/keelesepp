import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// „Õpilane räägib · otse”: the short live files and the lines file are Storage only (no Firestore write or rule)
const st = vi.hoisted(() => ({ uploads: [], meta: null, bytes: null, getBytes: 0 }));
vi.mock('./storageClient.js', () => ({}));
vi.mock('./client.js', () => ({ requireFirebaseClient: () => ({ db: { name: 'db' }, storage: { name: 'storage' } }) }));
vi.mock('firebase/firestore', () => ({}));
vi.mock('firebase/storage', () => ({
  ref: (_s, path) => ({ path }),
  getDownloadURL: vi.fn(),
  uploadBytesResumable: (ref, blob, meta) => {
    st.uploads.push([ref.path, meta.contentType]);
    return { on: (_e, _p, _reject, resolve) => resolve() };
  },
  getMetadata: vi.fn(async () => { if (!st.meta) { const e = new Error('none'); e.code = 'storage/object-not-found'; throw e; } return st.meta; }),
  getBytes: vi.fn(async () => { st.getBytes += 1; return new globalThis.TextEncoder().encode(st.bytes).buffer; }),
}));

const { lessonRecordingsService, liveChunkName } = await import('./lessonRecordings.js');

describe('live text in Storage', () => {
  beforeEach(() => { vi.useFakeTimers(); st.uploads.length = 0; st.meta = null; st.bytes = null; st.getBytes = 0; });
  afterEach(() => vi.useRealTimers());

  it('uploads a short file under the recording with the Mac’s name pattern', async () => {
    const path = await lessonRecordingsService.uploadLiveChunk({ recordingId: 'inv_1', seq: 7, startMs: 61234, blob: { size: 20, type: 'audio/webm;codecs=opus' } });
    expect(path).toBe(`lessonRecordings/inv_1/${liveChunkName(7, 61234)}`);
    expect(st.uploads).toEqual([['lessonRecordings/inv_1/live-000007-61234.webm', 'audio/webm']]);
    expect(await lessonRecordingsService.uploadLiveChunk({ recordingId: 'inv_1', seq: 8, startMs: 0, blob: { size: 0 } })).toBe(null);
  });

  it('polls the lines file: nothing until it exists, then only when it changed', async () => {
    const got = [];
    const stop = lessonRecordingsService.subscribeLiveLines('inv_1', (lines) => got.push(lines.map((l) => l.seq)), () => got.push('error'), { everyMs: 1000 });
    await vi.advanceTimersByTimeAsync(0);
    expect(got).toEqual([]);
    st.meta = { generation: '1', updated: 'a' };
    st.bytes = JSON.stringify({ v: 1, lines: [{ seq: 0 }, { seq: 1 }] });
    await vi.advanceTimersByTimeAsync(1000);
    await vi.advanceTimersByTimeAsync(1000); // same version: not downloaded again
    expect(got).toEqual([[0, 1]]);
    expect(st.getBytes).toBe(1);
    st.meta = { generation: '2', updated: 'b' };
    st.bytes = JSON.stringify({ v: 1, lines: [{ seq: 0 }, { seq: 1 }, { seq: 2 }] });
    await vi.advanceTimersByTimeAsync(1000);
    expect(got).toEqual([[0, 1], [0, 1, 2]]);
    stop();
    st.meta = { generation: '3', updated: 'c' };
    await vi.advanceTimersByTimeAsync(3000);
    expect(got.length).toBe(2);
  });
});
