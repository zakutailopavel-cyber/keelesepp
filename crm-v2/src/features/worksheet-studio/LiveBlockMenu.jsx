import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { defaultDue, groupedActions } from './liveBlockMenu.js';
import '../../components/entityContextMenu.css';
import './liveBlockMenu.css';

/**
 * The teacher's menu on one task of the lesson's sheet (right-click, touch: long press). It lies over the page (a portal:
 * the board scales the sheet, a fixed box inside it would move with the board). The actions come in groups (Tund ·
 * Õpilane · Leht · Ohtlik); the rarer ones under „Veel ›”. „Määra kodutööks…” asks for the due date and „Lisa märkus
 * õpilasele…” for the text in the menu itself; the actions are run by useLiveBlockMenu (`onAction(id, { dueDate, text })`).
 * `grouped` false: a plain list (the menu on selected text). `result`: an answer shown in the menu (a translation).
 */
export default function LiveBlockMenu({ x, y, title, subtitle = 'Ainult sina näed seda menüüd', actions, grouped = true, busy = false, note = '', result = '', noteText = '', onAction, onClose }) {
  const box = useRef(null);
  const [position, setPosition] = useState(null);
  const [asking, setAsking] = useState('');
  const [more, setMore] = useState(false);
  const [due, setDue] = useState(() => defaultDue());
  const [text, setText] = useState(noteText);

  useLayoutEffect(() => {
    if (!box.current) return;
    const { offsetWidth: width, offsetHeight: height } = box.current;
    const left = Math.max(8, Math.min(x, (globalThis.innerWidth || 1200) - width - 8));
    const top = Math.max(8, Math.min(y, (globalThis.innerHeight || 800) - height - 8));
    setPosition((current) => (current && current.left === left && current.top === top ? current : { left, top }));
  }, [x, y, asking, note, more, result]);

  useEffect(() => {
    const away = (event) => { if (box.current && !box.current.contains(event.target)) onClose(); };
    const key = (event) => { if (event.key === 'Escape') { event.preventDefault(); onClose(); } };
    // a pointer down elsewhere closes it; the long press that opened it must not (its touchend comes after)
    const timer = globalThis.setTimeout(() => {
      document.addEventListener('pointerdown', away, true);
    }, 0);
    document.addEventListener('keydown', key);
    globalThis.addEventListener('resize', onClose);
    return () => {
      globalThis.clearTimeout(timer);
      document.removeEventListener('pointerdown', away, true);
      document.removeEventListener('keydown', key);
      globalThis.removeEventListener('resize', onClose);
    };
  }, [onClose]);

  useEffect(() => { box.current?.querySelector('[role="menuitem"]:not(:disabled)')?.focus({ preventScroll: true }); }, [more]);

  const onKeyDown = (event) => {
    if (event.target.closest('form')) return;
    const items = [...(box.current?.querySelectorAll('[role="menuitem"]:not(:disabled)') || [])];
    const index = items.indexOf(document.activeElement);
    const move = (next) => { event.preventDefault(); items[(next + items.length) % items.length]?.focus(); };
    if (event.key === 'ArrowDown') move(index + 1);
    else if (event.key === 'ArrowUp') move(index < 0 ? items.length - 1 : index - 1);
  };

  const style = position ? { left: position.left, top: position.top } : { left: x, top: y, visibility: 'hidden' };
  const item = (action) => {
    if (action.id === 'homework' && asking === 'homework') {
      return <form key={action.id} className="lbm-due" onSubmit={(event) => { event.preventDefault(); if (due) onAction('homework', { dueDate: due }); }}>
        <label><span>Tähtaeg</span><input type="date" aria-label="Kodutöö tähtaeg" value={due} min={new Date().toISOString().slice(0, 10)} onChange={(event) => setDue(event.target.value)} /></label>
        <div className="lbm-due__actions">
          <button type="button" className="lbm-due__back" onClick={() => setAsking('')}>Tagasi</button>
          <button type="submit" className="lbm-due__ok" disabled={busy || !due}>Määra kodutööks</button>
        </div>
      </form>;
    }
    if (action.id === 'note' && asking === 'note') {
      return <form key={action.id} className="lbm-due" onSubmit={(event) => { event.preventDefault(); onAction('note', { text }); }}>
        <label><span>Märkus õpilasele (näeb ülesande juures)</span><textarea aria-label="Märkus õpilasele" rows={3} maxLength={500} autoFocus value={text} onChange={(event) => setText(event.target.value)} /></label>
        <div className="lbm-due__actions">
          {noteText ? <button type="button" className="lbm-due__back" disabled={busy} onClick={() => onAction('note', { text: '' })}>Eemalda</button> : null}
          <button type="button" className="lbm-due__back" onClick={() => setAsking('')}>Tagasi</button>
          <button type="submit" className="lbm-due__ok" disabled={busy || !text.trim()}>Salvesta</button>
        </div>
      </form>;
    }
    const asks = action.id === 'homework' || action.id === 'note';
    return <button key={action.id} type="button" role="menuitem" tabIndex={-1} className={action.danger ? 'is-danger' : undefined} disabled={busy || action.disabled}
      title={action.hint || undefined} onClick={() => (asks ? setAsking(action.id) : onAction(action.id, {}))}>
      <span className="lbm-icon" aria-hidden="true">{action.icon}</span> {action.label}{action.hint ? <small className="lbm-hint"> · {action.hint}</small> : null}
    </button>;
  };
  const extra = grouped ? actions.filter((action) => action.more) : [];
  // „Veel ›” closes the Leht group (the group is shown for it alone when none of its actions is in the main view)
  const groups = grouped ? groupedActions(actions, more, { keep: !more && extra.length ? 'sheet' : '' }) : null;
  return createPortal(
    <div ref={box} className={`entity-menu lbm ${more ? 'is-more' : ''}`} role="menu" aria-label={`Ülesanne: ${title}`} style={style} onKeyDown={onKeyDown}
      onContextMenu={(event) => event.preventDefault()}>
      <div className="entity-menu__head"><strong>{title}</strong><small>{subtitle}</small></div>
      {groups ? <>
        {more ? <button type="button" role="menuitem" tabIndex={-1} className="lbm-back" onClick={() => setMore(false)}><span className="lbm-icon" aria-hidden="true">‹</span> Tagasi</button> : null}
        {groups.map((group) => <div key={group.id} className={`lbm-group is-${group.id}`} role="group" aria-label={group.label}>
          <span className="lbm-group__label" aria-hidden="true">{group.label}</span>
          {group.actions.map(item)}
          {!more && group.id === 'sheet' && extra.length ? <button type="button" role="menuitem" tabIndex={-1} className="lbm-more" onClick={() => setMore(true)}>
            <span className="lbm-icon" aria-hidden="true">⋯</span> Veel <small className="lbm-hint">({extra.length})</small><span className="lbm-chevron" aria-hidden="true">›</span>
          </button> : null}
        </div>)}
      </> : actions.map(item)}
      {result ? <p className="lbm-result" role="status">{result}</p> : null}
      {note ? <p className="entity-menu__note lbm-note" role="status">{note}</p> : null}
    </div>,
    document.body,
  );
}
