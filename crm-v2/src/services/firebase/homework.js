import { limit, addDoc, collection, deleteDoc, doc, getDoc, getDocs, onSnapshot, query, runTransaction, updateDoc, where, writeBatch } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import './storageClient.js';
import { requireFirebaseClient } from './client.js';
import { shareInFlight } from './shareInFlight.js';
import { SAVE_OFFLINE_MESSAGE, SUBMIT_OFFLINE_MESSAGE, withWriteTimeout } from './offlineWrite.js';
import { studentsService } from './students.js';
import { applySkillGrades } from '../../features/homework/skillGrades.js';
import { paperMeasured, paperWorkPayload } from '../../features/homework/paperWork.js';
import { cleanRubricScores, rubricTotals } from '../../features/homework/rubricScores.js';
import { fileToJpegBlob } from '../../features/worksheet-studio/engine/image.js';
import { effectiveScore, loadScoreChecker, needsScoreCheck, scoreCheckerLoaded, scorePct } from '../../features/worksheet-studio/engine/storedScore.js';
import { localDate } from '../../utils/localDate.js';
import { assignmentCopy, hasRoleCards, withRole } from '../../features/worksheet-studio/engine/roleCards.js';
import { duplicatedBlockDoc, movedBlockDoc, singleBlockDoc, toggledIds, withoutBlockAnswers } from '../../features/worksheet-studio/liveBlockOps.js';

// Student-scoped reads (homework, worksheetAssignments, exerciseResults) are checked per student card by the rules
// (staffCanAccessStudent: one get() per card + the teacher's profile + securityMigrations). Firestore allows at most 10
// get() calls for one query, so an IN of 10 cards was refused for every teacher and Kodutööd / Ülevaade showed
// „no permission” (owner 2026-10-21). 5 cards a query keep it at 7 calls.
export const RULE_CHECKED_IN = 5;
function chunksForRules(values = []) {
  return Array.from({ length: Math.ceil(values.length / RULE_CHECKED_IN) }, (_, index) => values.slice(index * RULE_CHECKED_IN, index * RULE_CHECKED_IN + RULE_CHECKED_IN));
}

function timestampValue(value) {
  if (value?.toDate) return value.toDate().toISOString();
  return value || '';
}

function assignmentFiles(homework = {}) {
  const files = Array.isArray(homework.attachments) ? [...homework.attachments] : [];
  if (homework.fileUrl && !files.some((file) => (file?.url || file?.downloadUrl) === homework.fileUrl)) {
    files.push({ name: homework.fileName || 'Õppematerjal', url: homework.fileUrl });
  }
  return files.filter((file) => file && (file.url || file.downloadUrl));
}

function mergeFiles(sourceFiles = [], fallbackFiles = []) {
  const unique = new Map();
  [...sourceFiles, ...fallbackFiles].forEach((file) => {
    const key = file?.url || file?.downloadUrl || file?.storagePath || file?.name;
    if (key) unique.set(key, file);
  });
  return [...unique.values()];
}

function assignmentFallback(homework, files) {
  return {
    id: homework.sourceId || `homework-${homework.id || 'material'}`,
    title: homework.task || homework.fileName || 'Õppematerjal',
    description: homework.note || '',
    type: 'material',
    subject: homework.subject || '',
    level: homework.level || '',
    files,
  };
}

// the inputs of the stored-score check (storedScore.js) of a submission row and of an assignment row
const submissionScoreInput = (data = {}) => ({ score: data.score, worksheetDoc: data.worksheetDoc, answers: data.answers, status: data.status || 'done' });
const assignmentScoreInput = (data = {}) => ({ score: data.score, worksheetDoc: data.worksheetDoc?.blocks?.length ? data.worksheetDoc : null, answers: data.answers, status: data.status });
// the check needs every block's rules (engine/registry.js, ~200 KB): they load only when a row really needs them
async function scoreRulesFor(rows, input) {
  if (rows.some((data) => needsScoreCheck(input(data)))) await loadScoreChecker();
}
// a live subscription: a snapshot that needs the rules waits for them, and the snapshots still arrive in order (a
// snapshot that arrives after unsubscribing while it waited is still handed over: the callers only set state)
function scoredDelivery(input) {
  let queue = Promise.resolve();
  let waiting = 0;
  return (rows, send) => {
    const needs = rows.some((data) => needsScoreCheck(input(data)));
    if (!waiting && (!needs || scoreCheckerLoaded())) { send(); return; }
    waiting += 1;
    queue = queue.then(() => (needs ? loadScoreChecker() : undefined)).catch(() => undefined).then(() => {
      waiting -= 1;
      send();
    });
  };
}

export function normalizeSubmission(id, data = {}, submissionKind) {
  const rawScore = data.score;
  // a submitted structured worksheet: a stored score that is obviously wrong is checked again on its own sheet copy
  const checked = submissionKind === 'worksheet' ? effectiveScore(submissionScoreInput(data)) : null;
  const score = checked?.recomputed
    ? checked.score
    : rawScore && typeof rawScore === 'object'
      ? rawScore
      : null;
  const percentage = checked?.recomputed
    ? scorePct(score)
    : data.pct !== '' && data.pct != null && Number.isFinite(Number(data.pct))
    ? Number(data.pct)
    : score?.total
      ? Math.round((Number(score.correct) / Number(score.total)) * 100)
      : rawScore !== '' && rawScore != null && Number.isFinite(Number(rawScore))
        ? Number(rawScore)
        : null;
  return {
    id,
    submissionKind,
    studentId: data.studentId || '',
    studentName: data.studentName || '',
    title: data.lessonTitle || data.exerciseTitle || data.title || 'Õpilase töö',
    status: data.status || 'done',
    completedAt: timestampValue(data.completedAt || data.createdAt),
    answers: data.answers || data.result || {},
    errorLog: data.errorLog || [],
    selfAssessment: data.selfAssessment || null,
    score,
    percentage,
    ...(checked?.recomputed ? { storedScore: checked.stored } : {}),
    teacherGrade: data.teacherGrade ?? '',
    teacherFeedback: data.teacherFeedback || '',
    reviewStatus: data.reviewStatus || (data.reviewedAt || data.teacherFeedback || data.teacherGrade ? 'reviewed' : 'pending'),
    reviewedAt: timestampValue(data.reviewedAt),
    reviewedByName: data.reviewedByName || '',
    annotations: Array.isArray(data.annotations) ? data.annotations : [],
    skillGrades: data.skillGrades && typeof data.skillGrades === 'object' ? data.skillGrades : {},
    skillDeltas: data.skillDeltas && typeof data.skillDeltas === 'object' ? data.skillDeltas : {},
    source: data,
  };
}

export function sanitizeSubmissionAnnotations(annotations = []) {
  if (!Array.isArray(annotations)) throw new Error('Paranduste vorming on vigane.');
  if (annotations.length > 100) throw new Error('Ühele tööle saab lisada kuni 100 parandust.');
  return annotations.map((item, index) => {
    const start = Number(item?.start);
    const end = Number(item?.end);
    const blockId = String(item?.blockId || '').trim().slice(0, 180);
    const selectedText = String(item?.selectedText || '').slice(0, 1000);
    const parandus = String(item?.parandus || '').trim().slice(0, 1000);
    const selgitus = String(item?.selgitus || '').trim().slice(0, 2000);
    // sheet marks (Worksheet Studio §4): 'text' = a quote in the task, 'field' = the learner's answer box (may be empty)
    const kind = item?.kind === 'text' || item?.kind === 'field' ? item.kind : '';
    const fieldIndex = Number(item?.fieldIndex);
    const validRange = Number.isInteger(start) && Number.isInteger(end) && start >= 0 && (kind === 'field' ? end >= start : end > start);
    if (!blockId || !validRange || (!selectedText && kind !== 'field') || (kind === 'field' && (!Number.isInteger(fieldIndex) || fieldIndex < 0))) throw new Error(`Parandus ${index + 1} on vigane.`);
    if (!parandus && !selgitus) throw new Error(`Lisa parandusele ${index + 1} õige variant või selgitus.`);
    const sheet = kind ? { kind, color: item?.color === 'note' ? 'note' : 'error', ...(kind === 'field' ? { fieldIndex } : {}) } : {};
    return {
      id: String(item?.id || `${Date.now()}_${index}`).slice(0, 180),
      ...sheet,
      blockId,
      start,
      end,
      selectedText,
      parandus,
      selgitus,
      createdAt: timestampValue(item?.createdAt) || new Date().toISOString(),
      dismissed: Boolean(item?.dismissed),
    };
  });
}

const PHASE_LABEL = { discover: 'Avasta', practice: 'Harjuta', transfer: 'Kasuta', opik: 'Õpik' };
function withPhase(title, data) {
  const phase = data.phase || data.worksheetDoc?.meta?.phase || '';
  // a course that names its own sheets („Täiskasvanu” / „Laps”, lesson phaseLabels) keeps the name on the sheet's meta
  const own = typeof data.worksheetDoc?.meta?.phaseLabel === 'string' ? data.worksheetDoc.meta.phaseLabel.trim() : '';
  const label = own || PHASE_LABEL[phase] || '';
  return label && !String(title).includes(label) ? `${title} · ${label}` : title;
}

// one change of a student's copy of the sheet in a transaction (never on a handed-in sheet)
async function changeSheet(assignmentId, change) {
  if (!assignmentId) throw new Error('Töölehte ei leitud.');
  const { db } = requireFirebaseClient();
  const ref = doc(db, 'worksheetAssignments', assignmentId);
  return runTransaction(db, async (transaction) => {
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists()) throw new Error('Töölehte ei leitud.');
    const current = snapshot.data() || {};
    if (current.status === 'done') throw new Error('Tööleht on juba esitatud: ülesanded jäävad nii, nagu on.');
    const { worksheetDoc, ...rest } = change(current);
    const now = new Date().toISOString();
    transaction.update(ref, { worksheetDoc, worksheetEditedAt: now });
    return { worksheetDoc, ...rest };
  });
}

export function normalizeWorksheetAssignment(id, data = {}) {
  const worksheetDoc = data.worksheetDoc?.blocks?.length ? data.worksheetDoc : null;
  // shown, never written: an old score that counted unanswered or unmatched tasks as wrong (storedScore.js)
  const checked = effectiveScore(assignmentScoreInput(data));
  return {
    id,
    ...data,
    ...(checked.recomputed ? { score: checked.score, storedScore: checked.stored } : {}),
    studentId: data.studentId || '',
    studentName: data.studentName || '',
    // a course lesson has three sheets with the same lesson title: name the phase too (owner 2026-10-12: „3 одинаковых
    // задания” were Avasta, Harjuta and Kasuta of one lesson)
    title: withPhase(data.lessonTitle || data.worksheetDoc?.meta?.title || data.worksheetData?.meta?.title || 'Tööleht', data),
    status: data.status || 'new',
    assignedAt: timestampValue(data.assignedAt),
    completedAt: timestampValue(data.completedAt),
    reviewedAt: timestampValue(data.reviewedAt),
    answers: data.answers || {},
    errorLog: data.errorLog || [],
    worksheetData: data.worksheetData || { meta: {}, blocks: [] },
    worksheetDoc,
    files: Array.isArray(data.files) ? data.files : [],
  };
}

// The documents of one collection for these students. Parts of one page that ask at the same moment (the student's
// home, its pet and the companion all read the worksheets) share one read (shareInFlight.js); each caller reads its own
// fresh copy of every document (item.data()), as before.
function docsByStudentIds(db, collectionName, studentIds) {
  return shareInFlight(`docs:${collectionName}:${studentIds.join(',')}`, async () => {
    const snapshots = await Promise.all(chunksForRules(studentIds).map((ids) => getDocs(query(
      collection(db, collectionName),
      where('studentId', 'in', ids),
    ))));
    // plain { id, data } records: shareInFlight hands each caller a shallow copy of every record
    return snapshots.flatMap((snapshot) => snapshot.docs.map((item) => ({ id: item.id, data: () => item.data() })));
  });
}

async function listCollectionByStudentIds(db, collectionName, studentIds, submissionKind) {
  const docs = await docsByStudentIds(db, collectionName, studentIds);
  if (submissionKind === 'worksheet') await scoreRulesFor(docs.map((item) => item.data()), submissionScoreInput);
  return docs.map((item) => normalizeSubmission(item.id, item.data(), submissionKind));
}

// POST /worksheet/submit (functions/worksheet-assignment.js): the learner's own copy is checked on the server
const defaultStaffOperationsUrl = 'https://us-central1-keelesepp-5136b.cloudfunctions.net/staffOperationsApi';
async function submitLearnerCopy({ assignmentId, answers }) {
  const { auth } = requireFirebaseClient();
  if (!auth?.currentUser) throw new Error('Logi uuesti sisse.');
  const base = String(import.meta.env.VITE_STAFF_OPERATIONS_API_URL || defaultStaffOperationsUrl).replace(/\/$/, '');
  let response;
  try {
    response = await globalThis.fetch(`${base}/worksheet/submit`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${await auth.currentUser.getIdToken()}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ assignmentId, answers: answers || {} }),
    });
  } catch { throw new Error(SUBMIT_OFFLINE_MESSAGE); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Töölehe esitamine ebaõnnestus.');
  return data;
}

export const homeworkService = {
  async list() {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(collection(db, 'homework'));
    return snapshot.docs.map((item) => ({ id: item.id, status: 'Ootel', ...item.data() }))
      .sort((a, b) => String(a.due || '9999').localeCompare(String(b.due || '9999')));
  },
  async listByStudentIds(studentIds = []) {
    if (!studentIds.length) return [];
    const { db } = requireFirebaseClient();
    const docs = await docsByStudentIds(db, 'homework', studentIds);
    return docs.map((item) => ({ id: item.id, status: 'Ootel', ...item.data() })).sort((a, b) => String(a.due || '9999').localeCompare(String(b.due || '9999')));
  },
  listSubmissionsByStudentIds(studentIds = []) {
    return shareInFlight(`submissions:${studentIds.join(',')}`, () => homeworkService.readSubmissionsByStudentIds(studentIds));
  },
  async readSubmissionsByStudentIds(studentIds = []) {
    if (!studentIds.length) return [];
    const { db } = requireFirebaseClient();
    const [worksheets, exercises] = await Promise.all([
      listCollectionByStudentIds(db, 'worksheetAssignments', studentIds, 'worksheet'),
      listCollectionByStudentIds(db, 'exerciseResults', studentIds, 'exercise'),
    ]);
    return [...worksheets.filter((item) => item.status === 'done' || item.reviewStatus === 'reviewed'), ...exercises]
      .sort((a, b) => String(b.completedAt).localeCompare(String(a.completedAt)));
  },
  // all submitted worksheets (staff): the didactic calibration (worksheet-studio/didactics/calibration.js)
  async listDoneWorksheetAssignments({ max = 800 } = {}) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'worksheetAssignments'), where('status', '==', 'done'), limit(max)));
    await scoreRulesFor(snapshot.docs.map((item) => item.data()), assignmentScoreInput);
    return snapshot.docs.map((item) => normalizeWorksheetAssignment(item.id, item.data()));
  },
  async listWorksheetAssignmentsByStudentIds(studentIds = []) {
    if (!studentIds.length) return [];
    const { db } = requireFirebaseClient();
    const docs = await docsByStudentIds(db, 'worksheetAssignments', studentIds);
    await scoreRulesFor(docs.map((item) => item.data()), assignmentScoreInput);
    return docs.map((item) => normalizeWorksheetAssignment(item.id, item.data()))
      .sort((a, b) => String(b.assignedAt).localeCompare(String(a.assignedAt)));
  },
  // „Täna” (admin): the worksheets whose deadline falls in [from, to] — one range query instead of every assignment
  async listWorksheetAssignmentsDueBetween(from, to) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'worksheetAssignments'), where('dueDate', '>=', from), where('dueDate', '<=', to)));
    await scoreRulesFor(snapshot.docs.map((item) => item.data()), assignmentScoreInput);
    return snapshot.docs.map((item) => normalizeWorksheetAssignment(item.id, item.data()));
  },
  // „Õpi ise” (owner 2026-10-12): the student opens a course lesson's published sheet on his own. The rules allow it
  // only for his own card, with source 'self_study', no score, and the sheet exactly as published in the course.
  async createSelfStudy({ student, lesson, phase, publishedDoc, user }) {
    if (!student?.id || !lesson?.id || !publishedDoc?.blocks?.length) throw new Error('Tööleht puudub.');
    const { db } = requireFirebaseClient();
    const value = {
      lessonId: lesson.id, lessonTitle: String(lesson.title || '').slice(0, 200), phase,
      subject: student.subject || 'Eesti keel', level: lesson.level || student.level || '', topic: String(lesson.title || '').slice(0, 200),
      worksheetDoc: publishedDoc, files: [],
      studentId: student.id, studentName: student.name || '',
      assignedBy: user.uid, assignedByName: String(user.displayName || '').slice(0, 160), assignedAt: new Date().toISOString(),
      dueDate: '', note: '', status: 'new', score: null, completedAt: '', answers: {}, source: 'self_study',
    };
    const reference = await addDoc(collection(db, 'worksheetAssignments'), value);
    return normalizeWorksheetAssignment(reference.id, value);
  },
  async create(data) {
    const { db } = requireFirebaseClient();
    const value = { ...data, task: String(data.task || '').trim(), status: 'Ootel', date: localDate(), fileUrl: '', fileName: '', attachments: [] };
    const reference = await addDoc(collection(db, 'homework'), value);
    return { id: reference.id, ...value };
  },
  // Live Classroom „Kodutöö”: a task given in the lesson. It may point at a board page (the student opens it from the
  // homework list) and may give the room's worksheet a due date (it is already the student's assignment).
  // `source` 'lesson-errors' + `recordingId`: „Koosta kodutöö vigadest” in the lesson analysis (link to the recording)
  async createFromLesson({ invitation, user, task, due = '', note = '', boardPage = null, worksheet = null, voice = false, source = 'live-classroom', recordingId = '' }) {
    const text = String(task || '').trim();
    if (!invitation?.studentId) throw new Error('Õpilane puudub.');
    if (!text) throw new Error('Kirjuta, mida teha.');
    const { db } = requireFirebaseClient();
    const now = new Date().toISOString();
    const value = {
      studentId: invitation.studentId,
      studentName: invitation.studentName || '',
      task: text.slice(0, 500),
      note: String(note || '').trim().slice(0, 2000),
      due: String(due || '').slice(0, 10),
      status: 'Ootel',
      date: now.slice(0, 10),
      fileUrl: '',
      fileName: '',
      attachments: [],
      invitationId: invitation.id,
      teacherUid: user.uid,
      teacherName: user.displayName || invitation.teacherName || '',
      source: source === 'lesson-errors' ? 'lesson-errors' : 'live-classroom',
      ...(recordingId ? { recordingId: String(recordingId).slice(0, 200) } : {}),
      createdAt: now,
      ...(boardPage?.id ? { boardPageId: boardPage.id, boardPageTitle: String(boardPage.title || 'Tahvlileht').slice(0, 200) } : {}),
      ...(worksheet?.id ? { worksheetAssignmentId: worksheet.id, worksheetTitle: String(worksheet.title || 'Tööleht').slice(0, 200) } : {}),
      // „Häälülesanne”: the student answers by recording his voice (homework/VoiceAnswer.jsx)
      ...(voice ? { kind: 'voice', prompts: [] } : {}),
    };
    // the homework and the worksheet's deadline are written together: never a task without the sheet's due date
    const reference = doc(collection(db, 'homework'));
    const batch = writeBatch(db);
    batch.set(reference, value);
    if (worksheet?.id && value.due) batch.update(doc(db, 'worksheetAssignments', worksheet.id), { dueDate: value.due, updatedAt: now });
    await batch.commit();
    return { id: reference.id, ...value };
  },
  // live: homework given in one Live Classroom lesson (the student's pet cheers when one arrives)
  subscribeForLesson({ studentId, invitationId }, onData, onError) {
    if (!studentId || !invitationId) { onData([]); return () => {}; }
    const { db } = requireFirebaseClient();
    return onSnapshot(query(collection(db, 'homework'), where('studentId', '==', studentId), where('invitationId', '==', invitationId)),
      (snapshot) => onData(snapshot.docs.map((item) => ({ id: item.id, ...item.data() }))), (error) => onError?.(error));
  },
  async listForLesson({ studentId, invitationId }) {
    if (!studentId || !invitationId) return [];
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'homework'), where('studentId', '==', studentId), where('invitationId', '==', invitationId)));
    return snapshot.docs.map((item) => ({ id: item.id, ...item.data() })).sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
  },
  // The student's own „Tehtud” with an optional answer: a few lines of text and / or a photo or file (e.g. a notebook
  // page). Files go to Storage homework/{studentId}/; pictures are made JPEGs of at most 1600 px.
  async submitAnswer({ item, text = '', file = null }) {
    if (!item?.id || !item.studentId) throw new Error('Kodutööd ei leitud.');
    const { db, storage } = requireFirebaseClient();
    const now = new Date().toISOString();
    const files = [];
    if (file) {
      if (file.size > 19 * 1024 * 1024) throw new Error('Fail on liiga suur (kuni 19 MB).');
      const image = String(file.type || '').startsWith('image/');
      const body = image ? (await fileToJpegBlob(file)).blob : file;
      const name = String(file.name || 'vastus').normalize('NFKD').replace(/[^\w.-]+/g, '-').slice(-60) || 'vastus';
      const path = `homework/${item.studentId}/${Date.now()}_${image ? name.replace(/\.[^.]+$/, '') + '.jpg' : name}`;
      const storageRef = ref(storage, path);
      await new Promise((resolve, reject) => {
        const task = uploadBytesResumable(storageRef, body, { contentType: image ? 'image/jpeg' : file.type || 'application/octet-stream' });
        task.on('state_changed', null, reject, resolve);
      });
      files.push({ name: image ? name.replace(/\.[^.]+$/, '') + '.jpg' : name, url: await getDownloadURL(storageRef), path, uploadedAt: now });
    }
    const answer = String(text || '').trim().slice(0, 4000);
    const patch = {
      status: 'Tehtud', submittedAt: now, updatedAt: now,
      ...(answer ? { studentAnswer: answer } : {}),
      ...(files.length ? { studentFiles: [...(Array.isArray(item.studentFiles) ? item.studentFiles : []), ...files].slice(-10) } : {}),
    };
    await updateDoc(doc(db, 'homework', item.id), patch);
    return { ...item, ...patch };
  },
  // staff: close tasks nobody will do any more („Suletud”), many at once
  async closeMany(ids = []) {
    const { db } = requireFirebaseClient();
    const now = new Date().toISOString();
    for (let offset = 0; offset < ids.length; offset += 400) {
      const batch = writeBatch(db);
      ids.slice(offset, offset + 400).forEach((id) => batch.update(doc(db, 'homework', id), { status: 'Suletud', updatedAt: now }));
      await batch.commit();
    }
    return ids.length;
  },
  async setStatus(id, status) {
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'homework', id), { status, updatedAt: new Date().toISOString() });
  },
  async remove(id) {
    const { db } = requireFirebaseClient();
    await deleteDoc(doc(db, 'homework', id));
  },
  // a worksheet given by mistake, taken back before the student hands it in (staff only under the rules); a handed-in
  // sheet stays as the student's result
  async removeWorksheetAssignment(id) {
    const { db } = requireFirebaseClient();
    const reference = doc(db, 'worksheetAssignments', id);
    const snapshot = await getDoc(reference);
    if (!snapshot.exists()) return;
    if (snapshot.data().status === 'done') throw new Error('Esitatud tööd ei saa eemaldada: see on õpilase tulemus.');
    await deleteDoc(reference);
  },
  // „Määra uuesti” (owner 2026-12-11): a sheet the student missed by more than a week (features/homework/sheetQueue.js)
  // gets a new deadline and joins the student's queue again. Only the deadline changes (staff may, under the rules);
  // the old one is kept beside it, the answers stay. A handed-in sheet is a result and is not given again here.
  async setWorksheetDueDate(id, dueDate) {
    if (!id || !/^\d{4}-\d{2}-\d{2}$/.test(String(dueDate || ''))) throw new Error('Vali uus tähtaeg.');
    const { db } = requireFirebaseClient();
    const reference = doc(db, 'worksheetAssignments', id);
    const snapshot = await getDoc(reference);
    if (!snapshot.exists()) throw new Error('Töölehte ei leitud.');
    const current = snapshot.data();
    if (current.status === 'done') throw new Error('Esitatud tööd ei saa uuesti määrata: see on õpilase tulemus.');
    const now = new Date().toISOString();
    await updateDoc(reference, { dueDate, previousDueDate: current.dueDate || '', reassignedAt: now, updatedAt: now });
  },
  // „Ava kohe” (owner 2026-12-25): a sheet waiting locked in the student's queue („Järgmisena”) becomes a teacher's
  // test — open at once, over the „Praegu” limit (`alwaysOpen`, features/homework/sheetQueue.js). Only that flag changes.
  async openWorksheetNow(id) {
    if (!id) throw new Error('Töölehte ei leitud.');
    const { db } = requireFirebaseClient();
    const reference = doc(db, 'worksheetAssignments', id);
    const snapshot = await getDoc(reference);
    if (!snapshot.exists()) throw new Error('Töölehte ei leitud.');
    if (snapshot.data().status === 'done') throw new Error('Leht on juba esitatud.');
    await updateDoc(reference, { alwaysOpen: true, updatedAt: new Date().toISOString() });
  },
  async reviewSubmission({ submission, teacherGrade, teacherFeedback, user, skillGrades = null }) {
    const collectionName = submission?.submissionKind === 'worksheet' ? 'worksheetAssignments' : 'exerciseResults';
    const grade = teacherGrade === '' || teacherGrade == null ? null : Number(teacherGrade);
    const feedback = String(teacherFeedback || '').trim();
    if (!submission?.id || !['worksheet', 'exercise'].includes(submission.submissionKind)) throw new Error('Kontrollitavat tööd ei leitud.');
    if (grade !== null && (!Number.isInteger(grade) || grade < 1 || grade > 5)) throw new Error('Hinne peab olema vahemikus 1–5.');
    const grades = Object.fromEntries(Object.entries(skillGrades || {}).filter(([skill, value]) => skill && [1, 2, 3, 4, 5].includes(Number(value))).map(([skill, value]) => [skill, Number(value)]));
    if (grade === null && !feedback && !Object.keys(grades).length) throw new Error('Lisa hinne või tagasiside.');

    const { db } = requireFirebaseClient();
    const reviewedAt = new Date().toISOString();
    const payload = {
      reviewStatus: 'reviewed',
      teacherGrade: grade,
      teacherFeedback: feedback,
      reviewedAt,
      reviewedBy: user.uid,
      reviewedByName: user.displayName || user.email || 'Õpetaja',
      seenByTeacher: true,
      updatedAt: reviewedAt,
    };
    // skill grades move the student's skill map; done together with the review so a check never counts twice
    if (skillGrades && submission.studentId) {
      const submissionRef = doc(db, collectionName, submission.id);
      const studentRef = doc(db, 'students', submission.studentId);
      const applied = await runTransaction(db, async (transaction) => {
        const [current, student] = await Promise.all([transaction.get(submissionRef), transaction.get(studentRef)]);
        if (!student.exists()) throw new Error('Õpilase kaarti ei leitud.');
        const before = current.exists() ? current.data() : {};
        const skillMap = { ...(student.data().skillMap || {}) };
        const result = applySkillGrades(skillMap, grades, { deltas: before.skillDeltas || {}, created: before.skillCreated || [] }, paperMeasured(submission));
        for (const [skill, value] of Object.entries(result.values)) {
          if (value === null) delete skillMap[skill]; else skillMap[skill] = value;
        }
        transaction.set(submissionRef, { ...payload, skillGrades: grades, skillDeltas: result.deltas, skillCreated: result.created }, { merge: true });
        transaction.set(studentRef, { skillMap, skillMapUpdatedAt: reviewedAt }, { merge: true });
        return { skillMap, deltas: result.deltas };
      });
      await addDoc(collection(db, 'activityLog'), {
        type: 'homework.reviewed',
        label: `${submission.title || 'Õpilase töö'} kontrollitud`,
        byUid: user.uid,
        byName: user.displayName || user.email || 'Õpetaja',
        createdAt: reviewedAt,
        date: reviewedAt.slice(0, 10),
        meta: { submissionId: submission.id, submissionKind: submission.submissionKind, studentId: submission.studentId || '', teacherGrade: grade, skillGrades: grades },
      });
      return { ...submission, ...payload, skillGrades: grades, skillDeltas: applied.deltas, skillMap: applied.skillMap };
    }
    const batch = writeBatch(db);
    batch.set(doc(db, collectionName, submission.id), payload, { merge: true });
    batch.set(doc(collection(db, 'activityLog')), {
      type: 'homework.reviewed',
      label: `${submission.title || 'Õpilase töö'} kontrollitud`,
      byUid: user.uid,
      byName: user.displayName || user.email || 'Õpetaja',
      createdAt: reviewedAt,
      date: reviewedAt.slice(0, 10),
      meta: {
        submissionId: submission.id,
        submissionKind: submission.submissionKind,
        studentId: submission.studentId || '',
        teacherGrade: grade,
      },
    });
    await batch.commit();
    return { ...submission, ...payload };
  },
  // „Eksami tulemus” (owner 2026-12-25, docs/EXAM_RESULT.md): the teacher's exam-rubric points of a handed-in sheet's
  // writing tasks, per criterion — `rubricScores` { [blockId]: [points | null] } and their sum `rubricPoints`
  // { points, max, complete }. Staff only (the learner may write only her answers under the rules, and no learner or
  // parent screen reads these fields); the review status and the learner's answers stay as they are. Logged.
  async saveRubricScores({ submission, rubricScores, user }) {
    if (submission?.submissionKind !== 'worksheet' || !submission?.id) throw new Error('Kontrollitavat töölehte ei leitud.');
    if (!user?.uid) throw new Error('Õpetaja kasutajat ei leitud.');
    const sheet = submission.source?.worksheetDoc || null;
    if (!sheet?.blocks?.some((block) => block.type === 'examrubric')) throw new Error('Lehel ei ole hindamisjuhendit.');
    const scores = cleanRubricScores(sheet, rubricScores);
    const totals = rubricTotals(sheet, scores);
    const { db } = requireFirebaseClient();
    const now = new Date().toISOString();
    const byName = user.displayName || user.email || 'Õpetaja';
    const batch = writeBatch(db);
    batch.set(doc(db, 'worksheetAssignments', submission.id), { rubricScores: scores, rubricPoints: totals, rubricScoredAt: now, rubricScoredBy: user.uid, rubricScoredByName: byName, seenByTeacher: true, updatedAt: now }, { merge: true });
    batch.set(doc(collection(db, 'activityLog')), {
      type: 'homework.rubric_scored',
      label: `${submission.title || 'Õpilase töö'}: hindamisjuhendi punktid ${totals.points}/${totals.max}`,
      byUid: user.uid,
      byName,
      createdAt: now,
      date: now.slice(0, 10),
      meta: { submissionId: submission.id, submissionKind: 'worksheet', studentId: submission.studentId || '', rubricScores: scores, ...totals },
    });
    await batch.commit();
    return { rubricScores: scores, rubricPoints: totals, rubricScoredAt: now, rubricScoredByName: byName };
  },
  async saveSubmissionAnnotations({ submission, annotations, user }) {
    if (!submission?.id || !['worksheet', 'exercise'].includes(submission.submissionKind)) throw new Error('Parandatavat tööd ei leitud.');
    if (!user?.uid) throw new Error('Õpetaja kasutajat ei leitud.');
    const collectionName = submission.submissionKind === 'worksheet' ? 'worksheetAssignments' : 'exerciseResults';
    const sanitized = sanitizeSubmissionAnnotations(annotations);
    const { db } = requireFirebaseClient();
    const updatedAt = new Date().toISOString();
    const batch = writeBatch(db);
    batch.set(doc(db, collectionName, submission.id), { annotations: sanitized, seenByTeacher: true, updatedAt }, { merge: true });
    batch.set(doc(collection(db, 'activityLog')), {
      type: 'homework.annotations_updated',
      label: `${submission.title || 'Õpilase töö'} parandused uuendatud`,
      byUid: user.uid,
      byName: user.displayName || user.email || 'Õpetaja',
      createdAt: updatedAt,
      date: updatedAt.slice(0, 10),
      meta: {
        submissionId: submission.id,
        submissionKind: submission.submissionKind,
        studentId: submission.studentId || '',
        count: sanitized.length,
      },
    });
    await batch.commit();
    return sanitized;
  },
  // Voice answers of a structured (Worksheet Studio) sheet. Stored under the learner's homework prefix,
  // which the learner (or linked parent) and staff may write; the download URL goes into the answers.
  async uploadRecording({ studentId, assignmentId, blockId, blob }) {
    if (!studentId || !assignmentId) throw new Error('Töölehte ei leitud.');
    const type = String(blob?.type || '').split(';')[0];
    if (!type.startsWith('audio/')) throw new Error('Salvestus ei ole helifail.');
    if (blob.size > 19 * 1024 * 1024) throw new Error('Salvestus on liiga pikk. Salvesta lühem vastus.');
    const { storage } = requireFirebaseClient();
    const extension = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
    const safeBlock = String(blockId || 'plokk').replace(/[^\w-]+/g, '-').slice(0, 40);
    const storagePath = `homework/${studentId}/ws_rec_${assignmentId}_${safeBlock}_${Date.now()}.${extension}`;
    const storageRef = ref(storage, storagePath);
    await new Promise((resolve, reject) => {
      const task = uploadBytesResumable(storageRef, blob, { contentType: type });
      task.on('state_changed', null, reject, resolve);
    });
    return { url: await getDownloadURL(storageRef), storagePath };
  },
  // Live lesson on a structured worksheet: both sides watch the same assignment document.
  subscribeWorksheetAssignment(assignmentId, onData, onError) {
    const { db } = requireFirebaseClient();
    const deliver = scoredDelivery(assignmentScoreInput);
    return onSnapshot(doc(db, 'worksheetAssignments', assignmentId), (snapshot) => {
      if (!snapshot.exists()) { deliver([], () => onError?.(new Error('Töölehte ei leitud.'))); return; }
      const data = snapshot.data();
      deliver([data], () => onData(normalizeWorksheetAssignment(snapshot.id, data)));
    }, (error) => onError?.(error));
  },
  // Live Classroom: the structured worksheet opened in one lesson room (newest first). The student may run this
  // query because it is constrained to their own studentId (existing read rule).
  subscribeRoomWorksheets({ studentId, roomKey }, onData, onError) {
    const { db } = requireFirebaseClient();
    const q = query(collection(db, 'worksheetAssignments'), where('studentId', '==', studentId), where('liveRoomKey', '==', roomKey));
    const deliver = scoredDelivery(assignmentScoreInput);
    return onSnapshot(q, (snapshot) => {
      deliver(snapshot.docs.map((d) => d.data()), () => {
        const items = snapshot.docs.map((d) => normalizeWorksheetAssignment(d.id, d.data()))
          .sort((a, b) => String(b.liveOpenedAt || '').localeCompare(String(a.liveOpenedAt || '')));
        onData(items);
      });
    }, (error) => onError?.(error));
  },
  // every worksheet the student ever had on a lesson board (any room key): a board page „Tööleht: …” stays after its
  // lesson, so the next lesson and the preparation room find the sheet that lies under it (newest first)
  subscribeStudentLiveWorksheets(studentId, onData, onError) {
    const { db } = requireFirebaseClient();
    const q = query(collection(db, 'worksheetAssignments'), where('studentId', '==', studentId));
    const deliver = scoredDelivery(assignmentScoreInput);
    return onSnapshot(q, (snapshot) => {
      deliver(snapshot.docs.map((d) => d.data()), () => onData(snapshot.docs.map((d) => normalizeWorksheetAssignment(d.id, d.data())).filter((item) => item.liveRoomKey)
        .sort((a, b) => String(b.liveOpenedAt || '').localeCompare(String(a.liveOpenedAt || '')))));
    }, (error) => onError?.(error));
  },
  // Staff only (existing rule): mark an assignment as the worksheet of this lesson room.
  async openWorksheetInRoom({ assignmentId, roomKey }) {
    if (!assignmentId || !roomKey) throw new Error('Töölehte ei leitud.');
    const { db } = requireFirebaseClient();
    const payload = { liveRoomKey: roomKey, liveOpenedAt: new Date().toISOString() };
    await updateDoc(doc(db, 'worksheetAssignments', assignmentId), payload);
    return payload;
  },
  // Home page „Täna” (owner 2026-11-24): the sheets already put on the student's board for the next lesson
  // (preparation room `prep_<student>`), newest first — the same query the room runs
  async listPreparedWorksheets(studentId) {
    if (!studentId) return [];
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'worksheetAssignments'), where('studentId', '==', studentId), where('liveRoomKey', '==', `prep_${studentId}`)));
    return snapshot.docs.map((d) => normalizeWorksheetAssignment(d.id, d.data()))
      .sort((a, b) => String(b.liveOpenedAt || '').localeCompare(String(a.liveOpenedAt || '')));
  },
  // Staff only: worksheets the teacher put on the board while preparing (room key `prep_<student>`) move into the
  // lesson room that has just started.
  async adoptPreparedWorksheets({ studentId, fromKey, toKey }) {
    if (!studentId || !fromKey || !toKey || fromKey === toKey) return 0;
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'worksheetAssignments'), where('studentId', '==', studentId), where('liveRoomKey', '==', fromKey)));
    await Promise.all(snapshot.docs.map((item) => updateDoc(item.ref, { liveRoomKey: toKey })));
    return snapshot.size;
  },
  // Staff only (existing rule): the task the teacher points at during the lesson. `big` („Näita suurelt mõlemale”):
  // the learner's board zooms to the task instead of only bringing it into view.
  // `spot` („Fookus siia”): the learner's sheet scrolls to the task, lights it and dims the others.
  async setWorksheetLiveFocus({ assignmentId, blockId, big = false, spot = false }) {
    if (!assignmentId) throw new Error('Töölehte ei leitud.');
    const { db } = requireFirebaseClient();
    const liveFocus = { blockId: blockId || '', at: new Date().toISOString(), ...(big && blockId ? { big: true } : {}), ...(spot && blockId ? { spot: true } : {}) };
    await updateDoc(doc(db, 'worksheetAssignments', assignmentId), { liveFocus });
    return liveFocus;
  },
  // all copies of one sheet given to learners (the sheet's „Tulemused” in the constructor). An administrator reads
  // every copy; a teacher may read only their own students' copies (rules), so that query goes by student ids.
  async listWorksheetResults(lessonId, { scopeTeacherUid = '', students = studentsService } = {}) {
    if (!lessonId) return [];
    const { db } = requireFirebaseClient();
    if (scopeTeacherUid) {
      const { items } = await students.list({ status: 'active', pageSize: 500, exhaustive: true, scopeTeacherUid });
      const ids = [...new Set(items.map((student) => student.id).filter(Boolean))];
      const snapshots = await Promise.all(chunksForRules(ids).map((group) => getDocs(query(collection(db, 'worksheetAssignments'), where('studentId', 'in', group)))));
      return snapshots.flatMap((snapshot) => snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })))
        .filter((entry) => entry.lessonId === lessonId);
    }
    const snapshot = await getDocs(query(collection(db, 'worksheetAssignments'), where('lessonId', '==', lessonId)));
    return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() }));
  },
  // live lesson: step mode (open tasks one by one) and the tasks whose right answers the learner sees
  async setWorksheetLiveStep({ assignmentId, on, open }) {
    if (!assignmentId) throw new Error('Töölehte ei leitud.');
    const { db } = requireFirebaseClient();
    const liveStep = { on: Boolean(on), open: [...new Set((open || []).map(String))].slice(0, 200), at: new Date().toISOString() };
    await updateDoc(doc(db, 'worksheetAssignments', assignmentId), { liveStep });
    return liveStep;
  },
  // The teacher shows / hides the right answers of tasks to the learner. With `change` ({ blockIds, on }) and `user` the
  // action is recorded: liveShownBy[blockId] = the last show / hide (who, when) and one entry in liveShownLog. Scores
  // and the learner's answers are not touched. Staff-only fields (the learner may write only answers / status).
  async setWorksheetShown({ assignmentId, shown, change = null, user = null }) {
    if (!assignmentId) throw new Error('Töölehte ei leitud.');
    const { db } = requireFirebaseClient();
    const liveShown = [...new Set((shown || []).map(String))].slice(0, 200);
    const ids = [...new Set((change?.blockIds || []).map(String))].slice(0, 200);
    if (!ids.length || !user) {
      await updateDoc(doc(db, 'worksheetAssignments', assignmentId), { liveShown });
      return liveShown;
    }
    const entry = { on: Boolean(change.on), byUid: user.uid || '', byName: String(user.displayName || user.email || 'Õpetaja').slice(0, 160), at: new Date().toISOString() };
    const ref = doc(db, 'worksheetAssignments', assignmentId);
    // the stored list is the base (not the caller's copy), so two quick clicks never undo each other
    return runTransaction(db, async (transaction) => {
      const current = (await transaction.get(ref)).data() || {};
      const set = new Set((Array.isArray(current.liveShown) ? current.liveShown : []).map(String));
      ids.forEach((id) => (entry.on ? set.add(id) : set.delete(id)));
      const next = [...set].slice(0, 200);
      const liveShownBy = { ...(current.liveShownBy || {}) };
      ids.forEach((id) => { liveShownBy[id] = entry; });
      const liveShownLog = [...(Array.isArray(current.liveShownLog) ? current.liveShownLog : []), { ...entry, blockIds: ids }].slice(-200);
      transaction.update(ref, { liveShown: next, liveShownBy, liveShownLog });
      return next;
    });
  },
  // Live lesson: the teacher shows / hides the text of a listening task to the learner („Näita õpilasele”). Staff-only
  // fields like liveShown (the learner may write only answers / status; no rule change): liveTranscripts [blockId] and
  // liveTranscriptsBy[blockId] = the last show / hide (who, when). From the stored list, so two quick clicks never undo
  // each other. Answers and score are not touched.
  async setWorksheetTranscript({ assignmentId, blockId, on, user = null }) {
    if (!assignmentId || !blockId) throw new Error('Töölehte ei leitud.');
    const { db } = requireFirebaseClient();
    const ref = doc(db, 'worksheetAssignments', assignmentId);
    const id = String(blockId);
    const entry = { on: Boolean(on), byUid: user?.uid || '', byName: String(user?.displayName || user?.email || 'Õpetaja').slice(0, 160), at: new Date().toISOString() };
    return runTransaction(db, async (transaction) => {
      const current = (await transaction.get(ref)).data() || {};
      const set = new Set((Array.isArray(current.liveTranscripts) ? current.liveTranscripts : []).map(String));
      if (entry.on) set.add(id); else set.delete(id);
      const liveTranscripts = [...set].slice(0, 200);
      transaction.update(ref, { liveTranscripts, liveTranscriptsBy: { ...(current.liveTranscriptsBy || {}), [id]: entry } });
      return liveTranscripts;
    });
  },
  // The teacher's block menu in the lesson (live-classroom, owner 2026-12-12): one task of the lesson's sheet becomes a
  // new assignment of its own — „Määra kodutööks…” (with a due date) or „Kopeeri järgmisse tundi” (`roomKey`
  // prep_<student>: it lies on the next lesson's board, like a sheet put there while preparing). The same shape as the
  // library's „one task” (LibraryPage singleTaskItem: `block` + a sheet with that block only); the lesson's own copy and
  // its answers are not touched. Staff create worksheetAssignments under the existing rule.
  // V7 pair tasks (engine/roleCards.js): the full sheet, the copy's seed and the roles of a learner's copy, staff only
  async getAssignmentKey(assignmentId) {
    if (!assignmentId) throw new Error('Töölehte ei leitud.');
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, 'worksheetAssignmentKeys', assignmentId));
    return snapshot.exists() ? snapshot.data() : null;
  },
  // the teacher sets the learner's card of one pair task (A, B, both): a fresh copy from the full sheet, answers kept
  async setAssignmentRole({ assignmentId, blockId, role }) {
    if (!assignmentId || !blockId) throw new Error('Paaristööd ei leitud.');
    const { db } = requireFirebaseClient();
    const ref = doc(db, 'worksheetAssignments', assignmentId);
    const keyRef = doc(db, 'worksheetAssignmentKeys', assignmentId);
    return runTransaction(db, async (transaction) => {
      const [snapshot, keySnapshot] = await Promise.all([transaction.get(ref), transaction.get(keyRef)]);
      if (!snapshot.exists() || !keySnapshot.exists()) throw new Error('Töölehte ei leitud.');
      if (snapshot.data()?.status === 'done') throw new Error('Tööleht on juba esitatud.');
      const { roles, copy } = withRole(keySnapshot.data(), blockId, role);
      const now = new Date().toISOString();
      transaction.update(ref, { worksheetDoc: copy, roles, rolesUpdatedAt: now });
      transaction.update(keyRef, { roles, updatedAt: now });
      return { roles };
    });
  },
  async copyWorksheetBlock({ source, blockId, dueDate = '', roomKey = '', invitationId = '', note = '', user }) {
    // (a learner's copy: the task comes from the full sheet in the key doc)
    const full = source?.learnerCopy ? (await homeworkService.getAssignmentKey(source.id))?.worksheetDoc : source?.worksheetDoc;
    const one = singleBlockDoc(full, blockId);
    if (!source?.studentId || !one) throw new Error('Ülesannet ei leitud.');
    const { db } = requireFirebaseClient();
    const now = new Date().toISOString();
    const block = one.blocks[0];
    const name = String(block.data?.title || '').trim() || 'ülesanne';
    const baseTitle = String(source.lessonTitle || source.title || one.meta?.title || 'Tööleht').slice(0, 160);
    const value = {
      lessonId: source.lessonId || '',
      lessonTitle: `${baseTitle} · ${name}`.slice(0, 200),
      ...(source.phase ? { phase: source.phase } : {}),
      block: blockId,
      subject: source.subject || '',
      level: source.level || one.meta?.level || '',
      topic: source.topic || '',
      curriculumId: source.curriculumId || '',
      curriculumTitle: source.curriculumTitle || '',
      worksheetData: { meta: { title: `${baseTitle} · ${name}`.slice(0, 200), subject: source.subject || '', level: source.level || '', topic: source.topic || '' }, blocks: [] },
      worksheetDoc: one,
      ...(source.translationLanguage ? { translationLanguage: source.translationLanguage } : {}),
      files: [],
      studentId: source.studentId,
      studentName: source.studentName || '',
      assignedBy: user?.uid || '',
      assignedByName: String(user?.displayName || user?.email || '').slice(0, 160),
      assignedAt: now,
      dueDate: String(dueDate || '').slice(0, 10),
      note: String(note || '').slice(0, 2000),
      status: 'new',
      score: null,
      completedAt: null,
      answers: {},
      source: 'learning_library',
      copiedFrom: { assignmentId: source.id || '', blockId, invitationId: String(invitationId || '').slice(0, 200), at: now },
      ...(roomKey ? { liveRoomKey: roomKey, liveOpenedAt: now } : {}),
    };
    if (hasRoleCards(one)) {
      const reference = doc(collection(db, 'worksheetAssignments'));
      const { copy, key } = assignmentCopy(one);
      const stored = { ...value, worksheetDoc: copy, learnerCopy: 1, roles: key.roles };
      const batch = writeBatch(db);
      batch.set(reference, stored);
      batch.set(doc(db, 'worksheetAssignmentKeys', reference.id), { ...key, studentId: source.studentId, createdAt: now, createdBy: user?.uid || '' });
      await batch.commit();
      return normalizeWorksheetAssignment(reference.id, stored);
    }
    const reference = await addDoc(collection(db, 'worksheetAssignments'), value);
    return normalizeWorksheetAssignment(reference.id, value);
  },
  // „Tühjenda vastused”: one task's answers go; the others stay. A sheet already handed in is never changed.
  // `liveCleared` tells the learner's open player to drop its own copy of them (it would save them back otherwise).
  async clearWorksheetBlockAnswers({ assignmentId, blockId, user = null }) {
    if (!assignmentId || !blockId) throw new Error('Ülesannet ei leitud.');
    const { db } = requireFirebaseClient();
    const ref = doc(db, 'worksheetAssignments', assignmentId);
    return runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists()) throw new Error('Töölehte ei leitud.');
      const current = snapshot.data() || {};
      if (current.status === 'done') throw new Error('Tööleht on juba esitatud: vastused jäävad alles.');
      const now = new Date().toISOString();
      const answers = withoutBlockAnswers(current.answers, [blockId]);
      const liveCleared = { blockIds: [blockId], at: now, byUid: user?.uid || '' };
      transaction.update(ref, { answers, liveCleared, updatedAt: now });
      return { answers, liveCleared };
    });
  },
  // „Eemalda tänasest tunnist”: the task leaves this student's copy of the sheet (the library sheet stays). The block is
  // kept on the assignment (`liveRemovedBlocks`, the last 20) and its answers stay in `answers`, so nothing is lost.
  async removeWorksheetBlock({ assignmentId, blockId, user = null }) {
    if (!assignmentId || !blockId) throw new Error('Ülesannet ei leitud.');
    const { db } = requireFirebaseClient();
    const ref = doc(db, 'worksheetAssignments', assignmentId);
    return runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists()) throw new Error('Töölehte ei leitud.');
      const current = snapshot.data() || {};
      if (current.status === 'done') throw new Error('Tööleht on juba esitatud: ülesanded jäävad alles.');
      const blocks = current.worksheetDoc?.blocks || [];
      const block = blocks.find((entry) => entry.id === blockId);
      if (!block) throw new Error('Ülesannet ei leitud.');
      if (blocks.length < 2) throw new Error('Lehel on ainult see ülesanne.');
      const now = new Date().toISOString();
      const worksheetDoc = { ...current.worksheetDoc, blocks: blocks.filter((entry) => entry.id !== blockId) };
      const liveRemovedBlocks = [...(current.liveRemovedBlocks || []), { block, index: blocks.indexOf(block), at: now, byUid: user?.uid || '' }].slice(-20);
      transaction.update(ref, { worksheetDoc, worksheetEditedAt: now, liveRemovedBlocks });
      return { worksheetDoc };
    });
  },
  // More of the teacher's block menu (owner 2026-12-12 „добавь больше функций”). Staff-only fields of the assignment like
  // liveShown (the learner may write only answers / status, so no rule change); each from the stored value in a
  // transaction, so two quick clicks never undo each other. Answers and score are never touched here.
  //   liveLocked [blockId]                       — „Lukusta”: the learner's player does not take answers there (UI lock)
  //   liveNotes  { blockId: { text, at, by… } }  — „Lisa märkus õpilasele”: a sticky next to the task
  //   liveRepeat { blockId: { at, by… } }        — „Märgi kordamiseks”: the teacher's own mark (staff only)
  //   liveRead   { blockId, at }                 — „Loe ette”: the learner's player reads the task aloud once
  async setWorksheetBlockFlag({ assignmentId, blockId, flag, on = true, text = '', user = null }) {
    if (!assignmentId || !blockId) throw new Error('Ülesannet ei leitud.');
    if (!['lock', 'note', 'repeat'].includes(flag)) throw new Error('Tundmatu muudatus.');
    const { db } = requireFirebaseClient();
    const ref = doc(db, 'worksheetAssignments', assignmentId);
    const id = String(blockId);
    const by = { at: new Date().toISOString(), byUid: user?.uid || '', byName: String(user?.displayName || user?.email || 'Õpetaja').slice(0, 160) };
    return runTransaction(db, async (transaction) => {
      const current = (await transaction.get(ref)).data() || {};
      if (flag === 'lock') {
        const liveLocked = toggledIds(current.liveLocked, id, on);
        transaction.update(ref, { liveLocked });
        return liveLocked;
      }
      const field = flag === 'note' ? 'liveNotes' : 'liveRepeat';
      const map = { ...(current[field] && typeof current[field] === 'object' ? current[field] : {}) };
      const note = String(text || '').trim().slice(0, 500);
      if (on && (flag !== 'note' || note)) map[id] = { ...(flag === 'note' ? { text: note } : {}), ...by };
      else delete map[id];
      transaction.update(ref, { [field]: map });
      return map;
    });
  },
  async readWorksheetBlockAloud({ assignmentId, blockId }) {
    if (!assignmentId || !blockId) throw new Error('Ülesannet ei leitud.');
    const { db } = requireFirebaseClient();
    const liveRead = { blockId: String(blockId), at: new Date().toISOString() };
    await updateDoc(doc(db, 'worksheetAssignments', assignmentId), { liveRead });
    return liveRead;
  },
  // „Liiguta üles / alla” and „Dubleeri plokk”: only this student's copy of the sheet (the library sheet stays). A sheet
  // already handed in is never changed. A copy gets a new id, so it starts without answers.
  async moveWorksheetBlock({ assignmentId, blockId, dir }) {
    return changeSheet(assignmentId, (current) => {
      const worksheetDoc = movedBlockDoc(current.worksheetDoc, blockId, dir);
      if (!worksheetDoc) throw new Error(dir === 'up' ? 'Ülesanne on juba lehe alguses.' : 'Ülesanne on juba lehe lõpus.');
      return { worksheetDoc };
    });
  },
  async duplicateWorksheetBlock({ assignmentId, blockId }) {
    return changeSheet(assignmentId, (current) => {
      const copy = duplicatedBlockDoc(current.worksheetDoc, blockId);
      if (!copy) throw new Error('Ülesannet ei leitud.');
      return { worksheetDoc: copy.doc, id: copy.id };
    });
  },
  // Live lesson: the teacher corrects a task on the student's copy of the sheet; the student's player is subscribed.
  // Only this assignment changes, not the library sheet (staff may update worksheetAssignments, no rule change).
  async saveWorksheetDoc({ assignmentId, worksheetDoc }) {
    if (!assignmentId || !worksheetDoc?.blocks) throw new Error('Töölehte ei leitud.');
    const { db } = requireFirebaseClient();
    const updatedAt = new Date().toISOString();
    await updateDoc(doc(db, 'worksheetAssignments', assignmentId), { worksheetDoc, worksheetEditedAt: updatedAt });
    return { worksheetDoc, worksheetEditedAt: updatedAt };
  },
  // Autosave and „Salvesta”. In a transaction, so a sheet already submitted (from another device or an old tab) is never
  // turned back to 'in_progress' with older answers (Fable review U5): nothing is written then and `skipped` says so.
  // Without network it fails after WRITE_TIMEOUT_MS instead of waiting forever (U4). A transaction is never queued
  // offline, so an old draft cannot land after a later submit.
  async saveWorksheetDraft({ assignmentId, answers }) {
    if (!assignmentId) throw new Error('Töölehte ei leitud.');
    const { db } = requireFirebaseClient();
    const ref = doc(db, 'worksheetAssignments', assignmentId);
    const updatedAt = new Date().toISOString();
    const payload = { status: 'in_progress', answers: answers || {}, updatedAt };
    return withWriteTimeout(runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists()) throw new Error('Töölehte ei leitud.');
      const current = snapshot.data() || {};
      if (current.status === 'done') return { status: 'done', answers: current.answers || {}, score: current.score || null, completedAt: current.completedAt || '', skipped: true };
      transaction.update(ref, payload);
      return payload;
    }), { message: SAVE_OFFLINE_MESSAGE });
  },
  // „Esita tööleht”. A transaction: a sheet already submitted is not submitted again (a retry after a slow network, a
  // second device); the stored result comes back with `alreadyDone`. Without network the call fails after
  // WRITE_TIMEOUT_MS with a clear message (U4); the error's `pending` settles if the write still lands.
  async submitWorksheet({ assignmentId, answers, score, errorLog, learnerCopy = false }) {
    if (!assignmentId) throw new Error('Töölehte ei leitud.');
    // a learner's own copy (a V7 sheet with a pair task, roleCards.js): checked on the server against the full sheet
    if (learnerCopy) return submitLearnerCopy({ assignmentId, answers });
    const { db } = requireFirebaseClient();
    const ref = doc(db, 'worksheetAssignments', assignmentId);
    const completedAt = new Date().toISOString();
    const payload = {
      status: 'done',
      answers: answers || {},
      score: score || null,
      errorLog: (errorLog || []).slice(0, 20),
      completedAt,
      seenByTeacher: false,
      updatedAt: completedAt,
    };
    const committed = runTransaction(db, async (transaction) => {
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists()) throw new Error('Töölehte ei leitud.');
      const current = snapshot.data() || {};
      if (current.status === 'done') {
        return { status: 'done', answers: current.answers || {}, score: current.score || null, errorLog: current.errorLog || [], completedAt: current.completedAt || '', alreadyDone: true };
      }
      transaction.update(ref, payload);
      return { ...payload, studentId: current.studentId || '' };
    });
    // a homework task that pointed at this worksheet (given in the lesson) is done with it — also when the write lands
    // only after the timeout below
    const linking = committed.then(async ({ studentId }) => {
      if (!studentId) return;
      const linked = await getDocs(query(collection(db, 'homework'), where('studentId', '==', studentId), where('worksheetAssignmentId', '==', assignmentId)));
      await Promise.all(linked.docs.filter((item) => item.data().status !== 'Tehtud')
        .map((item) => updateDoc(item.ref, { status: 'Tehtud', submittedAt: completedAt, updatedAt: completedAt })));
    }).catch(() => { /* the worksheet itself is submitted; the task can still be marked by hand */ });
    const { studentId: _studentId, ...stored } = await withWriteTimeout(committed, { message: SUBMIT_OFFLINE_MESSAGE });
    await withWriteTimeout(linking).catch(() => {});
    return stored;
  },
  async saveSelfAssessment({ assignmentId, difficulty, comment }) {
    const value = Number(difficulty);
    if (!assignmentId) throw new Error('Töölehte ei leitud.');
    if (!Number.isInteger(value) || value < 1 || value > 5) throw new Error('Vali raskusaste.');
    const { db } = requireFirebaseClient();
    const submittedAt = new Date().toISOString();
    const selfAssessment = { difficulty: value, comment: String(comment || '').trim(), submittedAt };
    await updateDoc(doc(db, 'worksheetAssignments', assignmentId), { selfAssessment, updatedAt: submittedAt });
    return selfAssessment;
  },
  async getExercise(id) {
    if (!id) throw new Error('Harjutuse viide puudub.');
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, 'exercises', id));
    if (!snapshot.exists()) throw new Error('Harjutust ei leitud.');
    return { id: snapshot.id, ...snapshot.data() };
  },
  async getAssignedMaterial(homework) {
    if (!homework?.id) throw new Error('Määratud materjali ei leitud.');
    const files = assignmentFiles(homework);
    if (!homework.sourceId) {
      if (!files.length) throw new Error('Materjali viide ja eelvaate fail puuduvad.');
      return assignmentFallback(homework, files);
    }

    const { db } = requireFirebaseClient();
    const collectionName = homework.sourceType === 'exercise' ? 'exercises' : 'curriculumLessons';
    try {
      const snapshot = await getDoc(doc(db, collectionName, homework.sourceId));
      if (snapshot.exists()) {
        const source = { id: snapshot.id, ...snapshot.data() };
        return { ...source, files: mergeFiles(source.files, files) };
      }
    } catch (error) {
      if (!files.length) throw error;
    }

    if (files.length) return assignmentFallback(homework, files);
    throw new Error('Õppematerjali sisu ei leitud.');
  },
  // a work done on paper, entered by the teacher with its points (homework/paperWork.js); checked like any other work
  async addPaperWork(input) {
    const payload = paperWorkPayload(input);
    const { db } = requireFirebaseClient();
    const reference = await addDoc(collection(db, 'exerciseResults'), payload);
    return normalizeSubmission(reference.id, payload, 'exercise');
  },
  async submitExerciseResult({ exercise, homework, result, user }) {
    if (!exercise?.id || !homework?.studentId) throw new Error('Harjutuse seos õpilasega puudub.');
    const correct = Number(result?.correct);
    const total = Number(result?.total);
    const hasScore = Number.isFinite(correct) && Number.isFinite(total) && total > 0;
    const { db } = requireFirebaseClient();
    const completedAt = new Date().toISOString();
    const batch = writeBatch(db);
    const resultReference = doc(collection(db, 'exerciseResults'));
    const payload = {
      studentId: homework.studentId,
      studentName: homework.studentName || '',
      exerciseId: exercise.id,
      exerciseTitle: exercise.title || homework.exerciseTitle || 'Harjutus',
      exerciseType: exercise.type || '',
      homeworkId: homework.id,
      score: hasScore ? { correct, total } : null,
      pct: hasScore ? Math.round((correct / total) * 100) : null,
      result: result || {},
      completedAt,
      createdAt: completedAt,
      completedBy: user.uid,
      reviewStatus: 'pending',
    };
    batch.set(resultReference, payload);
    batch.set(doc(db, 'homework', homework.id), { status: 'Tehtud', submittedAt: completedAt, updatedAt: completedAt }, { merge: true });
    await batch.commit();
    return { id: resultReference.id || '', ...payload };
  },
};
