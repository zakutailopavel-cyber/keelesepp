import { useEffect, useId, useRef } from 'react';
import { LESSON_NOTE_HINT, LESSON_NOTE_LABEL, LESSON_NOTE_STARTERS, MIN_LESSON_NOTE, addNoteStarter, isLessonNoteReady } from './lessonNote.js';
import './lessonNote.css';

/**
 * The one note field of a „Toimunud” mark (lesson panel, the quick-mark dialog, the group sheet, Live „Lõpeta tund”):
 * the textarea, 3–4 sentence starters and the hint. `required` shows the „kohustuslik” state; `showError` (after a
 * tap on the save button) turns the hint red. `autoFocus` puts the cursor in the field at once (10-second marking).
 */
export default function LessonNoteField({ value, onChange, required = true, showError = false, autoFocus = false, label = LESSON_NOTE_LABEL, rows = 3, placeholder = 'Nt: Tegime: partitiiv ja lugemine. Kodus harjuta: sõnad lk 12.', className = '' }) {
  const area = useRef(null);
  const hintId = useId();
  useEffect(() => {
    if (!autoFocus) return undefined;
    // after a dialog's own focus (Modal focuses its first button): the cursor goes to the note
    const timer = globalThis.setTimeout(() => { const node = area.current; if (!node) return; node.focus(); const end = node.value.length; node.setSelectionRange?.(end, end); }, 0);
    return () => globalThis.clearTimeout(timer);
  }, [autoFocus]);
  const ready = isLessonNoteReady(value);
  const wrong = required && showError && !ready;
  const add = (starter) => {
    const next = addNoteStarter(value, starter);
    onChange(next);
    globalThis.setTimeout(() => { const node = area.current; if (!node) return; node.focus(); node.setSelectionRange?.(next.length, next.length); }, 0);
  };
  return <div className={`lnote${wrong ? ' is-wrong' : ''}${className ? ` ${className}` : ''}`}>
    <label className="lp-notes"><span>{label}{required ? <b className="lnote__req"> · kohustuslik</b> : null}</span>
      <textarea ref={area} rows={rows} maxLength={1000} placeholder={placeholder} value={value} aria-required={required || undefined} aria-invalid={wrong || undefined} aria-describedby={hintId} onChange={(event) => onChange(event.target.value)} />
    </label>
    <div className="lnote__starters" role="group" aria-label="Lause algus">
      {LESSON_NOTE_STARTERS.map((starter) => <button type="button" key={starter} onClick={() => add(starter)}>{starter.trim()} …</button>)}
    </div>
    <p id={hintId} className={`lnote__hint${wrong ? ' is-wrong' : ''}`} role={wrong ? 'alert' : undefined}>
      {wrong ? <>Märkus on kohustuslik. </> : null}{LESSON_NOTE_HINT}{required && !ready && String(value || '').trim() ? <> <span className="lnote__count">({String(value || '').trim().length}/{MIN_LESSON_NOTE})</span></> : null}
    </p>
  </div>;
}
