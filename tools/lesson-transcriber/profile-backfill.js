#!/usr/bin/env node
'use strict';
// Profile v2 backfill (owner 2026-12-09): compute the speech profile again (profile.py version 2) for every analysed
// lesson and overwrite ONLY the field `analysis.profile` of the lesson's first part. Nothing else in the recording or
// in its analysis changes (errors, summary, „Pole viga” marks stay as they are).
//
//   DRY-RUN (default, reads only, prints old → new per lesson):
//     GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json node profile-backfill.js
//   Write (only on the owner's yes):
//     … node profile-backfill.js --write [--limit 20] [--id <recordingId>] [--force]
//
// Safety: each write is a transaction that reads the document again and writes only when the lesson's analysis is the
// same as when the profile was computed (same analyzedAt, same first part) and the stored profile is older than
// version 2 (--force: also a version-2 profile). Before writing, the old profile is appended to a local backup file
// outside the repository (~/KeeleSeppTranscriber/profile-backfill/<date>.jsonl: it holds learners' sentences). Lessons
// in English, without a transcript or with too little speech are skipped. Run with code from a fresh origin/main.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { joinedTranscript } = require('./analysis');
const { speechProfile } = require('./speechProfile');
const { lessonSources } = require('./lessonSources');

const TARGET_VERSION = 2;
const SELECT = ['status', 'language', 'studentId', 'invitationId', 'startedAt', 'analysis.parts', 'analysis.analyzedAt', 'analysis.profile.version', 'analysis.error'];

function parseArgs(argv) {
  const get = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  return { write: argv.includes('--write'), force: argv.includes('--force'), limit: Number(get('--limit')) || Infinity, id: get('--id') || '' };
}

// a lesson whose profile should be computed again: the first part of an analysed Estonian lesson
function isCandidate(rec, { force = false } = {}) {
  const a = rec?.analysis;
  if (!a || a.error || !Array.isArray(a.parts) || a.parts[0] !== rec.id) return false;
  if ((rec.language || 'et') !== 'et') return false;
  return force || !(Number(a.profile?.version) >= TARGET_VERSION);
}

// the numbers the owner compares in the dry run (no sentences, no names)
function brief(p) {
  if (!p) return null;
  const lv = p.vocabulary?.levels || {};
  return { v: p.version, words: p.words, avg: p.sentenceLength?.avg, sub: p.subordinate?.share, cases: p.caseKinds, tenses: p.tenseKinds,
    err100: p.errorsPer100, aboveA1: p.vocabulary?.aboveA1 ?? (Object.keys(lv).every((k) => k === '—') ? null : undefined),
    read: p.readAloud?.sentences ?? null, short: p.shortAnswers?.count ?? null };
}

// one lesson: the full parts, the profile v2, then (write) a guarded transaction
async function backfillOne(db, rec, { write = false, force = false, cache = new Map(), compute = speechProfile, backup = () => {}, log = () => {} } = {}) {
  const ids = rec.analysis.parts;
  const parts = (await Promise.all(ids.map((id) => db.collection('lessonRecordings').doc(id).get())))
    .filter((d) => d.exists).map((d) => ({ id: d.id, ref: d.ref, ...d.data() }));
  if (!parts.length || parts[0].id !== rec.id) return { id: rec.id, result: 'skip: parts' };
  const transcript = joinedTranscript(parts);
  if (!transcript.length) return { id: rec.id, result: 'skip: no transcript' };
  const sources = await lessonSources(db, parts[0], { cache, log });
  const profile = await compute(transcript, parts[0].language || 'et', { log, sources });
  if (!profile || Number(profile.version) < TARGET_VERSION) return { id: rec.id, result: 'skip: no profile', old: brief(parts[0].analysis?.profile) };
  const out = { id: rec.id, old: brief(parts[0].analysis?.profile), next: brief(profile), sources: sources.length };
  if (!write) return { ...out, result: 'dry-run' };
  const ref = db.collection('lessonRecordings').doc(rec.id);
  const result = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const now = snap.exists ? snap.data() : null;
    const a = now?.analysis;
    if (!a || a.error || !Array.isArray(a.parts) || a.parts[0] !== rec.id) return 'skip: analysis changed';
    if (String(a.analyzedAt || '') !== String(parts[0].analysis?.analyzedAt || '')) return 'skip: analysed again meanwhile';
    if (!force && Number(a.profile?.version) >= TARGET_VERSION) return 'skip: already v2';
    backup({ id: rec.id, at: new Date().toISOString(), old: a.profile || null });
    tx.update(ref, { 'analysis.profile': { ...profile, backfilledAt: new Date().toISOString(), replacedVersion: Number(a.profile?.version) || null } });
    return 'written';
  });
  return { ...out, result };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const admin = require('firebase-admin');
  if (!admin.apps.length) admin.initializeApp();
  const db = admin.firestore();
  const dir = path.join(os.homedir(), 'KeeleSeppTranscriber', 'profile-backfill');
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
      const r = await backfillOne(db, rec, { write: args.write, force: args.force, cache, backup, log });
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

module.exports = { parseArgs, isCandidate, brief, backfillOne, TARGET_VERSION };
