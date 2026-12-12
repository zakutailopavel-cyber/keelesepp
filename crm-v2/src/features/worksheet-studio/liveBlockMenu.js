// The teacher's right-click (touch: long press) menu on a task of the lesson's worksheet (owner 2026-12-12, mockup B
// „нравится”). Pure helpers: which actions a block offers, and the sheet / answer changes behind them. The component is
// LiveBlockMenu.jsx; the writes are homework.js (copyWorksheetBlock, clearWorksheetBlockAnswers, removeWorksheetBlock).
import { BLOCKS } from './engine/registry.js';

export const isTaskBlock = (block) => Boolean(BLOCKS[block?.type]?.task);

// „Lisa sarnane ülesanne” is not offered: the generator can only replace a task of a generated course lesson (it needs
// the lesson's generation data, engine/regenerate.js), not add a similar one to a student's copy of a sheet.
export const BLOCK_ACTIONS = Object.freeze([
  { id: 'homework', icon: '📌', label: 'Määra kodutööks…' },
  { id: 'big', icon: '⤢', label: 'Näita suurelt mõlemale' },
  { id: 'hide', icon: '👁', label: 'Peida õpilaselt' },
  { id: 'timer', icon: '⏱', label: 'Pane taimer (5 min)' },
  { id: 'rule', icon: '📘', label: 'Lisa reegel selle juurde' },
  { id: 'next', icon: '⧉', label: 'Kopeeri järgmisse tundi' },
  { id: 'clear', icon: '↺', label: 'Tühjenda vastused' },
  { id: 'remove', icon: '✕', label: 'Eemalda tänasest tunnist', danger: true },
]);

/**
 * The actions of one block: `{ id, icon, label, danger?, disabled? }`. `can` says what the room offers:
 * { step (hide/show), timer, rule, copy, clear, remove }; `hidden` — the learner does not see this task now;
 * `done` — the sheet is handed in (its answers are kept as they are).
 */
export function blockActions(block, { can = {}, hidden = false, done = false } = {}) {
  if (!block) return [];
  const task = isTaskBlock(block);
  return BLOCK_ACTIONS.filter((action) => {
    if (action.id === 'homework' || action.id === 'next') return Boolean(can.copy);
    if (action.id === 'big') return true;
    if (action.id === 'hide') return task && Boolean(can.step) && !done;
    if (action.id === 'timer') return Boolean(can.timer);
    if (action.id === 'rule') return Boolean(can.rule);
    if (action.id === 'clear') return task && Boolean(can.clear);
    if (action.id === 'remove') return Boolean(can.remove);
    return false;
  }).map((action) => {
    if (action.id === 'hide' && hidden) return { ...action, icon: '👁', label: 'Näita õpilasele' };
    if (action.id === 'clear' && done) return { ...action, disabled: true, hint: 'Tööleht on esitatud' };
    if (action.id === 'remove' && done) return { ...action, disabled: true, hint: 'Tööleht on esitatud' };
    return action;
  });
}

export { blockAnswerKeys, singleBlockDoc, withoutBlockAnswers } from './liveBlockOps.js';

// the step mode after hiding / showing one task: hiding the first task turns step mode on with every other task open
export function stepAfterToggle({ doc, step, blockId, hide }) {
  const tasks = (doc?.blocks || []).filter(isTaskBlock).map((block) => block.id);
  const open = new Set(step?.on ? step.open || [] : tasks);
  if (hide) open.delete(blockId); else open.add(blockId);
  return { on: true, open: tasks.filter((id) => open.has(id)) };
}

export const isHiddenTask = (step, blockId) => Boolean(step?.on) && !(step.open || []).includes(blockId);

// the due date offered first: a week from today (local date, YYYY-MM-DD)
export function defaultDue(now = new Date()) {
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 7);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export const blockName = (block, num) => {
  const title = String(block?.data?.title || '').trim();
  return title || (num ? `Ülesanne ${num}` : BLOCKS[block?.type]?.label || 'Ülesanne');
};
