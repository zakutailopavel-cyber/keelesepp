'use strict';
// Fictional data only (the repository is public).
const test = require('node:test');
const assert = require('node:assert/strict');
const { lessonSources, worksheetTexts, lessonAssignments } = require('./lessonSources');

const sheet = { meta: { title: 'Vanalinn' }, blocks: [
  { type: 'reading', text: 'Tallinna vanalinn on väga vana ja ilus.', image: 'https://example.com/a.png' },
  { type: 'choice', items: [{ q: 'Kus on <b>Raekoja plats</b> linnas?', options: ['all', 'üleval'] }] },
  { type: 'reading', text: 'Tallinna vanalinn on väga vana ja ilus.' },
] };

test('worksheetTexts: every text of three or more words, tags out, no links, no duplicates', () => {
  assert.deepEqual(worksheetTexts(sheet), ['Tallinna vanalinn on väga vana ja ilus.', 'Kus on Raekoja plats linnas?']);
  assert.deepEqual(worksheetTexts(null), []);
});

test('lessonAssignments: the sheets of the lesson room or of the lesson day', () => {
  const list = [
    { id: 'a', liveRoomKey: 'room1', liveOpenedAt: '2026-11-01T10:00:00Z', worksheetDoc: sheet },
    { id: 'b', liveRoomKey: 'room9', liveOpenedAt: '2026-12-01T09:00:00Z', worksheetDoc: sheet },
    { id: 'c', liveRoomKey: 'room9', liveOpenedAt: '2026-11-20T09:00:00Z', worksheetDoc: sheet },
    { id: 'd', liveRoomKey: 'room1' },
  ];
  assert.deepEqual(lessonAssignments(list, { roomKey: 'room1', startedAt: '2026-12-01T08:55:00Z' }).map((a) => a.id), ['a', 'b', 'c']);
});

test('lessonAssignments: a sheet of the last 14 days counts (the lesson goes on with the reading text of the lesson before)', () => {
  const at = '2026-12-06T13:00:00Z';
  const list = [
    { id: 'prev', liveRoomKey: 'roomOld', liveOpenedAt: '2026-11-29T13:02:00Z', worksheetDoc: sheet },   // 7 days before
    { id: 'homework', assignedAt: '2026-11-25T10:00:00Z', worksheetData: sheet },                       // assigned, never opened live
    { id: 'old', liveRoomKey: 'roomOlder', liveOpenedAt: '2026-11-15T13:00:00Z', worksheetDoc: sheet },  // 21 days before
    { id: 'later', liveRoomKey: 'roomNext', liveOpenedAt: '2026-12-08T13:00:00Z', worksheetDoc: sheet }, // after the lesson
    { id: 'reopened', liveRoomKey: 'roomNext', assignedAt: '2026-11-01T10:00:00Z', liveOpenedAt: '2026-12-08T13:00:00Z', worksheetDoc: sheet },
    { id: 'empty', liveOpenedAt: '2026-12-01T13:00:00Z' },                                              // no sheet
  ];
  assert.deepEqual(lessonAssignments(list, { roomKey: 'roomNow', startedAt: at }).map((a) => a.id), ['prev', 'homework']);
  assert.deepEqual(lessonAssignments(list, { roomKey: 'roomNow', startedAt: at, recentDays: 30 }).map((a) => a.id), ['prev', 'homework', 'old']);
  assert.deepEqual(lessonAssignments(list, { roomKey: 'roomNow', startedAt: '' }).map((a) => a.id), []);
});

function fakeDb({ invitation, assignments }) {
  let reads = 0;
  return {
    reads: () => reads,
    collection(name) {
      if (name === 'liveLessonInvitations') return { doc: () => ({ get: async () => { reads += 1; return { exists: !!invitation, get: (k) => invitation?.[k] }; } }) };
      return { where: () => ({ get: async () => { reads += 1; return { docs: assignments.map((a) => ({ id: a.id, data: () => a })) }; } }) };
    },
  };
}

test('lessonSources: room key from the invitation, the student read once with a cache', async () => {
  const db = fakeDb({ invitation: { roomKey: 'roomX' }, assignments: [{ id: 'a', liveRoomKey: 'roomX', worksheetDoc: sheet }] });
  const cache = new Map();
  const rec = { studentId: 's1', invitationId: 'inv1', startedAt: '2026-12-01T10:00:00Z' };
  assert.equal((await lessonSources(db, rec, { cache })).length, 2);
  await lessonSources(db, rec, { cache });
  assert.equal(db.reads(), 3); // 2 invitations + 1 assignments query
});

test('lessonSources: a failure gives [] and a log line, never a throw', async () => {
  const lines = [];
  const db = { collection: () => { throw new Error('offline'); } };
  assert.deepEqual(await lessonSources(db, { studentId: 's1', invitationId: 'i' }, { log: (...a) => lines.push(a.join(' ')) }), []);
  assert.match(lines[0], /offline/);
  assert.deepEqual(await lessonSources(db, {}), []);
});
