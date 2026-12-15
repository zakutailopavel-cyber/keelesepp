// The shell's „Salvestan klassis · 12:34 ■” pill (owner 2026-12-11): visible on every CRM page while a classroom
// recording of this tab runs, so closing the lesson card never hides it. Reads only the tiny state module; the
// recorder itself is loaded already when something is being recorded.
import { Square } from 'lucide-react';
import { clock, useClassroomRecording, useElapsed } from './classroomRecordingState.js';
import './classroomRecording.css';

export default function ClassroomRecordingPill({ store, stop }) {
  const state = useClassroomRecording(store);
  const elapsed = useElapsed(state.t0, state.status === 'recording');
  if (state.status !== 'recording' && state.status !== 'stopping') return null;
  // the lesson card of this recording is open and shows the same: no second control over its buttons
  if (state.cardShown > 0) return null;
  const end = stop || (() => import('./classroomRecorder.js').then((m) => m.classroomRecorder.stop()));
  return (
    <div className="crec-pill" role="status" aria-live="polite">
      <span className="crec__dot" aria-hidden="true" />
      <span className="crec-pill__text">{state.status === 'stopping' ? 'Lõpetan…' : `${state.mode === 'meet' ? 'Salvestan Meet-tundi' : 'Salvestan klassis'} · ${clock(elapsed)}`}{state.studentName ? <small>{state.studentName}</small> : null}</span>
      {state.error ? <span className="crec-pill__err" role="alert">{state.error}</span> : null}
      <button type="button" className="crec-pill__stop" disabled={state.status !== 'recording'} onClick={end}><Square size={13} aria-hidden="true" /> Lõpeta</button>
    </div>
  );
}
