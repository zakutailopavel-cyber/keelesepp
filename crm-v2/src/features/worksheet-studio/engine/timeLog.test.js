import { describe, expect, it } from 'vitest';
import { answerProgress, checkDocument } from './registry.js';
import {
  IDLE_MS, TIME_KEY, activity, blocked, clock, hasWritingTask, input, parseWindows, sheetTasks, snapshot, startLog,
  startTracker, suggestedMinutes, tick, timeReport, visibility, writtenText,
} from './timeLog.js';

const doc = {
  meta: { level: 'C1' },
  blocks: [
    { id: 'h', type: 'text', data: { text: 'Sissejuhatus' } },
    { id: 'g', type: 'gaps', data: { title: 'Lüngad.', text: 'Ma [olen] kodus.' } },
    { id: 'w1', type: 'writing', data: { title: 'Ametlik kiri.', minutes: 40 } },
    { id: 'w2', type: 'guidedletter', data: { title: 'Arutlev kirjand', minutes: 50, minWords: 200, maxWords: 300 } },
  ],
};

const T0 = Date.UTC(2026, 11, 10, 9, 0, 0);
const sec = (n) => T0 + n * 1000;

// a learner who types `chars` characters a second in `blockId` from second `from` to `to`
function typeFor(state, blockId, from, to, chars = 1) {
  let s = state;
  for (let t = from; t < to; t += 1) {
    s = input(s, sec(t), { inserted: chars, keyed: true, blockId });
    s = tick(s, sec(t + 1));
  }
  return s;
}

describe('the sheet', () => {
  it('knows written tasks, their numbers and suggested time', () => {
    expect(hasWritingTask(doc)).toBe(true);
    expect(hasWritingTask({ blocks: [{ id: 'g', type: 'gaps', data: {} }] })).toBe(false);
    const tasks = sheetTasks(doc);
    expect(tasks.map((t) => [t.id, t.num, t.writing, t.minutes])).toEqual([['g', 1, false, 0], ['w1', 2, true, 40], ['w2', 3, true, 50]]);
    expect(tasks[1].title).toBe('Ametlik kiri');
    expect(suggestedMinutes(doc)).toBe(90);
    expect(suggestedMinutes({ ...doc, meta: { minutes: 60 } })).toBe(60);
  });

  it('the log is never an answer: no progress, no score, no unmatched answer', () => {
    const answers = { [TIME_KEY]: startLog(T0) };
    expect(answerProgress(doc, answers).answered).toBe(0);
    expect(checkDocument(doc, answers).score.total).toBe(checkDocument(doc, {}).score.total);
  });
});

describe('the tracker', () => {
  it('counts active time per task and stores 10-second windows', () => {
    let s = startTracker(startLog(T0), T0);
    s = typeFor(s, 'w1', 0, 25);
    const c = clock(s, sec(25));
    expect(c.total).toBe(25);
    expect(c.task).toBe(25);
    expect(c.paused).toBe(false);
    const log = snapshot(s);
    const windows = parseWindows(log.w);
    expect(windows.map((w) => [w.i, Math.round(w.a)])).toEqual([[0, 10], [1, 10], [2, 5]]);
    expect(log.t).toEqual(['w1']);
    expect(log.typed).toBe(25);
  });

  it('stops the clock after 2 minutes without activity and goes on after it', () => {
    let s = startTracker(startLog(T0), T0);
    s = typeFor(s, 'w1', 0, 10);
    for (let t = 11; t <= 10 + 300; t += 1) s = tick(s, sec(t));
    // active until 2 minutes after the last key, then the clock stands
    const idle = clock(s, sec(310));
    expect(idle.paused).toBe(true);
    // the last key at second 9: active until second 129 (2 minutes later)
    expect(idle.total).toBe(9 + IDLE_MS / 1000 - 1);
    s = activity(s, sec(311));
    s = tick(s, sec(312));
    expect(clock(s, sec(312)).paused).toBe(false);
  });

  it('a hidden tab stops the clock and counts as a leave', () => {
    let s = startTracker(startLog(T0), T0);
    s = typeFor(s, 'w2', 0, 5);
    s = visibility(s, sec(5), false);
    for (let t = 6; t < 65; t += 1) s = tick(s, sec(t));
    expect(clock(s, sec(64)).total).toBe(5);
    s = visibility(s, sec(65), true);
    s = typeFor(s, 'w2', 65, 70);
    const log = snapshot(s);
    expect(log.leaves).toBe(1);
    expect(log.leaveSec).toBe(60);
    expect(clock(s, sec(70)).total).toBe(10);
    expect(parseWindows(log.w)[0].f).toContain('h');
  });

  it('a big text without keys is a jump; a paste is counted once per gesture', () => {
    let s = startTracker(startLog(T0), T0);
    s = typeFor(s, 'w2', 0, 3);
    s = input(s, sec(3), { inserted: 30, keyed: false, blockId: 'w2' });
    expect(s.log.jumps).toBe(0);
    s = input(s, sec(3.5), { inserted: 30, keyed: false, blockId: 'w2' });
    expect(s.log.jumps).toBe(1);
    expect(s.log.jumped).toBe(60);
    expect(s.log.typed).toBe(3);
    // more of the same burst: still one jump
    s = input(s, sec(4), { inserted: 50, keyed: false, blockId: 'w2' });
    expect(s.log.jumps).toBe(1);
    // a short dictated word later is ordinary text
    s = input(s, sec(10), { inserted: 6, keyed: false, blockId: 'w2' });
    expect(s.log.jumps).toBe(1);
    expect(s.log.typed).toBe(9);
    s = blocked(s, sec(11));
    s = blocked(s, sec(11.2));
    expect(s.log.pastes).toBe(1);
    const flags = parseWindows(snapshot(s).w).map((w) => w.f).join('');
    expect(flags).toContain('j');
    expect(flags).toContain('p');
  });

  it('a reload goes on from the stored log', () => {
    let s = startTracker(startLog(T0), T0);
    s = typeFor(s, 'w1', 0, 30);
    const stored = snapshot(s);
    let again = startTracker(stored, sec(100));
    again = focus(again, 'w1');
    again = typeFor(again, 'w1', 100, 110);
    expect(clock(again, sec(110)).total).toBe(40);
    expect(clock(again, sec(110)).task).toBe(40);
  });

  it('a long sleep between ticks adds nothing', () => {
    let s = startTracker(startLog(T0), T0);
    s = typeFor(s, 'w1', 0, 5);
    s = activity(s, sec(3600));
    s = tick(s, sec(3600));
    expect(clock(s, sec(3600)).total).toBeLessThanOrEqual(10);
  });
});

const focus = (s, id) => ({ ...s, blockId: id });
const words = (n) => Array.from({ length: n }, (_, i) => `sõna${i % 10}`).join(' ');

describe('the teacher report', () => {
  it('is null without a log', () => {
    expect(timeReport(doc, { 'w1:text': 'Tere' })).toBeNull();
  });

  it('a text written gradually is independent', () => {
    let s = startTracker(startLog(T0), T0);
    const text1 = words(60);
    s = typeFor(s, 'w1', 0, 600, Math.ceil(text1.length / 600));
    s = visibility(s, sec(600), false);
    s = visibility(s, sec(720), true);
    const text2 = words(80);
    s = typeFor(s, 'w2', 720, 1500, Math.ceil(text2.length / 780));
    const answers = { 'w1:text': text1, 'w2:text': text2, [TIME_KEY]: snapshot(s) };
    const r = timeReport(doc, answers);
    expect(r.activeMin).toBe(23);
    expect(r.pauseMin).toBe(2);
    expect(r.writing.map((t) => [t.id, t.min, t.words, t.minutes])).toEqual([['w1', 10, 60, 40], ['w2', 13, 80, 50]]);
    expect(r.words).toBe(140);
    expect(r.wpm).toBeCloseTo(6.1, 1);
    expect(r.leaves).toBe(1);
    expect(r.leaveMin).toBe(2);
    expect(r.verdict.ok).toBe(true);
    expect(r.verdict.text).toMatch(/iseseisev/);
    expect(r.segments.map((x) => x.kind)).toEqual(['write', 'pause', 'write']);
    expect(r.segments.reduce((sum, x) => sum + x.share, 0)).toBeCloseTo(100, 0);
  });

  it('a text that appeared at once or outside the clock is to check', () => {
    let s = startTracker(startLog(T0), T0);
    s = typeFor(s, 'w2', 0, 60);
    s = input(s, sec(61), { inserted: 400, keyed: false, blockId: 'w2' });
    s = blocked(s, sec(70));
    s = tick(s, sec(71));
    const r = timeReport(doc, { 'w2:text': `${words(10)} ${'x'.repeat(400)}`, [TIME_KEY]: snapshot(s) });
    expect(r.verdict.ok).toBe(false);
    expect(r.verdict.text).toMatch(/^Kontrolli: suur tekst ilmus korraga 1 kord; proovis kleepida 1 kord/);
    expect(r.segments.some((x) => x.kind === 'jump')).toBe(true);

    const before = timeReport(doc, { 'w1:text': words(200), [TIME_KEY]: snapshot(startTracker(startLog(T0), T0)) });
    expect(before.verdict.ok).toBe(false);
    expect(before.verdict.text).toMatch(/väljaspool ajaarvestust/);
  });

  it('a new sitting after a long gap is no pause', () => {
    let s = startTracker(startLog(T0), T0);
    s = typeFor(s, 'w1', 0, 60);
    s = startTracker(snapshot(s), sec(7200));
    s = typeFor(s, 'w1', 7200, 7260);
    const r = timeReport(doc, { 'w1:text': words(20), [TIME_KEY]: snapshot(s) });
    expect(r.sittings).toBe(2);
    expect(r.activeMin).toBe(2);
    expect(r.pauseMin).toBe(0);
  });

  it('reads a damaged window string without failing', () => {
    const log = { ...startLog(T0), w: 'x 3,10,0, 4,99,abc,j 5' };
    const r = timeReport(doc, { [TIME_KEY]: log });
    expect(r).not.toBeNull();
    expect(r.activeMin).toBe(0);
  });
});

describe('kontrollija #1692', () => {
  it('every typed character marks the counters for saving (closing early keeps them)', () => {
    let s = startTracker(startLog(T0), T0);
    s = input(s, sec(1), { inserted: 3, keyed: true, blockId: 'w1' });
    expect(s.dirty).toBe(true);
    expect(snapshot(s).typed).toBe(3);
    // a focus change without text is no change of the counters
    expect(input({ ...s, dirty: false }, sec(2), { inserted: 0, blockId: 'w2' }).dirty).toBe(false);
  });

  it('text written before the clock started is „written before”: not checked, not in the speed', () => {
    const old = Array.from({ length: 100 }, () => 'vana').join(' ');
    const before = writtenText(doc, { 'w1:text': old, 'g:0': 'olen' });
    expect(before).toEqual({ words: 100, chars: 400 });
    const log0 = startLog(T0, before);
    expect(log0.pre).toEqual({ words: 100, chars: 400 });
    expect(startLog(T0, { words: 0, chars: 0 }).pre).toBeUndefined();
    // 2 minutes of typing 10 new words (one character a second)
    let s = startTracker(log0, T0);
    s = typeFor(s, 'w1', 0, 120);
    const text = `${old} ${Array.from({ length: 10 }, () => 'uus').join(' ')}`;
    const r = timeReport(doc, { 'w1:text': text, [TIME_KEY]: snapshot(s) });
    expect(r.preWords).toBe(100);
    expect(r.untracked).toBe(0);
    expect(r.wpm).toBe(5);
    expect(r.verdict.ok).toBe(true);
    // the same text without „pre” (the old behaviour) would have been checked
    const bad = timeReport(doc, { 'w1:text': text, [TIME_KEY]: { ...snapshot(s), pre: undefined } });
    expect(bad.verdict.ok).toBe(false);
  });
});
