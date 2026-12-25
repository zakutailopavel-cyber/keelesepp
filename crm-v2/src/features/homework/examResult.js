// „Eksami tulemus” (owner 2026-12-25, docs/EXAM_RESULT.md): a mock exam is one lesson whose sheets are its parts
// (e.g. „I osa · Kirjutamine”, „II osa · Kuulamine”, „III osa · Lugemine”). Listening and reading are checked
// automatically; writing is marked by the teacher on the exam-scale rubric (block `examrubric`). These pure helpers:
//   - rubricSummary: the writing tasks of a sheet and the teacher's points per criterion (assignment `rubricScores`,
//     { [blockId]: [points per criterion] }; older sheets scored live keep them in the answers `<blockId>:<i>`);
//   - examPart: one part's points / max (the part header's `exampart.data.points` is the part's max where present);
//   - examGroups: the assignments of one exam lesson given together (same lessonId and try, assigned within hours).
// Staff only: nothing here is shown to the learner or a parent (docs: „families see only what we open”).
import { partScore } from '../worksheet-studio/engine/examMode.js';
import { examFor } from '../worksheet-studio/engine/blocks/harnoScales.js';
import { rubricSummary } from './rubricScores.js';

export { cleanRubricScores, rubricSummary, withRubricAnswers } from './rubricScores.js';

const PHASE_ORDER = { discover: 0, practice: 1, transfer: 2 };
// sheets of one exam given in one go: the library writes them seconds apart; a new try is a new group
const SAME_BATCH_MS = 6 * 60 * 60 * 1000;
const round1 = (value) => Math.round(value * 10) / 10;

export const isDone = (item = {}) => item.status === 'done' || item.reviewStatus === 'reviewed';
const blocksOf = (doc) => (Array.isArray(doc?.blocks) ? doc.blocks : []);
export const examHeader = (doc) => blocksOf(doc).find((block) => block.type === 'exampart') || null;
// a sheet that is a part of an exam: a part header, an exam rubric or the exam named on the sheet
export const isExamSheet = (doc) => Boolean(doc?.meta?.exam) || blocksOf(doc).some((block) => block.type === 'exampart' || block.type === 'examrubric');

const phaseLabelOf = (item) => {
  const title = String(item.title || item.lessonTitle || '');
  const parts = title.split(' · ');
  return parts.length > 1 ? parts.slice(1).join(' · ') : '';
};

// One part of the exam. state: 'missing' (not handed in), 'pending' (writing not marked yet), 'scored', 'none' (a sheet
// with nothing to count, e.g. speaking without a rubric — not in the total).
export function examPart(item = {}) {
  const doc = item.worksheetDoc;
  const head = examHeader(doc);
  const partMax = Number(head?.data?.points) || 0;
  const label = head?.data?.part || phaseLabelOf(item) || item.title || 'Osa';
  const rubric = rubricSummary(doc, item.rubricScores, item.answers);
  const score = item.score && Number(item.score.total) > 0 ? { correct: Number(item.score.correct) || 0, total: Number(item.score.total) } : null;
  const base = { id: item.id, label, reviewed: item.reviewStatus === 'reviewed', rubric: rubric.tasks.length ? rubric : null, item };
  if (!isDone(item)) return { ...base, state: 'missing', points: null, max: partMax || rubric.max || score?.total || null, detail: 'esitamata' };
  if (rubric.tasks.length) {
    const rawMax = rubric.max + (score?.total || 0);
    const max = partMax || rawMax;
    if (!rubric.complete) {
      return { ...base, state: 'pending', points: null, max, detail: `${rubric.tasks.length} ${rubric.tasks.length === 1 ? 'ülesanne' : 'ülesannet'} · hinnatud ${rubric.scored}` };
    }
    const raw = rubric.points + (score?.correct || 0);
    return { ...base, state: 'scored', points: rawMax ? round1((raw / rawMax) * max) : 0, max, share: rawMax ? raw / rawMax : 0, detail: `hindamisjuhend ${rubric.points} / ${rubric.max}${score ? ` · ${score.correct} / ${score.total} õiget` : ''}` };
  }
  let part = null;
  try { part = doc?.blocks?.length ? partScore(doc, item.answers || {}) : null; } catch { part = null; }
  if (part) return { ...base, state: 'scored', points: part.points, max: part.max, share: part.items ? part.correct / part.items : 0, detail: `${part.correct} / ${part.items} õiget` };
  if (score) {
    const max = partMax || score.total;
    return { ...base, state: 'scored', points: round1((score.correct / score.total) * max), max, share: score.correct / score.total, detail: `${score.correct} / ${score.total} õiget` };
  }
  return { ...base, state: 'none', points: null, max: null, detail: 'punkte ei arvestata' };
}

const pct = (points, max) => (max > 0 ? Math.round((points / max) * 100) : null);

// The exam's rule in words (the 9th-grade e-exam: B1 at ≥ 60 % and no part at 0 points)
export function ruleText(rule) {
  if (!rule?.levels?.length) return '';
  const levels = rule.levels.map(([level, share]) => `${level}: vähemalt ${Math.round(share * 100)} % kokku`).join(', ');
  return `${levels}${rule.noZeroPart ? ' ja ükski osa ei tohi olla 0 punkti' : ''}.`;
}

const timeOf = (value) => {
  if (!value) return 0;
  if (typeof value?.toDate === 'function') return value.toDate().getTime();
  const parsed = Date.parse(String(value));
  return Number.isFinite(parsed) ? parsed : 0;
};
const dayOf = (ms) => (ms ? new Date(ms).toISOString().slice(0, 10) : '');

/**
 * The exams among a student's worksheets. `works`: assignment-like rows { id, lessonId, attempt, phase, assignedAt,
 * status, reviewStatus, worksheetDoc, answers, score, rubricScores, title }. A group = the sheets of one lesson and try,
 * assigned within 6 hours of each other, at least two sheets, at least one of them an exam part and one handed in.
 * → [{ key, title, assignedAt, parts, points, max, pct, complete, waiting, scoredPoints, scoredMax, rule }]
 */
export function examGroups(works = []) {
  const byLesson = new Map();
  works.filter((item) => item?.lessonId).forEach((item) => {
    const key = `${item.lessonId}|${Number(item.attempt) || 1}`;
    if (!byLesson.has(key)) byLesson.set(key, []);
    byLesson.get(key).push(item);
  });
  const groups = [];
  byLesson.forEach((items, key) => {
    const sorted = [...items].sort((a, b) => timeOf(a.assignedAt) - timeOf(b.assignedAt));
    let cluster = [];
    const flush = () => { if (cluster.length) groups.push({ key: `${key}|${groups.length}`, items: cluster }); cluster = []; };
    sorted.forEach((item) => {
      if (cluster.length && timeOf(item.assignedAt) - timeOf(cluster[0].assignedAt) > SAME_BATCH_MS) flush();
      cluster.push(item);
    });
    flush();
  });
  return groups
    .filter((group) => group.items.length >= 2 && group.items.some((item) => isExamSheet(item.worksheetDoc)) && group.items.some(isDone))
    .map((group) => {
      const items = [...group.items].sort((a, b) => (PHASE_ORDER[a.phase] ?? 9) - (PHASE_ORDER[b.phase] ?? 9) || timeOf(a.assignedAt) - timeOf(b.assignedAt));
      const parts = items.map(examPart);
      const counted = parts.filter((part) => part.state !== 'none');
      const scored = counted.filter((part) => part.state === 'scored');
      const scoredPoints = round1(scored.reduce((sum, part) => sum + part.points, 0));
      const scoredMax = scored.reduce((sum, part) => sum + part.max, 0);
      const max = counted.reduce((sum, part) => sum + (part.max || 0), 0);
      const complete = counted.length > 0 && scored.length === counted.length;
      const head = items.map((item) => examHeader(item.worksheetDoc)).find(Boolean);
      const exam = head?.data?.exam || items.map((item) => item.worksheetDoc?.meta?.exam).find(Boolean) || '';
      const first = items[0];
      return {
        key: group.key,
        lessonId: first.lessonId,
        title: String(first.lessonTitle || first.title || 'Eksam').split(' · ')[0],
        assignedAt: dayOf(timeOf(first.assignedAt)),
        parts,
        complete,
        waiting: counted.some((part) => part.state === 'pending'),
        missing: counted.some((part) => part.state === 'missing'),
        points: complete ? scoredPoints : null,
        max,
        pct: complete ? pct(scoredPoints, max) : null,
        scoredPoints,
        scoredMax,
        rule: exam ? examFor(exam)?.rule || null : null,
      };
    })
    .sort((a, b) => b.assignedAt.localeCompare(a.assignedAt));
}

// The student card's lists (homework.js) as exam rows: handed-in sheets (`items`, normalized submissions with the raw
// assignment in `source`) and sheets not handed in yet (`open`). `open` on a row says how the card opens it.
export function examWorks(items = [], open = []) {
  const done = items.filter((item) => item.submissionKind === 'worksheet' && item.source?.lessonId).map((item) => ({
    ...item.source,
    id: item.id,
    status: item.status,
    reviewStatus: item.reviewStatus,
    score: item.score,
    answers: item.answers,
    title: item.title,
    open: { kind: 'review', target: item },
  }));
  const waiting = open.filter((item) => item.lessonId).map((item) => ({ ...item, open: { kind: 'live', target: item } }));
  return [...done, ...waiting];
}

// the part's own share (75 % for 49 / 65), not the rounded points
export const partPct = (part) => (part.state !== 'scored' ? null : Number.isFinite(part.share) ? Math.round(part.share * 100) : pct(part.points, part.max));
// 16.6 → „16,6”
export const pointsText = (value) => (value === null || value === undefined ? '—' : String(round1(value)).replace('.', ','));
