import { describe, expect, it } from 'vitest';
import { dayLabel, duration, latestDay, recentItems, responseStatus, statCards, tallinnDayOf, timelineRuns, trackFor } from './teacherReviewModel.js';

const MIN = 60 * 1000;
const numbers = {
  lang: 'et', separated: true, lessonMs: 56 * MIN, goalMs: 19 * MIN, studentTargetMs: 4 * MIN, studentMs: 12 * MIN, teacherMs: 27 * MIN,
  teacherTargetShare: 0.11, teacherTalkShare: 0.69, longTurns: 1, longestTurn: { startMs: 0, ms: 90 * 1000 },
};

describe('teacher review model', () => {
  it('stat cards as in the mockup', () => {
    const cards = statCards({ lang: 'et', numbers });
    expect(cards.map((c) => [c.value, c.tone])).toEqual([['4 min', 'warn'], ['27 / 12', ''], ['11 %', 'warn'], ['1', 'ok']]);
    expect(cards[0].label).toBe('õpilane rääkis eesti keeles (eesmärk ≥ 19)');
    expect(cards[3].label).toBe('pikk vastus õpilaselt (pikim 1,5 min)');
  });

  it('a classroom recording without voices shows two numbers', () => {
    const cards = statCards({ lang: 'et', numbers: { separated: false, lessonMs: 45 * MIN, allTargetShare: 0.62 } });
    expect(cards.map((c) => c.value)).toEqual(['45 min', '62 %']);
  });

  it('timeline runs in %', () => {
    expect(timelineRuns('ttoo-')).toEqual([{ kind: 'target', share: 40 }, { kind: 'other', share: 40 }, { kind: 'quiet', share: 20 }]);
    expect(timelineRuns('')).toEqual([]);
  });

  it('the latest lesson day before today, at most a week back', () => {
    const now = new Date('2026-12-20T07:00:00Z');
    const items = [
      { recordingId: 'today', startedAt: '2026-12-20T06:30:00Z' },
      { recordingId: 'b', startedAt: '2026-12-19T15:00:00Z' },
      { recordingId: 'a', startedAt: '2026-12-19T09:00:00Z' },
      { recordingId: 'old', startedAt: '2026-12-17T09:00:00Z' },
    ];
    const day = latestDay(items, now);
    expect(day.day).toBe('2026-12-19');
    expect(day.items.map((x) => x.recordingId)).toEqual(['a', 'b']);
    expect(dayLabel(day.day, now)).toBe('eile');
    expect(latestDay([{ recordingId: 'old', startedAt: '2026-12-17T09:00:00Z' }], now).day).toBe('2026-12-17');
    expect(dayLabel('2026-12-17', now)).toBe('17.12');
    expect(latestDay([{ recordingId: 'x', startedAt: '2026-12-01T09:00:00Z' }], now)).toBe(null);
    // a lesson at 23:30 Tallinn time belongs to that Tallinn day
    expect(tallinnDayOf('2026-12-18T21:30:00Z')).toBe('2026-12-18');
  });

  it('owner list: last 30 days, newest first', () => {
    const now = new Date('2026-12-20T07:00:00Z');
    const list = recentItems([{ recordingId: 'a', startedAt: '2026-12-10T09:00:00Z' }, { recordingId: 'b', startedAt: '2026-12-19T09:00:00Z' }, { recordingId: 'c', startedAt: '2026-10-01T09:00:00Z' }], now);
    expect(list.map((x) => x.recordingId)).toEqual(['b', 'a']);
  });

  it('statuses, durations, tracks', () => {
    expect(responseStatus(null)).toBe('new');
    expect(responseStatus({ status: 'read' })).toBe('read');
    expect(responseStatus({ status: 'disagree', text: 'x' })).toBe('disagree');
    expect(duration(42000)).toBe('42 s');
    expect(trackFor({ key: 'more-target' })).toBe('teacher');
    expect(trackFor({ key: 'llm-hea-0' })).toBe('student');
  });
});
