#!/usr/bin/env node
// Published vs code vs methodology v6 (owner 2026-11-29: „надо следить, чтобы выпущенные курсы всегда совпадали с новой
// методикой”). For every course (courseModules.*.js + the kids and maths programmes), lesson and phase: the sheet built
// from the code (moduleSheets) against the sheet PUBLISHED in Õppevara (curriculumLessons/<id>/worksheets/<phase>
// .publishedWorksheetDoc), without updatedAt / updatedBy / version / status; and the v6 gates (methodV6.js, report mode)
// run on the PUBLISHED sheets as well as on the code. Classes and their tests: crm-v2/src/features/worksheet-generator/
// admin/course/publishedDrift.js. Docs: docs/METHODOLOGY_V6.md §5.
//
// READ-ONLY: reads the collection group `worksheets` (only the fields below) and writes nothing to the database; it never
// publishes. Run from a fresh origin/main worktree after `cd functions && npm ci`:
//
//   GOOGLE_APPLICATION_CREDENTIALS=/path/service-account.json node tools/course-audit/published-drift.mjs
//   … --out report.md | --json | --course a2,b1 | --owner-uid <uid>[,<uid>] | --no-v6
// Default output: ~/.keelesepp-helpers/office/log/published-drift-<date>.md (with --json: JSON to stdout).
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = join(ROOT, 'crm-v2/src/features/worksheet-generator/admin/course');
const LEX = join(ROOT, 'crm-v2/src/features/worksheet-studio/didactics');
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const has = (name) => process.argv.includes(name);
if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) { console.error('GOOGLE_APPLICATION_CREDENTIALS=<service account json> is required (read-only use)'); process.exit(1); }

const load = (p) => import(pathToFileURL(join(SRC, p)).href);
const { moduleSheets, COURSES } = await load('courseSheet.js');
const { COURSE_LOADERS } = await load('courseLoaders.js');
const { KIDS_MODULES } = await load('kids/sheets.js');
const { MATH_MODULES } = await load('math/sheets.js');
const { methodV6Report } = await load('methodV6.js');
const { driftReport, formatDriftMarkdown, OWNER_UIDS, PHASE_IDS, v6PassingLessons } = await load('publishedDrift.js');

const ONLY = arg('--course') ? arg('--course').split(',').map((c) => c.trim()) : null;
const owners = [...OWNER_UIDS, ...(arg('--owner-uid') ? arg('--owner-uid').split(',').map((u) => u.trim()) : [])];

// every course in code: the loaders (courseModules.<course>.js) + the children's groups and maths (not in COURSE_MODULES)
const loaded = [];
for (const [key, loader] of Object.entries(COURSE_LOADERS)) loaded.push({ key, mods: (await loader()).MODULES });
loaded.push({ key: 'kids', mods: KIDS_MODULES }, { key: 'math', mods: MATH_MODULES });
const courses = loaded.filter((c) => c.mods.length && (!ONLY || ONLY.includes(c.key))).map((c) => ({
  key: c.key, label: `${c.key} · ${COURSES[c.key]?.name || c.key}`, mods: c.mods,
  modules: c.mods.map((m) => ({ id: m.MODULE.id, lessons: moduleSheets(m) })),
}));

// Õppevara: the published phase sheets, read-only, only the fields the comparison needs
const admin = createRequire(join(ROOT, 'functions/package.json'))('firebase-admin');
admin.initializeApp();
const db = admin.firestore();
const FIELDS = ['publishedWorksheetDoc', 'publishedWorksheetDocVersion', 'worksheetDocVersion', 'worksheetDocStatus', 'updatedBy', 'worksheetDoc.updatedBy'];
const records = new Map();
let read = 0;
let last = null;
for (;;) {
  let q = db.collectionGroup('worksheets').orderBy(admin.firestore.FieldPath.documentId()).select(...FIELDS).limit(200);
  if (last) q = q.startAfter(last);
  const snap = await q.get();
  if (snap.empty) break;
  for (const d of snap.docs) {
    read += 1;
    const lesson = d.ref.parent.parent;
    if (!lesson || lesson.parent.id !== 'curriculumLessons' || !PHASE_IDS.includes(d.id)) continue;
    records.set(`${lesson.id}/${d.id}`, d.data());
  }
  last = snap.docs[snap.docs.length - 1];
}

// v6 in report mode on both sides, for the courses method-v6.mjs measures (same module filter and lexis)
const V6_PREFIX = { a2: 'a2-module-', b1: 'a2b1-module-', b2: 'b1b2-module-', c1: 'est-c1-module-', en: 'en-', enb2: 'en-b2-module-' };
const forms = Object.fromEntries(['A1', 'A2', 'B1', 'B2', 'C1']
  .map((l) => [l, new Set(String(JSON.parse(readFileSync(join(LEX, `levelForms.${l}.json`), 'utf8')).forms || '').split('\n'))]));
const v6 = {};
const notes = [];
if (!has('--no-v6')) {
  for (const c of courses.filter((x) => V6_PREFIX[x.key])) {
    const r = { code: new Set(), codeIds: new Set(), published: new Set(), publishedIds: new Set() };
    const lexis = ['en', 'enb2'].includes(c.key) ? null : forms;
    for (const mod of c.mods.filter((m) => m.MODULE.course === c.key && String(m.MODULE.id).startsWith(V6_PREFIX[c.key]) && !m.MODULE.supplement)) {
      const codeSheets = moduleSheets(mod);
      const code = methodV6Report(mod, { forms: lexis, sheets: codeSheets });
      code.lessons.forEach((l) => r.codeIds.add(l.id));
      v6PassingLessons(code).forEach((id) => r.code.add(id));
      // the published sheets of the same lessons (a lesson with no published sheet is not measured)
      const pub = Object.fromEntries(Object.entries(codeSheets).map(([id, phases]) => [id, Object.fromEntries(Object.keys(phases)
        .map((p) => [p, records.get(`${id}/${p}`)?.publishedWorksheetDoc]).filter(([, d]) => d?.blocks))]).filter(([, phases]) => Object.keys(phases).length));
      if (!Object.keys(pub).length) continue;
      try {
        const published = methodV6Report(mod, { forms: lexis, sheets: pub });
        published.lessons.forEach((l) => r.publishedIds.add(l.id));
        v6PassingLessons(published).forEach((id) => r.published.add(id));
      } catch (cause) { notes.push(`${mod.MODULE.id}: v6 по опубликованным не посчитан (${cause.message})`); }
    }
    v6[c.key] = r;
  }
}

const report = driftReport({ courses, records, owners, v6 });
let commit = '';
try { commit = execFileSync('git', ['-C', ROOT, 'rev-parse', '--short', 'HEAD'], { encoding: 'utf8' }).trim(); } catch { /* no git */ }
const date = new Date().toISOString().slice(0, 10);
if (has('--json')) {
  const plain = { date, commit, read, courses: report.courses.map((c) => ({ ...c, v6: c.v6 && Object.fromEntries(Object.entries(c.v6).map(([k, s]) => [k, [...s]])) })) };
  console.log(JSON.stringify(plain, null, 1));
  process.exit(0);
}
const text = formatDriftMarkdown(report, { date, commit, read, notes });
const OUT = arg('--out') || join(homedir(), '.keelesepp-helpers/office/log', `published-drift-${date}.md`);
mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, `${text}\n`);
console.log(text.split('\n').slice(0, 24).join('\n'));
console.log(`\n${OUT}: ${report.courses.reduce((n, c) => n + c.counts.lessons, 0)} lessons in ${report.courses.length} courses, ${read} worksheet records read`);
process.exit(0);
