'use strict';
// „Üleandmiskaart” (docs/HANDOVER_CARD.md) against the real Firestore rules: the card's own teacher and the admin
// write and read; the substitute of that lesson reads only a confirmed, unexpired card while the schedule entry is
// still theirs, and writes only the result; another teacher, the learner and the parent never.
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
    body: JSON.stringify({ email: `hc-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: 'emulator-only-password', returnSecureToken: true }),
  });
  const b = await r.json();
  assert.ok(b.idToken);
  const uid = JSON.parse(Buffer.from(b.idToken.split('.')[1], 'base64url')).sub;
  await admin.firestore().doc(`users/${uid}`).set({ role });
  return { token: b.idToken, uid };
}

function enc(v) {
  if (v === null) return { nullValue: null };
  if (v instanceof Date) return { timestampValue: v.toISOString() };
  if (Array.isArray(v)) return { arrayValue: { values: v.map(enc) } };
  if (typeof v === 'object') return { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } };
  if (typeof v === 'boolean') return { booleanValue: v };
  if (typeof v === 'number') return Number.isInteger(v) ? { integerValue: String(v) } : { doubleValue: v };
  return { stringValue: String(v) };
}
const base = () => `http://${dbHost}/v1/projects/${PROJECT}/databases/(default)/documents`;
const body = (data) => JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, enc(v)])) });
const headers = (who) => ({ Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' });
const write = async (who, id, data) => (await fetch(`${base()}/handoverCards/${id}`, { method: 'PATCH', headers: headers(who), body: body(data) })).status;
const patch = async (who, id, data) => {
  const mask = Object.keys(data).map((k) => `updateMask.fieldPaths=${k}`).join('&');
  return (await fetch(`${base()}/handoverCards/${id}?${mask}`, { method: 'PATCH', headers: headers(who), body: body(data) })).status;
};
const read = async (who, id) => (await fetch(`${base()}/handoverCards/${id}`, { headers: headers(who) })).status;
async function list(who, filters) {
  const where = { compositeFilter: { op: 'AND', filters: filters.map(([field, value]) => ({ fieldFilter: { field: { fieldPath: field }, op: 'EQUAL', value: enc(value) } })) } };
  const r = await fetch(`${base()}:runQuery`, { method: 'POST', headers: headers(who), body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'handoverCards' }], where } }) });
  return r.status;
}

test('handover cards: own staff write, the substitute reads a confirmed card of their lesson and writes the result only', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const boss = await account('admin');
  const own = await account('teacher');
  const sub = await account('teacher');
  const other = await account('teacher');
  const learner = await account('student');
  const parent = await account('parent');
  const studentId = `st-hc-${Date.now()}`;
  const scheduleId = `sch-hc-${Date.now()}`;
  const date = '2030-01-10';
  const id = `${scheduleId}_${date}`;
  await admin.firestore().doc(`students/${studentId}`).set({ name: 'Õpilane A', teacherUid: own.uid, teacherUids: [own.uid], linkedUserId: learner.uid, linkedParentId: parent.uid });
  await admin.firestore().doc(`schedule/${scheduleId}`).set({ studentId, teacherUid: sub.uid, teacher: 'Õpetaja 2', date, recurring: false, substituteFor: { teacher: 'Õpetaja 1', teacherUid: own.uid } });
  const card = {
    studentId, scheduleId, date, forTeacherUid: sub.uid, forTeacherName: 'Õpetaja 2', observationId: 'obs-1',
    goal: { said: 'Ma tahan muutma', correct: 'Ma tahan muuta', ruleId: '', ruleTitle: '' },
    last: { date: '2030-01-03', said: 'Ma tahan muutma', correct: 'Ma tahan muuta', help: 'hint' },
    hints: ['da?', 'Ma tahan…'], situation: { prompt: 'Helista registratuuri.', expect: 'tahan + da' },
    status: 'draft', expiresAt: new Date(Date.now() + 86400000), result: null, enough: '', syncedAt: '',
    createdByUid: own.uid, createdByName: 'Õpetaja 1', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(),
  };

  assert.equal(await write(other, id, card), 403, 'another teacher cannot create a card');
  assert.equal(await write(own, `x_${date}`, card), 403, 'the id is the lesson and its date');
  assert.equal(await write(own, id, { ...card, extra: 1 }), 403, 'only the known fields');
  assert.equal(await write(own, id, card), 200, 'the own teacher creates the draft');
  assert.equal(await read(sub, id), 403, 'the substitute does not see a draft');
  assert.equal(await list(own, [['studentId', studentId]]), 200, 'the own teacher lists the learner’s cards');
  assert.equal(await write(boss, id, { ...card, status: 'confirmed' }), 200, 'the admin confirms it');
  assert.equal(await read(sub, id), 200, 'the substitute reads the confirmed card');
  assert.equal(await list(sub, [['forTeacherUid', sub.uid], ['status', 'confirmed'], ['studentId', studentId]]), 403, 'the substitute opens a card by its id (lesson + date), never by a query');
  assert.equal(await read(other, id), 403, 'another teacher does not');
  assert.equal(await read(learner, id), 403, 'the learner does not');
  assert.equal(await read(parent, id), 403, 'the parent does not');
  assert.equal(await list(other, [['studentId', studentId]]), 403, 'another teacher cannot list');

  const result = { help: 'self', reason: '', noModel: true, newSituation: true, said: '', at: new Date().toISOString(), byUid: sub.uid, byName: 'Õpetaja 2' };
  assert.equal(await patch(sub, id, { situation: { prompt: 'x', expect: '' } }), 403, 'the substitute cannot edit the card');
  assert.equal(await patch(sub, id, { result: { ...result, byUid: own.uid } }), 403, 'the result is signed by the substitute');
  assert.equal(await patch(sub, id, { result, enough: 'yes', updatedAt: new Date().toISOString() }), 200, 'the substitute writes the result');
  assert.equal(await patch(own, id, { syncedAt: new Date().toISOString() }), 200, 'the own teacher marks it synced');
  const del = await fetch(`${base()}/handoverCards/${id}`, { method: 'DELETE', headers: headers(sub) });
  assert.equal(del.status, 403, 'the substitute cannot delete it');

  await admin.firestore().doc(`schedule/${scheduleId}`).update({ teacherUid: other.uid });
  assert.equal(await read(sub, id), 403, 'a new substitute on the lesson closes the old one out at once');
  await admin.firestore().doc(`schedule/${scheduleId}`).update({ teacherUid: sub.uid });
  await admin.firestore().doc(`handoverCards/${id}`).update({ expiresAt: admin.firestore.Timestamp.fromDate(new Date(Date.now() - 1000)) });
  assert.equal(await read(sub, id), 403, 'an expired card is closed');
  assert.equal(await read(own, id), 200, 'the own teacher still reads it');
});
