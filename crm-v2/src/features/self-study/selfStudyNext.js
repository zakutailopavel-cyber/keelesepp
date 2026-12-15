import { buildTopicCatalog } from '../calendar/lessonTopic.js';
import { courseChoice, heldCourseLessons, lessonProgress, progressMap, selfStudyCourse } from './selfStudyModel.js';

// only the course itself (roadmapManaged lessons): old hand-made library lessons — some named after a student — and
// their modules without sheets stay out of a student's course map
export const courseLessons = (lessons = []) => (lessons.some((lesson) => lesson.roadmapManaged) ? lessons.filter((lesson) => lesson.roadmapManaged) : lessons);
export const courseCatalog = (curriculum = []) => buildTopicCatalog(courseLessons(curriculum?.curriculumLessons || curriculum || []));

/**
 * The next lesson of a self-study card exactly as „Minu kursus” shows it (owner 2026-12-13: one lesson at a time), for
 * the cabinet's „Kursus” step and the one next step (nextStep.js). → undefined when no card is a self-study one or the
 * course is unknown (callers then keep their old wording); null when the course is all done; else
 * { id, title, number, begun } (begun: a sheet of it opened or done).
 */
export function selfStudyNext({ students = [], catalog, assignments = [], lessons = [] }) {
  const student = students.find((item) => item.isSelfStudent);
  if (!student || !catalog?.levels?.length) return undefined;
  const held = heldCourseLessons(lessons);
  const touched = new Set([...held, ...assignments.map((item) => item.lessonId).filter(Boolean)]);
  const { current } = courseChoice(student, catalog.levels, touched, lessons);
  if (!current) return undefined;
  const map = progressMap(assignments);
  const { next } = selfStudyCourse(current.modules || [], map, held);
  if (!next) return null;
  return { id: next.id, title: next.title || '', number: next.number || null, begun: lessonProgress(next.id, map).phases.some((phase) => phase.status !== 'none') };
}
