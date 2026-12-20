'use strict';
// „Tunni tagasiside õpetajale” for one lesson that is already analysed (docs/TEACHER_LESSON_REVIEW.md).
//   GOOGLE_APPLICATION_CREDENTIALS=… node teacher-review-backfill.js <invitationId | recordingId> [--write] [--force] [--no-llm]
// Dry run by default: reads the lesson (all parts of its invitation that day), makes the review (local Ollama, as the
// worker does; --no-llm = rule items only) and prints it. --write saves the review + the teacher's and the owner's index
// files in Storage (an existing review is kept unless --force). Writes to production Storage: only on the owner's yes.
const admin = require('firebase-admin');
const { lessonParts, joinedTranscript, errorTopics, jsonRequest, loadDidactics } = require('./analysis');
const { postJson } = require('./httpJson');
const teacherReview = require('./teacherReview');

const env = (k, d) => process.env[k] || d;
const BUCKET = env('FIREBASE_STORAGE_BUCKET', 'keelesepp-5136b.firebasestorage.app');
const OLLAMA = env('OLLAMA_URL', 'http://127.0.0.1:11434');
const MODEL = env('TEACHER_REVIEW_MODEL', env('SUMMARY_MODEL', 'gemma4:26b-a4b'));

async function main() {
  const [id] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
  const flags = new Set(process.argv.slice(2).filter((a) => a.startsWith('--')));
  if (!id) throw new Error('usage: node teacher-review-backfill.js <invitationId | recordingId> [--write] [--force] [--no-llm]');
  admin.initializeApp({ storageBucket: BUCKET });
  const db = admin.firestore();
  const bucket = admin.storage().bucket();
  const direct = await db.collection('lessonRecordings').doc(id).get();
  const all = (await db.collection('lessonRecordings').where('invitationId', '==', direct.exists ? direct.data().invitationId || '__none__' : id).get())
    .docs.map((d) => ({ id: d.id, ...d.data() }));
  const seed = direct.exists ? { id: direct.id, ...direct.data() } : all.find((r) => Array.isArray(r.analysis?.parts));
  if (!seed) throw new Error(`no recording or invitation ${id}`);
  const parts = lessonParts(seed, all.length ? all : [seed]);
  const first = parts[0];
  const analysis = first.analysis || {};
  if (!Array.isArray(analysis.parts)) throw new Error(`lesson ${first.id} is not analysed yet`);
  const transcript = joinedTranscript(parts);
  const errors = analysis.errors || [];
  const ask = flags.has('--no-llm') ? null : async (prompt, attempt) => {
    const res = await postJson(`${OLLAMA}/api/generate`, { stream: false, ...jsonRequest(MODEL, { prompt, options: { temperature: attempt ? 0.4 : 0.2, num_ctx: 32768 } }) }, { timeoutMs: 6 * 60 * 1000 });
    if (!res.ok) throw new Error(`Ollama ${res.status}`);
    return (await res.json()).response || '';
  };
  const forms = (await loadDidactics().catch(() => null))?.forms || null;
  const known = teacherReview.knownFrom(forms);
  const review = await teacherReview.makeReview({ parts, transcript, analysis: { errors, focus: analysis.focus || errorTopics(errors), summary: analysis.summary || null }, ask, known, model: MODEL, log: console.log });
  const { segments, ...shown } = review;
  console.log(JSON.stringify({ ...shown, segments: segments.length }, null, 2));
  if (!flags.has('--write')) { console.log('dry run: nothing written (add --write)'); return; }
  const exists = (await bucket.file(teacherReview.reviewPath(first.id)).exists())[0];
  if (exists && !flags.has('--force')) { console.log('a review exists already: kept (add --force to replace)'); return; }
  const io = {
    readJson: async (p) => { try { const [buf] = await bucket.file(p).download(); return JSON.parse(buf.toString('utf8')); } catch (err) { if (err?.code === 404) return null; throw err; } },
    saveJson: (p, data, { teacherUid } = {}) => bucket.file(p).save(JSON.stringify(data), { resumable: false, contentType: 'application/json', metadata: { cacheControl: 'private, no-store', ...(teacherUid ? { metadata: { teacherUid } } : {}) } }),
  };
  await teacherReview.writeTeacherReview(io, review);
  console.log('written', teacherReview.reviewPath(first.id));
}

main().then(() => process.exit(0), (err) => { console.error(err.message || err); process.exit(1); });
