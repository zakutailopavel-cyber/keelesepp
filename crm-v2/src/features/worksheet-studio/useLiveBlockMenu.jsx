import { useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { BoardBookmarkContext } from '../board/bookmarkContext.js';
import { playEstonian } from '../vocabulary/wordAudio.js';
import Sheet from './engine/Sheet.jsx';
import { checkDocument, numberTasks } from './engine/registry.js';
import { errorCards } from './engine/errorCards.js';
import { rightAnswers } from './engine/liveLesson.js';
import LiveBlockMenu from './LiveBlockMenu.jsx';
import { blockActions, blockName, isHiddenTask, readAloudText, singleBlockDoc, stepAfterToggle, textActions } from './liveBlockMenu.js';
import { LiveRoomActionsContext } from './liveRoomActions.js';
import { prepRoomKey } from './roomWorksheetChoices.js';
import { offsetsOf } from './sheetAnnotationsModel.js';

const LONG_PRESS_MS = 550;
const TIMER_MS = 5 * 60 * 1000;
const dayMonth = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}` : '');
const wordCount = (text) => String(text || '').trim().split(/\s+/).filter(Boolean).length;

// the right-click keeps the browser's menu in a field (copy / paste) and with Shift, like the CRM's own menu
const inField = (target) => Boolean(target?.closest?.('input, textarea, select, [contenteditable=""], [contenteditable="true"]'));

const blockOf = (target) => target?.closest?.('.ws-page [data-block]') || null;

// text selected inside one task of the sheet: { card, blockId, text, start, end } (null otherwise)
function selectedInBlock() {
  const selection = globalThis.getSelection?.();
  if (!selection || selection.isCollapsed || !selection.rangeCount) return null;
  const range = selection.getRangeAt(0);
  const text = String(range.toString() || '').trim();
  const start = range.startContainer?.nodeType === 1 ? range.startContainer : range.startContainer?.parentElement;
  const card = blockOf(start);
  if (!text || !card || !card.contains(range.endContainer)) return null;
  const offsets = offsetsOf(card, range);
  return { card, blockId: card.dataset.block, text: text.slice(0, 500), ...(offsets || {}), selectedText: range.toString() };
}

// wrong answers of one block as the error log the hand-in keeps ({ key, answer })
function blockErrorLog(doc, answers, blockId) {
  const { results } = checkDocument(doc, answers || {});
  return Object.entries(results).filter(([key, value]) => value === 'bad' && key.startsWith(`${blockId}:`) && String(answers?.[key] ?? '').trim())
    .map(([key]) => ({ key, answer: String(answers[key]) }));
}

/**
 * The teacher's block menu on the lesson's sheet (owner 2026-12-12, mockup B; more actions the same day): a right-click
 * on a task — or a long press with a finger or pen — opens LiveBlockMenu. A right-click on text selected in a task opens
 * the text menu (translate, the lesson's words, a rule, a highlight, copy). The board (StudentBoard) hands a right-click on
 * its drawing layer over the sheet to the task under it as a `ws-block-menu` event. Returns { attach, view }: give
 * `attach` as the ref of the element around the sheet and render `view`.
 * `words`: liveWordTools (lookup / add / translate / addErrors); `onHighlight(mark)`: a text mark on the sheet (note colour).
 */
export function useLiveBlockMenu({ enabled, assignment, repository, user, step, onError, words = null, onHighlight = null, play = playEstonian }) {
  const room = useContext(LiveRoomActionsContext);
  const bookmarks = useContext(BoardBookmarkContext);
  const doc = assignment?.worksheetDoc || null;
  const [menu, setMenu] = useState(null); // { blockId, x, y } | { kind: 'text', blockId, text, start, end, x, y }
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [result, setResult] = useState('');
  const [toast, setToast] = useState('');
  const [printing, setPrinting] = useState('');
  const nums = useMemo(() => numberTasks(doc?.blocks || []), [doc]);
  const close = useCallback(() => { setMenu(null); setNote(''); setResult(''); }, []);

  const open = useCallback((element, x, y) => {
    const blockId = element?.dataset?.block || '';
    if (!enabled || !blockId) return false;
    setNote(''); setResult('');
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
      if (event.shiftKey || inField(event.target)) return;
      const picked = selectedInBlock();
      if (picked && root.contains(picked.card)) {
        event.preventDefault();
        event.stopPropagation();
        cancel();
        // the sheet's own mark composer (SheetAnnotations) gives way to this menu
        picked.card.dispatchEvent(new globalThis.CustomEvent('ws-close-popups', { bubbles: true }));
        bookmarks?.onPopup?.(); // and the board's small „Järjehoidja” chip beside the selection
        const { card: _card, ...rest } = picked;
        setNote(''); setResult('');
        setMenu({ kind: 'text', ...rest, x: event.clientX, y: event.clientY });
        return;
      }
      if (String(globalThis.getSelection?.() || '').trim()) return; // selected text elsewhere: the browser's copy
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
  }, [root, enabled, open, bookmarks]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = globalThis.setTimeout(() => setToast(''), 3500);
    return () => globalThis.clearTimeout(timer);
  }, [toast]);
  const tell = (text) => { if (room?.notify) room.notify(text); else setToast(text); };

  // „Prindi see ülesanne”: only this task on an A4 page (the print view of the sheet, without the learner's answers)
  useEffect(() => {
    if (!printing) return undefined;
    const body = globalThis.document.body;
    const page = globalThis.document.createElement('style');
    page.textContent = '@page { size: A4; margin: 12mm; }';
    globalThis.document.head.appendChild(page);
    body.classList.add('lbm-printing');
    const done = () => setPrinting('');
    globalThis.addEventListener('afterprint', done);
    // print() waits for the dialog in the browsers we support; `afterprint` or the fallback then removes the print copy
    let after = null;
    const timer = globalThis.setTimeout(() => { try { globalThis.print?.(); } catch { /* no print here */ } after = globalThis.setTimeout(done, 1000); }, 300);
    return () => {
      globalThis.clearTimeout(timer);
      globalThis.clearTimeout(after);
      globalThis.removeEventListener('afterprint', done);
      body.classList.remove('lbm-printing');
      page.remove();
    };
  }, [printing]);

  const textMenu = menu?.kind === 'text';
  const block = menu ? (doc?.blocks || []).find((item) => item.id === menu.blockId) || null : null;
  const name = block ? blockName(block, nums[block.id]) : '';
  const done = assignment?.status === 'done';
  const index = block ? doc.blocks.indexOf(block) : -1;
  const answers = assignment?.answers;
  const mistakes = useMemo(() => (block && !textMenu && words?.addErrors ? errorCards(doc, blockErrorLog(doc, answers, block.id)).length : 0), [block, textMenu, words, doc, answers]);
  const can = {
    focus: typeof repository?.setWorksheetLiveFocus === 'function',
    copy: Boolean(user?.uid) && typeof repository?.copyWorksheetBlock === 'function',
    step: typeof repository?.setWorksheetLiveStep === 'function',
    timer: typeof room?.startTimer === 'function',
    rule: typeof bookmarks?.open === 'function',
    clear: typeof repository?.clearWorksheetBlockAnswers === 'function',
    remove: typeof repository?.removeWorksheetBlock === 'function' && (doc?.blocks?.length || 0) > 1,
    show: typeof repository?.setWorksheetShown === 'function',
    flag: typeof repository?.setWorksheetBlockFlag === 'function',
    read: typeof repository?.readWorksheetBlockAloud === 'function',
    errors: Boolean(words?.addErrors),
    move: typeof repository?.moveWorksheetBlock === 'function' && typeof repository?.duplicateWorksheetBlock === 'function',
    print: typeof globalThis.print === 'function',
    translate: Boolean(words?.translate),
    words: typeof words?.lookup === 'function' && typeof words?.add === 'function',
    highlight: typeof onHighlight === 'function',
  };
  const shown = (assignment?.liveShown || []).includes(menu?.blockId);
  const actions = !block ? [] : textMenu ? textActions({ can, words: wordCount(menu.text) }) : blockActions(block, {
    can, done, shown,
    hidden: isHiddenTask(step, block.id),
    locked: (assignment?.liveLocked || []).includes(block.id),
    noted: Boolean(assignment?.liveNotes?.[block.id]?.text),
    repeat: Boolean(assignment?.liveRepeat?.[block.id]),
    keyed: rightAnswers(block).length > 0,
    mistakes,
    readable: Boolean(readAloudText(block)),
    first: index === 0,
    last: index === (doc?.blocks?.length || 0) - 1,
  });

  const runText = async (id) => {
    const { blockId, text, start, end, selectedText } = menu;
    if (id === 'copy') { close(); try { await globalThis.navigator?.clipboard?.writeText(text); tell('Kopeeritud.'); } catch { tell('Kopeerimine ei õnnestunud: Ctrl+C.'); } return; }
    if (id === 'textRule') { close(); globalThis.getSelection?.()?.removeAllRanges?.(); bookmarks.open({ blockId, start, end, mode: 'rule' }); return; }
    setBusy(true); setNote('');
    try {
      if (id === 'translate') {
        const translated = await words.translate(text);
        setResult(translated ? `ru: ${translated}` : 'Tõlget ei leitud.');
        return;
      }
      if (id === 'word') {
        const found = await words.lookup(text);
        const saved = await words.add({ word: found.word || text, translation: found.translation || '', forms: (found.forms || []).join(', '), formItems: found.formItems || [] });
        tell(saved?.already ? `„${found.word || text}” on juba õpilase sõnades.` : `„${found.word || text}” on õpilase sõnades${found.translation ? ` (${found.translation})` : ''}.`);
      } else if (id === 'highlight') {
        if (!Number.isInteger(start)) throw new Error('Seda kohta ei saa esile tõsta.');
        await onHighlight({ kind: 'text', blockId, start, end, selectedText });
        globalThis.getSelection?.()?.removeAllRanges?.();
        tell('Esile tõstetud — õpilane näeb seda oma lehel.');
      }
      close();
    } catch (error) {
      setNote(error?.message || 'Ei õnnestunud.');
    } finally {
      setBusy(false);
    }
  };

  const run = async (id, { dueDate = '', text = '' } = {}) => {
    if (!block || !assignment) return;
    if (textMenu) { await runText(id); return; }
    const blockId = block.id;
    const assignmentId = assignment.id;
    const element = root?.querySelector?.(`.ws-page [data-block="${blockId}"]`) || null;
    if (id === 'big' || id === 'spot') {
      close();
      if (id === 'big') element?.dispatchEvent(new globalThis.CustomEvent('ws-zoom', { bubbles: true }));
      try {
        await repository.setWorksheetLiveFocus({ assignmentId, blockId, ...(id === 'big' ? { big: true } : { spot: true }) });
        if (id === 'spot') tell(`Fookus: „${name}” — õpilase leht kerib selleni, teised on tuhmid.`);
      } catch (error) { onError?.(error.message || 'Ülesannet ei saanud näidata.'); }
      return;
    }
    if (id === 'timer') { close(); room.startTimer(TIMER_MS, name); tell(`Taimer 5 min: ${name}`); return; }
    if (id === 'rule') { close(); bookmarks.open({ blockId, head: true, mode: 'rule' }); return; }
    if (id === 'print') { close(); setPrinting(blockId); return; }
    if (id === 'read') {
      // here at once (inside the click: browsers play sound only then) and on the learner's device by the field
      play(readAloudText(block));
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
        const hidden = isHiddenTask(step, blockId);
        await repository.setWorksheetLiveStep({ assignmentId, ...stepAfterToggle({ doc, step, blockId, hide: !hidden }) });
        tell(hidden ? `„${name}” on õpilasele näha.` : `„${name}” on õpilaselt peidetud.`);
      } else if (id === 'answers') {
        const list = assignment.liveShown || [];
        await repository.setWorksheetShown({ assignmentId, shown: shown ? list.filter((item) => item !== blockId) : [...list, blockId], change: { blockIds: [blockId], on: !shown }, user });
        tell(shown ? `„${name}” vastused on õpilaselt peidetud.` : `„${name}” õiged vastused on õpilasele näha.`);
      } else if (id === 'lock') {
        const locked = (assignment.liveLocked || []).includes(blockId);
        await repository.setWorksheetBlockFlag({ assignmentId, blockId, flag: 'lock', on: !locked, user });
        tell(locked ? `„${name}” on avatud: õpilane saab vastata.` : `„${name}” on lukus: õpilane ei saa vastata, kuni avad.`);
      } else if (id === 'note') {
        await repository.setWorksheetBlockFlag({ assignmentId, blockId, flag: 'note', on: Boolean(text.trim()), text, user });
        tell(text.trim() ? `Märkus on „${name}” juures õpilase lehel.` : `Märkus „${name}” juurest on eemaldatud.`);
      } else if (id === 'repeat') {
        const marked = Boolean(assignment.liveRepeat?.[blockId]);
        await repository.setWorksheetBlockFlag({ assignmentId, blockId, flag: 'repeat', on: !marked, user });
        tell(marked ? `„${name}” ei ole enam kordamiseks märgitud.` : `⭐ „${name}” on märgitud kordamiseks (näed seda lehel).`);
      } else if (id === 'read') {
        await repository.readWorksheetBlockAloud({ assignmentId, blockId });
        tell(`🔊 „${name}” loetakse ette ka õpilase seadmes.`);
      } else if (id === 'errors') {
        const cards = errorCards(doc, blockErrorLog(doc, assignment.answers, blockId));
        const added = await words.addErrors(cards);
        tell(added ? `${added} lauset läks õpilase „Minu vead” alla.` : 'Need laused on juba õpilase „Minu vead” all.');
      } else if (id === 'up' || id === 'down') {
        await repository.moveWorksheetBlock({ assignmentId, blockId, dir: id });
        tell(`„${name}” liikus ${id === 'up' ? 'üles' : 'alla'}.`);
      } else if (id === 'duplicate') {
        await repository.duplicateWorksheetBlock({ assignmentId, blockId, user });
        tell(`„${name}” koopia on selle all (tühjade vastustega).`);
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

  const printDoc = printing ? singleBlockDoc(doc, printing) : null;
  const view = <>
    {menu && block ? <LiveBlockMenu key={`${menu.kind || 'block'}-${menu.blockId}-${menu.x}-${menu.y}`} x={menu.x} y={menu.y}
      title={textMenu ? `„${menu.text.length > 40 ? `${menu.text.slice(0, 40)}…` : menu.text}”` : name}
      subtitle={textMenu ? `Valitud tekst · ${name}` : undefined} grouped={!textMenu} actions={actions} busy={busy} note={note} result={result}
      noteText={textMenu ? '' : assignment?.liveNotes?.[block.id]?.text || ''} onAction={run} onClose={close} /> : null}
    {toast ? createPortal(<p className="lbm-toast" role="status">{toast}</p>, document.body) : null}
    {printDoc ? createPortal(<div className="lbm-print" aria-hidden="true"><Sheet doc={printDoc} mode="print" /></div>, document.body) : null}
  </>;
  return { attach: setRoot, view };
}
