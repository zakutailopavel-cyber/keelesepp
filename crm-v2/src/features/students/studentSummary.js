// „Kokkuvõte” (owner 2026-12-08, step 1 of 2 — the data layer only; the view waits for the OK on
// docs/review/kokkuvote-mockup-2026-12.html): one summary of a learner from what the CRM already measures. Pure: no
// Firestore, no React, nothing is written. Every part reuses the function that already owns that number:
//   verdict     numbers and tone from studentVerdict.js (+ skillEstimate.js, autoSkills.js — the same chain as
//               SkillEstimateCard); the sentence is worded here from the 8 criteria (verdictSentence)
//   criteria    the same rows; trend = last 30 days against the 30 days before (path skills: skillEstimate's 4 weeks)
//   mistakes    lesson recordings (analysis.errors: said → corrected) + worksheet errorLog, grouped by the grammar rule
//               of ruleForFix.js (else the analyser's error kind, else the task)
//   lessons     the lesson journal + lessonVerdict.js of the recorded lesson of that day
//   course      buildTopicCatalog (Õppevara) + the check sheet of a module (by the lesson's `roadmapKind`) → gradeSuggestion.js
//   review      Harjuta (practice/grammarStats.js) only from lessons already held (coveredPool, owner 2026-12-01)
// Missing data is `noData` / null, never 0. Field names and gaps: docs/KOKKUVOTE_MODEL.md.
import { buildTopicCatalog } from '../calendar/lessonTopic.js';
import { suggestedGrade } from '../homework/gradeSuggestion.js';
import { ruleForFix } from '../grammar-rules/ruleForFix.js';
import { groupRecordings } from '../lesson-recording/lessonTimeline.js';
import { lessonTrend } from '../lesson-recording/lessonTrend.js';
import { countableErrors } from '../lesson-recording/countableErrors.js';
import { lessonVerdict } from '../lesson-recording/lessonVerdict.js';
import { cleanGrammar, mistakeItems, topicPath, topicsOf } from '../practice/grammarStats.js';
import { fullSentence } from '../practice/engine/items.js';
import { coveredPool } from '../practice/studentPractice.js';
import { heldCourseLessons, lessonProgress, progressMap } from '../self-study/selfStudyModel.js';
import { autoSkills } from './autoSkills.js';
import { courseKeyFor, coursePath } from './levelProgress.js';
import { estimateLevels, skillEstimate } from './skillEstimate.js';
import { NEXT_STEP, attendanceOf, homeworkOf, studentVerdict } from './studentVerdict.js';

const DAY = 24 * 60 * 60 * 1000;
export const WINDOW_DAYS = 30;
export const MISTAKE_LESSONS = 5;
export const MISTAKES_MAX = 4;
export const LESSONS_MAX = 4;
export const REVIEW_MAX = 5;
export const WORD_MAX_WORDS = 3;
// Harjuta as a habit: 3 practice days a week = 100 % (owner plan to Dec 4: „Harjuta habit”); an assumption not yet
// confirmed by the owner („kinnitamata”, docs/KOKKUVOTE_MODEL.md)
export const HARJUTA_WEEK_GOAL = 3;

const time = (value) => {
  if (!value) return 0;
  if (typeof value?.toMillis === 'function') return value.toMillis();
  const t = Date.parse(value);
  return Number.isNaN(t) ? 0 : t;
};
const day = (value) => String(value || '').slice(0, 10);
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
const clean = (value) => String(value ?? '').replace(/\s+/g, ' ').trim();
const lowerFirst = (text) => (text ? text.charAt(0).toLocaleLowerCase('et') + text.slice(1) : '');
const capital = (text) => (text ? text.charAt(0).toLocaleUpperCase('et') + text.slice(1) : '');
const isHeld = (lesson) => !lesson?.status || lesson.status === 'Toimunud';
const isAbsent = (lesson) => String(lesson?.status || '').startsWith('Puudus');

// the 8 rows of the mockup, in its order; `from` = the studentVerdict criterion it reads
export const CRITERIA = [
  { key: 'listening', label: 'Kuulamine', from: 'listening' },
  { key: 'reading', label: 'Lugemine', from: 'reading' },
  { key: 'writing', label: 'Kirjutamine', from: 'writing' },
  { key: 'speaking', label: 'Rääkimine', from: 'speaking' },
  { key: 'grammar', label: 'Grammatika', from: 'grammar' },
  { key: 'vocabulary', label: 'Sõnavara', from: 'vocabulary' },
  { key: 'attendance', label: 'Kohalkäimine', from: 'attendance' },
  { key: 'homework', label: 'Kodutöö ja Harjuta', from: 'homework' },
];

// ---------------------------------------------------------------- criteria

const writingRow = (assignments, now) => autoSkills({ assignments, now }).find((row) => row.skill === 'Kirjutamine') || null;
const doneBy = (assignments, cutoff) => assignments.filter((a) => a?.status !== 'done' || (time(a.completedAt) && time(a.completedAt) <= cutoff));

// Harjuta practice days in the window ending at `end`: users/{uid}.practice.learnDays ('YYYY-MM-DD', every day with a
// finished step, word or sentence — progress.js). NOT practice.days: that is only the old „Minu vead” days.
export function harjutaOf(days = [], end = Date.now(), windowDays = WINDOW_DAYS) {
  const from = iso(end - windowDays * DAY); const to = iso(end);
  const list = [...new Set((Array.isArray(days) ? days : []).map(day).filter((d) => d > from && d <= to))];
  if (!list.length) return { days: 0, pct: null };
  const goal = (windowDays / 7) * HARJUTA_WEEK_GOAL;
  return { days: list.length, pct: Math.min(100, Math.round((list.length / goal) * 100)) };
}

// the habit numbers of one 30-day window ending at `end` (for the trend)
function habitWindow(key, { lessons, assignments, harjutaDays }, end) {
  if (key === 'attendance') { const a = attendanceOf(lessons, end, WINDOW_DAYS); return a.enough ? a.pct : null; }
  const hw = homeworkOf(assignments, end, WINDOW_DAYS);
  return combineHomework(hw.enough ? hw.pct : null, harjutaOf(harjutaDays, end).pct);
}
export const combineHomework = (homework, harjuta) => {
  const parts = [homework, harjuta].filter((n) => n !== null && n !== undefined);
  return parts.length ? Math.round(parts.reduce((n, x) => n + x, 0) / parts.length) : null;
};
const delta = (nowPct, pastPct) => (nowPct === null || pastPct === null ? null : nowPct - pastPct);

function buildCriteria({ verdict, estimate, assignments, lessons, harjutaDays, now }) {
  const byKey = new Map(verdict.criteria.map((c) => [c.key, c]));
  const before = now - WINDOW_DAYS * DAY;
  return CRITERIA.map(({ key, label, from }) => {
    const c = byKey.get(from) || null;
    // the habits: one 30-day window for the number, its basis and its trend (B9 2026-12-09; studentVerdict counts 60)
    if (key === 'homework') {
      const hw = homeworkOf(assignments, now, WINDOW_DAYS);
      const harjuta = harjutaOf(harjutaDays, now);
      const pct = combineHomework(hw.enough ? hw.pct : null, harjuta.pct);
      const data = { lessons, assignments, harjutaDays };
      const basis = [hw.given ? hw.basis : '', harjuta.days ? `Harjuta ${harjuta.days} päeva / ${WINDOW_DAYS} p` : 'Harjuta pole kasutanud'].filter(Boolean).join(' · ');
      return { key, label, pct, trend: pct === null ? null : delta(habitWindow(key, data, now), habitWindow(key, data, before)), noData: pct === null, basis };
    }
    if (key === 'attendance') {
      const att = attendanceOf(lessons, now, WINDOW_DAYS);
      const pct = att.enough ? att.pct : null;
      return { key, label, pct, trend: pct === null ? null : delta(pct, habitWindow(key, { lessons }, before)), noData: pct === null, basis: att.basis, points: att.held + att.absent };
    }
    const pct = c?.enough ? c.pct : null;
    let trend = null;
    if (pct !== null && key === 'writing') {
      const past = writingRow(doneBy(assignments, before), before);
      const nowRow = writingRow(assignments, now);
      trend = past && nowRow && past.items >= 8 ? delta(nowRow.pct, past.pct) : null;
    } else if (pct !== null) trend = estimate.skills.find((s) => s.key === key)?.trend ?? null;
    return { key, label, pct, trend, noData: pct === null, basis: c?.basis || '', points: Number.isFinite(c?.points) ? c.points : null };
  });
}

// ---------------------------------------------------------------- the verdict sentence

export const STRONG_PCT = 75;
export const WEAK_PCT = 60;
// „kõik oskused …” is said only when at least this many language skills are measured
const ALL_SKILLS_MIN = 3;
const FIRST_SUMMARY_LESSONS = 3;
const HABIT_KEYS = new Set(['attendance', 'homework']);
// how a criterion is named inside a sentence: all singular („kodune töö”, not „Kodutöö ja Harjuta”)
const SAID = { listening: 'kuulamine', reading: 'lugemine', writing: 'kirjutamine', speaking: 'rääkimine', grammar: 'grammatika', vocabulary: 'sõnavara', attendance: 'kohalkäimine', homework: 'kodune töö' };
const HARJUTA_STEP = 'Kodus harjutamist on vähe: lepi kokku kindlad Harjuta päevad (3 korda nädalas).';

/**
 * The plain Estonian sentence of the dark band (approved mockup): no percentages, only measured criteria are named.
 * Strong (≥ STRONG_PCT, up to two) are language skills only — as in the mockup, where attendance is the highest row and
 * is not praised; weak (< WEAK_PCT, the lowest one) may also be a habit. → { sentence, strong, weak, thin }
 */
export function verdictSentence(criteria = [], { heldLessons = 0 } = {}) {
  const measured = criteria.filter((c) => !c.noData && Number.isFinite(c.pct));
  const skills = measured.filter((c) => !HABIT_KEYS.has(c.key));
  const strong = skills.filter((c) => c.pct >= STRONG_PCT).sort((a, b) => b.pct - a.pct).slice(0, 2);
  const weak = [...measured].filter((c) => c.pct < WEAK_PCT).sort((a, b) => a.pct - b.pct)[0] || null;
  const out = (sentence, thin = false) => ({ sentence, strong, weak, thin });
  const enoughForAll = skills.length >= ALL_SKILLS_MIN;
  if (enoughForAll && skills.every((c) => c.pct < WEAK_PCT)) {
    // a habit even lower than every skill is the thing to name
    const even = skills.every((c) => c.pct === skills[0].pct) && !HABIT_KEYS.has(weak.key);
    return out(`Kõik oskused vajavad veel tööd${even ? '' : `, kõige rohkem ${SAID[weak.key]}`}.`);
  }
  const parts = [];
  if (strong.length) parts.push(`${strong.map((c) => SAID[c.key]).join(' ja ')} ${strong.length > 1 ? 'on tugevad' : 'on tugev'}`);
  if (weak) parts.push(`${SAID[weak.key]} jääb maha`);
  if (parts.length) return out(`${capital(parts.join(', '))}.`);
  if (enoughForAll) return out('Kõik oskused on ühtlased, edasi samas tempos.');
  // „pärast 3 tundi” would be untrue for a learner who has had them: then say what is really missing
  return out(heldLessons < FIRST_SUMMARY_LESSONS
    ? `Andmeid on veel vähe: pärast ${FIRST_SUMMARY_LESSONS} tundi tuleb esimene kokkuvõte.`
    : 'Andmeid on veel vähe: oskuste kokkuvõtteks on vaja töölehti ja salvestatud tunde.', true);
}

// the next step speaks about the same thing as the sentence; nothing weak named → studentVerdict's own step
function nextStepOf(said, v) {
  if (!said.weak) return v.next || '';
  const { key } = said.weak;
  // the row joins homework and Harjuta: do not claim undone homework when only Harjuta is low
  const homeworkDone = key === 'homework' && !v.criteria.some((c) => c.key === 'homework' && c.enough && c.pct < WEAK_PCT);
  return homeworkDone ? HARJUTA_STEP : NEXT_STEP[key] || v.next || '';
}

// ---------------------------------------------------------------- mistakes

// the lesson days the mistakes look at: the newest MISTAKE_LESSONS held lessons (journal + recordings); no lessons →
// the last WINDOW_DAYS days
function mistakeWindow(lessons, grouped, now) {
  const days = [...new Set([
    ...lessons.filter(isHeld).map((l) => day(l.date)),
    ...grouped.map((r) => day(r.startedAt)),
  ].filter((d) => d && d <= iso(now)))].sort().reverse();
  return days.length ? days[Math.min(days.length, MISTAKE_LESSONS) - 1] : iso(now - WINDOW_DAYS * DAY);
}

const KIND_LABEL = { 'sõnajärg': 'Sõnajärg', vorm: 'Sõna vorm', 'sõna puudu': 'Sõna on puudu', 'liigne sõna': 'Liigne sõna', 'sõnavara': 'Sõnavalik' };
function groupOf(wrong, right, fallback) {
  const rule = wrong && right ? ruleForFix(wrong, right) : null;
  if (rule) return { key: `rule:${rule.id}`, label: rule.title, ruleId: rule.id };
  return fallback;
}

// a sheet task label that is an instruction, not a kind of error (N8 2026-12-09): empty, shorter than 3 letters, a
// sentence („Paranda vead.”), or an answer pattern with an arrow („jah → ei”)
export const isInstruction = (task) => {
  const t = clean(task);
  return t.replace(/[^\p{L}]/gu, '').length < 3 || /[.!?]$/.test(t) || /→|->/.test(t);
};

/**
 * Recurring error types since the window start: recordings (`analysis.errors` {said, corrected, kind, unsure}) and
 * worksheet `errorLog` entries ({key, answer} of the sheet studio — read through `describe`, or the older
 * {given, correct, blockLabel}). describe(worksheetDoc, errorLog) → [{ answer, expected, task }] (errorText.js) is
 * passed in, so this file does not load every worksheet block.
 */
export function recurringMistakes({ grouped = [], assignments = [], since = '', describe = null, max = MISTAKES_MAX } = {}) {
  const groups = new Map();
  const add = (g, wrong, right, source) => {
    const entry = groups.get(g.key) || { key: g.key, label: g.label, ruleId: g.ruleId || null, count: 0, sources: new Set(), example: null };
    entry.count += 1;
    entry.sources.add(source);
    if (!entry.example && wrong && right) entry.example = { wrong, right };
    groups.set(g.key, entry);
  };
  for (const r of grouped) {
    if (r?.status !== 'done' || day(r.startedAt) < since || !Array.isArray(r.analysis?.errors)) continue;
    for (const e of countableErrors(r.analysis.errors)) {
      const wrong = clean(e?.said); const right = clean(e?.corrected);
      if (!wrong || !right) continue;
      const kind = clean(String(e.kind || '').split(',')[0]).toLocaleLowerCase('et');
      add(groupOf(wrong, right, { key: `kind:${kind || 'muu'}`, label: KIND_LABEL[kind] || capital(kind) || 'Muu viga' }), wrong, right, 'lesson');
    }
  }
  for (const a of assignments) {
    if (a?.status !== 'done' || day(a.completedAt) < since || !Array.isArray(a.errorLog) || !a.errorLog.length) continue;
    let described = null;
    if (describe && a.worksheetDoc) { try { described = describe(a.worksheetDoc, a.errorLog); } catch { described = null; } }
    a.errorLog.forEach((entry, index) => {
      const d = described?.[index];
      const wrong = clean(d ? d.answer : entry?.given ?? entry?.answer);
      const right = clean(d ? d.expected : entry?.correct ?? entry?.expected);
      if (!wrong || wrong === '(vastamata)' || !right) return;
      const task = clean(d?.task || entry?.blockLabel || '').replace(/^Ülesanne \d+\s*·\s*/, '');
      const group = groupOf(wrong, right, null);
      // no grammar rule and the task is a sheet's instruction („Paranda vead.”, „jah → ei.”) or empty: not an error type (N8)
      if (!group && isInstruction(task)) return;
      add(group || { key: `task:${task.toLocaleLowerCase('et')}`, label: task }, wrong, right, 'sheet');
    });
  }
  return [...groups.values()]
    .filter((g) => g.count >= 2 || groups.size <= max)
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'et'))
    .slice(0, max)
    .map((g) => ({ key: g.key, label: g.label, ruleId: g.ruleId, count: g.count, sources: [...g.sources].sort(), example: g.example }));
}

// ---------------------------------------------------------------- lessons

const SHEET_GOOD = 75;
const SHEET_WEAK = 50;
function lessonTag(lesson, { rowsByDay, trendRows, assignments }) {
  if (isAbsent(lesson)) return 'puudus';
  const row = rowsByDay.get(day(lesson.date));
  if (row) {
    const v = lessonVerdict(row, trendRows.filter((r) => day(r.date) < day(lesson.date)));
    if (v.tone === 'good') return 'hästi';
    if (v.tone === 'watch' || v.tone === 'alarm') return 'kordame';
  }
  if (lesson.topicLessonId) {
    const pcts = assignments.filter((a) => a.lessonId === lesson.topicLessonId && a.status === 'done' && Number.isFinite(a.score?.pct)).map((a) => a.score.pct);
    if (pcts.length) {
      const avg = pcts.reduce((n, p) => n + p, 0) / pcts.length;
      if (avg >= SHEET_GOOD) return 'hästi';
      if (avg < SHEET_WEAK) return 'kordame';
    }
  }
  return null;
}

function lastLessons({ lessons, grouped, assignments, now }) {
  const trendRows = lessonTrend(grouped);
  const rowsByDay = new Map(trendRows.map((r) => [day(r.date), r]));
  return lessons
    .filter((l) => day(l.date) && day(l.date) <= iso(now) && l.status !== 'Tühistatud' && (isHeld(l) || isAbsent(l)))
    .sort((a, b) => day(b.date).localeCompare(day(a.date)))
    .slice(0, LESSONS_MAX)
    .map((l) => ({
      date: day(l.date), lessonId: l.id || '', title: clean(l.topic || l.title) || 'Tund',
      note: clean(l.notes || l.note).slice(0, 160), tag: lessonTag(l, { rowsByDay, trendRows, assignments }),
    }));
}

// ---------------------------------------------------------------- course

// the lesson kinds that mean a check in the course data: 'assessment' (A2, B1, B2, C1 roadmaps), 'check' (the other
// courses). Per course: docs/KOKKUVOTE_MODEL.md.
export const CHECK_KINDS = new Set(['assessment', 'check']);

// true / false from the lesson's kind; null = no kind, then the older heuristics decide
export function checkByKind(lesson) {
  const kind = clean(lesson?.roadmapKind || lesson?.kind).toLowerCase();
  if (!kind) return null;
  // the kids' courses use 'check' for the closing party (tag „Pidu”): nothing is tested there
  return CHECK_KINDS.has(kind) && lesson.roadmapTag !== 'Pidu';
}

function isCheckSheet(a, lessonsById) {
  if (a?.status !== 'done') return false;
  const lesson = lessonsById.get(a.lessonId);
  return checkByKind(lesson) ?? (lesson?.assessment === true || lesson?.format === 'exam' || lesson?.type === 'test'
    || a.worksheetDoc?.meta?.assessment === true || a.worksheetDoc?.meta?.format === 'exam' || /^Kontroll\b/i.test(clean(a.title)));
}
const pctOf = (score) => (Number.isFinite(score?.pct) ? score.pct : score?.total ? Math.round((Number(score.correct) / Number(score.total)) * 100) : null);

// A lesson of the course's main line: its id ends in a number (a2b1-013, b1b2-006, en-b2-012). The side modules —
// „Käänete kordamine” (b1b2-k04), „Suuline osa” (a2b1-s03), A2 „Kontrolltöö” (a2-kt01), „Lihtminevik” (a2-l02), the
// e-exam practice (a2b1-ee1-l) — are MODULE.supplement: extra sheets given by hand, listed at the END of the course.
// They never decide where the learner is on the course (kontrollija 2026-12-09, B2).
export function isSpineLesson(lesson, raw = null) {
  if (raw?.supplement === true || raw?.roadmapSupplement === true) return false;
  return /-\d+$/.test(String(lesson?.id || ''));
}

// the catalogue level (course) of a card's step: { key, title } or null when unknown / reached
function cardCourse(student, catalog) {
  const levels = estimateLevels(student || {});
  const est = coursePath(levels.level, levels.target);
  if (!est.known || est.reached) return null;
  const key = courseKeyFor(est.step, levels.subject);
  const entry = catalog.levels.find((level) => level.key === key);
  return entry ? { key, title: entry.label || key } : null;
}

// the course of his newest held main-line lessons (N1 2026-12-09: a learner moved on from A2→B1 diagnostics to B1→B2
// is on B1→B2, however many old lessons he has): the RECENT_SPINE newest held spine lessons (journal date), the course
// with most of them; a tie → the card's course when it is one of the tied, else the course of the newest lesson.
// At least HELD_MAJORITY held spine lessons of that course among them; else null (the card decides).
export const HELD_MAJORITY = 2;
export const RECENT_SPINE = 3;
function heldCourse(lessons, catalog, raw, cardKey = '') {
  const seen = new Set();
  const recent = [...lessons].filter((l) => l?.topicLessonId && isHeld(l))
    .sort((a, b) => day(b.date).localeCompare(day(a.date)))
    .map((l) => ({ id: l.topicLessonId, level: catalog.byId.get(l.topicLessonId)?.level }))
    .filter((l) => l.level && isSpineLesson({ id: l.id }, raw.get(l.id)) && !seen.has(l.id) && seen.add(l.id))
    .slice(0, RECENT_SPINE);
  if (!recent.length) return null;
  const counts = new Map();
  for (const l of recent) counts.set(l.level, (counts.get(l.level) || 0) + 1);
  const top = Math.max(...counts.values());
  const tied = [...counts.keys()].filter((k) => counts.get(k) === top);
  const key = tied.length === 1 ? tied[0] : tied.includes(cardKey) ? cardKey : recent[0].level;
  // the whole history of that course must have ≥ HELD_MAJORITY lessons (one lesson is not a course yet)
  const total = [...heldCourseLessons(lessons)].filter((id) => catalog.byId.get(id)?.level === key && isSpineLesson({ id }, raw.get(id))).length;
  if (total < HELD_MAJORITY) return null;
  const entry = catalog.levels.find((level) => level.key === key);
  return entry ? { key, title: entry.label || key, count: total } : null;
}

/**
 * The learner's course from Õppevara: { key, title, modules (main line, with lessons), side (side modules), isDone(lesson),
 * card: { key, title } | null, mismatch } — a lesson is done when held with the teacher or its three sheets are done.
 * The course is the one of his newest held main-line lessons (heldCourse, N1; B6: a card left at A2→B1 while the
 * teacher holds B1→B2 lessons); when that differs from the card's step, `mismatch` is true and the card's course is in `card`. No held
 * course lessons → the card's step. null when neither is known or the course is not in Õppevara.
 */
export function courseModules({ student, curriculum = [], assignments = [], lessons = [] }) {
  if (!curriculum.length) return null;
  const catalog = buildTopicCatalog(curriculum);
  const card = cardCourse(student, catalog);
  const raw = new Map(curriculum.map((c) => [c?.id, c]));
  const held = heldCourse(lessons, catalog, raw, card?.key || '');
  const chosen = held || card;
  if (!chosen) return null;
  const entry = catalog.levels.find((level) => level.key === chosen.key);
  const all = (entry?.modules || []).filter((m) => m.lessons.length);
  const isSpineModule = (m) => m.lessons.some((l) => isSpineLesson(l, raw.get(l.id)));
  const modules = all.filter(isSpineModule);
  if (!modules.length) return null;
  const map = progressMap(assignments);
  const heldIds = heldCourseLessons(lessons);
  return {
    key: chosen.key, title: chosen.title, modules, side: all.filter((m) => !isSpineModule(m)),
    card, mismatch: Boolean(card && held && card.key !== held.key) || Boolean(!card && held && estimateLevels(student || {}).level),
    isDone: (lesson) => heldIds.has(lesson.id) || lessonProgress(lesson.id, map).done === 3,
  };
}

// the newest held lesson (journal) of these modules → its module; the main line only
function newestHeldModule(lessons, modules) {
  return [...lessons].filter((l) => l.topicLessonId && isHeld(l)).sort((a, b) => day(b.date).localeCompare(day(a.date)))
    .map((l) => modules.find((m) => m.lessons.some((x) => x.id === l.topicLessonId))).find(Boolean) || null;
}

export function courseSummary({ student, curriculum = [], assignments = [], lessons = [] }) {
  const empty = { courseTitle: null, modulesTotal: null, modulesDone: null, currentModule: null, lastModuleCheck: null, sideModules: [], cardCourse: null, noData: true };
  const found = courseModules({ student, curriculum, assignments, lessons });
  if (!found) return empty;
  const { modules, isDone } = found;
  const done = modules.filter((m) => m.lessons.every(isDone)).length;
  // the module of the newest held main-line lesson, else the first module not done (side modules never move it)
  const current = newestHeldModule(lessons, modules) || modules.find((m) => !m.lessons.every(isDone)) || null;
  const lessonsById = new Map(curriculum.map((c) => [c?.id, c]));
  // „Viimane kontroll” (B12): a check of THIS course's main line, not beyond the current module (a final test done as a
  // diagnosis is not a module result), with all its phases done; the result = the mean of its sheets
  const at = new Map(modules.flatMap((m, mi) => m.lessons.map((l) => [l.id, mi])));
  const currentAt = current ? modules.indexOf(current) : -1;
  const map = progressMap(assignments);
  // a check in phases (Avasta / Harjuta / Kasuta) counts when all three are done; a one-sheet check (no phase) as is
  const allPhases = (a) => !(a.phase || a.worksheetDoc?.meta?.phase) || lessonProgress(a.lessonId, map).done === 3;
  const checkSheets = assignments.filter((a) => isCheckSheet(a, lessonsById) && pctOf(a.score) !== null && at.has(a.lessonId) && at.get(a.lessonId) <= currentAt && allPhases(a));
  const newestId = checkSheets.sort((a, b) => time(b.completedAt) - time(a.completedAt))[0]?.lessonId;
  const phases = checkSheets.filter((a) => a.lessonId === newestId);
  const check = phases[0] ? { ...phases[0], title: clean(lessonsById.get(newestId)?.title) || clean(phases[0].title).replace(/\s·\s[^·]+$/, '') } : null;
  const checkPct = phases.length ? Math.round(phases.reduce((n, a) => n + pctOf(a.score), 0) / phases.length) : null;
  // side modules he has started: shown apart from the main line
  const sideModules = found.side.map((m) => ({ key: m.key, title: m.label, done: m.lessons.filter(isDone).length, total: m.lessons.length })).filter((m) => m.done);
  return {
    courseTitle: found.title, modulesTotal: modules.length, modulesDone: done,
    currentModule: current ? { key: current.key, title: current.label } : null,
    lastModuleCheck: check ? { pct: checkPct, grade: suggestedGrade(checkPct), title: clean(check.title), date: day(check.completedAt) } : null,
    sideModules, cardCourse: found.mismatch ? (found.card?.title || null) : null, mismatch: found.mismatch,
    noData: false,
  };
}

// ---------------------------------------------------------------- review (Harjuta)

/**
 * Up to REVIEW_MAX things to repeat, ONLY from lessons already held (coveredPool: the course up to the furthest held
 * lesson; owner 2026-12-01 „Harjuta ei lähe edasi”), grammar first: his weak grammar topics, then his own wrong course
 * sentences, then the words he forgot (studentWords box 0 after a review — words he has already met).
 * items: Harjuta course items (practice/engine/extract.js); grammar: users/{uid}.practice.grammar; words: studentWords.
 */
export function reviewList({ items = [], grammar = null, words = [], lessons = [], now = Date.now(), max = REVIEW_MAX } = {}) {
  const pool = coveredPool(items, lessons);
  const out = [];
  const today = iso(now);
  if (pool.length) {
    const path = topicPath(topicsOf(pool), grammar, today);
    path.filter((t) => t.strength.tone === 'red' || t.strength.tone === 'yellow')
      .sort((a, b) => (a.strength.pct ?? 100) - (b.strength.pct ?? 100))
      .forEach((t) => out.push({ kind: 'grammar', id: t.id, label: t.label, why: t.strength.label, lessons: t.lessons }));
    const seen = new Set();
    mistakeItems(pool, cleanGrammar(grammar)).forEach((item) => {
      const text = clean(fullSentence(item));
      if (!text || seen.has(text)) return;
      seen.add(text);
      out.push({ kind: 'sentence', id: item.id, label: text, why: 'Minu vead', lessonId: item.lessonId });
    });
  }
  // a „word” card of more than WORD_MAX_WORDS words is a whole (often wrong) sentence of the pupil, not a word (B11)
  words.filter((w) => (w?.box || 0) === 0 && (w?.reviews || 0) > 0 && clean(w.word).split(' ').length <= WORD_MAX_WORDS)
    .sort((a, b) => time(b.reviewedAt) - time(a.reviewedAt))
    .forEach((w) => out.push({ kind: 'word', id: w.id, label: clean(w.word), why: clean(w.translation) || 'ununeb' }));
  return out.slice(0, max);
}

// ---------------------------------------------------------------- texts

const PARENT_STEP = {
  reading: 'kodus aitab lühike tekst eesti keeles iga päev',
  listening: 'kodus aitab eestikeelne raadio, video või taskuhääling paar korda nädalas',
  grammar: 'kodus aitab Harjuta 10 minutit päevas',
  speaking: 'kodus aitab iga päev paar lauset eesti keeles rääkida',
  vocabulary: 'kodus aitavad sõnakaardid (Harjuta) 5 minutit päevas',
  writing: 'kodus aitab üks lühike kirjalik tekst nädalas',
  attendance: 'kõige rohkem aitab, kui tunnid toimuvad regulaarselt',
  homework: 'kõige rohkem aitab, kui kodutöö saab tehtud enne järgmist tundi',
};
const PARENT_LABEL = { reading: 'lugemine', listening: 'kuulamine', grammar: 'grammatika', speaking: 'rääkimine', vocabulary: 'sõnavara', writing: 'kirjutamine', attendance: 'tundides käimine', homework: 'kodune töö' };

// the verdict for a parent: plain words, no percentages (a human reads it and sends it)
export function parentTextOf(verdict) {
  if (!verdict || verdict.tone === 'none') return 'Andmeid on veel vähe: esimene kokkuvõte tekib pärast mõnda tundi ja töölehte.';
  const parts = [];
  if (verdict.tone === 'good') parts.push('Õppimine edeneb hästi ja ühtlaselt.');
  if (verdict.strongest) parts.push(`Kõige paremini läheb ${PARENT_LABEL[verdict.strongest.key] || lowerFirst(verdict.strongest.label)}.`);
  if (verdict.weakest) {
    const what = PARENT_LABEL[verdict.weakest.key] || lowerFirst(verdict.weakest.label);
    parts.push(verdict.tone === 'alarm' ? `Praegu vajab tähelepanu ${what}.` : `Rohkem harjutamist vajab ${what}.`);
    if (PARENT_STEP[verdict.weakest.key]) parts.push(`${capital(PARENT_STEP[verdict.weakest.key])}.`);
  }
  if (parts.length === 0) parts.push('Õppimine käib, kokkuvõte täpsustub järgmiste tundidega.');
  return parts.join(' ');
}

const mistakeLine = (m) => (m.example ? `${m.label}: „${m.example.wrong}” → „${m.example.right}”` : m.label);

// ---------------------------------------------------------------- the summary

/**
 * student: the card; lessons: the lesson journal (normalizeLesson: id, date, status, topic, notes, topicLessonId);
 * assignments: worksheetAssignments (normalized: status, completedAt, dueDate, score, errorLog, worksheetDoc, lessonId);
 * recordings: lessonRecordings (raw; grouped here like SkillEstimateCard does);
 * harjuta: { stats: petLessonStats, words: studentWords, grammar: users/{uid}.practice.grammar,
 *            days: users/{uid}.practice.learnDays (not .days = „Minu vead” only), items: Harjuta course items (extract.js) };
 * course: { curriculum: Õppevara lessons }; describe: optional errorText.describeAutoErrors.
 */
export function buildStudentSummary({ student = null, lessons = [], assignments = [], recordings = [], harjuta = {}, course = {}, now = Date.now(), describe = null } = {}) {
  const levels = estimateLevels(student || {});
  const grouped = groupRecordings(recordings || []);
  const estimate = skillEstimate({ level: levels.level, target: levels.target, assignments, lessons: grouped, stats: harjuta.stats || [], words: harjuta.words || [], now });
  const v = studentVerdict({ estimate, writing: writingRow(assignments, now), lessons, assignments, now });
  const criteria = buildCriteria({ verdict: v, estimate, assignments, lessons, harjutaDays: harjuta.days || [], now });
  const noData = criteria.every((c) => c.noData);
  const said = verdictSentence(criteria, { heldLessons: lessons.filter((l) => isHeld(l) && day(l.date) <= iso(now)).length });
  // the band's colour and the parent text follow what the sentence names
  const tone = noData ? 'none' : v.tone === 'alarm' ? 'alarm' : said.weak ? 'watch' : said.thin ? 'none' : 'good';
  const verdict = { sentence: said.sentence, nextStep: nextStepOf(said, v), tone };
  const mistakes = recurringMistakes({ grouped, assignments, since: mistakeWindow(lessons, grouped, now), describe });
  const review = reviewList({ items: harjuta.items || [], grammar: harjuta.grammar || null, words: harjuta.words || [], lessons, now });
  return {
    verdict,
    criteria,
    mistakes,
    lessons: lastLessons({ lessons, grouped, assignments, now }),
    course: courseSummary({ student, curriculum: course.curriculum || [], assignments, lessons }),
    review,
    beforeLesson: {
      sentence: verdict.nextStep || verdict.sentence,
      twoMistakes: mistakes.slice(0, 2).map(mistakeLine),
      review: review.slice(0, 3).map((r) => r.label),
    },
    parentText: parentTextOf({ tone, strongest: said.strong[0] || null, weakest: said.weak }),
    noData,
  };
}
