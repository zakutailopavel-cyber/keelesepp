'use strict';
// „Kirjandi areng” (docs/KIRJANDI_ARENG.md) against the real Firestore rules: the card's teachers and the admin write
// and read every essay result; only the admin releases (and snapshots the goals); the learner and the parent read only
// released results of their own card; another teacher never.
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
    body: JSON.stringify({ email: `er-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: 'emulator-only-password', returnSecureToken: true }),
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
const write = async (who, id, data) => (await fetch(`${base()}/essayResults/${id}`, { method: 'PATCH', headers: headers(who), body: body(data) })).status;
const patch = async (who, id, data) => {
  const mask = Object.keys(data).map((k) => `updateMask.fieldPaths=${k}`).join('&');
  return (await fetch(`${base()}/essayResults/${id}?${mask}`, { method: 'PATCH', headers: headers(who), body: body(data) })).status;
};
const read = async (who, id) => (await fetch(`${base()}/essayResults/${id}`, { headers: headers(who) })).status;
const del = async (who, id) => (await fetch(`${base()}/essayResults/${id}`, { method: 'DELETE', headers: headers(who) })).status;
async function list(who, filters) {
  const where = { compositeFilter: { op: 'AND', filters: filters.map(([field, value]) => ({ fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: enc(value) } })) } };
  const r = await fetch(`${base()}:runQuery`, { method: 'POST', headers: headers(who), body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'essayResults' }], where } }) });
  return r.status;
}

test('essay results: staff of the card write; only the admin releases; families read released results only', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const boss = await account('admin');
  const own = await account('teacher');
  const other = await account('teacher');
  const learner = await account('student');
  const parent = await account('parent');
  const strangerParent = await account('parent');
  const studentId = `st-er-${Date.now()}`;
  await admin.firestore().doc(`students/${studentId}`).set({ name: 'Õpilane A', subject: 'Emakeel', level: '9. klass', teacherUid: own.uid, teacherUids: [own.uid], linkedUserId: learner.uid, linkedParentId: parent.uid });
  const at = new Date().toISOString();
  const essay = (by, extra = {}) => ({
    studentId, lessonId: 'lesson-1', date: '2030-01-10', title: 'Kas internet aitab mul õppida?', words: 214, errors: 11,
    scores: { sisu: 10, oigekiri: 3, sonavara: 3, ulesehitus: 2 }, total: 18, note: 'Vigu on vähem.', grade: '9',
    released: false, createdByUid: by.uid, createdAt: at, updatedAt: at, ...extra,
  });
  const id = `er-${Date.now()}`;

  assert.equal(await write(other, id, essay(other)), 403, 'another teacher cannot write');
  assert.equal(await write(own, id, essay(boss)), 403, 'createdByUid is the writer');
  assert.equal(await write(own, id, essay(own, { extra: 1 })), 403, 'only the known fields');
  assert.equal(await write(own, id, essay(own, { grade: '10' })), 403, 'grade 9 or 12 only');
  assert.equal(await write(own, id, essay(own, { released: true })), 403, 'a teacher cannot create it released');
  assert.equal(await write(own, id, essay(own)), 200, 'the card’s teacher records an essay');
  assert.equal(await read(own, id), 200, 'the teacher reads it');
  assert.equal(await read(boss, id), 200, 'the admin reads it');
  assert.equal(await list(own, [['studentId', studentId]]), 200, 'the teacher lists the learner’s essays');
  assert.equal(await read(other, id), 403, 'another teacher does not read it');
  assert.equal(await list(other, [['studentId', studentId]]), 403, 'another teacher cannot list');
  assert.equal(await read(parent, id), 403, 'the parent does not see an unreleased essay');
  assert.equal(await read(learner, id), 403, 'nor does the learner');
  assert.equal(await list(parent, [['studentId', studentId], ['released', true]]), 200, 'the released query is allowed (empty match is fine)');
  assert.equal(await list(parent, [['studentId', studentId]]), 403, 'the parent cannot list without the released filter');

  assert.equal(await patch(own, id, { released: true, releasedAt: at }), 403, 'a teacher cannot release');
  assert.equal(await patch(own, id, { goals: [{ state: 'mastered', text: 'x' }] }), 403, 'a teacher cannot write the family’s goals');
  assert.equal(await patch(own, id, { note: 'Uus märkus.', updatedAt: at }), 200, 'the teacher edits the note');
  assert.equal(await patch(boss, id, { released: true, releasedAt: at, goals: [{ state: 'mastered', text: 'Kirjutab vähemalt 200 sõna' }] }), 200, 'the admin releases it');

  assert.equal(await read(parent, id), 200, 'the parent reads the released essay');
  assert.equal(await read(learner, id), 200, 'the learner reads it');
  assert.equal(await list(parent, [['studentId', studentId], ['released', true]]), 200, 'the parent lists released essays');
  assert.equal(await read(strangerParent, id), 403, 'another family does not');
  assert.equal(await list(strangerParent, [['studentId', studentId], ['released', true]]), 403, 'another family cannot list');
  assert.equal(await patch(parent, id, { note: 'x' }), 403, 'the parent cannot write');
  assert.equal(await del(own, id), 403, 'a teacher cannot delete a released essay');
  assert.equal(await patch(own, id, { released: false }), 403, 'a teacher cannot hide it either');
  assert.equal(await patch(boss, id, { released: false }), 200, 'the admin hides it');
  assert.equal(await read(parent, id), 403, 'hidden again for the family');
  assert.equal(await del(own, id), 200, 'the teacher deletes an unreleased essay');
});
