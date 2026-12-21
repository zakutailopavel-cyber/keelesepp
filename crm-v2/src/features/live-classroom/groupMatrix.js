// Group lesson Kiht 1 (owner 2026-12-21 „да, слои и для групповых уроков”, mockup C „Rühma vastuste maatriks”): every
// member of a group room has his own copy of the room's sheet (worksheetAssignments with liveRoomKey = the group room id,
// the same documents and answers as a 1:1 room sheet). These pure helpers turn those copies into the teacher's matrix
// (students × tasks of the current sheet) and the common errors (the same wrong answer by 2+ students). Nothing is read
// or written here.
import { checkDocument } from '../worksheet-studio/engine/registry.js';
import { taskStats } from '../worksheet-studio/engine/liveLesson.js';
import { expectedAnswer, givenAnswer } from '../worksheet-studio/engine/errorText.js';
import { sheetBoardTitle } from '../board/boardModel.js';
import { cardsFromErrors } from '../lesson-recording/afterLesson.js';

const time = (value) => Date.parse(value || '') || 0;
const filled = (value) => value !== undefined && value !== null && String(value).trim() !== '' && !(Array.isArray(value) && !value.length);
const norm = (value) => String(value ?? '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('et');

/** one key for the same sheet in every member's copy: its board page (same title = the same page on the group board) */
export const groupSheetKey = (sheet = {}) => sheetBoardTitle(sheet);

/**
 * The room's sheets across the members, newest first: [{ key, title, openedAt, copies: { studentId: assignment } }].
 * `sheetsByStudent` { studentId: [assignment] } (each member's room sheets).
 */
export function groupSheets(sheetsByStudent = {}) {
  const byKey = new Map();
  Object.entries(sheetsByStudent || {}).forEach(([studentId, list]) => {
    (Array.isArray(list) ? list : []).forEach((sheet) => {
      if (!sheet?.worksheetDoc?.blocks?.length) return;
      const key = groupSheetKey(sheet);
      const entry = byKey.get(key) || { key, title: key, openedAt: '', copies: {} };
      const had = entry.copies[studentId];
      // a member with two copies of one sheet (a new try): the newest is his
      if (!had || time(sheet.liveOpenedAt) >= time(had.liveOpenedAt)) entry.copies[studentId] = sheet;
      if (time(sheet.liveOpenedAt) > time(entry.openedAt)) entry.openedAt = sheet.liveOpenedAt;
      byKey.set(key, entry);
    });
  });
  return [...byKey.values()].sort((a, b) => time(b.openedAt) - time(a.openedAt) || a.key.localeCompare(b.key));
}

/**
 * One cell of the matrix from a task's stats (taskStats):
 *   ok      every gap answered, none wrong                      — filled blue dot
 *   wrong   a wrong answer, more right than wrong               — black ring („paranda”)
 *   help    2+ wrong and more wrong than right                  — blue ring („vajab abi”)
 *   partial started, nothing wrong yet                          — „…”
 *   idle    not started                                          — grey
 *   open    a task without checked gaps (speaking, writing): answered / not → ok / idle
 *   none    the member has no copy of this sheet
 */
export function cellState(stat) {
  if (!stat) return 'none';
  if (!stat.total) return stat.tone === 'open' && stat.answered ? 'ok' : 'idle';
  if (!stat.answered) return 'idle';
  if (stat.wrong > 0) return stat.wrong >= 2 && stat.wrong > stat.ok ? 'help' : 'wrong';
  return stat.answered >= stat.total ? 'ok' : 'partial';
}

export const CELL_LABEL = Object.freeze({
  ok: 'õige', wrong: 'paranda', help: 'vajab abi', partial: 'pooleli', idle: 'alustamata', none: 'lehte pole',
});

/**
 * The matrix of one group sheet: { tasks: [{ id, num, title }], rows: [{ studentId, name, cells: { taskId: state },
 * done: bool }], done: n of members who answered every task, total: members }.
 * `members` [{ studentId, name }] in the room's order.
 */
export function groupMatrix(sheet, members = []) {
  const copies = sheet?.copies || {};
  const model = Object.values(copies)[0]?.worksheetDoc || null;
  const tasks = model ? taskStats(model, {}).map(({ id, num, title }) => ({ id, num, title })) : [];
  const rows = members.map((member) => {
    const copy = copies[member.studentId];
    const stats = copy?.worksheetDoc ? taskStats(copy.worksheetDoc, copy.answers || {}) : [];
    const byId = Object.fromEntries(stats.map((stat) => [stat.id, stat]));
    const cells = Object.fromEntries(tasks.map((task) => [task.id, copy ? cellState(byId[task.id] || null) : 'none']));
    // done = every gap of every task answered (right or wrong)
    const done = Boolean(copy) && tasks.length > 0 && tasks.every((task) => {
      const stat = byId[task.id];
      return Boolean(stat) && (stat.total ? stat.answered >= stat.total : stat.answered > 0);
    });
    return { studentId: member.studentId, name: member.name || 'Õpilane', cells, done };
  });
  return { tasks, rows, done: rows.filter((row) => row.done).length, total: members.length };
}

/**
 * „Ühine viga”: the same wrong answer to the same gap by 2+ members, most members first →
 * [{ key, blockId, num, title, said, right, students: [{ studentId, name }] }]. Only answered, checked gaps count.
 */
export function commonErrors(sheet, members = [], { min = 2 } = {}) {
  const copies = sheet?.copies || {};
  const groups = new Map();
  const order = [];
  members.forEach((member) => {
    const copy = copies[member.studentId];
    const doc = copy?.worksheetDoc;
    if (!doc?.blocks?.length) return;
    const answers = copy.answers || {};
    const { results } = checkDocument(doc, answers);
    const blocks = new Map(doc.blocks.map((block) => [String(block.id), block]));
    const nums = Object.fromEntries(taskStats(doc, {}).map((stat) => [stat.id, stat]));
    Object.entries(results).forEach(([key, result]) => {
      if (result !== 'bad' || !filled(answers[key])) return;
      const at = key.indexOf(':');
      const blockId = key.slice(0, at);
      const sub = key.slice(at + 1);
      const block = blocks.get(blockId);
      const said = givenAnswer(block, sub, answers[key]);
      if (!block || !norm(said)) return;
      const id = `${key}=${norm(said)}`;
      if (!groups.has(id)) {
        groups.set(id, { key: id, blockId, num: nums[blockId]?.num || 0, title: nums[blockId]?.title || '', said: String(said).trim(), right: expectedAnswer(block, sub), students: [] });
        order.push(id);
      }
      const group = groups.get(id);
      if (!group.students.some((item) => item.studentId === member.studentId)) group.students.push({ studentId: member.studentId, name: member.name || 'Õpilane' });
    });
  });
  return order.map((id) => groups.get(id))
    .filter((group) => group.students.length >= min)
    .sort((a, b) => b.students.length - a.students.length || a.num - b.num);
}

/** the line „Selgita kõigile” puts on the group board */
export function explainText(error) {
  const task = error?.num ? `Ülesanne ${error.num}` : 'Ülesanne';
  return error?.right ? `${task}: „${error.said}” → „${error.right}”` : `${task}: „${error?.said || ''}” — vaatame koos`;
}

/** the „Sinu lause” card of a common error for each of its students (studentWords → Harjuta „Minu vead”) */
export function harjutaCard(error) {
  const right = String(error?.right || '').split(' / ')[0].trim();
  const said = String(error?.said || '').trim();
  if (!right || !said || norm(right) === norm(said)) return null;
  return cardsFromErrors([{ said, corrected: right }])[0] || null;
}
