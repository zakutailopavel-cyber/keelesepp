// The pet's condition 1–9 (owner 2026-12-11): how the pet looks depends on how much the learner studied lately.
//   1 Kurnatud (lies on the floor, very pale, half-closed eyes, empty bowl, dark room, cobweb)
//   2 Näljane (thin, empty bowl, tummy rumbles „urr”, wilted plant) · 3 Üksildane (alone in the corner, rain cloud)
//   4 Väsinud (dark circles under the eyes, drooping ears / spines, dull)
//   5 Unine (asleep, ruffled, pale) · 6 Igatseb (dull, one tear) · 7 Tavaline (the usual look, the start)
//   8 Rõõmus (brighter, blush, bow tie) · 9 Särav (glow, crown, sparkles)
// Child-friendly: sad and in need of help, never dying, ill or scary; every low state shows one clear way to help.
// Rule, day by day: a learning day → one step up; 2 days in a row without → one step down. Never below 1, never dies.
// Coming back after a pause (2+ days without): the first learning day lifts 2 steps at once.
// A learning day = any of: users/{uid}.practice.learnDays (Harjuta, words, worksheets, pet games…), a homework marked
// done, a submitted worksheet, a word of „Minu sõnad” repeated (feeding the pet with words). Derived only: nothing new is
// stored in Firestore. Today never counts as a missed day (the day is not over yet). Pure.
import { localDate } from '../../utils/localDate.js';

export const CONDITIONS = {
  1: { et: 'Kurnatud', ru: 'совсем без сил' },
  2: { et: 'Näljane', ru: 'голодный' },
  3: { et: 'Üksildane', ru: 'одинокий' },
  4: { et: 'Väsinud', ru: 'усталый' },
  5: { et: 'Unine', ru: 'сонный' },
  6: { et: 'Igatseb', ru: 'скучает' },
  7: { et: 'Tavaline', ru: 'обычный' },
  8: { et: 'Rõõmus', ru: 'радостный' },
  9: { et: 'Särav', ru: 'сияющий' },
};
export const MAX_CONDITION = 9;
export const START_CONDITION = 7;
/** Below this the pet needs help (1–4): the hint names one concrete thing to do. */
export const LOW_CONDITION = 4;
export const WINDOW_DAYS = 60;
const DAY_MS = 24 * 60 * 60 * 1000;
const ISO = /^\d{4}-\d{2}-\d{2}$/;

const clamp = (n) => Math.max(1, Math.min(MAX_CONDITION, n));
const shift = (date, n) => localDate(new Date(Date.parse(`${date}T12:00:00`) + n * DAY_MS));
// '2026-12-01' stays a calendar day; a timestamp becomes the learner's local day
const dayOf = (value) => {
  const text = String(value || '');
  if (ISO.test(text)) return text;
  const t = Date.parse(text);
  return Number.isNaN(t) ? '' : localDate(new Date(t));
};

const homeworkDay = (h) => (h?.status === 'Tehtud' ? dayOf(h.submittedAt || h.updatedAt) : '');
const submissionDay = (s) => (s?.completedAt || s?.status === 'done' ? dayOf(s.completedAt || s.updatedAt) : '');

/** All learning days (a Set of 'YYYY-MM-DD') from data the cabinet already has. */
export function learningDays({ learnDays = [], homework = [], submissions = [], words = [] } = {}) {
  return new Set([
    ...(Array.isArray(learnDays) ? learnDays : []).filter((d) => ISO.test(String(d))),
    ...homework.map(homeworkDay),
    ...submissions.map(submissionDay),
    ...words.map((w) => dayOf(w?.reviewedAt)),
  ].filter(Boolean));
}

// one day of the rule; `idle` = days in a row without learning before this one
function step(state, active) {
  if (active) return { level: clamp(state.level + (state.idle >= 2 ? 2 : 1)), idle: 0 };
  const idle = state.idle + 1;
  return { level: clamp(state.level - (idle % 2 === 0 ? 1 : 0)), idle };
}

/**
 * The condition today. `startedAt` (the pet's chosenAt) starts the count at 7; without it the count starts WINDOW_DAYS
 * ago (learnDays keeps ≤ 60 days). Returns { level, todayActive, idle, daysToShine, today }.
 */
export function petCondition({ days, startedAt = '', today = localDate() } = {}) {
  const set = days instanceof Set ? days : new Set(days || []);
  const earliest = shift(today, -WINDOW_DAYS);
  const chosen = dayOf(startedAt);
  let cursor = chosen && chosen > earliest ? chosen : earliest;
  if (cursor > today) cursor = today;
  let state = { level: START_CONDITION, idle: 0 };
  for (; cursor < today; cursor = shift(cursor, 1)) state = step(state, set.has(cursor));
  const todayActive = set.has(today);
  if (todayActive) state = step(state, true);
  // how many learning days in a row (from today, or tomorrow if today is done) until 9
  let ahead = { ...state };
  let daysToShine = 0;
  while (ahead.level < MAX_CONDITION && daysToShine < 12) { ahead = step(ahead, true); daysToShine += 1; }
  return { level: state.level, todayActive, idle: state.idle, daysToShine, today };
}

/** What was done today, for the three icons under the bar. */
export function todayDone({ practice = {}, homework = [], submissions = [], words = [], today = localDate() } = {}) {
  const t = practice?.today?.date === today ? practice.today : null;
  const steps = Array.isArray(t?.done) ? t.done : [];
  return {
    harjuta: Boolean(t && (Number(t.xp) > 0 || steps.some((k) => ['words', 'sentences', 'course'].includes(k)))),
    homework: steps.includes('homework') || homework.some((h) => homeworkDay(h) === today) || submissions.some((s) => submissionDay(s) === today),
    words: words.some((w) => dayOf(w?.reviewedAt) === today),
  };
}

const plural = (n) => (n === 1 ? 'õppepäev' : 'õppepäeva');
const ruDays = (n) => (n === 1 ? 'день' : n < 5 ? 'дня' : 'дней');
// one clear way to help for every low state (1–4)
const HELP = {
  1: { et: 'Tal pole jõudu — õpi täna 5 minutit ja toida teda sõnadega.', ru: 'У него нет сил — позанимайся сегодня 5 минут и покорми его словами.' },
  2: { et: 'Ta on näljane — toida teda 3 sõnaga.', ru: 'Он голоден — покорми его 3 словами.' },
  3: { et: 'Ta on üksi — tee temaga koos üks Harjuta.', ru: 'Ему одиноко — сделай с ним одно упражнение Harjuta.' },
  4: { et: 'Ta on väsinud — õpi 5 minutit, siis ta puhkab välja.', ru: 'Он устал — позанимайся 5 минут, и он отдохнёт.' },
};
/** The hint under the bar: always forward, never a reproach; a low state names one way to help. */
export function conditionHint({ level, daysToShine, todayActive }) {
  if (level <= LOW_CONDITION) {
    if (todayActive) return { et: 'Aitäh! Täna said teda juba aidata. Homme jätka — siis läheb tal veel paremini.', ru: 'Спасибо! Сегодня ты уже помог. Продолжи завтра — и ему станет ещё лучше.' };
    return HELP[level];
  }
  if (level >= MAX_CONDITION) return { et: 'Ta on särav! Õpi ka homme — siis jääb ta nii.', ru: 'Он сияет! Позанимайся и завтра — и он таким останется.' };
  const when = todayActive ? 'Homme jätka' : 'Alusta täna';
  return { et: `Veel ${daysToShine} ${plural(daysToShine)} — ja ta on särav. ${when}!`, ru: `Ещё ${daysToShine} ${ruDays(daysToShine)} учёбы — и он засияет.` };
}

/** The moment of change since this browser last showed the pet: 'up', 'down' or ''. */
export function conditionChange(previous, level) {
  const before = Number(previous);
  if (!before || before === level) return '';
  return level > before ? 'up' : 'down';
}

export function changeMessage(change, name, level = START_CONDITION) {
  if (change === 'up') return { et: `${name} kasvas!`, ru: `${name} вырос!` };
  if (change === 'down' && level <= LOW_CONDITION) return { et: `${name} vajab sinu abi. Õpi 5 minutit — ja tal hakkab parem.`, ru: `${name}: ему нужна твоя помощь. Позанимайся 5 минут — и ему станет лучше.` };
  if (change === 'down') return { et: `${name} igatseb sind. Õpi 5 minutit — ja ta ärkab.`, ru: `${name} скучает. Позанимайся 5 минут — и он проснётся.` };
  return null;
}

// the last level this browser showed (a per-viewer convenience only: no Firestore write)
// v9: the scale grew from 5 to 9 steps, so a level seen on the old scale is not compared
const KEY = (uid) => `ks-pet-condition9-${uid || 'anon'}`;
export function readSeenCondition(uid, storage = globalThis.localStorage) {
  try { return Number(storage?.getItem(KEY(uid))) || 0; } catch { return 0; }
}
export function writeSeenCondition(uid, level, storage = globalThis.localStorage) {
  try { storage?.setItem(KEY(uid), String(level)); } catch { /* private mode */ }
}
