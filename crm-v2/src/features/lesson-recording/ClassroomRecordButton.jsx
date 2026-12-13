// „● Salvesta tund klassis” on the teacher's lesson card (calendar LessonPanel, owner 2026-12-11): one button records
// the classroom lesson with this device's microphone; the time runs and „■ Lõpeta” closes the files. Staff only —
// nothing changes in the student's or the parent's views.
import { useEffect } from 'react';
import { Check, Mic, Square, TriangleAlert } from 'lucide-react';
import { Button } from '../../components/ui/index.js';
import { classroomRecorder } from './classroomRecorder.js';
import { classroomRecordingState, clock, useClassroomRecording, useElapsed } from './classroomRecordingState.js';
import './classroomRecording.css';

export default function ClassroomRecordButton({ item, student, user, recorder = classroomRecorder, store = classroomRecordingState }) {
  const state = useClassroomRecording(store);
  const elapsed = useElapsed(state.t0, state.status === 'recording');
  const mine = state.occurrenceId && state.occurrenceId === item?.occurrenceId;
  const busy = state.status === 'starting' || state.status === 'stopping';
  // while this card shows its own running recording the shell pill stays away (it would cover the card's buttons)
  const showing = Boolean(mine && state.status !== 'idle');
  useEffect(() => {
    if (!showing) return undefined;
    store.set({ cardShown: (store.get().cardShown || 0) + 1 });
    return () => store.set({ cardShown: Math.max(0, (store.get().cardShown || 0) - 1) });
  }, [showing, store]);

  if (!student?.id || !item) return null;
  const consent = student.recordingConsent === true;
  const start = () => recorder.start({
    student,
    lesson: { scheduleId: item.id, occurrenceDate: item.occurrenceDate, occurrenceId: item.occurrenceId, title: `${item.subject || student.subject || 'Tund'} · ${item.time || ''}`.trim() },
    user,
    subject: item.subject || student.subject || '',
  });

  if (state.status !== 'idle' && !mine) {
    return (
      <section className="crec" aria-label="Tunni salvestamine klassis">
        <p className="crec__note"><span className="crec__dot" aria-hidden="true" />Käib teise tunni salvestus{state.studentName ? ` (${state.studentName})` : ''}. Lõpeta see enne uut.</p>
        <Button variant="secondary" loading={state.status === 'stopping'} disabled={state.status !== 'recording'} onClick={() => recorder.stop()}><Square size={15} /> Lõpeta see salvestus</Button>
      </section>
    );
  }

  if (mine && state.status !== 'idle') {
    return (
      <section className="crec is-on" aria-label="Tunni salvestamine klassis" aria-live="polite">
        <div className="crec__row">
          <span className="crec__dot" aria-hidden="true" />
          <strong className="crec__time">{state.status === 'starting' ? 'Alustan…' : state.status === 'stopping' ? 'Lõpetan…' : `Salvestan klassis · ${clock(elapsed)}`}</strong>
          <Button className="crec__stop" loading={state.status === 'stopping'} disabled={state.status !== 'recording'} onClick={() => recorder.stop()}><Square size={15} /> Lõpeta</Button>
        </div>
        <p className="crec__meta">
          {state.awake === true ? 'Ekraan jääb sisse kuni lõpuni.' : state.awake === false ? <><TriangleAlert size={14} aria-hidden="true" /> Hoia ekraan sees — lukus ekraaniga võib salvestus katkeda.</> : ''}
          {state.pending ? ` · laen üles ${state.pending}` : ''}
        </p>
        <p className="crec__hint">Kaardi võid sulgeda — salvestus jätkub ja ekraani alla jääb „Salvestan klassis · ■ Lõpeta”.</p>
        {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
      </section>
    );
  }

  return (
    <section className="crec" aria-label="Tunni salvestamine klassis">
      <Button variant="secondary" className="crec__start" loading={busy} disabled={!consent} onClick={start}><span className="crec__dot is-idle" aria-hidden="true" /> Salvesta tund klassis</Button>
      {state.doneOccurrenceId && state.doneOccurrenceId === item.occurrenceId
        ? <p className="crec__done"><Check size={15} aria-hidden="true" /> Salvestatud. Tekst tuleb õpilase kaardile (Õppetöö → Tunnid), kui kooli Mac on selle teinud.</p>
        : <p className="crec__hint">{consent ? <><Mic size={14} aria-hidden="true" /> Salvestab selle seadme mikrofoniga. Õpilane ei pea midagi tegema.</> : 'Salvestamiseks on vaja õpilase nõusolekut — märgi see õpilase kaardil („Tunni salvestamine”).'}</p>}
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
    </section>
  );
}
