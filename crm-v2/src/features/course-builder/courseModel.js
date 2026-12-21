// „Uus kursus” (owner 2026-12-20, docs/COURSE_BUILDER.md): a course made on the website, not in code. Pure helpers —
// the Firestore reads and writes are in services/firebase/courseBuilder.js.
//
// The course itself is one curriculumLessons document with `type: 'course'` (no new collection, no new rules); its
// lessons are ordinary curriculumLessons lessons with `curriculumId` = the course document id and `level` = the course
// title, so Õppevara lists the course as its own level chip. Every reader that lists lessons skips the course document
// (isCourseDoc / withoutCourseDocs).

export const COURSE_TYPE = 'course';
export const COURSE_ID_PREFIX = 'kursus-';

export const isCourseDoc = (record) => Boolean(record) && record.type === COURSE_TYPE;
export const withoutCourseDocs = (records = []) => (records || []).filter((record) => !isCourseDoc(record));
export const courseDocsOf = (records = []) => (records || []).filter(isCourseDoc);

// the subjects of Õppevara's „Aine” tabs (library/libraryModel.js SUBJECTS) a course can belong to
export const COURSE_SUBJECTS = Object.freeze([
  { key: 'et', label: 'Eesti keel' },
  { key: 'ek', label: 'Emakeel' },
  { key: 'en', label: 'Inglise keel' },
  { key: 'ma', label: 'Matemaatika' },
]);
export const subjectLabel = (key) => COURSE_SUBJECTS.find((subject) => subject.key === key)?.label || '';

const CEFR = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
const GRADES = Array.from({ length: 12 }, (_, index) => `${index + 1}. klass`);
// languages go by CEFR levels, the school subjects (mother tongue, maths) by grades
export const levelOptions = (subject) => (subject === 'ek' || subject === 'ma' ? GRADES : CEFR);

export const AUDIENCES = Object.freeze([
  { key: 'adults', label: 'Täiskasvanud' },
  { key: 'teens', label: 'Noored 13–18' },
  { key: 'kids', label: 'Lapsed' },
  { key: 'school', label: 'Kool (emakeel)' },
]);

// „Tunni kuju”: which sheets a lesson has. `phases` = the sheet ids in the constructor (lessonWorksheets.js)
export const LESSON_SHAPES = Object.freeze([
  { key: 'three', label: 'Avasta · Harjuta · Kasuta', phases: ['discover', 'practice', 'transfer'] },
  { key: 'single', label: 'Üks leht', phases: ['practice'] },
  { key: 'free', label: 'Vaba', phases: ['discover', 'practice', 'transfer'] },
]);
export const shapeOf = (key) => LESSON_SHAPES.find((shape) => shape.key === key) || LESSON_SHAPES[0];
const PHASE_LABEL = { discover: 'Avasta', practice: 'Harjuta', transfer: 'Kasuta' };
// a one-sheet lesson names its only sheet „Leht” (libraryModel.lessonCorePhases reads phaseLabels)
export const shapePhaseLabels = (key) => (key === 'single' ? { practice: 'Leht' } : null);
export function lessonSheets(course, lesson) {
  const own = shapePhaseLabels(course?.lessonShape);
  return shapeOf(course?.lessonShape).phases.map((id) => {
    const entry = lesson?.worksheetPhases?.[id];
    const state = !entry ? 'none' : Number(entry.publishedVersion) ? 'published' : 'draft';
    return { id, label: own?.[id] || PHASE_LABEL[id], state };
  });
}

const ASCII = { õ: 'o', ä: 'a', ö: 'o', ü: 'u', š: 's', ž: 'z' };
export function slugify(text, max = 32) {
  const slug = String(text || '').toLowerCase()
    .replace(/[õäöüšž]/g, (char) => ASCII[char])
    .normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, max).replace(/-+$/g, '');
  return slug || 'kursus';
}
export function shortRandom(length = 6, random = Math.random) {
  const alphabet = 'abcdefghijkmnpqrstuvwxyz23456789';
  return Array.from({ length }, () => alphabet[Math.floor(random() * alphabet.length)]).join('');
}
export const newCourseId = (title, random) => `${COURSE_ID_PREFIX}${slugify(title)}-${shortRandom(6, random)}`;
export const newModuleId = (random) => `m-${shortRandom(6, random)}`;
export const newLessonId = (courseId, random) => `${courseId}-t${shortRandom(6, random)}`;

const clean = (value, max = 200) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
const positive = (value, fallback) => { const number = Math.round(Number(value)); return Number.isFinite(number) && number > 0 ? number : fallback; };

// the dialog's answer → problems in Estonian (empty = fine). `takenTitles`: levels Õppevara already has — the course
// title becomes the lessons' level, so two courses with one title would share one chip
export function validateCourseForm(form, { takenTitles = [] } = {}) {
  const errors = {};
  const title = clean(form?.title, 120);
  if (title.length < 3) errors.title = 'Kirjuta kursuse nimi (vähemalt 3 tähte).';
  else if (takenTitles.some((taken) => clean(taken).toLocaleLowerCase('et') === title.toLocaleLowerCase('et'))) errors.title = 'Sellise nimega kursus või tase on Õppevaras juba olemas.';
  if (!COURSE_SUBJECTS.some((subject) => subject.key === form?.subject)) errors.subject = 'Vali aine.';
  const levels = levelOptions(form?.subject);
  if (!levels.includes(form?.levelFrom) || !levels.includes(form?.levelTo)) errors.level = 'Vali tase.';
  else if (levels.indexOf(form.levelTo) < levels.indexOf(form.levelFrom)) errors.level = 'Sihttase ei saa olla algtasemest madalam.';
  if (!(Number(form?.lessonMinutes) >= 15 && Number(form?.lessonMinutes) <= 240)) errors.lessonMinutes = 'Tunni pikkus 15–240 minutit.';
  if (!(Number(form?.plannedLessons) >= 1 && Number(form?.plannedLessons) <= 400)) errors.plannedLessons = 'Tunde kokku 1–400.';
  return errors;
}

export function buildCourseDoc(form, { user, now = new Date().toISOString() } = {}) {
  return {
    type: COURSE_TYPE,
    title: clean(form.title, 120),
    subject: form.subject,
    subjectLabel: subjectLabel(form.subject),
    levelFrom: form.levelFrom,
    levelTo: form.levelTo,
    audience: AUDIENCES.some((item) => item.key === form.audience) ? form.audience : 'adults',
    lessonMinutes: positive(form.lessonMinutes, 60),
    plannedLessons: positive(form.plannedLessons, 40),
    lessonShape: shapeOf(form.lessonShape).key,
    modules: [],
    continueRequests: [],
    createdBy: user?.uid || '',
    createdByName: user?.displayName || '',
    createdAt: now,
    updatedAt: now,
  };
}

export const sortedModules = (course) => [...(course?.modules || [])].sort((a, b) => (a.order || 0) - (b.order || 0));

export function addModule(modules = [], { title, goal = '' }, random) {
  const list = [...modules].sort((a, b) => (a.order || 0) - (b.order || 0));
  let id = newModuleId(random);
  for (let tries = 0; list.some((module) => module.id === id) && tries < 20; tries += 1) id = newModuleId();
  return [...list, { id, title: clean(title, 120), goal: clean(goal, 400), order: list.length + 1 }];
}
export function updateModule(modules = [], moduleId, changes) {
  return modules.map((module) => (module.id === moduleId ? { ...module, ...(changes.title !== undefined ? { title: clean(changes.title, 120) } : {}), ...(changes.goal !== undefined ? { goal: clean(changes.goal, 400) } : {}) } : module));
}
// up (-1) / down (+1); orders are renumbered 1..n
export function moveModule(modules = [], moduleId, step) {
  const list = [...modules].sort((a, b) => (a.order || 0) - (b.order || 0));
  const from = list.findIndex((module) => module.id === moduleId);
  const to = from + step;
  if (from < 0 || to < 0 || to >= list.length) return list.map((module, index) => ({ ...module, order: index + 1 }));
  [list[from], list[to]] = [list[to], list[from]];
  return list.map((module, index) => ({ ...module, order: index + 1 }));
}
// the fields a lesson keeps of its module (Õppevara groups by roadmapModuleTitle / topic, numbers by roadmapModuleNumber)
export const moduleFieldsOf = (module) => ({
  topic: module.title,
  roadmapModuleId: module.id,
  roadmapModuleNumber: module.order,
  roadmapModuleTitle: module.title,
  roadmapModuleGoal: module.goal || '',
});

export const moduleLessons = (lessons = [], moduleId) => lessons
  .filter((lesson) => lesson.roadmapModuleId === moduleId)
  .sort((a, b) => (Number(a.order) || 0) - (Number(b.order) || 0) || String(a.id).localeCompare(String(b.id)));

// „3/5”: lessons whose every sheet is published / all lessons of the module
export function moduleCount(course, lessons, moduleId) {
  const list = moduleLessons(lessons, moduleId);
  const ready = list.filter((lesson) => !lesson.courseDraft && lessonSheets(course, lesson).every((sheet) => sheet.state === 'published')).length;
  return { ready, total: list.length };
}

export function buildLessonDoc(course, module, { title, topicLine = '' }, { order, user, draft = false, now = new Date().toISOString() } = {}) {
  const phaseLabels = shapePhaseLabels(course.lessonShape);
  return {
    type: 'lesson',
    title: clean(title, 160),
    languageFocus: clean(topicLine, 240),
    goal: clean(topicLine, 240),
    subject: course.subjectLabel || subjectLabel(course.subject),
    courseSubject: course.subject,
    curriculumId: course.id,
    curriculumTitle: course.title,
    level: course.title,
    levelStage: course.levelTo,
    ...moduleFieldsOf(module),
    order,
    roadmapLessonNumber: order,
    roadmapManaged: true,
    contactMinutes: course.lessonMinutes || 60,
    courseDraft: Boolean(draft),
    ...(phaseLabels ? { phaseLabels } : {}),
    authorUid: user?.uid || '',
    authorName: user?.displayName || '',
    createdBy: user?.uid || '',
    createdAt: now,
    updatedAt: now,
  };
}

// a lesson may be removed only while nothing hangs on it: no sheet at all (so no assignment either)
export const canDeleteLesson = (lesson, sheets = []) => !sheets.length && !Object.keys(lesson?.worksheetPhases || {}).length;

// „✦ Jätka minu näidise järgi”: one pending request per module at a time (docs/COURSE_BUILDER.md has the contract)
export const pendingRequest = (course, moduleId) => (course?.continueRequests || []).find((request) => request.moduleId === moduleId && request.status === 'pending') || null;
export function continueRequest(moduleId, { user, now = new Date().toISOString(), count = 2 } = {}) {
  return { moduleId, at: now, byUid: user?.uid || '', byName: user?.displayName || '', status: 'pending', count };
}

// Õppevara: the course of a level chip (the lessons' level is the course title)
export const courseForLevelKey = (courses = [], level = '') => (level ? courses.find((course) => course.title === level) || null : null);
export const courseLink = (courseId) => `/library/courses/${encodeURIComponent(courseId)}`;
export const sheetLink = (lessonId, phase) => `/library/lessons/${encodeURIComponent(lessonId)}/worksheets/${phase}`;
