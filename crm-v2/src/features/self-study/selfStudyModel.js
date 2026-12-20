import { LEVELS, coursePath, courseKeyFor } from '../students/levelProgress.js';
import { learnerCourse } from '../students/learnerCourse.js';
import { mainSubject, tracksOf } from '../students/subjects.js';
import { PED_LEVEL } from '../curriculum/pedCurriculum.js';

// „Õpi ise” (owner 2026-10-12): the course on one's own. Progress of a lesson = its three sheets (Avasta, Harjuta,
// Kasuta) from the student's worksheet assignments (self-study or given by the teacher), whatever the source.
export const PHASES = [
  { key: 'discover', label: 'Avasta' },
  { key: 'practice', label: 'Harjuta' },
  { key: 'transfer', label: 'Kasuta' },
];

const phaseOf = (assignment) => assignment.phase || assignment.worksheetDoc?.meta?.phase || '';
const pct = (assignment) => {
  const score = assignment.score;
  if (score && Number.isFinite(score.pct)) return score.pct;
  if (score && score.total) return Math.round((score.correct / score.total) * 100);
  return null;
};

// { `${lessonId}|${phase}`: { status: 'done' | 'started', pct, assignment, retry } } — a done sheet wins over an open
// one; of several done copies (a sheet done again, „Õpi ise” 2026-12-13) the BEST result counts; `retry` = the newest
// open copy of a sheet already done (a new try begun and not finished yet), else null
export function progressMap(assignments = []) {
  const map = {};
  const retries = {};
  const stamp = (item) => Date.parse(item.assignedAt || '') || 0;
  for (const assignment of assignments) {
    const phase = phaseOf(assignment);
    if (!assignment.lessonId || !phase) continue;
    const key = `${assignment.lessonId}|${phase}`;
    const done = assignment.status === 'done' || Boolean(assignment.completedAt);
    const entry = { status: done ? 'done' : 'started', pct: done ? pct(assignment) : null, assignment };
    if (!done && (!retries[key] || stamp(assignment) >= stamp(retries[key]))) retries[key] = assignment;
    const before = map[key];
    if (!before || (done && before.status !== 'done') || (done && (entry.pct ?? -1) > (before.pct ?? -1))) map[key] = entry;
  }
  for (const [key, entry] of Object.entries(map)) entry.retry = entry.status === 'done' ? retries[key] || null : null;
  return map;
}

export function lessonProgress(lessonId, map) {
  const phases = PHASES.map((phase) => ({ ...phase, ...(map[`${lessonId}|${phase.key}`] || { status: 'none', pct: null }) }));
  return { phases, done: phases.filter((phase) => phase.status === 'done').length };
}

// „Õpi ise” one lesson at a time (owner 2026-12-13, mockup „Да”): the next lesson opens when this one is done —
// its three sheets submitted and the mean of the automatically scored ones (pct not null) at least PASS_PCT. Unscored
// sheets (writing, speaking) count once submitted; no scored sheet at all → submitted is enough.
export const PASS_PCT = 70;

/** → { phases, submitted (all three done), pct (mean of the scored done sheets or null), passed, weakest (the scored
 *  done phase with the lowest result, for „Tee uuesti”, or null) } */
export function lessonResult(lessonId, map) {
  const { phases, done } = lessonProgress(lessonId, map);
  const scored = phases.filter((phase) => phase.status === 'done' && phase.pct !== null && phase.pct !== undefined);
  const mean = scored.length ? Math.round(scored.reduce((sum, phase) => sum + phase.pct, 0) / scored.length) : null;
  const submitted = done === PHASES.length;
  const weakest = scored.reduce((low, phase) => (!low || phase.pct < low.pct ? phase : low), null);
  return { phases, submitted, pct: mean, passed: submitted && (mean === null || mean >= PASS_PCT), weakest };
}

// a sheet the learner really began: done, in progress or with answers. A sheet the teacher assigned and he never opened
// (status 'new') is not „begun” — it must not pull „Järgmine tund” back to an old homework of module 1 (2026-12-10).
const begun = (entry) => entry.status === 'done' || (entry.assignment?.status && entry.assignment.status !== 'new')
  || Object.keys(entry.assignment?.answers || {}).length > 0;
// the course's main line: the id ends in a number (b1b2-006); side modules (b1b2-k01 „Käänete kordamine”, a2b1-s03)
// are extra sheets the teacher gives by hand and never the next lesson of the course
const isMainLine = (lesson) => /-\d+$/.test(String(lesson?.id || ''));

/**
 * Where to go on in the shown course (owner 2026-12-10: „не начинать с незаконченных уроков ниже”, the module by the
 * lessons held). Lessons held with the teacher in this course (`held`) → the first lesson after the last held one that
 * is not held and not done (a sheet given from a far module — exam writing as extra — does not jump the course).
 * Nothing held → from the furthest lesson with a sheet (given by the teacher or begun) on, the first he began and did
 * not finish, else the first he has not begun. Old unfinished lessons before that point stay in the course list but
 * never pull „Järgmine tund” back; side modules are never the next lesson. → the lesson or null (all done)
 */
export function nextLesson(lessons = [], map = {}, held = new Set()) {
  const line = lessons.filter(isMainLine);
  const list = line.length ? line : lessons;
  const isBegun = (lesson) => PHASES.some((phase) => map[`${lesson.id}|${phase.key}`] && begun(map[`${lesson.id}|${phase.key}`]));
  const given = (lesson) => PHASES.some((phase) => map[`${lesson.id}|${phase.key}`]);
  const last = (test) => list.reduce((found, lesson, index) => (test(lesson) ? index : found), -1);
  const lastHeld = last((lesson) => held.has(lesson.id));
  const open = (lesson) => !held.has(lesson.id) && lessonProgress(lesson.id, map).done < 3;
  if (lastHeld >= 0) return list.slice(lastHeld + 1).find(open) || null;
  const ahead = list.slice(Math.max(0, last(given))).filter(open);
  return ahead.find(isBegun) || ahead.find((lesson) => !isBegun(lesson)) || null;
}

// „Minu kursus” for a student with a teacher, variant C (owner 2026-12-11: pered näevad ainult seda, mida avame): only
// (1) lessons with a sheet the teacher gave him and (2) lessons he has passed — held with the teacher (marked
// „Toimunud”) or a sheet submitted — for review. Everything else of the course stays out of the page; the next lesson
// is shown apart, its title only, locked (`nextLocked`) unless the teacher already gave its sheets.
// → { modules: [{ ...module, lessons: [{ ...lesson, passed }] }] (only modules with a lesson left), nextLocked }
export function openedCourse(modules = [], map = {}, held = new Set(), next = null) {
  const sheets = (lesson) => PHASES.map((phase) => map[`${lesson.id}|${phase.key}`]).filter(Boolean);
  const passed = (lesson) => held.has(lesson.id) || sheets(lesson).some((entry) => entry.status === 'done');
  const opened = modules
    .map((module) => ({ ...module, lessons: module.lessons.filter((lesson) => passed(lesson) || sheets(lesson).length).map((lesson) => ({ ...lesson, passed: passed(lesson) })) }))
    .filter((module) => module.lessons.length);
  return { modules: opened, nextLocked: Boolean(next) && !sheets(next).length };
}

/**
 * „Minu kursus” for a self-study card (owner 2026-12-13): one lesson at a time. A lesson is done when held with the
 * teacher or lessonResult().passed. `next` = the first main-line lesson (id ends in a number) not done. Open: the done
 * lessons (for review), `next`, every lesson with a sheet already (given by the teacher out of order or begun before —
 * work once begun never closes) and the side modules (as before). Every other lesson is locked.
 * → { modules: [{ ...module, lessons: [{ ...lesson, passed (may open its sheets), locked, done, result }] }], next }
 */
export function selfStudyCourse(modules = [], map = {}, held = new Set()) {
  const all = modules.flatMap((module) => module.lessons);
  const line = all.filter(isMainLine);
  const isDone = (lesson) => held.has(lesson.id) || lessonResult(lesson.id, map).passed;
  const next = (line.length ? line : all).find((lesson) => !isDone(lesson)) || null;
  const hasSheet = (lesson) => PHASES.some((phase) => map[`${lesson.id}|${phase.key}`]);
  const view = modules.map((module) => ({
    ...module,
    lessons: module.lessons.map((lesson) => {
      const done = isDone(lesson);
      const open = done || lesson.id === next?.id || hasSheet(lesson) || (line.length > 0 && !isMainLine(lesson));
      return { ...lesson, passed: open, locked: !open, done, result: lessonResult(lesson.id, map) };
    }),
  }));
  return { modules: view, next };
}

// a course lesson held with the teacher (Live Classroom, the calendar topic) counts as done like its three sheets
export const heldCourseLessons = (lessons = []) => new Set(lessons.filter((lesson) => lesson.topicLessonId && (!lesson.status || lesson.status === 'Toimunud')).map((lesson) => lesson.topicLessonId));

const CHILDREN_COURSE = /^(Eelkool|Kooliks valmis|\d+\.–\d+\. klass)/;
const gradeOf = (student) => Number(String(student?.grade || '').match(/\d+/)?.[0]) || 0;

/**
 * Which courses a card is offered in „Minu kursus” and which opens. Courses are transitions named by the level they lead
 * to („B2” = B1→B2, „C1” = B2→C1; owner 2026-11-02), so a card opens the course AFTER its level: B1 → „B2”, B2 → „C1” —
 * also when its target is reached or below its level (a card „B2, target B1” is not sent back to B1→B2). A course below
 * the card's level is offered only when he has work in it (a lesson held or a sheet given by the teacher); the course
 * of the level he already has (B1 for a B1 card) is not. A course named by a non-CEFR level („Eelkool”, „9. klass”).
 * A card with no matching course sees all but the children's courses, which a pupil above grade 3 is not offered.
 * `lessons` = his journal: the course he is on (learnerCourse.js) opens first when it is offered.
 * A private course (PRIVATE_COURSES) is never offered by any of these rules: only a card that names it in
 * `extraCourses` (an array of catalogue level keys, set by the admin) sees it — next to its own courses, not instead.
 * → { offered: catalogue levels, current: the one to open }
 */
export function courseChoice(student, levels = [], touchedLessonIds = new Set(), lessons = []) {
  const extra = extraCoursesOf(student);
  const all = levels;
  levels = levels.filter((entry) => !PRIVATE_COURSES.has(entry.key));
  const assigned = all.filter((entry) => extra.has(entry.key));
  if (!student) return { offered: levels, current: levels[0] || null };
  const choice = courseChoiceOpen(student, levels, touchedLessonIds, lessons);
  if (!assigned.length) return choice;
  // the card's own course still opens first; the assigned course is one more choice on „Minu kursus” (the level
  // buttons), and the one that opens when the catalogue has no other course for him
  const offered = [...choice.offered.filter((entry) => !assigned.includes(entry)), ...assigned];
  return { offered, current: choice.current || assigned[0] };
}

// courses for the teacher himself (owner 2026-12-20: „Õpetaja pedagoogika”, curriculum/pedCurriculum.js): in Õppevara for
// staff, but a learner card sees them only when the card names them in `extraCourses`
export const PRIVATE_COURSES = new Set([PED_LEVEL]);
export const extraCoursesOf = (student) => new Set((Array.isArray(student?.extraCourses) ? student.extraCourses : []).map((key) => String(key || '').trim()).filter(Boolean));

function courseChoiceOpen(student, levels, touchedLessonIds, lessons) {
  const main = mainSubject(student);
  const path = coursePath(student.level, student.targetLevel);
  const exists = (key) => levels.some((entry) => entry.key === key);
  // the course he takes now: the next level's; a level reached (or a target below it) → still the next one, when the
  // catalogue has it (C1 has no C2 course: the C1 course stays)
  const stepOf = (p, subject) => {
    const next = LEVELS[Math.min(LEVELS.length - 1, p.a + 1)];
    return p.reached && exists(courseKeyFor(next, subject)) ? next : p.step;
  };
  // the way from the course after his level to the target's (never the course of the level he already has)
  const way = (p, subject) => { const step = stepOf(p, subject); return [step, ...p.levels.filter((level) => LEVELS.indexOf(level) > LEVELS.indexOf(step))].map((level) => courseKeyFor(level, subject)); };
  // no language level on the card („Eelkool”, „9. klass”, empty): no way to walk, only what the card names
  const wanted = new Set(path.known ? way(path, main) : []);
  tracksOf(student).forEach((track) => {
    const own = coursePath(track.level, '');
    if (track.subject !== main && own.known) way(own, track.subject).forEach((key) => wanted.add(key));
  });
  // a course named by the card's own level is a child's / school course („Eelkool”, „9. klass”), not a CEFR level: „B1”
  // must not pull in „B1 noorkeele õppija” or „B1 eksperimentaalkursus” (courses TO B1, below a B1 card)
  const named = [student.level, ...tracksOf(student).map((track) => track.level)].map((value) => String(value || '').trim()).filter((value) => value && !coursePath(value, '').known);
  const isOwn = (entry) => wanted.has(entry.key) || named.some((name) => entry.key === name || entry.key.startsWith(`${name} `))
    || entry.modules?.some((module) => module.lessons.some((lesson) => touchedLessonIds.has(lesson.id)));
  const own = levels.filter(isOwn);
  const grade = gradeOf(student);
  const offered = own.length ? own : levels.filter((entry) => !(grade > 3 && CHILDREN_COURSE.test(entry.key)));
  // the course he is on (students/learnerCourse.js, the same as Harjuta and the teacher's „Kokkuvõte”): the lessons
  // held with the teacher first, else the card's step
  const byId = new Map(levels.flatMap((entry) => (entry.modules || []).flatMap((module) => module.lessons.map((lesson) => [lesson.id, entry.key]))));
  const held = learnerCourse(lessons, { courseOf: (id) => byId.get(id) || '', cardKey: path.known ? courseKeyFor(stepOf(path, main), main) : '' });
  const current = (held.anyHeld ? offered.find((entry) => entry.key === held.key) : null)
    || (path.known ? offered.find((entry) => entry.key === courseKeyFor(stepOf(path, main), main)) : null)
    || offered.find((entry) => named.some((name) => entry.key === name || entry.key.startsWith(`${name} `)))
    || offered[0] || null;
  return { offered, current };
}
