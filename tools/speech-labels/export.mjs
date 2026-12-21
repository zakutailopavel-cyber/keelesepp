#!/usr/bin/env node
// „Kõnevigade märgistus” export (docs/LESSON_RECORDING.md § „Kõnevigade märgistus”): the human labels
// (`speechLabels`) as CSV or JSONL, each row with the Storage path of the learner's audio and the clip's place in that
// file — for measuring the ASR/GEC/„heli kontroll” and, later, a fine-tune. READ-ONLY: it never writes to Firestore
// or Storage and copies no audio. Teachers are pseudonyms (T-A, T-B…), no names.
//
//   GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json \
//     node tools/speech-labels/export.mjs --out ~/speech-labels.jsonl [--csv] [--since 2026-12-01]
//
// The rows hold the learner's sentences: --out must be OUTSIDE the repository (it is public) — refused otherwise.
// The audio itself is deleted 60 days after the lesson (lesson-transcriber deleteOldAudio): cut the clips before that.
// Run with code from a fresh origin/main.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const LEAD_MS = 1000;
const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

export function parseArgs(argv, { repo = REPO, home = process.env.HOME || '' } = {}) {
  const get = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  if (argv.includes('--write')) throw new Error('export.mjs is read-only: there is nothing to write');
  const raw = get('--out') || '';
  if (!raw) throw new Error('--out <file> (outside the repository)');
  const out = path.resolve(raw.replace(/^~(?=\/)/, home));
  if (out === repo || out.startsWith(`${repo}${path.sep}`)) throw new Error('--out must be outside the repository (it is public)');
  const since = get('--since') || '';
  if (since && !/^\d{4}-\d{2}-\d{2}$/.test(since)) throw new Error('--since YYYY-MM-DD');
  return { out, csv: argv.includes('--csv'), since };
}

const ms = (v) => { const t = Date.parse(v || ''); return Number.isNaN(t) ? 0 : t; };

/**
 * The lesson's audio files on the first part's clock (parts joined as the CRM does: each part shifted by its start).
 * `parts` = the raw lessonRecordings docs ({ id, startedAt, segments, audioDeletedAt }).
 */
export function lessonSegments(parts = []) {
  const sorted = [...parts].sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)));
  const t0 = ms(sorted[0]?.startedAt);
  return sorted.flatMap((p) => (p.audioDeletedAt ? [] : (p.segments || []).filter((s) => s?.path)
    .map((s) => ({ ...s, startMs: (s.startMs || 0) + Math.max(0, ms(p.startedAt) - t0) }))));
}

/** Where a label's clip is: { audio, fromMs, toMs } in that file (ms), or null when the audio is gone. */
export function clipOf(label, segments = [], lengthMs = 6000) {
  if (label.src === 'live') {
    if (!label.audio) return null;
    const from = Math.max(0, (label.audioFromMs || 0) - 300);
    return { audio: label.audio, fromMs: from, toMs: from + lengthMs };
  }
  const at = Math.max(0, (label.atMs || 0) - LEAD_MS);
  const pick = (track) => segments.filter((s) => s.track === track).find((s) => at >= s.startMs && at < s.startMs + (s.durationMs || 0));
  const seg = pick('student') || pick('room') || pick('teacher');
  if (!seg) return null;
  const from = at - seg.startMs;
  return { audio: seg.path, fromMs: from, toMs: Math.min(seg.durationMs || Infinity, from + lengthMs) };
}

export function pseudonyms(uids = []) {
  const map = new Map();
  [...new Set(uids.filter(Boolean))].sort().forEach((uid, i) => map.set(uid, `T-${String.fromCharCode(65 + (i % 26))}${i >= 26 ? Math.floor(i / 26) : ''}`));
  return map;
}

const COLUMNS = ['id', 'recordingId', 'errorKey', 'src', 'label', 'asrText', 'said', 'fix', 'fixText', 'audioCheck', 'unsure', 'audio', 'clipFromMs', 'clipToMs', 'teacher', 'at'];
export function rows(labels = [], segmentsByRecording = {}, teacherOf = new Map()) {
  return labels.map((l) => {
    const words = String(l.asrText || '').split(/\s+/).filter(Boolean).length;
    const clip = clipOf(l, segmentsByRecording[l.recordingId] || [], Math.min(12000, Math.max(5000, LEAD_MS + words * 450 + 1000)));
    return {
      id: l.id, recordingId: l.recordingId, errorKey: l.errorKey, src: l.src, label: l.label, asrText: l.asrText || '',
      said: l.said || '', fix: l.fix || '', fixText: l.fixText || '', audioCheck: l.audioCheck || '', unsure: l.unsure === true,
      audio: clip?.audio || '', clipFromMs: clip ? clip.fromMs : '', clipToMs: clip ? clip.toMs : '', teacher: teacherOf.get(l.teacherUid) || '', at: l.at || '',
    };
  });
}

const cell = (v) => { const s = String(v ?? ''); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const toCsv = (list) => [COLUMNS.join(','), ...list.map((r) => COLUMNS.map((c) => cell(r[c])).join(','))].join('\n') + '\n';
export const toJsonl = (list) => list.map((r) => JSON.stringify(r)).join('\n') + (list.length ? '\n' : '');

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const require = createRequire(path.join(REPO, 'tools', 'lesson-transcriber', 'package.json'));
  const admin = require('firebase-admin');
  if (!admin.apps.length) admin.initializeApp();
  const db = admin.firestore();
  const labels = (await db.collection('speechLabels').get()).docs.map((d) => ({ id: d.id, ...d.data() }))
    .filter((l) => !args.since || String(l.at || '') >= args.since);
  // the lessons of the analysis labels: the first part, and its other parts (analysis.parts) for the joined clock
  const segmentsByRecording = {};
  for (const id of [...new Set(labels.filter((l) => l.src !== 'live').map((l) => l.recordingId))]) {
    const first = await db.doc(`lessonRecordings/${id}`).get();
    if (!first.exists) continue;
    const data = { id, ...first.data() };
    const others = Array.isArray(data.analysis?.parts) ? data.analysis.parts.filter((p) => p !== id) : [];
    const parts = [data];
    for (const pid of others) { const s = await db.doc(`lessonRecordings/${pid}`).get(); if (s.exists) parts.push({ id: pid, ...s.data() }); }
    segmentsByRecording[id] = lessonSegments(parts.map((p) => ({ startedAt: p.startedAt, segments: p.segments, audioDeletedAt: p.audioDeletedAt })));
  }
  const list = rows(labels, segmentsByRecording, pseudonyms(labels.map((l) => l.teacherUid)));
  fs.writeFileSync(args.out, args.csv ? toCsv(list) : toJsonl(list));
  const by = list.reduce((acc, r) => ({ ...acc, [r.label]: (acc[r.label] || 0) + 1 }), {});
  console.log(`${list.length} märgist → ${args.out} (${Object.entries(by).map(([k, v]) => `${k} ${v}`).join(', ')}); heliga ${list.filter((r) => r.audio).length}`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => { console.error(error.message || error); process.exit(1); });
}
