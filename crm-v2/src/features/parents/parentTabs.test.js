import { describe, expect, it } from 'vitest';
import { DEFAULT_TAB, placeOf, scheduleRows, tabFromHash, timesAsk, visibleTabs } from './parentTabs.js';

const poll = (over = {}) => ({ announcement: { id: 'a', title: 'Ajad', responseType: 'availability', activeFrom: '2026-12-10', activeTo: '2026-12-20', publishedAt: '2026-12-10T08:00:00.000Z', ...over }, target: { key: 'c_s1', kind: 'parent', studentId: 's1' }, response: null });

describe('parentTabs', () => {
  it('tabs from the link; a phone has four and opens the computer-only ones where their content is', () => {
    expect(tabFromHash('')).toBe(DEFAULT_TAB);
    expect(tabFromHash('#tunniplaan')).toBe('tunniplaan');
    expect(tabFromHash('#tunnid')).toBe('tunniplaan');
    expect(tabFromHash('#sobivad-ajad')).toBe('tunniplaan');
    expect(tabFromHash('#midagi')).toBe('ulevaade');
    expect(tabFromHash('#tahvlid', false)).toBe('areng');
    expect(tabFromHash('#teated', false)).toBe('ulevaade');
    expect(visibleTabs(false).map((tab) => tab.id)).toEqual(['ulevaade', 'tunniplaan', 'areng', 'arved']);
    expect(visibleTabs(true)).toHaveLength(6);
  });

  it('the blue box only while a poll is active for this child and its times are missing or older than the poll', () => {
    const today = '2026-12-13';
    const mine = (item) => ({ pending: [item], past: [] });
    expect(timesAsk({ announcements: mine(poll()), studentIds: ['s1'], availability: null, today })).toEqual({ deadline: '2026-12-20', title: 'Ajad' });
    expect(timesAsk({ announcements: mine(poll()), studentIds: ['s1'], availability: { slots: ['Mon-16:00'], changedAt: '2026-12-01T00:00:00.000Z' }, today })).not.toBeNull();
    expect(timesAsk({ announcements: mine(poll()), studentIds: ['s1'], availability: { slots: ['Mon-16:00'], changedAt: '2026-12-11T00:00:00.000Z' }, today })).toBeNull();
    expect(timesAsk({ announcements: mine({ ...poll(), response: { answeredAt: 'x' } }), studentIds: ['s1'], availability: null, today })).toBeNull();
    expect(timesAsk({ announcements: mine(poll()), studentIds: ['s2'], availability: null, today })).toBeNull();
    expect(timesAsk({ announcements: mine(poll({ responseType: 'read' })), studentIds: ['s1'], availability: null, today })).toBeNull();
    expect(timesAsk({ announcements: mine(poll({ activeTo: '2026-12-12' })), studentIds: ['s1'], availability: null, today })).toBeNull();
    expect(timesAsk({ announcements: mine(poll({ activeTo: '' })), studentIds: ['s1'], availability: null, today })).toEqual({ deadline: '', title: 'Ajad' });
    expect(timesAsk({ announcements: null, studentIds: ['s1'], availability: null, today })).toBeNull();
  });

  it('the school holidays sit among the lessons; the place is shown when known', () => {
    const lessons = [{ occurrenceId: 'l1', occurrenceDate: '2026-12-14', time: '16:00' }, { occurrenceId: 'l2', occurrenceDate: '2026-12-21', time: '16:00' }];
    const rows = scheduleRows(lessons, { today: '2026-12-13', until: '2027-01-09' });
    expect(rows.map((row) => `${row.kind} ${row.date}`)).toEqual(['lesson 2026-12-14', 'holiday 2026-12-21', 'lesson 2026-12-21']);
    expect(scheduleRows([], { today: '2026-12-28', until: '2027-01-20' })[0]).toMatchObject({ kind: 'holiday', date: '2026-12-28' });
    expect(scheduleRows([], { today: '2027-01-10', until: '2027-02-05' })).toEqual([]);
    expect(placeOf({ online: true, roomName: 'Kabinet 2' })).toBe('veebis');
    expect(placeOf({ roomName: 'Kabinet 2' })).toBe('Kabinet 2');
    expect(placeOf({})).toBe('');
  });
});
