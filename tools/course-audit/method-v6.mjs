#!/usr/bin/env node
// Methodology v6 report for the A2 (a2), B1 (a2b1) and B2 (b1b2) course modules (docs/METHODOLOGY_V6.md, gates G14–G25
// in crm-v2/src/features/worksheet-generator/admin/course/methodV6.js). Read-only unless --write-baseline: builds the
// sheets from the module files and prints every v6 violation — the retrofit backlog of a module rewritten under v5, or
// the gaps of a new module before it is added to strictModulesV6.json. A v6 module must also pass v5 (method-v5.mjs).
// No network.
//
//   node tools/course-audit/method-v6.mjs --course b1 --module 13     # one module, every violation
//   node tools/course-audit/method-v6.mjs --course b2                 # every module of the course: retrofit count per gate
//   node tools/course-audit/method-v6.mjs --course a2 --module 4 --gate G14,G15
//   node tools/course-audit/method-v6.mjs --retrofit                  # the v5-rewritten modules vs methodV6Baseline.json
//   node tools/course-audit/method-v6.mjs --retrofit --write-baseline # rewrite methodV6Baseline.json (only to lower it)
//   node tools/course-audit/method-v6.mjs --course c1                 # C1 süvakursus: backlog vs methodV6Baseline.json
//   node tools/course-audit/method-v6.mjs --course c1 --write-baseline # lower the C1 backlog (refused if a module grows)
//   node tools/course-audit/method-v6.mjs --course en                 # English A2+B1: backlog vs methodV6Baseline.json
//   node tools/course-audit/method-v6.mjs --course en --module en-b1-module-03   # one English module (give the id)
//   node tools/course-audit/method-v6.mjs --course enb2               # English B2: backlog vs methodV6Baseline.json
//   node tools/course-audit/method-v6.mjs --course enb2 --write-baseline # lower the English B2 backlog (refused if a module grows)
//   node tools/course-audit/method-v6.mjs ... --json | --no-lexis
// c1 (docs/C1_V6_PLAN.md, 2026-12-08) is measured as an upper course with the EKI profile A1–C1 (G22) and has a baseline:
// the count may fall, never rise (methodV6.test.js); no strict list until a module is rewritten. en / enb2 (methodist
// audit 2026-11-29): enb2 has a baseline since docs/EN_V6_PLAN.md (2026-12-09), en since the „EN gates” PR (EN_V6_PLAN §4,
// 2026-12-09, English rules in methodV6.js): the count may fall, never rise. English has no Estonian lexical profile
// (no G22-lexis).
//   (from crm-v2: npm run course:method-v6 -- --course b1 --module 13)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const SRC = join(ROOT, 'crm-v2/src/features/worksheet-generator/admin/course');
const LEX = join(ROOT, 'crm-v2/src/features/worksheet-studio/didactics');
const { COURSE_MODULES } = await import(pathToFileURL(join(SRC, 'registry.js')).href);
const { methodV6Report, formatMethodV6Report } = await import(pathToFileURL(join(SRC, 'methodV6.js')).href);

const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const has = (name) => process.argv.includes(name);
const COURSE = arg('--course');
const MODULE = arg('--module');
const GATES = arg('--gate') ? arg('--gate').split(',').map((g) => g.trim().toUpperCase()) : null;
const BASELINE_FILE = join(SRC, 'methodV6Baseline.json');
const STRICT_V5 = JSON.parse(readFileSync(join(SRC, 'strictModulesV5.json'), 'utf8'));
const BASELINE = JSON.parse(readFileSync(BASELINE_FILE, 'utf8'));

// the EKI level word forms (levelForms.*.json, {"forms": "a\nb\n…"}) for the lexical profile G22
const forms = has('--no-lexis') || ['en', 'enb2'].includes(COURSE) ? null : Object.fromEntries(['A1', 'A2', 'B1', 'B2', 'C1']
  .map((l) => [l, new Set(String(JSON.parse(readFileSync(join(LEX, `levelForms.${l}.json`), 'utf8')).forms || '').split('\n'))]));

const prefix = { b1: 'a2b1-module-', b2: 'b1b2-module-', a2: 'a2-module-', c1: 'est-c1-module-', en: 'en-', enb2: 'en-b2-module-' };
// no course is report only any more (en joined the baselines with the „EN gates” PR, docs/EN_V6_PLAN.md §4)
const REPORT_ONLY = [];
const COURSES = [...['a2', 'b1', 'b2', 'c1', 'en', 'enb2'], ...REPORT_ONLY];
const reportOnly = REPORT_ONLY.includes(COURSE);
if (reportOnly && has('--write-baseline')) { console.error(`--course ${COURSE} is report only: no baseline is written`); process.exit(1); }
let modules;
if (has('--retrofit')) {
  const ids = ['a2', 'b1', 'b2'].flatMap((c) => STRICT_V5[c] || []);
  modules = COURSE_MODULES.filter((m) => ids.includes(m.MODULE.id));
} else {
  if (!COURSES.includes(COURSE)) { console.error(`--course ${COURSES.join(' | ')} (or --retrofit)`); process.exit(1); }
  // English (en) has two stages in one course: --module 3 is ambiguous there, give the id (en-a2-module-03)
  modules = COURSE_MODULES.filter((m) => m.MODULE.course === COURSE && String(m.MODULE.id).startsWith(prefix[COURSE]) && !m.MODULE.supplement
    && (!MODULE || m.MODULE.id === MODULE || (COURSE !== 'en' && m.MODULE.id === `${prefix[COURSE]}${String(MODULE).padStart(2, '0')}`)));
}
if (!modules.length) { console.error(`no module ${MODULE || ''} in course ${COURSE || ''}`); process.exit(1); }

const reports = modules.map((m) => methodV6Report(m, { forms }));
if (reportOnly && !has('--json')) console.log(`${COURSE}: report only (no baseline, not a CI gate)`);
if (has('--write-baseline')) {
  if (has('--no-lexis')) { console.error('--write-baseline needs the lexical profile (no --no-lexis)'); process.exit(1); }
  // a course baseline (c1) only falls: a module that grows is fixed, not written down
  const grown = has('--retrofit') ? [] : reports.filter((r) => BASELINE[r.id] && r.total > BASELINE[r.id].total);
  if (grown.length) { console.error(`not written, the backlog grew: ${grown.map((r) => `${r.id} ${BASELINE[r.id].total} → ${r.total}`).join(', ')}`); process.exit(1); }
  const next = Object.fromEntries(reports.map((r) => [r.id, { total: r.total, byGate: Object.fromEntries(Object.entries(r.byGate).filter(([, n]) => n)) }]));
  writeFileSync(BASELINE_FILE, `${JSON.stringify({ ...BASELINE, ...next }, null, 2)}\n`);
  console.log(`methodV6Baseline.json: ${reports.length} modules written`);
} else if (has('--json')) {
  console.log(JSON.stringify(reports, null, 1));
} else if (MODULE) {
  reports.forEach((r) => console.log(formatMethodV6Report(r, { gates: GATES, baseline: BASELINE[r.id]?.total ?? null }).join('\n')));
} else {
  reports.forEach((r) => console.log(`${r.id.padEnd(16)} ${String(r.total).padStart(4)}${BASELINE[r.id] ? ` /${String(BASELINE[r.id].total).padStart(4)}` : '      '}  ${Object.entries(r.byGate).filter(([, n]) => n).map(([g, n]) => `${g}:${n}`).join(' ')}`));
  console.log(`total ${reports.reduce((m, r) => m + r.total, 0)}`);
}
