#!/usr/bin/env node
'use strict';
// Cut learner clips (student track, Estonian web lessons) from Storage into a LOCAL folder outside the repository:
// the gold set for measuring the recogniser, or the candidate training set. READ-ONLY towards Firebase.
// docs/LESSON_RECORDING.md „Kõnetuvastuse kohandamine (ASR fine-tune)”.
//
//   GOOGLE_APPLICATION_CREDENTIALS=… node asr-eval/cut.js --set eval60 --role eval --minutes 60 --per-lesson 4
//   … node asr-eval/cut.js --set train2 --role train --minutes 100000 --per-lesson 100000 --format flac
// --role (required): the learner split in <root>/split.json — learners who are not adults (minors / unknown) and
// --eval-adults N adults (default 2) are eval learners, never trained on; the other adults are train learners.
//
// Options: --root (default ~/KeeleSeppTranscriber/asr-gold), --days 55 (lessons newer than this; audio lives 60 days),
// --per-lesson 6, --seed <set name>, --format wav|flac, --exclude <set>[,<set>] (lessons of those sets are left out:
// the gold set must never be trained on), --exclude-mode nearby|lesson (nearby, default: the excluded set's lines and
// every line of the same recording within ±6 transcript lines / ±45 s are left out — the same learners stay in, their
// gold sentences do not; lesson: whole lessons out), --limit-recordings N (debug).
// Output: <root>/sets/<set>/clips/<id>.<fmt> + manifest.jsonl (id, recordingId, lesson, student pseudonym, level,
// times, the night transcript's text `night`, `corrected` when a teacher corrected the line). Nothing goes to Git.
// Lesson guard: waits while ~/KeeleSeppTranscriber/lesson-active.json is fresh (a lesson is being recorded).
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const sel = require('./select');
const { flagActive } = require('../lessonGuard');

const ADMIN = process.env.FIREBASE_ADMIN_MODULE || path.join(os.homedir(), 'KeeleSeppTranscriber/app/node_modules/firebase-admin');
const FLAG = process.env.LESSON_GUARD_FLAG || path.join(os.homedir(), 'KeeleSeppTranscriber/lesson-active.json');
const FFMPEG = process.env.FFMPEG || 'ffmpeg';

function args(argv) {
  const get = (n, d) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : d; };
  const set = get('--set');
  if (!set || !/^[a-z0-9_-]+$/i.test(set)) throw new Error('--set <name> (letters, digits, - _)');
  if (!['nearby', 'lesson'].includes(get('--exclude-mode', 'nearby'))) throw new Error('--exclude-mode nearby|lesson');
  if (!['eval', 'train'].includes(get('--role'))) throw new Error('--role eval|train (learner split: eval learners are never trained on)');
  if (argv.includes('--write')) throw new Error('cut.js is read-only towards Firebase');
  return {
    set,
    root: get('--root', path.join(os.homedir(), 'KeeleSeppTranscriber/asr-gold')),
    minutes: Number(get('--minutes', '10')),
    days: Number(get('--days', '55')),
    perLesson: Number(get('--per-lesson', '6')),
    seed: get('--seed', set),
    format: get('--format', 'wav'),
    exclude: String(get('--exclude', '')).split(',').filter(Boolean),
    excludeMode: get('--exclude-mode', 'nearby'),
    limit: Number(get('--limit-recordings', '0')),
    role: get('--role'),
    evalAdults: Number(get('--eval-adults', '2')),
  };
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function guard() {
  let said = false;
  while (flagActive(FLAG)) {
    if (!said) { console.log(new Date().toISOString(), 'lesson guard: a lesson is being recorded, waiting'); said = true; }
    await sleep(30000);
  }
}

function rowsOfSet(root, set) {
  const f = path.join(root, 'sets', set, 'manifest.jsonl');
  if (!fs.existsSync(f)) throw new Error(`--exclude ${set}: no ${f}`);
  return fs.readFileSync(f, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l));
}

async function main() {
  const o = args(process.argv.slice(2));
  const admin = require(ADMIN);
  if (!admin.apps.length) admin.initializeApp({ projectId: 'keelesepp-5136b', storageBucket: 'keelesepp-5136b.firebasestorage.app' });
  const db = admin.firestore(); const bucket = admin.storage().bucket();
  const dir = path.join(o.root, 'sets', o.set); const clipDir = path.join(dir, 'clips');
  fs.mkdirSync(clipDir, { recursive: true });
  const exRows = o.exclude.flatMap((s) => rowsOfSet(o.root, s));
  const excluded = new Set(o.excludeMode === 'lesson' ? exRows.map((r) => r.lesson) : []);
  const near = sel.nearIndex(o.excludeMode === 'nearby' ? exRows : []);

  const since = new Date(Date.now() - o.days * 86400000).toISOString();
  const snap = await db.collection('lessonRecordings').where('startedAt', '>=', since)
    .select('status', 'language', 'mode', 'segments', 'audioDeletedAt', 'studentId').get();
  let recs = snap.docs.map((d) => ({ id: d.id, ...d.data() })).filter(sel.recordingUsable)
    .filter((r) => !excluded.has(sel.lessonOf(r.id)));
  if (o.limit) recs = recs.slice(0, o.limit);
  const cards = new Map();
  for (const sid of new Set(recs.map((r) => r.studentId).filter(Boolean))) {
    const c = await db.collection('students').doc(sid).get();
    cards.set(sid, c.exists ? c.data() : null);
  }
  // learner split, kept in <root>/split.json (pseudonyms only): a learner never moves between eval and train
  const splitFile = path.join(o.root, 'split.json');
  const previous = fs.existsSync(splitFile) ? JSON.parse(fs.readFileSync(splitFile, 'utf8')).learners || {} : {};
  const learners = [...cards].filter(([, c]) => sel.cardAllowed(c)).map(([sid, c]) => ({ id: sel.pseudo('S', sid), adult: sel.isAdult(c),
    level: (String(c.level || '').toUpperCase().match(/[ABC][12]/) || ['?'])[0] }));
  const split = sel.splitLearners(learners, { previous, evalAdults: o.evalAdults });
  fs.writeFileSync(splitFile, JSON.stringify({ rule: 'minors → eval only; adults → train except evalAdults', evalAdults: o.evalAdults,
    updatedAt: new Date().toISOString(), learners: split }, null, 1));
  const roleOk = (sid) => split[sel.pseudo('S', sid)] === o.role && (o.role === 'eval' || sel.isAdult(cards.get(sid)));
  const allowed = recs.filter((r) => sel.cardAllowed(cards.get(r.studentId)) && roleOk(r.studentId));
  const counts = Object.values(split).reduce((m, r) => ({ ...m, [r]: (m[r] || 0) + 1 }), {});
  console.log(`recordings: ${snap.size} in ${o.days} days, usable ${recs.length}, ${o.role} learners' ${allowed.length}; split ${JSON.stringify(counts)}, adults ${learners.filter((l) => l.adult).length}/${learners.length}`);

  const corrections = new Map();
  const ids = allowed.map((r) => r.id);
  for (let i = 0; i < ids.length; i += 30) {
    const cs = await db.collection('transcriptCorrections').where('recordingId', 'in', ids.slice(i, i + 30)).get();
    cs.docs.forEach((d) => corrections.set(d.id, d.data()));
  }

  const pools = [];
  for (const r of allowed) {
    const full = await db.collection('lessonRecordings').doc(r.id).get();
    const lines = sel.candidateLines({ ...r, transcript: full.get('transcript') || [] }, { corrections, analysis: full.get('analysis') })
      .filter((l) => !sel.isNear(near, r.id, l));
    if (!lines.length) continue;
    pools.push({ recordingId: r.id, lesson: sel.lessonOf(r.id), student: sel.pseudo('S', r.studentId),
      level: (cards.get(r.studentId)?.level && String(cards.get(r.studentId).level).toUpperCase().match(/[ABC][12]/)?.[0]) || '?', lines });
  }
  // teacher-corrected lines first, then lines the night pipeline read twice without doubt
  const prefer = (l) => (l.corrected != null ? 2 : 0) + (l.asr2 && !l.unsure ? 1 : 0);
  const picked = sel.pickClips(pools, { targetMs: o.minutes * 60000, perLesson: o.perLesson, seed: o.seed, prefer });
  console.log(`candidates: ${pools.reduce((n, p) => n + p.lines.length, 0)} lines in ${pools.length} recordings; picked ${picked.length}`);

  const manifestFile = path.join(dir, 'manifest.jsonl');
  const done = new Set(fs.existsSync(manifestFile)
    ? fs.readFileSync(manifestFile, 'utf8').split('\n').filter(Boolean).map((l) => JSON.parse(l).id) : []);
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'asr-cut-'));
  const byFile = new Map();
  for (const p of picked) { if (!byFile.has(p.file)) byFile.set(p.file, []); byFile.get(p.file).push(p); }
  let n = 0; let ms = 0;
  try {
    for (const [file, lines] of byFile) {
      const todo = lines.filter((l) => !done.has(`${sel.pseudo('c', `${l.recordingId}_${l.lineIdx}`)}`));
      if (!todo.length) continue;
      await guard();
      const src = path.join(tmp, path.basename(file));
      try { await bucket.file(file).download({ destination: src }); } catch (e) { console.log('skip (no file)', e.code || e.message); continue; }
      for (const l of todo) {
        const id = sel.pseudo('c', `${l.recordingId}_${l.lineIdx}`);
        const out = path.join(clipDir, `${id}.${o.format}`);
        execFileSync(FFMPEG, ['-v', 'error', '-y', '-ss', (l.fromMs / 1000).toFixed(3), '-t', ((l.toMs - l.fromMs) / 1000).toFixed(3),
          '-i', src, '-ar', '16000', '-ac', '1', ...(o.format === 'wav' ? ['-c:a', 'pcm_s16le'] : []), out]);
        const row = { id, audio: `clips/${id}.${o.format}`, recordingId: l.recordingId, lesson: l.lesson, lineIdx: l.lineIdx, startMs: l.startMs,
          student: l.student, level: l.level, durMs: l.toMs - l.fromMs, night: l.night, unsure: l.unsure, asr2: l.asr2,
          ...(l.corrected != null ? { corrected: l.corrected } : {}), ...(l.errors?.length ? { errors: l.errors } : {}) };
        fs.appendFileSync(manifestFile, `${JSON.stringify(row)}\n`);
        n += 1; ms += row.durMs;
      }
      fs.rmSync(src, { force: true });
    }
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log(`cut ${n} clips, ${(ms / 60000).toFixed(1)} min → ${dir}`);
}

if (require.main === module) main().catch((e) => { console.error(e.message || e); process.exit(1); });
module.exports = { args };
