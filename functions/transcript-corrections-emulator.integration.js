'use strict';
// Teacher line corrections (transcriptCorrections, LESSON_RECORDING.md § Täpsus) against the real Firestore rules:
// only the recording's own teacher writes (admins read all, write only their own lessons: the compiled-rules size
// limit left no room for more), with their own uid and the id `<recordingId>_<lineIdx>`; no delete.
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
    body: JSON.stringify({ email: `tc-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: 'emulator-only-password', returnSecureToken: true }),
  });
  const b = await r.json();
  const uid = JSON.parse(Buffer.from(b.idToken.split('.')[1], 'base64url')).sub;
  await admin.firestore().doc(`users/${uid}`).set({ role });
  return { token: b.idToken, uid };
}
const enc = (v) => (typeof v === 'number' ? { integerValue: String(v) } : Array.isArray(v) ? { arrayValue: { values: v.map(enc) } } : { stringValue: String(v) });
const fields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
const auth = (who) => ({ Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' });
const put = async (who, id, data) => (await fetch(`${root}/transcriptCorrections/${id}`, { method: 'PATCH', headers: auth(who), body: JSON.stringify({ fields: fields(data) }) })).status;
const read = async (who, id) => (await fetch(`${root}/transcriptCorrections/${id}`, { headers: auth(who) })).status;
const remove = async (who, id) => (await fetch(`${root}/transcriptCorrections/${id}`, { method: 'DELETE', headers: auth(who) })).status;
async function list(who, ids, teacherUid = '') {
  const filters = [{ fieldFilter: { field: { fieldPath: 'recordingId' }, op: 'IN', value: { arrayValue: { values: ids.map(enc) } } } }];
  if (teacherUid) filters.push({ fieldFilter: { field: { fieldPath: 'teacherUid' }, op: 'EQUAL', value: enc(teacherUid) } });
  const r = await fetch(`${root}:runQuery`, { method: 'POST', headers: auth(who), body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'transcriptCorrections' }], where: { compositeFilter: { op: 'AND', filters } } } }) });
  return { status: r.status, docs: r.status === 200 ? (await r.json()).filter((x) => x.document).length : 0 };
}

test('transcript corrections: the recording teacher writes, admins read, no delete', async () => {
  assert.equal(process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT, PROJECT);
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const db = admin.firestore();
  const teacher = await account('teacher');
  const other = await account('teacher');
  const boss = await account('admin');
  const learner = await account('student');
  await db.doc('lessonRecordings/inv-tc_1').set({ teacherUid: teacher.uid, studentUid: learner.uid, status: 'done', transcript: [{ speaker: 'student', text: 'Ma lähen pood.' }] });
  const entry = (who, extra = {}) => ({ recordingId: 'inv-tc_1', lineIdx: 0, startMs: 900, speaker: 'student', lang: 'et', original: 'Ma lähen pood.', corrected: 'Ma lähen poodi.', level: 'A2', teacherUid: teacher.uid, byUid: who.uid, byName: 'Õpetaja', at: '2026-12-20T10:00:00Z', ...extra });

  assert.equal(await put(teacher, 'inv-tc_1_0', entry(teacher)), 200, 'the recording teacher writes');
  assert.equal(await put(teacher, 'inv-tc_1_0', entry(teacher, { corrected: '' })), 200, 're-save overwrites (noise)');
  assert.equal(await put(boss, 'inv-tc_1_0', entry(boss)), 403, 'an admin cannot write another teacher\'s lesson');
  await db.doc('lessonRecordings/inv-tc_2').set({ teacherUid: boss.uid, status: 'done', transcript: [{ speaker: 'student', text: 'x' }] });
  assert.equal(await put(boss, 'inv-tc_2_0', entry(boss, { recordingId: 'inv-tc_2', teacherUid: boss.uid })), 200, 'an admin corrects their own lesson');
  assert.equal(await put(other, 'inv-tc_1_0', entry(other)), 403, 'another teacher cannot');
  assert.equal(await put(other, 'inv-tc_1_0', entry(other, { teacherUid: other.uid })), 403, 'nor by claiming the recording');
  assert.equal(await put(learner, 'inv-tc_1_0', entry(learner)), 403, 'a student cannot');
  assert.equal(await put(teacher, 'inv-tc_1_1', entry(teacher)), 403, 'id must be recordingId_lineIdx');
  assert.equal(await put(teacher, 'inv-tc_1_0', entry(teacher, { byUid: boss.uid })), 403, 'byUid is the writer');
  assert.equal(await put(teacher, 'nope_0', entry(teacher, { recordingId: 'nope' })), 403, 'the recording must exist');

  assert.equal(await read(teacher, 'inv-tc_1_0'), 200);
  assert.equal(await read(boss, 'inv-tc_1_0'), 200);
  assert.equal(await read(other, 'inv-tc_1_0'), 403);
  assert.equal(await read(learner, 'inv-tc_1_0'), 403);
  assert.deepEqual(await list(teacher, ['inv-tc_1'], teacher.uid), { status: 200, docs: 1 }, 'the view query of a teacher');
  assert.equal((await list(teacher, ['inv-tc_1'])).status, 403, 'a teacher must filter by own uid');
  assert.deepEqual(await list(boss, ['inv-tc_1', 'inv-tc_2']), { status: 200, docs: 2 }, 'an admin lists all');

  assert.equal(await remove(teacher, 'inv-tc_1_0'), 403, 'no delete');
  assert.equal(await remove(boss, 'inv-tc_1_0'), 403, 'no delete for admins either');
});
