// FAKE grammar results for the lab only (tasks-lab.html?view=harjuta&grammatika=1): the demo card (A2 → B1 course) has
// held its first 12 lessons; some topics learned, the current one weak, seven wrong sentences. Nothing here is real data.
import { COURSE_LOADERS } from '../../features/worksheet-generator/admin/course/courseLoaders.js';
import { extractCourseItems } from '../../features/practice/engine/extract.js';
import { coveredPool } from '../../features/practice/studentPractice.js';
import { shift } from './demoTasks.js';

export async function grammarLab(today) {
  const { MODULES } = await COURSE_LOADERS.b1();
  const items = extractCourseItems('b1', MODULES);
  const ids = [...new Set(items.filter((item) => !item.supplement).map((item) => item.lessonId))].slice(0, 12);
  const lessons = ids.map((topicLessonId, index) => ({ id: `lab-${index}`, topicLessonId, status: 'Toimunud', date: shift(today, -(40 - index * 3)) }));
  const pool = coveredPool(items, lessons);
  const recent = (right, of = 20) => Array.from({ length: of }, (_, index) => index < right);
  const point = (right, of, extra = {}) => ({ right, asked: of, lastAt: today, recent: recent(right, of), ...extra });
  const wrong = pool.filter((item) => item.grammar.includes('negation')).slice(0, 7).map((item) => ({ id: item.id, at: today }));
  return {
    lessons,
    grammar: {
      at: today,
      points: {
        locatives: point(19, 20, { ok: shift(today, -3), test: 90 }),
        'past-simple': point(17, 20, { ok: shift(today, -20), test: 80, lastAt: shift(today, -18) }),
        negation: point(11, 19, { test: 60 }),
      },
      wrong,
      seen: [],
      types: [],
    },
  };
}
