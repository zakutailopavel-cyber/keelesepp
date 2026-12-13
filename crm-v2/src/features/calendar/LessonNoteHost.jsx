import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { Button, Modal } from '../../components/ui/index.js';
import LessonNoteField from './LessonNoteField.jsx';
import { isLessonNoteReady } from './lessonNote.js';

// The quick-mark note (owner 2026-12-13): a one-tap „Toimus” (calendar agenda and grid, „Märkimata tunnid”, the
// dashboard card, „Täna”) first asks for the note in one small dialog — the cursor is already in the field, the
// starters help, „Salvesta · Toimus” writes the mark. `askLessonNote(item)` resolves to the note, or null when
// cancelled (nothing is marked). One <LessonNoteHost /> is mounted in App; without it (a page rendered alone in a unit
// test) it falls back to the browser's prompt, like ConfirmHost's askText.
let openNote = null;

export function askLessonNote(item = {}, { initial = '' } = {}) {
  if (!openNote) return Promise.resolve(globalThis.prompt ? globalThis.prompt('Märkus (mida tegime ja mida harjutada)', initial) : null);
  return new Promise((resolve) => openNote({ item, initial, resolve }));
}

export default function LessonNoteHost() {
  const [ask, setAsk] = useState(null);
  const [text, setText] = useState('');
  const [tried, setTried] = useState(false);
  const queue = useRef([]);
  useEffect(() => {
    openNote = (next) => {
      queue.current.push(next);
      if (queue.current.length === 1) { setText(next.initial || ''); setTried(false); setAsk(next); }
    };
    return () => { openNote = null; };
  }, []);
  const close = (value) => {
    ask?.resolve(value);
    queue.current.shift();
    const next = queue.current[0] || null;
    setText(next?.initial || ''); setTried(false); setAsk(next);
  };
  const submit = (event) => {
    event.preventDefault();
    if (!isLessonNoteReady(text)) { setTried(true); return; }
    close(text.trim());
  };
  const item = ask?.item || {};
  const when = [item.occurrenceDate ? new Date(`${item.occurrenceDate}T12:00:00`).toLocaleDateString('et-EE', { weekday: 'short', day: 'numeric', month: 'numeric' }) : '', item.time || ''].filter(Boolean).join(' · ');
  return <Modal open={Boolean(ask)} title="Tund toimus — märkus" className="lnote-dialog" onClose={() => close(null)}
    footer={ask ? <><Button variant="secondary" onClick={() => close(null)}>Loobu</Button><Button type="submit" form="lesson-note-form"><Check size={16} /> Salvesta · Toimus</Button></> : null}>
    {ask ? <form id="lesson-note-form" onSubmit={submit}>
      <p className="lnote-dialog__who"><strong>{item.studentName || 'Õpilane'}</strong>{when ? ` · ${when}` : ''}</p>
      <LessonNoteField value={text} onChange={setText} showError={tried} autoFocus rows={3} />
    </form> : null}
  </Modal>;
}
