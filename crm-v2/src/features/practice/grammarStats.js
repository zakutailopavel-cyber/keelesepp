// Harjuta grammar: what the student got right per grammar point, his wrong sentences and the topics in course order
// (owner 2026-12-01, mockups harjuta-duo-maket.png screens 1–2 and harjuta-miks-maket.png screen 2). Pure.
//
// Stored on his own account next to „Täna”: `users/{uid}.practice.grammar` (presence.saveGrammar; rules validPresence
// lists the key):
//   at      'YYYY-MM-DD' — the last write (the newer of two copies wins)
//   points  { grammarId: { right, asked, lastAt: 'YYYY-MM-DD', recent: [≤ 20 booleans, newest last], ok?: 'YYYY-MM-DD'
//             (Kontrolltöö ≥ 80 % — the topic is learned), test?: last Kontrolltöö % } }
//   wrong   [{ id: course item id, at: 'YYYY-MM-DD' }] ≤ WRONG_MAX, newest last — „Minu vead”; a right answer removes it
//   seen    [{ id, at }] — course items shown in the last SEEN_DAYS days (one sentence never comes back sooner)
//   types   the item types of the last daily lesson (the next one starts with other types)
// Lists, not maps keyed by item id: a merge write keeps a map's old keys, a list is replaced whole.
import { sentenceKey } from './engine/lesson.js';
import { detectGrammar, grammarLabel } from './engine/grammar.js';

export const RECENT_MAX = 20;
export const WRONG_MAX = 30;
export const SEEN_DAYS = 7;
export const SEEN_MAX = 200;
export const PASS_PCT = 80;
export const TEST_SIZE = 10;
export const TOPIC_PRACTICE = 8;
export const TOPIC_MIN = 5; // a point with fewer distinct sentences in what he has had is no topic of its own (yet)
export const THIN_TOPIC = 16; // fewer sentences than this in the whole course: content should add more (docs)
const IDLE_DAYS = 14;
const DAY_MS = 86400000;
// generic tags: they serve the lessons but are no topic to learn in order
const NOT_A_TOPIC = new Set(['forms']);

const ISO = /^\d{4}-\d{2}-\d{2}$/;
const int = (value) => Math.max(0, Math.floor(Number(value) || 0));
const dayOf = (date) => (ISO.test(String(date || '')) ? Date.parse(`${date}T00:00:00Z`) / DAY_MS : NaN);
export const daysBetween = (from, to) => {
  const a = dayOf(from);
  const b = dayOf(to);
  return Number.isNaN(a) || Number.isNaN(b) ? Infinity : Math.round(b - a);
};

// a course sentence (not his own sentence, not a word picture)
export const isCourseItem = (item) => Boolean(item?.course && item?.lessonId && item?.id);

export function cleanGrammar(stored) {
  const g = stored && typeof stored === 'object' ? stored : {};
  const points = {};
  Object.entries(g.points && typeof g.points === 'object' ? g.points : {}).forEach(([id, p]) => {
    if (!p || typeof p !== 'object') return;
    points[id] = {
      right: int(p.right), asked: int(p.asked), lastAt: ISO.test(p.lastAt || '') ? p.lastAt : '',
      recent: (Array.isArray(p.recent) ? p.recent : []).map(Boolean).slice(-RECENT_MAX),
      ...(ISO.test(p.ok || '') ? { ok: p.ok } : {}), ...(Number.isFinite(p.test) ? { test: int(p.test) } : {}),
    };
  });
  const list = (value) => (Array.isArray(value) ? value : []).filter((entry) => entry?.id && ISO.test(entry.at || '')).map((entry) => ({ id: String(entry.id), at: entry.at }));
  return {
    at: ISO.test(g.at || '') ? g.at : '',
    points,
    wrong: list(g.wrong).slice(-WRONG_MAX),
    seen: list(g.seen).slice(-SEEN_MAX),
    types: (Array.isArray(g.types) ? g.types : []).map(String).slice(0, 4),
  };
}

/**
 * The stored map after one finished practice: `results` = PracticeLesson's first answers [{ item, verdict }].
 * kind 'test' with `focus` = a Kontrolltöö of that point: ≥ PASS_PCT marks it learned (`ok`), its % is kept.
 * 'almost' (only õ/ä/ö/ü wrong) is not right, but no „Minu vead” sentence either.
 */
export function recordResults(stored, results = [], { date, kind = 'lesson', focus = '', types } = {}) {
  const g = cleanGrammar(stored);
  const points = { ...g.points };
  let wrong = [...g.wrong];
  const seen = g.seen.filter((entry) => daysBetween(entry.at, date) < SEEN_DAYS);
  const course = results.filter((r) => isCourseItem(r?.item));
  course.forEach(({ item, verdict }) => {
    const right = verdict === 'correct';
    (item.grammar || []).forEach((id) => {
      const p = points[id] || { right: 0, asked: 0, lastAt: '', recent: [] };
      points[id] = { ...p, right: p.right + (right ? 1 : 0), asked: p.asked + 1, lastAt: date, recent: [...p.recent, right].slice(-RECENT_MAX) };
    });
    wrong = wrong.filter((entry) => entry.id !== item.id);
    if (verdict === 'wrong') wrong.push({ id: item.id, at: date });
    const at = seen.findIndex((entry) => entry.id === item.id);
    if (at >= 0) seen.splice(at, 1);
    seen.push({ id: item.id, at: date });
  });
  if (kind === 'test' && focus && course.length) {
    const pct = Math.round((course.filter((r) => r.verdict === 'correct').length / course.length) * 100);
    const p = points[focus] || { right: 0, asked: 0, lastAt: date, recent: [] };
    points[focus] = { ...p, test: pct, ...(pct >= PASS_PCT ? { ok: date } : {}) };
  }
  return {
    at: date,
    points,
    wrong: wrong.slice(-WRONG_MAX),
    seen: seen.slice(-SEEN_MAX),
    types: types ? [...new Set(types)].slice(0, 4) : g.types,
  };
}

// the newer of two stored copies (the account and the screen)
export const newerGrammar = (a, b) => {
  const x = cleanGrammar(a);
  const y = cleanGrammar(b);
  return (y.at || '') > (x.at || '') ? y : x;
};

/**
 * How strong a point is, the 4-part bar of the mockup:
 *   red    „vajab kordamist” — under 60 % of the last 20 right
 *   yellow „nõrgeneb” — learned, but not practised for 14 days, or the last five answers fall behind; before the
 *          Kontrolltöö: „peaaegu · tee kontrolltöö”
 *   green  „tugev” — Kontrolltöö passed, ≥ 80 % of the last 20, practised in the last 14 days
 */
export function strengthOf(point, today) {
  const recent = point?.recent || [];
  if (!recent.length) return { tone: 'new', bars: 0, pct: null, label: 'pole veel harjutanud' };
  const pct = Math.round((recent.filter(Boolean).length / recent.length) * 100);
  const last = recent.slice(-5);
  const lastPct = Math.round((last.filter(Boolean).length / last.length) * 100);
  const falling = recent.length >= 10 && lastPct + 20 < pct;
  const idle = daysBetween(point.lastAt, today) > IDLE_DAYS;
  const bars = Math.max(1, Math.min(4, Math.round(pct / 25)));
  if (pct < 60) return { tone: 'red', bars: 1, pct, label: 'vajab kordamist' };
  if (point.ok && !idle && !falling && pct >= PASS_PCT) return { tone: 'green', bars: 4, pct, label: 'tugev' };
  if (point.ok) return { tone: 'yellow', bars: Math.min(3, bars), pct, label: 'nõrgeneb' };
  return { tone: 'yellow', bars: Math.min(3, bars), pct, label: 'peaaegu · tee kontrolltöö' };
}

const names = (text, id) => detectGrammar(text).includes(id);
const lessonNumber = (lessonId) => Number(/(\d+)$/.exec(String(lessonId || ''))?.[1]) || 0;
const capital = (text) => (text ? text.charAt(0).toLocaleUpperCase('et') + text.slice(1) : '');

/**
 * The grammar topics of what he has had (coveredPool), in course order (where each first appears): label, the lesson
 * numbers it was in, its distinct sentences and the „Märka” rule the course gives it (most frequent one; none → null).
 */
export function topicsOf(pool = []) {
  const byId = new Map();
  pool.forEach((item) => {
    if (!isCourseItem(item)) return;
    (item.grammar || []).forEach((id) => {
      if (NOT_A_TOPIC.has(id)) return;
      const topic = byId.get(id) || { id, lessons: new Set(), keys: new Set(), rules: new Map() };
      topic.lessons.add(item.lessonId);
      topic.keys.add(sentenceKey(item));
      // only a „Märka” card that names this very point, else a key line that names it (nothing made up)
      const card = item.rule?.title && names(`${item.rule.title} ${item.rule.lines.join(' ')}`, id) ? item.rule : null;
      const why = !card && item.explain?.et && names(item.explain.et, id) ? { title: '', lines: [item.explain.et] } : null;
      const found = card || why;
      if (found) {
        const key = `${found.title}|${found.lines[0] || ''}`;
        const was = topic.rules.get(key);
        topic.rules.set(key, { rule: found, n: (was?.n || 0) + 1, card: Boolean(card) });
      }
      byId.set(id, topic);
    });
  });
  return [...byId.values()]
    .map((topic) => ({
      id: topic.id,
      label: capital(grammarLabel(topic.id, 'et')),
      lessons: [...topic.lessons].map(lessonNumber).filter(Boolean).sort((a, b) => a - b),
      count: topic.keys.size,
      rule: [...topic.rules.values()].sort((a, b) => Number(b.card) - Number(a.card) || b.n - a.n)[0]?.rule || null,
    }))
    .filter((topic) => topic.count >= TOPIC_MIN);
}

/**
 * The topics in order (mockup „Temad по порядку”): learned ones ✓ „selge · kordame vahel” (state 'done'), the first not
 * learned ▶ „praegu õpid” ('current'), every later one 🔒 'locked' until the one before it is learned (`after`).
 */
export function topicPath(topics = [], stored, today) {
  const g = cleanGrammar(stored);
  let current = '';
  return topics.map((topic, index) => {
    const point = g.points[topic.id];
    const strength = strengthOf(point, today);
    const base = { ...topic, strength, test: point?.test ?? null };
    if (point?.ok) return { ...base, state: 'done' };
    if (!current) { current = topic.id; return { ...base, state: 'current' }; }
    return { ...base, state: 'locked', after: topics[index - 1]?.label || '' };
  });
}

// tags every built sentence carries along (extract.js adds 'word-order' to each „Pane lause kokku”): locked, they do not
// keep out a sentence that also has another, open point
const RIDE_ALONG = new Set(['word-order']);
// the items a lesson may use: no sentence of a locked topic
export function openItems(pool = [], path = []) {
  const locked = new Set(path.filter((topic) => topic.state === 'locked').map((topic) => topic.id));
  if (!locked.size) return pool;
  return pool.filter((item) => {
    const tags = item.grammar || [];
    const own = tags.filter((id) => !RIDE_ALONG.has(id));
    return !(own.length ? own : tags).some((id) => locked.has(id));
  });
}

/**
 * studentHistory for buildLesson: `wrong` = { grammarId: wrong answers among the last 20 } (weak points first),
 * `recent` = sentence keys of the items seen in the last SEEN_DAYS days.
 */
export function historyFor(stored, pool = [], today) {
  const g = cleanGrammar(stored);
  const wrong = {};
  Object.entries(g.points).forEach(([id, p]) => {
    const n = p.recent.filter((right) => !right).length;
    if (n) wrong[id] = n;
  });
  const fresh = new Set(g.seen.filter((entry) => daysBetween(entry.at, today) < SEEN_DAYS).map((entry) => entry.id));
  const recent = [...new Set(pool.filter((item) => fresh.has(item.id)).map(sentenceKey))];
  return { wrong, recent };
}

/**
 * The Kontrolltöö of a topic: TEST_SIZE of its sentences he has not seen in the last SEEN_DAYS days. When the topic has
 * too few, sentences seen earlier in those days may fill it (oldest first) — never one of the last day he practised
 * this topic (his last training). Fewer than TOPIC_MIN → [] (the screen says: try again tomorrow).
 */
export function testPool(pool = [], topicId, stored, today) {
  const g = cleanGrammar(stored);
  const seenAt = new Map(g.seen.map((entry) => [entry.id, entry.at]));
  const own = [];
  const keys = new Set();
  pool.forEach((item) => {
    if (!isCourseItem(item) || !(item.grammar || []).includes(topicId)) return;
    const key = sentenceKey(item);
    if (!key || keys.has(key)) return;
    keys.add(key);
    own.push(item);
  });
  const lately = (item) => seenAt.has(item.id) && daysBetween(seenAt.get(item.id), today) < SEEN_DAYS;
  const fresh = own.filter((item) => !lately(item));
  const lastDay = own.filter(lately).map((item) => seenAt.get(item.id)).sort().pop() || '';
  const older = own
    .filter((item) => lately(item) && seenAt.get(item.id) < lastDay)
    .sort((a, b) => String(seenAt.get(a.id)).localeCompare(String(seenAt.get(b.id))));
  const picked = [...fresh, ...(fresh.length >= TEST_SIZE ? [] : older)].slice(0, Math.max(TEST_SIZE, fresh.length));
  return picked.length >= TOPIC_MIN ? picked : [];
}

// „Minu vead”: his stored wrong sentences that are still in what he has had (newest first)
export function mistakeItems(pool = [], stored) {
  const byId = new Map(pool.filter(isCourseItem).map((item) => [item.id, item]));
  return [...cleanGrammar(stored).wrong].reverse().map((entry) => byId.get(entry.id)).filter(Boolean);
}
