// „Täna” step „Laused ja grammatika” (owner 2026-11-09): one practice lesson for the student — course sentences and
// grammar of his level and current module, only from lessons already held (coveredPool, owner 2026-12-01) (engine/, docs/PRACTICE_ENGINE.md) plus his own wrong sentences from both
// mistake sources (engine/ownSentences.js; lesson sentences on their own 1 → 3 → 7 day schedule, engine/ownSchedule.js).
// The course file of his level loads only when the step starts.
import { coursePath } from '../students/levelProgress.js';
import { learnerCourse } from '../students/learnerCourse.js';
import { mainSubject } from '../students/subjects.js';
import { COURSE_LEVELS, extractCourseItems } from './engine/extract.js';
import { buildLesson, LESSON_MIN } from './engine/lesson.js';
import { formsFinder, needsForms, OWN_MAX, ownSentenceItems, ownSentencePairs } from './engine/ownSentences.js';
import { pictureWordsFor } from './engine/pictures.js';
import { loopStats } from './engine/errorLoop.js';
import { loadWordsForLessons } from '../vocabulary/lessonWords.js';
import { DIFFICULTY_BY_KEY, focusFromTopics } from '../calendar/lessonDifficulty.js';
import { historyFor, mistakeItems, openItems, TEST_SIZE, testPool, TOPIC_PRACTICE, topicPath, topicsOf } from './grammarStats.js';

const COURSE_OF_STEP = { A2: 'a2', B1: 'b1', B2: 'b2', C1: 'c1' };

const COURSE_OF_ID = [[/^a2b1-/, 'b1'], [/^b1b2-/, 'b2'], [/^est-c1-/, 'c1'], [/^a2-/, 'a2']];
// the practice course of a course lesson id (the course files' own ids: a2-001, a2b1-013, b1b2-006, est-c1-004); '' for
// English and other courses
export const courseOfLessonId = (id) => (COURSE_OF_ID.find(([re]) => re.test(String(id || ''))) || [])[1] || '';
/**
 * The practice course of the lessons held with the teacher (2026-12-09: 22 of 24 practice accounts had no grammar — the
 * card said A2→B1 while the teacher held a2b1 / b1b2 / a2 lessons, so „Harjuta” loaded a course he had nothing held in
 * and the grammar lesson came out empty). The one rule of students/learnerCourse.js (also „Kokkuvõte”, „Õpilase aju”,
 * „Teekond”, „Minu kursus”) on the practice courses; '' = nothing held in any practice course.
 */
export function heldPracticeCourse(lessons = [], cardCourse = '') {
  const found = learnerCourse(lessons, { courseOf: courseOfLessonId, cardKey: cardCourse });
  return found.anyHeld ? found.key : '';
}

// the practice course: the course of the lessons he has had with the teacher (heldPracticeCourse), else the level he is
// working towards (B1 course = A2 → B1, owner 2026-11-02); Estonian only
export function practiceCourseFor(student, lessons = []) {
  if (!student) return '';
  if (/inglise|english/i.test(mainSubject(student) || student.subject || '')) return '';
  const path = coursePath(student.level, student.targetLevel);
  const card = path.known ? COURSE_OF_STEP[path.reached ? path.from : path.step] || '' : '';
  return heldPracticeCourse(lessons, card) || card;
}

// his current module: the module of the newest lesson held with the teacher that the course has, else the first module
export function currentModule(items = [], lessons = []) {
  const byLesson = new Map(items.map((item) => [item.lessonId, item]));
  const held = [...lessons]
    .filter((lesson) => lesson?.topicLessonId && (!lesson.status || lesson.status === 'Toimunud'))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))
    .find((lesson) => byLesson.has(lesson.topicLessonId));
  if (held) return byLesson.get(held.topicLessonId).moduleId;
  const first = items.filter((item) => !item.supplement).sort((a, b) => a.moduleIndex - b.moduleIndex)[0];
  return first?.moduleId || '';
}

// what he has already had in class (owner 2026-12-01: „Harjuta ei lähe edasi” — it repeats only the words and grammar of
// lessons held with the teacher): the course's lessons up to the furthest lesson held, in course order, plus any held
// supplement lesson; nothing from the course when no held lesson names a course lesson
export function coveredPool(items = [], lessons = []) {
  const held = new Set(lessons
    .filter((lesson) => lesson?.topicLessonId && (!lesson.status || lesson.status === 'Toimunud'))
    .map((lesson) => lesson.topicLessonId));
  if (!held.size) return [];
  const order = [...new Set(items.filter((item) => !item.supplement).map((item) => item.lessonId))];
  const furthest = order.reduce((max, id, index) => (held.has(id) ? index : max), -1);
  const covered = new Set([...order.slice(0, furthest + 1), ...held]);
  return items.filter((item) => covered.has(item.lessonId));
}

// whether the step has something to do, without loading the course: a course for his level, or own sentences
export function sentencesAvailable({ student, lessons = [], words = [], stats = [], loops = [] }) {
  return { available: Boolean(practiceCourseFor(student, lessons)), own: ownSentencePairs({ words, stats: [...loopStats(loops), ...stats] }).length };
}

// the Russian meaning of each picture word from the course lesson vocabulary (vocabulary/lessonWords) → { word: 'имя' }
export async function pictureMeanings(lessonIds = [], load = loadWordsForLessons) {
  const byLesson = await Promise.resolve().then(() => load([...new Set(lessonIds)])).catch(() => ({}));
  const out = {};
  Object.values(byLesson || {}).flat().forEach((entry) => { if (entry?.et && entry.ru && !out[entry.et]) out[entry.et] = entry.ru; });
  return out;
}

const SCENE_TYPES = new Set(['build', 'transform', 'form', 'connector']);
// the lesson's own scene picture (worksheet-generator/art/textbookArt.js) above its sentence items; loaded with the lesson
export async function withScenes(items, load = () => import('../worksheet-generator/art/textbookArt.js')) {
  if (!items.some((item) => SCENE_TYPES.has(item.type) && item.lessonId)) return items;
  try {
    const { visualsFor, visualSrc } = await load();
    return items.map((item) => {
      if (!SCENE_TYPES.has(item.type) || !item.lessonId) return item;
      const visual = visualsFor(item.lessonId, item.phase).find((v) => v.format !== 'opener') || visualsFor(item.lessonId).find((v) => v.format !== 'opener');
      return visual ? { ...item, scene: { src: visualSrc(visual), alt: visual.alt || visual.caption || '' } } : item;
    });
  } catch {
    return items; // no pictures: the sentences still work
  }
}

// the course items he has had (coveredPool) for one course and one set of held lessons, loaded once per visit (per loader)
const POOLS = new WeakMap();
const heldKey = (lessons = []) => lessons
  .filter((lesson) => lesson?.topicLessonId && (!lesson.status || lesson.status === 'Toimunud'))
  .map((lesson) => lesson.topicLessonId).sort().join(',');

/**
 * → { course, pool, moduleId, modules } — pool = coveredPool of his course, modules = the course's main modules (count)
 * and `covered` = how many of them he has reached. Empty pool when there is no course or nothing held yet.
 */
export async function loadCoursePool({ student, lessons = [], loaders }) {
  const course = practiceCourseFor(student, lessons);
  const empty = { course, pool: [], moduleId: '', modules: 0, covered: 0 };
  if (!course || !loaders?.[course]) return empty;
  const load = loaders[course];
  if (!POOLS.has(load)) POOLS.set(load, new Map());
  const cache = POOLS.get(load);
  const key = heldKey(lessons);
  if (!cache.has(key)) {
    if (cache.size > 3) cache.delete(cache.keys().next().value);
    cache.set(key, Promise.resolve().then(() => loaders[course]()).then((file) => {
      const modules = (file.MODULES || []).filter((mod) => !mod.MODULE?.supplement).length;
      return { pool: coveredPool(extractCourseItems(course, file.MODULES), lessons), modules };
    }));
  }
  try {
    const { pool, modules } = await cache.get(key);
    const covered = pool.filter((item) => !item.supplement).reduce((max, item) => Math.max(max, item.moduleIndex + 1), 0);
    return { course, pool, moduleId: currentModule(pool, lessons), modules, covered };
  } catch {
    cache.delete(key);
    return empty;
  }
}

/**
 * The grammar card of „Harjuta” (owner 2026-12-01): the topics of what he has had in course order with their strength
 * and state, his „Minu vead” count, the modules reached. Nothing is loaded here: `pool` = loadCoursePool().pool.
 */
export function grammarOverview({ pool = [], grammar = null, today, modules = 0, covered = 0 }) {
  const path = topicPath(topicsOf(pool), grammar, today);
  return { path, mistakes: mistakeItems(pool, grammar).length, modules, covered, current: path.find((topic) => topic.state === 'current') || null };
}

// the daily lesson's grammar focus: the topic he learns now; all learned → the weakest learned one; no topics → ''
function dailyFocus(path) {
  const current = path.find((topic) => topic.state === 'current');
  if (current) return current.id;
  const done = path.filter((topic) => topic.state === 'done').sort((a, b) => (a.strength.pct ?? 0) - (b.strength.pct ?? 0));
  return done[0]?.id || '';
}

// the newest lesson held with the teacher that names a course lesson
export const lastHeldLessonId = (lessons = []) => [...lessons]
  .filter((lesson) => lesson?.topicLessonId && (!lesson.status || lesson.status === 'Toimunud'))
  .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')))[0]?.topicLessonId || '';

// the teacher's „Mis oli raske?” as the engine's weak points: added on top of the learner's own wrong answers, so the
// repeated part of the lesson takes these topics first. Only grammar he has had can come in (the pool is coveredPool).
const HARD_WEIGHT = 3;
export function withDifficulties(history = {}, hardGrammar = {}) {
  const wrong = { ...(history.wrong || {}) };
  Object.entries(hardGrammar).forEach(([id, weight]) => { wrong[id] = (wrong[id] || 0) + weight * HARD_WEIGHT; });
  return { ...history, wrong };
}

/**
 * „Koostatud sinu tundide järgi” (owner 2026-12-13, mockup markimine-makett.png screen 2): what today's lesson is made
 * of, each item counted once — the last course lesson held, the teacher's difficulty topics, his own sentences, the rest.
 * → [{ key, label, count }] without empty rows.
 */
export function practicePlan(items = [], { lessonId = '', hardKeys = [] } = {}) {
  const rows = new Map();
  const add = (key, label) => rows.set(key, { key, label, count: (rows.get(key)?.count || 0) + 1 });
  const hard = hardKeys.map((key) => DIFFICULTY_BY_KEY[key]).filter((d) => d?.grammar.length);
  items.forEach((item) => {
    if (!item?.course) {
      if (item?.type === 'picture' || item?.type === 'hear') add('pictures', 'Sõnad piltidega');
      else add('own', 'Sinu laused tunnist');
      return;
    }
    if (lessonId && item.lessonId === lessonId) { add('lesson', `Viimane tund: ${item.lessonTitle || 'kursuse tund'}`); return; }
    const topic = hard.find((d) => (item.grammar || []).some((id) => d.grammar.includes(id)));
    if (topic) add(`hard:${topic.key}`, `${topic.label} (sinu raskus)`);
    else add('review', 'Kordamine: varasemad tunnid');
  });
  const order = (row) => (row.key === 'lesson' ? 0 : row.key.startsWith('hard:') ? 1 : row.key === 'own' ? 2 : row.key === 'pictures' ? 3 : 4);
  return [...rows.values()].sort((a, b) => order(a) - order(b));
}

/**
 * → { items, own, course, moduleId, pictures, focus, types, plan, hard } — own sentences first (at most OWN_MAX), then a course
 * lesson of LESSON_MIN items. `loaders`: worksheet-generator/admin/course/courseLoaders.js COURSE_LOADERS (injected in
 * tests). Picture items come from his own words that have a word picture and the picture words of his current module
 * (engine/pictures.js). `focusTopics` = practiceFocus.topics | null. With grammar topics (owner 2026-12-01) the lesson's focus is the topic he learns now, the rest
 * repeats learned topics (weak first); locked topics never come in; a sentence seen in the last 7 days is left out while
 * the lesson can still be full; the item types of his last lesson come last.
 */
export async function loadStudentPractice({ student, lessons = [], words = [], stats = [], loops = [], loaders, seed = 'tana', canListen = false, loadMeanings, loadScenes, grammar = null, today = '', ownSchedule = null, now = Date.now(), loadForms = loadLexiconForms, focusTopics = null }) {
  // „Vea ring” (engine/errorLoop.js): the teacher's confirmed errors first, then the lesson sentences of the school Mac
  const pairs = ownSentencePairs({ words, stats: [...loopStats(loops), ...stats], schedule: ownSchedule || {}, today, now });
  const formsOf = needsForms(pairs, OWN_MAX) ? await loadForms() : null;
  const course = practiceCourseFor(student, lessons);
  const own = ownSentenceItems(pairs, { max: OWN_MAX, seed, formsOf, sentences: pairs.some((p) => p.loop) ? await transferSentences({ student, lessons, loaders, stats }) : [] });
  let lessonItems = [];
  let moduleId = '';
  let focus = '';
  // the teacher's „Mis oli raske?” reaches the learner's browser only as `practiceFocus.topics` (grammar topic
  // weights; services/firebase/lessonStaffMarks.js) — the chips themselves are staff-only (owner 2026-12-14)
  const hard = focusFromTopics(focusTopics);
  if (course && loaders?.[course]) {
    try {
      const loaded = await loadCoursePool({ student, lessons, loaders });
      const { pool } = loaded;
      if (!pool.length) throw new Error('nothing held yet');
      moduleId = loaded.moduleId;
      const moduleLessons = [...new Set(pool.filter((item) => item.moduleId === moduleId).map((item) => item.lessonId))];
      const pictures = await picturesFor(words, moduleLessons, loadMeanings);
      const path = topicPath(topicsOf(pool), grammar, today);
      focus = dailyFocus(path);
      // the teacher's „Mis oli raske?” of the last lessons joins his own weak points (owner 2026-12-13)
      const history = withDifficulties(historyFor(grammar, pool, today), hard.grammar);
      const options = { pool: openItems(pool, path), level: COURSE_LEVELS[course], moduleId: focus ? '' : moduleId, grammarFocus: focus, size: LESSON_MIN + (pictures.length ? 2 : 0), canListen, pictures, seed, lastTypes: grammar?.types || [] };
      let built = buildLesson({ ...options, studentHistory: history });
      // too few new sentences in what he has had: the ones seen longest ago may come back (the course needs more)
      if (built.items.length < LESSON_MIN) built = buildLesson({ ...options, studentHistory: { wrong: history.wrong } });
      lessonItems = await withScenes(built.items, loadScenes);
    } catch {
      lessonItems = []; // the course did not load: his own sentences still make a lesson
    }
  }
  if (!lessonItems.length) {
    // no course lesson: his own words that have a picture still make picture items
    const pictures = await picturesFor(words, [], loadMeanings);
    if (pictures.length) lessonItems = buildLesson({ pool: [], pictures, canListen, seed }).items;
  }
  const types = [...new Set(lessonItems.filter((item) => item.course).map((item) => item.type))];
  const items = [...own, ...lessonItems];
  return { items, own: own.length, course, moduleId, focus, types, pictures: lessonItems.filter((item) => item.type === 'picture' || item.type === 'hear').length, hard: hard.keys, plan: practicePlan(items, { lessonId: lastHeldLessonId(lessons), hardKeys: hard.keys }) };
}

/**
 * One grammar practice from the grammar card (owner 2026-12-01, mockup screen 2):
 *   'topic'     „Harjuta seda teemat” — TOPIC_PRACTICE sentences of the topic, not seen in the last 7 days if it can
 *   'test'      „Kontrolltöö” — TEST_SIZE sentences of the topic not in his last training (grammarStats.testPool)
 *   'mistakes'  „Minu vead” — his stored wrong sentences (newest first, at most 12)
 * → { items, mode, topicId, types }. A locked topic gives nothing.
 */
export async function loadGrammarPractice({ student, lessons = [], loaders, grammar = null, today = '', mode = 'topic', topicId = '', seed = 'teema', canListen = false, loadScenes }) {
  const { course, pool } = await loadCoursePool({ student, lessons, loaders });
  const level = COURSE_LEVELS[course];
  if (!pool.length) return { items: [], mode, topicId, types: [] };
  let items = [];
  if (mode === 'mistakes') {
    const wrong = mistakeItems(pool, grammar).slice(0, 12);
    items = wrong.length ? buildLesson({ pool: wrong, level, size: wrong.length, seed }).items.slice(0, wrong.length) : [];
  } else {
    const path = topicPath(topicsOf(pool), grammar, today);
    const topic = path.find((entry) => entry.id === topicId);
    if (!topic || topic.state === 'locked') return { items: [], mode, topicId, types: [] };
    if (mode === 'test') {
      // sentences of locked topics stay out while the topic still has enough without them
      const open = testPool(openItems(pool, path), topicId, grammar, today);
      items = buildLesson({ pool: open.length >= TEST_SIZE ? open : testPool(pool, topicId, grammar, today), level, grammarFocus: topicId, size: TEST_SIZE, seed: `${seed}|test` }).items;
    } else {
      const own = openItems(pool, path).filter((item) => (item.grammar || []).includes(topicId));
      const history = historyFor(grammar, pool, today);
      const options = { pool: own, level, grammarFocus: topicId, size: TOPIC_PRACTICE, canListen, seed, lastTypes: grammar?.types || [] };
      items = buildLesson({ ...options, studentHistory: history }).items;
      if (items.length < TOPIC_PRACTICE) items = buildLesson({ ...options, studentHistory: { wrong: history.wrong } }).items;
      items = items.slice(0, TOPIC_PRACTICE);
    }
  }
  items = await withScenes(items, loadScenes);
  return { items, mode, topicId, types: [...new Set(items.map((item) => item.type))] };
}

// the generator's form lexicon (Vabamorf forms, no network) for the third option of „Paranda oma lause”; loaded only
// when a one-word choice is in the lesson; without it the choice has two options
// the sentences a „Vea ring” transfer card may come from: course sentences of lessons he has HAD (coveredPool — never
// ahead, owner 2026-12-01) and his other corrected lesson sentences; none when the course does not load
async function transferSentences({ student, lessons, loaders, stats = [] }) {
  const own = stats.flatMap((stat) => (Array.isArray(stat?.practice) ? stat.practice.map((p) => p?.corrected) : []));
  let course = [];
  try { course = (await loadCoursePool({ student, lessons, loaders })).pool.map((item) => item.sentence); } catch { course = []; }
  return [...course, ...own].map((text) => String(text || '').split('|').join(' ')).filter((text) => text && !text.includes('→'));
}

async function loadLexiconForms() {
  try {
    const { lexemes } = await import('../worksheet-generator/lexicon/index.js');
    return formsFinder(lexemes());
  } catch {
    return null;
  }
}

async function picturesFor(words, lessonIds, loadMeanings) {
  const found = pictureWordsFor({ words, lessonIds });
  if (!found.length) return [];
  const meanings = await pictureMeanings(found.flatMap((entry) => entry.lessonIds), loadMeanings);
  return pictureWordsFor({ words, lessonIds, meanings });
}
