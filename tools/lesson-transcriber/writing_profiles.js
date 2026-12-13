#!/usr/bin/env node
'use strict';
// „Kirjutamise tase” (owner 2026-12-09, „Keeleprofiil”): the written-text profile of every handed-in worksheet. Each free
// text of ≥ 80 words (a `writing` / `examwriting` / `guidedletter` / `essay` block answer) goes through the SAME
// profile.py as the lesson recordings (EstNLTK / Vabamorf, offline, free); only the numbers are stored in
// `worksheetAssignments/{id}.writingProfile` (no sentences: the field is readable by the learner too). The CRM side,
// crm-v2/src/features/learner/writingLevel.js, turns them into the level. Contract: docs/KEELEPROFIIL.md.
//
//   DRY-RUN (default, reads only, prints the numbers per text — no names, no text):
//     GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json \
//     PROFILE_PYTHON=~/KeeleSeppTranscriber/venv/bin/python node writing_profiles.js [--limit 20] [--id <assignmentId>]
//   Write (only on the owner's yes): … node writing_profiles.js --write
//   In the transcriber: once a day when WRITING_PROFILES=on (index.js), writing.
//
// Safety: only handed-in work (`status: done`) is read, work in progress is never touched. Each write is a transaction
// that reads the document again and writes ONLY the field `writingProfile`, and only when the work is still handed in
// and its texts are exactly the ones profiled (same hash). `updatedAt` is not changed (the teacher's lists do not move;
// the review e-mail trigger fires only on a first review). A replaced older profile is appended to a local backup file
// outside the repository (~/KeeleSeppTranscriber/writing-profiles/backup.jsonl).
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { runPython } = require('./speechProfile');
const { looksEstonian } = require('./analysis');

const WRITING_VERSION = 1; // = WRITING_PROFILE_VERSION in writingLevel.js
const MIN_TEXT_WORDS = 80;
const MAX_TEXT_CHARS = 20000;
const WRITING_TYPES = new Set(['writing', 'examwriting', 'guidedletter', 'essay']);
// work written on time, without help: an exam block or an exam / mock exam / test worksheet
const TIMED_TYPES = new Set(['examwriting']);
const TIMED_RE = /eksam|kontrolltöö|e9-proov|proovitöö|\bexam\b/i;
const SCAN_FIELDS = ['status', 'subject', 'lessonId', 'completedAt', 'updatedAt', 'writingProfile.version', 'writingProfile.hash'];
const STATE_DIR = path.join(os.homedir(), 'KeeleSeppTranscriber', 'writing-profiles');

const wordCount = (s) => String(s || '').trim().split(/\s+/).filter(Boolean).length;

// block id → type, from the worksheet the learner saw (worksheetDoc; older copies: worksheetData)
function blockTypes(doc = {}) {
  const types = {};
  const walk = (o, depth = 0) => {
    if (!o || typeof o !== 'object' || depth > 8) return;
    if (Array.isArray(o)) { o.forEach((x) => walk(x, depth + 1)); return; }
    if (typeof o.id === 'string' && typeof o.type === 'string' && !(o.id in types)) types[o.id] = o.type;
    for (const v of Object.values(o)) if (v && typeof v === 'object') walk(v, depth + 1);
  };
  walk(doc.worksheetDoc?.blocks);
  walk(doc.worksheetData?.blocks);
  return types;
}

const isEstonianWork = (doc = {}) => {
  const subject = String(doc.subject || '');
  if (subject) return /eesti/i.test(subject);
  return !/^en-/i.test(String(doc.lessonId || ''));
};

const timedWork = (doc = {}) => TIMED_RE.test([doc.lessonId, doc.lessonTitle, doc.topic, doc.worksheetDoc?.meta?.title].filter(Boolean).join(' '));

/** the free texts of one handed-in assignment: [{ key, type, text, words, timed }] (≥ MIN_TEXT_WORDS, Estonian) */
function writingTexts(doc = {}) {
  if (doc.status !== 'done' || !isEstonianWork(doc)) return [];
  const types = blockTypes(doc);
  const timed = timedWork(doc);
  const out = [];
  for (const [key, value] of Object.entries(doc.answers || {}).sort(([a], [b]) => a.localeCompare(b))) {
    if (typeof value !== 'string') continue;
    const type = types[key.split(':')[0]];
    if (!WRITING_TYPES.has(type)) continue;
    const text = value.trim().slice(0, MAX_TEXT_CHARS);
    const words = wordCount(text);
    if (words < MIN_TEXT_WORDS || !looksEstonian(text)) continue;
    out.push({ key, type, text, words, timed: timed || TIMED_TYPES.has(type) });
  }
  return out;
}

const textsHash = (texts) => crypto.createHash('sha1').update(texts.map((t) => `${t.key}\n${t.text}`).join('\n\u0000')).digest('hex').slice(0, 16);

// only the numbers writingLevel.js reads (+ a few for the research): no sentences, no examples
function compact(p) {
  return {
    words: p.words, stw: p.statements?.words ?? null, len: p.sentenceLength?.avg ?? null, sub: p.subordinate?.share ?? null,
    cas: p.caseKinds ?? null, ten: p.tenseKinds ?? null, err: p.errorsPer100 ?? null, voc: p.vocabulary?.aboveA1 ?? null,
    lexB1: p.info?.lexB1Share ?? null, conn: p.info?.b2Connectors ?? null,
    errKinds: Object.fromEntries((p.errors || []).map((e) => [e.kind, e.count])),
  };
}

// one text → profile.py (each line of the text = one learner line, as the EVKK texts in tools/speech-calibration)
async function profileText(text, { python = process.env.PROFILE_PYTHON || 'python3', run = runPython } = {}) {
  const lines = String(text).split('\n').map((s) => s.trim()).filter(Boolean).map((s) => ({ text: s }));
  const parsed = JSON.parse(await run(python, JSON.stringify({ lines, sources: [] })));
  return parsed?.profile && typeof parsed.profile === 'object' ? parsed.profile : null;
}

/** the `writingProfile` of one assignment, or null when it has no free text to profile */
async function buildWritingProfile(doc, { profile = profileText, now = new Date() } = {}) {
  const texts = writingTexts(doc);
  if (!texts.length) return null;
  const out = [];
  let engine = '';
  let profileVersion = null;
  let profileRevision = null;
  for (const t of texts) {
    const p = await profile(t.text);
    if (!p) continue;
    engine = p.engine || engine;
    profileVersion = p.version ?? profileVersion;
    profileRevision = p.revision ?? profileRevision;
    out.push({ key: t.key, type: t.type, words: t.words, timed: t.timed, m: compact(p) });
  }
  if (!out.length) return null;
  return {
    version: WRITING_VERSION, profileVersion, profileRevision, engine, computedAt: now.toISOString(), hash: textsHash(texts),
    completedAt: doc.completedAt || null, timed: out.some((t) => t.timed), texts: out,
  };
}

// the „seen” mark carries the profile version: after a version bump every handed-in work is looked at again
const seenMark = (d) => `${WRITING_VERSION}:${d.completedAt || d.updatedAt || ''}`;
const needsLook = (d, seen) => !(Number(d.writingProfile?.version) === WRITING_VERSION && d.writingProfile?.hash)
  && seen[d.id] !== seenMark(d);

function loadSeen(file) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return {}; } }

/**
 * one pass: the handed-in assignments not yet looked at (a light select, then the full document only for those).
 * write=false → nothing is written anywhere (not even the local „seen” list).
 */
async function work(db, { write = false, limit = Infinity, id = '', log = () => {}, profile = profileText, stateDir = STATE_DIR } = {}) {
  const seenFile = path.join(stateDir, 'seen.json');
  const seen = write ? loadSeen(seenFile) : {};
  const list = id
    ? [{ id }]
    : (await db.collection('worksheetAssignments').where('status', '==', 'done').select(...SCAN_FIELDS).get())
      .docs.map((d) => ({ id: d.id, ...d.data() })).filter((d) => needsLook(d, seen));
  const results = [];
  for (const item of list) {
    if (results.filter((r) => r.result !== 'no texts').length >= limit) break;
    const ref = db.collection('worksheetAssignments').doc(item.id);
    const snap = await ref.get();
    if (!snap.exists) continue;
    const doc = { id: snap.id, ...snap.data() };
    const mark = seenMark(doc);
    const wp = await buildWritingProfile(doc, { profile });
    if (!wp) { seen[doc.id] = mark; results.push({ id: doc.id, result: 'no texts' }); continue; }
    const brief = { id: doc.id, timed: wp.timed, texts: wp.texts.map((t) => ({ type: t.type, words: t.words, ...t.m, errKinds: undefined })) };
    if (doc.writingProfile?.version === WRITING_VERSION && doc.writingProfile?.hash === wp.hash) { seen[doc.id] = mark; results.push({ ...brief, result: 'same' }); continue; }
    if (!write) { results.push({ ...brief, result: 'dry-run' }); continue; }
    const result = await db.runTransaction(async (tx) => {
      const now = await tx.get(ref);
      const cur = now.exists ? { id: now.id, ...now.data() } : null;
      if (!cur || cur.status !== 'done') return 'skip: not handed in';
      if (textsHash(writingTexts(cur)) !== wp.hash) return 'skip: texts changed';
      if (cur.writingProfile) backup(stateDir, { id: cur.id, at: new Date().toISOString(), old: cur.writingProfile });
      tx.update(ref, { writingProfile: wp });
      return 'written';
    });
    if (result === 'written') seen[doc.id] = mark;
    results.push({ ...brief, result });
    log('writing profile', doc.id, result);
  }
  if (write) { fs.mkdirSync(stateDir, { recursive: true }); fs.writeFileSync(seenFile, JSON.stringify(seen)); }
  return results;
}

function backup(stateDir, entry) {
  fs.mkdirSync(stateDir, { recursive: true });
  fs.appendFileSync(path.join(stateDir, 'backup.jsonl'), `${JSON.stringify(entry)}\n`);
}

function parseArgs(argv) {
  const get = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  return { write: argv.includes('--write'), limit: Number(get('--limit')) || Infinity, id: get('--id') || '' };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const admin = require('firebase-admin');
  if (!admin.apps.length) admin.initializeApp();
  const results = await work(admin.firestore(), { ...args, log: (...a) => console.error(...a) });
  for (const r of results.filter((x) => x.result !== 'no texts')) console.log(JSON.stringify(r));
  const count = (k) => results.filter((r) => r.result === k).length;
  console.log(`${args.write ? 'WRITE' : 'DRY-RUN'}: looked at ${results.length}, no texts ${count('no texts')}, same ${count('same')}, ${args.write ? `written ${count('written')}` : `would write ${count('dry-run')}`}`);
}

if (require.main === module) main().then(() => process.exit(0)).catch((err) => { console.error(err); process.exit(1); });

module.exports = { WRITING_VERSION, MIN_TEXT_WORDS, WRITING_TYPES, writingTexts, blockTypes, timedWork, isEstonianWork, textsHash, compact, profileText, buildWritingProfile, work, needsLook, seenMark, parseArgs };
