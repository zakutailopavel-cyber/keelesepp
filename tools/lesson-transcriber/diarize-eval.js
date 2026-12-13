'use strict';
// Accuracy check of the voice separation (diarize.js) on real web lessons, READ-ONLY: a web lesson has the teacher and
// the student on separate tracks, so both are mixed into one track (what a classroom recording sounds like) and the
// separation is compared with the truth from the separate tracks. Nothing is written to Firestore or Storage; audio is
// downloaded to a temporary folder and deleted at the end. Prints numbers only (no names, no text).
//
//   GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json node diarize-eval.js <recordingId> [more…]
//   options: --segments=3 (5-min files per lesson), --no-profile (talk time only), --speakers=2 (force the count)
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const admin = require('firebase-admin');
const { parseVadSegments } = require('./lib');
const d = require('./diarize');
const { teacherProfile } = require('./teacherVoice');

const FFMPEG = process.env.FFMPEG_BIN || '/opt/homebrew/bin/ffmpeg';
const VAD_BIN = process.env.WHISPER_VAD_BIN || '/opt/homebrew/bin/whisper-vad-speech-segments';
const VAD_MODEL = process.env.WHISPER_VAD_MODEL || path.join(os.homedir(), 'KeeleSeppTranscriber', 'models', 'ggml-silero-v5.1.2.bin');
const arg = (name, dflt) => { const a = process.argv.find((x) => x.startsWith(`--${name}`)); return a ? (a.split('=')[1] ?? true) : dflt; };
const ids = process.argv.slice(2).filter((x) => !x.startsWith('--'));
const SEGMENTS = Number(arg('segments', 3));
const NO_PROFILE = Boolean(arg('no-profile', false));
const SPEAKERS = Number(arg('speakers', 0));

admin.initializeApp({ storageBucket: process.env.FIREBASE_STORAGE_BUCKET || 'keelesepp-5136b.firebasestorage.app' });
const db = admin.firestore();
const bucket = admin.storage().bucket();
// --keep=<dir>: keep the downloaded audio there between runs (delete it yourself afterwards)
const KEEP = typeof arg('keep', '') === 'string' ? arg('keep', '') : '';
const tmp = KEEP ? (fs.mkdirSync(KEEP, { recursive: true }), KEEP) : fs.mkdtempSync(path.join(os.tmpdir(), 'ks-diar-eval-'));

async function wavOf(storagePath) {
  const src = path.join(tmp, storagePath.replace(/[^A-Za-z0-9_.-]+/g, '_'));
  const wav = `${src}.wav`;
  if (fs.existsSync(wav)) return wav;
  await bucket.file(storagePath).download({ destination: src });
  execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', src, '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', wav]);
  fs.rmSync(src);
  return wav;
}
const speech = (wav) => parseVadSegments(execFileSync(VAD_BIN, ['-vm', VAD_MODEL, '-f', wav], { maxBuffer: 16 << 20, stdio: ['ignore', 'pipe', 'pipe'] }).toString());

// 10 ms frames: truth from the separate tracks, prediction from the speaker chunks
function frames(list, totalMs, value) {
  const out = new Array(Math.ceil(totalMs / 10)).fill(null);
  for (const s of list) for (let i = Math.floor(s.startMs / 10); i < Math.min(out.length, Math.ceil(s.endMs / 10)); i += 1) out[i] = value(s);
  return out;
}

async function evalRecording(id) {
  const snap = await db.collection('lessonRecordings').doc(id).get();
  if (!snap.exists) throw new Error(`no recording ${id}`);
  const rec = snap.data();
  const byTrack = (t) => (rec.segments || []).filter((s) => s.track === t).sort((a, b) => a.startMs - b.startMs);
  const teacher = byTrack('teacher'); const student = byTrack('student');
  let profile = null;
  if (!NO_PROFILE) {
    profile = await teacherProfile({
      teacherUid: rec.teacherUid, cacheDir: path.join(tmp, `voices-${id}`), model: d.embeddingModelName(), exclude: [id],
      listRecordings: async () => (await db.collection('lessonRecordings').where('teacherUid', '==', rec.teacherUid).select('status', 'mode', 'segments', 'startedAt', 'audioDeletedAt').get()).docs.map((x) => ({ id: x.id, ...x.data() })),
      voiceOf: async (p) => { const r = d.diarizeWav(await wavOf(p)); const c = r.clusters.find((x) => r.speakers[x.cluster] === 'teacher'); return c?.embedding || null; },
      mean: d.meanVector,
    });
  }
  const mid = Math.max(0, Math.floor(teacher.length / 2) - Math.floor(SEGMENTS / 2));
  const results = [];
  for (let k = mid; k < Math.min(teacher.length, mid + SEGMENTS); k += 1) {
    const s = student.find((x) => x.seq === teacher[k].seq);
    if (!s) continue;
    const tw = await wavOf(teacher[k].path); const sw = await wavOf(s.path);
    const mixed = path.join(tmp, `mix-${id}-${k}.wav`);
    execFileSync(FFMPEG, ['-y', '-loglevel', 'error', '-i', tw, '-i', sw, '-filter_complex', 'amix=inputs=2:normalize=0', '-ar', '16000', '-ac', '1', '-c:a', 'pcm_s16le', mixed]);
    const started = Date.now();
    const r = d.diarizeWav(mixed, { teacherProfile: profile?.embedding || null, numSpeakers: SPEAKERS });
    const seconds = (Date.now() - started) / 1000;
    const chunks = d.speakerChunks(r.turns, r.speakers, { totalMs: r.totalMs, padMs: 0 });
    const tf = frames(speech(tw), r.totalMs, () => 1); const sf = frames(speech(sw), r.totalMs, () => 1);
    const pf = frames(chunks, r.totalMs, (c) => c.speaker);
    let n = 0; let right = 0; let studentPred = 0; let studentPure = 0; let teacherPred = 0; let teacherPure = 0; let studentTruth = 0; let studentFound = 0;
    for (let i = 0; i < pf.length; i += 1) {
      const truth = tf[i] && !sf[i] ? 'teacher' : sf[i] && !tf[i] ? 'student' : null;
      if (truth === 'student') { studentTruth += 1; if (pf[i] === 'student') studentFound += 1; }
      if (!truth || !pf[i]) continue;
      n += 1; if (pf[i] === truth) right += 1;
      if (pf[i] === 'student') { studentPred += 1; if (truth === 'student') studentPure += 1; }
      if (pf[i] === 'teacher') { teacherPred += 1; if (truth === 'teacher') teacherPure += 1; }
    }
    const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : null);
    results.push({
      part: k, clusters: r.clusters.length, method: r.method, confidence: r.speakerConfidence,
      accuracy: pct(right, n), studentPurity: pct(studentPure, studentPred), teacherPurity: pct(teacherPure, teacherPred),
      studentRecall: pct(studentFound, studentTruth), seconds,
    });
  }
  return { recording: `${id.slice(0, 6)}…`, teacher: `${String(rec.teacherUid).slice(0, 4)}…`, profilePieces: profile?.pieces || 0, results };
}

(async () => {
  try {
    for (const id of ids) { const out = await evalRecording(id); console.log(JSON.stringify({ ...out, results: undefined })); for (const r of out.results) console.log(' ', JSON.stringify(r)); }
  } finally {
    if (!KEEP) fs.rmSync(tmp, { recursive: true, force: true });
  }
})().catch((err) => { console.error(err.message); process.exit(1); });
