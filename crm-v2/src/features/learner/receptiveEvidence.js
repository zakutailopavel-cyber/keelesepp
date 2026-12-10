// Keeleprofiil, step 3: the reading and listening results of the learner's submitted sheets, as observations for
// receptiveLevel.js. The stored score keeps only per-goal sums, so each sheet is checked again with its own engine
// (scoreDocument) against the sheet the learner was given (assignment.worksheetDoc), as itemStats.js does.
// Pure: the caller passes the learner's worksheetAssignments; nothing is read or written here.
import { scoreDocument } from '../worksheet-studio/engine/registry.js';
import { tallinnDay } from '../parents/nowLearning.js';
import { stageScore } from './receptiveLevel.js';

// a task block → 'lugemine' | 'kuulamine' | '' (as worksheet-studio/blockLibrary.skillOf, narrowed to comprehension:
// a dictation trains spelling and a vocabulary cloze trains words, so neither counts)
export function receptiveSkillOf(block = {}) {
  const goal = String(block.goal || '');
  if (block.type === 'listening') return 'kuulamine';
  if (['reading'].includes(block.type)) return 'lugemine';
  if (['cloze', 'profiles'].includes(block.type)) return goal === 'g_read' ? 'lugemine' : '';
  if (['choice', 'truefalse'].includes(block.type)) return goal === 'g_read' ? 'lugemine' : goal === 'g_listen' ? 'kuulamine' : '';
  return '';
}

const submitted = (item) => item?.status === 'done' || !!item?.completedAt;

/**
 * one assignment → [{ sheet, skill, stage, ok, total, day }] (empty when not submitted, no level or no such tasks)
 * Unanswered, „Ei hinnata” and in-lesson blocks are left out, as in the learner's own score.
 */
export function sheetObservations(item = {}) {
  const doc = item.worksheetDoc;
  if (!submitted(item) || !doc?.blocks?.length || !item.answers) return [];
  const stage = stageScore(doc.meta?.level) ?? stageScore(item.level);
  const day = tallinnDay(item.completedAt || item.submittedAt || item.updatedAt);
  if (stage === null || !day) return [];
  const blocks = doc.blocks.filter((block) => receptiveSkillOf(block));
  if (!blocks.length) return [];
  const { perBlock, skipped } = scoreDocument({ ...doc, blocks }, item.answers);
  const left = new Set(skipped.map((s) => s.id));
  const sums = {};
  blocks.forEach((block) => {
    const items = perBlock[block.id];
    if (!items?.length || left.has(block.id)) return;
    const skill = receptiveSkillOf(block);
    sums[skill] = sums[skill] || { ok: 0, total: 0 };
    sums[skill].ok += items.filter((it) => it.ok).length;
    sums[skill].total += items.length;
  });
  return Object.entries(sums).map(([skill, s]) => ({ sheet: item.id || `${day}|${doc.id || ''}`, skill, stage, ok: s.ok, total: s.total, day }));
}

/** all of a learner's assignments → observations */
export const receptiveObservations = (assignments = []) => assignments.flatMap((item) => sheetObservations(item));
