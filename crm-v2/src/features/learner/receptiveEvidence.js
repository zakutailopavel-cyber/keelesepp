// Keeleprofiil, step 3: the reading and listening results of the learner's submitted sheets, as observations for
// receptiveLevel.js. The stored score keeps only per-goal sums, so each sheet is checked again with its own engine
// (scoreDocument) against the sheet the learner was given (assignment.worksheetDoc), as itemStats.js does.
// Pure: the caller passes the learner's worksheetAssignments; nothing is read or written here.
import { scoreDocument } from '../worksheet-studio/engine/registry.js';
import { tallinnDay } from '../parents/nowLearning.js';
import { stageScore } from './receptiveLevel.js';

// a task block → 'lugemine' | 'kuulamine' | '' (as worksheet-studio/blockLibrary.skillOf, narrowed to comprehension:
// a dictation trains spelling and a vocabulary cloze trains words, so neither counts)
//  • listening, examlisten (Harno L1, L2, L4: a recording + choice / true-false / matching) → kuulamine, whatever goal
//    the author set: the learner answers from the recording either way (examlisten often carries g_read).
//  • reading, adsmatch (Harno R1: situations ↔ ads), insertion (Harno R4: sentences into a text) → lugemine: the task
//    itself is a text to read, so its goal (g_read, sometimes g_notice / g_use) does not change the skill.
//  • cloze, profiles, match → lugemine only with g_read (a match is usually words ↔ meanings, with g_read it is
//    situations ↔ replies or headings ↔ texts).
//  • choice, truefalse → by goal; a g_read one right after a recording (`afterRecording`) or titled „Kuula…” is the
//    question set of that recording → kuulamine (b1b2 „Kuulamine 3: õige või vale?”, C1 „Osa 2: vali õige vastus”).
export const LISTEN_TYPES = ['listening', 'examlisten'];
export const READ_TYPES = ['reading', 'adsmatch', 'insertion'];
export function receptiveSkillOf(block = {}, { afterRecording = false } = {}) {
  const goal = String(block.goal || '');
  if (LISTEN_TYPES.includes(block.type)) return 'kuulamine';
  if (READ_TYPES.includes(block.type)) return 'lugemine';
  if (['cloze', 'profiles', 'match'].includes(block.type)) return goal === 'g_read' ? 'lugemine' : '';
  if (['choice', 'truefalse'].includes(block.type)) {
    if (goal === 'g_listen') return 'kuulamine';
    if (goal !== 'g_read') return '';
    return afterRecording || /^\s*kuula/i.test(String(block.data?.title || '')) ? 'kuulamine' : 'lugemine';
  }
  return '';
}

// blocks that only frame a task (exam part header, picture, tip, rule box) do not break „right after a recording"
const FRAME_TYPES = new Set(['exampart', 'image', 'tip', 'notice']);

/** the sheet's blocks → [{ block, skill }] for the reading and listening tasks, in order */
export function receptiveBlocks(blocks = []) {
  const out = [];
  let prev = '';
  for (const block of blocks) {
    const skill = receptiveSkillOf(block, { afterRecording: LISTEN_TYPES.includes(prev) });
    if (skill) out.push({ block, skill });
    if (!FRAME_TYPES.has(block.type)) prev = block.type;
  }
  return out;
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
  const tasks = receptiveBlocks(doc.blocks);
  if (!tasks.length) return [];
  const blocks = tasks.map((t) => t.block);
  const { perBlock, skipped } = scoreDocument({ ...doc, blocks }, item.answers);
  const left = new Set(skipped.map((s) => s.id));
  const sums = {};
  tasks.forEach(({ block, skill }) => {
    const items = perBlock[block.id];
    if (!items?.length || left.has(block.id)) return;
    sums[skill] = sums[skill] || { ok: 0, total: 0 };
    sums[skill].ok += items.filter((it) => it.ok).length;
    sums[skill].total += items.length;
  });
  return Object.entries(sums).map(([skill, s]) => ({ sheet: item.id || `${day}|${doc.id || ''}`, skill, stage, ok: s.ok, total: s.total, day }));
}

/** all of a learner's assignments → observations */
export const receptiveObservations = (assignments = []) => assignments.flatMap((item) => sheetObservations(item));
