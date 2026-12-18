#!/usr/bin/env node
'use strict';
// Vocabulary wheel („Sõnavararatas”, owner OK 2026-12-18, docs/VOCAB_WHEEL.md): per learner, the words he says himself
// in lessons by Harno topic (sector) and level (ring), with what he knows only passively (sheets, Harjuta) and what he
// wanted to say but could not (intent bank). vocab_wheel.py computes it; this script reads production and writes ONE
// document per learner: `learnerVocabWheel/{studentId}` (staff only by firestore.rules; the learner and the family never
// read it). Nothing else is written.
//
//   DRY-RUN (default, reads only, prints counts per learner, no names, no words):
//     GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json PROFILE_PYTHON=~/KeeleSeppTranscriber/venv/bin/python \
//       node vocab-wheel.js [--student <id>] [--days 90]
//   Write (only after the rules deploy and on the owner's yes):
//     … node vocab-wheel.js --write
//   Intent bank (optional): INTENT_BANK=/path/intents.json (records with sid, keep, intent_ru, et_teacher, et_model, date).
//
// Owner's check of one learner over a period: vocab-wheel-export.js (a local file, nothing written to the database).
// Window: the analysed Estonian lessons (profile v2) of the last `--days` days (default 90); a learner needs at least
// MIN_LESSONS of them. Run with code from a fresh origin/main (the lexicon and the lesson words come from the repository).
const fs = require('node:fs');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { profileLines } = require('./speechProfile');
const { lessonSources } = require('./lessonSources');

const SCRIPT = path.join(__dirname, 'vocab_wheel.py');
const MIN_LESSONS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;
const TIMEOUT_MS = 10 * 60 * 1000;
const LESSON_WORDS_DIRS = [process.env.LESSON_WORDS_DIR, path.join(__dirname, 'lessonWords'),
  path.join(__dirname, '../../crm-v2/src/features/vocabulary/lessonWords')].filter(Boolean);

function parseArgs(argv) {
  const get = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  return { write: argv.includes('--write'), student: get('--student') || '', days: Number(get('--days')) || 90 };
}

const cleanWord = (w) => String(w || '').toLowerCase().replace(/[^\p{L}-]/gu, '');

// the learner's own Estonian lines (profile v2 input) + the word forms the recogniser was unsure of (line `unsure` =
// word indexes of the line's text)
function wheelLines(transcript = [], lang = 'et') {
  const unsure = new Map();
  for (const l of Array.isArray(transcript) ? transcript : []) {
    if (l?.speaker === 'student' && Array.isArray(l.unsure) && l.unsure.length) {
      const words = String(l.text || '').split(/\s+/);
      unsure.set(l.startMs, l.unsure.map((i) => cleanWord(words[i])).filter(Boolean));
    }
  }
  return profileLines(transcript, lang).map((l) => (unsure.has(l.startMs) ? { ...l, unsure: unsure.get(l.startMs) } : l));
}

function loadLessonWords() {
  const dir = LESSON_WORDS_DIRS.find((d) => fs.existsSync(path.join(d, 'a2.json')));
  if (!dir) return {};
  return Object.assign({}, ...fs.readdirSync(dir).filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))));
}

// passive: the lesson words of his sheets opened in a lesson or done at home, and his „Minu sõnad” (Harjuta wins)
function passiveLemmas(assignments = [], studentWords = [], lessonWords = {}) {
  const out = {};
  const single = (w) => { const s = String(w || '').trim().toLowerCase(); return s && !s.includes(' ') ? s : ''; };
  for (const a of assignments) {
    if (!(a?.liveOpenedAt || a?.completedAt)) continue;
    for (const w of lessonWords[a.lessonId] || []) { const s = single(w.et); if (s && !out[s]) out[s] = 'leht'; }
  }
  for (const w of studentWords) { const s = single(w?.word); if (s) out[s] = 'harjuta'; }
  return out;
}

// the learner's intent-bank records in the window (kept ones), only the fields the wheel shows
function intentsFor(bank = [], studentId, from, to) {
  return (Array.isArray(bank) ? bank : []).filter((i) => i && i.sid === studentId && i.keep !== false
    && String(i.date || '') >= from && String(i.date || '') <= to)
    // an auto record whose teacher answer the phrase check did not take (another topic or misheard, intentPhrase.js):
    // the wheel shows the checked phrase, not that answer; `quality` „check” = a teacher looks first
    .map((i) => ({ ru: i.intent_ru || '', teacher: i.source === 'auto' && ['tartunlp', 'gemma4'].includes(i.et_source) ? '' : (i.et_teacher || ''),
      model: i.et_model || '', quality: i.quality || '', date: i.date || '', conf: i.confidence || '', cefr: i.cefr || '',
      lesson: i.rec || '', t: Number.isFinite(i.t) ? i.t : null }));
}

function runPython(python, input) {
  return new Promise((resolve, reject) => {
    const child = spawn(python, [SCRIPT], { cwd: __dirname, stdio: ['pipe', 'pipe', 'pipe'] });
    let out = ''; let err = '';
    const timer = setTimeout(() => { child.kill('SIGKILL'); reject(new Error('vocab_wheel.py timeout')); }, TIMEOUT_MS);
    child.stdout.on('data', (d) => { out += d; });
    child.stderr.on('data', (d) => { err += d; });
    child.on('error', (e) => { clearTimeout(timer); reject(e); });
    child.on('close', (code) => { clearTimeout(timer); code === 0 ? resolve(out) : reject(new Error(`vocab_wheel.py exit ${code}: ${err.trim().split('\n').pop()}`)); });
    child.stdin.on('error', () => {});
    child.stdin.end(input);
  });
}

// the stored document: the wheel + who and when (no names)
function toDoc(studentId, wheel, now = new Date()) {
  return { studentId, subject: 'Eesti keel', ...wheel, updatedAt: now.toISOString() };
}

// the analysed Estonian lessons (profile v2) from `from` (inclusive) to `to` (inclusive), by learner
async function lessonsByStudent(db, from, to, student = '') {
  const q = db.collection('lessonRecordings').where('startedAt', '>=', from);
  const byStudent = new Map();
  for (const d of (await q.get()).docs) {
    const r = { id: d.id, ...d.data() };
    if ((student && r.studentId !== student) || String(r.startedAt).slice(0, 10) > to) continue;
    if (r.status !== 'done' || !Array.isArray(r.transcript) || (r.language || 'et') !== 'et' || r.analysis?.profile?.version !== 2 || !r.studentId) continue;
    if (!byStudent.has(r.studentId)) byStudent.set(r.studentId, []);
    byStudent.get(r.studentId).push(r);
  }
  return byStudent;
}

// the input of vocab_wheel.py for one learner (detail: every word with its lesson and time, for the owner's check)
async function learnerInput(db, studentId, recs, { to, bank = [], from = '', lessonWords = {}, detail = false }) {
  const cache = new Map();
  const lessons = [];
  for (const r of recs) {
    lessons.push({ id: r.id, date: String(r.startedAt).slice(0, 10), lines: wheelLines(r.transcript, 'et'), sources: await lessonSources(db, r, { cache }) });
  }
  const words = (await db.collection('studentWords').where('studentId', '==', studentId).get()).docs.map((d) => d.data());
  return { today: to, detail, lessons, passive: passiveLemmas(cache.get(studentId) || [], words, lessonWords), intents: intentsFor(bank, studentId, from, to) };
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const admin = require('firebase-admin');
  admin.initializeApp({ credential: admin.credential.applicationDefault() });
  const db = admin.firestore();
  const python = process.env.PROFILE_PYTHON || 'python3';
  const now = new Date();
  const to = now.toISOString().slice(0, 10);
  const from = new Date(now.getTime() - args.days * DAY_MS).toISOString().slice(0, 10);
  const bank = process.env.INTENT_BANK && fs.existsSync(process.env.INTENT_BANK) ? JSON.parse(fs.readFileSync(process.env.INTENT_BANK, 'utf8')) : [];
  const lessonWords = loadLessonWords();
  const byStudent = await lessonsByStudent(db, from, to, args.student);
  let written = 0;
  for (const [studentId, recs] of byStudent) {
    if (recs.length < MIN_LESSONS) continue;
    const input = await learnerInput(db, studentId, recs, { to, from, bank, lessonWords });
    let wheel;
    try { wheel = JSON.parse(await runPython(python, JSON.stringify(input))).wheel; } catch (err) { console.log(studentId.slice(0, 6), 'skipped', String(err.message).slice(0, 200)); continue; }
    const c = wheel.coverage;
    console.log(`${studentId.slice(0, 6)}… lessons ${wheel.lessons} · lemmas ${c.lemmas} · level ${Math.round(100 * c.lemmasLeveled / Math.max(1, c.lemmas))}% · sector ${Math.round(100 * c.lemmasSectored / Math.max(1, c.lemmas))}% · passive ${wheel.passive.length} · intents ${wheel.intents.length}`);
    if (args.write) { await db.collection('learnerVocabWheel').doc(studentId).set(toDoc(studentId, wheel, now)); written += 1; }
  }
  console.log(args.write ? `written ${written}` : 'dry run: nothing written (--write to save)');
}

if (require.main === module) main().catch((err) => { console.error(err); process.exit(1); });

module.exports = { parseArgs, wheelLines, passiveLemmas, intentsFor, toDoc, lessonsByStudent, learnerInput, loadLessonWords, runPython, MIN_LESSONS };
