'use strict';
// „Vaheta roll” (owner 2026-11-30) against the real firestore.rules and storage.rules: a teacher whose account is linked
// to his OWN student card (linkedUserIds, as linkAccountToStudent does — the staff role stays) records his monthly
// monologue like a student; he still cannot record on any other card (not even his own pupil's), and an account with the
// parent role stays out even if it was linked as a student.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');

const PROJECT = 'demo-keelesepp-finance';
const BUCKET = `${PROJECT}.appspot.com`;
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const dbHost = process.env.FIRESTORE_EMULATOR_HOST;
const storageHost = process.env.FIREBASE_STORAGE_EMULATOR_HOST;
const docName = (path) => `projects/${PROJECT}/databases/(default)/documents/${path}`;

function safe() {
  assert.equal(process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT, PROJECT);
  for (const h of [authHost, dbHost, storageHost]) assert.match(h || '', /^(127\.0\.0\.1|localhost):\d+$/);
}
async function account(profile) {
  const r = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `vr-${profile.role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: 'emulator-only-password', returnSecureToken: true }),
  });
  const b = await r.json();
  const uid = JSON.parse(Buffer.from(b.idToken.split('.')[1], 'base64url')).sub;
  await admin.firestore().doc(`users/${uid}`).set(profile);
  return { token: b.idToken, uid };
}
const encode = (v) => (typeof v === 'number' ? { integerValue: String(v) } : { stringValue: String(v) });
async function create(who, path, data) {
  const writes = [{ update: { name: docName(path), fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, encode(v)])) }, currentDocument: { exists: false } }];
  return (await fetch(`http://${dbHost}/v1/projects/${PROJECT}/databases/(default)/documents:commit`, { method: 'POST', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ writes }) })).status;
}
// the cabinet's listSelf(uid): three queries on students
async function query(who, field, op, uid) {
  const r = await fetch(`http://${dbHost}/v1/projects/${PROJECT}/databases/(default)/documents:runQuery`, {
    method: 'POST', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'students' }], where: { fieldFilter: { field: { fieldPath: field }, op, value: { stringValue: uid } } } } }),
  });
  return { status: r.status, ids: r.ok ? (await r.json()).filter((x) => x.document).map((x) => x.document.name.split('/').pop()) : [] };
}
const readDoc = async (who, path) => (await fetch(`http://${dbHost}/v1/projects/${PROJECT}/databases/(default)/documents/${path}`, { headers: { Authorization: `Bearer ${who.token}` } })).status;
const upload = async (who, path, type = 'audio/webm') => {
  const boundary = 'emulatorboundary';
  const body = [`--${boundary}`, 'Content-Type: application/json; charset=utf-8', '', JSON.stringify({ name: path, contentType: type }), `--${boundary}`, `Content-Type: ${type}`, '', 'emulator file', `--${boundary}--`, ''].join('\r\n');
  return (await fetch(`http://${storageHost}/v0/b/${BUCKET}/o?name=${encodeURIComponent(path)}`, { method: 'POST', headers: { Authorization: `Firebase ${who.token}`, 'Content-Type': `multipart/related; boundary=${boundary}`, 'X-Goog-Upload-Protocol': 'multipart' }, body })).status;
};
const readFile = async (who, path) => (await fetch(`http://${storageHost}/v0/b/${BUCKET}/o/${encodeURIComponent(path)}`, { headers: { Authorization: `Firebase ${who.token}` } })).status;
const pad = (n) => String(n).padStart(2, '0');
const monthOf = (d) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}`;

test('Vaheta roll: a teacher studies on his own card only', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const db = admin.firestore();
  const suffix = Math.random().toString(36).slice(2, 10);
  const ownCard = `vrown${suffix}`; const pupilCard = `vrpupil${suffix}`; const strangerCard = `vrstr${suffix}`; const parentCard = `vrpar${suffix}`;
  const teacher = await account({ role: 'teacher', roles: ['teacher', 'student'], linkedStudentIds: [ownCard] });
  const colleague = await account({ role: 'teacher' });
  const learner = await account({ role: 'student', linkedStudentIds: [pupilCard] });
  const parentLinked = await account({ role: 'parent', linkedStudentIds: [parentCard] });
  // his own learner card (another teacher teaches him); his pupil's card; a card nobody of them is on
  await db.doc(`students/${ownCard}`).set({ name: 'Õpetaja ise', active: true, linkedUserIds: [teacher.uid], linkedUserId: teacher.uid, studentUid: teacher.uid, teacherUid: colleague.uid, level: 'B1' });
  await db.doc(`students/${pupilCard}`).set({ name: 'Tema õpilane', active: true, linkedUserId: learner.uid, studentUid: learner.uid, teacherUid: teacher.uid, level: 'B1' });
  await db.doc(`students/${strangerCard}`).set({ name: 'Võõras', active: true, linkedUserId: learner.uid, teacherUid: colleague.uid, level: 'B1' });
  await db.doc(`students/${parentCard}`).set({ name: 'Lapsevanem kui õpilane', active: true, linkedUserIds: [parentLinked.uid], teacherUid: colleague.uid, level: 'B1' });
  const month = monthOf(new Date());
  const now = new Date().toISOString();
  const take = (sid, who) => ({ studentId: sid, studentUid: who.uid, month, promptId: 'et-self-v1', level: 'B1', audioPath: `homework/${sid}/monologues/${month}.webm`, contentType: 'audio/webm', seconds: 100, createdAt: now, updatedAt: now });

  // Firestore: his own card works like a student's
  assert.equal(await readDoc(teacher, `students/${ownCard}`), 200, 'he reads his own learner card');
  for (const [field, op] of [['linkedUserId', 'EQUAL'], ['studentUid', 'EQUAL'], ['linkedUserIds', 'ARRAY_CONTAINS']]) {
    const found = await query(teacher, field, op, teacher.uid);
    assert.equal(found.status, 200, `listSelf by ${field}`);
    assert.deepEqual(found.ids, [ownCard], `listSelf by ${field} finds only his own card`);
  }
  assert.equal(await create(teacher, `studentMonologues/${ownCard}_${month}`, take(ownCard, teacher)), 200, 'he records his own monologue');
  assert.equal(await readDoc(teacher, `studentMonologues/${ownCard}_${month}`), 200, 'and reads it back');
  // … and nowhere else
  assert.equal(await create(teacher, `studentMonologues/${pupilCard}_${month}`, take(pupilCard, teacher)), 403, 'not on his pupil\'s card');
  assert.equal(await create(teacher, `studentMonologues/${strangerCard}_${month}`, take(strangerCard, teacher)), 403, 'not on a stranger\'s card');
  assert.equal(await readDoc(teacher, `students/${strangerCard}`), 403, 'a stranger\'s card stays closed');
  assert.equal(await create(parentLinked, `studentMonologues/${parentCard}_${month}`, take(parentCard, parentLinked)), 403, 'a parent role stays out even when linked as the student');
  // the real student is unchanged
  assert.equal(await create(learner, `studentMonologues/${pupilCard}_${month}`, take(pupilCard, learner)), 200, 'the student still records');

  // Storage: the monologue audio, the same boundary
  assert.equal(await upload(teacher, `homework/${ownCard}/monologues/${month}.webm`), 200, 'he uploads his own monologue');
  assert.equal(await readFile(teacher, `homework/${ownCard}/monologues/${month}.webm`), 200, 'and listens to it');
  assert.equal(await upload(teacher, `homework/${pupilCard}/monologues/${month}.webm`), 403, 'not into his pupil\'s monologue');
  assert.equal(await upload(teacher, `homework/${strangerCard}/monologues/${month}.webm`), 403, 'not into a stranger\'s');
  assert.equal(await readFile(teacher, `homework/${strangerCard}/monologues/${month}.webm`), 403, 'nor listens to a stranger\'s');
  assert.equal(await upload(parentLinked, `homework/${parentCard}/monologues/${month}.webm`), 403, 'a parent role stays out');
  assert.equal(await upload(colleague, `homework/${ownCard}/monologues/${month}.webm`), 403, 'his own teacher does not record for him');
  assert.equal(await readFile(colleague, `homework/${ownCard}/monologues/${month}.webm`), 200, 'his own teacher listens');
});
