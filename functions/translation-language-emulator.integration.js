'use strict';
// The word translation language (docs/TRANSLATION_LANGUAGE.md) against the real Firestore rules (emulators): the student
// sets `translationLanguage` on his own card (with updatedAt), not on another card and not together with a teacher's
// field; the card's own teacher and the admin set it; another teacher does not.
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
    body: JSON.stringify({ email: `tl-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: 'emulator-only-password', returnSecureToken: true }),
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
const fields = (data) => JSON.stringify({ fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, enc(v)])) });
async function patch(who, id, data) {
  const mask = Object.keys(data).map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`).join('&');
  const r = await fetch(`${base()}/students/${id}?${mask}`, { method: 'PATCH', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: fields(data) });
  return r.status;
}

test('students: translationLanguage — own card, own teacher, admin', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const learner = await account('student');
  const other = await account('student');
  const teacher = await account('teacher');
  const stranger = await account('teacher');
  const boss = await account('admin');
  const id = `tl_${Date.now()}`;
  const otherId = `tl_other_${Date.now()}`;
  await admin.firestore().doc(`students/${id}`).set({ name: 'Olena', linkedUserId: learner.uid, teacherUid: teacher.uid, teacher: 'Kati', level: 'A2' });
  await admin.firestore().doc(`students/${otherId}`).set({ name: 'Mari', linkedUserId: other.uid, teacherUid: stranger.uid, teacher: 'Liis' });

  assert.equal(await patch(learner, id, { translationLanguage: 'uk', updatedAt: '2026-11-29' }), 200, 'student sets his own language');
  assert.equal(await patch(learner, id, { translationLanguage: 'en', level: 'B2' }), 403, 'not together with the level');
  assert.equal(await patch(learner, otherId, { translationLanguage: 'en' }), 403, 'not on another card');
  assert.equal(await patch(teacher, id, { translationLanguage: 'none', updatedAt: '2026-11-29' }), 200, 'his teacher sets it');
  assert.equal(await patch(stranger, id, { translationLanguage: 'ru' }), 403, 'another teacher does not');
  assert.equal(await patch(boss, id, { translationLanguage: 'ru' }), 200, 'admin sets it');
  assert.equal((await admin.firestore().doc(`students/${id}`).get()).data().translationLanguage, 'ru');
});
