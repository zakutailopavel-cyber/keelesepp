import { useEffect, useRef } from 'react';
import { levelRanges } from './levelRanges.js';

// „Märgi tekstis sõnad üle taseme” (3/3, owner mockup 2026-12-21): the words above the course level are underlined on
// the sheet while it is edited — dotted = B2 (above), solid = C1, grey dotted = not in the EKI lists. Drawn with the CSS
// Custom Highlight API, so the sheet's DOM is never changed: nothing reaches the student view, the print or a saved
// sheet. A click on an underlined word opens „Täpsemalt” at it. Browsers without the API simply show no underline.
const NAMES = { c1: 'ws-level-c1', b2: 'ws-level-b2', unk: 'ws-level-unk', focus: 'ws-level-focus' };
const canHighlight = () => typeof globalThis.Highlight === 'function' && Boolean(globalThis.CSS?.highlights);
const clear = () => { if (canHighlight()) Object.values(NAMES).forEach((name) => globalThis.CSS.highlights.delete(name)); };

function caretAt(x, y) {
  const doc = globalThis.document;
  if (doc.caretPositionFromPoint) { const p = doc.caretPositionFromPoint(x, y); return p ? { node: p.offsetNode, offset: p.offset } : null; }
  if (doc.caretRangeFromPoint) { const r = doc.caretRangeFromPoint(x, y); return r ? { node: r.startContainer, offset: r.startOffset } : null; }
  return null;
}

export default function LevelMarks({ canvasRef, active, byBlock, focus = null, onPick }) {
  const found = useRef([]);
  const pick = useRef(onPick);
  // the word picked in the warning is brought into view once per pick — not again after every change of the sheet
  // (owner 2026-12-24: „от любого действия экран уезжает наверх”: each edit re-ran this effect and scrolled back to it)
  const scrolledFor = useRef(null);
  useEffect(() => { pick.current = onPick; }, [onPick]);

  useEffect(() => {
    const root = canvasRef.current;
    if (!active || !root || !byBlock || !canHighlight()) { clear(); found.current = []; return undefined; }
    let timer = 0;
    const draw = () => {
      const list = levelRanges(root, byBlock);
      found.current = list;
      const groups = { c1: [], b2: [], unk: [], focus: [] };
      list.forEach((x) => {
        groups[x.cls].push(x.range);
        if (focus && x.blockId === focus.blockId && x.item.base === focus.base) groups.focus.push(x.range);
      });
      Object.entries(groups).forEach(([cls, ranges]) => {
        if (ranges.length) globalThis.CSS.highlights.set(NAMES[cls], new globalThis.Highlight(...ranges));
        else globalThis.CSS.highlights.delete(NAMES[cls]);
      });
      // the word picked in the warning: bring its first place into view once
      // a new pick is a new object (setLevelFocus), so picking the same word again still scrolls to it
      if (focus && scrolledFor.current !== focus && groups.focus.length) {
        scrolledFor.current = focus;
        const el = groups.focus[0].startContainer.parentElement;
        el?.scrollIntoView?.({ behavior: 'smooth', block: 'center' });
      }
    };
    draw();
    // the sheet re-renders (typing, zoom, page breaks): draw again a moment later
    const observer = new globalThis.MutationObserver(() => { globalThis.clearTimeout(timer); timer = globalThis.setTimeout(draw, 150); });
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    const onClick = (event) => {
      const at = caretAt(event.clientX, event.clientY);
      if (!at) return;
      const hit = found.current.find((x) => { try { return x.range.isPointInRange(at.node, at.offset); } catch { return false; } });
      if (hit) pick.current?.(hit.item, hit.blockId);
    };
    root.addEventListener('click', onClick);
    return () => { observer.disconnect(); globalThis.clearTimeout(timer); root.removeEventListener('click', onClick); clear(); };
  }, [active, byBlock, focus, canvasRef]);
  return null;
}
