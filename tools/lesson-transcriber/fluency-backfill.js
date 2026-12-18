#!/usr/bin/env node
'use strict';
// „Kõne sujuvus” backfill (docs/MEASURES_SPEC.md §9): compute profile.py → fluency.py again for analysed Estonian
// lessons and write ONLY the field `analysis.profile.fluency` of the lesson's first part. Everything else of the profile
// (errors, level measures, version) stays as it is — the level formula does not read `fluency`.
//
//   DRY-RUN (default, reads only, prints the numbers per lesson, no sentences, no names):
//     GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json PROFILE_PYTHON=~/KeeleSeppTranscriber/venv/bin/python \
//       node fluency-backfill.js [--days 120] [--limit 20] [--id <recordingId>]
//   Write:  … node fluency-backfill.js --write [--days 3]          (the nightly run: vocab-wheel-nightly.sh)
//   --force: also lessons whose stored fluency has the current version (e.g. after the word times arrived late).
//
// Safety: each write is a transaction that writes only when the lesson's analysis is the same as when the numbers were
// computed (same analyzedAt, same first part) and the lesson still has a profile. The old `fluency` (or null) is appended
// to ~/KeeleSeppTranscriber/fluency-backfill/<date>.jsonl first (outside the repository). Run from a fresh origin/main.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { joinedTranscript } = require('./analysis');
const { speechProfile } = require('./speechProfile');
const { lessonSources } = require('./lessonSources');

const FLUENCY_VERSION = 1;   // = fluency.py FLUENCY_VERSION
const DAY_MS = 24 * 60 * 60 * 1000;
const SELECT = ['status', 'language', 'studentId', 'invitationId', 'startedAt', 'analysis.parts', 'analysis.analyzedAt',
  'analysis.profile.version', 'analysis.profile.fluency.version', 'analysis.profile.fluency.timedLines', 'analysis.error'];

function parseArgs(argv) {
  const get = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  return { write: argv.includes('--write'), force: argv.includes('--force'), limit: Number(get('--limit')) || Infinity,
    id: get('--id') || '', days: Number(get('--days')) || 120 };
}

// the first part of an analysed Estonian lesson with a profile, inside the window, without the current fluency
function isCandidate(rec, { force = false, days = 120, now = Date.now() } = {}) {
  const a = rec?.analysis;
  if (!a || a.error || !Array.isArray(a.parts) || a.parts[0] !== rec.id || !a.profile) return false;
  if ((rec.language || 'et') !== 'et') return false;
  if (!(Date.parse(rec.startedAt || '') >= now - days * DAY_MS)) return false;
  return force || !(Number(a.profile.fluency?.version) >= FLUENCY_VERSION);
}

// the numbers the owner compares in the dry run
function brief(f) {
  if (!f) return null;
  return { timed: f.timedLines, sec: f.speechSec, art: f.artRate, mlr: f.mlr, mid: f.midPer100, end: f.endPer100,
    mattr: f.mattr, efc: f.efc, cov: f.coverage, sub: f.subShare };
}

async function backfillOne(db, rec, { write = false, cache = new Map(), compute = speechProfile, backup = () => {}, log = () => {} } = {}) {
  const ids = rec.analysis.parts;
  const parts = (await Promise.all(ids.map((id) => db.collection('lessonRecordings').doc(id).get())))
    .filter((d) => d.exists).map((d) => ({ id: d.id, ref: d.ref, ...d.data() }));
  if (!parts.length || parts[0].id !== rec.id) return { id: rec.id, result: 'skip: parts' };
  const transcript = joinedTranscript(parts);
  if (!transcript.length) return { id: rec.id, result: 'skip: no transcript' };
  const sources = await lessonSources(db, parts[0], { cache, log });
  const profile = await compute(transcript, parts[0].language || 'et', { log, sources });
  const fluency = profile?.fluency;
  if (!fluency || Number(fluency.version) !== FLUENCY_VERSION) return { id: rec.id, result: 'skip: no fluency' };
  const out = { id: rec.id, student: rec.studentId || '', date: String(rec.startedAt || '').slice(0, 10), next: brief(fluency) };
  if (!write) return { ...out, result: 'dry-run' };
  const ref = db.collection('lessonRecordings').doc(rec.id);
  const result = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const a = snap.exists ? snap.data().analysis : null;
    if (!a || a.error || !Array.isArray(a.parts) || a.parts[0] !== rec.id || !a.profile) return 'skip: analysis changed';
    if (String(a.analyzedAt || '') !== String(parts[0].analysis?.analyzedAt || '')) return 'skip: analysed again meanwhile';
    backup({ id: rec.id, at: new Date().toISOString(), old: a.profile.fluency || null });
    tx.update(ref, { 'analysis.profile.fluency': { ...fluency, computedAt: new Date().toISOString() } });
    return 'written';
  });
  return { ...out, result };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const admin = require('firebase-admin');
  if (!admin.apps.length) admin.initializeApp();
  const db = admin.firestore();
  const dir = path.join(os.homedir(), 'KeeleSeppTranscriber', 'fluency-backfill');
  const file = path.join(dir, `${new Date().toISOString().slice(0, 10)}.jsonl`);
  const backup = (row) => { fs.mkdirSync(dir, { recursive: true }); fs.appendFileSync(file, `${JSON.stringify(row)}\n`, { mode: 0o600 }); };
  const log = (...a) => console.error(...a);
  let recs;
  if (args.id) {
    const d = await db.collection('lessonRecordings').doc(args.id).get();
    recs = d.exists ? [{ id: d.id, ...d.data() }] : [];
  } else {
    const snap = await db.collection('lessonRecordings').where('status', '==', 'done').select(...SELECT).get();
    recs = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  const todo = recs.filter((r) => isCandidate(r, args)).sort((a, b) => String(b.startedAt || '').localeCompare(String(a.startedAt || ''))).slice(0, args.limit);
  console.log(`${args.write ? 'WRITE' : 'DRY-RUN'}: ${todo.length} lesson(s) of ${recs.length} recording(s)`);
  const tally = {};
  const cache = new Map();
  for (const rec of todo) {
    try {
      const r = await backfillOne(db, rec, { write: args.write, cache, backup, log });
      tally[r.result] = (tally[r.result] || 0) + 1;
      console.log(JSON.stringify(r));
    } catch (err) {
      tally.error = (tally.error || 0) + 1;
      console.log(JSON.stringify({ id: rec.id, result: 'error', error: String(err.message || err).slice(0, 200) }));
    }
  }
  console.log('done', JSON.stringify(tally), args.write ? `backup: ${file}` : '(nothing written; add --write)');
}

if (require.main === module) main().catch((err) => { console.error(err); process.exit(1); });

module.exports = { parseArgs, isCandidate, brief, backfillOne, FLUENCY_VERSION };
