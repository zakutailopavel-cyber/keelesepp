'use strict';
// Lesson recordings against the real Firestore rules: only the room's teacher, only with the student's consent,
// only segments/status from the browser; the transcript is the worker's (Admin SDK). Student reads their own.
const { test } = require('node:test');
const assert = require('node:assert/strict');
const admin = require('firebase-admin');

const PROJECT = 'demo-keelesepp-finance';
const authHost = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const dbHost = process.env.FIRESTORE_EMULATOR_HOST;
const base = `http://${dbHost}/v1/projects/${PROJECT}/databases/(default)/documents`;

async function account(role) {
  const r = await fetch(`http://${authHost}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: `rec-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: 'emulator-only-password', returnSecureToken: true }),
  });
  const b = await r.json();
  const uid = JSON.parse(Buffer.from(b.idToken.split('.')[1], 'base64url')).sub;
  await admin.firestore().doc(`users/${uid}`).set({ role });
  return { token: b.idToken, uid };
}
const enc = (v) => (Array.isArray(v) ? { arrayValue: { values: v.map(enc) } }
  : v && typeof v === 'object' ? { mapValue: { fields: Object.fromEntries(Object.entries(v).map(([k, x]) => [k, enc(x)])) } }
  : typeof v === 'number' ? { integerValue: String(v) } : { stringValue: String(v) });
const fields = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, enc(v)]));
async function create(who, id, data) {
  const r = await fetch(`${base}/lessonRecordings?documentId=${encodeURIComponent(id)}`, { method: 'POST', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields(data) }) });
  return r.status;
}
async function patch(who, id, data) {
  const mask = Object.keys(data).map((k) => `updateMask.fieldPaths=${k}`).join('&');
  const r = await fetch(`${base}/lessonRecordings/${id}?${mask}`, { method: 'PATCH', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields(data) }) });
  return r.status;
}
const read = async (who, id) => (await fetch(`${base}/lessonRecordings/${id}`, { headers: { Authorization: `Bearer ${who.token}` } })).status;

test('lesson recordings follow consent and roles', async () => {
  assert.equal(process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT, PROJECT);
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const db = admin.firestore();
  const teacher = await account('teacher');
  const other = await account('teacher');
  const learner = await account('student');
  const stranger = await account('student');
  await db.doc('students/st-rec').set({ name: 'Mari', linkedUserId: learner.uid, teacherUid: teacher.uid, recordingConsent: true });
  await db.doc('students/st-norec').set({ name: 'Jaan', linkedUserId: stranger.uid, teacherUid: teacher.uid });
  await db.doc('liveLessonInvitations/inv-ok').set({ teacherUid: teacher.uid, studentId: 'st-rec', studentUid: learner.uid, status: 'accepted' });
  await db.doc('liveLessonInvitations/inv-no').set({ teacherUid: teacher.uid, studentId: 'st-norec', studentUid: stranger.uid, status: 'accepted' });
  const rec = (inv, sid, suid, extra = {}) => ({ invitationId: inv, teacherUid: teacher.uid, teacherName: 'Kati', studentId: sid, studentUid: suid, studentName: 'Mari', title: 'Eesti keel', language: 'et', status: 'recording', segments: [], startedAt: '2026-09-29T10:00:00Z', updatedAt: '2026-09-29T10:00:00Z', ...extra });

  assert.equal(await create(teacher, 'inv-no_1', rec('inv-no', 'st-norec', stranger.uid)), 403, 'no consent');
  assert.equal(await create(other, 'inv-ok_1', { ...rec('inv-ok', 'st-rec', learner.uid), teacherUid: other.uid }), 403, 'not the room teacher');
  assert.equal(await create(teacher, 'something_1', rec('inv-ok', 'st-rec', learner.uid)), 403, 'id must belong to the invitation');
  assert.equal(await create(teacher, 'inv-ok_1', rec('inv-ok', 'st-rec', learner.uid, { status: 'done' })), 403, 'starts as recording');
  assert.equal(await create(teacher, 'inv-ok_1', rec('inv-ok', 'st-rec', learner.uid)), 200);

  assert.equal(await patch(teacher, 'inv-ok_1', { segments: [{ track: 'teacher', seq: 0, path: 'lessonRecordings/inv-ok_1/teacher_000.webm', startMs: 0, durationMs: 300000 }], updatedAt: '2026-09-29T10:05:00Z' }), 200);
  assert.equal(await patch(teacher, 'inv-ok_1', { transcript: [{ speaker: 'student', text: 'forged' }] }), 403, 'transcript is the worker\'s');
  assert.equal(await patch(learner, 'inv-ok_1', { status: 'uploaded' }), 403);
  assert.equal(await read(learner, 'inv-ok_1'), 200);
  assert.equal(await read(stranger, 'inv-ok_1'), 403);
  assert.equal(await read(other, 'inv-ok_1'), 403);
  assert.equal(await patch(teacher, 'inv-ok_1', { status: 'uploaded', endedAt: '2026-09-29T11:00:00Z' }), 200);
  assert.equal(await read(learner, 'inv-ok_1'), 403, 'a finished recording (and later its transcript) is the teacher\'s');
  assert.equal(await read(teacher, 'inv-ok_1'), 200);
  assert.equal(await patch(teacher, 'inv-ok_1', { status: 'recording' }), 403, 'finished recordings are closed');
  // the student (or linked parent) answers the consent question themselves, signed with their own uid
  const consentPatch = async (who, studentId, data) => {
    const mask = Object.keys(data).map((k) => `updateMask.fieldPaths=${k}`).join('&');
    const body = { fields: Object.fromEntries(Object.entries(data).map(([k, v]) => [k, typeof v === 'boolean' ? { booleanValue: v } : { stringValue: String(v) }])) };
    const r = await fetch(`${base}/students/${studentId}?${mask}`, { method: 'PATCH', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    return r.status;
  };
  const own = (who, value) => ({ recordingConsent: value, recordingConsentAt: '2026-10-04T10:00:00Z', recordingConsentBy: 'Jaan', recordingConsentByUid: who.uid });
  assert.equal(await consentPatch(stranger, 'st-norec', { recordingConsent: true }), 403, 'unsigned consent');
  assert.equal(await consentPatch(stranger, 'st-norec', { ...own(stranger, true), recordingConsentByUid: teacher.uid }), 403, 'signed as someone else');
  assert.equal(await consentPatch(stranger, 'st-norec', { ...own(stranger, true), level: 'C1' }), 403, 'other fields stay closed');
  assert.equal(await consentPatch(stranger, 'st-norec', { ...own(stranger, 'yes') }), 403, 'boolean only');
  assert.equal(await consentPatch(stranger, 'st-rec', own(stranger, false)), 403, 'not their card');
  assert.equal(await consentPatch(stranger, 'st-norec', own(stranger, true)), 200, 'own card, own answer');
  assert.equal(await consentPatch(stranger, 'st-norec', own(stranger, false)), 200, 'can withdraw');
});

// „Salvesta tund klassis” (owner 2026-12-11): a classroom lesson recorded on the teacher's device — no invitation,
// one track `room`, only the card's teacher or an admin, only with consent; the student never reads it.
test('classroom recordings: the card teacher, one room track, consent, never the student', async () => {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const db = admin.firestore();
  const teacher = await account('teacher');
  const other = await account('teacher');
  const boss = await account('admin');
  const learner = await account('student');
  await db.doc('students/st-class').set({ name: 'Mari', linkedUserId: learner.uid, teacherUid: teacher.uid, recordingConsent: true });
  await db.doc('students/st-class-no').set({ name: 'Jaan', teacherUid: teacher.uid });
  const rec = (sid, extra = {}) => ({ mode: 'classroom', tracks: ['room'], teacherUid: teacher.uid, teacherName: 'Kati', studentId: sid, studentUid: '', studentName: 'Mari', title: 'Eesti keel · 10:00', language: 'et', status: 'recording', segments: [], startedAt: '2026-12-11T10:00:00Z', updatedAt: '2026-12-11T10:00:00Z', scheduleId: 'sch-1', occurrenceDate: '2026-12-11', ...extra });

  assert.equal(await create(teacher, 'class_st-class-no_1', rec('st-class-no')), 403, 'no consent');
  assert.equal(await create(other, 'class_st-class_1', { ...rec('st-class'), teacherUid: other.uid }), 403, 'not the card\'s teacher');
  assert.equal(await create(teacher, 'class_st-class_1', rec('st-class', { tracks: ['teacher', 'student'] })), 403, 'one room track only');
  assert.equal(await create(teacher, 'class_st-class_1', rec('st-class', { studentUid: learner.uid })), 403, 'the student does not read it');
  assert.equal(await create(teacher, 'class_st-class_1', rec('st-class', { mode: 'live' })), 403, 'mode is classroom');
  assert.equal(await create(teacher, 'class_st-class_1', rec('st-class', { invitationId: 'inv-x' })), 403, 'no invitation');
  assert.equal(await create(teacher, 'class_other_1', rec('st-class')), 403, 'id belongs to the card');
  assert.equal(await create(teacher, 'st-class_1', rec('st-class')), 403, 'id is a class_ id');
  assert.equal(await create(teacher, 'class_st-class_1', rec('st-class', { status: 'done' })), 403, 'starts as recording');
  assert.equal(await create(teacher, 'class_st-class_1', rec('st-class', { audio: 'x' })), 403, 'no other fields');
  assert.equal(await create(teacher, 'class_st-class_1', rec('st-class')), 200);
  assert.equal(await create(boss, 'class_st-class_2', { ...rec('st-class'), teacherUid: boss.uid }), 200, 'an admin records any card');
  // „Salvesta Meet-tund” (2026-12-15): mode meet with exactly the tracks teacher + student
  assert.equal(await create(teacher, 'class_st-class_3', rec('st-class', { mode: 'meet', tracks: ['teacher', 'student'] })), 200, 'a Meet lesson');
  assert.equal(await create(teacher, 'class_st-class_4', rec('st-class', { mode: 'meet', tracks: ['room'] })), 403, 'Meet has two tracks');
  assert.equal(await create(teacher, 'class_st-class_4', rec('st-class', { mode: 'meet', tracks: ['teacher', 'student'], studentUid: learner.uid })), 403, 'the student does not read a Meet recording either');

  assert.equal(await read(learner, 'class_st-class_1'), 403, 'the student sees nothing, not even while it runs');
  assert.equal(await read(other, 'class_st-class_1'), 403);
  assert.equal(await read(teacher, 'class_st-class_1'), 200);
  assert.equal(await patch(teacher, 'class_st-class_1', { segments: [{ track: 'room', seq: 0, path: 'lessonRecordings/class_st-class_1/room_000.webm', startMs: 0, durationMs: 300000 }], updatedAt: '2026-12-11T10:05:00Z' }), 200);
  assert.equal(await patch(teacher, 'class_st-class_1', { mode: 'live' }), 403, 'the mode stays');
  assert.equal(await patch(teacher, 'class_st-class_1', { status: 'uploaded', endedAt: '2026-12-11T10:45:00Z' }), 200);
  assert.equal(await read(learner, 'class_st-class_1'), 403);

  // a Live recording cannot pretend to be a classroom one to skip the invitation, nor carry `mode`
  await db.doc('liveLessonInvitations/inv-cl').set({ teacherUid: teacher.uid, studentId: 'st-class', studentUid: learner.uid, status: 'accepted' });
  const live = { invitationId: 'inv-cl', teacherUid: teacher.uid, teacherName: 'Kati', studentId: 'st-class', studentUid: learner.uid, studentName: 'Mari', title: 'Eesti keel', language: 'et', status: 'recording', segments: [], startedAt: '2026-12-11T10:00:00Z', updatedAt: '2026-12-11T10:00:00Z' };
  assert.equal(await create(teacher, 'inv-cl_1', { ...live, mode: 'classroom', tracks: ['room'] }), 403);
  assert.equal(await create(teacher, 'inv-missing_1', { ...live, invitationId: 'inv-missing' }), 403, 'no invitation, no Live recording');
  assert.equal(await create(teacher, 'inv-cl_1', live), 200, 'the Live recording works as before');
});

test('transcriber heartbeat: staff read, nobody writes from the browser', async () => {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const teacher = await account('teacher');
  const learner = await account('student');
  await admin.firestore().doc('transcriberStatus/kooli-mac').set({ host: 'Kooli-Mac', state: 'idle', lastSeenAt: '2026-10-04T10:00:00Z' });
  const get = async (who) => (await fetch(`${base}/transcriberStatus/kooli-mac`, { headers: { Authorization: `Bearer ${who.token}` } })).status;
  assert.equal(await get(teacher), 200);
  assert.equal(await get(learner), 403);
  const r = await fetch(`${base}/transcriberStatus/kooli-mac?updateMask.fieldPaths=lastSeenAt`, { method: 'PATCH', headers: { Authorization: `Bearer ${teacher.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields({ lastSeenAt: '2030-01-01T00:00:00Z' }) }) });
  assert.equal(r.status, 403, 'only the worker writes the heartbeat');
});

test('a teacher asks the school Mac for sentences; only the asker reads the answer', async () => {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const teacher = await account('teacher');
  const other = await account('teacher');
  const learner = await account('student');
  const ask = (who, data) => fetch(`${base}/aiRequests`, { method: 'POST', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: data }) });
  const ok = { kind: { stringValue: 'sentences' }, topic: { stringValue: 'Minu pere' }, level: { stringValue: 'A2' }, grammar: { stringValue: 'osastav' }, count: { integerValue: '8' }, createdBy: { stringValue: teacher.uid }, createdAt: { stringValue: '2026-10-10T10:00:00Z' }, status: { stringValue: 'new' } };
  const res = await ask(teacher, ok);
  assert.equal(res.status, 200);
  const id = (await res.json()).name.split('/').pop();
  assert.equal((await ask(learner, { ...ok, createdBy: { stringValue: learner.uid } })).status, 403, 'students cannot ask');
  assert.equal((await ask(teacher, { ...ok, createdBy: { stringValue: other.uid } })).status, 403, 'only for oneself');
  assert.equal((await ask(teacher, { ...ok, status: { stringValue: 'done' } })).status, 403, 'starts as new');
  assert.equal((await ask(teacher, { ...ok, count: { integerValue: '50' } })).status, 403, 'at most 12');
  assert.equal((await ask(teacher, { ...ok, result: { stringValue: 'forged' } })).status, 403, 'the answer is the Mac\'s');
  const get = (who) => fetch(`${base}/aiRequests/${id}`, { headers: { Authorization: `Bearer ${who.token}` } }).then((r) => r.status);
  assert.equal(await get(teacher), 200);
  assert.equal(await get(other), 403);
  assert.equal(await get(learner), 403);
  const patchRes = await fetch(`${base}/aiRequests/${id}?updateMask.fieldPaths=status`, { method: 'PATCH', headers: { Authorization: `Bearer ${teacher.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { status: { stringValue: 'done' } } }) });
  assert.equal(patchRes.status, 403, 'the browser does not answer');
});

test('the pet lesson numbers: the learner reads his own, the browser never creates them', async () => {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const teacher = await account('teacher');
  const learner = await account('student');
  const other = await account('student');
  await admin.firestore().doc('petLessonStats/les-1').set({ studentId: 's1', studentUid: learner.uid, share: 70, practice: [] });
  const get = (who) => fetch(`${base}/petLessonStats/les-1`, { headers: { Authorization: `Bearer ${who.token}` } }).then((r) => r.status);
  assert.equal(await get(learner), 200);
  assert.equal(await get(teacher), 200);
  assert.equal(await get(other), 403);
  const forged = await fetch(`${base}/petLessonStats?documentId=les-2`, { method: 'POST', headers: { Authorization: `Bearer ${learner.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { studentUid: { stringValue: learner.uid }, share: { integerValue: '100' } } }) });
  assert.equal(forged.status, 403);
  const list = await fetch(`${base}:runQuery`, { method: 'POST', headers: { Authorization: `Bearer ${learner.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'petLessonStats' }], where: { fieldFilter: { field: { fieldPath: 'studentUid' }, op: 'EQUAL', value: { stringValue: learner.uid } } } } }) });
  assert.equal(list.status, 200);
});

test('a reading text request: kind reading with a word count, nothing else', async () => {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const teacher = await account('teacher');
  const ask = (data) => fetch(`${base}/aiRequests`, { method: 'POST', headers: { Authorization: `Bearer ${teacher.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: data }) }).then((r) => r.status);
  const ok = { kind: { stringValue: 'reading' }, topic: { stringValue: 'Pere' }, level: { stringValue: 'A2' }, grammar: { stringValue: '' }, count: { integerValue: '1' }, words: { integerValue: '120' }, createdBy: { stringValue: teacher.uid }, createdAt: { stringValue: '2026-10-10T10:00:00Z' }, status: { stringValue: 'new' } };
  assert.equal(await ask(ok), 200);
  assert.equal(await ask({ ...ok, words: { integerValue: '5000' } }), 403);
  assert.equal(await ask({ ...ok, kind: { stringValue: 'essay' } }), 403);
});

test('„Halb lause” flags: staff create their own and read all; students cannot', async () => {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const teacher = await account('teacher');
  const learner = await account('student');
  const add = (who, data) => fetch(`${base}/generatorFlags`, { method: 'POST', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: data }) }).then((r) => r.status);
  const ok = (uid) => ({ text: { stringValue: 'Minu põrsas on roheline.' }, lessonId: { stringValue: 'a2-001' }, blockType: { stringValue: 'gaps' }, createdBy: { stringValue: uid }, createdByName: { stringValue: 'Kati' }, createdAt: { stringValue: '2026-10-10T10:00:00Z' } });
  assert.equal(await add(teacher, ok(teacher.uid)), 200);
  assert.equal(await add(learner, ok(learner.uid)), 403);
  assert.equal(await add(teacher, ok(learner.uid)), 403);
  const list = (who) => fetch(`${base}:runQuery`, { method: 'POST', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ structuredQuery: { from: [{ collectionId: 'generatorFlags' }] } }) }).then((r) => r.status);
  assert.equal(await list(teacher), 200);
  assert.equal(await list(learner), 403);
});

test('text requests for the school Mac: evaluate and learnerText with a bounded text', async () => {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const teacher = await account('teacher');
  const ask = (data) => fetch(`${base}/aiRequests`, { method: 'POST', headers: { Authorization: `Bearer ${teacher.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: data }) }).then((r) => r.status);
  const ok = (kind, text) => ({ kind: { stringValue: kind }, text: { stringValue: text }, topic: { stringValue: '' }, level: { stringValue: 'A2' }, grammar: { stringValue: '' }, count: { integerValue: '1' }, createdBy: { stringValue: teacher.uid }, createdAt: { stringValue: '2026-10-10T10:00:00Z' }, status: { stringValue: 'new' } });
  assert.equal(await ask(ok('evaluate', 'Ma elan Tallinnas.')), 200);
  assert.equal(await ask(ok('learnerText', 'Ma elan Tallinnas koos minu ema.')), 200);
  assert.equal(await ask(ok('learnerText', 'x'.repeat(8001))), 403);
});

test('„Pole viga”: the recording teacher or an admin marks errors; the Mac copy is admin-read', async () => {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const db = admin.firestore();
  const teacher = await account('teacher');
  const other = await account('teacher');
  const boss = await account('admin');
  const learner = await account('student');
  await db.doc('lessonRecordings/inv-pv_1').set({ invitationId: 'inv-pv', teacherUid: teacher.uid, studentId: 'st-pv', studentUid: learner.uid, status: 'done', transcript: [], analysis: { version: 7, errors: [] } });
  const mark = (who) => ({ errorReview: { eabc: { said: 'Mul on kaks vend.', corrected: 'Mul on kaks venda.', kind: 'vorm', reason: '', byUid: who.uid, byName: 'Kati', at: '2026-11-04T10:00:00Z' } } });
  assert.equal(await patch(teacher, 'inv-pv_1', mark(teacher)), 200, 'the teacher marks on a finished recording');
  assert.equal(await patch(boss, 'inv-pv_1', mark(boss)), 200, 'an admin too');
  assert.equal(await patch(other, 'inv-pv_1', mark(other)), 403, 'not another teacher');
  assert.equal(await patch(learner, 'inv-pv_1', mark(learner)), 403, 'not the student');
  assert.equal(await patch(teacher, 'inv-pv_1', { ...mark(teacher), status: 'uploaded' }), 403, 'only errorReview');
  assert.equal(await patch(teacher, 'inv-pv_1', { analysis: { version: 7, errors: ['forged'] } }), 403, 'the analysis stays the Mac\'s');

  const feedback = (who, extra = {}) => ({ said: 'Mul on kaks vend.', corrected: 'Mul on kaks venda.', kind: 'vorm', source: 'gec', reason: 'õige', lang: 'et', recordingId: 'inv-pv_1', byUid: who.uid, byName: 'Kati', at: '2026-11-04T10:00:00Z', ...extra });
  const put = async (who, id, data) => (await fetch(`${base}/analyzerFeedback?documentId=${encodeURIComponent(id)}`, { method: 'POST', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields(data) }) })).status;
  const get = async (who, id) => (await fetch(`${base}/analyzerFeedback/${id}`, { headers: { Authorization: `Bearer ${who.token}` } })).status;
  const del = async (who, id) => (await fetch(`${base}/analyzerFeedback/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${who.token}` } })).status;
  assert.equal(await put(teacher, 'inv-pv_1_eabc', feedback(teacher)), 200);
  assert.equal(await put(teacher, 'inv-pv_1_ebcd', feedback(other)), 403, 'own uid only');
  assert.equal(await put(other, 'inv-pv_1_ecde', feedback(other)), 403, 'only for own recordings');
  assert.equal(await put(learner, 'inv-pv_1_edef', feedback(learner)), 403, 'students cannot');
  assert.equal(await put(teacher, 'other_1_efgh', feedback(teacher)), 403, 'the id belongs to the recording');
  assert.equal(await put(teacher, 'inv-pv_1_eghi', feedback(teacher, { transcript: 'x' })), 403, 'no other fields');
  assert.equal(await put(boss, 'inv-pv_1_ehij', feedback(boss)), 200, 'an admin');
  assert.equal(await get(teacher, 'inv-pv_1_eabc'), 403, 'admins read');
  assert.equal(await get(boss, 'inv-pv_1_eabc'), 200);
  assert.equal(await del(other, 'inv-pv_1_eabc'), 403);
  assert.equal(await del(teacher, 'inv-pv_1_eabc'), 200, 'undo');
  assert.equal(await del(teacher, 'inv-pv_1_ehij'), 200, 'the recording teacher undoes an admin mark');
  assert.equal(await del(teacher, 'inv-pv_1_enone'), 200, 'undo of a copy already gone');
});

// Transcript line corrections (ASR audit 2026-12-18): staff only, the recording's teacher or an admin, own uid,
// id = {recordingId}_{lineIdx}, teacherUid = the recording's teacher; a teacher reads only their lessons' corrections.
test('transcriptCorrections: the recording teacher or an admin corrects a line; students and other teachers cannot', async () => {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const db = admin.firestore();
  const teacher = await account('teacher');
  const other = await account('teacher');
  const boss = await account('admin');
  const learner = await account('student');
  const parent = await account('parent');
  await db.doc('lessonRecordings/inv-tc_1').set({ invitationId: 'inv-tc', teacherUid: teacher.uid, studentId: 'st-tc', studentUid: learner.uid, status: 'done', transcript: [{ speaker: 'student', text: 'Ma lähen pood.' }] });
  const fix = (who, extra = {}) => ({ recordingId: 'inv-tc_1', lineIdx: 0, startMs: 1200, speaker: 'student', lang: 'et', original: 'Ma lähen pood.', corrected: 'Ma lähen poodi.', level: 'A2', teacherUid: teacher.uid, byUid: who.uid, byName: 'Kati', at: '2026-12-18T10:00:00Z', ...extra });
  const put = async (who, id, data) => (await fetch(`${base}/transcriptCorrections?documentId=${encodeURIComponent(id)}`, { method: 'POST', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields(data) }) })).status;
  const upd = async (who, id, data) => (await fetch(`${base}/transcriptCorrections/${id}`, { method: 'PATCH', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields(data) }) })).status;
  const get = async (who, id) => (await fetch(`${base}/transcriptCorrections/${id}`, { headers: { Authorization: `Bearer ${who.token}` } })).status;
  const del = async (who, id) => (await fetch(`${base}/transcriptCorrections/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${who.token}` } })).status;
  assert.equal(await put(teacher, 'inv-tc_1_0', fix(teacher)), 200, 'the recording teacher');
  assert.equal(await put(teacher, 'inv-tc_1_1', fix(teacher)), 403, 'the id is {recordingId}_{lineIdx}');
  assert.equal(await put(teacher, 'inv-tc_1_2', fix(teacher, { lineIdx: 2, corrected: '' })), 200, 'an empty correction: the line was noise');
  assert.equal(await put(other, 'inv-tc_1_3', fix(other, { lineIdx: 3 })), 403, 'not another teacher');
  assert.equal(await put(other, 'inv-tc_1_4', fix(other, { lineIdx: 4, teacherUid: other.uid })), 403, 'not by claiming to be the teacher');
  assert.equal(await put(teacher, 'inv-tc_1_5', fix(other, { lineIdx: 5 })), 403, 'own uid only');
  assert.equal(await put(learner, 'inv-tc_1_6', fix(learner, { lineIdx: 6 })), 403, 'not the student');
  assert.equal(await put(parent, 'inv-tc_1_7', fix(parent, { lineIdx: 7 })), 403, 'not a parent');
  assert.equal(await put(teacher, 'inv-tc_1_8', fix(teacher, { lineIdx: 8, audio: 'x' })), 403, 'no other fields');
  assert.equal(await put(teacher, 'nope_1_0', fix(teacher, { recordingId: 'nope_1' })), 403, 'the recording must exist');
  assert.equal(await put(boss, 'inv-tc_1_9', fix(boss, { lineIdx: 9 })), 200, 'an admin');
  assert.equal(await upd(teacher, 'inv-tc_1_0', fix(teacher, { undoneAt: '2026-12-18T11:00:00Z' })), 200, 'undo keeps the document');
  assert.equal(await get(teacher, 'inv-tc_1_0'), 200, 'the teacher reads own lesson\'s corrections');
  assert.equal(await get(other, 'inv-tc_1_0'), 403);
  assert.equal(await get(learner, 'inv-tc_1_0'), 403);
  assert.equal(await get(boss, 'inv-tc_1_0'), 200);
  assert.equal(await del(teacher, 'inv-tc_1_0'), 403, 'only an admin deletes');
  assert.equal(await del(boss, 'inv-tc_1_0'), 200);
});

// „Harjutusse lähevad” (owner 2026-12-09): the admin or the lesson's teacher turns a sentence off/on in `hidden`;
// the value is { byUid: own uid, at: serverTimestamp() }, nothing else in the document changes, ≤ 10 keys.
test('petLessonStats: only the lesson teacher or an admin changes `hidden`, nothing else', async () => {
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const teacher = await account('teacher');
  const otherTeacher = await account('teacher');
  const boss = await account('admin');
  const learner = await account('student');
  const parent = await account('parent');
  const doc = `projects/${PROJECT}/databases/(default)/documents/petLessonStats/les-h`;
  await admin.firestore().doc('petLessonStats/les-h').set({ studentId: 's1', studentUid: learner.uid, teacherUid: teacher.uid, share: 70, practice: [{ said: 'Mina lähen koolis.', corrected: 'Mina lähen kooli.' }] });
  // as the app writes it: updateDoc(ref, { 'hidden.<key>': { byUid, at: serverTimestamp() } })
  const hide = (who, key, byUid = who.uid, server = true) => fetch(`${base}:commit`, {
    method: 'POST', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ writes: [{
      update: { name: doc, fields: { hidden: enc({ [key]: server ? { byUid } : { byUid, at: 'eile' } }) } },
      updateMask: { fieldPaths: [`hidden.${key}`] },
      ...(server ? { updateTransforms: [{ fieldPath: `hidden.${key}.at`, setToServerValue: 'REQUEST_TIME' }] } : {}),
    }] }),
  }).then((r) => r.status);
  const patchStats = (who, data) => fetch(`${base}/petLessonStats/les-h?${Object.keys(data).map((k) => `updateMask.fieldPaths=${k}`).join('&')}`, {
    method: 'PATCH', headers: { Authorization: `Bearer ${who.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields(data) }),
  }).then((r) => r.status);
  const stored = async () => (await admin.firestore().doc('petLessonStats/les-h').get()).data();

  assert.equal(await hide(teacher, 'k1'), 200);
  assert.equal((await stored()).hidden.k1.byUid, teacher.uid);
  assert.equal(await hide(boss, 'k2'), 200);
  // not the lesson's teacher, the student, a parent: refused
  assert.equal(await hide(otherTeacher, 'k3'), 403);
  assert.equal(await hide(learner, 'k3'), 403);
  assert.equal(await hide(parent, 'k3'), 403);
  // someone else's uid or a made-up time: refused
  assert.equal(await hide(teacher, 'k3', boss.uid), 403);
  assert.equal(await hide(teacher, 'k3', teacher.uid, false), 403);
  // other fields stay as the Mac wrote them
  assert.equal(await patchStats(teacher, { share: 100 }), 403);
  assert.equal(await patchStats(boss, { practice: [] }), 403);
  // turning back on: the key goes away, the other hidden entry stays untouched
  const h = (await stored()).hidden;
  assert.equal(await fetch(`${base}/petLessonStats/les-h?updateMask.fieldPaths=hidden`, {
    method: 'PATCH', headers: { Authorization: `Bearer ${teacher.token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: { hidden: { mapValue: { fields: { k2: { mapValue: { fields: { byUid: { stringValue: h.k2.byUid }, at: { timestampValue: h.k2.at.toDate().toISOString() } } } } } } } } }),
  }).then((r) => r.status), 200);
  assert.deepEqual(Object.keys((await stored()).hidden), ['k2']);
  // at most 10 sentences off
  for (let i = 0; i < 9; i += 1) assert.equal(await hide(teacher, `m${i}`), 200);
  assert.equal(await hide(teacher, 'm9'), 403);
  // the parent still does not read the document; creating or deleting stays the Mac's job
  assert.equal(await fetch(`${base}/petLessonStats/les-h`, { headers: { Authorization: `Bearer ${parent.token}` } }).then((r) => r.status), 403);
  assert.equal(await fetch(`${base}/petLessonStats/les-h`, { method: 'DELETE', headers: { Authorization: `Bearer ${boss.token}` } }).then((r) => r.status), 403);
  assert.equal(await fetch(`${base}/petLessonStats?documentId=les-new`, { method: 'POST', headers: { Authorization: `Bearer ${boss.token}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: fields({ studentUid: learner.uid, teacherUid: boss.uid }) }) }).then((r) => r.status), 403);
});
