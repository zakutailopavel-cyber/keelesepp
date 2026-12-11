import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { defaultDue } from './liveBlockMenu.js';
import '../../components/entityContextMenu.css';
import './liveBlockMenu.css';

/**
 * The teacher's menu on one task of the lesson's sheet (right-click, touch: long press). It lies over the page (a portal:
 * the board scales the sheet, a fixed box inside it would move with the board). „Määra kodutööks…” asks for the due date
 * in the menu itself; the actions are run by LiveWorksheetView (`onAction(id, { dueDate })`).
 */
export default function LiveBlockMenu({ x, y, title, actions, busy = false, note = '', onAction, onClose }) {
  const box = useRef(null);
  const [position, setPosition] = useState(null);
  const [asking, setAsking] = useState(false);
  const [due, setDue] = useState(() => defaultDue());

  useLayoutEffect(() => {
    if (!box.current) return;
    const { offsetWidth: width, offsetHeight: height } = box.current;
    const left = Math.max(8, Math.min(x, (globalThis.innerWidth || 1200) - width - 8));
    const top = Math.max(8, Math.min(y, (globalThis.innerHeight || 800) - height - 8));
    setPosition((current) => (current && current.left === left && current.top === top ? current : { left, top }));
  }, [x, y, asking, note]);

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

  useEffect(() => { box.current?.querySelector('[role="menuitem"]:not(:disabled)')?.focus({ preventScroll: true }); }, []);

  const onKeyDown = (event) => {
    if (event.target.closest('form')) return;
    const items = [...(box.current?.querySelectorAll('[role="menuitem"]:not(:disabled)') || [])];
    const index = items.indexOf(document.activeElement);
    const move = (next) => { event.preventDefault(); items[(next + items.length) % items.length]?.focus(); };
    if (event.key === 'ArrowDown') move(index + 1);
    else if (event.key === 'ArrowUp') move(index < 0 ? items.length - 1 : index - 1);
  };

  const style = position ? { left: position.left, top: position.top } : { left: x, top: y, visibility: 'hidden' };
  return createPortal(
    <div ref={box} className="entity-menu lbm" role="menu" aria-label={`Ülesanne: ${title}`} style={style} onKeyDown={onKeyDown}
      onContextMenu={(event) => event.preventDefault()}>
      <div className="entity-menu__head"><strong>{title}</strong><small>Ainult sina näed seda menüüd</small></div>
      {actions.map((action) => (action.id === 'homework' && asking
        ? <form key={action.id} className="lbm-due" onSubmit={(event) => { event.preventDefault(); if (due) onAction('homework', { dueDate: due }); }}>
          <label><span>Tähtaeg</span><input type="date" aria-label="Kodutöö tähtaeg" value={due} min={new Date().toISOString().slice(0, 10)} onChange={(event) => setDue(event.target.value)} /></label>
          <div className="lbm-due__actions">
            <button type="button" className="lbm-due__back" onClick={() => setAsking(false)}>Tagasi</button>
            <button type="submit" className="lbm-due__ok" disabled={busy || !due}>Määra kodutööks</button>
          </div>
        </form>
        : <button key={action.id} type="button" role="menuitem" tabIndex={-1} className={action.danger ? 'is-danger' : undefined} disabled={busy || action.disabled}
          title={action.hint || undefined} onClick={() => (action.id === 'homework' ? setAsking(true) : onAction(action.id, {}))}>
          <span className="lbm-icon" aria-hidden="true">{action.icon}</span> {action.label}{action.hint ? <small className="lbm-hint"> · {action.hint}</small> : null}
        </button>))}
      {note ? <p className="entity-menu__note lbm-note" role="status">{note}</p> : null}
    </div>,
    document.body,
  );
}
