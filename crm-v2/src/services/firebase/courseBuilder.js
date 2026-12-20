import { arrayUnion, collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, where, writeBatch } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import {
  addModule,
  buildCourseDoc,
  buildLessonDoc,
  canDeleteLesson,
  continueRequest,
  isCourseDoc,
  moduleFieldsOf,
  moduleLessons,
  moveModule,
  newCourseId,
  newLessonId,
  pendingRequest,
  sortedModules,
  updateModule,
} from '../../features/course-builder/courseModel.js';

// „Uus kursus” (docs/COURSE_BUILDER.md): the course document and its lessons in curriculumLessons, under the rules that
// already let staff write there (`allow write: if isStaff()`); no new collection, no rules change.
const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/;
const assertId = (id) => { if (!ID_PATTERN.test(String(id || ''))) throw new Error('Kursuse või tunni ID on vigane.'); };

async function readCourse(db, courseId) {
  assertId(courseId);
  const snapshot = await getDoc(doc(db, 'curriculumLessons', courseId));
  if (!snapshot.exists() || !isCourseDoc(snapshot.data())) throw new Error('Kursust ei leitud.');
  return { id: snapshot.id, ...snapshot.data() };
}

async function readLessons(db, courseId) {
  const snapshot = await getDocs(query(collection(db, 'curriculumLessons'), where('curriculumId', '==', courseId)));
  return snapshot.docs.map((entry) => ({ id: entry.id, ...entry.data() })).filter((record) => !isCourseDoc(record));
}

// every lesson of a module carries the module's title and number: a rename or a move rewrites them in one batch
async function saveModules(db, course, modules, lessons) {
  const now = new Date().toISOString();
  const batch = writeBatch(db);
  batch.set(doc(db, 'curriculumLessons', course.id), { modules, updatedAt: now }, { merge: true });
  for (const module of modules) {
    for (const lesson of moduleLessons(lessons, module.id)) {
      const fields = moduleFieldsOf(module);
      if (Object.entries(fields).some(([key, value]) => lesson[key] !== value)) batch.set(doc(db, 'curriculumLessons', lesson.id), { ...fields, updatedAt: now }, { merge: true });
    }
  }
  await batch.commit();
  return modules;
}

export const courseBuilderService = {
  async create(form, { user }) {
    if (!user?.uid) throw new Error('Kursuse loomiseks peab olema sisse logitud.');
    const { db } = requireFirebaseClient();
    const id = newCourseId(form.title);
    const record = buildCourseDoc(form, { user });
    await setDoc(doc(db, 'curriculumLessons', id), record);
    return { id, ...record };
  },

  async load(courseId) {
    const { db } = requireFirebaseClient();
    const [course, lessons] = await Promise.all([readCourse(db, courseId), readLessons(db, courseId)]);
    return { course, lessons };
  },

  async addModule(course, { title, goal }) {
    const { db } = requireFirebaseClient();
    const modules = addModule(sortedModules(course), { title, goal });
    await setDoc(doc(db, 'curriculumLessons', course.id), { modules, updatedAt: new Date().toISOString() }, { merge: true });
    return modules;
  },

  async updateModule(course, lessons, moduleId, changes) {
    const { db } = requireFirebaseClient();
    return saveModules(db, course, updateModule(sortedModules(course), moduleId, changes), lessons);
  },

  async moveModule(course, lessons, moduleId, step) {
    const { db } = requireFirebaseClient();
    return saveModules(db, course, moveModule(sortedModules(course), moduleId, step), lessons);
  },

  async addLesson(course, module, lessons, { title, topicLine }, { user }) {
    const { db } = requireFirebaseClient();
    const order = Math.max(0, ...moduleLessons(lessons, module.id).map((lesson) => Number(lesson.order) || 0)) + 1;
    const id = newLessonId(course.id);
    const record = buildLessonDoc(course, module, { title, topicLine }, { order, user });
    await setDoc(doc(db, 'curriculumLessons', id), record);
    return { id, ...record };
  },

  async updateLesson(lessonId, { title, topicLine }) {
    assertId(lessonId);
    const { db } = requireFirebaseClient();
    const clean = (value, max) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
    await setDoc(doc(db, 'curriculumLessons', lessonId), { title: clean(title, 160), languageFocus: clean(topicLine, 240), goal: clean(topicLine, 240), updatedAt: new Date().toISOString() }, { merge: true });
  },

  // „Kinnita”: the assistant's draft becomes an ordinary lesson of the course
  async confirmDraft(lessonId, { user }) {
    assertId(lessonId);
    const { db } = requireFirebaseClient();
    await setDoc(doc(db, 'curriculumLessons', lessonId), { courseDraft: false, courseDraftConfirmedAt: new Date().toISOString(), courseDraftConfirmedBy: user?.uid || '' }, { merge: true });
  },

  // only a lesson without any sheet (so without assignments) — checked again here against the worksheets subcollection
  async deleteLesson(lesson) {
    assertId(lesson?.id);
    const { db } = requireFirebaseClient();
    const sheets = await getDocs(collection(db, 'curriculumLessons', lesson.id, 'worksheets'));
    if (!canDeleteLesson(lesson, sheets.docs)) throw new Error('Tunnil on juba leht: seda tundi ei saa kustutada.');
    await deleteDoc(doc(db, 'curriculumLessons', lesson.id));
  },

  // „✦ Jätka minu näidise järgi”: a pending request on the course document; the assistant works offline (v1)
  async requestContinue(course, moduleId, { user }) {
    const { db } = requireFirebaseClient();
    const current = await readCourse(db, course.id);
    if (pendingRequest(current, moduleId)) return current.continueRequests;
    const request = continueRequest(moduleId, { user });
    await setDoc(doc(db, 'curriculumLessons', course.id), { continueRequests: arrayUnion(request), updatedAt: request.at }, { merge: true });
    return [...(current.continueRequests || []), request];
  },
};
