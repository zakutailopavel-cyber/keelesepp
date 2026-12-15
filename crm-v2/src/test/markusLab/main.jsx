/* global localStorage, URLSearchParams, location, setTimeout, clearTimeout */
import { useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import '../../styles/index.css';
import '../../features/calendar/calendarV2.css';
import LessonPanel from '../../features/calendar/LessonPanel.jsx';
import LessonNoteHost, { askLessonNote } from '../../features/calendar/LessonNoteHost.jsx';
import LessonNoteField from '../../features/calendar/LessonNoteField.jsx';
import LessonEndPanel from '../../features/live-classroom/LessonEndPanel.jsx';

// A page outside the app (vite dev only, not in the production build): the teacher's required note on a „Toimunud”
// mark (owner 2026-12-13) on FICTIONAL learners (Mari Tamm, Jaan Kask), no sign-in and no Firebase.
// /markus-lab.html?view=panel | dialog | group | live
try { localStorage.clear(); } catch { /* lab only */ }
const view = new URLSearchParams(location.search).get('view') || 'panel';
const today = new Date().toISOString().slice(0, 10);
const item = { id: 'lab', occurrenceId: 'lab:1', occurrenceDate: today, time: '15:00', duration: 60, studentId: 'st-lab', studentName: 'Mari Tamm', teacher: 'Õpetaja', status: 'Planeeritud' };

function Dialog() {
  useEffect(() => { const timer = setTimeout(() => askLessonNote({ ...item, studentName: 'Jaan Kask' }), 50); return () => clearTimeout(timer); }, []);
  return <><div style={{ padding: 24 }}><p>Kalender (taust)</p></div><LessonNoteHost /></>;
}

function Group() {
  return <div className="lp" style={{ position: 'static', maxWidth: 460 }}><div className="attendance-sheet lp-attendance">
    <LessonNoteField value="" onChange={() => {}} label="Märkus kogu grupile (näevad õpilased ja lapsevanemad)" rows={2} showError />
    {['Mari Tamm', 'Jaan Kask'].map((name) => <section key={name}><div><strong>{name}</strong><small>A2</small></div><div><button className="button button--secondary">Kohal</button><button className="button button--secondary">Puudub</button><button className="button button--secondary">Teatas</button></div></section>)}
  </div></div>;
}

const services = { summaryService: { save: async () => ({}) }, wordsService: { subscribeForStudent: () => () => {} }, homeworkService: { listForLesson: async () => [] }, boardCopies: { save: async () => [] }, saveHandoff: () => {} };

createRoot(document.getElementById('root')).render(<MemoryRouter>
  {view === 'panel' ? <LessonPanel item={item} today={today} onClose={() => {}} onDone={async () => true} /> : null}
  {view === 'dialog' ? <Dialog /> : null}
  {view === 'group' ? <Group /> : null}
  {view === 'live' ? <div style={{ maxWidth: 520 }}><LessonEndPanel invitation={{ id: 'inv-lab', studentId: 'st-lab' }} user={{ uid: 't-lab' }} lessonKey="lab:1|x" {...services} /></div> : null}
</MemoryRouter>);
