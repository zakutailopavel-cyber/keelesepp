/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import LessonPanel from '../../features/calendar/LessonPanel.jsx';
import ClassroomRecordingPill from '../../features/lesson-recording/ClassroomRecordingPill.jsx';
import { classroomRecordingState, IDLE } from '../../features/lesson-recording/classroomRecordingState.js';
import '../../styles/index.css';
import '../../features/calendar/calendarUx.css';
import '../../features/calendar/calendarV2.css';

// A page outside the app (vite dev only, not in the production build): the calendar lesson card with
// „Salvesta tund klassis” on a FICTIONAL learner (Mari Tamm), no sign-in and no Firebase. For screenshots:
// /klassi-lab.html?state=before|idle|recording|nowake|other|done|noconsent|closed (card closed: the shell pill only)
const state = new URLSearchParams(globalThis.location?.search || '').get('state') || 'idle';
const today = new Date().toISOString().slice(0, 10);
const item = { id: 'sch-lab', occurrenceId: `sch-lab:${today}`, occurrenceDate: today, time: '15:00', duration: 60, subject: 'Eesti keel', teacher: 'Kati Kask', studentId: 'st-lab', studentName: 'Mari Tamm', status: 'Planeeritud' };
const student = { id: 'st-lab', name: 'Mari Tamm', level: 'A2', subject: 'Eesti keel', recordingConsent: state !== 'noconsent' };
const viewer = state === 'before' ? null : { uid: 't-lab', displayName: 'Kati Kask', roles: ['teacher'] };
const t0 = Date.now() - (12 * 60 + 34) * 1000;
const states = {
  recording: { status: 'recording', occurrenceId: item.occurrenceId, studentName: 'Mari Tamm', t0, awake: true, pending: 0 },
  nowake: { status: 'recording', occurrenceId: item.occurrenceId, studentName: 'Mari Tamm', t0, awake: false, pending: 1 },
  other: { status: 'recording', occurrenceId: 'other:x', studentName: 'Jaan Kask', t0, awake: true },
  done: { doneOccurrenceId: item.occurrenceId },
  closed: { status: 'recording', occurrenceId: item.occurrenceId, studentName: 'Mari Tamm', t0, awake: true },
};
classroomRecordingState.set({ ...IDLE, ...(states[state] || {}) });
const deviceCheck = { forStudent: async () => null };

createRoot(document.getElementById('root')).render(
  <div style={{ maxWidth: 460, margin: '0 auto', padding: 16 }}>
    {state === 'closed' ? <div style={{ padding: 16, minHeight: 600 }}><h2>Kalender</h2><p className="lp-hint">Tunnikaart on suletud — salvestus käib edasi.</p></div> : <LessonPanel item={item} student={student} viewer={viewer} today={today} history={[]} deviceCheck={deviceCheck}
      onClose={() => {}} onDone={async () => true} onEdit={() => {}} onCancelLesson={() => {}} onStartLive={() => {}} />}
    <ClassroomRecordingPill stop={() => {}} />
  </div>,
);
