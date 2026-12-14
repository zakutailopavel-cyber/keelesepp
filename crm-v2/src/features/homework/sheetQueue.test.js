import { describe, expect, it } from 'vitest';
import { compareQueue, isArchivedDone, isLiveNow, isSheetMissed, learnerView, lockedSheetIds, reassignDue, sheetPercent, sheetQueue, visibleAssignments } from './sheetQueue.js';
import { mergeTasks } from './taskList.js';

const TODAY = '2026-12-11';
const NOW = Date.parse('2026-12-11T10:00:00');
const sheet = (id, extra = {}) => ({ id, studentId: 's1', title: `Leht ${id}`, status: 'active', answers: {}, assignedAt: '2026-12-01T09:00:00.000Z', ...extra });
const ids = (list) => list.map((item) => item.id);

describe('sheetQueue', () => {
  it('keeps at most three sheets in „Praegu”, the nearest deadline first, the rest locked', () => {
    const q = sheetQueue([
      sheet('a', { dueDate: '2026-12-20' }), sheet('b', { dueDate: '2026-12-12' }), sheet('c'),
      sheet('d', { dueDate: '2026-12-14' }), sheet('e', { dueDate: '2026-12-13' }),
    ], { today: TODAY, now: NOW });
    expect(ids(q.current)).toEqual(['b', 'e', 'd']);
    expect(ids(q.next)).toEqual(['a', 'c']);
  });

  it('a teacher\'s test (alwaysOpen) is never locked, even over the limit', () => {
    const q = sheetQueue([
      sheet('b', { dueDate: '2026-12-12' }), sheet('e', { dueDate: '2026-12-13' }), sheet('d', { dueDate: '2026-12-14' }),
      sheet('t', { dueDate: '2026-12-27', alwaysOpen: true }), sheet('c'),
    ], { today: TODAY, now: NOW });
    expect(ids(q.current)).toEqual(['b', 'e', 'd', 't']);
    expect(ids(q.next)).toEqual(['c']);
  });

  it('same deadline: the order given, then Avasta → Harjuta → Kasuta', () => {
    const at = '2026-12-05T09:00:00.000Z';
    const q = sheetQueue([
      sheet('k', { dueDate: '2026-12-15', assignedAt: at, lessonId: 'L1', phase: 'transfer' }),
      sheet('h', { dueDate: '2026-12-15', assignedAt: at, lessonId: 'L1', phase: 'practice' }),
      sheet('v', { dueDate: '2026-12-15', assignedAt: '2026-12-01T09:00:00.000Z', title: 'Vanem' }),
      sheet('a', { dueDate: '2026-12-15', assignedAt: at, lessonId: 'L1', title: 'Tund · Avasta' }),
    ], { today: TODAY, now: NOW });
    expect(ids(q.current)).toEqual(['v', 'a', 'h']);
    expect(ids(q.next)).toEqual(['k']);
  });

  it('a begun sheet and a sheet on the Live board now are never locked', () => {
    const q = sheetQueue([
      sheet('a', { dueDate: '2026-12-12' }), sheet('b', { dueDate: '2026-12-12' }), sheet('c', { dueDate: '2026-12-12' }),
      sheet('started', { dueDate: '2026-12-30', answers: { x: 'y' } }),
      sheet('live', { dueDate: '2026-12-30', liveRoomKey: 'room1', liveOpenedAt: '2026-12-11T09:30:00' }),
    ], { today: TODAY, now: NOW });
    expect(ids(q.current)).toEqual(expect.arrayContaining(['started', 'live']));
    expect(q.current).toHaveLength(3);
    expect(ids(q.current)[0]).toBe('a');
  });

  it('a submitted sheet frees its place for the next one', () => {
    const list = [sheet('a', { dueDate: '2026-12-12' }), sheet('b', { dueDate: '2026-12-13' }), sheet('c', { dueDate: '2026-12-14' }), sheet('d', { dueDate: '2026-12-15' })];
    expect(ids(sheetQueue(list, { today: TODAY, now: NOW }).next)).toEqual(['d']);
    list[0] = { ...list[0], status: 'done', completedAt: '2026-12-11T08:00:00' };
    const q = sheetQueue(list, { today: TODAY, now: NOW });
    expect(ids(q.current)).toEqual(['b', 'c', 'd']);
    expect(q.next).toEqual([]);
  });

  it('a deadline more than 7 days ago: missed (out of the queue), unless it is on the board now', () => {
    const q = sheetQueue([
      sheet('old', { dueDate: '2026-12-03' }), sheet('edge', { dueDate: '2026-12-04' }),
      sheet('liveOld', { dueDate: '2026-12-01', liveRoomKey: 'r', liveOpenedAt: '2026-12-11T09:00:00' }),
    ], { today: TODAY, now: NOW });
    expect(ids(q.missed)).toEqual(['old']);
    expect(ids(q.current)).toEqual(['liveOld', 'edge']);
  });
});

describe('small rules', () => {
  it('Live now: a real room opened within 12 hours; the prep shelf is not a lesson', () => {
    expect(isLiveNow({ liveRoomKey: 'r', liveOpenedAt: '2026-12-11T09:00:00' }, NOW)).toBe(true);
    expect(isLiveNow({ liveRoomKey: 'r', liveOpenedAt: '2026-12-10T09:00:00' }, NOW)).toBe(false);
    expect(isLiveNow({ liveRoomKey: 'prep_s1', liveOpenedAt: '2026-12-11T09:00:00' }, NOW)).toBe(false);
    expect(isLiveNow({ liveRoomKey: 'r' }, NOW)).toBe(false);
  });
  it('missed and archive use „more than 7 days”', () => {
    expect(isSheetMissed(sheet('x', { dueDate: '2026-12-04' }), TODAY, NOW)).toBe(false);
    expect(isSheetMissed(sheet('x', { dueDate: '2026-12-03' }), TODAY, NOW)).toBe(true);
    expect(isSheetMissed(sheet('x', { dueDate: '2026-12-03', status: 'done' }), TODAY, NOW)).toBe(false);
    expect(isArchivedDone('2026-12-04T15:00:00', TODAY)).toBe(false);
    expect(isArchivedDone('2026-12-03T15:00:00', TODAY)).toBe(true);
    expect(isArchivedDone('', TODAY)).toBe(false);
  });
  it('queue order without deadlines: the earlier given first', () => {
    expect(compareQueue(sheet('a', { assignedAt: '2026-12-02T09:00:00Z' }), sheet('b', { assignedAt: '2026-12-01T09:00:00Z' }))).toBeGreaterThan(0);
  });
  it('percent answered and a new deadline', () => {
    const progress = () => ({ answered: 2, total: 5 });
    expect(sheetPercent({ worksheetDoc: { blocks: [{}] }, answers: {} }, progress)).toBe(40);
    expect(sheetPercent({ worksheetDoc: { blocks: [] } }, progress)).toBe(null);
    expect(reassignDue('2026-12-11')).toBe('2026-12-18');
  });
});

describe('learnerView (rows of mergeTasks)', () => {
  it('hides locked and missed sheets, archives old done work, leaves free tasks as they are', () => {
    const tasks = mergeTasks({
      assignments: [
        sheet('a', { dueDate: '2026-12-12' }), sheet('b', { dueDate: '2026-12-13' }), sheet('c', { dueDate: '2026-12-14' }),
        sheet('d', { dueDate: '2026-12-15' }), sheet('gone', { dueDate: '2026-12-01' }),
        sheet('doneOld', { status: 'done', completedAt: '2026-12-01T10:00:00' }),
        sheet('doneNew', { status: 'done', completedAt: '2026-12-10T10:00:00' }),
      ],
      homework: [{ id: 'h1', studentId: 's1', task: 'Loe tekst', status: 'Ootel', due: '2026-12-20' }],
    });
    const view = learnerView(tasks, { today: TODAY, now: NOW });
    expect(view.current.map((task) => task.sheet.id)).toEqual(['a', 'b', 'c']);
    expect(view.next.map((task) => task.sheet.id)).toEqual(['d']);
    expect(view.missed.map((task) => task.sheet.id)).toEqual(['gone']);
    expect(view.archive.map((task) => task.sheet.id)).toEqual(['doneOld']);
    const visible = view.visible.map((task) => task.key);
    expect(visible).toEqual(expect.arrayContaining(['sheet-a', 'sheet-b', 'sheet-c', 'sheet-doneNew', 'homework-h1']));
    expect(visible).not.toContain('sheet-d');
    expect(visible).not.toContain('sheet-gone');
    expect(visible).not.toContain('sheet-doneOld');
  });
  it('two learners (a family) queue each on their own', () => {
    const list = ['a', 'b', 'c', 'd'].flatMap((id) => [sheet(`${id}1`, { studentId: 's1', dueDate: '2026-12-15' }), sheet(`${id}2`, { studentId: 's2', dueDate: '2026-12-15' })]);
    const view = learnerView(mergeTasks({ assignments: list }), { today: TODAY, now: NOW });
    expect(view.current).toHaveLength(6);
    expect(view.next).toHaveLength(2);
  });
});

describe('Kodutööd: locked sheets do not count', () => {
  it('lockedSheetIds as of a moment: work done later was open then, work given later did not exist', () => {
    const list = [
      sheet('a', { dueDate: '2026-12-05' }), sheet('b', { dueDate: '2026-12-06' }), sheet('c', { dueDate: '2026-12-07' }),
      sheet('d', { dueDate: '2026-12-08' }),
      sheet('later', { dueDate: '2026-12-09', assignedAt: '2026-12-20T09:00:00Z' }),
      sheet('self', { source: 'self_study' }),
    ];
    expect([...lockedSheetIds(list, NOW)]).toEqual(['d']);
    // a done before the moment frees its place; done after it did not
    list[0] = { ...list[0], status: 'done', completedAt: '2026-12-04T10:00:00' };
    expect([...lockedSheetIds(list, NOW)]).toEqual([]);
    list[0] = { ...list[0], completedAt: '2026-12-12T10:00:00' };
    expect([...lockedSheetIds(list, NOW)]).toEqual(['d']);
    expect(ids(visibleAssignments(list, NOW))).not.toContain('d');
  });
});
