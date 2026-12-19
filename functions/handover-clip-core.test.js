'use strict';
// Fictional data only (the repository is public).
const test = require('node:test');
const assert = require('node:assert/strict');
const { staffActor, cardIdOf, mayHear, newestClip } = require('./handover-clip-core');

const NOW = Date.parse('2026-12-18T12:00:00Z');
const card = { studentId: 's1', scheduleId: 'sch1', forTeacherUid: 'sub', status: 'confirmed', expiresAt: new Date('2026-12-20T00:00:00Z') };
const student = { teacherUid: 'own', teacherUids: ['own', 'second'] };
const schedule = { teacherUid: 'sub' };
const teacher = (uid) => ({ uid, role: 'teacher' });

test('staffActor: admin and teachers only; disabled, pending, learners and parents get nothing', () => {
  assert.deepEqual(staffActor({ uid: 'a' }, { role: 'admin' }), { uid: 'a', role: 'admin' });
  assert.deepEqual(staffActor({ uid: 't' }, { role: 'teacher' }), { uid: 't', role: 'teacher' });
  assert.equal(staffActor({ uid: 't' }, { role: 'teacher', disabled: true }), null);
  assert.equal(staffActor({ uid: 't' }, { role: 'teacher', approvalStatus: 'pending' }), null);
  assert.equal(staffActor({ uid: 'st' }, { role: 'student' }), null);
  assert.equal(staffActor({ uid: 'p' }, { role: 'parent' }), null);
  assert.equal(staffActor({ uid: 'f' }, { role: 'finance' }), null);
  assert.equal(staffActor({}, { role: 'admin' }), null);
});

test('cardIdOf: only the card id pattern', () => {
  assert.equal(cardIdOf('sch1_2026-12-19'), 'sch1_2026-12-19');
  assert.equal(cardIdOf('../x'), '');
  assert.equal(cardIdOf(''), '');
  assert.equal(cardIdOf({}), '');
});

test('mayHear: the admin and the card\'s own teachers always', () => {
  assert.equal(mayHear({ uid: 'a', role: 'admin' }, { card, student, schedule, now: NOW }), true);
  assert.equal(mayHear(teacher('own'), { card, student, schedule, now: NOW }), true);
  assert.equal(mayHear(teacher('second'), { card: { ...card, status: 'draft' }, student, schedule, now: NOW }), true);
  assert.equal(mayHear(teacher('other'), { card, student, schedule, now: NOW }), false);
});

test('mayHear: the substitute only while the confirmed card is theirs and not expired', () => {
  const sub = teacher('sub');
  assert.equal(mayHear(sub, { card, student, schedule, now: NOW }), true);
  assert.equal(mayHear(sub, { card: { ...card, status: 'draft' }, student, schedule, now: NOW }), false, 'draft');
  assert.equal(mayHear(sub, { card, student, schedule, now: Date.parse('2026-12-20T00:00:01Z') }), false, 'expired');
  assert.equal(mayHear(sub, { card, student, schedule: { teacherUid: 'someone' }, now: NOW }), false, 'lesson moved to another teacher');
  assert.equal(mayHear(sub, { card, student, schedule: null, now: NOW }), false, 'lesson deleted');
  assert.equal(mayHear(sub, { card: { ...card, forTeacherUid: 'x' }, student, schedule, now: NOW }), false, 'not the card\'s substitute');
  assert.equal(mayHear(null, { card, student, schedule, now: NOW }), false);
});

test('newestClip: the newest lesson with a clip, audio kept, path inside its own folder', () => {
  const recs = [
    { id: 'r1', startedAt: '2026-12-10T10:00:00Z', studentClip: { path: 'lessonRecordings/r1/student-clip.m4a', ms: 18000 } },
    { id: 'r2', startedAt: '2026-12-15T10:00:00Z', studentClip: { none: true } },
    { id: 'r3', startedAt: '2026-12-16T10:00:00Z', studentClip: { path: 'lessonRecordings/r3/student-clip.m4a', ms: 20000 }, audioDeletedAt: 'x' },
    { id: 'r4', startedAt: '2026-12-17T10:00:00Z', studentClip: { path: 'lessonRecordings/other/student-clip.m4a' } },
  ];
  assert.deepEqual(newestClip(recs, NOW), { id: 'r1', path: 'lessonRecordings/r1/student-clip.m4a', date: '2026-12-10', ms: 18000 });
  assert.equal(newestClip([{ id: 'old', startedAt: '2026-09-01T10:00:00Z', studentClip: { path: 'lessonRecordings/old/student-clip.m4a' } }], NOW), null, '60 days');
  assert.equal(newestClip([], NOW), null);
});
