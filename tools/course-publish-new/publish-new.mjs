#!/usr/bin/env node
// Create-only install of a course's NEW lessons into Õppevara (curriculumLessons), built from the code on origin/main.
// For lessons that are not in production yet — the same writes as tools/kaanded-publish/publish.mjs (seed + „Avalda tund”):
//   curriculumLessons/<id>                     the course's curriculum record (+ createdAt / createdBy / updatedAt and the
//                                              worksheetPhases summary of every published sheet)
//   curriculumLessons/<id>/worksheets/<phase>  sheet record v1, worksheetDoc = publishedWorksheetDoc (status 'published')
//   worksheetVersions/<id>_<phase>_studio_v1   the version record
// One lesson = one atomic batch of create() calls: if any of these documents exists, Firestore refuses the whole lesson
// and nothing of it is written. A lesson already in production is never touched (it is listed as SKIP); updating
// published sheets is a different job (republish as the next version, like „Avalda tund” on an existing sheet).
// The sheets are built and validated with the app's own code (vite SSR: courseSheet.moduleSheets,
// worksheetDocs.validateWorksheetDoc, lessonWorksheets.phaseSummary), the lesson records with the course's curriculum
// file — the same records the course's tests check.
//
// Run from a clean origin/main worktree (crm-v2 with node_modules). Production write = the owner's yes:
//   export GOOGLE_APPLICATION_CREDENTIALS=$HOME/KeeleSeppTranscriber/service-account.json
//   export FIREBASE_ADMIN=$HOME/KeeleSeppTranscriber/app/node_modules/firebase-admin   # if firebase-admin is not resolvable
//   node tools/course-publish-new/publish-new.mjs enb2 --build-only          # no Firestore: build + validate
//   node tools/course-publish-new/publish-new.mjs enb2                       # dry run: reads production, writes nothing
//   node tools/course-publish-new/publish-new.mjs enb2 en-b2-006 en-b2-007   # only these lessons (default: every new one)
//   node tools/course-publish-new/publish-new.mjs enb2 --write               # create the new lessons, then verify
//   node tools/course-publish-new/publish-new.mjs enb2 --verify              # read-only: every built lesson is in Õppevara
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CRM = path.resolve(HERE, '../../crm-v2');
const USER = { uid: '2ai5mVQCmjSGjsy7t53JrqKgZdX2', displayName: 'Pavel Zakutailo' };

// a course this tool can install: its modules (sheets) and its curriculum records (Õppevara lesson cards).
// Another course = one line here, when its curriculum file builds records for exactly the built lessons.
const COURSES = {
  enb2: {
    modules: 'src/features/worksheet-generator/admin/course/courseModules.enb2.js',
    records: ['src/features/curriculum/enB2Curriculum.js', 'enB2CurriculumRecords'],
    level: 'English B2',
  },
};

const args = process.argv.slice(2);
const COURSE = args.find((a) => !a.startsWith('--'));
const ONLY = args.filter((a) => !a.startsWith('--') && a !== COURSE);
const MODE = args.includes('--write') ? 'write' : args.includes('--verify') ? 'verify' : args.includes('--build-only') ? 'build-only' : 'dry-run';
const course = COURSES[COURSE];
if (!course) throw new Error(`usage: publish-new.mjs <${Object.keys(COURSES).join('|')}> [lessonId …] [--build-only|--verify|--write]`);
if (MODE !== 'build-only' && !process.env.GOOGLE_APPLICATION_CREDENTIALS) throw new Error('GOOGLE_APPLICATION_CREDENTIALS is not set');

// ---------- the app's own code through vite SSR ----------
const { createServer } = await import(path.join(CRM, 'node_modules/vite/dist/node/index.js'));
const vite = await createServer({ root: CRM, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
const load = (file) => vite.ssrLoadModule(path.join(CRM, file));
const { PHASES, moduleSheets } = await load('src/features/worksheet-generator/admin/course/courseSheet.js');
const { MODULES } = await load(course.modules);
const recordsFn = (await load(course.records[0]))[course.records[1]];
const { validateWorksheetDoc } = await load('src/services/firebase/worksheetDocs.js');
const { phaseSummary, LESSON_WORKSHEET_SCHEMA } = await load('src/services/firebase/lessonWorksheets.js');
await vite.close();

const clean = (value) => JSON.parse(JSON.stringify(value));
// CourseProductionPage sheetLabel: the course's own sheet name or the phase's default
const sheetLabel = (doc, phase) => doc?.meta?.phaseLabel || doc?.meta?.displayLabel || PHASES[phase]?.label || 'Õpik';

// built sheets per lesson, and the records; the two must describe the same lessons
const sheets = Object.assign({}, ...MODULES.map((mod) => moduleSheets(mod)));
const records = recordsFn();
const recordIds = records.map((r) => r.id);
const sheetIds = Object.keys(sheets);
const noSheets = recordIds.filter((id) => !Object.keys(sheets[id] || {}).length);
const noRecord = sheetIds.filter((id) => !recordIds.includes(id));
if (noSheets.length || noRecord.length) throw new Error(`records and sheets differ — records without sheets: ${noSheets.join(', ') || '—'}; sheets without a record: ${noRecord.join(', ') || '—'}`);
const unknown = ONLY.filter((id) => !recordIds.includes(id));
if (unknown.length) throw new Error(`not lessons of ${COURSE}: ${unknown.join(', ')}`);
for (const r of records) {
  if (r.level !== course.level) throw new Error(`${r.id}: level „${r.level}”, expected „${course.level}”`);
  for (const doc of Object.values(sheets[r.id])) validateWorksheetDoc(doc);
}
const chosen = records.filter((r) => !ONLY.length || ONLY.includes(r.id));

if (MODE === 'build-only') {
  for (const r of chosen) console.log(`${r.id} #${r.order} m${r.roadmapModuleNumber} „${r.title}” · ${Object.entries(sheets[r.id]).map(([p, d]) => `${p} ${d.blocks.length} bl`).join(' · ')}`);
  console.log(`${chosen.length} lessons, sheets valid`);
  process.exit();
}

const require = createRequire(import.meta.url);
const admin = require(process.env.FIREBASE_ADMIN || 'firebase-admin');
admin.initializeApp({ credential: admin.credential.applicationDefault() });
const db = admin.firestore();
console.log(`course ${COURSE} · mode ${MODE} · ${chosen.length} lessons in code`);

// persist() of lessonWorksheets.js for a sheet that does not exist yet (current = null), status 'published'
function sheetWrite(lessonId, phase, worksheetDoc, now) {
  const version = 1;
  const storedDoc = clean({ ...worksheetDoc, updatedAt: now, updatedBy: USER.uid, version, status: 'published' });
  const record = {
    schema: LESSON_WORKSHEET_SCHEMA, lessonId, worksheetId: phase, role: phase, slot: PHASES[phase].slot,
    displayLabel: String(sheetLabel(worksheetDoc, phase) || storedDoc.meta?.title || '').trim(),
    title: String(storedDoc.meta?.title || '').trim(),
    source: 'manual',
    worksheetDoc: storedDoc, worksheetDocStatus: 'published', worksheetDocVersion: version, worksheetDocUpdatedAt: now,
    createdAt: now, createdBy: USER.uid, updatedAt: now, updatedBy: USER.uid,
    publishedWorksheetDoc: storedDoc, publishedWorksheetDocVersion: version, publishedWorksheetDocUpdatedAt: now,
  };
  const versionDoc = {
    lessonId, worksheetId: phase, role: phase, version, status: 'published', worksheetDoc: storedDoc, title: record.title,
    createdAt: now, createdBy: USER.uid, createdByName: USER.displayName, source: 'lesson-worksheet-v1',
  };
  return { record, versionId: `${lessonId}_${phase}_studio_v${version}`, versionDoc };
}

// what of this lesson is already in production (any → the lesson is skipped)
async function existing(id) {
  const found = [];
  if ((await db.doc(`curriculumLessons/${id}`).get()).exists) found.push('lesson');
  for (const phase of Object.keys(sheets[id])) {
    if ((await db.doc(`curriculumLessons/${id}/worksheets/${phase}`).get()).exists) found.push(`worksheets/${phase}`);
    if ((await db.doc(`worksheetVersions/${id}_${phase}_studio_v1`).get()).exists) found.push(`worksheetVersions ${phase} v1`);
  }
  return found;
}

// read-only: every built lesson (or the chosen ones) is in Õppevara with its published sheets, in course order
async function verify() {
  let ok = true;
  for (const r of chosen) {
    const snap = await db.doc(`curriculumLessons/${r.id}`).get();
    const d = snap.data() || {};
    const fields = snap.exists && d.level === r.level && d.curriculumId === r.curriculumId && d.order === r.order && d.roadmapModuleNumber === r.roadmapModuleNumber;
    const line = [`${r.id} ${snap.exists ? (fields ? 'lesson ok' : 'LESSON FIELDS DIFFER') : 'LESSON MISSING'} #${d.order ?? '—'} m${d.roadmapModuleNumber ?? '—'} „${d.title ?? ''}”`];
    ok = ok && fields;
    for (const [phase, doc] of Object.entries(sheets[r.id])) {
      const s = (await db.doc(`curriculumLessons/${r.id}/worksheets/${phase}`).get()).data() || {};
      const good = s.worksheetDocStatus === 'published' && (s.publishedWorksheetDoc?.blocks?.length || 0) > 0 && d.worksheetPhases?.[phase]?.status === 'published';
      ok = ok && good;
      line.push(`${phase} ${good ? 'ok' : 'BAD'} v${s.publishedWorksheetDocVersion || 0} ${s.publishedWorksheetDoc?.blocks?.length || 0}/${doc.blocks.length} bl`);
    }
    console.log(line.join(' · '));
  }
  // the course as Õppevara lists it: every lesson of the level, by module and lesson number
  const all = await db.collection('curriculumLessons').where('level', '==', course.level).select('order', 'roadmapModuleNumber', 'roadmapLessonNumber', 'title').get();
  const listed = all.docs.map((x) => ({ id: x.id, ...x.data() })).sort((a, b) => (a.roadmapModuleNumber - b.roadmapModuleNumber) || ((a.roadmapLessonNumber || a.order) - (b.roadmapLessonNumber || b.order)));
  const inOrder = listed.every((x, i) => i === 0 || (x.order > listed[i - 1].order));
  console.log(`Õppevara „${course.level}”: ${listed.length} lessons · ${listed.map((x) => x.id).join(' ')} · order ${inOrder ? 'ok' : 'NOT ASCENDING'}`);
  ok = ok && inOrder;
  console.log(ok ? 'VERIFY OK' : 'VERIFY FAILED');
  if (!ok) process.exitCode = 1;
}

if (MODE === 'verify') { await verify(); process.exit(); }

const plan = [];
for (const r of chosen) {
  const found = await existing(r.id);
  plan.push(found.length ? { r, skip: `already in production (${found.join(', ')}) — not touched` } : { r });
}
console.log('\nCREATE (create-only, one batch per lesson):');
for (const { r, skip } of plan) {
  if (skip) { console.log(`  SKIP ${r.id}: ${skip}`); continue; }
  console.log(`  curriculumLessons/${r.id} #${r.order} · m${r.roadmapModuleNumber} ${r.roadmapModuleTitle} · „${r.title}” · ${r.roadmapKind} · ${r.levelStage}`);
  for (const [phase, doc] of Object.entries(sheets[r.id])) console.log(`    worksheets/${phase} „${sheetLabel(doc, phase)}” slot ${PHASES[phase].slot} · ${doc.blocks.length} blocks · ${Math.round(Buffer.byteLength(JSON.stringify(doc)) / 1024)} kB · + worksheetVersions/${r.id}_${phase}_studio_v1`);
}
const todo = plan.filter((p) => !p.skip);
console.log(`\nto create ${todo.length} · skipped ${plan.length - todo.length} · by ${USER.displayName}`);
if (MODE !== 'write') { console.log('dry run: nothing written.'); process.exit(); }

for (const { r } of todo) {
  const now = new Date().toISOString();
  const batch = db.batch();
  const worksheetPhases = {};
  for (const [phase, doc] of Object.entries(sheets[r.id])) {
    const { record, versionId, versionDoc } = sheetWrite(r.id, phase, doc, now);
    batch.create(db.doc(`curriculumLessons/${r.id}/worksheets/${phase}`), record);
    batch.create(db.doc(`worksheetVersions/${versionId}`), versionDoc);
    worksheetPhases[phase] = phaseSummary(record);
  }
  batch.create(db.doc(`curriculumLessons/${r.id}`), clean({ ...r, createdAt: now, createdBy: USER.uid, updatedAt: now, worksheetPhases }));
  await batch.commit();
  console.log(`created ${r.id} + ${Object.keys(worksheetPhases).join(', ')} v1`);
}
await verify();
process.exit();
