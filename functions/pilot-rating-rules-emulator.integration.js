'use strict';
// The pilot and its blind rating (docs/PEDAGOGY_PILOT.md „Piloot”) against the real Firestore rules: pilots and the
// rating key are admin-only; the two raters read their set and clips, write only their own ratings while the set is
// open and see the other's only after the admin reveals; another teacher, a learner and a parent never.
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
    body: JSON.stringify({ email: `pr-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: 'emulator-only-password', returnSecureToken: true }),
  });
  const b = await r.json();
  assert.ok(b.idToken);
  const uid = JSON.parse(Buffer.from(b.idToken.split('.')[1], 'base64url')).sub;
  await admin.firestore().doc(`users/${uid}`).set({ role });
  return { token: b.idToken, uid };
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
const headers = (who) => ({ Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' });
const write = async (who, path, data) => (await fetch(`${base()}/${path}`, { method: 'PATCH', headers: headers(who), body: body(data) })).status;
const read = async (who, path) => (await fetch(`${base()}/${path}`, { headers: headers(who) })).status;
async function listMine(who) {
  const r = await fetch(`${base()}:runQuery`, { method: 'POST', headers: headers(who), body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'ratingSets' }],
    where: { fieldFilter: { field: { fieldPath: 'raterUids' }, op: 'ARRAY_CONTAINS', value: { stringValue: who.uid } } } } }) });
  return r.status;
}

test('pilot and blind rating: admin-only key, raters blind until revealed', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const boss = await account('admin');
  const a = await account('teacher');
  const b = await account('teacher');
  const other = await account('teacher');
  const learner = await account('student');
  const parent = await account('parent');
  const id = `set-${Date.now()}`;

  assert.equal(await write(a, `pilots/p-${id}`, { title: 'x' }), 403, 'a teacher cannot write a pilot');
  assert.equal(await write(boss, `pilots/p-${id}`, { title: 'Piloot' }), 200, 'the admin writes a pilot');
  assert.equal(await read(a, `pilots/p-${id}`), 403, 'a teacher cannot read it');
  assert.equal(await write(boss, `ratingSets/${id}`, { title: 'K1', raterUids: [a.uid, b.uid], status: 'open', items: [{ code: 'V-01', goal: 'tahan + da', situation: 's' }] }), 200);
  assert.equal(await write(boss, `ratingKeys/${id}`, { items: { 'V-01': { studentId: 's1', teacherMark: 'self' } } }), 200);
  assert.equal(await write(boss, `ratingSets/${id}/clips/V-01`, { audio: 'data:audio/webm;base64,AAAA' }), 200);

  assert.equal(await read(a, `ratingSets/${id}`), 200, 'a rater reads the set');
  assert.equal(await listMine(a), 200, 'a rater lists own sets');
  assert.equal(await read(a, `ratingSets/${id}/clips/V-01`), 200, 'a rater plays the clip');
  assert.equal(await read(a, `ratingKeys/${id}`), 403, 'the key stays with the admin');
  for (const who of [other, learner, parent]) {
    assert.equal(await read(who, `ratingSets/${id}`), 403, 'not a rater: no set');
    assert.equal(await read(who, `ratingSets/${id}/clips/V-01`), 403, 'not a rater: no clip');
  }
  assert.equal(await write(a, `ratingSets/${id}`, { title: 'x', raterUids: [a.uid], status: 'revealed', items: [] }), 403, 'a rater cannot change the set');

  assert.equal(await write(a, `ratingSets/${id}/ratings/${b.uid}`, { marks: { 'V-01': 'self' }, doneAt: '' }), 403, 'a rater cannot write for the other');
  assert.equal(await write(a, `ratingSets/${id}/ratings/${a.uid}`, { marks: { 'V-01': 'hint' }, doneAt: 'now' }), 200, 'a rater writes own marks');
  assert.equal(await write(b, `ratingSets/${id}/ratings/${b.uid}`, { marks: { 'V-01': 'self' }, doneAt: 'now' }), 200);
  assert.equal(await read(a, `ratingSets/${id}/ratings/${b.uid}`), 403, 'blind before the reveal');
  assert.equal(await read(boss, `ratingSets/${id}/ratings/${b.uid}`), 200, 'the admin sees both');

  await admin.firestore().doc(`ratingSets/${id}`).update({ status: 'revealed' });
  assert.equal(await read(a, `ratingSets/${id}/ratings/${b.uid}`), 200, 'revealed: the raters see each other');
  assert.equal(await write(a, `ratingSets/${id}/ratings/${a.uid}`, { marks: { 'V-01': 'self' }, doneAt: 'now' }), 403, 'marks are fixed after the reveal');
});
