import { memo, useLayoutEffect, useRef, useState } from 'react';
import { CALLOUT_FONT, calloutBox } from './arrows.js';
import { fontCss, noteBox, textBoxOf } from './boardModel.js';
import RichTextEditor, { FormatBar } from './RichTextEditor.jsx';

/**
 * The open editor of one board text, note or callout (tahvel audit 2026-12-20, P1/T5). It keeps what is being typed in
 * itself: a letter re-renders only this editor, never the whole board with all its elements. The board hears every
 * change through `onText(text, spans)` (kept in a ref there, sent to the other side of the call) and saves on blur.
 *
 * session: { id, text, spans?, caret? } — what the editor opens with; `caret` (a double click into the text) is where
 * the caret starts. The element may still be on its way to the server (an optimistic new text): the editor does not
 * care, the board swaps the id under it.
 */
function BoardTextEditor({ element, session, view, colors, richRef, onNode, onText, onSave, onWhole }) {
  const [text, setText] = useState(session.text || '');
  const typed = (value, spans) => { setText(value); onText(value, spans); };
  const scale = view.scale;
  const left = view.x + element.x * scale;
  const top = view.y + element.y * scale;
  // the open field; the board gets it through `onNode` (it measures the saved height from it)
  const area = useRef(null);
  useLayoutEffect(() => {
    onNode?.(area.current);
    return () => onNode?.(null);
  }, [onNode]);

  // a text box wraps and grows downwards, a note grows taller (it used to cut a long text, audit T5): the field's own
  // height wins over the estimate
  const box = element.type === 'text' ? textBoxOf(element, text) : element.type === 'note' ? noteBox(element, text) : null;
  useLayoutEffect(() => {
    const node = area.current;
    if (!node || !box || node.tagName !== 'TEXTAREA') return;
    node.style.height = 'auto';
    node.style.height = `${Math.max(box.h * scale, node.scrollHeight + (element.type === 'note' ? 0 : 4))}px`;
  });
  // the plain field starts with its caret where the text was clicked (or at the end)
  useLayoutEffect(() => {
    const node = area.current;
    if (!node || node.tagName !== 'TEXTAREA') return;
    const length = node.value.length;
    const caret = Number.isFinite(session.caret) ? Math.max(0, Math.min(length, session.caret)) : length;
    node.focus();
    try { node.setSelectionRange(caret, caret); } catch { /* not a text field */ }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  if (element.type === 'text' && session.spans) {
    const fontSize = element.fontSize || 18;
    // the format bar above the text; below it when the text is near the top of the board
    const barLeft = Math.max(8, left);
    const position = top > 110 ? { left: barLeft, top: top - 8, transform: 'translateY(-100%)' } : { left: barLeft, top: top + box.h * scale + 8 };
    return <>
      <RichTextEditor
        handle={richRef}
        nodeRef={area}
        initialSpans={session.spans}
        initialCaret={session.caret}
        baseSize={fontSize}
        className="sb-editor sb-editor--text sb-editor--rich"
        label="Tekst"
        style={{ left, top, width: box.w * scale, minHeight: box.h * scale, fontSize: fontSize * scale, fontFamily: fontCss(element.fontFamily), color: element.color }}
        onChange={(spans) => typed(spans.map((span) => span.t).join(''), spans)}
        onBlur={(event) => { if (event.relatedTarget?.closest?.('.sb-format, .sb-style, .sb-toolbar')) return; onSave(); }}
      />
      <FormatBar editor={richRef} colors={colors} baseSize={fontSize} onWhole={onWhole} position={position} />
    </>;
  }

  const kind = element.type === 'shape' ? 'callout' : element.type === 'note' ? 'note' : 'text';
  let style;
  if (kind === 'callout') {
    const label = calloutBox({ ...element, text: text || 'Viide' });
    style = { left: view.x + label.x * scale, top: view.y + label.y * scale, width: Math.max(160, label.w) * scale, height: Math.max(label.h, 44) * scale, fontSize: CALLOUT_FONT * scale, color: element.color };
  } else if (kind === 'note') {
    // the note is written on itself: its own paper, padding and letters (it was a white field with a blue frame)
    style = { left, top, width: box.w * scale, minHeight: element.h * scale, fontSize: 15 * scale, padding: 10 * scale, borderRadius: 6 * scale, background: element.color || '#FEF3C7' };
  } else {
    style = { left, top, width: box.w * scale, height: box.h * scale, fontSize: (element.fontSize || 18) * scale, fontFamily: fontCss(element.fontFamily), color: element.color };
  }
  return <textarea
    ref={area}
    className={kind === 'text' ? 'sb-editor sb-editor--text' : kind === 'callout' ? 'sb-editor sb-editor--callout' : 'sb-editor sb-editor--note'}
    aria-label={kind === 'note' ? 'Märkmepaberi tekst' : kind === 'callout' ? 'Viite tekst' : 'Tekst'}
    style={style}
    // uncontrolled: React never writes the value back while typing, so the browser's own undo (Cmd+Z) keeps working
    defaultValue={session.text || ''}
    placeholder={kind === 'callout' ? 'Kirjuta viide…' : undefined}
    maxLength={kind === 'note' ? 2000 : kind === 'callout' ? 500 : 4000}
    onChange={(event) => typed(event.target.value)}
    onBlur={onSave}
    onKeyDown={(event) => { if (event.key === 'Escape') event.currentTarget.blur(); }}
  />;
}

export default memo(BoardTextEditor);
