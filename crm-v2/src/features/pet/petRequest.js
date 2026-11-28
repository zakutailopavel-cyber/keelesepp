// The pet's ONE request of the day (owner 2026-11-28 — this replaces the 2026-11-09 rule „the pet asks for nothing”):
// the pet asks for exactly one thing, and it is always the day's practice that nextStep.js already decided — never a
// task of its own. Words waiting → „korda minuga N sõna”; only sentences → „teeme täna laused”; all done → thanks.
// „Kõht” is the bar of that request: petCare's food (word reviews of the last two days) while the day's practice is
// open, never shown full before it is finished, and 100 once it is. Pure; nothing is stored and nothing gives XP.
// The pet is never sad or ashamed (owner 2026-11-01): hungry is said in words and by the bar, with a calm face.
import { dailyPlan } from '../vocabulary/dailyReview.js';

export const HUNGRY_MAX = 70;
// Russian plural of „слово”: 1 слово, 2–4 слова, 5–20 слов (21 слово …)
const ruWords = (n) => { const a = n % 10, b = n % 100; return a === 1 && b !== 11 ? 'слово' : a >= 2 && a <= 4 && (b < 12 || b > 14) ? 'слова' : 'слов'; };
const isOwnSentence = (word) => String(word?.translation || '').startsWith('Sinu lause:');
const LINES = {
  words: {
    et: (n) => `Mul on kõht tühi. Korda minuga ${n} sõna!`,
    en: (n) => `I am hungry. Repeat ${n} ${n === 1 ? 'word' : 'words'} with me!`,
    ru: (n) => `Я проголодался. Повтори со мной ${n} ${ruWords(n)}!`,
  },
  sentences: {
    et: () => 'Mul on kõht tühi. Teeme täna laused ära!',
    en: () => 'I am hungry. Let us do today\'s sentences!',
    ru: () => 'Я проголодался. Давай сделаем сегодняшние фразы!',
  },
  course: {
    et: () => 'Teeme täna ühe lehe kursusel!',
    en: () => 'Let us do one course sheet today!',
    ru: () => 'Давай сделаем сегодня один лист курса!',
  },
  done: {
    et: () => 'Aitäh! Kõht on täis. Homme ootan sind jälle.',
    en: () => 'Thank you! I am full. See you tomorrow.',
    ru: () => 'Спасибо! Я сыт. Завтра жду тебя снова.',
  },
  none: {
    et: () => 'Täna on mul kõik hästi. Aitäh!',
    en: () => 'I am fine today. Thank you!',
    ru: () => 'Сегодня у меня всё хорошо. Спасибо!',
  },
};

/**
 * plan: todaySteps() (students/nextStep.js); needs: petNeeds() (petCare.js); words: his words (for the card count).
 * → { key: 'words' | 'sentences' | 'course' | 'done' | 'none', text, hint (Russian), lang, belly 0–100, done, count }
 */
export function petRequest({ plan, needs = {}, words = [], lang = 'et', today, now = Date.now() } = {}) {
  const steps = plan?.steps || [];
  const todo = steps.filter((step) => step.state === 'todo');
  const active = steps.filter((step) => step.state !== 'empty');
  const first = todo[0]?.key || '';
  const key = !active.length ? 'none' : !todo.length ? 'done' : LINES[first] ? first : 'none';
  const count = key === 'words' ? dailyPlan(words.filter((word) => !isOwnSentence(word)), { now, ...(today ? { today } : {}) }).words.length : 0;
  const food = Math.max(0, Math.min(100, Math.round(Number(needs.food ?? 100))));
  const done = key === 'done' || key === 'none';
  const row = LINES[key];
  return { key, text: (row[lang] || row.et)(count), hint: row.ru(count), lang, belly: done ? 100 : Math.min(food, HUNGRY_MAX), done, count };
}
