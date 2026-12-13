#!/usr/bin/env node
// Methodology v5 „lesson budget” report for the B1 (a2b1), B2 (b1b2) and A2 (a2) course modules (docs/METHODOLOGY_B1_B2_V5.md,
// docs/METHODOLOGY_A2_V5.md,
// gates G1–G13 in crm-v2/src/features/worksheet-generator/admin/course/methodV5.js). Read-only: builds the sheets from the
// module files and prints blocks and minutes per sheet, per lesson, and every v5 violation — so a content agent sees the
// gaps before adding the module to strictModulesV5.json. No network, no writes.
//
//   node tools/course-audit/method-v5.mjs --course b1 --module 1      # B1 module 1 (a2b1-module-01)
//   node tools/course-audit/method-v5.mjs --course b2 --module 17     # B2 module 17 (b1b2-module-17)
//   node tools/course-audit/method-v5.mjs --course a2 --module 1      # A2 module 1 (a2-module-01)
//   node tools/course-audit/method-v5.mjs --course b2                 # every B2 module, counts per gate
//   node tools/course-audit/method-v5.mjs --course b1 --module 1 --gate G1,G3   # only these gates
//   node tools/course-audit/method-v5.mjs --course b1 --module 1 --json
//   node tools/course-audit/method-v5.mjs --course c1                 # C1 süvakursus: backlog vs methodV5BaselineC1.json
//   node tools/course-audit/method-v5.mjs --course c1 --write-baseline # lower the C1 backlog (refused if a module grows)
//   node tools/course-audit/method-v5.mjs --course en                 # English A2+B1: backlog vs methodV5BaselineEn.json
//   node tools/course-audit/method-v5.mjs --course enb2               # English B2: backlog vs methodV5BaselineEnB2.json
//   node tools/course-audit/method-v5.mjs --course en --module en-b1-module-03   # one English module (give the id)
//   node tools/course-audit/method-v5.mjs --course en --write-baseline # lower an English backlog (refused if a module grows)
//   (from crm-v2: npm run course:method-v5 -- --course b1 --module 1)
// c1 (docs/C1_V6_PLAN.md §3) is measured with its own profile V5.c1 (the B2 budget, the Harno C1 lengths, news 2× and
// a debate / lecture 1×) and has a baseline: the count may fall, never rise (methodV5.test.js); no strict list until a
// module is rewritten. English (docs/EN_V6_PLAN.md §4, 2026-12-09) is measured with its own profiles V5.en (A2 + B1
// stages from the lesson id) and V5.enb2 (an upper course, the English state exam's lengths), each with a baseline that
// may only fall: methodV5BaselineEn.json, methodV5BaselineEnB2.json.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = join(ROOT, 'crm-v2/src/features/worksheet-generator/admin/course');
const { COURSE_MODULES } = await import(pathToFileURL(join(SRC, 'registry.js')).href);
const { methodV5Report, formatMethodV5Report } = await import(pathToFileURL(join(SRC, 'methodV5.js')).href);

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const COURSE = arg('--course') || 'b1';
const MODULE = arg('--module');
const GATES = arg('--gate') ? arg('--gate').split(',').map((g) => g.trim().toUpperCase()) : null;
// the courses with a v5 backlog (a baseline that may only fall); A2, B1, B2 modules are strict (strictModulesV5.json)
const BASELINES = { c1: 'methodV5BaselineC1.json', en: 'methodV5BaselineEn.json', enb2: 'methodV5BaselineEnB2.json' };
if (!['b1', 'b2', 'a2', ...Object.keys(BASELINES)].includes(COURSE)) { console.error('--course b1 | b2 | a2 | c1 | en | enb2'); process.exit(1); }

const prefix = { b1: 'a2b1-module-', b2: 'b1b2-module-', a2: 'a2-module-', c1: 'est-c1-module-', en: 'en-', enb2: 'en-b2-module-' }[COURSE];
// English (en) has two stages in one course: --module 3 is ambiguous there, give the id (en-a2-module-03)
const modules = COURSE_MODULES.filter((m) => m.MODULE.course === COURSE && String(m.MODULE.id).startsWith(prefix) && !m.MODULE.supplement
  && (!MODULE || (COURSE !== 'en' && m.MODULE.id === `${prefix}${String(MODULE).padStart(2, '0')}`) || m.MODULE.id === MODULE));
if (!modules.length) { console.error(`no module ${MODULE || ''} in course ${COURSE}`); process.exit(1); }

const reports = modules.map((m) => methodV5Report(m));
// the course backlog (methodV5Baseline*.json): { moduleId: { total, byGate } }
const BASELINE_FILE = BASELINES[COURSE] ? join(SRC, BASELINES[COURSE]) : null;
const BASELINE = BASELINE_FILE ? JSON.parse(readFileSync(BASELINE_FILE, 'utf8')) : {};
if (process.argv.includes('--write-baseline')) {
  if (!BASELINE_FILE) { console.error('--write-baseline: only --course c1 | en | enb2 have a v5 baseline (A2, B1, B2 modules are strict)'); process.exit(1); }
  const grown = reports.filter((r) => BASELINE[r.id] && r.problems.length > BASELINE[r.id].total);
  if (grown.length) { console.error(`not written, the backlog grew: ${grown.map((r) => `${r.id} ${BASELINE[r.id].total} → ${r.problems.length}`).join(', ')}`); process.exit(1); }
  const next = Object.fromEntries(reports.map((r) => [r.id, { total: r.problems.length, byGate: Object.fromEntries(Object.entries(r.byGate).filter(([, n]) => n)) }]));
  writeFileSync(BASELINE_FILE, `${JSON.stringify({ ...BASELINE, ...next }, null, 2)}\n`);
  console.log(`${BASELINES[COURSE]}: ${reports.length} modules written`);
} else if (process.argv.includes('--json')) {
  console.log(JSON.stringify(reports, null, 1));
} else if (modules.length === 1 || MODULE) {
  reports.forEach((r) => console.log(formatMethodV5Report(r, { gates: GATES }).join('\n')));
} else {
  reports.forEach((r) => console.log(`${r.id.padEnd(16)} ${String(r.problems.length).padStart(4)}${BASELINE[r.id] ? ` /${String(BASELINE[r.id].total).padStart(4)}` : ''}  ${Object.entries(r.byGate).map(([g, n]) => `${g}:${n}`).join(' ')}`));
  console.log(`total ${reports.reduce((m, r) => m + r.problems.length, 0)}`);
}
