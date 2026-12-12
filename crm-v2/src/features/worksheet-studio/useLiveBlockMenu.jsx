import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { BoardBookmarkContext } from '../board/bookmarkContext.js';
import { numberTasks } from './engine/registry.js';
import LiveBlockMenu from './LiveBlockMenu.jsx';
import { blockActions, blockName, isHiddenTask, stepAfterToggle } from './liveBlockMenu.js';
import { LiveRoomActionsContext } from './liveRoomActions.js';
import { prepRoomKey } from './roomWorksheetChoices.js';

const LONG_PRESS_MS = 550;
const TIMER_MS = 5 * 60 * 1000;
const dayMonth = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}` : '');

// the right-click keeps the browser's menu in a field and on selected text (copy / paste), like the CRM's own menu
function keepsBrowserMenu(event) {
  const target = event.target;
  if (event.shiftKey) return true;
  if (target?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]')) return true;
  const selection = globalThis.getSelection?.();
  return Boolean(selection && !selection.isCollapsed && String(selection).trim());
}

const blockOf = (target) => target?.closest?.('.ws-page [data-block]') || null;

/**
 * The teacher's block menu on the lesson's sheet (owner 2026-12-12, mockup B): a right-click on a task — or a long
 * press with a finger or pen — opens LiveBlockMenu. The board (StudentBoard) hands a right-click on its drawing layer
 * over the sheet to the task under it as a `ws-block-menu` event. Returns { attach, view }: give `attach` as the ref of the element
 * around the sheet and render `view`.
 */
export function useLiveBlockMenu({ enabled, assignment, repository, user, step, onError }) {
  const room = useContext(LiveRoomActionsContext);
  const bookmarks = useContext(BoardBookmarkContext);
  const doc = assignment?.worksheetDoc || null;
  const [menu, setMenu] = useState(null); // { blockId, x, y }
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [toast, setToast] = useState('');
  const nums = useMemo(() => numberTasks(doc?.blocks || []), [doc]);
  const close = useCallback(() => { setMenu(null); setNote(''); }, []);

  const open = useCallback((element, x, y) => {
    const blockId = element?.dataset?.block || '';
    if (!enabled || !blockId) return false;
    setNote('');
    setMenu({ blockId, x, y });
    return true;
  }, [enabled]);

  // the right-click, the board's hand-over from its drawing layer (`ws-block-menu`) and a long press (finger, pen; a move
  // or lifting the finger first cancels it) — native listeners on the element around the sheet
  const [root, setRoot] = useState(null);
  useEffect(() => {
    if (!root || !enabled) return undefined;
    let press = null;
    let swallowClick = false;
    const cancel = () => { if (press) { globalThis.clearTimeout(press.timer); press = null; } };
    const onContext = (event) => {
      if (keepsBrowserMenu(event)) return;
      const element = blockOf(event.target);
      if (!element) return;
      event.preventDefault();
      event.stopPropagation();
      cancel();
      open(element, event.clientX, event.clientY);
    };
    const handover = (event) => { open(blockOf(event.target), event.detail?.x || 0, event.detail?.y || 0); };
    const down = (event) => {
      if (event.pointerType === 'mouse' || event.target?.closest?.('input, textarea, select, button, audio, video')) return;
      const element = blockOf(event.target);
      if (!element) return;
      cancel();
      const at = { x: event.clientX, y: event.clientY };
      press = { ...at, timer: globalThis.setTimeout(() => { press = null; swallowClick = true; open(element, at.x, at.y); }, LONG_PRESS_MS) };
    };
    const move = (event) => { if (press && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 10) cancel(); };
    // the click that ends a long press is not a click on the task (it would point at it for the learner)
    const click = (event) => { if (swallowClick) { swallowClick = false; event.stopPropagation(); event.preventDefault(); } };
    root.addEventListener('contextmenu', onContext);
    root.addEventListener('ws-block-menu', handover);
    root.addEventListener('pointerdown', down);
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerup', cancel);
    root.addEventListener('pointercancel', cancel);
    root.addEventListener('click', click, true);
    return () => {
      cancel();
      root.removeEventListener('contextmenu', onContext);
      root.removeEventListener('ws-block-menu', handover);
      root.removeEventListener('pointerdown', down);
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerup', cancel);
      root.removeEventListener('pointercancel', cancel);
      root.removeEventListener('click', click, true);
    };
  }, [root, enabled, open]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = globalThis.setTimeout(() => setToast(''), 3500);
    return () => globalThis.clearTimeout(timer);
  }, [toast]);
  const tell = (text) => { if (room?.notify) room.notify(text); else setToast(text); };

  const block = menu ? (doc?.blocks || []).find((item) => item.id === menu.blockId) || null : null;
  const name = block ? blockName(block, nums[block.id]) : '';
  const hidden = block ? isHiddenTask(step, block.id) : false;
  const done = assignment?.status === 'done';
  const can = {
    copy: Boolean(user?.uid) && typeof repository?.copyWorksheetBlock === 'function',
    step: typeof repository?.setWorksheetLiveStep === 'function',
    timer: typeof room?.startTimer === 'function',
    rule: typeof bookmarks?.open === 'function',
    clear: typeof repository?.clearWorksheetBlockAnswers === 'function',
    remove: typeof repository?.removeWorksheetBlock === 'function' && (doc?.blocks?.length || 0) > 1,
  };
  const actions = block ? blockActions(block, { can, hidden, done }) : [];

  const run = async (id, { dueDate = '' } = {}) => {
    if (!block || !assignment) return;
    const blockId = block.id;
    const assignmentId = assignment.id;
    const element = root?.querySelector?.(`.ws-page [data-block="${blockId}"]`) || null;
    if (id === 'big') {
      close();
      element?.dispatchEvent(new globalThis.CustomEvent('ws-zoom', { bubbles: true }));
      try { await repository.setWorksheetLiveFocus({ assignmentId, blockId, big: true }); } catch (error) { onError?.(error.message || 'Ülesannet ei saanud näidata.'); }
      return;
    }
    if (id === 'timer') { close(); room.startTimer(TIMER_MS, name); tell(`Taimer 5 min: ${name}`); return; }
    if (id === 'rule') {
      close();
      bookmarks.open({ blockId, head: true, mode: 'rule' });
      return;
    }
    if (id === 'clear' && !(await askConfirm(`Tühjendada „${name}” vastused? Teiste ülesannete vastused jäävad alles.`, { confirmLabel: 'Tühjenda', danger: true }))) return;
    if (id === 'remove' && !(await askConfirm(`Eemaldada „${name}” selle õpilase tänasest lehest? Raamatukogu leht ei muutu; ülesanne ja vastused jäävad tunni ajalukku.`, { confirmLabel: 'Eemalda', danger: true }))) return;
    setBusy(true); setNote('');
    try {
      if (id === 'homework') {
        await repository.copyWorksheetBlock({ source: assignment, blockId, dueDate, invitationId: room?.invitationId || assignment.liveRoomKey || '', note: 'Tunnist', user });
        tell(`„${name}” on kodutöö${dueDate ? ` (tähtaeg ${dayMonth(dueDate)})` : ''}.`);
      } else if (id === 'next') {
        await repository.copyWorksheetBlock({ source: assignment, blockId, roomKey: prepRoomKey(assignment.studentId), invitationId: room?.invitationId || assignment.liveRoomKey || '', user });
        tell(`„${name}” on järgmise tunni tahvlil.`);
      } else if (id === 'hide') {
        await repository.setWorksheetLiveStep({ assignmentId, ...stepAfterToggle({ doc, step, blockId, hide: !hidden }) });
        tell(hidden ? `„${name}” on õpilasele näha.` : `„${name}” on õpilaselt peidetud.`);
      } else if (id === 'clear') {
        await repository.clearWorksheetBlockAnswers({ assignmentId, blockId, user });
        tell(`„${name}” vastused on tühjendatud.`);
      } else if (id === 'remove') {
        await repository.removeWorksheetBlock({ assignmentId, blockId, user });
        tell(`„${name}” on tänasest lehest eemaldatud.`);
      }
      close();
    } catch (error) {
      setNote(error?.message || 'Ei õnnestunud.');
    } finally {
      setBusy(false);
    }
  };

  const view = <>
    {menu && block ? <LiveBlockMenu x={menu.x} y={menu.y} title={name} actions={actions} busy={busy} note={note} onAction={run} onClose={close} /> : null}
    {toast ? createPortal(<p className="lbm-toast" role="status">{toast}</p>, document.body) : null}
  </>;
  return { attach: setRoot, view };
}
