// „Kokkuvõte” of one subject (kontrollija 2026-12-09, B3): a card with several subjects shows one subject at a time
// (StudentProfilePage's switcher). The card already filters `lessons` and `schedule`; this filters what the tab reads
// itself — worksheets, lesson recordings, Harjuta words and Harjuta days — the same way, for admins and teachers.
// Pure: nothing is read or written.
import { itemSubject, mainSubject, subjectName, subjectsOf } from './subjects.js';

const ESTONIAN = 'Eesti keel';
const ENGLISH = 'Inglise keel';
const day = (value) => String(value || '').slice(0, 10);

/**
 * The subject of a worksheet: its Õppevara lesson's `subject` (every course record has one), else an English course id
 * (`en-…`), else the teacher who gave it (subjects.itemSubject by teacherUid). The sheet's own `subject` is the card's
 * main subject at the time it was given (homework.js), so it is the last resort only.
 */
export function workSubject(assignment = {}, { student = null, curriculumById = new Map() } = {}) {
  const lessonId = String(assignment?.lessonId || '');
  const fromCourse = subjectName(curriculumById.get(lessonId)?.subject);
  if (fromCourse) return fromCourse;
  if (/^en-/i.test(lessonId)) return ENGLISH;
  const byTeacher = itemSubject({ teacherUid: assignment?.assignedBy || assignment?.teacherUid || '', teacher: assignment?.teacherName || '' }, student);
  return byTeacher || subjectName(assignment?.subject) || ESTONIAN;
}

/** The subject of a lesson recording: English lessons are recorded with `language: 'en'`, the rest is Estonian. */
export const recordingSubject = (recording = {}) => (recording?.language === 'en' ? ENGLISH : ESTONIAN);

/**
 * The card seen as one subject: its enrollment of that subject only, so estimateLevels() and the course read that
 * subject's level and target. '' → the card as is.
 */
export function studentForSubject(student, subject = '') {
  if (!student || !subject) return student;
  const tracks = (Array.isArray(student.enrollments) ? student.enrollments : []).filter((t) => t && subjectName(t.subject || student.subject) === subject);
  if (!tracks.length) return { ...student, subject };
  return { ...student, subject, enrollments: tracks };
}

/**
 * What the tab reads, kept to one subject ('' = all, as before). `lessons` = the card's lessons of that subject (already
 * filtered by the card); recordings of a subject that has no language of its own (Matemaatika) are kept by the days of
 * its lessons. Harjuta (words, practice days, grammar) is Estonian only: another subject gets none of it; a word taken
 * from a recorded English lesson (`invitationId`) belongs to English.
 */
export function forSubject({ subject = '', student = null, lessons = [], assignments = [], recordings = [], words = [], practice = null, curriculum = [] } = {}) {
  if (!subject) return { assignments, recordings, words, practice };
  const curriculumById = new Map((curriculum || []).map((c) => [c?.id, c]));
  const lessonDays = new Set(lessons.map((l) => day(l?.date)).filter(Boolean));
  const languageOf = (s) => (s === ENGLISH || s === ESTONIAN ? s : '');
  const ownLanguage = languageOf(subject);
  const keepRecording = (r) => (ownLanguage ? recordingSubject(r) === ownLanguage : lessonDays.has(day(r?.startedAt)));
  const keptRecordings = recordings.filter(keepRecording);
  const recordingLanguage = new Map(recordings.map((r) => [r?.invitationId || r?.id, recordingSubject(r)]));
  const wordSubject = (w) => recordingLanguage.get(w?.invitationId) || ESTONIAN;
  return {
    assignments: assignments.filter((a) => workSubject(a, { student, curriculumById }) === subject),
    recordings: keptRecordings,
    words: subject === ESTONIAN ? words.filter((w) => wordSubject(w) === ESTONIAN) : words.filter((w) => wordSubject(w) === subject),
    practice: subject === ESTONIAN ? practice : null,
  };
}


/**
 * The subject „Kokkuvõte” is about: the chosen one; on a card with several subjects and „all” chosen, its main subject
 * (a summary of two languages at once means nothing: levels, course and mistakes would mix). '' = one subject, as is.
 */
export function summarySubject(student, chosen = '') {
  if (chosen) return subjectName(chosen);
  return subjectsOf(student || {}).length > 1 ? mainSubject(student) : '';
}

/**
 * The card's lessons / schedule of that subject when „all” is chosen (the card filters only a chosen subject). An old
 * record whose subject cannot be told (no subject, no matching teacher) stays: it is more likely the main subject's.
 */
export const itemsOfSubject = (items = [], subject = '', student = null) => (subject ? items.filter((item) => { const own = itemSubject(item, student); return !own || own === subject; }) : items);
