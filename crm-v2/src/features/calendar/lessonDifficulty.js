// „Mis oli raske?” (owner 2026-12-13, mockup markimine-makett.png): the optional chips of a „Toimunud” mark. The
// teacher taps what was hard in the lesson; it is stored for staff only in `lessonStaffMarks/{lessonId}` (NOT on the
// lesson record, which the student and the parents can read — owner 2026-12-14) and read by the student card
// („Raskused · viimased 8 tundi”). „Harjuta” gets only `practiceFocus/{studentId}`: weights of the grammar topics. ONE list of keys for the whole CRM: the four grammar keys are the school Mac's error topic keys
// (tools/lesson-transcriber/analysis.js TOPICS → `analysis.focus[].key`), so the chips can be pre-selected from a
// recorded lesson's analysis; the last three have no counterpart in the analysis and only the teacher sets them.
// Staff only in the interface: the learner and the parents see the note, never the chips (docs/ADAPTIVE_LESSON_SYSTEM.md).
import { countableErrors } from '../lesson-recording/countableErrors.js';

// `mac`: the analysis topic keys this chip stands for; `grammar`: the practice engine's grammar points
// (features/practice/engine/grammar.js GRAMMAR_POINTS ids) that train it
export const DIFFICULTIES = Object.freeze([
  { key: 'cases', label: 'Käänded', mac: ['cases', 'form'], grammar: ['locatives', 'partitive', 'genitive', 'government', 'object', 'subject', 'plural', 'translative', 'essive', 'comitative', 'agreement'] },
  { key: 'order', label: 'Sõnajärg', mac: ['order'], grammar: ['word-order', 'questions', 'negation', 'connectors'] },
  { key: 'verb', label: 'Verbivormid', mac: ['verb'], grammar: ['past-simple', 'perfect', 'pluperfect', 'tenses', 'infinitives', 'ma-cases', 'conditional', 'imperative', 'impersonal', 'participles', 'future'] },
  { key: 'pronunciation', label: 'Hääldus', mac: [], grammar: [] },
  { key: 'vocab', label: 'Sõnavara', mac: ['vocab'], grammar: [] },
  { key: 'listening', label: 'Kuulamine', mac: [], grammar: [] },
  { key: 'speaking', label: 'Julgus rääkida', mac: [], grammar: [] },
]);
export const DIFFICULTY_BY_KEY = Object.freeze(Object.fromEntries(DIFFICULTIES.map((d) => [d.key, d])));
export const DIFFICULTY_MAX = DIFFICULTIES.length;
export const difficultyLabel = (key) => DIFFICULTY_BY_KEY[key]?.label || '';

/** the stored list: known keys only, each once, in the chips' own order */
export function cleanDifficulties(list) {
  const given = new Set((Array.isArray(list) ? list : []).map((key) => String(key || '')));
  return DIFFICULTIES.filter((d) => given.has(d.key)).map((d) => d.key);
}

export function toggleDifficulty(list, key) {
  const current = cleanDifficulties(list);
  return cleanDifficulties(current.includes(key) ? current.filter((k) => k !== key) : [...current, key]);
}

/** the chip of one analysis topic key ('' when the analysis counts something the chips do not have) */
export const difficultyOfMacKey = (macKey) => DIFFICULTIES.find((d) => d.mac.includes(macKey))?.key || '';

// a topic is pre-selected from this many counted errors in one lesson; one slip is not a difficulty
export const PRESELECT_MIN = 2;
// the learner spoke less than this share of the lesson → „Julgus rääkida” (lessonVerdict.js: the „weak” band)
export const QUIET_SHARE = 20;

/**
 * The chips pre-selected from a recorded lesson (transcriber v7 `analysis.focus`; older analyses: the error kinds).
 * `share` = the learner's share of the lesson's speech in % (lessonTrend row), null when unknown.
 * Unsure errors never count (countableErrors.js). → keys in the chips' order.
 */
export function difficultiesFromAnalysis(analysis, { share = null } = {}) {
  const counts = new Map();
  const add = (key, n) => { if (key && n > 0) counts.set(key, (counts.get(key) || 0) + n); };
  const focus = Array.isArray(analysis?.focus) ? analysis.focus : [];
  if (focus.length) focus.forEach((topic) => add(difficultyOfMacKey(topic?.key), Number(topic?.count) || 0));
  else {
    countableErrors(analysis?.errors).forEach((error) => {
      const kind = String(error?.kind || '');
      if (kind.includes('sõnajärg')) add('order', 1);
      if (kind.includes('sõnavara')) add('vocab', 1);
      if (kind.includes('vorm')) add('cases', 1);
    });
  }
  const keys = [...counts].filter(([, n]) => n >= PRESELECT_MIN).map(([key]) => key);
  if (share !== null && share !== undefined && Number(share) < QUIET_SHARE) keys.push('speaking');
  return cleanDifficulties(keys);
}

// the grammar points of the practice engine a learner's difficulties ask for → { grammarId: weight }
export function difficultyGrammar(keys = []) {
  const out = {};
  cleanDifficulties(keys).forEach((key) => DIFFICULTY_BY_KEY[key].grammar.forEach((id) => { out[id] = (out[id] || 0) + 1; }));
  return out;
}

export const TREND_LESSONS = 8;
const isHeld = (lesson) => !lesson?.status || lesson.status === 'Toimunud';
const newestFirst = (a, b) => `${b.date || ''} ${b.time || ''}`.localeCompare(`${a.date || ''} ${a.time || ''}`);

/** the learner's held lessons that carry the chips' answer (an empty list = „nothing was hard”), newest first */
export function difficultyLessons(lessons = [], { studentId = '', last = TREND_LESSONS } = {}) {
  return lessons
    .filter((lesson) => lesson && isHeld(lesson) && Array.isArray(lesson.difficulties) && (!studentId || lesson.studentId === studentId))
    .sort(newestFirst)
    .slice(0, last);
}

/**
 * „Raskused · viimased 8 tundi”: per chip in how many of the learner's last marked lessons it was hard.
 * `trend`: 'down' = rarer in the newer half than in the older half (getting better), 'up' = more often, '' = the same
 * or too few lessons to say; `solved` = not once in the newest half while it was there before.
 * → { total, rows: [{ key, label, count, total, pct, trend, solved, lastDate }] } — most frequent first, zero rows left out.
 */
export function difficultyTrend(lessons = [], options = {}) {
  const list = difficultyLessons(lessons, options);
  const total = list.length;
  const half = Math.floor(total / 2);
  const newer = list.slice(0, half);
  const older = list.slice(total - half);
  const rows = DIFFICULTIES.map((d) => {
    const has = (lesson) => lesson.difficulties.includes(d.key);
    const count = list.filter(has).length;
    const a = newer.filter(has).length;
    const b = older.filter(has).length;
    const comparable = half >= 2;
    return {
      key: d.key, label: d.label, count, total, pct: total ? Math.round((count / total) * 100) : 0,
      trend: !comparable || a === b ? '' : a < b ? 'down' : 'up',
      solved: comparable && a === 0 && b > 0,
      lastDate: list.find(has)?.date || '',
    };
  }).filter((row) => row.count > 0).sort((x, y) => y.count - x.count || DIFFICULTIES.findIndex((d) => d.key === x.key) - DIFFICULTIES.findIndex((d) => d.key === y.key));
  return { total, rows };
}

// the learner's last `last` marked lessons, the newest counting most → Map(chip key → weight)
function difficultyWeights(lessons, last) {
  const list = difficultyLessons(lessons, { last });
  const weight = new Map();
  list.forEach((lesson, index) => lesson.difficulties.forEach((key) => { if (DIFFICULTY_BY_KEY[key]) weight.set(key, (weight.get(key) || 0) + (list.length - index)); }));
  return weight;
}

// chip weights → what the practice engine takes: the chip keys, strongest first, and { grammarId: weight }
function focusOfWeights(weight) {
  const keys = [...weight].filter(([key, n]) => DIFFICULTY_BY_KEY[key] && n > 0).sort((a, b) => b[1] - a[1]).map(([key]) => key);
  const grammar = {};
  keys.forEach((key) => DIFFICULTY_BY_KEY[key].grammar.forEach((id) => { grammar[id] = (grammar[id] || 0) + weight.get(key); }));
  return { keys, grammar };
}

/**
 * What „Harjuta” repeats now (owner 2026-12-01: only what was held): the chips of the learner's last `last` marked
 * lessons, the newest lesson counting most → { grammarId: weight } for the engine's weak points (engine/lesson.js
 * studentHistory.wrong) and the chip keys themselves, strongest first. Staff side only (the lessons carry the chips
 * after withStaffMarks); the learner's own browser uses focusFromTopics.
 */
export function practiceDifficulties(lessons = [], { last = 4 } = {}) {
  return focusOfWeights(difficultyWeights(lessons, last));
}

// the chips „Harjuta” can train (they have grammar points): the only keys that leave the staff-only marks
export const FOCUS_KEYS = Object.freeze(DIFFICULTIES.filter((d) => d.grammar.length).map((d) => d.key));

/**
 * Staff marks (`lessonStaffMarks`, each { date, time, difficulties }) → the `topics` map of `practiceFocus/{studentId}`:
 * { cases?: n, order?: n, verb?: n } — whole numbers, grammar topics only. „Julgus rääkida”, „Hääldus”, „Kuulamine”
 * and „Sõnavara” never go there, nor does any lesson, date or text.
 */
export function practiceFocusTopics(marks = [], { last = 4 } = {}) {
  const weight = difficultyWeights((Array.isArray(marks) ? marks : []).map((mark) => ({ ...mark, status: 'Toimunud' })), last);
  return Object.fromEntries(FOCUS_KEYS.filter((key) => weight.get(key) > 0).map((key) => [key, Math.round(weight.get(key))]));
}

/** `practiceFocus.topics` as the learner's browser reads it → { keys, grammar } (the shape of practiceDifficulties) */
export function focusFromTopics(topics = null) {
  const source = topics && typeof topics === 'object' ? topics : {};
  return focusOfWeights(new Map(FOCUS_KEYS.map((key) => [key, Math.max(0, Math.floor(Number(source[key]) || 0))])));
}

/** staff screens: the lesson records with their staff-only marks joined in memory (by lesson id); other lessons as they are */
export function withStaffMarks(lessons = [], marks = []) {
  const byId = new Map((Array.isArray(marks) ? marks : []).filter((mark) => mark?.id && Array.isArray(mark.difficulties)).map((mark) => [mark.id, mark]));
  if (!byId.size) return lessons;
  return lessons.map((lesson) => (byId.has(lesson?.id) ? { ...lesson, difficulties: cleanDifficulties(byId.get(lesson.id).difficulties), ...(byId.get(lesson.id).noteSource ? { noteSource: byId.get(lesson.id).noteSource } : {}) } : lesson));
}

/**
 * What the system itself saw on a chip's topic (the card's second line): the learner's „Harjuta” answers on the chip's
 * grammar points (`users.practice.grammar.points`, practice/grammarStats.js) and the counted errors of his recorded
 * lessons on the chip's analysis topics (`analysis.focus`, „Pole viga” applied by the caller).
 * → { asked, right, pct | null, errors }
 */
export function difficultyEvidence(key, { grammar = null, recordings = [] } = {}) {
  const chip = DIFFICULTY_BY_KEY[key];
  if (!chip) return { asked: 0, right: 0, pct: null, errors: 0 };
  const points = grammar?.points && typeof grammar.points === 'object' ? grammar.points : {};
  let asked = 0; let right = 0;
  chip.grammar.forEach((id) => { asked += Math.max(0, Number(points[id]?.asked) || 0); right += Math.max(0, Number(points[id]?.right) || 0); });
  const errors = (Array.isArray(recordings) ? recordings : []).reduce((n, recording) => n + (Array.isArray(recording?.analysis?.focus) ? recording.analysis.focus : [])
    .filter((topic) => chip.mac.includes(topic?.key)).reduce((sum, topic) => sum + (Number(topic.count) || 0), 0), 0);
  return { asked, right, pct: asked ? Math.round((right / asked) * 100) : null, errors };
}
