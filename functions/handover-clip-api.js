'use strict';
// handoverClipApi: POST { cardId } with the Firebase ID token → the learner's last ~20 s of speech (audio/mp4) for the
// handover card, or 204 when there is no clip („Salvestust pole”). docs/HANDOVER_CARD.md „Heli asendajale”.
// The clip is streamed through the function (no Storage rule is loosened, no lasting link): every play checks the card
// again, so the substitute hears it only while the card is theirs (handover-clip-core.js mayHear).
const functions = require('firebase-functions/v1');
const admin = require('firebase-admin');
const { staffActor, cardIdOf, mayHear, newestClip } = require('./handover-clip-core');

if (!admin.apps.length) admin.initializeApp();

const ALLOWED_ORIGINS = new Set([
  'https://keelesepp.vercel.app',
  'https://epkoolitus.ee',
  'https://www.epkoolitus.ee',
  'https://crm.epkoolitus.ee',
  'http://localhost:8080',
]);
const MAX_BYTES = 2 * 1024 * 1024;

function applyCors(req, res) {
  const origin = req.get('Origin');
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.set('Access-Control-Allow-Origin', origin);
    res.set('Vary', 'Origin');
  }
  res.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.set('Access-Control-Expose-Headers', 'X-Clip-Date, X-Clip-Ms');
  res.set('X-Content-Type-Options', 'nosniff');
  res.set('Cache-Control', 'private, no-store');
}

const fail = (res, status, error) => res.status(status).json({ error });

const handoverClipApi = functions.runWith({ memory: '256MB', timeoutSeconds: 30 }).https.onRequest(async (req, res) => {
  applyCors(req, res);
  if (req.method === 'OPTIONS') { res.status(204).send(''); return; }
  if (req.method !== 'POST') { fail(res, 405, 'POST only'); return; }
  try {
    const match = (req.get('Authorization') || '').match(/^Bearer\s+(.+)$/i);
    if (!match) { fail(res, 401, 'Firebase ID token required'); return; }
    let decoded;
    try { decoded = await admin.auth().verifyIdToken(match[1], true); } catch { fail(res, 401, 'Invalid Firebase ID token'); return; }
    const db = admin.firestore();
    const profile = (await db.collection('users').doc(decoded.uid).get()).data() || {};
    const actor = staffActor(decoded, profile);
    if (!actor) { fail(res, 403, 'Staff only'); return; }
    const cardId = cardIdOf(req.body?.cardId);
    if (!cardId) { fail(res, 400, 'cardId required'); return; }
    const cardSnap = await db.collection('handoverCards').doc(cardId).get();
    // the same answer for a missing card and a card that is not yours
    if (!cardSnap.exists) { fail(res, 403, 'No access'); return; }
    const card = cardSnap.data() || {};
    const studentId = String(card.studentId || '');
    const [studentSnap, scheduleSnap] = await Promise.all([
      studentId ? db.collection('students').doc(studentId).get() : null,
      card.scheduleId ? db.collection('schedule').doc(String(card.scheduleId)).get() : null,
    ]);
    const student = studentSnap?.exists ? studentSnap.data() : null;
    const schedule = scheduleSnap?.exists ? scheduleSnap.data() : null;
    if (!studentId || !mayHear(actor, { card, student, schedule, now: Date.now() })) { fail(res, 403, 'No access'); return; }
    const recs = await db.collection('lessonRecordings').where('studentId', '==', studentId)
      .select('studentClip', 'audioDeletedAt', 'startedAt', 'endedAt').get();
    const clip = newestClip(recs.docs.map((d) => ({ id: d.id, ...d.data() })), Date.now());
    if (!clip) { res.status(204).send(''); return; }
    const file = admin.storage().bucket().file(clip.path);
    const [exists] = await file.exists();
    if (!exists) { res.status(204).send(''); return; }
    const [bytes] = await file.download();
    if (bytes.length > MAX_BYTES) { res.status(204).send(''); return; }
    res.set('Content-Type', 'audio/mp4');
    res.set('X-Clip-Date', clip.date);
    res.set('X-Clip-Ms', String(clip.ms));
    res.status(200).send(bytes);
  } catch (error) {
    console.error('handoverClipApi error:', error);
    fail(res, 500, 'Internal error');
  }
});

module.exports = { handoverClipApi };
