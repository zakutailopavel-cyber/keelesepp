// Staff-only companion of a lesson record (owner 2026-12-14: families see only what we open). The lesson record
// (`lessons/{id}`) is read by the student and the parents, so what the teacher marks for staff eyes — „Mis oli raske?”
// (`difficulties`) and that the note was the confirmed draft of the recording (`noteSource`) — lives here:
//   lessonStaffMarks/{lessonId}  { studentId, teacherUid, date, time, difficulties: [key], noteSource?, updatedAt, updatedByUid }
//     read / written by admins and the lesson's or the card's teachers (firestore.rules); never by a family account.
//   practiceFocus/{studentId}    { topics: { cases?, order?, verb? }, updatedAt, updatedByUid }
//     the only part „Harjuta” needs in the learner's own browser: weights of the grammar topics of his last marked
//     lessons (features/calendar/lessonDifficulty.js practiceFocusTopics) — no lesson, no date, no text.
// Every write here is a companion of a lesson mark and must never break the mark itself: callers use the `…Quiet`
// variants, which report a failure (e.g. the rules not deployed yet) and go on.
import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { cleanDifficulties, practiceFocusTopics } from '../../features/calendar/lessonDifficulty.js';

const MARKS = 'lessonStaffMarks';
const FOCUS = 'practiceFocus';

export const normalizeStaffMark = (id, data = {}) => ({ id, ...data, difficulties: cleanDifficulties(data.difficulties) });

// the stored document of one lesson's mark (pure; the rules check the same keys)
export function staffMarkValue(lesson, { difficulties, noteSource = '' } = {}, user, now = new Date().toISOString()) {
  return {
    studentId: lesson.studentId,
    teacherUid: lesson.teacherUid || '',
    date: lesson.date || '',
    time: lesson.time || '',
    difficulties: cleanDifficulties(difficulties),
    ...(noteSource === 'draft' ? { noteSource: 'draft' } : {}),
    updatedAt: now,
    updatedByUid: user?.uid || '',
  };
}

const quiet = (label, run) => Promise.resolve().then(run).catch((error) => {
  globalThis.console?.warn?.(`[lessonStaffMarks] ${label}: ${error?.code || error?.message || error}`);
  return null;
});

export const lessonStaffMarksService = {
  /** the mark of one held lesson; `details.difficulties` must be a list (an empty one = „nothing was hard”) */
  async save(lesson, details = {}, user) {
    if (!lesson?.id || !lesson.studentId || !Array.isArray(details.difficulties)) return null;
    const { db } = requireFirebaseClient();
    const value = staffMarkValue(lesson, details, user);
    await setDoc(doc(db, MARKS, lesson.id), value);
    return normalizeStaffMark(lesson.id, value);
  },
  async remove(lessonId) {
    if (!lessonId) return;
    const { db } = requireFirebaseClient();
    await deleteDoc(doc(db, MARKS, lessonId));
  },
  /** every mark of one student card (an admin or a teacher of the card) */
  async listForStudent(studentId) {
    if (!studentId) return [];
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, MARKS), where('studentId', '==', studentId)));
    return snapshot.docs.map((item) => normalizeStaffMark(item.id, item.data()));
  },
  /** rewrites the card's `practiceFocus` from its marks */
  async refreshFocus(studentId, user) {
    if (!studentId) return null;
    const { db } = requireFirebaseClient();
    const topics = practiceFocusTopics(await lessonStaffMarksService.listForStudent(studentId));
    await setDoc(doc(db, FOCUS, studentId), { topics, updatedAt: new Date().toISOString(), updatedByUid: user?.uid || '' });
    return topics;
  },
  /** the learner's (or a staff preview's) read of the focus → topics map, {} when there is none */
  async focusFor(studentId) {
    if (!studentId) return {};
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, FOCUS, studentId));
    const topics = snapshot.exists() ? snapshot.data()?.topics : null;
    return topics && typeof topics === 'object' ? topics : {};
  },

  // companions of a lesson mark: never throw
  async saveQuiet(lesson, details, user) {
    if (!Array.isArray(details?.difficulties)) return null;
    const mark = await quiet('save', () => lessonStaffMarksService.save(lesson, details, user));
    if (mark) await quiet('focus', () => lessonStaffMarksService.refreshFocus(lesson.studentId, user));
    return mark;
  },
  async removeQuiet(lesson, user) {
    if (!lesson?.id) return;
    await quiet('remove', () => lessonStaffMarksService.remove(lesson.id));
    if (lesson.studentId) await quiet('focus', () => lessonStaffMarksService.refreshFocus(lesson.studentId, user));
  },
};
