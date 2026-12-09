import { describe, expect, it } from 'vitest';
import { practiceDaysOf } from '../practice/progress.js';
import { retentionRisk } from '../retention/retentionRisk.js';
import { learnerSnapshot } from './learnerSnapshot.js';
import { activityFeed } from './activityFeed.js';
import { lastSeenOf } from '../../services/firebase/presence.js';

// SYSTEM_MAP fix 1 (2026-12-10): Harjuta days (users.practice.learnDays) are seen by the staff views, not only the old
// „Minu vead” days. Fictional data only.
const now = Date.parse('2026-12-10T15:00:00');
const harjutaOnly = { today: { date: '2026-12-09', done: ['words'], xp: 12 }, xp: 40, learnDays: ['2026-11-28', '2026-12-05', '2026-12-09'] };

describe('practiceDaysOf', () => {
  it('joins learnDays and the old days, sorted, once each, only real dates', () => {
    expect(practiceDaysOf({ days: ['2026-12-05', '2026-11-01'], learnDays: ['2026-12-05', '2026-12-09', 'eile'] })).toEqual(['2026-11-01', '2026-12-05', '2026-12-09']);
    expect(practiceDaysOf(null)).toEqual([]);
  });
});

describe('a learner who only uses Harjuta', () => {
  it('is not „never practised” on the risk list', () => {
    const base = { students: [{ id: 's1', name: 'Mari Tamm' }], scheduledIds: ['s1'], overdueInvoices: [{ studentId: 's1' }], words: [{ studentId: 's1', reviewedAt: '2026-10-01T10:00:00Z' }], now };
    const before = retentionRisk({ ...base, seen: new Map([['s1', { lastSeenAt: 0, practice: { days: [] } }]]) });
    expect(before.risky[0]?.reasons || []).toContain('pole 2 nädalat ise harjutanud');
    const after = retentionRisk({ ...base, seen: new Map([['s1', { lastSeenAt: 0, practice: harjutaOnly }]]) });
    expect(after.risky).toHaveLength(0);
  });

  it('shows the Harjuta days in the learner snapshot and counts them as own study', () => {
    const snap = learnerSnapshot({ now, presence: { hasAccount: true, lastSeenAt: Date.parse('2026-12-09T18:00:00'), practice: harjutaOnly } });
    expect(snap.harjuta).toEqual({ label: 'eile', days30: 3 });
    expect(snap.errorsReview).toBeNull();
    expect(snap.lastActivity.kind).toBe('Harjutas');
    expect(snap.signals.some((s) => /Pole/.test(s.text))).toBe(false);
    expect(learnerSnapshot({ now, presence: { hasAccount: true, practice: null } }).harjuta).toBeNull();
  });

  it('lists the Harjuta days in the activity feed without repeating a „Minu vead” day', () => {
    const feed = activityFeed({ now, presence: { practice: { ...harjutaOnly, days: ['2026-12-09'], errorsDate: '2026-12-09', errorsPct: 70 } } });
    const kinds = feed.map((item) => item.kind);
    expect(kinds.filter((k) => k === 'errors')).toHaveLength(1);
    expect(kinds.filter((k) => k === 'practice')).toHaveLength(2);
  });

  it('counts the last Harjuta day as the last time seen', () => {
    expect(lastSeenOf({ lastSeenAt: 0, practice: harjutaOnly })).toBe(Date.parse('2026-12-09T12:00:00'));
    expect(lastSeenOf({ lastSeenAt: Date.parse('2026-12-10T09:00:00'), practice: harjutaOnly })).toBe(Date.parse('2026-12-10T09:00:00'));
  });
});
