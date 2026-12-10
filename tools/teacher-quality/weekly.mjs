#!/usr/bin/env node
// Weekly teacher-quality report from the existing lesson recordings (owner 2026-12-10). Method: docs/TEACHER_QUALITY.md.
//
// READ-ONLY: reads `lessonRecordings` (transcript, analysis, teacher/student uid + name), `liveLessonInvitations`
// (roomKey), `worksheetAssignments` of the recorded students (the sheets opened in the lesson and in the 14 days before)
// and `students/<id>` level + grade only (§3b). Writes nothing to the
// database and sends nothing anywhere. The report holds names and quotes, so it is written OUTSIDE the repository.
// Optional: the teacher's own Estonian sentences go to the local GEC model on this Mac (Ollama, nothing leaves the Mac).
//
//   GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json \
//     node tools/teacher-quality/weekly.mjs [--days 7] [--to 2026-12-10] [--out DIR] [--gec] [--json]
//
// firebase-admin is taken from functions/node_modules, else from the transcriber install (~/KeeleSeppTranscriber/app).
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { aggregate, lessonLevel, lessonMetrics, rateLesson, schoolAverage } from './metrics.mjs';
import { lessonRef, renderHtml, renderMarkdown } from './report.mjs';
import { clearFormError, teacherSentences } from './teacherGec.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const require = createRequire(import.meta.url);
const { joinedTranscript, lessonParts, GEC_PROMPT } = require('../lesson-transcriber/analysis.js');
const { lessonAssignments, worksheetTexts, RECENT_DAYS } = require('../lesson-transcriber/lessonSources.js');

// ── pure: recordings → lessons → teachers ──

// the lessons of the period: parts joined (analysis.parts, else same invitation + same day), finished ones only
export function lessonsFrom(recordings = []) {
  const byId = new Map(recordings.map((r) => [r.id, r]));
  const seen = new Set();
  const lessons = []; const skipped = { notDone: 0, short: 0 };
  const sorted = [...recordings].sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
  for (const rec of sorted) {
    if (seen.has(rec.id)) continue;
    let parts = Array.isArray(rec.analysis?.parts) && rec.analysis.parts.length
      ? rec.analysis.parts.map((id) => byId.get(id)).filter(Boolean)
      : lessonParts(rec, sorted);
    if (!parts.length) parts = [rec];
    parts.forEach((p) => seen.add(p.id));
    const done = parts.filter((p) => p.status === 'done' && (p.transcript || []).length);
    if (!done.length) { skipped.notDone += 1; continue; }
    const first = parts[0];
    const withAnalysis = parts.find((p) => p.analysis && !p.analysis.error && Array.isArray(p.analysis.parts)) || null;
    lessons.push({ id: first.id, parts: done, transcript: joinedTranscript(done), analysis: withAnalysis?.analysis || null,
      teacherUid: first.teacherUid, teacherName: first.teacherName || '', studentId: first.studentId, studentName: first.studentName || '',
      invitationId: first.invitationId || '', startedAt: first.startedAt, language: first.language || 'et', title: first.title || '' });
  }
  return { lessons, skipped };
}

// group lessons: one teacher, overlapping times, different learners → the teacher's side counts once (longest text)
export function markGroupDuplicates(lessons = []) {
  const span = (l) => [Date.parse(l.startedAt) || 0, (Date.parse(l.startedAt) || 0) + l.transcript.reduce((m, x) => Math.max(m, x.endMs || 0), 0)];
  const byTeacher = new Map();
  lessons.forEach((l) => { const k = l.teacherUid || '?'; byTeacher.set(k, [...(byTeacher.get(k) || []), l]); });
  for (const list of byTeacher.values()) {
    list.sort((a, b) => b.transcript.length - a.transcript.length);
    list.forEach((l, i) => {
      const [s, e] = span(l);
      const keeper = list.slice(0, i).find((o) => !o.groupDuplicate && o.studentId !== l.studentId && (() => { const [s2, e2] = span(o); return s < e2 && s2 < e; })());
      if (keeper) { l.groupDuplicate = true; keeper.group = true; l.group = true; keeper.groupStudents = [...new Set([...(keeper.groupStudents || [keeper.studentId]), l.studentId])]; }
    });
  }
  return lessons;
}

export function buildWeek(recordings, { from, to, sheets = new Map(), teacherErrors = new Map(), gec = null, live = new Map(), staff = [], students = new Map() } = {}) {
  const { lessons, skipped } = lessonsFrom(recordings);
  markGroupDuplicates(lessons);
  for (const l of lessons) {
    l.ref = lessonRef(l);
    l.title = sheets.get(l.id)?.title || l.title;
    // §3b: the lowest level of the lesson's learners (a group: all of them), from students/<id> (level, grade)
    const level = lessonLevel((l.groupStudents || [l.studentId]).map((id) => students.get(id)).filter(Boolean));
    l.metrics = lessonMetrics(l.transcript, { lang: l.language, errors: l.analysis?.errors || null, profile: l.analysis?.profile || null, level,
      sheetTexts: sheets.get(l.id)?.texts || [], readSources: sheets.get(l.id)?.readTexts || sheets.get(l.id)?.texts || [], teacherErrors: teacherErrors.get(l.id) || [] });
    Object.assign(l, rateLesson(l.metrics));
    if (!l.metrics.enough) skipped.short += 1;
  }
  const counted = lessons.filter((l) => !l.groupDuplicate);
  const byTeacher = new Map();
  counted.forEach((l) => { const k = l.teacherUid || '?'; byTeacher.set(k, [...(byTeacher.get(k) || []), l]); });
  const teachers = [...byTeacher.entries()].map(([uid, ls]) => ({ uid, name: ls[0].teacherName || uid.slice(0, 6), lessons: ls.sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt))), agg: aggregate(ls) }))
    .sort((a, b) => b.agg.minutes - a.agg.minutes);
  teachers.forEach((t) => { t.live = live.get(t.uid) ?? null; });
  const school = { ...aggregate(counted), ...schoolAverage(teachers), all: aggregate(counted).values };
  // teachers with no recorded lesson in the period: no data, not „good”
  const noData = staff.filter((p) => !byTeacher.has(p.uid)).map((p) => ({ ...p, live: live.get(p.uid) ?? 0 }));
  return { from, to, recordings: recordings.length, lessonCount: lessons.length, skipped, school, teachers, noData, gec,
    waiting: recordings.filter((r) => r.status === 'uploaded' || r.status === 'transcribing').length };
}

// the report holds names and quotes: never inside a git checkout (this repository is public), also for a relative path
export function insideGit(dir) {
  for (let d = resolve(dir); ; d = dirname(d)) {
    if (existsSync(join(d, '.git'))) return true;
    if (d === dirname(d)) return false;
  }
}

// ── prod (read-only) ──
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const FIELDS = ['status', 'language', 'teacherUid', 'teacherName', 'studentId', 'studentName', 'invitationId', 'startedAt', 'title', 'transcript', 'analysis'];

function loadAdmin() {
  const tries = [process.env.FIREBASE_ADMIN_FROM, join(ROOT, 'functions/package.json'), join(homedir(), 'KeeleSeppTranscriber/app/package.json')].filter(Boolean);
  for (const t of tries) { try { return createRequire(t)('firebase-admin'); } catch { /* next */ } }
  throw new Error('firebase-admin not found: run `cd functions && npm ci` or set FIREBASE_ADMIN_FROM=<dir>/package.json');
}

async function sheetsOf(db, lessons) {
  const cache = new Map(); const out = new Map();
  for (const l of lessons) {
    try {
      let roomKey = l.invitationId;
      if (l.invitationId) { const inv = await db.collection('liveLessonInvitations').doc(l.invitationId).get(); if (inv.exists && inv.get('roomKey')) roomKey = inv.get('roomKey'); }
      if (!cache.has(l.studentId)) {
        const snap = await db.collection('worksheetAssignments').where('studentId', '==', l.studentId)
          .select('liveRoomKey', 'liveOpenedAt', 'assignedAt', 'worksheetDoc', 'worksheetData', 'lessonTitle', 'title').get();
        cache.set(l.studentId, snap.docs.map((d) => ({ id: d.id, ...d.data() })));
      }
      // the plan: the sheets of THIS lesson only; reading aloud: also the sheets of the 14 days before (as the transcriber)
      const textsOf = (as) => [...new Set(as.flatMap((a) => worksheetTexts(a.worksheetDoc?.blocks?.length ? a.worksheetDoc : a.worksheetData)))];
      const as = lessonAssignments(cache.get(l.studentId), { roomKey, startedAt: l.startedAt, recentDays: 0 });
      const texts = textsOf(as);
      const readTexts = textsOf(lessonAssignments(cache.get(l.studentId), { roomKey, startedAt: l.startedAt, recentDays: RECENT_DAYS }));
      const title = [...new Set(as.map((a) => a.lessonTitle || a.title).filter(Boolean))].join(' + ');
      out.set(l.id, { texts, readTexts, title });
    } catch (err) { console.error('sheets skipped', l.id, String(err?.message || err).slice(0, 120)); }
  }
  return out;
}

async function teacherGec(lessons, sheets, { url = process.env.OLLAMA_URL || 'http://127.0.0.1:11434', model = process.env.GEC_MODEL || 'llammas-gec' } = {}) {
  const tags = await fetch(`${url}/api/tags`, { signal: AbortSignal.timeout(5000) }).then((r) => r.json()).catch(() => null);
  if (!tags?.models?.some((m) => m.name === model || m.name === `${model}:latest`)) { console.error(`GEC model ${model} not on this Mac: skipped`); return { errors: new Map(), info: null }; }
  const errors = new Map(); let checked = 0;
  for (const l of lessons) {
    if (l.groupDuplicate) continue;
    const list = [];
    for (const s of teacherSentences(l.transcript, { lang: l.language, sheetTexts: sheets.get(l.id)?.texts || [] })) {
      const res = await fetch(`${url}/api/generate`, { method: 'POST', headers: { 'content-type': 'application/json' }, signal: AbortSignal.timeout(60000),
        body: JSON.stringify({ model, prompt: GEC_PROMPT(s.text), raw: true, stream: false, options: { temperature: 0, num_predict: 200, stop: ['\n', '###'] } }) })
        .then((r) => r.json()).catch(() => null);
      checked += 1;
      const corrected = String(res?.response || '').trim();
      if (corrected && clearFormError(s.text, corrected)) list.push({ startMs: s.startMs, said: s.text, corrected });
    }
    if (list.length) errors.set(l.id, list);
  }
  return { errors, info: { model, checked } };
}

async function main() {
  const days = Number(arg('--days')) || 7;
  const to = arg('--to') ? new Date(`${arg('--to')}T23:59:59`) : new Date();
  const from = new Date(to.getTime() - days * 864e5);
  const outDir = resolve(arg('--out') || join(homedir(), '.keelesepp-helpers/office/shared/teacher-quality'));
  if (insideGit(outDir)) { console.error('refusing to write the report inside a git repository (names, quotes)'); process.exit(1); }
  const admin = loadAdmin();
  if (!admin.apps.length) admin.initializeApp();
  const db = admin.firestore();
  const snap = await db.collection('lessonRecordings').where('startedAt', '>=', from.toISOString()).where('startedAt', '<=', to.toISOString()).select(...FIELDS).get();
  const recordings = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  // coverage: Live lessons held (invitation closed or accepted) per teacher, and the staff who teach
  const inv = await db.collection('liveLessonInvitations').where('createdAtIso', '>=', from.toISOString()).select('teacherUid', 'status', 'createdAtIso').get();
  const live = new Map();
  inv.docs.forEach((d) => { const x = d.data(); if (String(x.createdAtIso) <= to.toISOString() && ['closed', 'accepted'].includes(x.status)) live.set(x.teacherUid, (live.get(x.teacherUid) || 0) + 1); });
  const users = await db.collection('users').where('role', '==', 'teacher').select('displayName', 'name').get();
  const staff = users.docs.map((d) => ({ uid: d.id, name: d.get('displayName') || d.get('name') || d.id.slice(0, 6) }));
  const pre = lessonsFrom(recordings).lessons;
  markGroupDuplicates(pre);
  const sheets = await sheetsOf(db, pre);
  // §3b: the learners' level and grade (read only; nothing else of the card)
  const students = new Map();
  for (const id of new Set(recordings.map((r) => r.studentId).filter(Boolean))) {
    try { const d = await db.collection('students').doc(id).get(); if (d.exists) students.set(id, { level: d.get('level') || '', grade: d.get('grade') || '' }); }
    catch (err) { console.error('student level skipped', id, String(err?.message || err).slice(0, 120)); }
  }
  const g = process.argv.includes('--gec') ? await teacherGec(pre, sheets) : { errors: new Map(), info: null };
  const week = buildWeek(recordings, { from: from.toISOString(), to: to.toISOString(), sheets, teacherErrors: g.errors, gec: g.info, live, staff, students });
  const md = renderMarkdown(week);
  if (!existsSync(outDir)) mkdirSync(outDir, { recursive: true });
  const stamp = to.toLocaleDateString('sv-SE');
  writeFileSync(join(outDir, `${stamp}-quality.md`), md);
  writeFileSync(join(outDir, `${stamp}-quality.html`), renderHtml(md, `Качество уроков ${stamp}`));
  writeFileSync(join(outDir, 'latest.html'), renderHtml(md, `Качество уроков ${stamp}`));
  if (process.argv.includes('--json')) {
    const slim = { ...week, teachers: week.teachers.map((t) => ({ ...t, lessons: t.lessons.map(({ transcript, parts, analysis, ...rest }) => rest) })) };
    writeFileSync(join(outDir, `${stamp}-quality.json`), JSON.stringify(slim, null, 1));
  }
  console.log(`report: ${join(outDir, `${stamp}-quality.html`)} · recordings ${week.recordings}, lessons ${week.lessonCount}, teachers ${week.teachers.length}`);
  process.exit(0);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main().catch((e) => { console.error(e); process.exit(1); });
