'use strict';
// Student files against the real storage.rules (audit 2026-11-28): a teacher opens and writes only the files of the
// students on whose card they are a teacher (teacherUid / teacherUids); the administrator opens all; the student's
// own account keeps its access; shared teaching material stays with every teacher.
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
  // no storage emulator is a failure, not a skip: the rules must not go untested
  for (const h of [authHost, dbHost, storageHost]) assert.match(h || '', /^(127\.0\.0\.1|localhost):\d+$/);
}

async function account(role) {
  const r = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `st-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: 'emulator-only-password', returnSecureToken: true }),
  });
  const b = await r.json();
  assert.ok(b.idToken);
  const uid = JSON.parse(Buffer.from(b.idToken.split('.')[1], 'base64url')).sub;
  await admin.firestore().doc(`users/${uid}`).set({ role });
  return { token: b.idToken, uid };
}

const auth = (who) => ({ Authorization: `Firebase ${who.token}` });
// a multipart upload, as the web SDK sends it: the metadata part carries the content type the rules look at
const upload = async (who, path, type = 'image/png') => {
  const boundary = 'emulatorboundary';
  const body = [`--${boundary}`, 'Content-Type: application/json; charset=utf-8', '', JSON.stringify({ name: path, contentType: type }), `--${boundary}`, `Content-Type: ${type}`, '', 'emulator file', `--${boundary}--`, ''].join('\r\n');
  const response = await fetch(`http://${storageHost}/v0/b/${BUCKET}/o?name=${encodeURIComponent(path)}`, { method: 'POST', headers: { ...auth(who), 'Content-Type': `multipart/related; boundary=${boundary}`, 'X-Goog-Upload-Protocol': 'multipart' }, body });
  return response.status;
};
const read = async (who, path) => (await fetch(`http://${storageHost}/v0/b/${BUCKET}/o/${encodeURIComponent(path)}`, { headers: auth(who) })).status;

test('student files: only the student\'s own teachers, the administrator and the student\'s account', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const boss = await account('admin');
  const own = await account('teacher');
  const second = await account('teacher');
  const other = await account('teacher');
  const learner = await account('student');
  const stranger = await account('student');
  const studentId = `st_${Date.now()}`;
  await admin.firestore().doc(`students/${studentId}`).set({ name: 'Storage Student', teacherUid: own.uid, teacherUids: [own.uid, second.uid], linkedUserId: learner.uid, studentUid: learner.uid });
  await admin.firestore().doc(`users/${learner.uid}`).set({ role: 'student', linkedStudentIds: [studentId] });

  // the ground first: the role lookup works (shared material), then the administrator on a student's folder
  assert.equal(await upload(boss, 'eesti_soned.json', 'application/json'), 200, 'the role lookup works: the administrator writes the word list (JSON)');
  assert.equal(await upload(boss, 'curriculum/base-admin.png'), 200, 'the administrator adds course material');
  assert.equal(await upload(own, 'curriculum/base-teacher.png'), 200, 'a teacher adds course material');
  assert.equal(await upload(boss, `homework/${studentId}/by-admin.png`), 200, 'the administrator writes into a student folder');

  for (const folder of [`homework/${studentId}`, `lessons/${studentId}`, `student-worksheets/${studentId}`, `whiteboards/${studentId}/materials`]) {
    const path = `${folder}/file.png`;
    assert.equal(await upload(other, path), 403, `${folder}: another teacher does not write`);
    assert.equal(await upload(own, path), 200, `${folder}: the student's teacher writes`);
    assert.equal(await read(own, path), 200, `${folder}: the student's teacher reads`);
    assert.equal(await read(second, path), 200, `${folder}: a second teacher of the card reads`);
    assert.equal(await read(boss, path), 200, `${folder}: the administrator reads`);
    assert.equal(await read(other, path), 403, `${folder}: another teacher does not read`);
    assert.equal(await read(learner, path), 200, `${folder}: the student's own account reads`);
    assert.equal(await read(stranger, path), 403, `${folder}: another student does not read`);
  }

  // the student's own uploads: homework files, a photo on the board, a recorded answer, the monthly monologue
  assert.equal(await upload(learner, `homework/${studentId}/own.png`), 200, 'the student uploads homework');
  assert.equal(await upload(learner, `whiteboards/${studentId}/student/photo.png`), 200, 'the student adds a photo to the board');
  assert.equal(await read(other, `whiteboards/${studentId}/student/photo.png`), 403, 'another teacher does not see it');
  assert.equal(await read(own, `whiteboards/${studentId}/student/photo.png`), 200, 'the teacher does');
  const answer = `worksheet-submissions/${studentId}/a1/answer.webm`;
  assert.equal(await upload(other, answer, 'audio/webm'), 403, 'another teacher does not add an answer');
  assert.equal(await upload(learner, answer, 'audio/webm'), 200, 'the student records an answer');
  assert.equal(await read(other, answer), 403, 'another teacher does not hear it');
  assert.equal(await read(second, answer), 200, 'a teacher of the card does');
  const monologue = `homework/${studentId}/monologues/2026-11.webm`;
  assert.equal(await upload(own, monologue, 'audio/webm'), 403, 'a teacher never records the monologue');
  assert.equal(await upload(learner, monologue, 'audio/webm'), 200, 'the student records the monologue');
  assert.equal(await read(own, monologue), 200, 'the teacher listens');
  assert.equal(await read(other, monologue), 403, 'another teacher does not');
  assert.equal(await read(boss, monologue), 200, 'the administrator listens');

  // a card that does not exist gives a teacher nothing; shared teaching material stays with every teacher
  assert.equal(await upload(own, 'homework/no-such-student/file.png'), 403, 'no card, no access');
  assert.equal(await upload(other, 'curriculum/shared.png'), 200, 'any teacher adds course material');
  assert.equal(await read(learner, 'curriculum/shared.png'), 200, 'a linked student reads course material');
});

test('uploads: SVG and HTML are never stored (they run scripts when opened), the word list is JSON only', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const boss = await account('admin');
  const own = await account('teacher');
  const learner = await account('student');
  const studentId = `st_svg_${Date.now()}`;
  await admin.firestore().doc(`students/${studentId}`).set({ name: 'Upload Student', teacherUid: own.uid, linkedUserId: learner.uid, studentUid: learner.uid });
  await admin.firestore().doc(`users/${learner.uid}`).set({ role: 'student', linkedStudentIds: [studentId] });

  assert.equal(await upload(learner, `homework/${studentId}/photo.jpg`, 'image/jpeg'), 200, 'the student still uploads a photo');
  assert.equal(await upload(learner, `homework/${studentId}/x.svg`, 'image/svg+xml'), 403, 'the student does not upload an SVG');
  assert.equal(await upload(learner, `whiteboards/${studentId}/student/p.png`), 200, 'a board photo still works');
  assert.equal(await upload(learner, `whiteboards/${studentId}/student/x.svg`, 'image/svg+xml'), 403, 'no SVG on the board');
  assert.equal(await upload(own, `lessons/${studentId}/notes.pdf`, 'application/pdf'), 200, 'the teacher still uploads a PDF');
  assert.equal(await upload(own, 'curriculum/x.svg', 'image/SVG+xml'), 403, 'no SVG in course material, any case');
  assert.equal(await upload(own, `didactics/${own.uid}/a.txt`, 'text/plain'), 200, 'own didactic text still works');
  assert.equal(await upload(own, `didactics/${own.uid}/a.html`, 'text/html'), 403, 'no HTML among didactic files');
  assert.equal(await upload(boss, 'eesti_soned.json', 'application/json'), 200, 'the word list is replaced as JSON');
  assert.equal(await upload(boss, 'eesti_soned.json', 'text/html'), 403, 'never as HTML');
});

// „Salvesta tund klassis” (owner 2026-12-11): the classroom recording's one `room` track goes to the same folder as
// a Live lesson's tracks; the same rule: the recording's teacher while it runs, audio only; the student never reads it.
test('classroom recording: room track files by the recording teacher only', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const teacher = await account('teacher');
  const other = await account('teacher');
  const learner = await account('student');
  const id = `class_st-room_${Date.now()}`;
  await admin.firestore().doc(`lessonRecordings/${id}`).set({ mode: 'classroom', tracks: ['room'], teacherUid: teacher.uid, studentId: 'st-room', studentUid: '', status: 'recording', segments: [] });
  assert.equal(await upload(teacher, `lessonRecordings/${id}/room_000.webm`, 'audio/webm'), 200);
  assert.equal(await upload(teacher, `lessonRecordings/${id}/room_001.webm`, 'image/png'), 403, 'audio only');
  assert.equal(await upload(other, `lessonRecordings/${id}/room_001.webm`, 'audio/webm'), 403, 'not another teacher');
  assert.equal(await read(teacher, `lessonRecordings/${id}/room_000.webm`), 200);
  assert.equal(await read(learner, `lessonRecordings/${id}/room_000.webm`), 403, 'the student never hears it');
  await admin.firestore().doc(`lessonRecordings/${id}`).update({ status: 'uploaded' });
  assert.equal(await upload(teacher, `lessonRecordings/${id}/room_002.webm`, 'audio/webm'), 403, 'closed after „Lõpeta”');
});

// „Õpilane räägib · otse” (2026-12-20): the learner's short live files and the Mac's live-lines.json sit in the same
// folder, under the same rule — no rules change: the recording's teacher uploads the short files while it records and
// reads the lines; the learner (who reads the recording document while it records) never reads the lines file.
test('live text: short files by the recording teacher, lines file not for the learner', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const teacher = await account('teacher');
  const other = await account('teacher');
  const learner = await account('student');
  const id = `inv-live_${Date.now()}`;
  await admin.firestore().doc(`lessonRecordings/${id}`).set({ invitationId: 'inv-live', teacherUid: teacher.uid, studentId: 'st-live', studentUid: learner.uid, status: 'recording', segments: [] });
  assert.equal(await upload(teacher, `lessonRecordings/${id}/live-000000-1200.webm`, 'audio/webm'), 200);
  assert.equal(await upload(other, `lessonRecordings/${id}/live-000001-9000.webm`, 'audio/webm'), 403, 'not another teacher');
  assert.equal(await upload(learner, `lessonRecordings/${id}/live-000001-9000.webm`, 'audio/webm'), 403, 'not the learner');
  await admin.storage().bucket(BUCKET).file(`lessonRecordings/${id}/live-lines.json`).save(JSON.stringify({ v: 1, lines: [] }), { contentType: 'application/json' });
  assert.equal(await read(teacher, `lessonRecordings/${id}/live-lines.json`), 200, 'the teacher reads the live lines');
  assert.equal(await read(learner, `lessonRecordings/${id}/live-lines.json`), 403, 'the learner never reads them');
  assert.equal(await read(other, `lessonRecordings/${id}/live-lines.json`), 403, 'nor another teacher');
});

// „Õpilase oma heli” (2026-12-22): the recording's own learner adds 1-minute files of their own microphone — new files
// only, while the recording runs or just after it was closed; nobody else as a learner, and the learner reads nothing
test('student local audio: only the recording\'s own learner, new files only, until the Mac takes the lesson', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const teacher = await account('teacher');
  const learner = await account('student');
  const otherLearner = await account('student');
  const id = `inv-local_${Date.now()}`;
  const file = (ms, ext = 'webm') => `lessonRecordings/${id}/studentLocal_${String(ms).padStart(8, '0')}.${ext}`;
  await admin.firestore().doc(`lessonRecordings/${id}`).set({ invitationId: 'inv-local', teacherUid: teacher.uid, studentId: 'st-local', studentUid: learner.uid, status: 'recording', segments: [] });
  assert.equal(await upload(learner, file(1200), 'audio/webm'), 200, 'the learner adds a file');
  assert.equal(await upload(learner, file(61200, 'm4a'), 'audio/mp4'), 200, 'Safari: m4a');
  assert.equal(await upload(learner, file(1200), 'audio/webm'), 403, 'never an overwrite');
  assert.equal(await upload(learner, file(121200), 'image/png'), 403, 'audio only');
  assert.equal(await upload(learner, `lessonRecordings/${id}/studentLocal_1.webm`, 'audio/webm'), 403, 'only the 8-digit name');
  assert.equal(await upload(learner, `lessonRecordings/${id}/student_000.webm`, 'audio/webm'), 403, 'not the teacher\'s files');
  assert.equal(await upload(learner, `lessonRecordings/${id}/live-000001-9000.webm`, 'audio/webm'), 403, 'not the live files');
  assert.equal(await upload(otherLearner, file(181200), 'audio/webm'), 403, 'not another learner');
  assert.equal(await read(learner, file(1200)), 403, 'the learner reads nothing back');
  assert.equal(await read(teacher, file(1200)), 200, 'the recording\'s teacher can listen');
  await admin.firestore().doc(`lessonRecordings/${id}`).update({ status: 'uploaded' });
  assert.equal(await upload(learner, file(241200), 'audio/webm'), 200, 'the last file just after „Lõpeta”');
  await admin.firestore().doc(`lessonRecordings/${id}`).update({ status: 'transcribing' });
  assert.equal(await upload(learner, file(301200), 'audio/webm'), 403, 'closed once the Mac took it');
  // a classroom / Meet recording has no learner account on it
  const room = `class_st-local_${Date.now()}`;
  await admin.firestore().doc(`lessonRecordings/${room}`).set({ mode: 'classroom', tracks: ['room'], teacherUid: teacher.uid, studentId: 'st-local', studentUid: '', status: 'recording', segments: [] });
  assert.equal(await upload(learner, `lessonRecordings/${room}/studentLocal_00001200.webm`, 'audio/webm'), 403, 'no learner on a classroom recording');
});

// „Tunni tagasiside õpetajale” (owner 2026-12-20): the review of a lesson, the teacher's answer and the lists are read
// only by the lesson's teacher and the owner — not by another admin, another teacher or the learner.
const OWNER_EMAIL = 'zakutailo.pavel@gmail.com';
async function ownerAccount() {
  const password = 'emulator-only-owner-password';
  const signUp = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: OWNER_EMAIL, password, returnSecureToken: true }),
  });
  let body = await signUp.json();
  if (!body.idToken) {
    // another emulator test made the owner's account already: give it a known password and sign in
    const existing = await admin.auth().getUserByEmail(OWNER_EMAIL);
    await admin.auth().updateUser(existing.uid, { password });
    body = await (await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: OWNER_EMAIL, password, returnSecureToken: true }),
    })).json();
  }
  assert.ok(body.idToken);
  const uid = JSON.parse(Buffer.from(body.idToken.split('.')[1], 'base64url')).sub;
  await admin.firestore().doc(`users/${uid}`).set({ role: 'admin', email: OWNER_EMAIL }, { merge: true });
  return { token: body.idToken, uid };
}
const uploadJson = async (who, path, data, metadata = {}) => {
  const boundary = 'emulatorboundary';
  const body = [`--${boundary}`, 'Content-Type: application/json; charset=utf-8', '', JSON.stringify({ name: path, contentType: 'application/json', metadata }), `--${boundary}`, 'Content-Type: application/json', '', JSON.stringify(data), `--${boundary}--`, ''].join('\r\n');
  const response = await fetch(`http://${storageHost}/v0/b/${BUCKET}/o?name=${encodeURIComponent(path)}`, { method: 'POST', headers: { ...auth(who), 'Content-Type': `multipart/related; boundary=${boundary}`, 'X-Goog-Upload-Protocol': 'multipart' }, body });
  return response.status;
};

test('teacher review: only the lesson\'s teacher and the owner', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const owner = await ownerAccount();
  const boss = await account('admin');
  const teacher = await account('teacher');
  const other = await account('teacher');
  const learner = await account('student');
  const id = `inv-review_${Date.now()}`;
  await admin.firestore().doc(`lessonRecordings/${id}`).set({ invitationId: 'inv-review', teacherUid: teacher.uid, studentId: 'st-review', studentUid: learner.uid, status: 'done', segments: [] });
  const bucket = admin.storage().bucket(BUCKET);
  const review = `lessonRecordings/${id}/teacher-review.json`;
  await bucket.file(review).save(JSON.stringify({ v: 1 }), { contentType: 'application/json', metadata: { metadata: { teacherUid: teacher.uid } } });
  await bucket.file(`lessonRecordings/${id}/teacher_000.webm`).save('audio', { contentType: 'audio/webm' });
  assert.equal(await read(teacher, review), 200, 'the lesson\'s teacher reads the review');
  assert.equal(await read(owner, review), 200, 'the owner reads it');
  assert.equal(await read(boss, review), 403, 'another admin does not');
  assert.equal(await read(other, review), 403, 'nor another teacher');
  assert.equal(await read(learner, review), 403, 'nor the learner');
  assert.equal(await read(boss, `lessonRecordings/${id}/teacher_000.webm`), 200, 'the admin still hears the recording itself');
  assert.equal(await uploadJson(teacher, review, { v: 1, forged: true }, { teacherUid: teacher.uid }), 403, 'nobody writes the review from the browser');

  const answer = `lessonRecordings/${id}/teacher-review-response.json`;
  assert.equal(await uploadJson(other, answer, { status: 'read' }, { teacherUid: other.uid }), 403, 'another teacher does not answer');
  assert.equal(await uploadJson(teacher, answer, { status: 'read' }, {}), 403, 'the answer carries the teacher');
  assert.equal(await uploadJson(teacher, answer, { status: 'disagree', text: 'x'.repeat(9000) }, { teacherUid: teacher.uid }), 403, 'small files only');
  assert.equal(await uploadJson(teacher, answer, { status: 'read' }, { teacherUid: teacher.uid }), 200, 'the teacher answers');
  assert.equal(await uploadJson(teacher, answer, { status: 'disagree', text: 'Õpilane oli haige.' }, { teacherUid: teacher.uid }), 200, 'and changes the answer');
  assert.equal(await read(owner, answer), 200, 'the owner reads the answer');
  assert.equal(await read(teacher, answer), 200);
  assert.equal(await read(boss, answer), 403, 'another admin does not');
  assert.equal(await read(learner, answer), 403);

  const mine = `teacherReviews/${teacher.uid}/index.json`;
  await bucket.file(mine).save(JSON.stringify({ v: 1, items: [] }), { contentType: 'application/json', metadata: { metadata: { teacherUid: teacher.uid } } });
  await bucket.file('teacherReviews/index.json').save(JSON.stringify({ v: 1, items: [] }), { contentType: 'application/json' });
  assert.equal(await read(teacher, mine), 200, 'the teacher reads the own list');
  assert.equal(await read(owner, mine), 200);
  assert.equal(await read(other, mine), 403);
  assert.equal(await read(boss, mine), 403);
  assert.equal(await read(owner, 'teacherReviews/index.json'), 200, 'the owner reads the list of all teachers');
  assert.equal(await read(boss, 'teacherReviews/index.json'), 403);
  assert.equal(await read(teacher, 'teacherReviews/index.json'), 403);
});

test('ASR eval clips (asrReview/): admins only; the browser writes nothing but answers.json', async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const owner = await ownerAccount();
  const boss = await account('admin');
  const teacher = await account('teacher');
  const learner = await account('student');
  const bucket = admin.storage().bucket(BUCKET);
  const clip = 'asrReview/evaltest/clips/c-0001.m4a';
  await bucket.file(clip).save('audio', { contentType: 'audio/mp4' });
  await bucket.file('asrReview/evaltest/items.json').save(JSON.stringify({ v: 1, items: [] }), { contentType: 'application/json' });
  for (const path of [clip, 'asrReview/evaltest/items.json']) {
    assert.equal(await read(owner, path), 200, `${path}: the owner reads`);
    assert.equal(await read(boss, path), 200, `${path}: an admin reads`);
    assert.equal(await read(teacher, path), 403, `${path}: a teacher does not`);
    assert.equal(await read(learner, path), 403, `${path}: a learner does not`);
  }
  assert.equal(await upload(boss, 'asrReview/evaltest/clips/x.m4a', 'audio/mp4'), 403, 'no clip from the browser');
  assert.equal(await uploadJson(boss, 'asrReview/evaltest/items.json', { v: 1 }, {}), 403, 'no items from the browser');
  const answers = 'asrReview/evaltest/answers.json';
  assert.equal(await uploadJson(teacher, answers, { v: 1, answers: {} }, {}), 403, 'a teacher does not answer');
  assert.equal(await uploadJson(learner, answers, { v: 1, answers: {} }, {}), 403, 'a learner does not');
  assert.equal(await uploadJson(owner, answers, { v: 1, answers: { 'c-0001': { status: 'human', text: 'ma lähen koju' } } }, {}), 200, 'the owner saves answers');
  assert.equal(await uploadJson(boss, answers, { v: 1, answers: {} }, {}), 200, 'an admin too');
  assert.equal(await upload(owner, answers, 'image/png'), 403, 'answers are JSON only');
  assert.equal(await read(owner, answers), 200);
  assert.equal(await read(teacher, answers), 403);
});
