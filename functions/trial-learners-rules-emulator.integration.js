'use strict';
// Proovimoodul (docs/PROOVIMOODUL.md) against the real Firestore rules: a trial account (role 'trial') is made only while
// the owner has opened the trial or for a tester's e-mail; a trial learner reads and writes only his own trialLearners
// doc (talksUsed only grows, ≤ 3), the sheets of the two trial modules' lessons 1–5 and talks 1–3; admins read all and
// keep their own fields; a trial learner never reaches student cards, lessons, invoices or the course.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');

const PROJECT = 'demo-keelesepp-finance';
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const dbHost = process.env.FIRESTORE_EMULATOR_HOST;

function safe() {
  assert.equal(process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT, PROJECT);
  for (const h of [authHost, dbHost]) assert.match(h || '', /^(127\.0\.0\.1|localhost):\d+$/);
}

const stamp = () => `${Date.now()}-${Math.random().toString(36).slice(2)}`;
async function signUp(email = `tl-${stamp()}@example.com`) {
  const r = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password: 'emulator-only-password', returnSecureToken: true }),
  });
  const b = await r.json();
  assert.ok(b.idToken);
  return { token: b.idToken, uid: JSON.parse(Buffer.from(b.idToken.split('.')[1], 'base64url')).sub, email };
}
async function account(role, email) {
  const who = await signUp(email);
  await admin.firestore().doc(`users/${who.uid}`).set({ role });
  return who;
}

function enc(v) {
  if (v === null) return { nullValue: null };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  if (typeof v === 'object') return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  return { stringValue: String(v) };
}
const base = () => `http://${dbHost}/v1/projects/${PROJECT}/databases/(default)/documents`;
const body = (data) => JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, enc(v)])) });
const headers = (who) => (who ? { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' } : { 'Content-Type': 'application/json' });
const write = async (who, path, data) => (await fetch(`${base()}/${path}`, { method: 'PATCH', headers: headers(who), body: body(data) })).status;
const patch = async (who, path, data) => {
  const mask = Object.keys(data).map((k) => `updateMask.fieldPaths=${k}`).join('&');
  return (await fetch(`${base()}/${path}?${mask}`, { method: 'PATCH', headers: headers(who), body: body(data) })).status;
};
const read = async (who, path) => (await fetch(`${base()}/${path}`, { headers: headers(who) })).status;
const listAll = async (who, collectionId) => (await fetch(`${base()}:runQuery`, { method: 'POST', headers: headers(who), body: JSON.stringify({ structuredQuery: { from: [{ collectionId }] } }) })).status;

const at = '2030-01-10T10:00:00.000Z';
const profile = (who, extra = {}) => ({ role: 'trial', displayName: 'Proovija', email: who.email, createdAt: '2030-01-10', termsAcceptedAt: at, termsVersion: '2025-08-10', ...extra });
const learner = (who, extra = {}) => ({ uid: who.uid, name: 'Proovija', track: 'a2', lang: 'ru', goal: 'too', createdAt: at, lastActiveAt: at, done: {}, talksUsed: 0, ...extra });

test('trial accounts: closed by default, testers and the owner\'s flag open them; trial data stays the learner\'s own', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const fs = admin.firestore();
  await fs.doc('trialConfig/flag').delete();
  await fs.doc('trialConfig/testers').delete();
  const boss = await account('admin');
  const teacher = await account('teacher');

  // closed: nobody makes a trial account
  const early = await signUp();
  assert.equal(await write(early, `users/${early.uid}`, profile(early)), 403, 'closed trial: no trial account');

  // the flag: anyone reads it; only the owner opens it; testers only admins
  assert.equal(await read(null, 'trialConfig/flag'), 404, 'the flag is readable without login (missing → 404, not 403)');
  assert.equal(await write(boss, 'trialConfig/flag', { open: true }), 403, 'an admin who is not the owner cannot open the trial');
  assert.equal(await write(teacher, 'trialConfig/testers', { emails: [] }), 403, 'a teacher cannot edit testers');
  const testerEmail = `tester-${stamp()}@example.com`;
  assert.equal(await write(boss, 'trialConfig/testers', { emails: [testerEmail] }), 200, 'an admin lists testers');
  assert.equal(await write(boss, 'trialConfig/other', { x: 1 }), 403, 'no other config doc');

  // a tester's e-mail makes a trial account; the shape is fixed
  const tester = await signUp(testerEmail);
  assert.equal(await read(tester, 'trialConfig/testers'), 403, 'the testers list is admins only');
  assert.equal(await write(tester, `users/${tester.uid}`, profile(tester, { approvalStatus: 'approved' })), 403, 'no approval field');
  assert.equal(await write(tester, `users/${tester.uid}`, profile(tester, { role: 'student' })), 403, 'a student needs approval as before');
  assert.equal(await write(tester, `users/${tester.uid}`, profile(tester, { email: 'someone@example.com' })), 403, 'own e-mail only');
  assert.equal(await write(tester, `users/${tester.uid}`, profile(tester, { linkedStudentIds: ['x'] })), 403, 'no card links');
  assert.equal(await write(tester, `users/${tester.uid}`, profile(tester)), 200, 'a tester makes his trial account');
  assert.equal(await patch(tester, `users/${tester.uid}`, { role: 'student' }), 403, 'a trial account cannot become a student');
  const stranger = await signUp();
  assert.equal(await write(stranger, `users/${stranger.uid}`, profile(stranger)), 403, 'not a tester: no trial account');

  // the owner's flag open (set here with the Admin SDK: the owner's e-mail is not repeated in tests) → anyone
  await fs.doc('trialConfig/flag').set({ open: true });
  const open = await signUp();
  assert.equal(await write(open, `users/${open.uid}`, profile(open)), 200, 'open trial: anyone makes a trial account');
  await fs.doc('trialConfig/flag').set({ open: false });
  assert.equal(await read(null, 'trialConfig/flag'), 200, 'the flag is readable without login');

  // the learner's own doc
  const id = `trialLearners/${tester.uid}`;
  assert.equal(await write(tester, id, learner(tester, { talksUsed: 2 })), 403, 'starts with 0 conversations');
  assert.equal(await write(tester, id, learner(tester, { track: 'c1' })), 403, 'A2 or B1 only');
  assert.equal(await write(tester, id, learner(tester, { adminState: 'pakkumine' })), 403, 'no admin fields');
  assert.equal(await write(tester, id, learner(tester)), 200, 'the trial learner starts');
  assert.equal(await read(tester, id), 200, 'reads his own');
  assert.equal(await patch(tester, id, { talksUsed: 1, lastActiveAt: at }), 200, 'one conversation used');
  assert.equal(await patch(tester, id, { talksUsed: 0 }), 403, 'the count never goes back');
  assert.equal(await patch(tester, id, { talksUsed: 4 }), 403, 'at most 3 conversations');
  assert.equal(await patch(tester, id, { done: { 'a2-001': { at, pct: 80 } } }), 200, 'marks a lesson done');
  assert.equal(await patch(tester, id, { track: 'b1' }), 403, 'the learner does not switch the module');
  assert.equal(await patch(tester, id, { adminState: 'pakkumine' }), 403, 'the learner does not set the admin state');
  assert.equal(await read(boss, id), 200, 'an admin reads it');
  assert.equal(await listAll(boss, 'trialLearners'), 200, 'an admin lists „Proovijad”');
  assert.equal(await patch(boss, id, { adminState: 'pakkumine', adminNote: 'helistada' }), 200, 'an admin keeps his own fields');
  assert.equal(await patch(boss, id, { talksUsed: 0 }), 403, 'an admin does not reset the conversations');
  assert.equal(await read(teacher, id), 403, 'a teacher does not read trial learners');
  assert.equal(await listAll(teacher, 'trialLearners'), 403, 'a teacher does not list them');
  const other = await account('trial');
  assert.equal(await read(other, id), 403, 'another trial learner does not read it');
  assert.equal(await write(other, id, learner(other)), 403, 'nor write it');
  const student = await account('student');
  assert.equal(await write(student, `trialLearners/${student.uid}`, learner(student)), 403, 'a student has no trial doc');

  // sheets: only the trial modules' lessons 1–5
  const sheet = { lessonId: 'a2-002', phase: 'practice', status: 'done', answers: { a: '1' }, score: { pct: 80, correct: 8, total: 10 }, errorLog: [], updatedAt: at, completedAt: at };
  assert.equal(await write(tester, `${id}/sheets/a2-002_practice`, sheet), 200, 'a trial lesson sheet');
  assert.equal(await write(tester, `${id}/sheets/a2b1-005_discover`, { ...sheet, lessonId: 'a2b1-005', phase: 'discover' }), 200, 'the B1 module 1 too');
  assert.equal(await write(tester, `${id}/sheets/a2-006_practice`, { ...sheet, lessonId: 'a2-006' }), 403, 'module 2 is locked');
  assert.equal(await write(tester, `${id}/sheets/b1b2-001_practice`, { ...sheet, lessonId: 'b1b2-001' }), 403, 'no other course');
  assert.equal(await write(tester, `${id}/sheets/a2-002_discover`, { ...sheet, phase: 'discover', studentId: 'x' }), 403, 'only the known fields');
  assert.equal(await read(boss, `${id}/sheets/a2-002_practice`), 200, 'an admin reads the sheets');
  assert.equal(await read(other, `${id}/sheets/a2-002_practice`), 403, 'another learner does not');

  // talks: 1, 2, 3 only; a closed talk stays
  assert.equal(await write(tester, `${id}/talks/1`, { lessonId: 'a2-002', turns: [], closed: false }), 200, 'conversation 1');
  assert.equal(await write(tester, `${id}/talks/4`, { lessonId: 'a2-002', turns: [] }), 403, 'no fourth conversation');
  assert.equal(await patch(tester, `${id}/talks/1`, { closed: true }), 200, 'closes it');
  assert.equal(await patch(tester, `${id}/talks/1`, { turns: [{ who: 'me', text: 'x' }] }), 403, 'a closed conversation does not change');

  // never a student card, lessons, schedule, invoices or the course
  await fs.doc('students/st-tl-1').set({ name: 'Õpilane', teacherUid: teacher.uid, linkedUserId: 'nobody' });
  await fs.doc('curriculumLessons/a2-001').set({ title: 'Lähtepunkt' });
  assert.equal(await read(tester, 'students/st-tl-1'), 403, 'no student card');
  assert.equal(await write(tester, 'students/st-tl-2', { name: 'Proovija', linkedUserId: tester.uid }), 403, 'cannot make a card');
  for (const collectionId of ['students', 'lessons', 'schedule', 'invoices', 'worksheetAssignments']) {
    assert.equal(await listAll(tester, collectionId), 403, `no ${collectionId}`);
  }
  assert.equal(await read(tester, 'curriculumLessons/a2-001'), 403, 'the course stays closed (the sheets come from the code)');
});
