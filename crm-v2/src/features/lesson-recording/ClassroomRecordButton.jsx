// „● Salvesta tund klassis” on the teacher's lesson card (calendar LessonPanel, owner 2026-12-11): one button records
// the classroom lesson with this device's microphone; the time runs and „■ Lõpeta” closes the files. Staff only —
// nothing changes in the student's or the parent's views.
import { useEffect } from 'react';
import { Check, Mic, Square, TriangleAlert } from 'lucide-react';
import { Button } from '../../components/ui/index.js';
import { canRecordMeet, classroomRecorder } from './classroomRecorder.js';
import { classroomRecordingState, clock, useClassroomRecording, useElapsed } from './classroomRecordingState.js';
import './classroomRecording.css';
import { recordingAllowed } from './consentModel.js';

// „Salvesta Meet-tund” (owner 2026-12-15): the second button records a lesson held in Google Meet — own microphone +
// the Meet tab's sound, shown only where the browser can share a tab's sound (Chrome / Edge on a computer)
function Meter({ label, value }) {
  const pct = Math.round(Math.max(0, Math.min(1, value || 0)) * 100);
  return <span className="crec__meter"><b>{label}</b><span className="crec__bar" role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><span style={{ width: `${pct}%` }} /></span></span>;
}

export default function ClassroomRecordButton({ item, student, user, recorder = classroomRecorder, store = classroomRecordingState, meetSupported = canRecordMeet() }) {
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
  const consent = recordingAllowed(student);
  const args = () => ({
    student,
    lesson: { scheduleId: item.id, occurrenceDate: item.occurrenceDate, occurrenceId: item.occurrenceId, title: `${item.subject || student.subject || 'Tund'} · ${item.time || ''}`.trim() },
    user,
    subject: item.subject || student.subject || '',
  });
  const start = () => recorder.start(args());
  // straight from the click: the browser's share dialog needs the gesture
  const startMeet = () => recorder.startMeet(args());
  const meet = state.mode === 'meet';
  const label = meet ? 'Salvestan Meet-tundi' : 'Salvestan klassis';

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
          <strong className="crec__time">{state.status === 'starting' ? (meet ? 'Vali Meeti vaheleht…' : 'Alustan…') : state.status === 'stopping' ? 'Lõpetan…' : `${label} · ${clock(elapsed)}`}</strong>
          <Button className="crec__stop" loading={state.status === 'stopping'} disabled={!(state.status === 'recording' || (meet && state.status === 'starting'))} onClick={() => recorder.stop()}><Square size={15} /> {meet && state.status === 'starting' ? 'Katkesta' : 'Lõpeta'}</Button>
        </div>
        {meet && state.status === 'recording' && state.levels ? (
          <div className="crec__meters">
            <Meter label="Sina (mikrofon)" value={state.levels.teacher} />
            <Meter label="Õpilane (Meet)" value={state.levels.student} />
          </div>
        ) : null}
        {meet && state.status === 'recording' && state.studentQuiet ? <p className="crec__warn" role="status"><TriangleAlert size={14} aria-hidden="true" /> Meetist ei tule heli. Kas valisid Meeti vahelehe ja „Jaga ka vahelehe heli”? Kui ei, vajuta „Lõpeta” ja alusta uuesti.</p> : null}
        <p className="crec__meta">
          {state.awake === true ? 'Ekraan jääb sisse kuni lõpuni.' : state.awake === false ? <><TriangleAlert size={14} aria-hidden="true" /> Hoia ekraan sees — lukus ekraaniga võib salvestus katkeda.</> : ''}
          {state.pending ? ` · laen üles ${state.pending}` : ''}
        </p>
        <p className="crec__hint">Kaardi võid sulgeda — salvestus jätkub ja ekraani alla jääb „{label} · ■ Lõpeta”.{meet ? ' Meeti aken ja tund jätkuvad nagu tavaliselt.' : ''}</p>
        {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
      </section>
    );
  }

  return (
    <section className="crec" aria-label="Tunni salvestamine klassis">
      <Button variant="secondary" className="crec__start" loading={busy} disabled={!consent} onClick={start}><span className="crec__dot is-idle" aria-hidden="true" /> Salvesta tund klassis</Button>
      {meetSupported ? <Button className="crec__start crec__start--meet" loading={busy} disabled={!consent} onClick={startMeet}><span className="crec__dot is-idle" aria-hidden="true" /> Salvesta Meet-tund</Button> : null}
      {state.doneOccurrenceId && state.doneOccurrenceId === item.occurrenceId
        ? <p className="crec__done"><Check size={15} aria-hidden="true" /> Salvestatud. Tekst tuleb õpilase kaardile (Õppetöö → Tunnid), kui kooli Mac on selle teinud.</p>
        : <p className="crec__hint">{consent ? <><Mic size={14} aria-hidden="true" /> Klassis: selle seadme mikrofon.{meetSupported ? ' Meet: sinu mikrofon + Meeti vahelehe heli — vali Chrome’i aknas Meeti vaheleht ja märgi „Jaga ka vahelehe heli”.' : ''} Õpilane ei pea midagi tegema.</> : 'Selle õpilase tunde ei salvestata (kaardil „Ei salvesta”). Muuda seda õpilase kaardil nupu „Muuda” all.'}</p>}
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
    </section>
  );
}
