import { CalendarCheck } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { lessonsService } from '../../services/firebase/lessons.js';
import { markHeldWithTopic } from '../../services/firebase/markTopic.js';
import { askLessonMark } from './LessonNoteHost.jsx';
import { onLessonMarked } from './lessonActions.js';
import { startLabel, unmarkedLessons } from './unmarkedLessons.js';
import '../retention/retention.css';

const api = {
  lessons: (teacherUid) => lessonsService.listForCalendar(teacherUid ? { teacherUid } : {}),
  // the one-tap rule of the calendar: the suggested topic (services/firebase/markTopic.js)
  markHeld: (item, user, options) => markHeldWithTopic(item, user, options),
  // the teacher's note of a held lesson (owner 2026-12-13), asked before the mark; null = cancelled
  askNote: (item, user, known) => askLessonMark(item, { user, known }),
};
const dayLabel = (iso) => new Intl.DateTimeFormat('et-EE', { weekday: 'short', day: 'numeric', month: 'numeric' }).format(new Date(`${iso}T12:00:00`));
export const calendarLessonPath = (item) => `/calendar?lesson=${encodeURIComponent(`${item.occurrenceId}|${item.occurrenceDate}`)}`;

const NO_CONTEXT = {};
// „Märkimata tunnid” on the dashboard: the ONE definition (unmarkedLessons.js markingSplit, from MARKING_START). Unmarked lessons make
// the progress, retention and month reports wrong, so a held lesson is marked here in one click; an absence opens the
// calendar, where its billing choice (Puudus_eta / Puudus_p) is made. Hidden when everything is marked.
export default function UnmarkedLessonsCard({ schedule = [], teacherUid = '', today, user, repository = api, limit = 6, context = NO_CONTEXT }) {
  const state = useAsyncData(() => Promise.resolve().then(() => repository.lessons(teacherUid)), [repository, teacherUid]);
  const [done, setDone] = useState(() => new Set());
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  // marked in the side drawer (right-click → „Ava tund (siinsamas)”, owner 2026-11-09): the row goes away here too
  useEffect(() => onLessonMarked((occurrenceId) => setDone((current) => new Set(current).add(occurrenceId))), []);
  const all = useMemo(() => (state.data ? unmarkedLessons({ schedule, lessons: state.data, today, teacherUid, context }) : []), [state.data, schedule, today, teacherUid, context]);
  const items = useMemo(() => all.filter((item) => !done.has(item.occurrenceId)), [all, done]);
  if (!items.length) return null;

  async function markHeld(item) {
    // → { notes, fields } (the mark window) or, from an older repository, the note alone
    const asked = await (repository.askNote || api.askNote)(item, user, { lessons: state.data });
    if (asked == null) return;
    const { notes, fields = {} } = typeof asked === 'string' ? { notes: asked } : asked;
    setBusy(item.occurrenceId);
    setError('');
    try {
      await repository.markHeld(item, user, { lessons: state.data, notes, fields });
      setDone((current) => new Set(current).add(item.occurrenceId));
    } catch (problem) {
      setError(problem?.message || 'Märkimine ebaõnnestus.');
    } finally {
      setBusy('');
    }
  }

  return <Card className="retention-card unmarked-card">
    <div className="section-heading"><div><span className="eyebrow">Tunnipäevik</span><h2><CalendarCheck size={18} aria-hidden="true" /> {items.length} märkimata {items.length === 1 ? 'tund' : 'tundi'}</h2></div></div>
    <p className="form-hint">Tunnid alates {startLabel()} kuni eilseni. Märgi need — muidu ei näe õpilase edenemine, aruanded ega kuuarved neid.</p>
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    <ul className="unmarked-list">
      {items.slice(0, limit).map((item) => <li key={item.occurrenceId} data-entity="lesson" data-schedule-id={item.id} data-date={item.occurrenceDate} data-student-id={item.studentId || undefined} data-entity-title={`${item.time ? `${item.time} · ` : ''}${item.studentName || 'Tund'}`}>
        <div><strong>{item.studentName || 'Õpilane'}</strong><small>{dayLabel(item.occurrenceDate)}{item.time ? ` · ${item.time}` : ''}{teacherUid ? '' : ` · ${item.teacher || 'Õpetaja'}`}</small></div>
        <button type="button" className="button button--primary" data-entity-action="done" disabled={Boolean(busy)} onClick={() => markHeld(item)}>{busy === item.occurrenceId ? 'Märgin…' : 'Toimunud'}</button>
        <Link to={calendarLessonPath(item)}>Muu…</Link>
      </li>)}
    </ul>
    <p className="form-hint">{items.length > limit ? `+ veel ${items.length - limit} tundi · ` : ''}<Link to="/calendar/markimata">Märkimata tunnid koos Live-tundidega</Link></p>
  </Card>;
}
