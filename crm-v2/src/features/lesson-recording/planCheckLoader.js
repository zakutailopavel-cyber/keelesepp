// „Kas tund läks plaani järgi?” — the reads behind lessonPlanMatch.planCheck for one recorded lesson: the lesson's mark
// (its course lesson = `topicLessonId`), the topic catalogue and the key words of that course level. Every dependency
// can be replaced in tests; nothing is written here.
import { levelLessons } from '../calendar/markAssist.js';
import { courseOfLessonId } from '../practice/studentPractice.js';
import { grammarLabel, plannedGrammar } from '../practice/engine/grammar.js';
import { dayKey } from './lessonTimeline.js';
import { matchCourseLesson, planCheck } from './lessonPlanMatch.js';

const isHeld = (lesson) => !lesson?.status || lesson.status === 'Toimunud';

/** the held mark of the recording's day (the calendar lesson it was recorded in), or null */
export function markOfRecording(recording, lessons = []) {
  const day = recording?.occurrenceDate || dayKey(recording?.startedAt);
  const sameDay = lessons.filter((lesson) => lesson?.studentId === recording?.studentId && lesson.date === day && isHeld(lesson));
  return sameDay.find((lesson) => recording?.scheduleId && lesson.scheduleId === recording.scheduleId) || sameDay[0] || null;
}

/**
 * deps: lessons(studentId) → the learner's marks; catalog() → topic catalogue | null; words(ids) → { id: [{ et }] }.
 * → { check: planCheck(), mark, lesson } — `mark` null when the lesson is not marked (then the check is grey).
 */
export async function loadPlanCheck(recording, deps = {}) {
  const safe = (run, fallback) => Promise.resolve().then(run).catch(() => fallback);
  const [lessons, catalog] = await Promise.all([safe(() => deps.lessons?.(recording.studentId), []), safe(() => deps.catalog?.(), null)]);
  const mark = markOfRecording(recording, lessons || []);
  const marked = mark?.topicLessonId ? catalog?.byId.get(mark.topicLessonId) || null : null;
  // without a course lesson on the mark the recording is still compared with the learner's last course level
  const anchor = marked || (lessons || []).filter(isHeld).sort((a, b) => String(b.date).localeCompare(String(a.date))).map((l) => catalog?.byId.get(l.topicLessonId)).find(Boolean) || null;
  const level = anchor ? levelLessons(catalog, anchor.level) : [];
  const words = level.length ? await safe(() => deps.words?.(level.map((lesson) => lesson.id)), {}) || {} : {};
  const match = matchCourseLesson({ transcript: recording.transcript, candidates: level.map((lesson) => ({ ...lesson, words: words[lesson.id] || [] })) });
  const course = marked ? courseOfLessonId(marked.id) : '';
  const lesson = marked ? { ...marked, words: words[marked.id] || [], grammar: [...new Set(plannedGrammar(course, marked.id))].map((id) => grammarLabel(id)) } : null;
  const check = planCheck({ transcript: recording.transcript, lesson, match });
  return { check, mark, lesson, other: check.other ? { ...check.other, lesson: catalog?.byId.get(check.other.id) || null } : null };
}
