// One-tap „Toimunud” outside the calendar (the dashboard „Märkimata tunnid”, the „Märkimata tunnid” page, „Täna”):
// before 2026-12-10 these wrote the mark with NO topic, while the calendar's own one-tap button wrote its suggestion —
// so the same tap gave a course lesson in one place and nothing in another (docs/SYSTEM_MAP.md fix 4; of 315 marks in a
// month 108 had no topic). Now every one-tap mark writes the calendar's rule (features/calendar/lessonTopic.js
// markTopicFields), with topicSource 'suggested'. A read that fails never blocks the mark: it is written without a
// topic, as before.
import { buildTopicCatalog, markHistory, markTopicFields } from '../../features/calendar/lessonTopic.js';
import { LessonNoteMissing, isLessonNoteReady } from '../../features/calendar/lessonNote.js';
import { loadMarkAssist } from '../../features/calendar/markAssist.js';
import { loadWordsForLessons } from '../../features/vocabulary/lessonWords.js';
import { lessonRecordingsService } from './lessonRecordings.js';
import { libraryService } from './library.js';
import { lessonsService } from './lessons.js';
import { studentsService } from './students.js';

let catalogOnce = null;
// the course catalogue, read once per session (the curriculum lessons); null when it cannot be read
export function topicCatalog(load = () => libraryService.listCurriculum()) {
  if (!catalogOnce) {
    catalogOnce = Promise.resolve().then(load).then((lessons) => buildTopicCatalog(lessons || [])).catch(() => { catalogOnce = null; return null; });
  }
  return catalogOnce;
}
export const resetTopicCatalog = () => { catalogOnce = null; };

// the learner's marks this user may read: an admin by student, a teacher his own journal (the rules need teacherUid)
async function readHistory(item, user, lessons) {
  if (Array.isArray(lessons)) return lessons;
  return lessonsService.listForCalendar({ teacherUid: item.teacherUid || user?.uid || '' }).catch(() => []);
}

/**
 * The fields of a one-tap mark: `{ status }` plus, for „Toimunud”, the suggested topic. `lessons` = a journal the caller
 * already has (any learners; filtered here), else it is read. `deps` replace the reads in tests.
 */
export async function oneTapMarkFields(item, user, { status = 'Toimunud', lessons, deps = {} } = {}) {
  if (status !== 'Toimunud' || !item?.studentId) return { status };
  try {
    const [catalog, student, journal] = await Promise.all([
      (deps.catalog || topicCatalog)(),
      Promise.resolve().then(() => (deps.student || ((id) => studentsService.getById(id)))(item.studentId)).catch(() => null),
      deps.history ? deps.history(item, user) : readHistory(item, user, lessons),
    ]);
    return { ...markTopicFields(catalog, { student, history: markHistory(journal || [], item.studentId) }), status };
  } catch {
    return { status };
  }
}

// the mark itself through the calendar's path (lessons.completeFromSchedule). A „Toimunud” carries the teacher's note
// (owner 2026-12-13, features/calendar/lessonNote.js): without one nothing is written (the caller asks with
// askLessonNote first); an absence needs none.
// `fields` (owner 2026-12-13, the mark window — LessonNoteHost askLessonMark): what the teacher saw and chose there
// (the course lesson when he changed it, `difficulties`, `noteSource`); they win over the one-tap suggestion.
export async function markHeldWithTopic(item, user, { status = 'Toimunud', lessons, deps, notes = '', fields: chosen = {} } = {}) {
  if (status === 'Toimunud' && !isLessonNoteReady(notes)) throw new LessonNoteMissing();
  const fields = await oneTapMarkFields(item, user, { status, lessons, deps });
  return lessonsService.completeFromSchedule(item, user, status === 'Toimunud' ? { ...fields, ...chosen, notes: String(notes).trim() } : fields);
}

/**
 * What the mark window shows before the teacher types (features/calendar/markAssist.js): the offered course lesson and,
 * for a recorded lesson, the chips, the note draft and the recording's own course lesson. `known` = what the caller
 * already has ({ catalog, student, lessons }) so nothing is read twice.
 */
export function markAssistFor(item, user, known = {}) {
  return loadMarkAssist(item, user, {
    catalog: () => (known.catalog ? known.catalog : topicCatalog()),
    student: (id) => (known.student ? known.student : studentsService.getById(id)),
    history: (lesson, actor) => readHistory(lesson, actor, known.lessons),
    recordings: (query) => lessonRecordingsService.findForLesson(query),
    words: (ids) => loadWordsForLessons(ids),
  });
}
