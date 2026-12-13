// A recorded lesson against the course (owner 2026-12-13: „из разбора урока можно брать сводку что делали, чтобы
// система оценила, правильно это или нет”). Rule-based and pure: no model, no network, nothing is written.
//   wordsInTranscript  which of a course lesson's key words (vocabulary/lessonWords: { et }) were said, and by whom
//   matchCourseLesson  the course lesson whose words fit the transcript best, with a confidence
//   planCheck          „Kas tund läks plaani järgi?” — the marked course lesson against what was said: a light and one
//                      sentence, in the style of lessonReport.js (LIGHT) and lessonVerdict.js
//   noteDraft          the draft of the teacher's note („Tegime: … Kodus harjuta: …”) for the mark
// Estonian words change their endings (and often the stem's last letters), so a key word counts as said when a word of
// the transcript starts with its stem (the word without its last 1–2 letters); a phrase when all its words are found.
// This over-counts a little on short words, so words under 4 letters must match whole.
import { difficultyLabel, cleanDifficulties } from '../calendar/lessonDifficulty.js';
import { LIGHT } from './lessonReport.js';

const lower = (text) => String(text || '').toLocaleLowerCase('et');
const tokensOf = (text) => lower(text).split(/[^\p{L}-]+/u).map((w) => w.replace(/^-+|-+$/g, '')).filter(Boolean);
const stemOf = (word) => (word.length >= 7 ? word.slice(0, -2) : word.length >= 4 ? word.slice(0, -1) : word);
// function words inside a key phrase say nothing about the lesson („aru saama”: „aru” + „saama”; „ma”, „on” are skipped)
const FILLER = new Set(['ja', 'on', 'ei', 'et', 'ma', 'sa', 'ta', 'me', 'te', 'see', 'kas', 'oma', 'mis', 'kes', 'või', 'ka', 'siis']);

function keyStems(entry) {
  const words = tokensOf(entry?.et).filter((w) => !FILLER.has(w));
  return words.map((w) => ({ stem: stemOf(w), whole: w.length < 4 }));
}
const heardIn = (stems, tokens) => stems.length > 0 && stems.every(({ stem, whole }) => tokens.some((t) => (whole ? t === stem : t.startsWith(stem))));

/**
 * → { total, heard: [et], byStudent: [et], missing: [et] } — `heard` = said by anyone, `byStudent` = said by the learner.
 * Only lines in the lesson language count (a Russian explanation does not use the word).
 */
export function wordsInTranscript(transcript = [], words = []) {
  const lines = (Array.isArray(transcript) ? transcript : []).filter((line) => line?.text && !/[а-яё]/i.test(line.text));
  const all = lines.flatMap((line) => tokensOf(line.text));
  const student = lines.filter((line) => line.speaker === 'student').flatMap((line) => tokensOf(line.text));
  const seen = new Set();
  const list = (Array.isArray(words) ? words : []).filter((w) => w?.et && !seen.has(lower(w.et)) && seen.add(lower(w.et)));
  const heard = []; const byStudent = []; const missing = [];
  list.forEach((entry) => {
    const stems = keyStems(entry);
    if (!stems.length) return;
    if (heardIn(stems, all)) { heard.push(entry.et); if (heardIn(stems, student)) byStudent.push(entry.et); } else missing.push(entry.et);
  });
  return { total: heard.length + missing.length, heard, byStudent, missing };
}

export const MATCH_HIGH = 0.5;
export const MATCH_MEDIUM = 0.35;
export const MATCH_MIN_WORDS = 6; // a lesson with fewer key words cannot be told from its neighbours
export const MATCH_MIN_SPEECH = 80; // words in the transcript: a shorter text says nothing

/**
 * candidates: [{ id, title, number, words: [{ et }] }] — the course's lessons with their key words.
 * A word that many lessons share tells little: each word weighs 1 / (lessons that have it).
 * → { best: { id, title, number, score, heard }, second, confidence: 'high' | 'medium' | 'low' } or null (too little text).
 */
export function matchCourseLesson({ transcript = [], candidates = [] } = {}) {
  const speech = (Array.isArray(transcript) ? transcript : []).reduce((n, line) => n + tokensOf(line?.text).length, 0);
  const usable = candidates.filter((c) => c?.id && Array.isArray(c.words) && c.words.length >= MATCH_MIN_WORDS);
  if (speech < MATCH_MIN_SPEECH || !usable.length) return null;
  const spread = new Map();
  usable.forEach((c) => new Set(c.words.map((w) => lower(w.et))).forEach((et) => spread.set(et, (spread.get(et) || 0) + 1)));
  const weight = (et) => 1 / (spread.get(lower(et)) || 1);
  const ranked = usable.map((c) => {
    const found = wordsInTranscript(transcript, c.words);
    const all = [...found.heard, ...found.missing].reduce((n, et) => n + weight(et), 0);
    const got = found.heard.reduce((n, et) => n + weight(et), 0);
    return { id: c.id, title: c.title || '', number: c.number || 0, score: all ? Math.round((got / all) * 100) / 100 : 0, heard: found.heard.length, total: found.total };
  }).sort((a, b) => b.score - a.score || a.number - b.number);
  const [best, second = null] = ranked;
  const margin = best.score - (second?.score || 0);
  const confidence = best.score >= MATCH_HIGH && margin >= 0.15 ? 'high' : best.score >= MATCH_MEDIUM && margin >= 0.08 ? 'medium' : 'low';
  return { best, second, confidence };
}

/**
 * The line under the pre-selected course lesson: shown only when the recording points, with medium or high confidence,
 * to ANOTHER lesson than the one offered. → { id, title, number, confidence, line } | null
 */
export function recordingSuggestion(match, offeredId = '') {
  if (!match?.best || match.confidence === 'low' || match.best.id === offeredId) return null;
  const { id, title, number } = match.best;
  return { id, title, number, confidence: match.confidence, line: `Salvestuse järgi: ${number ? `${number}. ` : ''}${title}?` };
}

export const PLAN_GREEN = 60; // % of the lesson's key words heard in the lesson
export const PLAN_YELLOW = 30;
export const PLAN_STUDENT = 30; // % of the key words the learner said himself
const list = (words, max = 4) => words.slice(0, max).join(', ');

/**
 * „Kas tund läks plaani järgi?” — lesson: { id, title, number, words: [{ et }], grammar: ['kohakäänded', …] labels of
 * the course plan } or null (the mark names no course lesson); match: matchCourseLesson() of the same recording.
 * → { light, word, sentence, heard, total, byStudent, missing: [et], other: recordingSuggestion | null }
 */
export function planCheck({ transcript = [], lesson = null, match = null } = {}) {
  const gray = (word, sentence, extra = {}) => ({ light: LIGHT.gray, word, sentence, heard: 0, total: 0, byStudent: 0, missing: [], other: null, ...extra });
  const other = recordingSuggestion(match, lesson?.id || '');
  if (!lesson?.id) {
    return gray('Kursuse tund märkimata', other ? `Tunni märkel ei ole kursuse tundi. ${other.line}` : 'Tunni märkel ei ole kursuse tundi, seega pole plaani, millega võrrelda.', { other });
  }
  const found = wordsInTranscript(transcript, lesson.words);
  if (found.total < MATCH_MIN_WORDS) return gray('Andmeid pole', 'Selle kursuse tunni sõnavara ei ole süsteemis, võrrelda ei saa.', { other });
  const pct = Math.round((found.heard.length / found.total) * 100);
  const own = Math.round((found.byStudent.length / found.total) * 100);
  const name = `${lesson.number ? `${lesson.number}. ` : ''}${lesson.title}`;
  const grammar = (lesson.grammar || []).length ? ` Plaani grammatika: ${lesson.grammar.slice(0, 2).join(', ')}.` : '';
  let light; let word; let sentence;
  if (pct >= PLAN_GREEN && own >= PLAN_STUDENT) {
    light = LIGHT.green; word = 'Plaani järgi';
    sentence = `Tund „${name}” läks plaani järgi: ${found.heard.length} / ${found.total} võtmesõna kõlas, õpilane kasutas ise ${found.byStudent.length}.`;
  } else if (pct >= PLAN_YELLOW) {
    light = LIGHT.yellow; word = pct >= PLAN_GREEN ? 'Õpilane kasutas vähe' : 'Osaliselt';
    sentence = pct >= PLAN_GREEN
      ? `Tunni „${name}” sõnad kõlasid (${found.heard.length} / ${found.total}), aga õpilane ise kasutas ainult ${found.byStudent.length}: järgmine kord lase tal neid sõnu öelda.`
      : `Tunnist „${name}” jõuti osa: ${found.heard.length} / ${found.total} võtmesõna. Kordamata jäid: ${list(found.missing)}.`;
  } else {
    light = LIGHT.red; word = 'Plaanist kõrval';
    sentence = `Tunni „${name}” võtmesõnu oli kuulda vähe (${found.heard.length} / ${found.total}).${other ? ` ${other.line}` : ' Kontrolli, kas kursuse tund on õigesti märgitud.'}`;
  }
  return { light, word, sentence: `${sentence}${light === LIGHT.red ? '' : grammar}`, heard: found.heard.length, total: found.total, byStudent: found.byStudent.length, missing: found.missing, pct, own, other: light === LIGHT.green ? null : other };
}

const joinEt = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} ja ${items[items.length - 1]}`);

/**
 * The teacher's note drafted from the recorded lesson — the family reads it, so plain Estonian and no numbers of errors.
 * lesson: the course lesson of the mark ({ title, number }) or null; found: wordsInTranscript() for it or null;
 * difficulties: chip keys (lessonDifficulty.js). → '' when there is nothing to say.
 */
export function noteDraft({ lesson = null, found = null, difficulties = [] } = {}) {
  const hard = cleanDifficulties(difficulties).map((key) => difficultyLabel(key).toLocaleLowerCase('et'));
  const words = (found?.byStudent?.length ? found.byStudent : found?.heard || []).slice(0, 4);
  if (!lesson?.title && !words.length && !hard.length) return '';
  const did = [lesson?.title ? `${lesson.title}` : 'vestlus ja kordamine', words.length ? `sõnad: ${words.join(', ')}` : ''].filter(Boolean).join(' — ');
  const home = hard.length ? `${joinEt(hard)}${lesson?.title ? '; korda tunni sõnu' : ''}` : lesson?.title ? 'korda tunni sõnu ja loe need valjusti' : '';
  return [`Tegime: ${did}.`, home ? `Kodus harjuta: ${home}.` : ''].filter(Boolean).join(' ');
}
