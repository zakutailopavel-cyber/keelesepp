'use strict';
// „Tunnistused” (docs/STUDENT_CERTIFICATES.md) against the real firestore.rules and storage.rules: only the
// administrator reads and writes the records and the certificate PDFs; a teacher, the learner and the parent never.
// The PDF folder takes application/pdf only (≤ 10 MB) and a file is never overwritten in place.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');

const PROJECT = 'demo-keelesepp-finance';
const BUCKET = `${PROJECT}.appspot.com`;
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const dbHost = process.env.FIRESTORE_EMULATOR_HOST;
const storageHost = process.env.FIREBASE_STORAGE_EMULATOR_HOST;

function safe() {
  assert.equal(process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT, PROJECT);
  for (const h of [authHost, dbHost, storageHost]) assert.match(h || '', /^(127\.0\.0\.1|localhost):\d+$/);
}

async function account(role) {
  const r = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `sc-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: 'emulator-only-password', returnSecureToken: true }),
  });
  const b = await r.json();
  assert.ok(b.idToken);
  const uid = JSON.parse(Buffer.from(b.idToken.split('.')[1], 'base64url')).sub;
  await admin.firestore().doc(`users/${uid}`).set({ role });
  return { token: b.idToken, uid };
}

const enc = (v) => (typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) });
const base = () => `http://${dbHost}/v1/projects/${PROJECT}/databases/(default)/documents`;
const body = (data) => JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, enc(v)])) });
const bearer = (who) => ({ Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' });
const write = async (who, id, data) => (await fetch(`${base()}/studentCertificates/${id}`, { method: 'PATCH', headers: bearer(who), body: body(data) })).status;
const read = async (who, id) => (await fetch(`${base()}/studentCertificates/${id}`, { headers: bearer(who) })).status;
const remove = async (who, id) => (await fetch(`${base()}/studentCertificates/${id}`, { method: 'DELETE', headers: bearer(who) })).status;

const storageAuth = (who) => ({ Authorization: `Firebase ${who.token}` });
async function upload(who, path, type = 'application/pdf', content = '%PDF-1.4 emulator') {
  const boundary = 'emulatorboundary';
  const payload = [`--${boundary}`, 'Content-Type: application/json; charset=utf-8', '', JSON.stringify({ name: path, contentType: type }), `--${boundary}`, `Content-Type: ${type}`, '', content, `--${boundary}--`, ''].join('\r\n');
  const response = await fetch(`http://${storageHost}/v0/b/${BUCKET}/o?name=${encodeURIComponent(path)}`, { method: 'POST', headers: { ...storageAuth(who), 'Content-Type': `multipart/related; boundary=${boundary}`, 'X-Goog-Upload-Protocol': 'multipart' }, body: payload });
  return response.status;
}
const fileRead = async (who, path) => (await fetch(`http://${storageHost}/v0/b/${BUCKET}/o/${encodeURIComponent(path)}?alt=media`, { headers: storageAuth(who) })).status;
const fileDelete = async (who, path) => (await fetch(`http://${storageHost}/v0/b/${BUCKET}/o/${encodeURIComponent(path)}`, { method: 'DELETE', headers: storageAuth(who) })).status;

test('student certificates: administrator only, in Firestore and in Storage (PDF only)', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const boss = await account('admin');
  const teacher = await account('teacher');
  const learner = await account('student');
  const parent = await account('parent');
  const finance = await account('finance');
  const studentId = `st-sc-${Date.now()}`;
  await admin.firestore().doc(`students/${studentId}`).set({ name: 'Õppija A', teacherUid: teacher.uid, teacherUids: [teacher.uid], linkedUserId: learner.uid, linkedParentId: parent.uid });
  const record = { studentId, exam: 'harno', level: 'B1', examDate: '2026-11-14', verified: true };

  for (const [who, label] of [[teacher, 'the teacher of the card'], [learner, 'the learner'], [parent, 'the parent'], [finance, 'the accountant']]) {
    assert.equal(await write(who, `x-${who.uid}`, record), 403, `${label} cannot create a certificate record`);
  }
  assert.equal(await write(boss, 'cert1', record), 200, 'the administrator creates a record');
  assert.equal(await read(boss, 'cert1'), 200, 'the administrator reads it');
  for (const [who, label] of [[teacher, 'the teacher of the card'], [learner, 'the learner'], [parent, 'the parent'], [finance, 'the accountant']]) {
    assert.equal(await read(who, 'cert1'), 403, `${label} cannot read it`);
    assert.equal(await write(who, 'cert1', { ...record, verified: false }), 403, `${label} cannot change it`);
  }
  assert.equal(await remove(boss, 'cert1'), 403, 'records are archived, not deleted');

  const path = `student-certificates/${studentId}/cert1-1.pdf`;
  assert.equal(await upload(teacher, path), 403, 'a teacher cannot upload a certificate');
  assert.equal(await upload(learner, path), 403, 'the learner cannot upload into the folder');
  assert.equal(await upload(boss, `student-certificates/${studentId}/photo.jpg`, 'image/jpeg'), 403, 'a photo is refused');
  assert.equal(await upload(boss, `student-certificates/${studentId}/cert1-2.pdf`, 'image/png'), 403, 'a non-PDF type is refused');
  assert.equal(await upload(boss, path), 200, 'the administrator uploads a PDF');
  assert.equal(await upload(boss, path), 403, 'the same file is not overwritten');
  assert.equal(await fileRead(boss, path), 200, 'the administrator reads the PDF');
  for (const [who, label] of [[teacher, 'the teacher of the card'], [learner, 'the learner'], [parent, 'the parent'], [finance, 'the accountant']]) {
    assert.equal(await fileRead(who, path), 403, `${label} cannot read the PDF`);
    assert.equal(await fileDelete(who, path), 403, `${label} cannot delete the PDF`);
  }
  assert.equal(await fileDelete(boss, path), 204, 'the administrator deletes the PDF („Eemalda”)');
});
