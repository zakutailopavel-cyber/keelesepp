import { collection, doc, getDoc, getDocs, query, where, writeBatch } from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import './storageClient.js';
import { requireFirebaseClient } from './client.js';
import { isUnpublishedWorksheet, lessonPhaseLabel } from '../../features/library/libraryModel.js';
import { publishedPhaseDoc } from '../../features/worksheet-studio/bookProgram.js';
import { REPEAT_CHOICE, RepeatAssignmentError, nextAttempt, openRepeats } from '../../features/homework/assignmentRepeats.js';
import { hasTranslatableContent, sheetForLanguage } from '../../features/curriculum/translationLanguage.js';
import { translationLanguageService } from './translationLanguage.js';
import { assignmentCopy, hasRoleCards } from '../../features/worksheet-studio/engine/roleCards.js';
import { courseDocsOf, withoutCourseDocs } from '../../features/course-builder/courseModel.js';

// the students' worksheet assignments, read to find a sheet given again (assignmentRepeats.js). 5 cards a query, as
// homework.js reads them (the rules check every card). A failed read finds nothing: the sheet is assigned as before.
async function assignmentsOf(db, students = []) {
  const ids = [...new Set(students.map((student) => student.id).filter(Boolean))];
  try {
    const chunks = Array.from({ length: Math.ceil(ids.length / 5) }, (_, index) => ids.slice(index * 5, index * 5 + 5));
    const snapshots = await Promise.all(chunks.map((group) => getDocs(query(collection(db, 'worksheetAssignments'), where('studentId', 'in', group)))));
    return snapshots.flatMap((snapshot) => snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
  } catch {
    return [];
  }
}
const repeatOf = (assignments, student, sheet) => openRepeats(assignments, { studentId: student.id, ...sheet })[0] || null;
const repeatEntry = (student, sheet, existing, title) => ({ studentId: student.id, studentName: student.name || '', ...sheet, title, existing: { id: existing.id, assignedAt: existing.assignedAt || '', answered: Object.keys(existing.answers || {}).length } });

export class WorksheetPublicationError extends Error {
  constructor(id) {
    super('See tööleht on mustand. Avalda tööleht konstruktoris, et seda õpilasele määrata.');
    this.code = 'worksheet/unpublished';
    this.constructorUrl = `/library/worksheets/${id}`;
  }
}

const MAX_MATERIAL_FILE_SIZE = 19 * 1024 * 1024;
const SAFE_MATERIAL_TYPE = /^(image\/|application\/pdf$|text\/|audio\/|video\/|application\/vnd\.|application\/msword$)/;
const EXERCISE_TYPES = new Set(['fill', 'choice', 'writing', 'order', 'match', 'reading', 'translate']);

const SHEET_LABEL = { discover: 'Avasta', practice: 'Harjuta', transfer: 'Kasuta', opik: 'Õpik' };
// A course lesson keeps its sheets per phase (curriculumLessons/{id}/worksheets/{phase}), not on the lesson record: assigning
// the lesson gives the student its published sheets (owner 2026-10-16: the lesson arrived as an empty homework title).
const publishedSheetIds = (source = {}) => Object.entries(source.worksheetPhases || {})
  .filter(([, phase]) => phase?.status === 'published' || phase?.publishedVersion).map(([id]) => id)
  .sort((a, b) => Object.keys(SHEET_LABEL).indexOf(a) - Object.keys(SHEET_LABEL).indexOf(b));
export const lessonSheetChoices = (item) => (item?.kind === 'curriculum' && !item.phase && !item.source?.worksheetDoc?.blocks?.length
  && !item.source?.publishedWorksheetDoc?.blocks?.length ? publishedSheetIds(item.source).map((id) => ({ id, label: lessonPhaseLabel(item.source, id, SHEET_LABEL[id]) })) : []);

function records(snapshot) {
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
}

const VISUAL_OVERLAY_TYPES = new Set(['word', 'input', 'textarea', 'choice', 'checkbox']);

function boundedText(value, max = 1000) {
  return String(value ?? '').slice(0, max);
}

function boundedUnit(value, fallback = 0) {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, Math.min(1, number)) : fallback;
}

function storedInteractiveOverlay(file = {}) {
  const source = Array.isArray(file?.interactiveOverlay?.elements) ? file.interactiveOverlay.elements : [];
  const elements = source.slice(0, 250).map((element, index) => {
    const type = String(element?.type || '');
    if (!VISUAL_OVERLAY_TYPES.has(type)) return null;
    const x = boundedUnit(element.x);
    const y = boundedUnit(element.y);
    const w = Math.max(0.01, Math.min(1 - x, boundedUnit(element.w, 0.12)));
    const h = Math.max(0.01, Math.min(1 - y, boundedUnit(element.h, 0.04)));
    const options = (Array.isArray(element.options) ? element.options : []).slice(0, 20).map((option) => boundedText(option, 250));
    return {
      id: boundedText(element.id || `overlay-${index}`, 180),
      type,
      x,
      y,
      w,
      h,
      ...(Number.isInteger(Number(element.page)) && Number(element.page) > 0 ? { page: Number(element.page) } : {}),
      label: boundedText(element.label, 250),
      placeholder: boundedText(element.placeholder, 250),
      text: boundedText(element.text, 500),
      translation: boundedText(element.translation, 500),
      lemma: boundedText(element.lemma, 250),
      options,
      correctAnswer: boundedText(element.correctAnswer, 1000),
    };
  }).filter(Boolean);
  return elements.length ? { version: 1, elements } : null;
}

function storedFiles(files = []) {
  return files.map(({ name, url, size, type, storagePath, interactiveOverlay }) => {
    const overlay = storedInteractiveOverlay({ interactiveOverlay });
    return {
      name: String(name || 'Fail'),
      url: String(url || ''),
      size: Number(size) || 0,
      type: String(type || ''),
      ...(storagePath ? { storagePath } : {}),
      ...(overlay ? { interactiveOverlay: overlay } : {}),
    };
  }).filter((file) => file.url);
}

function exerciseContent(values, type) {
  if (type === 'fill') {
    const text = String(values.text || '').trim();
    if (!/\[[^\]]+\]/.test(text)) throw new Error('Märgi vähemalt üks õige vastus nurksulgudega.');
    return { text };
  }
  if (type === 'writing') {
    const task = String(values.task || '').trim();
    if (!task) throw new Error('Sisesta kirjutamisülesanne.');
    return { task, lines: Math.min(Math.max(Number(values.lines) || 5, 1), 20) };
  }
  if (type === 'order') {
    const sentence = String(values.sentence || '').trim();
    if (sentence.split(/\s+/).length < 2) throw new Error('Sisesta vähemalt kahest sõnast koosnev lause.');
    return { sentence };
  }
  if (type === 'match' || type === 'translate') {
    const pairs = (values.pairs || []).map((pair) => ({ left: String(pair.left || '').trim(), right: String(pair.right || '').trim() })).filter((pair) => pair.left || pair.right);
    if (!pairs.length || pairs.some((pair) => !pair.left || !pair.right)) throw new Error('Täida vähemalt üks paar täielikult.');
    return type === 'match'
      ? { pairs: pairs.map((pair) => ({ l: pair.left, r: pair.right })) }
      : { items: pairs.map((pair) => ({ from: pair.left, to: pair.right })) };
  }
  if (type === 'choice' || type === 'reading') {
    const questions = (values.questions || []).map((question) => ({
      question: String(question.question || '').trim(),
      options: (question.options || []).map((option) => String(option || '').trim()).filter(Boolean),
      correct: Number(question.correct) || 0,
    })).filter((question) => question.question || question.options.length);
    if (type === 'choice' && !questions.length) throw new Error('Lisa vähemalt üks valikvastustega küsimus.');
    if (questions.some((question) => !question.question || question.options.length < 2 || question.correct < 0 || question.correct >= question.options.length)) throw new Error('Täida küsimus, vähemalt kaks vastust ja vali õige vastus.');
    if (type === 'reading') {
      const passage = String(values.passage || '').trim();
      if (!passage) throw new Error('Sisesta lugemistekst.');
      return { passage, questions };
    }
    return { questions };
  }
  throw new Error('Tundmatu harjutuse tüüp.');
}

function validateWorksheetBlocks(blocks) {
  for (const block of blocks) {
    if (block.type === 'text' && !String(block.content || block.text || '').trim()) throw new Error('Täida tekstiploki sisu.');
    if (block.type === 'fill' && !/\[[^\]]+\]/.test(String(block.text || ''))) throw new Error('Märgi lünkharjutuse vastus nurksulgudega.');
    if (block.type === 'writing' && !String(block.task || '').trim()) throw new Error('Täida kirjutamisülesande sisu.');
    if (block.type === 'order' && String(block.sentence || '').trim().split(/\s+/).length < 2) throw new Error('Täida sõnade järjestamise lause.');
    if (['choice', 'reading'].includes(block.type)) {
      const questions = block.questions || [];
      if (block.type === 'choice' && !questions.length) throw new Error('Lisa valikvastuste plokki vähemalt üks küsimus.');
      if (block.type === 'reading' && !String(block.passage || '').trim()) throw new Error('Täida lugemistekst.');
      if (questions.some((question) => {
        const options = question.opts || question.options || [];
        const correct = Number(question.correct) || 0;
        return !String(question.q || question.question || '').trim() || options.filter((option) => String(option || '').trim()).length < 2 || correct < 0 || correct >= options.length || !String(options[correct] || '').trim();
      })) throw new Error('Täida küsimus, vähemalt kaks vastust ja vali õige vastus.');
    }
    if (block.type === 'match' && (!(block.pairs || []).length || block.pairs.some((pair) => !String(pair.l || '').trim() || !String(pair.r || '').trim()))) throw new Error('Täida sobitamise paarid.');
    if (block.type === 'dialogue' && (!(block.lines || []).length || block.lines.some((line) => !String(line.speaker || '').trim() || !String(line.text || '').trim()))) throw new Error('Täida dialoogi read.');
    if (block.type === 'error_correction' && (!(block.sentences || []).length || block.sentences.some((sentence) => !String(sentence.wrong || '').trim() || !String(sentence.correct || '').trim()))) throw new Error('Täida vigased ja õiged laused.');
    if (block.type === 'transformation' && (!(block.sentences || []).length || block.sentences.some((sentence) => !String(sentence || '').trim()))) throw new Error('Täida muudetavad laused.');
    if (block.type === 'table' && !(block.headers || []).some((header) => String(header || '').trim())) throw new Error('Lisa tabelile vähemalt üks veerg.');
    if (block.type === 'image') {
      let imageUrl;
      try { imageUrl = new globalThis.URL(String(block.imageUrl || '')); } catch { throw new Error('Lisa pildiplokile korrektne pildi URL.'); }
      if (!['https:', 'http:'].includes(imageUrl.protocol)) throw new Error('Lisa pildiplokile korrektne pildi URL.');
    }
  }
}

export const libraryService = {
  // the course lessons only (students may read them; exercises are staff-only)
  async listCurriculum() {
    const { db } = requireFirebaseClient();
    // a course's own document (type 'course', docs/COURSE_BUILDER.md) is not a lesson
    return withoutCourseDocs(records(await getDocs(collection(db, 'curriculumLessons'))));
  },
  async list() {
    const { db } = requireFirebaseClient();
    const [curriculumLessons, exercises] = await Promise.all([
      getDocs(collection(db, 'curriculumLessons')),
      getDocs(collection(db, 'exercises')),
    ]);
    const all = records(curriculumLessons);
    return {
      // the courses made on the website (type 'course') come apart from the lessons, so no list shows them as one
      curriculumLessons: withoutCourseDocs(all),
      courses: courseDocsOf(all),
      exercises: records(exercises),
    };
  },
  // `repeats` (assignmentRepeats.js): what to do when a student already has this lesson sheet open —
  //   'continue' (default): nothing new for him, his open copy is returned (`existing: true`);
  //   'new': a new assignment with `attempt: n`;
  //   'ask': throws RepeatAssignmentError listing the open copies, before anything is written.
  async assign({ item, students, dueDate = '', note = '', user, sheets, repeats = REPEAT_CHOICE.CONTINUE, known = null, alwaysOpen = false }) {
    if (!students.length) throw new Error('Vali vähemalt üks õpilane.');
    const choices = lessonSheetChoices(item);
    if (choices.length) {
      const wanted = choices.filter((choice) => !sheets || sheets.includes(choice.id));
      if (!wanted.length) throw new Error('Vali vähemalt üks tööleht.');
      const { db } = requireFirebaseClient();
      const existing = known || await assignmentsOf(db, students);
      if (repeats === REPEAT_CHOICE.ASK) {
        const open = wanted.flatMap((choice) => students.map((student) => {
          const found = repeatOf(existing, student, { lessonId: item.sourceId, phase: choice.id });
          return found ? repeatEntry(student, { lessonId: item.sourceId, phase: choice.id }, found, `${item.title} · ${choice.label}`) : null;
        }).filter(Boolean));
        if (open.length) throw new RepeatAssignmentError(open);
      }
      const merged = { count: 0, created: 0, continued: 0, mode: 'worksheet', assignments: [], sheets: [] };
      for (const choice of wanted) {
        const snapshot = await getDoc(doc(db, 'curriculumLessons', item.sourceId, 'worksheets', choice.id));
        const sheet = publishedPhaseDoc(snapshot.exists() ? snapshot.data() : null);
        if (!sheet) throw new Error(`Lehel „${choice.label}” pole avaldatud versiooni.`);
        const result = await this.assign({ item: { ...item, type: 'worksheet', phase: choice.id, title: `${item.title} · ${choice.label}`, level: sheet.meta?.level || item.level, source: { ...item.source, worksheetData: null, worksheetDoc: sheet, publishedWorksheetDoc: sheet, worksheetDocStatus: 'published' } }, students, dueDate, note, user, repeats: repeats === REPEAT_CHOICE.ASK ? REPEAT_CHOICE.CONTINUE : repeats, known: existing, alwaysOpen });
        merged.count = result.count;
        merged.created += result.created || 0;
        merged.continued += result.continued || 0;
        merged.assignments.push(...(result.assignments || []));
        merged.sheets.push(choice.label);
      }
      return merged;
    }
    if (students.length > 450) throw new Error('Ühe korraga saab materjali määrata kuni 450 õpilasele.');
    if (isUnpublishedWorksheet(item.source)) throw new WorksheetPublicationError(item.sourceId);
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    const now = new Date().toISOString();
    const date = now.slice(0, 10);
    const assignmentMode = item.type === 'worksheet' || (item.kind !== 'exercise' && item.source?.worksheetDoc?.blocks?.length) ? 'worksheet' : item.kind === 'exercise' ? 'exercise' : 'homework';

    // every assignment carries its own copy of the structured worksheet; keep one batch under Firestore's request limit
    const assignableDoc = item.source.worksheetDocStatus === 'draft' ? item.source.publishedWorksheetDoc : (item.source.publishedWorksheetDoc || item.source.worksheetDoc);
    if (assignmentMode === 'worksheet' && item.source.worksheetDocStatus === 'draft' && !assignableDoc?.blocks?.length && !item.source.worksheetData?.blocks?.length) throw new WorksheetPublicationError(item.sourceId);
    const docBytes = assignableDoc?.blocks?.length ? JSON.stringify(assignableDoc).length : 0;
    if (assignmentMode === 'worksheet' && docBytes * students.length > 9 * 1024 * 1024) {
      throw new Error(`Tööleht on suur: määra see korraga kuni ${Math.max(1, Math.floor((9 * 1024 * 1024) / docBytes))} õpilasele.`);
    }
    // a lesson sheet a student already has open (assignmentRepeats.js): only a course lesson's sheet has a lessonId
    const sheetRef = { lessonId: item.sourceId || '', phase: item.phase || '', ...(item.block ? { block: item.block } : {}) };
    const checkRepeats = assignmentMode === 'worksheet' && Boolean(sheetRef.lessonId);
    const existing = checkRepeats ? (known || await assignmentsOf(db, students)) : [];
    if (checkRepeats && repeats === REPEAT_CHOICE.ASK) {
      const open = students.map((student) => {
        const found = repeatOf(existing, student, sheetRef);
        return found ? repeatEntry(student, sheetRef, found, item.title) : null;
      }).filter(Boolean);
      if (open.length) throw new RepeatAssignmentError(open);
    }
    // the learner's word translation language (docs/TRANSLATION_LANGUAGE.md): each student gets the sheet with his
    // language's translations; Russian (every card without the setting) keeps the sheet exactly as published
    const translatable = assignmentMode === 'worksheet' && hasTranslatableContent(assignableDoc);
    const languages = translatable ? await translationLanguageService.forStudents(students) : new Map();
    const languageSheets = new Map();
    for (const language of new Set(languages.values())) languageSheets.set(language, await sheetForLanguage(assignableDoc, language));
    const languageOf = (student) => languages.get(student.id) || 'ru';
    const sheetOf = (student) => languageSheets.get(languageOf(student)) || assignableDoc;
    const created = [];
    let continued = 0;
    let openedNow = 0;
    for (const student of students) {
      if (assignmentMode === 'worksheet') {
        const repeat = checkRepeats ? repeatOf(existing, student, sheetRef) : null;
        if (repeat && repeats !== REPEAT_CHOICE.NEW) {
          continued += 1;
          // given again as a test („Kontrolltöö”): his open copy opens at once too
          if (alwaysOpen && repeat.alwaysOpen !== true) { batch.update(doc(db, 'worksheetAssignments', repeat.id), { alwaysOpen: true, updatedAt: now }); openedNow += 1; }
          created.push({ id: repeat.id, studentId: student.id, studentName: student.name || '', existing: true });
          continue;
        }
        // a second (third …) copy of the sheet says which try it is; the first copy has no number, as before
        const attempt = checkRepeats ? nextAttempt(existing, { studentId: student.id, ...sheetRef }) : 0;
        const numbered = attempt > 1 ? attempt : 0;
        const assignmentRef = doc(collection(db, 'worksheetAssignments'));
        // a V7 sheet with a pair task (engine/roleCards.js): the learner gets her own copy (card A until the teacher
        // sets her card); the full sheet stays in the staff-only key doc
        const studentSheet = assignableDoc?.blocks?.length ? sheetOf(student) : null;
        const roleCopy = studentSheet && hasRoleCards(studentSheet) ? assignmentCopy(studentSheet) : null;
        if (roleCopy) batch.set(doc(db, 'worksheetAssignmentKeys', assignmentRef.id), { ...roleCopy.key, studentId: student.id, createdAt: now, createdBy: user.uid });
        created.push({ id: assignmentRef.id, studentId: student.id, studentName: student.name || '', ...(numbered ? { attempt: numbered } : {}) });
        batch.set(assignmentRef, {
          lessonId: item.sourceId,
          lessonTitle: item.title,
          ...(item.phase ? { phase: item.phase } : {}),
          // one task of the sheet given alone: not the same work as the whole sheet (assignmentRepeats.js)
          ...(item.block ? { block: item.block } : {}),
          ...(numbered ? { attempt: numbered } : {}),
          // a teacher's test or exam (owner 2026-12-14 / 2026-12-25): open at once, never waits in the learner's queue
          ...(alwaysOpen ? { alwaysOpen: true } : {}),
          subject: item.subject,
          level: item.level,
          topic: item.topic,
          curriculumId: item.curriculumId || '',
          curriculumTitle: item.curriculum || '',
          worksheetData: item.source.worksheetData || {
            meta: { title: item.title, subject: item.subject, level: item.level, topic: item.topic },
            blocks: [],
          },
          ...(studentSheet ? { worksheetDoc: roleCopy ? roleCopy.copy : studentSheet } : {}),
          ...(roleCopy ? { learnerCopy: 1, roles: roleCopy.key.roles } : {}),
          ...(translatable ? { translationLanguage: languageOf(student) } : {}),
          files: storedFiles(item.source.files || []),
          studentId: student.id,
          studentName: student.name || '',
          assignedBy: user.uid,
          assignedByName: user.displayName || user.email || '',
          assignedAt: now,
          dueDate,
          note,
          status: 'new',
          score: null,
          completedAt: null,
          answers: {},
          source: 'learning_library',
        });
      } else {
        const attachments = Array.isArray(item.source.files) ? item.source.files : [];
        const primary = attachments[0] || null;
        batch.set(doc(collection(db, 'homework')), {
          studentId: student.id,
          studentName: student.name || '',
          task: note ? `${item.title} — ${note}` : item.title,
          note,
          due: dueDate,
          status: 'Ootel',
          date,
          fileUrl: primary?.url || '',
          fileName: primary?.name || '',
          attachments,
          isExercise: assignmentMode === 'exercise',
          exerciseId: assignmentMode === 'exercise' ? item.sourceId : '',
          exerciseTitle: assignmentMode === 'exercise' ? item.title : '',
          sourceType: item.kind,
          sourceId: item.sourceId,
          curriculumId: item.curriculumId || '',
          curriculumTitle: item.curriculum || '',
          assignedBy: user.uid,
          assignedByName: user.displayName || user.email || '',
          assignedAt: now,
        });
      }
    }

    const reused = new Set(created.filter((entry) => entry.existing).map((entry) => entry.studentId));
    batch.set(doc(collection(db, 'activityLog')), {
      type: 'learning_material.assigned',
      label: 'Õppevara määratud',
      meta: {
        sourceId: item.sourceId,
        sourceType: item.kind,
        materialType: item.type,
        title: item.title,
        curriculumId: item.curriculumId || '',
        curriculumTitle: item.curriculum || '',
        studentIds: students.filter((student) => !reused.has(student.id)).map((student) => student.id),
      },
      studentId: students.length === 1 ? students[0].id : '',
      studentName: students.length === 1 ? students[0].name || '' : '',
      byUid: user.uid,
      byName: user.displayName || user.email || '',
      byRole: user.roles?.[0] || '',
      createdAt: now,
      date,
    });
    const written = students.length - continued;
    if (!written && !openedNow) return { count: students.length, created: 0, continued, mode: assignmentMode, assignments: created };
    await batch.commit();
    return { count: students.length, created: written, continued, mode: assignmentMode, assignments: created };
  },
  async saveMaterial({ item = null, values, user }) {
    const title = String(values.title || '').trim();
    const subject = String(values.subject || '').trim();
    const description = String(values.description || '').trim();
    if (!title) throw new Error('Sisesta materjali pealkiri.');
    if (!subject) throw new Error('Sisesta õppeaine.');

    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    const now = new Date().toISOString();
    const materialType = values.materialType || item?.type || 'material';
    const legacyType = materialType === 'homework' ? 'hw' : materialType === 'worksheet' ? 'material' : materialType;
    const payload = {
      title,
      type: legacyType,
      description,
      subject,
      level: String(values.level || '').trim(),
      topic: String(values.topic || '').trim(),
      order: Number(values.order) || 0,
      files: storedFiles(values.files),
      updatedAt: now,
    };

    if (materialType === 'worksheet' || materialType === 'test') {
      const blocks = Array.isArray(values.blocks) ? values.blocks : [];
      if (!blocks.length) throw new Error('Lisa vähemalt üks töölehe ülesanne.');
      validateWorksheetBlocks(blocks);
      payload.worksheetData = {
        meta: { title, subject, level: payload.level, topic: payload.topic },
        blocks,
      };
    }
    if (!['worksheet', 'test'].includes(materialType) && !description) throw new Error('Sisesta materjali kirjeldus või sisu.');
    if (materialType === 'test') payload.examPart = values.examPart || item?.source?.examPart || 'üldine';

    const materialRef = item?.sourceId
      ? doc(db, 'curriculumLessons', item.sourceId)
      : doc(collection(db, 'curriculumLessons'));
    const created = !item?.sourceId;
    if (created) {
      batch.set(materialRef, {
        ...payload,
        authorUid: user.uid,
        authorName: user.displayName || user.email || '',
        createdAt: now.slice(0, 10),
      });
    } else {
      batch.set(materialRef, payload, { merge: true });
    }
    batch.set(doc(collection(db, 'activityLog')), {
      type: created ? 'learning_material.created' : 'learning_material.updated',
      label: created ? 'Õppematerjal loodud' : 'Õppematerjal muudetud',
      meta: { sourceId: item?.sourceId || materialRef.id || '', materialType, title },
      byUid: user.uid,
      byName: user.displayName || user.email || '',
      byRole: user.roles?.[0] || '',
      createdAt: now,
      date: now.slice(0, 10),
    });
    await batch.commit();
    return { id: item?.sourceId || materialRef.id || '', title, created };
  },
  async uploadFile({ file, user, onProgress = () => {} }) {
    if (!file || !file.size) throw new Error('Vali üleslaadimiseks fail.');
    if (file.size > MAX_MATERIAL_FILE_SIZE) throw new Error('Fail on liiga suur. Maksimaalne suurus on 19 MB.');
    if (!SAFE_MATERIAL_TYPE.test(file.type || '')) throw new Error('Seda failivormingut ei saa õppematerjalile lisada.');
    const { storage } = requireFirebaseClient();
    const safeName = String(file.name || 'file').normalize('NFKD').replace(/[^a-zA-Z0-9._-]+/g, '_').slice(-120);
    const storagePath = `curriculum/${Date.now()}_${user.uid}_${safeName}`;
    const storageRef = ref(storage, storagePath);
    const task = uploadBytesResumable(storageRef, file, { contentType: file.type });
    await new Promise((resolve, reject) => task.on('state_changed',
      (snapshot) => onProgress(Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)),
      reject,
      resolve));
    const url = await getDownloadURL(task.snapshot.ref);
    return { name: file.name, url, size: file.size, type: file.type, storagePath };
  },
  async deleteUploadedFile(file) {
    if (!String(file?.storagePath || '').startsWith('curriculum/')) return;
    const { storage } = requireFirebaseClient();
    await deleteObject(ref(storage, file.storagePath));
  },
  async saveExercise({ item = null, values, user }) {
    const title = String(values.title || '').trim();
    const subject = String(values.subject || '').trim();
    const type = String(values.exerciseType || item?.source?.type || 'fill');
    if (!title) throw new Error('Sisesta harjutuse pealkiri.');
    if (!subject) throw new Error('Sisesta õppeaine.');
    if (!EXERCISE_TYPES.has(type)) throw new Error('Tundmatu harjutuse tüüp.');
    const now = new Date().toISOString();
    const payload = {
      title,
      type,
      subject,
      level: String(values.level || '').trim(),
      topic: String(values.topic || '').trim(),
      description: String(values.description || '').trim(),
      tags: String(values.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean).slice(0, 20),
      ...exerciseContent(values, type),
      updatedAt: now,
    };
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    const exerciseRef = item?.sourceId ? doc(db, 'exercises', item.sourceId) : doc(collection(db, 'exercises'));
    const created = !item?.sourceId;
    if (created) {
      batch.set(exerciseRef, { ...payload, assignCount: 0, authorUid: user.uid, authorName: user.displayName || user.email || '', createdAt: now });
    } else {
      batch.set(exerciseRef, payload, { merge: true });
    }
    batch.set(doc(collection(db, 'activityLog')), {
      type: created ? 'learning_exercise.created' : 'learning_exercise.updated',
      label: created ? 'Harjutus loodud' : 'Harjutus muudetud',
      meta: { sourceId: item?.sourceId || exerciseRef.id || '', exerciseType: type, title },
      byUid: user.uid,
      byName: user.displayName || user.email || '',
      byRole: user.roles?.[0] || '',
      createdAt: now,
      date: now.slice(0, 10),
    });
    await batch.commit();
    return { id: item?.sourceId || exerciseRef.id || '', title, created };
  },
};
