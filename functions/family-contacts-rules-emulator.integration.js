'use strict';
// „Puuduvad andmed” (owner 2026-12-22) against the real Firestore rules: the EHIS data (studentPrivate/{studentId}:
// isikukood, birth date) and the family contact log (familyContacts) are read and written by administrators (and the
// owner) only — never by a teacher, the accountant, a student or a parent. The contact log is append-only. The EHIS
// data never sits on the students doc, which teachers read.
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

async function account(role) {
  const r = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `fc-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: 'emulator-only-password', returnSecureToken: true }),
  });
  const b = await r.json();
  assert.ok(b.idToken);
  const uid = JSON.parse(Buffer.from(b.idToken.split('.')[1], 'base64url')).sub;
  await admin.firestore().doc(`users/${uid}`).set({ role });
  return { token: b.idToken, uid };
}

function enc(v) {
  if (v === null) return { nullValue: null };
  if (typeof v === 'boolean') return { booleanValue: v };
  return { stringValue: String(v) };
}
const base = () => `http://${dbHost}/v1/projects/${PROJECT}/databases/(default)/documents`;
const body = (data) => JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, enc(v)])) });
const auth = (who) => ({ Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' });
const put = (who, path, data) => fetch(`${base()}/${path}`, { method: 'PATCH', headers: auth(who), body: body(data) }).then((r) => r.status);
const get = (who, path) => fetch(`${base()}/${path}`, { headers: auth(who) }).then((r) => r.status);
const del = (who, path) => fetch(`${base()}/${path}`, { method: 'DELETE', headers: auth(who) }).then((r) => r.status);
const add = (who, coll, data) => fetch(`${base()}/${coll}`, { method: 'POST', headers: auth(who), body: body(data) }).then(async (r) => ({ status: r.status, name: r.ok ? (await r.json()).name.split('/').pop() : '' }));

// a made-up, checksum-valid code (not a real person's)
const ehis = (uid) => ({ isikukood: '50001010006', birthDate: '2000-01-01', noIsikukood: false, updatedAt: '2026-12-22T10:00:00.000Z', updatedByUid: uid });
const entry = (uid, studentId) => ({ studentId, kind: 'sent', template: 'email', language: 'ru', at: '2026-12-22T10:00:00.000Z', byUid: uid, byName: 'Admin' });

test('studentPrivate + familyContacts: administrators only; the contact log is append-only', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const boss = await account('admin');
  const teacher = await account('teacher');
  const bookkeeper = await account('finance');
  const learner = await account('student');
  const parent = await account('parent');
  const studentId = `fc-student-${Date.now()}`;
  // the learner's and the parent's own card and the teacher's card — still no access to the private data
  await admin.firestore().doc(`students/${studentId}`).set({ name: 'Test Õpilane', teacherUid: teacher.uid, teacherUids: [teacher.uid], linkedUserId: learner.uid, linkedParentId: parent.uid, active: true });
  const path = `studentPrivate/${studentId}`;

  for (const [who, label] of [[teacher, 'teacher'], [bookkeeper, 'accountant'], [learner, 'student'], [parent, 'parent']]) {
    assert.equal(await put(who, `${path}-${label}`, ehis(who.uid)), 403, `${label} cannot write EHIS data`);
  }
  assert.equal(await put(boss, path, ehis(boss.uid)), 200, 'admin writes EHIS data');
  assert.equal(await get(boss, path), 200, 'admin reads EHIS data');
  for (const [who, label] of [[teacher, 'teacher'], [bookkeeper, 'accountant'], [learner, 'student'], [parent, 'parent']]) {
    assert.equal(await get(who, path), 403, `${label} cannot read EHIS data`);
  }
  assert.equal(await put(boss, path, { ...ehis(boss.uid), isikukood: '', noIsikukood: true }), 200, 'admin updates EHIS data');

  for (const [who, label] of [[teacher, 'teacher'], [bookkeeper, 'accountant'], [learner, 'student'], [parent, 'parent']]) {
    assert.equal((await add(who, 'familyContacts', entry(who.uid, studentId))).status, 403, `${label} cannot log a contact`);
  }
  const logged = await add(boss, 'familyContacts', entry(boss.uid, studentId));
  assert.equal(logged.status, 200, 'admin logs a contact');
  assert.equal(await get(boss, `familyContacts/${logged.name}`), 200, 'admin reads the log');
  for (const [who, label] of [[teacher, 'teacher'], [bookkeeper, 'accountant'], [learner, 'student'], [parent, 'parent']]) {
    assert.equal(await get(who, `familyContacts/${logged.name}`), 403, `${label} cannot read the log`);
  }
  assert.equal(await put(boss, `familyContacts/${logged.name}`, { ...entry(boss.uid, studentId), kind: 'answered' }), 403, 'the log is not changed');
  assert.equal(await del(boss, `familyContacts/${logged.name}`), 403, 'the log is not deleted');
});
