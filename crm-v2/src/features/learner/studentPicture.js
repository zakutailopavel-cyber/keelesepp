// „Õpilase pilt” — the logic of the one-card picture of a learner (mockup in the chat 2026-12-11, NOT yet OK'd by the
// owner: this module has no UI on purpose). One card per learner:
//   level      the level now + the target + the pace + one sentence (Kõne tase, speechLevelView.js)
//   criteria   5 big criteria on a 1–5 scale: Rääkimine, Grammatika, Sõnavara, Kodutööd ja Harjuta, Kohalkäimine —
//              each with `basis` (how many lessons / sheets / days and from what), a 30-day trend and its confidence
//   nextFocus  „Järgmises tunnis”: the 3 error topics of the last analysed lessons with their counts and examples
//              (the place in the recording for „▶ Kuula”)
// Pure: no Firestore, no React, nothing is written. No new measure: every number comes from the function that owns it
// (speechLevel / speechLevelView, errorReview + countableErrors, lessonTrend + lessonVerdict bands, attendanceOf,
// homeworkOf, harjutaOf + combineHomework, confidenceOf). Only the mapping to 1–5 is new — see SCALE below and
// docs/ADAPTIVE_LESSON_SYSTEM.md „Õpilase pilt”.
// Visibility (the caller's job): the speech level and everything from it (level, Rääkimine, Sõnavara) is staff-only
// like „Kõne tase”; nothing here may be shown to students or parents without the owner's decision.
import { countableErrors } from '../lesson-recording/countableErrors.js';
import { isSmallRepair } from '../lesson-recording/correctionNoise.js';
import { TOPIC_LABEL, errorTopicKeys } from '../lesson-recording/errorReview.js';
import { groupRecordings } from '../lesson-recording/lessonTimeline.js';
import { lessonTrend } from '../lesson-recording/lessonTrend.js';
import { CRITERIA as LESSON_CRITERIA, bandFor } from '../lesson-recording/lessonVerdict.js';
import { SOLID_LESSONS, speechLevel as speechLevelNow, stepIndex } from '../lesson-recording/speechLevel.js';
import { TARGET_SCORE, courseTarget, speechLevelView } from '../lesson-recording/speechLevelView.js';
import { CONFIDENCE, confidenceOf } from '../students/confidence.js';
import { STRONG_PCT, WEAK_PCT, WINDOW_DAYS, combineHomework, harjutaOf } from '../students/studentSummary.js';
import { attendanceOf, homeworkOf } from '../students/studentVerdict.js';

const DAY = 24 * 60 * 60 * 1000;
const toMs = (at) => (at instanceof Date ? at.getTime() : Number.isFinite(at) ? at : Date.parse(at || ''));
const fmt = (v, d = 1) => String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',');
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// how many analysed lessons the errors and the grammar score are read from (the newest ones)
export const FOCUS_LESSONS = 5;
export const FOCUS_TOPICS = 3;
export const FOCUS_EXAMPLES = 2;
// a criterion's 30-day trend: percentages from this many points, the level scale from 0,1 (brainSummary RISE_PCT,
// SPEECH_RISE), errors per 100 words by the lessonVerdict rule (≥ 0,5 and ≥ 10 % of the earlier value)
export const TREND_PCT = 5;
export const TREND_LEVEL = 0.1;
// fewer scored criteria than this → the whole picture is „esialgne”
export const MIN_CRITERIA = 3;
// „Järgmises tunnis” shows this many errors or more while Grammatika is 4–5: the basis says why that is no contradiction
export const MANY_ERRORS = 30;

// ── the scale 1–5 (the only new thing here) ──
// percentages (attendance, homework + Harjuta): the „Kokkuvõte” bands STRONG_PCT 75 / WEAK_PCT 60 are the 4 / 3 border
export const PCT_TO_5 = [[90, 5], [STRONG_PCT, 4], [WEAK_PCT, 3], [40, 2], [-Infinity, 1]];
export const pctTo5 = (pct) => (Number.isFinite(pct) ? PCT_TO_5.find(([from]) => pct >= from)[1] : null);
// errors per 100 words: the 5 bands of „Tunni hinnang” (lessonVerdict: ≤ 3 väga hea … > 15 vajab tähelepanu) → 5 … 1
const PER100 = LESSON_CRITERIA.find((c) => c.key === 'per100');
const BAND_TO_5 = { great: 5, good: 4, ok: 3, weak: 2, alarm: 1 };
export const per100To5 = (value) => (Number.isFinite(value) ? BAND_TO_5[bandFor(PER100, value).key] : null);
// a level-scale score (speechLevel: A2 = 2, B1 = 3, B2 = 4; a step = a third of a level) against the target:
// target reached = 5, each step below it one less, at least 1
export const stepsTo5 = (steps) => (Number.isFinite(steps) ? Math.max(1, 5 - Math.max(0, steps)) : null);
const stepsBelow = (score, target) => Math.max(0, stepIndex(TARGET_SCORE[target]) - stepIndex(score));

function trendOf(now, before, threshold, lowerIsBetter = false) {
  if (!Number.isFinite(now) || !Number.isFinite(before)) return null;
  const d = lowerIsBetter ? before - now : now - before;
  return d >= threshold ? 'up' : d <= -threshold ? 'down' : 'same';
}
const lowest = (list) => {
  const at = list.map((c) => CONFIDENCE.indexOf(c)).filter((i) => i >= 0);
  return at.length ? CONFIDENCE[Math.min(...at)] : 'esialgne';
};
const noScore = (key, label, basis) => ({ key, label, score1to5: null, basis, trend: null, confidence: null });

// ---------------------------------------------------------------- the criteria

function speakingCriterion(view, before) {
  const base = { key: 'speaking', label: 'Rääkimine' };
  if (!view?.lessons) return noScore(base.key, base.label, 'Kõne taseme jaoks pole veel salvestatud tunde kõneprofiiliga.');
  if (!view.goal) return { ...noScore(base.key, base.label, `Kõne tase ${view.text} (${view.base}); kursuse siht on teadmata — 1–5 ei arvutata.`), confidence: view.confidence };
  return {
    ...base, score1to5: stepsTo5(view.goal.steps),
    basis: `Kõne tase ${view.text} → siht ${view.goal.to}: ${view.goal.reached ? 'siht käes' : view.goal.distance} · ${view.base}`,
    trend: trendOf(view.score, before?.lessons ? before.score : null, TREND_LEVEL), confidence: view.confidence,
  };
}

function vocabularyCriterion(view, before) {
  const base = { key: 'vocabulary', label: 'Sõnavara' };
  const voc = view?.lessons ? view.goal?.rows?.find((r) => r.key === 'voc') : null;
  const per = view?.lessons ? speechPer(view) : null;
  if (!per) return noScore(base.key, base.label, 'Sõnavara mõõdetakse kõneprofiilist (sõnad üle A1): sellist tundi pole veel.');
  if (!view.goal) return { ...noScore(base.key, base.label, `Kõnes ${Math.round(per.value)} % sõnadest üle A1; kursuse siht on teadmata — 1–5 ei arvutata.`), confidence: view.confidence };
  return {
    ...base, score1to5: stepsTo5(stepsBelow(per.score, view.goal.to)),
    basis: `Kõnes ${voc?.valueText || `${Math.round(per.value)} %`} sõnadest üle A1 (${voc?.limitText || view.goal.to}) · ${plural(view.lessons, 'salvestatud tund', 'salvestatud tundi')}`,
    trend: trendOf(per.score, before?.per?.voc?.score ?? null, TREND_LEVEL), confidence: view.confidence,
  };
}
// speechLevelView keeps the per-measure scores inside its months; the current month's point is the level now
const speechPer = (view) => (view.months || []).find((p) => p.current)?.per?.voc || view.per?.voc || null;

function grammarCriterion(rows, focus = []) {
  const base = { key: 'grammar', label: 'Grammatika' };
  const analysed = rows.filter((r) => r.per100 !== null && r.per100 !== undefined);
  if (!analysed.length) return noScore(base.key, base.label, 'Analüüsitud tunde pole (vigade analüüs puudub).');
  const used = analysed.slice(-FOCUS_LESSONS);
  const mean = used.reduce((n, r) => n + r.per100, 0) / used.length;
  const errors = used.reduce((n, r) => n + r.errors, 0);
  const unsure = used.reduce((n, r) => n + (r.unsure || 0), 0);
  // the trend: the newest 3 analysed lessons against the 3 before them (at least 2 + 2)
  const avg = (xs) => (xs.length >= 2 ? xs.reduce((n, r) => n + r.per100, 0) / xs.length : null);
  const a = avg(analysed.slice(-3)); const b = avg(analysed.slice(-6, -3));
  const trend = a !== null && b !== null ? trendOf(a, b, Math.max(0.5, b * 0.1), true) : null;
  const words = used.reduce((n, r) => n + (Number(r.langWords) || 0), 0);
  const score = per100To5(mean);
  // many errors in „Järgmises tunnis” next to a good grade: the grade is per 100 words („Tunni hinnang” bands), and a
  // learner who talks a lot makes many errors in number; one error may also be counted in two topics there
  const shown = focus.reduce((n, t) => n + (t.count || 0), 0);
  const why = score >= 4 && shown >= MANY_ERRORS
    ? ` · Vigu on arvult palju, sest kõnet oli palju${words ? ` (${words} sõna)` : ''}: hinne loeb vigu 100 sõna kohta nagu „Tunni hinnang”${shown > errors ? '; teemade arvus võib üks viga olla mitmes teemas' : ''}`
    : '';
  return {
    ...base, score1to5: score,
    basis: `${fmt(mean)} viga 100 sõna kohta · ${plural(errors, 'viga', 'viga')} ${plural(used.length, 'analüüsitud tunnis', 'viimases analüüsitud tunnis')}${words ? ` · ${words} sõna` : ''}${unsure ? ` · ${unsure} ebakindlat ei loe` : ''}${why}`,
    trend, confidence: confidenceOf(used.length),
  };
}

function homeworkCriterion(assignments, harjutaDays, now, hasAccount) {
  const base = { key: 'homework', label: 'Kodutööd ja Harjuta' };
  const window = (end) => {
    const hw = homeworkOf(assignments, end, WINDOW_DAYS);
    const harjuta = hasAccount === false ? { days: 0, pct: null } : harjutaOf(harjutaDays, end);
    return { hw, harjuta, pct: combineHomework(hw.enough ? hw.pct : null, harjuta.pct) };
  };
  const nowW = window(now);
  const beforeW = window(now - WINDOW_DAYS * DAY);
  const parts = [nowW.hw.given ? `kodutööd ${nowW.hw.done} / ${nowW.hw.given} tehtud` : 'tähtajaga kodutöid pole',
    hasAccount === false ? 'Harjuta konto puudub' : `Harjuta ${nowW.harjuta.days} / ${WINDOW_DAYS} päeva`];
  if (nowW.pct === null) return noScore(base.key, base.label, `${parts.join(' · ')} — hinnanguks vähe andmeid.`);
  return {
    ...base, score1to5: pctTo5(nowW.pct), basis: `${nowW.pct} % · ${parts.join(' · ')} · viimased ${WINDOW_DAYS} päeva`,
    trend: trendOf(nowW.pct, beforeW.pct, TREND_PCT), confidence: confidenceOf(nowW.hw.given + nowW.harjuta.days),
  };
}

function attendanceCriterion(lessons, now) {
  const base = { key: 'attendance', label: 'Kohalkäimine' };
  const nowA = attendanceOf(lessons, now, WINDOW_DAYS);
  const beforeA = attendanceOf(lessons, now - WINDOW_DAYS * DAY, WINDOW_DAYS);
  if (!nowA.enough) return noScore(base.key, base.label, `${nowA.basis} — hinnanguks on vaja vähemalt 3 märgitud tundi ${WINDOW_DAYS} päeva jooksul.`);
  return {
    ...base, score1to5: pctTo5(nowA.pct), basis: `${nowA.pct} % · ${nowA.basis} · viimased ${WINDOW_DAYS} päeva`,
    trend: trendOf(nowA.pct, beforeA.enough ? beforeA.pct : null, TREND_PCT), confidence: confidenceOf(nowA.held + nowA.absent),
  };
}

// ---------------------------------------------------------------- „Järgmises tunnis”

// the audio of a joined lesson can be played until the 60-day deletion (recordingAudio.playableSegments — not imported
// here: that file is a React hook module)
const hasAudio = (lesson) => !lesson?.audioDeletedAt && (Array.isArray(lesson?.segments) ? lesson.segments : []).some((s) => s?.path);

// one sentence is shown in one topic only: the most precise of the shown topics it belongs to (a case ending says
// more than „a form”, „a form” more than „word choice”)
export const TOPIC_PRECISION = ['cases', 'verb', 'order', 'missing', 'extra', 'form', 'vocab'];
const precision = (key) => { const i = TOPIC_PRECISION.indexOf(key); return i < 0 ? TOPIC_PRECISION.length : i; };
const sentenceKey = (said) => String(said || '').toLocaleLowerCase('et').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

/**
 * the error topics of the newest analysed lessons („Pole viga” left out, unsure errors not counted), most frequent
 * first. Examples (owner 2026-12-11, after the real data showed model garbage as „õige”): a correction is shown only
 * when it is a small plain repair (correctionNoise.isSmallRepair — the school Mac's noise check: not dropped, not
 * unsure, 1–2 words changed, about the same length); when a topic has none, its examples are only „ütles” + the place
 * in the recording (`correct: null`) — the teacher listens instead of reading a wrong „õige”. A sentence appears in one
 * topic only (TOPIC_PRECISION).
 */
export function nextFocus(lessons = [], { limit = FOCUS_TOPICS, window = FOCUS_LESSONS } = {}) {
  const analysed = lessons.filter((l) => l?.analysis && !l.analysis.error && Array.isArray(l.analysis.errors))
    .sort((a, b) => String(b.startedAt || '').localeCompare(String(a.startedAt || ''))).slice(0, window);
  const topics = new Map();
  for (const lesson of analysed) {
    const audio = hasAudio(lesson);
    for (const e of countableErrors(lesson.analysis.errors)) {
      const repair = Boolean(e.said && e.corrected) && isSmallRepair(e.said, e.corrected);
      for (const key of errorTopicKeys(e)) {
        const t = topics.get(key) || { key, topic: TOPIC_LABEL[key] || key, count: 0, lessonIds: new Set(), examples: [] };
        t.count += 1;
        t.lessonIds.add(lesson.id);
        if (sentenceKey(e.said)) {
          t.examples.push({ said: e.said, correct: repair ? e.corrected : null, recordingId: lesson.id,
            startMs: Number.isFinite(Number(e.startMs)) ? Math.round(Number(e.startMs)) : null,
            audio, date: String(lesson.startedAt || '').slice(0, 10), teacher: e.source === 'teacher', sentence: sentenceKey(e.said) });
        }
        topics.set(key, t);
      }
    }
  }
  const shown = [...topics.values()]
    .sort((a, b) => b.count - a.count || b.lessonIds.size - a.lessonIds.size || a.key.localeCompare(b.key))
    .slice(0, limit);
  // each sentence → the most precise shown topic it was found in
  const owner = new Map();
  for (const t of shown) {
    for (const x of t.examples) {
      const was = owner.get(x.sentence);
      if (!was || precision(t.key) < precision(was)) owner.set(x.sentence, t.key);
    }
  }
  // the teacher's own corrections first, then the newest; one sentence once (a shown correction wins over said-only)
  const order = (x, y) => Number(y.teacher) - Number(x.teacher) || y.date.localeCompare(x.date);
  const pick = (list) => {
    const seen = new Set();
    return [...list].sort(order).filter((x) => (seen.has(x.sentence) ? false : seen.add(x.sentence))).slice(0, FOCUS_EXAMPLES)
      .map(({ teacher: _teacher, sentence: _sentence, ...x }) => x);
  };
  return shown.map(({ lessonIds, examples, ...t }) => {
    const own = examples.filter((x) => owner.get(x.sentence) === t.key);
    const repaired = own.filter((x) => x.correct);
    return { ...t, lessons: lessonIds.size, examples: repaired.length ? pick(repaired) : pick(own) };
  });
}

// ---------------------------------------------------------------- the card

/**
 * recordings: the learner's lesson recordings as stored (parts; „Pole viga” marks on them); lessons: the lesson
 * journal (date, status: Toimunud / Puudus* / Tühistatud); assignments: worksheetAssignments (status, score, dueDate,
 * completedAt); practice: users/{uid}.practice (learnDays = Harjuta days); speechLevel: a ready speechLevelView()
 * result (optional — computed from `recordings` when missing); target: { from, to } or student (its course target);
 * hasAccount: false when the learner has no account (Harjuta is then not counted); now: Date | ms | ISO.
 * → { level, criteria, nextFocus, confidence, basis }
 */
export function studentPicture({ recordings = [], lessons = [], assignments = [], practice = null, speechLevel = null, target = null, student = null, hasAccount = null, now = new Date() } = {}) {
  const at = toMs(now);
  const nowDate = new Date(at);
  const recs = Array.isArray(recordings) ? recordings : [];
  const goal = target || courseTarget(student);
  const view = speechLevel || speechLevelView(recs, { at: nowDate, target: goal });
  const before = recs.length ? speechLevelNow(recs, { at: new Date(at - WINDOW_DAYS * DAY) }) : null;
  const joined = groupRecordings(recs);
  const rows = lessonTrend(joined);
  const journal = Array.isArray(lessons) ? lessons : [];
  const sheets = Array.isArray(assignments) ? assignments : [];
  const harjutaDays = Array.isArray(practice?.learnDays) ? practice.learnDays : [];

  const focus = nextFocus(joined);
  const criteria = [
    speakingCriterion(view, before),
    grammarCriterion(rows, focus),
    vocabularyCriterion(view, before),
    homeworkCriterion(sheets, harjutaDays, at, hasAccount),
    attendanceCriterion(journal, at),
  ];
  const scored = criteria.filter((c) => c.score1to5 !== null);
  const confidence = scored.length < MIN_CRITERIA ? 'esialgne' : lowest(scored.map((c) => c.confidence));

  const level = view?.lessons
    ? { now: view.text, target: view.goal?.to || goal?.to || null, pace: view.goal?.eta?.text || null, sentence: view.sentence?.text || null,
      source: 'speech', confidence: view.confidence }
    : { now: student?.level || null, target: goal?.to || student?.targetLevel || null, pace: null, sentence: null, source: student?.level ? 'card' : null, confidence: null };

  const analysed = rows.filter((r) => r.per100 !== null && r.per100 !== undefined).length;
  return {
    level, criteria, nextFocus: focus, confidence,
    basis: { recordedLessons: rows.length, analysedLessons: analysed, speechLessons: view?.lessons || 0, solidSpeechLessons: SOLID_LESSONS },
  };
}
