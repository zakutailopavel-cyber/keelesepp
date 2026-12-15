import { useEffect, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { Button, Modal } from '../../components/ui/index.js';
import LessonNoteField from './LessonNoteField.jsx';
import { COURSE_SOURCE, CourseLessonRow, DifficultyChips, NoteDraft } from './MarkAssistParts.jsx';
import { isLessonNoteReady } from './lessonNote.js';
import { chosenTopicFields } from './markAssist.js';
import { markAssistFor } from '../../services/firebase/markTopic.js';

// The quick-mark window (owner 2026-12-13, mockup markimine-makett.png): a one-tap „Toimus” (calendar agenda and grid,
// „Märkimata tunnid”, the dashboard card, „Täna”) first opens one small dialog — the offered course lesson with
// „Muuda”, the required note (the cursor is already in the field, the starters help; a recorded lesson brings a draft
// to confirm) and the optional „Mis oli raske?” chips. „Salvesta · Toimus” writes the mark.
//   askLessonMark(item, { user, known }) → { notes, fields } or null when cancelled (nothing is marked);
//     fields = what is saved next to the note: `difficulties` (staff-only, lessonStaffMarks), the course lesson's topic fields when
//     the window knew one (with `topicSource` suggested | teacher | recording), `noteSource: 'draft'`.
//   askLessonNote(item) → the note alone (the older call; the same window).
// One <LessonNoteHost /> is mounted in App; without it (a page rendered alone in a unit test) it falls back to the
// browser's prompt, like ConfirmHost's askText.
let openNote = null;

export function askLessonMark(item = {}, { initial = '', user = null, known = {}, assist = markAssistFor } = {}) {
  if (!openNote) {
    const typed = globalThis.prompt ? globalThis.prompt('Märkus (mida tegime ja mida harjutada)', initial) : null;
    return Promise.resolve(typed == null ? null : { notes: typed, fields: {} });
  }
  return new Promise((resolve) => openNote({ item, initial, user, known, assist, resolve }));
}
export const askLessonNote = (item = {}, options = {}) => askLessonMark(item, options).then((mark) => (mark ? mark.notes : null));

const EMPTY = { loading: false, catalog: null, offered: null, previous: null, hasCourse: false, difficulties: [], draft: '', suggestion: null };

export default function LessonNoteHost() {
  const [ask, setAsk] = useState(null);
  const [text, setText] = useState('');
  const [tried, setTried] = useState(false);
  const [assist, setAssist] = useState(EMPTY);
  // { lesson, source } once the teacher changed the course lesson; null = the offered one
  const [course, setCourse] = useState(null);
  // null = untouched (the recording's pre-selection applies)
  const [hard, setHard] = useState(null);
  const [fromDraft, setFromDraft] = useState('');
  const queue = useRef([]);
  const start = (next) => { setText(next?.initial || ''); setTried(false); setCourse(null); setHard(null); setFromDraft(''); setAssist(next?.item?.studentId && next.user ? { ...EMPTY, loading: true } : EMPTY); setAsk(next); };
  useEffect(() => {
    openNote = (next) => {
      queue.current.push(next);
      if (queue.current.length === 1) start(next);
    };
    return () => { openNote = null; };
  }, []);
  // the offered course lesson and the recording's help load while the teacher already types; a failure leaves them out
  useEffect(() => {
    if (!ask?.item?.studentId || !ask.user) return undefined;
    let live = true;
    Promise.resolve().then(() => ask.assist(ask.item, ask.user, ask.known || {})).then((loaded) => { if (live) setAssist({ ...EMPTY, ...loaded, loading: false }); }).catch(() => { if (live) setAssist(EMPTY); });
    return () => { live = false; };
  }, [ask]);
  const close = (value) => {
    ask?.resolve(value);
    queue.current.shift();
    start(queue.current[0] || null);
  };
  const lesson = course ? course.lesson : assist.offered;
  const source = course ? course.source : COURSE_SOURCE.SUGGESTED;
  const difficulties = hard ?? assist.difficulties;
  const submit = (event) => {
    event.preventDefault();
    // the course lesson is still loading: wait, or the mark would lose it
    if (assist.loading) return;
    if (!isLessonNoteReady(text)) { setTried(true); return; }
    const notes = text.trim();
    close({
      notes,
      fields: {
        // a learner with no course: no topic is written (not the first lesson of somebody else's course)
        ...(assist.catalog ? (lesson ? chosenTopicFields(lesson, source) : { topic: '', topicLevel: '', topicModule: '', topicLessonId: '' }) : {}),
        difficulties,
        ...(fromDraft && notes === fromDraft.trim() ? { noteSource: 'draft' } : {}),
      },
    });
  };
  const item = ask?.item || {};
  const when = [item.occurrenceDate ? new Date(`${item.occurrenceDate}T12:00:00`).toLocaleDateString('et-EE', { weekday: 'short', day: 'numeric', month: 'numeric' }) : '', item.time || ''].filter(Boolean).join(' · ');
  return <Modal open={Boolean(ask)} title="Tund toimus" className="lnote-dialog" onClose={() => close(null)}
    footer={ask ? <><Button variant="secondary" onClick={() => close(null)}>Loobu</Button><Button type="submit" form="lesson-note-form" disabled={assist.loading}><Check size={16} /> Salvesta · Toimus</Button></> : null}>
    {ask ? <form id="lesson-note-form" onSubmit={submit}>
      <p className="lnote-dialog__who"><strong>{item.studentName || 'Õpilane'}</strong>{when ? ` · ${when}` : ''}</p>
      <CourseLessonRow catalog={assist.catalog} lesson={lesson} source={source} previous={assist.previous} suggestion={assist.suggestion} loading={assist.loading} onPick={(next, from) => setCourse({ lesson: next, source: from })} />
      {!text.trim() ? <NoteDraft draft={assist.draft} onConfirm={(draft) => { setText(draft); setFromDraft(draft); setTried(false); }} /> : null}
      <LessonNoteField value={text} onChange={setText} showError={tried} autoFocus rows={3} label="Märkus" />
      {ask.user ? <DifficultyChips value={difficulties} onChange={setHard} auto={hard ? [] : assist.difficulties} /> : null}
    </form> : null}
  </Modal>;
}
