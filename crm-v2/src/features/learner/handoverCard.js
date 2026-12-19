// „Üleandmiskaart” (owner OK 2026-12-18 on mockups 1–2, docs/HANDOVER_CARD.md): one goal of the learner handed to the
// teacher who gives a substitute lesson, so that teacher can check it without a phone call — what to check, the last
// attempt, the hints allowed, a new situation, and one tap after the lesson. The draft is filled from the learner's
// goals (learnerObservations, P3); the card's own teacher or the admin edits and confirms it. The substitute reads only
// this card (firestore.rules `handoverCards`): no level, recordings or other goals. The result goes back to the goal
// as a check (`lesson: handover:<id>`) when the card's own staff next open „Profiil”.
// Pure: no Firebase here; services/firebase/handoverCards.js reads and writes.
import { HELP, MAX_CHECKS, NEXT_DAYS, checkQuestion, goalsView, isMastered } from './observationModel.js';

export const MAX_TEXT = 300;
export const RESULT_LABEL = { self: 'Sai ise', hint: 'Abiga', wrong: 'Ei saanud veel' };
// the two „no result” answers (Astra 2026-12-18): the task was solved another way and the form never came up, or
// there was no chance to check; both are stored as help `na` (the goal stays due) with their reason
export const NO_RESULT = { notHeard: 'Vormi ei kõlanud', noChance: 'Polnud võimalust' };
export const ENOUGH_LABEL = { yes: 'Jah, ei pidanud küsima', asked: 'Küsisin kolleegilt', unclear: 'Midagi jäi segaseks' };
export const DONT_TEXT = 'Ära ütle õiget lauset ette ega näita näidist enne katset.';

const DAY = 86400000;
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const day = (v) => String(v || '').slice(0, 10);
const text = (v, max = MAX_TEXT) => String(v ?? '').replace(/\s+/g, ' ').trim().slice(0, max);

/** the card's document id: one card per lesson (the substitute's schedule entry and its date) */
export const cardIdFor = (scheduleId, date) => `${scheduleId || ''}_${date || ''}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 200);

/** the upcoming substitute lessons of a learner (calendar occurrences with `substituteFor`), today and later */
export function substituteLessons(occurrences = [], { today = iso(Date.now()) } = {}) {
  return (Array.isArray(occurrences) ? occurrences : [])
    .filter((o) => o && o.substituteFor && !o.isGroup && o.studentId && o.id && (o.occurrenceDate || o.date) >= today && o.status !== 'Tühistatud')
    .map((o) => ({ scheduleId: o.id, date: o.occurrenceDate || o.date, time: o.time || '', teacherUid: o.teacherUid || '', teacher: o.teacher || '', ownTeacher: o.substituteFor?.teacher || '' }));
}

/** the goal a card hands over: the open goal that is due first (the same order as „Eesmärgid”) */
export function pickGoal(observations = []) {
  const view = goalsView(observations);
  return [...view.goals, ...view.moreGoals][0] || null;
}

/** the learner's last attempt at the goal: the newest mark with a result, else the observation itself */
export function lastAttempt(goal = {}) {
  const mark = (goal.checks || []).filter((c) => c && c.result && c.result !== 'na').at(-1);
  return {
    date: day(mark?.at || goal.createdAt),
    said: text(goal.said), correct: text(goal.correct),
    help: mark?.result || (HELP.includes(goal.help) ? goal.help : 'wrong'),
  };
}

/** the default hints: point at the form, then the first words of the right sentence */
export function defaultHints(goal = {}) {
  const words = text(goal.correct).split(' ').filter(Boolean);
  const start = words.length > 2 ? `${words.slice(0, 2).join(' ')}…` : '';
  return [
    'Näita, et vormis on viga, ja küsi: „Kuidas õigesti?”',
    start ? `Ütle lause algus: „${start}”` : 'Ütle lause algus.',
  ];
}

/** the card's draft for one lesson from one goal; the teacher edits it before confirming */
export function draftCard({ goal, lesson, studentId, user = {}, now = Date.now() } = {}) {
  const at = new Date(now).toISOString();
  const date = day(lesson?.date);
  return {
    studentId: String(studentId || goal?.studentId || ''),
    scheduleId: String(lesson?.scheduleId || ''),
    date,
    forTeacherUid: String(lesson?.teacherUid || ''),
    forTeacherName: text(lesson?.teacher, 160),
    observationId: String(goal?.id || ''),
    goal: { said: text(goal?.said), correct: text(goal?.correct), ruleId: String(goal?.ruleId || '').slice(0, 60), ruleTitle: text(goal?.ruleTitle, 120) },
    last: goal ? lastAttempt(goal) : { date: '', said: '', correct: '', help: '' },
    hints: goal ? defaultHints(goal) : ['', ''],
    situation: { prompt: goal ? text(checkQuestion(goal)) : '', expect: text(goal?.ruleTitle || goal?.correct) },
    status: 'draft',
    expiresAt: expiresFor(date),
    result: null,
    enough: '',
    syncedAt: '',
    createdByUid: String(user.uid || ''),
    createdByName: text(user.displayName || user.email || 'Õpetaja', 160),
    createdAt: at,
    updatedAt: at,
  };
}

/** the substitute reads the card until the end of the day after the lesson (UTC midnight two days on) */
export function expiresFor(date) {
  const start = Date.parse(`${day(date)}T00:00:00Z`);
  return Number.isFinite(start) ? new Date(start + 2 * DAY) : new Date(0);
}

/** what is still missing before the card can be confirmed, or '' */
export function missing(card = {}) {
  if (!card.observationId || !(card.goal?.correct || card.goal?.said)) return 'Vali eesmärk.';
  if (!text(card.situation?.prompt)) return 'Kirjuta uus olukord, mida asendaja õpilasele ütleb.';
  if (!card.forTeacherUid) return 'Tunnil pole asendajat.';
  return '';
}

/** the substitute's answer → the card's `result` */
export function resultOf({ help = 'na', reason = '', noModel = false, newSituation = false, said = '', user = {}, now = Date.now() } = {}) {
  const h = HELP.includes(help) ? help : 'na';
  return {
    help: h,
    reason: h === 'na' && NO_RESULT[reason] ? reason : '',
    noModel: Boolean(noModel), newSituation: Boolean(newSituation),
    said: text(said),
    at: new Date(now).toISOString(),
    byUid: String(user.uid || ''),
    byName: text(user.displayName || user.email || 'Õpetaja', 160),
  };
}

/** the result in words */
export function resultText(result) {
  if (!result) return '';
  return result.help === 'na' ? NO_RESULT[result.reason] || NO_RESULT.noChance : RESULT_LABEL[result.help] || '';
}

/** a card whose result is not yet on the goal */
export const needsSync = (card = {}) => Boolean(card.result && card.observationId && !card.syncedAt);

/**
 * the substitute's result → the goal's patch: one check `handover:<card id>` with the substitute's own time and name
 * (Astra 2026-12-18: never the admin who opened the profile); a second sync replaces it, never adds. The next check
 * date and mastery move only when this is the goal's newest mark — a later mark by the own teacher stays in charge.
 */
export function handoverCheckPatch(observation = {}, card = {}) {
  const r = card.result;
  if (!r) return null;
  const key = `handover:${card.id || cardIdFor(card.scheduleId, card.date)}`;
  const mark = { at: r.at, result: HELP.includes(r.help) ? r.help : 'na', byName: r.byName || 'Asendaja', lesson: key, by: 'substitute',
    ...(r.reason ? { reason: r.reason } : {}), noModel: Boolean(r.noModel), newSituation: Boolean(r.newSituation) };
  const others = (Array.isArray(observation.checks) ? observation.checks : []).filter((c) => c?.lesson !== key);
  const checks = [...others, mark].sort((a, b) => String(a?.at || '').localeCompare(String(b?.at || ''))).slice(-MAX_CHECKS);
  const newest = checks.at(-1) === mark;
  const patch = { checks, updatedAt: new Date().toISOString() };
  if (!newest) return patch;
  const mastered = isMastered(checks);
  return {
    ...patch,
    status: mastered ? 'mastered' : 'open',
    goal: mastered ? false : Boolean(observation.goal),
    nextCheck: mastered ? '' : iso(Date.parse(r.at) + NEXT_DAYS[mark.result] * DAY),
  };
}

/** the card's state in a few words for a list */
export function cardState(card) {
  if (!card) return { key: 'none', text: 'Kaarti pole' };
  if (card.result) return { key: 'done', text: `Tulemus: ${resultText(card.result)}` };
  if (card.status === 'confirmed') return { key: 'confirmed', text: 'Kinnitatud' };
  return { key: 'draft', text: 'Mustand — asendaja ei näe' };
}
