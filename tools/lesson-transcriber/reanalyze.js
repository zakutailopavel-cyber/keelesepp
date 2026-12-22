'use strict';
// Re-run only the error analysis of chosen, already analysed lessons with this code (no re-transcription, no new
// summary text): docs/LESSON_RECORDING.md „Täpsus 2”.
//   GOOGLE_APPLICATION_CREDENTIALS=… node reanalyze.js <recordingId>… [--write] [--pet] [--list] [--no-review] [--tag=YYYYMMDD]
// Every run first saves each lesson's current `analysis` to ~/.keelesepp-helpers/backups/analysis-<tag>-<id>.json (an
// existing backup is never overwritten), then runs errorPipeline.js exactly as the night worker does (GEC and the second
// look through the local Ollama, the GEC guard through profile.py) and prints old vs new error counts.
// Dry run by default: nothing is written to Firestore. --write updates only the error fields of the lesson's first part
// (errors, noise, asrGate, guard, review, focus, checked, the counted topic lines of summary.raske, reanalyzedAt) and
// refuses when the analysis changed since the backup; --pet also rewrites the learner's practice (petLessonStats,
// student-visible). The audio cross-check is not run again: its earlier „kontrolli” marks are carried over.
// After --write the lesson's „Tunni tagasiside õpetajale” (teacher-review.json, docs/TEACHER_LESSON_REVIEW.md) is made
// again from the new errors (teacherReview.rebuildReview: the model's items kept, no model call), only when the lesson
// has one; the teacher's answer (teacher-review-response.json) stays as it is. --no-review skips it.
// Writing to production needs the owner's yes. Restore: node reanalyze.js --restore <backup.json> [--write].
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const admin = require('firebase-admin');
const { lessonParts, joinedTranscript, dismissedPairs, loadDidactics, errorTopics, withFocus, GEC_PROMPT, petLessonStats } = require('./analysis');
const { applyCorrections } = require('./accuracy');
const { lessonSources } = require('./lessonSources');
const { gecGuard } = require('./gecGuard');
const { lessonErrors } = require('./errorPipeline');
const { postJson } = require('./httpJson');
const teacherReview = require('./teacherReview');
const { helpContext } = require('./lessonHelpSources');

const env = (k, d) => process.env[k] || d;
const OLLAMA = env('OLLAMA_URL', 'http://127.0.0.1:11434');
const GEC_MODEL = env('GEC_MODEL', 'llammas-gec');
const REVIEW_MODEL = env('REVIEW_MODEL', 'gemma4:26b-a4b');
const BUCKET = env('FIREBASE_STORAGE_BUCKET', 'keelesepp-5136b.firebasestorage.app');
const BACKUPS = env('BACKUP_DIR', path.join(os.homedir(), '.keelesepp-helpers', 'backups'));
const MAX_LESSONS = 10;

async function ollama(body, timeoutMs) {
  const res = await postJson(`${OLLAMA}/api/generate`, { stream: false, ...body }, { timeoutMs });
  if (!res.ok) throw new Error(`Ollama ${res.status}`);
  return (await res.json()).response || '';
}
async function models() {
  try { const res = await fetch(`${OLLAMA}/api/tags`, { signal: AbortSignal.timeout(5000) }); return res.ok ? ((await res.json()).models || []).map((m) => m.name.replace(/:latest$/, '')) : []; } catch { return []; }
}
const counted = (list) => list.filter((e) => e && e.unsure !== true).length;
// the summary's counted topic lines (withFocus): „<topic> — N раз: …”
const FOCUS_LINE = / — \d+ раз: /;

async function main() {
  const args = process.argv.slice(2);
  const flags = new Set(args.filter((a) => a.startsWith('--') && !a.includes('=')));
  const tag = (args.find((a) => a.startsWith('--tag=')) || '').slice(6) || new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const ids = args.filter((a) => !a.startsWith('--'));
  const write = flags.has('--write');
  admin.initializeApp({ projectId: env('GCLOUD_PROJECT', 'keelesepp-5136b'), storageBucket: BUCKET });
  const db = admin.firestore();
  if (flags.has('--restore')) return restore(db, ids[0], write);
  if (!ids.length || ids.length > MAX_LESSONS) throw new Error(`usage: node reanalyze.js <recordingId>… (1–${MAX_LESSONS}) [--write] [--pet] [--list] [--no-review] [--tag=YYYYMMDD]`);
  const have = await models();
  if (!have.includes(GEC_MODEL)) throw new Error(`GEC model ${GEC_MODEL} not in Ollama (${OLLAMA})`);
  const forms = (await loadDidactics().catch(() => null))?.forms || null;
  const dismissed = dismissedPairs((await db.collection('analyzerFeedback').select('said', 'corrected', 'recordingId').get()).docs.map((d) => d.data()));
  fs.mkdirSync(BACKUPS, { recursive: true });
  for (const id of ids) {
    const snap = await db.collection('lessonRecordings').doc(id).get();
    if (!snap.exists) { console.log(id, 'not found'); continue; }
    const rec = { id: snap.id, ref: snap.ref, ...snap.data() };
    const old = rec.analysis || {};
    if (!Array.isArray(old.errors) || !Array.isArray(old.parts) || old.parts[0] !== id) { console.log(id, 'skipped: not the analysed first part of a lesson'); continue; }
    const backup = path.join(BACKUPS, `analysis-${tag}-${id}.json`);
    if (fs.existsSync(backup)) console.log(id, 'backup exists, kept:', backup);
    else { fs.writeFileSync(backup, JSON.stringify({ id, savedAt: new Date().toISOString(), analysis: old }, null, 1), { mode: 0o600 }); console.log(id, 'backup:', backup); }
    const all = rec.invitationId ? (await db.collection('lessonRecordings').where('invitationId', '==', rec.invitationId).get()).docs.map((d) => ({ id: d.id, ref: d.ref, ...d.data() })) : [rec];
    const parts = lessonParts(rec, all).filter((p) => old.parts.includes(p.id));
    const corrections = (await db.collection('transcriptCorrections').where('recordingId', 'in', parts.map((p) => p.id).slice(0, 30)).get()).docs.map((d) => d.data());
    const transcript = joinedTranscript(corrections.length ? parts.map((p) => ({ ...p, transcript: applyCorrections(p.id, p.transcript || [], corrections) })) : parts);
    const lang = rec.language || 'et';
    const sources = lang === 'et' ? await lessonSources(db, parts[0], { log: console.log }) : [];
    const level = parts[0].studentId ? (await db.collection('students').doc(parts[0].studentId).get().catch(() => null))?.data()?.level || '' : '';
    // the audio check is not run again: an error it doubted before (same time and sentence) stays „kontrolli”
    const heardBefore = new Map(old.errors.filter((e) => /^heli:/.test(String(e.asrGate || ''))).map((e) => [`${e.startMs}|${e.said}`, e.asrGate]));
    const started = Date.now();
    const found = await lessonErrors({
      transcript, lang, forms, sources, level, dismissed,
      gec: (text) => ollama({ model: GEC_MODEL, prompt: GEC_PROMPT(text), raw: true, options: { temperature: 0, num_predict: 200, stop: ['\n', '###'] } }, 60 * 1000),
      review: have.includes(REVIEW_MODEL) ? (prompt, attempt) => ollama({ model: REVIEW_MODEL, prompt, think: false, options: { temperature: attempt ? 0.3 : 0.1, num_ctx: 16384 } }, 8 * 60 * 1000) : null,
      reviewModel: REVIEW_MODEL,
      guard: (list) => gecGuard(list, { log: console.log, sources }),
      audio: async (list) => ({ errors: list.map((e) => (heardBefore.has(`${e.startMs}|${e.said}`) && e.unsure !== true ? { ...e, unsure: true, asrGate: heardBefore.get(`${e.startMs}|${e.said}`) } : e)), stats: old.audioCheck ? { ...old.audioCheck, carried: true } : null }),
    });
    const topics = errorTopics(found.errors);
    console.log(`${id}: errors ${old.errors.length} → ${found.errors.length}, counted ${counted(old.errors)} → ${counted(found.errors)}, noise dropped ${found.noise.dropped.length}, trimmed ${found.noise.trimmed || 0}, review ${found.review ? `${found.review.answered || 0}/${found.review.checked || 0}` : '—'}, ${Math.round((Date.now() - started) / 1000)} s`);
    console.log('  topics', JSON.stringify(topics.map((t) => [t.key, t.count])), 'before', JSON.stringify((old.focus || []).map((t) => [t.key, t.count])));
    if (flags.has('--list')) {
      for (const e of found.errors) console.log(`  ${e.unsure ? '?' : '+'} ${e.said} → ${e.corrected}${e.reverted ? ` [${e.reverted.join('; ')}]` : ''}`);
      for (const x of found.noise.dropped) console.log(`  - ${x.said} → ${x.corrected} (${x.why})`);
    }
    if (!write) { console.log('  dry run: nothing written (add --write)'); continue; }
    const now = (await rec.ref.get()).data()?.analysis || {};
    if (now.analyzedAt !== old.analyzedAt || (now.errors || []).length !== old.errors.length) { console.log('  analysis changed since the backup: not written'); continue; }
    const summary = old.summary ? withFocus({ ...old.summary, raske: (old.summary.raske || []).filter((l) => !FOCUS_LINE.test(l)) }, topics) : null;
    await rec.ref.update({
      'analysis.errors': found.errors, 'analysis.noise': found.noise, 'analysis.focus': topics.map(({ key, topic, count, teacher, examples }) => ({ key, topic, count, teacher, examples })),
      'analysis.checked': found.checked, 'analysis.reanalyzedAt': new Date().toISOString(),
      ...(found.gate ? { 'analysis.asrGate': found.gate } : {}), ...(found.guard ? { 'analysis.guard': found.guard } : {}), ...(found.review ? { 'analysis.review': found.review } : {}),
      ...(summary ? { 'analysis.summary': summary } : {}),
    });
    console.log('  written');
    if (!flags.has('--no-review')) {
      // the review is a summary of the analysis: rebuilt with the new errors (never created anew for an old lesson)
      const analysis = { ...old, errors: found.errors, focus: topics, ...(summary ? { summary } : {}) };
      await rebuildTeacherReview({ db, parts, transcript, analysis, sources }).catch((err) => console.log('  teacher review not rebuilt:', String(err?.message || err).slice(0, 200)));
    }
    if (flags.has('--pet')) {
      const stats = petLessonStats({ parts, transcript, errors: found.errors, lang });
      if (stats) { await db.collection('petLessonStats').doc(id).set({ practice: stats.practice, updatedAt: new Date().toISOString() }, { merge: true }); console.log('  pet practice written'); }
    }
  }
}

// teacher-review.json again from the new analysis; the old file's model items are kept, the response file is not touched
async function rebuildTeacherReview({ db, parts, transcript, analysis, sources }) {
  const io = teacherReview.storageIo(admin.storage().bucket());
  const old = await io.readJson(teacherReview.reviewPath(parts[0].id));
  if (!old) { console.log('  no teacher review for this lesson: nothing rebuilt'); return; }
  const context = await helpContext(db, { ...parts[0], analysis }, { sources, log: console.log });
  const review = teacherReview.rebuildReview(old, { parts, transcript, analysis, context });
  if (!review) { console.log('  no teacher review for this lesson: nothing rebuilt'); return; }
  await teacherReview.writeTeacherReview(io, review);
  console.log(`  teacher review rebuilt (${review.source}, next: ${review.next.length})`);
}

// put a backup back (dry run unless --write): the whole `analysis` as it was
async function restore(db, file, write) {
  const saved = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!saved?.id || !saved.analysis) throw new Error('not a reanalyze.js backup');
  console.log('restore', saved.id, `${saved.analysis.errors?.length || 0} errors from ${saved.savedAt}`);
  if (!write) { console.log('dry run: nothing written (add --write)'); return; }
  await db.collection('lessonRecordings').doc(saved.id).update({ analysis: saved.analysis });
  console.log('restored');
}

main().then(() => process.exit(0), (err) => { console.error(err.message || err); process.exit(1); });
