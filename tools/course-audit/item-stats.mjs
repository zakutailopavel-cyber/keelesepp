#!/usr/bin/env node
// Item statistics from the learners' answers (methodist audit 2026-11-29, idea „З”): per lesson, sheet, task and item
// the share of right answers, the number of answers and the frequent wrong answers, with flags (≥ 95 % or ≤ 20 % right
// at ≥ 5 answers; a key that rejects a frequent answer). The logic and its tests:
// crm-v2/src/features/worksheet-studio/engine/itemStats.js.
//
// READ-ONLY: reads the collection `worksheetAssignments` (only the fields below, never names) and writes nothing to the
// database. The report holds counts and course text only; a learner's answer appears only when several learners gave it.
// Run from a fresh origin/main worktree after `cd crm-v2 && npm ci` and `cd functions && npm ci`:
//
//   GOOGLE_APPLICATION_CREDENTIALS=/path/service-account.json node tools/course-audit/item-stats.mjs --out report.md
//   … --min 5 --level B1 --lesson b1-0 --json
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const has = (name) => process.argv.includes(name);
const OUT = arg('--out');
const LEVEL = arg('--level');
const LESSON = arg('--lesson');
const MIN = arg('--min') ? Number(arg('--min')) : undefined;
if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) { console.error('GOOGLE_APPLICATION_CREDENTIALS=<service account json> is required (read-only use)'); process.exit(1); }

// the sheet engine has JSX blocks: bundle itemStats.js for node with the app's own esbuild (no network)
const requireApp = createRequire(join(ROOT, 'crm-v2/package.json'));
const esbuild = requireApp('esbuild');
const dir = mkdtempSync(join(tmpdir(), 'item-stats-'));
const bundle = join(dir, 'itemStats.mjs');
await esbuild.build({
  entryPoints: [join(ROOT, 'crm-v2/src/features/worksheet-studio/engine/itemStats.js')],
  bundle: true, platform: 'node', format: 'esm', outfile: bundle, jsx: 'automatic', logLevel: 'error',
  loader: { '.js': 'jsx', '.css': 'empty', '.png': 'empty', '.jpg': 'empty', '.svg': 'empty', '.webp': 'empty' },
  define: { 'import.meta.env': '{}' },
  banner: { js: "import { createRequire as __cr } from 'node:module'; const require = __cr(import.meta.url);" },
});
const { aggregateItemStats, formatItemStatsMarkdown, ITEM_STATS_DEFAULTS } = await import(pathToFileURL(bundle).href);
rmSync(dir, { recursive: true, force: true });

const admin = createRequire(join(ROOT, 'functions/package.json'))('firebase-admin');
admin.initializeApp();
const db = admin.firestore();
const FIELDS = ['lessonId', 'lessonTitle', 'phase', 'level', 'studentId', 'worksheetDoc', 'answers', 'privateWorksheetId'];

const records = [];
let read = 0;
let last = null;
for (;;) {
  let q = db.collection('worksheetAssignments').orderBy(admin.firestore.FieldPath.documentId()).select(...FIELDS).limit(300);
  if (last) q = q.startAfter(last);
  const snap = await q.get();
  if (snap.empty) break;
  for (const d of snap.docs) {
    read += 1;
    const x = d.data();
    // a personal sheet (privateWorksheetId) or one without a course lesson is no course item; an old-format sheet has no worksheetDoc
    if (x.privateWorksheetId || !x.lessonId || !x.worksheetDoc?.blocks?.length || !x.answers || !Object.keys(x.answers).length) continue;
    if (LEVEL && String(x.level || '').toUpperCase() !== LEVEL.toUpperCase()) continue;
    if (LESSON && !String(x.lessonId).startsWith(LESSON)) continue;
    records.push({ lessonId: x.lessonId, title: x.lessonTitle || '', phase: x.phase || '', level: x.level || x.worksheetDoc?.meta?.level || '', student: x.studentId || '', doc: x.worksheetDoc, answers: x.answers });
  }
  last = snap.docs[snap.docs.length - 1];
}

const options = MIN ? { ...ITEM_STATS_DEFAULTS, minAnswers: MIN } : ITEM_STATS_DEFAULTS;
const report = aggregateItemStats(records, options);
let commit = '';
try { commit = execFileSync('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { /* no git */ }
const used = records.length - report.skipped;
const text = has('--json')
  ? JSON.stringify({ read, used, ...report }, null, 1)
  : formatItemStatsMarkdown(report, { date: new Date().toISOString().slice(0, 10), commit, read, used, skipped: read - used, options });
if (OUT) { writeFileSync(OUT, `${text}\n`); console.log(`${OUT}: ${report.items.length} items, ${report.items.filter((it) => it.flags.length).length} flagged, ${report.lessons.length} sheets, ${used} of ${read} assignments`); } else console.log(text);
process.exit(0);
