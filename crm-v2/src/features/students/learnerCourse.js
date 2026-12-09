// „Mis kursusel õpilane on” — ONE rule for Harjuta (practice/studentPractice.js), „Kokkuvõte” and „Õpilase aju”
// (students/studentSummary.js courseModules → brainSummary.js), „Teekond sihttasemeni” (skillEstimate.js
// coursePosition) and the student's „Minu kursus” (self-study/selfStudyModel.js courseChoice). Before 2026-12-10 the
// first two had their own copies that disagreed when the card's course had nothing held (docs/SYSTEM_MAP.md fix 3), and
// the last two looked at the card only.
//
// The rule (pure; each caller passes how a lesson id maps to ITS course key — the practice course 'b1' or the
// Õppevara level 'B1' — and which ids are the course's main line):
//   1. the RECENT_SPINE newest held main-line lessons (journal date, one per lesson id) → the course with most of them;
//      a tie → the card's course when it is one of the tied, else the course of the newest of them. That course is
//      chosen when it has at least HELD_MAJORITY held main-line lessons in all his history ('held').
//   2. else the card's course, when something is held in it or nothing is held at all ('card');
//   3. else the course of his newest held course lesson, side modules included ('newest' — a card left at A2→B1 while
//      the teacher holds one B1→B2 lesson: practice and the course path must not open an empty course).
// → { key, source: 'held' | 'card' | 'newest' | '', count, anyHeld } ('' = no course at all; count = held main-line
// lessons of that course; anyHeld = something is held in a course this caller knows).

export const RECENT_SPINE = 3;
export const HELD_MAJORITY = 2;

// a lesson held with the teacher that names a course lesson (a lesson with no status is an old held one)
export const isHeldCourseLesson = (lesson) => Boolean(lesson?.topicLessonId) && (!lesson.status || lesson.status === 'Toimunud');
// the main line of a course: the id ends in a number (a2b1-013, b1b2-006); side modules (a2b1-s03, b1b2-k04) do not
export const isSpineId = (id) => /-\d+$/.test(String(id || ''));
// A lesson of the course's main line: its id ends in a number (a2b1-013, b1b2-006, en-b2-012). The side modules —
// „Käänete kordamine” (b1b2-k04), „Suuline osa” (a2b1-s03), A2 „Kontrolltöö” (a2-kt01), „Lihtminevik” (a2-l02), the
// e-exam practice (a2b1-ee1-l) — are MODULE.supplement: extra sheets given by hand, listed at the END of the course.
// They never decide where the learner is on the course (kontrollija 2026-12-09, B2).
export function isSpineLesson(lesson, raw = null) {
  if (raw?.supplement === true || raw?.roadmapSupplement === true) return false;
  return /-\d+$/.test(String(lesson?.id || ''));
}

const day = (value) => String(value || '').slice(0, 10);

/**
 * @param {Array} lessons the journal (lessons collection) of one learner
 * @param {{ courseOf: (id: string) => string, isSpine?: (id: string) => boolean, cardKey?: string }} options
 * @returns {{ key: string, source: 'held' | 'card' | 'newest' | '', count: number, anyHeld: boolean }}
 */
export function learnerCourse(lessons = [], { courseOf, isSpine = isSpineId, cardKey = '' } = {}) {
  const held = [...lessons].filter(isHeldCourseLesson)
    .sort((a, b) => day(b.date).localeCompare(day(a.date)))
    .map((lesson) => ({ id: lesson.topicLessonId, key: courseOf(lesson.topicLessonId) || '' }))
    .filter((lesson) => lesson.key);
  const spineCount = (key) => new Set(held.filter((lesson) => lesson.key === key && isSpine(lesson.id)).map((lesson) => lesson.id)).size;
  const seen = new Set();
  const recent = held.filter((lesson) => isSpine(lesson.id) && !seen.has(lesson.id) && seen.add(lesson.id)).slice(0, RECENT_SPINE);
  if (recent.length) {
    const counts = new Map();
    recent.forEach((lesson) => counts.set(lesson.key, (counts.get(lesson.key) || 0) + 1));
    const top = Math.max(...counts.values());
    const tied = [...counts.keys()].filter((key) => counts.get(key) === top);
    const key = tied.length === 1 ? tied[0] : tied.includes(cardKey) ? cardKey : recent[0].key;
    const count = spineCount(key);
    if (count >= HELD_MAJORITY) return { key, source: 'held', count, anyHeld: true };
  }
  const anyHeld = held.length > 0;
  if (cardKey && (!anyHeld || held.some((lesson) => lesson.key === cardKey))) return { key: cardKey, source: 'card', count: spineCount(cardKey), anyHeld };
  if (anyHeld) return { key: held[0].key, source: 'newest', count: spineCount(held[0].key), anyHeld };
  return { key: '', source: '', count: 0, anyHeld };
}
