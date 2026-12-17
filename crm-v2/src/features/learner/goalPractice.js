// A goal's sentence in Harjuta (review 2026-12-17, step 3; owner „Делай”). When the teacher makes a goal of a fix, the
// learner gets his own corrected sentence as a „Sinu lause:” word card (the existing path studentWords →
// practice/engine/ownSentences.js → Harjuta, „Minu vead”): front = the right sentence, back = what he said. Only that
// sentence goes to the learner — never the teacher's note, rule pick, step or check (learnerObservations stays staff
// only). Practice is training, not proof: the goal is mastered only by the teacher's later oral check (checkPatch).
import { cardsFromErrors } from '../lesson-recording/afterLesson.js';
import { studentWordsService } from '../../services/firebase/studentWords.js';

const norm = (v) => String(v || '').trim().toLocaleLowerCase('et');

/** the word card of a goal, or null (no fix, or the same sentence) */
export function goalCard(o = {}) {
  if (!o.goal || !o.said || !o.correct || norm(o.said) === norm(o.correct)) return null;
  return cardsFromErrors([{ said: o.said, corrected: o.correct }])[0] || null;
}

/** how the learner practised the goal's sentence: { reviews, reviewedAt, box } or null */
export function practiceOf(o = {}, words = []) {
  const card = goalCard({ ...o, goal: true });
  if (!card) return null;
  const word = (Array.isArray(words) ? words : []).find((w) => norm(w?.word) === norm(card.word) && String(w?.translation || '').startsWith('Sinu lause:'));
  return word ? { reviews: Number(word.reviews) || 0, reviewedAt: String(word.reviewedAt || ''), box: Number(word.box) || 0 } : null;
}

/**
 * save a new observation and, for a goal, its sentence card (no duplicate: addSheetErrors skips a sentence the learner
 * already has). A failed card never fails the goal.
 */
export async function addGoal(service, record, { user = {}, wordsService = studentWordsService } = {}) {
  const id = await service.add(record);
  const card = goalCard(record);
  if (card && wordsService?.addSheetErrors) {
    try { await wordsService.addSheetErrors({ studentId: record.studentId, cards: [card], user }); } catch { /* the goal stays; the card can be added again */ }
  }
  return id;
}
