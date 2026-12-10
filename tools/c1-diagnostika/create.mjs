#!/usr/bin/env node
// One-off (owner 2026-12-10): the library sheet „C1 diagnostika · kirjutamine” and its assignment to one card.
// Text: the owner's C1 writing diagnostic (ülesanne 1 ametlik kiri 150–180 sõna / 40 min, ülesanne 2 arutlev kirjand
// 250–300 sõna / 50 min, 90 min in all). The teacher's grading notes („Õpetajale”) are NOT on the sheet: a sheet's
// every field is copied into the learner's assignment, so there is no place on it that a learner cannot read.
//
// What it writes is exactly what the app writes:
//   1) the sheet — worksheetDocsService.save({ lessonId: '', status: 'published' }) (Studio „Avalda” of a new sheet):
//      curriculumLessons/<auto id> (created), worksheetVersions/<id>_studio_v1, activityLog worksheet_doc.created;
//   2) the assignment — libraryService.assign() in worksheet mode for one student: worksheetAssignments/<auto id>
//      and activityLog learning_material.assigned.
// The block fields `minutes` (Soovituslik aeg) and the sheet's `meta.minutes` are read by Ajaarvestus (PR 1692); before
// that is released they are plain data the player ignores.
// Safety: create-only (Firestore create()), nothing is updated or deleted. A sheet with the same title already in
// curriculumLessons stops the run, so a second run cannot make a copy.
//
//   GOOGLE_APPLICATION_CREDENTIALS=… FIREBASE_ADMIN=…/node_modules/firebase-admin node tools/c1-diagnostika/create.mjs            # dry run
//   … node tools/c1-diagnostika/create.mjs --write
//   … node tools/c1-diagnostika/create.mjs --verify      # read-only: the sheet and the card's assignment
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const CRM = path.resolve(HERE, '../../crm-v2');
const MODE = process.argv.includes('--write') ? 'write' : process.argv.includes('--verify') ? 'verify' : process.argv.includes('--build-only') ? 'build-only' : 'dry-run';
const USER = { uid: '2ai5mVQCmjSGjsy7t53JrqKgZdX2', displayName: 'Pavel Zakutailo', roles: [] };
const STUDENT_ID = 'self_5NJ27OT29YRzZdqVCnjZj411Mck1'; // the owner's own test card
const TITLE = 'C1 diagnostika · kirjutamine';

const { createServer } = await import(path.join(CRM, 'node_modules/vite/dist/node/index.js'));
const vite = await createServer({ root: CRM, configFile: false, logLevel: 'error', server: { middlewareMode: true, hmr: false }, appType: 'custom', optimizeDeps: { noDiscovery: true, include: [] } });
const load = (file) => vite.ssrLoadModule(path.join(CRM, file));
const { newDocument, SCHEMA } = await load('src/features/worksheet-studio/engine/schema.js');
const { BLOCKS } = await load('src/features/worksheet-studio/engine/registry.js');
const { validateWorksheetDoc } = await load('src/services/firebase/worksheetDocs.js');
const { buildLibraryItems } = await load('src/features/library/libraryModel.js');
const { hasTranslatableContent } = await load('src/features/curriculum/translationLanguage.js');
await vite.close();

const clean = (value) => JSON.parse(JSON.stringify(value));
const block = (id, type, data) => ({ id, type, width: BLOCKS[type].width || 'full', tone: BLOCKS[type].tone || 'white', data: { ...BLOCKS[type].create(), ...data } });

export function diagnosticDoc() {
  const doc = newDocument();
  doc.meta = {
    ...doc.meta,
    title: TITLE,
    subtitle: 'Ametlik kiri ja arutlev kirjand · 90 minutit',
    level: 'C1',
    subject: 'Eesti keel',
    module: 'Diagnostika',
    canDo: 'Kirjutan ametliku kirja ja arutleva kirjandi.',
    minutes: 90,
  };
  doc.blocks = [
    block('c1k_intro', 'text', {
      heading: 'Aeg kokku: 90 minutit',
      text: '**Sõnaraamatut, tõlkeprogrammi ega tehisintellekti ei kasuta.**\n\nKirjuta käsitsi või arvutis ühe korraga, ilma pausideta. Pärast lõpetamist märgi üles, mitu minutit kulus kummalegi ülesandele.',
    }),
    block('c1k_kiri', 'examwriting', {
      title: 'Ametlik kiri',
      instruction: 'Kirjuta linnavalitsusele ametlik kiri (umbes 40 minutit, 150–180 sõna).',
      genre: '',
      situation: 'Sinu kodulinna omavalitsus plaanib sulgeda õhtused avatud kursused (keeled, arvutiõpe, käsitöö) kohalikus kultuurimajas, et kokku hoida raha. Sa oled neid kursusi ise külastanud.\n\nKirjuta linnavalitsusele ametlik kiri, milles',
      points: [
        'tutvustad end ja oma seost kursustega;',
        'selgitad, miks kursused on kogukonnale olulised (vähemalt kaks põhjust);',
        'pakud välja vähemalt ühe lahenduse, kuidas raha kokku hoida ilma kursusi sulgemata;',
        'palud vastust ja märgid, mida ootad.',
        'Jälgi ametliku kirja vormi: pöördumine, selge liigendus, viisakas lõpetus.',
      ].join('\n'),
      questions: '', opening: '', closing: '',
      minWords: 150, maxWords: 180, lines: 14, minutes: 40,
    }),
    block('c1k_kirjand', 'examwriting', {
      title: 'Arutlev kirjand',
      instruction: '„Kas kaugtöö teeb ühiskonna tugevamaks või nõrgemaks?” Arutle teema üle (umbes 50 minutit, 250–300 sõna).',
      genre: 'arutlus',
      situation: 'Kirjandis peab olema',
      points: [
        'sissejuhatus, mis seab probleemi;',
        'vähemalt kaks argumenti ühe poole kohta ja üks vastuargument;',
        'näited (oma kogemus, Eesti elu, töömaailm);',
        'kokkuvõte, kus on sinu selge seisukoht.',
        'Kasuta seostavaid väljendeid (*esiteks, teisalt, seetõttu, vaatamata sellele, et; seega*) ja väldi kordusi.',
      ].join('\n'),
      questions: '', opening: '', closing: '',
      minWords: 250, maxWords: 300, lines: 22, minutes: 50,
    }),
  ];
  return doc;
}

const document = diagnosticDoc();
validateWorksheetDoc(document);
if (MODE === 'build-only') { console.log(JSON.stringify(document, null, 2)); process.exit(); }

if (!process.env.GOOGLE_APPLICATION_CREDENTIALS) throw new Error('GOOGLE_APPLICATION_CREDENTIALS is not set');
const admin = createRequire(import.meta.url)(process.env.FIREBASE_ADMIN || 'firebase-admin');
admin.initializeApp({ credential: admin.credential.applicationDefault() });
const db = admin.firestore();
console.log(`project ${admin.app().options.projectId || process.env.GCLOUD_PROJECT || '(from credentials)'} · mode ${MODE}`);

const same = await db.collection('curriculumLessons').where('title', '==', TITLE).get();
const studentSnap = await db.doc(`students/${STUDENT_ID}`).get();
if (!studentSnap.exists) throw new Error(`students/${STUDENT_ID} not found`);
const student = { id: STUDENT_ID, name: studentSnap.data().name || '' };

if (MODE === 'verify') {
  for (const lesson of same.docs) {
    const d = lesson.data();
    console.log(`sheet curriculumLessons/${lesson.id} · ${d.worksheetDocStatus} v${d.publishedWorksheetDocVersion} · blocks ${d.publishedWorksheetDoc?.blocks?.map((b) => `${b.type}(${b.data.minWords || ''}–${b.data.maxWords || ''}, ${b.data.minutes || 0} min)`).join(', ')}`);
    const given = await db.collection('worksheetAssignments').where('studentId', '==', STUDENT_ID).where('lessonId', '==', lesson.id).get();
    for (const a of given.docs) console.log(`  assignment worksheetAssignments/${a.id} · ${a.data().status} · ${a.data().assignedAt} · answers ${Object.keys(a.data().answers || {}).length}`);
  }
  if (!same.size) console.log('no sheet with this title');
  process.exit();
}
if (same.size) throw new Error(`a sheet „${TITLE}” already exists: ${same.docs.map((d) => d.id).join(', ')} — nothing written`);

// ---- 1) worksheetDocsService.save for a new sheet, status 'published' ----
const now = new Date().toISOString();
const lessonRef = db.collection('curriculumLessons').doc();
const version = 1;
const stored = clean({ ...document, updatedAt: now, updatedBy: USER.uid, version, status: 'published' });
const lesson = {
  worksheetDoc: stored,
  worksheetDocSchema: SCHEMA,
  worksheetDocUpdatedAt: now,
  worksheetDocVersion: version,
  worksheetDocStatus: 'published',
  updatedAt: now,
  publishedWorksheetDoc: stored,
  publishedWorksheetDocVersion: version,
  publishedWorksheetDocUpdatedAt: now,
  title: document.meta.title.trim(),
  type: 'material',
  subject: document.meta.subject || 'Eesti keel',
  level: document.meta.level || '',
  topic: document.meta.module || '',
  description: document.meta.subtitle || '',
  files: [],
  authorUid: USER.uid,
  authorName: USER.displayName,
  createdAt: now.slice(0, 10),
};
const versionDoc = { lessonId: lessonRef.id, version, status: 'published', worksheetDoc: stored, title: document.meta.title, createdAt: now, createdBy: USER.uid, createdByName: USER.displayName, source: 'worksheet-studio-v2' };
const sheetLog = { type: 'worksheet_doc.created', label: 'Tööleht loodud konstruktoris', meta: { sourceId: lessonRef.id, title: document.meta.title, blocks: document.blocks.length, version, status: 'published' }, byUid: USER.uid, byName: USER.displayName, byRole: '', createdAt: now, date: now.slice(0, 10) };

// ---- 2) libraryService.assign, worksheet mode, one student ----
const [item] = buildLibraryItems([{ id: lessonRef.id, ...lesson }]);
if (item.type !== 'worksheet') throw new Error(`library item type ${item.type}, expected worksheet`);
if (hasTranslatableContent(stored)) throw new Error('the sheet has translations — assign it in the app (translation language per learner)');
const assignable = item.source.publishedWorksheetDoc || item.source.worksheetDoc;
const assignmentRef = db.collection('worksheetAssignments').doc();
const assignment = {
  lessonId: item.sourceId,
  lessonTitle: item.title,
  subject: item.subject,
  level: item.level,
  topic: item.topic,
  curriculumId: item.curriculumId || '',
  curriculumTitle: item.curriculum || '',
  worksheetData: item.source.worksheetData || { meta: { title: item.title, subject: item.subject, level: item.level, topic: item.topic }, blocks: [] },
  worksheetDoc: assignable,
  files: [],
  studentId: student.id,
  studentName: student.name,
  assignedBy: USER.uid,
  assignedByName: USER.displayName,
  assignedAt: now,
  dueDate: '',
  note: '',
  status: 'new',
  score: null,
  completedAt: null,
  answers: {},
  source: 'learning_library',
};
const assignLog = { type: 'learning_material.assigned', label: 'Õppevara määratud', meta: { sourceId: item.sourceId, sourceType: item.kind, materialType: item.type, title: item.title, curriculumId: '', curriculumTitle: '', studentIds: [student.id] }, studentId: student.id, studentName: student.name, byUid: USER.uid, byName: USER.displayName, byRole: '', createdAt: now, date: now.slice(0, 10) };

console.log(`CREATE curriculumLessons/${lessonRef.id} · „${lesson.title}” · ${lesson.subject} ${lesson.level} · ${stored.blocks.length} blocks · ${Buffer.byteLength(JSON.stringify(lesson))} bytes`);
for (const b of stored.blocks) console.log(`   - ${b.type} ${b.id}: ${b.data.title || b.data.heading} ${b.data.minWords ? `· ${b.data.minWords}–${b.data.maxWords} sõna · ${b.data.minutes} min · ${b.data.lines} rida` : ''}`);
console.log(`CREATE worksheetVersions/${lessonRef.id}_studio_v1`);
console.log(`CREATE worksheetAssignments/${assignmentRef.id} → students/${student.id} (status new, answers {}, dueDate '')`);
console.log('CREATE activityLog × 2 (worksheet_doc.created, learning_material.assigned)');
if (MODE !== 'write') { console.log('dry run — nothing written'); process.exit(); }

const batch = db.batch();
batch.create(lessonRef, lesson);
batch.create(db.doc(`worksheetVersions/${lessonRef.id}_studio_v1`), versionDoc);
batch.create(db.collection('activityLog').doc(), sheetLog);
batch.create(assignmentRef, assignment);
batch.create(db.collection('activityLog').doc(), assignLog);
await batch.commit();
console.log(`written: sheet ${lessonRef.id} · assignment ${assignmentRef.id}`);
process.exit();
