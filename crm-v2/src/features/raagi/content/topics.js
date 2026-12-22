// The „Räägi” topics (docs/RAAGI_APP.md „Teemad”): one content pack per topic of the A2 course, in course order.
// Every pack has the same shape — TOPIC (id, module, fromLesson, texts, preview), STEPS (Kõne), REVIEW_STEPS (Vestlus),
// NOTEBOOK (Vihik), LIIS_ANSWERS (her answers when the learner asks), RULES / SKILLS / SUGGESTIONS, FINISH.
// Step ids are unique over all topics, so a step id alone finds its topic (the Mac worker gets only the step id).
import * as tutvumine from './tutvumine.js';
import * as pere from './pere.js';
import * as paev from './paev.js';
import * as kodu from './kodu.js';
import * as kohvik from './kohvik.js';

export { ALMOST, PRAISE, TOGETHER } from './tutvumine.js';

export const FORMATS = Object.freeze([
  { id: 'vihik', n: 1, name: 'Vihik', desc: 'Selgitus ja kontroll', minutes: 6 },
  { id: 'kone', n: 2, name: 'Kõne', desc: 'Räägi Liisiga', minutes: 5, extra: 'ka klassis' },
  { id: 'vestlus', n: 3, name: 'Vestlus', desc: 'Kiire kordus', minutes: 2 },
]);

const pack = (m) => Object.freeze({
  id: m.TOPIC.id, TOPIC: m.TOPIC, STEPS: m.STEPS, REVIEW_STEPS: m.REVIEW_STEPS, NOTEBOOK: m.NOTEBOOK, LIIS_ANSWERS: m.LIIS_ANSWERS,
  RULES: m.RULES, SKILLS: m.SKILLS || {}, SUGGESTIONS: m.SUGGESTIONS || {}, FINISH: m.FINISH,
});

export const TOPICS = Object.freeze([tutvumine, pere, paev, kodu, kohvik].map(pack));
export const TOPIC_IDS = Object.freeze(TOPICS.map((t) => t.id));
export const topicById = (id) => TOPICS.find((t) => t.id === id) || TOPICS[0];

const STEP_TOPIC = new Map();
TOPICS.forEach((t) => t.STEPS.forEach((s) => {
  if (STEP_TOPIC.has(s.id)) throw new Error(`Räägi: step id ${s.id} twice`);
  STEP_TOPIC.set(s.id, t);
}));
export const topicOfStep = (id) => STEP_TOPIC.get(id) || null;
export const stepById = (id) => STEP_TOPIC.get(id)?.STEPS.find((s) => s.id === id) || null;

// one table over all topics (a rule key means the same rule everywhere: „arv-osastav” in Pere and in Kodu); the
// earlier topic's wording wins. Screens of one topic use `rulesOf(topic)` — its own examples first.
const merged = (key) => Object.freeze(Object.assign({}, ...[...TOPICS].reverse().map((t) => t[key])));
export const ALL_RULES = merged('RULES');
export const ALL_SKILLS = merged('SKILLS');
export const ALL_SUGGESTIONS = merged('SUGGESTIONS');

const A2_LESSON = /^a2-(\d{3})$/;
const PAST_A2 = /^(a2b1-|b1b2-|est-c1-)/;
const lessonNo = (id) => { const m = A2_LESSON.exec(String(id || '')); return m ? Number(m[1]) : null; };

/**
 * Which topics the learner may practise (owner 2026-12-01: self-practice repeats only what was HAD in lessons).
 * `all` (admins, staff learners) → every topic. Else from his held lessons (status Toimunud, `topicLessonId`):
 * a held lesson of a later course (A2→B1 and up) → every topic; held A2 course lessons → the topics whose first
 * lesson (`fromLesson`) is not after the furthest one held; no held course lesson → the app does not know where he
 * is → every topic. „Tutvumine” is always open.
 */
export function openTopics({ all = false, lessons = [] } = {}) {
  if (all) return [...TOPIC_IDS];
  const held = lessons.filter((l) => l?.topicLessonId && (!l.status || l.status === 'Toimunud')).map((l) => String(l.topicLessonId));
  if (held.some((id) => PAST_A2.test(id))) return [...TOPIC_IDS];
  const nums = held.map(lessonNo).filter((n) => n !== null);
  if (!nums.length) return [...TOPIC_IDS];
  const furthest = Math.max(...nums);
  return TOPICS.filter((t) => t.id === 'tutvumine' || (lessonNo(t.TOPIC.fromLesson) ?? Infinity) <= furthest).map((t) => t.id);
}

export const rulesOf = (topicId) => Object.freeze({ ...ALL_RULES, ...topicById(topicId).RULES });
