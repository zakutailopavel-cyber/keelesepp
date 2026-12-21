import { useEffect, useId, useRef, useState } from 'react';
import { Icons } from '../icons.js';
import { TEXT_SIZES, textSizeOf } from '../engine/textSize.js';
import { ZOOM_FIT, ZOOM_STEPS, normalizeZoom, zoomPercent, zoomStep } from './editorZoom.js';

// „Aa” in the constructor's top bar (owner 2026-12-21). Before, the button only switched the column view („Suur tekst”)
// and looked like a text-size control. Now it opens one menu with three clearly named parts:
//   1. „Teksti suurus” — the sheet's own text size (meta.textSize): saved with the sheet, seen by students, printed;
//   2. „Suurendus” — how big the page is drawn on this screen (− 100 % +, „Mahuta laiusesse”), kept in this browser;
//   3. „Vaade” — the A4 page or one column with large text (a tablet; the old „Suur tekst” toggle).
export default function SheetViewMenu({ meta, onTextSize, textSizeOk = true, zoom, fitScale = 1, onZoom, zoomOk = true, column = false, onColumn, columnOk = true }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  const popId = useId();

  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => { if (!wrapRef.current?.contains(event.target)) setOpen(false); };
    const onKey = (event) => { if (event.key === 'Escape') setOpen(false); };
    globalThis.document?.addEventListener('pointerdown', onDown);
    globalThis.document?.addEventListener('keydown', onKey);
    return () => {
      globalThis.document?.removeEventListener('pointerdown', onDown);
      globalThis.document?.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const size = textSizeOf(meta);
  const sizeLabel = TEXT_SIZES.find((item) => item.key === size).label;
  const pct = zoomPercent(zoom, fitScale);
  const fit = normalizeZoom(zoom) === ZOOM_FIT;
  return (
    <div className="st-viewmenu" ref={wrapRef}>
      <button type="button" className="st-btn st-icon st-viewmenu-btn" aria-haspopup="true" aria-expanded={open} aria-controls={open ? popId : undefined}
        aria-label="Teksti suurus ja suurendus" title={`Teksti suurus: ${sizeLabel} · suurendus ${pct} %`} onClick={() => setOpen((value) => !value)}>
        <Icons.ALargeSmall size={18} aria-hidden="true" />
      </button>
      {open ? (
        <div className="st-viewmenu-pop" id={popId} role="dialog" aria-label="Teksti suurus ja suurendus">
          <section>
            <b>Teksti suurus</b>
            {textSizeOk ? (
              <>
                <div className="st-viewmenu-seg" role="radiogroup" aria-label="Teksti suurus">
                  {TEXT_SIZES.map((item) => (
                    <button key={item.key} type="button" role="radio" aria-checked={item.key === size} className={item.key === size ? 'is-on' : ''}
                      onClick={() => onTextSize?.(item.key)} title={item.hint}>
                      <span className={`st-viewmenu-a is-${item.key.toLowerCase()}`} aria-hidden="true">A</span>{item.label}
                    </button>
                  ))}
                </div>
                <small>Salvestub lehega: õpilase vaade, tund, trükk ja PDF.</small>
              </>
            ) : <small>Teksti suurust saab muuta kujundusega „Rahulik” (Leht → Lehe teema).</small>}
          </section>
          <section>
            <b>Suurendus</b>
            <div className="st-viewmenu-zoom">
              <button type="button" className="st-btn st-icon" disabled={!zoomOk || pct <= ZOOM_STEPS[0]} onClick={() => onZoom?.(zoomStep(zoom, fitScale, -1))} aria-label="Vähenda"><Icons.Minus size={16} aria-hidden="true" /></button>
              <output aria-live="polite" aria-label="Suurendus">{zoomOk ? `${pct} %` : '—'}</output>
              <button type="button" className="st-btn st-icon" disabled={!zoomOk || pct >= ZOOM_STEPS[ZOOM_STEPS.length - 1]} onClick={() => onZoom?.(zoomStep(zoom, fitScale, 1))} aria-label="Suurenda"><Icons.Plus size={16} aria-hidden="true" /></button>
              <button type="button" className={`st-btn st-viewmenu-fit${fit ? ' is-on' : ''}`} disabled={!zoomOk} aria-pressed={fit} onClick={() => onZoom?.(ZOOM_FIT)}>Mahuta laiusesse</button>
            </div>
            <small>{zoomOk ? 'Ainult sinu ekraanil; leht ise ei muutu. 100 % = A4 päris suuruses.' : 'Ühe veeru vaates on tekst juba päris suuruses.'}</small>
          </section>
          {columnOk ? (
            <section>
              <b>Vaade</b>
              <div className="st-viewmenu-seg" role="radiogroup" aria-label="Vaade">
                <button type="button" role="radio" aria-checked={!column} className={!column ? 'is-on' : ''} onClick={() => onColumn?.(false)}>A4 leht</button>
                <button type="button" role="radio" aria-checked={column} className={column ? 'is-on' : ''} onClick={() => onColumn?.(true)}>Üks veerg (tahvel)</button>
              </div>
            </section>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
