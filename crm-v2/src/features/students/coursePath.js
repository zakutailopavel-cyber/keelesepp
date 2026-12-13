// „Rada” on the student's home (owner 2026-12-13, mockup B): the course's main line as a short path of about five
// nodes — the two last done lessons, the current one, what comes next. Pure; it decides nothing of its own and opens
// nothing new: which lesson is next, done or locked is read from self-study/selfStudyModel.js, the same as „Minu kursus”.
//   a self-study card      selfStudyCourse(): one lesson at a time, the next opens at ≥ PASS_PCT; the following lessons
//                          of the module are shown locked, and the module's end as a trophy when it is near
//   a student with a teacher (variant C, owner 2026-12-11: families see only what we open): the lessons he passed, then
//                          the ONE next lesson — open when the teacher gave its sheets, else „Avaneb tunnis”. Nothing
//                          after it is named.
import {
  PASS_PCT, PHASES, courseChoice, heldCourseLessons, isMainLine, lessonResult, nextLesson, openedCourse, progressMap, selfStudyCourse,
} from '../self-study/selfStudyModel.js';

export { PASS_PCT };
// a module's own check lesson gets the trophy itself
const EXAM = /eksam|kontroll|proovitöö/i;
export const lessonLink = (id) => `/student/kursus?tund=${encodeURIComponent(id)}`;
const titleOf = (lesson) => `${lesson.number ? `${lesson.number}. ` : ''}${lesson.title || ''}`;
const node = (lesson, kind, extra = {}) => ({ key: lesson.id, id: lesson.id, kind, title: titleOf(lesson), exam: EXAM.test(lesson.title || ''), to: lessonLink(lesson.id), ...extra });

/**
 * → null (no card, no course) or
 * { selfStudy, course: { key, label }, total (lessons of the main line), position (the current lesson's place, 1-based;
 *   total when all is done), allDone,
 *   nodes: [{ key, id, kind, title, exam, to, pct, action, sheets }] } where kind is
 *     'done'     passed; pct = the mean of its scored sheets or null
 *     'current'  open now; action 'start' | 'continue' | 'retry' (under PASS_PCT, pct given); sheets = sheets left
 *     'waiting'  the next lesson of a student with a teacher, not given yet („Avaneb tunnis”)
 *     'open'     a later self-study lesson already open (the teacher gave a sheet out of order)
 *     'locked'   a later self-study lesson
 *     'trophy'   the end of the module / of the course (no lesson, no link)
 */
export function coursePath({ students = [], catalog, assignments = [], lessons = [], before = 2, after = 2 } = {}) {
  const student = students.find((item) => item.isSelfStudent) || students[0];
  if (!student || !catalog?.levels?.length) return null;
  const held = heldCourseLessons(lessons);
  const touched = new Set([...held, ...assignments.map((item) => item.lessonId).filter(Boolean)]);
  const { current } = courseChoice(student, catalog.levels, touched, lessons);
  const modules = current?.modules || [];
  const all = modules.flatMap((module) => module.lessons.map((lesson) => ({ ...lesson, moduleKey: module.key })));
  const mainLine = all.filter(isMainLine);
  const line = mainLine.length ? mainLine : all;
  if (!line.length) return null;
  const map = progressMap(assignments);
  const selfStudy = Boolean(student.isSelfStudent);
  const base = { selfStudy, course: { key: current.key, label: current.label }, total: line.length };
  const end = { key: 'course-end', kind: 'trophy', title: 'Kursus on tehtud', ru: 'курс пройден', done: true };
  const done = (lesson) => node(lesson, 'done', { pct: lessonResult(lesson.id, map).pct });

  if (selfStudy) {
    const own = selfStudyCourse(modules, map, held);
    const view = new Map(own.modules.flatMap((module) => module.lessons).map((lesson) => [lesson.id, lesson]));
    const next = own.next;
    const index = next ? line.findIndex((lesson) => lesson.id === next.id) : line.length;
    const passed = line.slice(0, index).filter((lesson) => view.get(lesson.id)?.done).slice(-before).map(done);
    if (!next) return { ...base, position: line.length, allDone: true, nodes: [...passed, end] };
    const result = view.get(next.id).result;
    const sheetsDone = result.phases.filter((phase) => phase.status === 'done').length;
    const retry = result.submitted && !result.passed;
    const here = node(line[index], 'current', {
      action: retry ? 'retry' : result.phases.some((phase) => phase.status !== 'none') ? 'continue' : 'start',
      sheets: PHASES.length - sheetsDone, pct: retry ? result.pct : null,
    });
    // what follows in the same module; the module ends inside the window → its end is the trophy
    const rest = line.slice(index + 1).filter((lesson) => lesson.moduleKey === line[index].moduleKey);
    const ahead = rest.slice(0, after).map((lesson) => node(lesson, view.get(lesson.id)?.locked ? 'locked' : 'open'));
    const nodes = [...passed, here, ...ahead];
    if (rest.length < after && !nodes.slice(passed.length).some((item) => item.exam)) nodes.push({ key: 'module-end', kind: 'trophy', title: 'Mooduli lõpp', ru: 'конец модуля' });
    return { ...base, position: index + 1, allDone: false, nodes };
  }

  const next = nextLesson(all, map, held);
  const opened = openedCourse(modules, map, held, next);
  const order = new Map(all.map((lesson, index) => [lesson.id, index]));
  const limit = next ? order.get(next.id) : Infinity;
  const inLine = new Set(line.map((lesson) => lesson.id));
  const passed = opened.modules.flatMap((module) => module.lessons)
    .filter((lesson) => lesson.passed && lesson.id !== next?.id && inLine.has(lesson.id) && order.get(lesson.id) < limit)
    .slice(-before).map(done);
  if (!next) return { ...base, position: line.length, allDone: true, nodes: [...passed, end] };
  const given = PHASES.map((phase) => map[`${next.id}|${phase.key}`]).filter(Boolean);
  const left = given.filter((entry) => entry.status !== 'done').length;
  const begun = given.some((entry) => entry.status === 'done' || (entry.assignment?.status && entry.assignment.status !== 'new'));
  const here = !opened.nextLocked && left > 0
    ? node(next, 'current', { action: begun ? 'continue' : 'start', sheets: left, pct: null })
    : node(next, 'waiting');
  return { ...base, position: Math.max(1, line.findIndex((lesson) => lesson.id === next.id) + 1), allDone: false, nodes: [...passed, here] };
}
