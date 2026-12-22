import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LOCAL_BITS, LOCAL_SEGMENT_MS, PacedUploader, localAudioAllowed, startStudentLocalAudio } from './studentLocalAudio.js';
import { studentLocalName } from '../../services/firebase/lessonRecordings.js';

class FakeRecorder {
  static isTypeSupported() { return true; }
  static all = [];
  constructor(stream, opts) { this.stream = stream; this.opts = opts; this.mimeType = 'audio/webm'; this.state = 'inactive'; FakeRecorder.all.push(this); }
  start() { this.state = 'recording'; }
  stop() { this.state = 'inactive'; this.ondataavailable?.({ data: new globalThis.Blob(['x'], { type: this.mimeType }) }); this.onstop?.(); }
}
const stream = () => ({ getAudioTracks: () => [{ kind: 'audio', readyState: 'live' }] });

beforeEach(() => {
  FakeRecorder.all = [];
  globalThis.MediaRecorder = FakeRecorder;
  globalThis.MediaStream = class { constructor(tracks) { this.tracks = tracks; } getAudioTracks() { return this.tracks; } };
});
afterEach(() => { delete globalThis.MediaRecorder; vi.useRealTimers(); });

const noWait = () => Promise.resolve();

describe('the learner\'s own files', () => {
  it('names: 8 digits of ms from the start, never negative', () => {
    expect(studentLocalName(61234.6)).toBe('studentLocal_00061235.webm');
    expect(studentLocalName(-4, 'm4a')).toBe('studentLocal_00000000.m4a');
  });

  it('is not recorded on a saving or slow connection, nor without MediaRecorder', () => {
    expect(localAudioAllowed({ nav: {}, recorder: FakeRecorder })).toBe(true);
    expect(localAudioAllowed({ nav: { connection: { effectiveType: '4g' } }, recorder: FakeRecorder })).toBe(true);
    expect(localAudioAllowed({ nav: { connection: { saveData: true } }, recorder: FakeRecorder })).toBe(false);
    expect(localAudioAllowed({ nav: { connection: { effectiveType: '3g' } }, recorder: FakeRecorder })).toBe(false);
    expect(localAudioAllowed({ nav: {}, recorder: null })).toBe(false);
  });

  it('records 1-minute files at 64 kbit/s from the recording\'s start and uploads them when stopped', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-22T10:00:30.000Z'));
    const upload = vi.fn(async () => 'ok');
    const run = startStudentLocalAudio({ recordingId: 'inv-1_5', startedAt: '2026-12-22T10:00:00.000Z', stream: stream(), upload, uploaderOptions: { gapMs: 0 } });
    expect(FakeRecorder.all[0].opts).toMatchObject({ audioBitsPerSecond: LOCAL_BITS });
    vi.advanceTimersByTime(LOCAL_SEGMENT_MS);
    expect(FakeRecorder.all).toHaveLength(2);
    await vi.advanceTimersByTimeAsync(10);
    vi.useRealTimers();
    await run.stop();
    expect(upload).toHaveBeenCalledTimes(2);
    expect(upload.mock.calls[0][0]).toMatchObject({ recordingId: 'inv-1_5', startMs: 30000 });
    expect(upload.mock.calls[1][0].startMs).toBe(90000);
  });

  it('a learner clock behind the recording\'s start begins at 0', () => {
    const upload = vi.fn(async () => 'ok');
    const run = startStudentLocalAudio({ recordingId: 'r', startedAt: new Date(Date.now() + 5000).toISOString(), stream: stream(), upload });
    return run.stop().then(() => { expect(upload.mock.calls[0][0].startMs).toBeLessThan(1000); expect(upload.mock.calls[0][0].startMs).toBeGreaterThanOrEqual(0); });
  });
});

describe('PacedUploader: the call comes first', () => {
  it('one file at a time with a pause between, retries a passing error', async () => {
    const order = [];
    let fail = 1;
    const wait = vi.fn(noWait);
    const up = new PacedUploader({
      upload: async (item) => { order.push(item.n); if (item.n === 2 && fail) { fail -= 1; throw new Error('network'); } },
      wait, options: { gapMs: 2000, retryMs: [5000] },
    });
    up.push({ n: 1, durationMs: 60000 }); up.push({ n: 2, durationMs: 60000 }); up.push({ n: 3, durationMs: 60000 });
    await up.idle();
    expect(order).toEqual([1, 2, 2, 3]);
    expect(wait.mock.calls.map(([ms]) => ms)).toEqual([2000, 5000, 2000]);
  });

  it('a refused upload (rules) stops everything; a slow upload or a backlog says the connection is weak', async () => {
    const denied = Object.assign(new Error('no'), { code: 'storage/unauthorized' });
    const upload = vi.fn(async () => { throw denied; });
    const up = new PacedUploader({ upload, wait: noWait });
    up.push({ n: 1 }); up.push({ n: 2 });
    await up.idle();
    expect(upload).toHaveBeenCalledTimes(1);
    up.push({ n: 3 });
    await up.idle();
    expect(upload).toHaveBeenCalledTimes(1);

    let t = 0;
    const onWeak = vi.fn();
    const slow = new PacedUploader({ upload: async () => { t += 40000; }, now: () => t, wait: noWait, onWeak });
    slow.push({ durationMs: 60000 });
    await slow.idle();
    expect(onWeak).toHaveBeenCalledWith('slow');

    const weak = vi.fn();
    let release;
    const stuck = new PacedUploader({ upload: () => new Promise((r) => { release = r; }), wait: noWait, onWeak: weak, options: { maxBacklog: 2 } });
    [1, 2, 3, 4].forEach((n) => stuck.push({ n }));
    expect(weak).toHaveBeenCalledWith('backlog');
    expect(weak).toHaveBeenCalledTimes(1);
    release();
  });

  it('a weak connection stops the recording (the open file is still sent)', async () => {
    vi.useFakeTimers();
    let t = 0;
    const upload = vi.fn(async () => { t += 50000; });
    const run = startStudentLocalAudio({ recordingId: 'r', startedAt: '', stream: stream(), upload, uploaderOptions: { gapMs: 0 } });
    run.uploader.now = () => t;
    vi.advanceTimersByTime(LOCAL_SEGMENT_MS); // the first minute closes, its upload takes 50 s → too slow
    await vi.advanceTimersByTimeAsync(10);
    expect(run.uploader.weak).toBe('slow');
    // the recorder was stopped: the file it had just opened is closed and sent, no further file starts
    expect(upload).toHaveBeenCalledTimes(2);
    vi.advanceTimersByTime(3 * LOCAL_SEGMENT_MS);
    await vi.advanceTimersByTimeAsync(10);
    vi.useRealTimers();
    await run.stop();
    expect(upload).toHaveBeenCalledTimes(2);
    expect(FakeRecorder.all).toHaveLength(2);
  });
});
