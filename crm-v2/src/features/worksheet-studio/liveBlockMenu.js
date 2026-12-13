// The teacher's right-click (touch: long press) menu on a task of the lesson's worksheet (owner 2026-12-12, mockup B
// „нравится”). Pure helpers: which actions a block offers, and the sheet / answer changes behind them. The component is
// LiveBlockMenu.jsx; the writes are homework.js (copyWorksheetBlock, clearWorksheetBlockAnswers, removeWorksheetBlock).
import { BLOCKS } from './engine/registry.js';

export const isTaskBlock = (block) => Boolean(BLOCKS[block?.type]?.task);

// „Lisa sarnane ülesanne” is not offered: the generator can only replace a task of a generated course lesson (it needs
// the lesson's generation data, engine/regenerate.js), not add a similar one to a student's copy of a sheet.
// Groups (owner 2026-12-12 „добавь больше функций”): Tund · Õpilane · Leht · Ohtlik; the rarer ones (`more`) wait under
// „Veel ›”, so the menu stays short.
export const GROUPS = Object.freeze([
  { id: 'lesson', label: 'Tund' },
  { id: 'student', label: 'Õpilane' },
  { id: 'sheet', label: 'Leht' },
  { id: 'danger', label: 'Ohtlik' },
]);

export const BLOCK_ACTIONS = Object.freeze([
  { id: 'spot', group: 'lesson', icon: '🎯', label: 'Fookus siia' },
  { id: 'big', group: 'lesson', icon: '⤢', label: 'Näita suurelt mõlemale' },
  { id: 'timer', group: 'lesson', icon: '⏱', label: 'Pane taimer (5 min)' },
  { id: 'read', group: 'lesson', icon: '🔊', label: 'Loe ette', more: true },
  { id: 'answers', group: 'student', icon: '✅', label: 'Näita õiged vastused' },
  { id: 'lock', group: 'student', icon: '🔒', label: 'Lukusta vastamiseks' },
  { id: 'note', group: 'student', icon: '✍', label: 'Lisa märkus õpilasele…' },
  { id: 'homework', group: 'student', icon: '📌', label: 'Määra kodutööks…' },
  { id: 'hide', group: 'student', icon: '👁', label: 'Peida õpilaselt', more: true },
  { id: 'errors', group: 'student', icon: '📝', label: 'Lisa õpilase vigade hulka', more: true },
  { id: 'repeat', group: 'student', icon: '⭐', label: 'Märgi kordamiseks', more: true },
  { id: 'rule', group: 'sheet', icon: '📘', label: 'Lisa reegel selle juurde' },
  { id: 'up', group: 'sheet', icon: '↑', label: 'Liiguta üles', more: true },
  { id: 'down', group: 'sheet', icon: '↓', label: 'Liiguta alla', more: true },
  { id: 'duplicate', group: 'sheet', icon: '⧉', label: 'Dubleeri plokk', more: true },
  { id: 'next', group: 'sheet', icon: '⇥', label: 'Kopeeri järgmisse tundi', more: true },
  { id: 'print', group: 'sheet', icon: '🖨', label: 'Prindi see ülesanne', more: true },
  { id: 'clear', group: 'danger', icon: '↺', label: 'Tühjenda vastused' },
  { id: 'remove', group: 'danger', icon: '✕', label: 'Eemalda tänasest tunnist', danger: true },
]);

const HANDED_IN = 'Tööleht on esitatud';

/**
 * The actions of one block: `{ id, group, icon, label, more?, danger?, disabled?, hint? }`. `can` says what the room
 * offers: { focus, step (hide/show), timer, rule, copy, clear, remove, show (right answers), flag (lock / note / repeat),
 * read, errors, move, print }. `state`: hidden — the learner does not see this task now; done — the sheet is handed in;
 * shown — its right answers are shown; locked; noted (a note to the learner); repeat (marked); keyed — the task has right
 * answers; mistakes — wrong answers that make error cards; readable — text to read aloud; first / last — its place.
 */
export function blockActions(block, { can = {}, ...state } = {}) {
  if (!block) return [];
  const { hidden = false, done = false, shown = false, locked = false, noted = false, repeat = false, keyed = false, mistakes = 0, readable = false, first = false, last = false } = state;
  const task = isTaskBlock(block);
  const offer = {
    spot: Boolean(can.focus), big: true, timer: Boolean(can.timer), read: Boolean(can.read) && readable,
    answers: task && keyed && Boolean(can.show) && !done, lock: task && Boolean(can.flag) && !done, note: Boolean(can.flag),
    homework: Boolean(can.copy), hide: task && Boolean(can.step) && !done, errors: task && Boolean(can.errors), repeat: Boolean(can.flag),
    rule: Boolean(can.rule), up: Boolean(can.move), down: Boolean(can.move), duplicate: Boolean(can.move), next: Boolean(can.copy),
    print: Boolean(can.print), clear: task && Boolean(can.clear), remove: Boolean(can.remove),
  };
  return BLOCK_ACTIONS.filter((action) => offer[action.id]).map((action) => {
    if (action.id === 'hide' && hidden) return { ...action, label: 'Näita õpilasele' };
    if (action.id === 'answers' && shown) return { ...action, icon: '🙈', label: 'Peida vastused' };
    if (action.id === 'lock' && locked) return { ...action, icon: '🔓', label: 'Ava vastamiseks' };
    if (action.id === 'note' && noted) return { ...action, label: 'Muuda märkust…' };
    if (action.id === 'repeat' && repeat) return { ...action, icon: '☆', label: 'Pole vaja korrata' };
    if (action.id === 'errors' && !mistakes) return { ...action, disabled: true, hint: 'vigu pole' };
    if (action.id === 'up' && first) return { ...action, disabled: true, hint: 'Lehe alguses' };
    if (action.id === 'down' && last) return { ...action, disabled: true, hint: 'Lehe lõpus' };
    if (['clear', 'remove', 'up', 'down', 'duplicate'].includes(action.id) && done) return { ...action, disabled: true, hint: HANDED_IN };
    return action;
  });
}

// the actions in their groups, for one view of the menu: the main one (`more` false) or „Veel ›” (true)
export function groupedActions(actions, more = false, { keep = '' } = {}) {
  return GROUPS.map((group) => ({ ...group, actions: actions.filter((action) => action.group === group.id && Boolean(action.more) === more) }))
    .filter((group) => group.actions.length || group.id === keep);
}

// right-click on text selected in the sheet (the teacher's): translate, the lesson's words, a rule, a highlight, copy
export const TEXT_ACTIONS = Object.freeze([
  { id: 'translate', icon: '🌐', label: 'Tõlgi' },
  { id: 'word', icon: '＋', label: 'Tunni sõnadesse' },
  { id: 'textRule', icon: '📘', label: 'Lisa reegel' },
  { id: 'highlight', icon: '🖍', label: 'Tõsta esile' },
  { id: 'copy', icon: '⧉', label: 'Kopeeri' },
]);

export function textActions({ can = {}, words = 0 } = {}) {
  return TEXT_ACTIONS.filter((action) => {
    if (action.id === 'translate') return Boolean(can.translate);
    if (action.id === 'word') return Boolean(can.words) && words >= 1 && words <= 4;
    if (action.id === 'textRule') return Boolean(can.rule);
    if (action.id === 'highlight') return Boolean(can.highlight);
    return true;
  });
}

// the text „Loe ette” reads: the task's title, instruction and its visible text (never the right answers: a gap's
// answer „[hommikul]” is read as a pause)
export function readAloudText(block) {
  const data = block?.data || {};
  const parts = [data.title, data.instruction, data.text, data.sentences, data.question,
    ...(Array.isArray(data.statements) ? data.statements.map((item) => item?.text) : []),
    ...(Array.isArray(data.items) ? data.items.map((item) => (typeof item === 'string' ? item : item?.text || item?.q)) : [])];
  return parts.filter((part) => typeof part === 'string' && part.trim())
    .map((part) => part.replace(/\[[^\]]*\]/g, '…').replace(/\s+/g, ' ').trim())
    .join('. ').replace(/\.\s*\./g, '.').slice(0, 1500);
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
