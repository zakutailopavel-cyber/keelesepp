#!/usr/bin/env node
'use strict';
// Real transcript accuracy (ASR audit 2026-12-18): WER/CER per level and per teacher from the teachers' line
// corrections (`transcriptCorrections`), and the false-error rate from „Pole viga” / „Viga” (lessonRecordings
// `errorReview`). READ-ONLY: it never writes to Firestore. Teachers are pseudonyms (T-A, T-B…), no names, no sentences.
//
//   GOOGLE_APPLICATION_CREDENTIALS=~/KeeleSeppTranscriber/service-account.json node accuracy-report.js
//     [--since 2026-11-15]   lessons started on or after this day (default: 60 days back, the audio's lifetime)
//     [--json <file>]        also save the numbers as JSON to a local file (outside the repository)
//
// Run with code from a fresh origin/main. Reads: the corrections (small) + the lessons in the window with only the
// fields the report needs (select).
const fs = require('node:fs');
const { accuracyReport } = require('./accuracy');

function parseArgs(argv) {
  const get = (name) => { const i = argv.indexOf(name); return i >= 0 ? argv[i + 1] : undefined; };
  const since = get('--since') || new Date(Date.now() - 60 * 86400000).toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(since)) throw new Error('--since YYYY-MM-DD');
  if (argv.includes('--write')) throw new Error('accuracy-report.js is read-only: there is nothing to write');
  return { since, json: get('--json') || '' };
}

const fmt = (v) => (v === null || v === undefined ? '—' : `${v} %`);
function table(title, rows) {
  const lines = [`\n${title}`];
  const entries = Object.entries(rows);
  if (!entries.length) return `${lines[0]}\n  (andmeid pole)`;
  for (const [key, b] of entries) lines.push(`  ${key.padEnd(8)} read ${String(b.lines).padStart(4)}  sõnu ${String(b.words).padStart(5)}  WER ${fmt(b.wer).padStart(7)}  CER ${fmt(b.cer).padStart(7)}  muudetud ridu ${b.changedLines}`);
  return lines.join('\n');
}
function printable(report, since) {
  const c = report.corrections; const f = report.falseErrors;
  return [
    `Täpsus alates ${since} (ainult lugemine)`,
    `Parandatud ridu ${c.lines} (${c.lessons} tunnis), sõnu ${c.words}: WER ${fmt(c.wer)}, CER ${fmt(c.cer)}`,
    table('Tase', report.byLevel),
    table('Õpetaja', report.byTeacher),
    table('Kõneleja', report.bySpeaker),
    `\nVead: ${f.errors} vigu ${f.lessons} tunnis (kontrolli ${f.unsure}); „Pole viga” ${f.dismissed}, „Viga” ${f.confirmed}`,
    `  vale vea määr (Pole viga / otsustatud): ${fmt(f.falseRate)} · „Pole viga” kõigist vigadest: ${fmt(f.dismissedShare)}`,
    ...Object.entries(report.falseErrorsByTeacher).map(([k, v]) => `  ${k.padEnd(8)} vigu ${v.errors}, otsustatud ${v.reviewed}, vale ${fmt(v.falseRate)}`),
  ].join('\n');
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  const admin = require('firebase-admin');
  if (!admin.apps.length) admin.initializeApp();
  const db = admin.firestore();
  const recSnap = await db.collection('lessonRecordings').where('startedAt', '>=', args.since)
    .select('teacherUid', 'startedAt', 'errorReview', 'analysis.errors', 'analysis.parts').get();
  const recordings = recSnap.docs.map((d) => ({ id: d.id, ...d.data() }));
  const ids = new Set(recordings.map((r) => r.id));
  const corrSnap = await db.collection('transcriptCorrections').get();
  const corrections = corrSnap.docs.map((d) => d.data()).filter((c) => ids.has(c.recordingId));
  // the errors and their marks live on the lesson's first part (errorReview.js); other parts only add teachers
  const firstParts = recordings.filter((r) => !Array.isArray(r.analysis?.parts) || r.analysis.parts[0] === r.id);
  const report = accuracyReport({ corrections, recordings: firstParts.concat(recordings.filter((r) => !firstParts.includes(r)).map((r) => ({ id: r.id, teacherUid: r.teacherUid }))) });
  console.log(printable(report, args.since));
  if (args.json) fs.writeFileSync(args.json, `${JSON.stringify({ since: args.since, at: new Date().toISOString(), ...report }, null, 2)}\n`);
}

if (require.main === module) main().catch((err) => { console.error(err.message || err); process.exit(1); });

module.exports = { parseArgs, printable };
