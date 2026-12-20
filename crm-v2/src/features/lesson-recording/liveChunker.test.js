import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LiveChunker, createChunkPlan } from './liveChunker.js';
import { liveChunkName } from '../../services/firebase/lessonRecordings.js';

const run = (plan, pattern) => pattern.map(([speaking, ms]) => plan.step(speaking, ms)).filter(Boolean);

describe('createChunkPlan', () => {
  it('cuts at a pause after the minimum, at the maximum, and drops files without speech', () => {
    const plan = createChunkPlan({ minMs: 2500, maxMs: 8000, pauseMs: 600, minSpeechMs: 400, idleMs: 3000 });
    // 2 s of speech, then a pause: no cut before 2.5 s, then at 600 ms of pause
    const steps = [...Array(20).fill([true, 100]), ...Array(5).fill([false, 100])];
    expect(run(plan, steps)).toEqual([]);
    expect(plan.step(false, 100)).toBe('cut');
    // non-stop speech is cut at 8 s
    expect(run(plan, Array(80).fill([true, 100]))).toEqual(['cut']);
    // silence only: dropped every 3 s, so the next file starts near the speech
    expect(run(plan, Array(30).fill([false, 100]))).toEqual(['drop']);
    // a cough (200 ms) then a pause: dropped, not uploaded
    expect(run(plan, [...Array(2).fill([true, 100]), ...Array(26).fill([false, 100])])).toEqual(['drop']);
  });

  it('flush keeps a file with speech and drops an empty one', () => {
    const plan = createChunkPlan();
    run(plan, Array(10).fill([true, 100]));
    expect(plan.flush()).toBe('cut');
    expect(plan.flush()).toBe('drop');
  });
});

describe('liveChunkName', () => {
  it('matches the Mac worker’s pattern', () => {
    expect(liveChunkName(12, 63500.4)).toBe('live-000012-63500.webm');
    expect(liveChunkName(3, 10, 'm4a')).toBe('live-000003-10.m4a');
  });
});

describe('LiveChunker', () => {
  const made = [];
  beforeEach(() => {
    vi.useFakeTimers();
    made.length = 0;
    globalThis.MediaStream = class { constructor(tracks) { this.tracks = tracks; } getAudioTracks() { return this.tracks; } };
    globalThis.MediaRecorder = class {
      static isTypeSupported(m) { return m === 'audio/webm;codecs=opus'; }
      constructor() { this.state = 'inactive'; this.mimeType = 'audio/webm;codecs=opus'; made.push(this); }
      start() { this.state = 'recording'; }
      stop() { this.state = 'inactive'; this.ondataavailable?.({ data: { size: 10 } }); this.onstop?.(); }
    };
  });
  afterEach(() => { vi.useRealTimers(); delete globalThis.MediaRecorder; delete globalThis.MediaStream; });

  it('uploads only files with speech, numbered from 0 with their start in recording ms', () => {
    let clock = 10000;
    let loud = false;
    const chunks = [];
    const stream = { getAudioTracks: () => [{ readyState: 'live' }] };
    const chunker = new LiveChunker({ stream, t0: 4000, now: () => clock, level: () => (loud ? 0.2 : 0), onChunk: (c) => chunks.push(c),
      plan: createChunkPlan({ minMs: 1000, maxMs: 3000, pauseMs: 300, minSpeechMs: 500, idleMs: 1000 }) });
    const advance = (ms) => { for (let t = 0; t < ms; t += 100) { clock += 100; vi.advanceTimersByTime(100); } };
    advance(500); // quiet room (the VAD learns the noise floor)
    loud = true;
    advance(2500); // speech → cut at the maximum (3 s of file)
    loud = false;
    advance(3000); // silence → dropped, never uploaded
    expect(chunks.map((c) => [c.seq, c.startMs, c.ext])).toEqual([[0, 6000, 'webm']]);
    loud = true;
    advance(1000);
    chunker.stop(); // the lesson ends with speech in the open file
    expect(chunks.map((c) => c.seq)).toEqual([0, 1]);
    expect(made.length).toBeGreaterThan(2);
    expect(made.every((r) => r.state === 'inactive')).toBe(true);
  });

  it('does nothing without an audio level or MediaRecorder', () => {
    const chunker = new LiveChunker({ stream: { getAudioTracks: () => [] }, t0: 0, onChunk: () => {} });
    expect(chunker.stopped).toBe(true);
  });
});
