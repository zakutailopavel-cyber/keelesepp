'use strict';
// „Kõnevigade märgistus” (speechLabels, LESSON_RECORDING.md) against the real Firestore rules: an admin or the
// recording's own teacher writes with their own uid and the id `<recordingId>_<errorKey>`; `teacherUid` must be the
// recording's teacher; read by admins and that teacher; students, parents and other teachers never; no delete.
// Fictional data only.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');

const PROJECT = 'demo-keelesepp-finance';
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const dbHost = process.env.FIRESTORE_EMULATOR_HOST;
const root = `http://${dbHost}/v1/projects/${PROJECT}/databases/(default)/documents`;

async function account(role) {
  const r = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `sl-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: 'emulator-only-password', returnSecureToken: true }),
  });
  const b = await r.json();
  const uid = JSON.parse(Buffer.from(b.idToken.split('.')[1], 'base64url')).sub;
  await admin.firestore().doc(`users/${uid}`).set({ role });
  return { token: b.idToken, uid };
}
const enc = (v) => (typeof v === 'number' ? { integerValue: String(v) } : typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) });
const fields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
const auth = (who) => ({ Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' });
const put = async (who, id, data) => (await fetch(`${root}/speechLabels/${id}`, { method: 'PATCH', headers: auth(who), body: JSON.stringify({ fields: fields(data) }) })).status;
const read = async (who, id) => (await fetch(`${root}/speechLabels/${id}`, { headers: auth(who) })).status;
const remove = async (who, id) => (await fetch(`${root}/speechLabels/${id}`, { method: 'DELETE', headers: auth(who) })).status;
async function list(who, teacherUid = '') {
  const structuredQuery = { from: [{ collectionId: 'speechLabels' }] };
  if (teacherUid) structuredQuery.where = { fieldFilter: { field: { fieldPath: 'teacherUid' }, op: 'EQUAL', value: enc(teacherUid) } };
  const r = await fetch(`${root}:runQuery`, { method: 'POST', headers: auth(who), body: JSON.stringify({ structuredQuery }) });
  return { status: r.status, docs: r.status === 200 ? (await r.json()).filter((x) => x.document).length : 0 };
}

test('speech labels: admin or the recording teacher writes, same teacher + admins read, no delete', async () => {
  assert.equal(process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT, PROJECT);
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const db = admin.firestore();
  const teacher = await account('teacher');
  const other = await account('teacher');
  const boss = await account('admin');
  const learner = await account('student');
  const parent = await account('parent');
  await db.doc('lessonRecordings/inv-sl_1').set({ teacherUid: teacher.uid, studentUid: learner.uid, status: 'done' });
  const entry = (who, extra = {}) => ({
    recordingId: 'inv-sl_1', errorKey: 'eabc123', teacherUid: teacher.uid, src: 'analysis', atMs: 61000, label: 'correct',
    fixText: '', asrText: 'Ma lähen pood.', said: 'Ma lähen pood.', fix: 'Ma lähen poodi.', audioCheck: 'kinnitatud', unsure: false,
    audio: '', audioFromMs: 0, byUid: who.uid, at: '2026-12-21T10:00:00Z', ...extra,
  });
  const id = 'inv-sl_1_eabc123';

  assert.equal(await put(teacher, id, entry(teacher)), 200, 'the recording teacher labels');
  assert.equal(await put(teacher, id, entry(teacher, { label: 'wrongFix', fixText: 'Ma lähen poodi.' })), 200, 'labelling again overwrites');
  assert.equal(await put(boss, id, entry(boss, { label: 'misheard' })), 200, 'an admin labels any lesson');
  assert.equal(await put(teacher, 'inv-sl_1_l12-0', entry(teacher, { errorKey: 'l12-0', src: 'live', audio: 'lessonRecordings/inv-sl_1/live-000012-61000.webm', audioFromMs: 400 })), 200, 'a live error');
  assert.equal(await put(other, id, entry(other)), 403, 'another teacher cannot');
  assert.equal(await put(other, id, entry(other, { teacherUid: other.uid })), 403, 'nor by claiming the recording');
  assert.equal(await put(boss, id, entry(boss, { teacherUid: boss.uid })), 403, 'teacherUid must be the recording\'s teacher');
  assert.equal(await put(learner, id, entry(learner)), 403, 'a student cannot');
  assert.equal(await put(parent, id, entry(parent)), 403, 'a parent cannot');
  assert.equal(await put(teacher, 'inv-sl_1_other', entry(teacher)), 403, 'id must be recordingId_errorKey');
  assert.equal(await put(teacher, id, entry(teacher, { byUid: boss.uid })), 403, 'byUid is the writer');
  assert.equal(await put(teacher, id, entry(teacher, { label: 'maybe' })), 403, 'only the four labels');
  assert.equal(await put(teacher, id, entry(teacher, { studentName: 'x' })), 403, 'no extra fields');
  assert.equal(await put(teacher, id, entry(teacher, { atMs: -5 })), 403, 'atMs ≥ 0');
  assert.equal(await put(teacher, 'nope_eabc123', entry(teacher, { recordingId: 'nope' })), 403, 'the recording must exist');

  assert.equal(await read(teacher, id), 200);
  assert.equal(await read(boss, id), 200);
  assert.equal(await read(other, id), 403);
  assert.equal(await read(learner, id), 403);
  assert.equal(await read(parent, id), 403);
  assert.deepEqual(await list(teacher, teacher.uid), { status: 200, docs: 2 }, 'a teacher lists the own lessons\' labels');
  assert.equal((await list(teacher)).status, 403, 'a teacher must filter by own uid');
  assert.equal((await list(learner, teacher.uid)).status, 403, 'a student cannot list');
  assert.equal((await list(boss)).status, 200, 'an admin lists all');

  assert.equal(await remove(teacher, id), 403, 'no delete');
  assert.equal(await remove(boss, id), 403, 'no delete for admins either');
});
