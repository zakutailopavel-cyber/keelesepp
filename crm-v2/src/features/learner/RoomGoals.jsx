import { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../../app/AuthContext.jsx';
import { learnerObservationsService } from '../../services/firebase/learnerObservations.js';
import FixRule from '../grammar-rules/FixRule.jsx';
import FixDiff from './FixDiff.jsx';
import HandoverLessonBox from './HandoverLessonBox.jsx';
import { AddForm, ConditionTicks } from './GoalsBlock.jsx';
import { addGoal } from './goalPractice.js';
import { HELP, HELP_LABEL, checkPatch, checkQuestion, goalsView, lessonMark, newObservation } from './observationModel.js';
import './profiil.css';

// The learner's goals inside the lesson room (review 2026-12-17, step 2; owner „Делай”): the teacher's side panel tab
// „Eesmärgid” and the „Tunni lõpp” drawer. What to check today and how (a question in a new situation), and one tap
// after it — alone / with a hint / still wrong / no chance — without leaving the room. `lesson` (the invitation id)
// makes the tap idempotent: a second tap or a resend changes this lesson's mark (observationModel.checkPatch).
// „＋ Tähelepanek” notes a new thing heard in the lesson, no recording needed. Staff only; the learner never sees it.
// A substitute does not read the learner's goals: the lesson's „Üleandmiskaart” (scheduleId + date of the invitation)
// stands in for them (docs/HANDOVER_CARD.md).
export default function RoomGoals({ studentId, lesson, service = learnerObservationsService, wordsService = null, end = false, scheduleId = '', date = '', handoverService = undefined }) {
  const user = useContext(AuthContext)?.user || null;
  const [list, setList] = useState(null);
  const [failed, setFailed] = useState(false);
  const [adding, setAdding] = useState(false);
  const [busy, setBusy] = useState('');
  const [conds, setConds] = useState({});
  const [mountedAt] = useState(() => Date.now());
  useEffect(() => {
    if (!studentId || !service) return undefined;
    try { return service.subscribeForStudent(studentId, setList, () => setFailed(true)); } catch { Promise.resolve().then(() => setFailed(true)); return undefined; }
  }, [service, studentId]);
  const view = useMemo(() => goalsView(list || [], { now: mountedAt }), [list, mountedAt]);
  if (!studentId) return <p className="vw-muted">Eesmärgid on individuaaltunnis.</p>;
  if (failed) return <>{scheduleId && date ? <HandoverLessonBox scheduleId={scheduleId} date={date} isSubstitute {...(handoverService ? { service: handoverService } : {})} /> : null}<p className="vw-muted">Õpilase eesmärke näevad kaardi õpetaja ja administraator.{scheduleId ? ' Asendustunnis on siin üleandmiskaart, kui see on kinnitatud.' : ''}</p></>;
  if (!list) return <p className="vw-muted">Laen eesmärke…</p>;

  const goals = [...view.goals, ...view.moreGoals];
  const extra = view.due.filter((o) => !o.goal);
  const shown = [...goals, ...extra];
  const mark = async (o, result) => {
    setBusy(`${o.id}:${result}`);
    try { await service.update(o.id, checkPatch(o, result, { user: user || {}, now: Date.now(), lesson, conditions: conds[o.id] || null })); } finally { setBusy(''); }
  };
  const add = async (form) => { await addGoal(service, newObservation({ ...form, studentId, user: user || {}, now: Date.now() }), { user: user || {}, ...(wordsService ? { wordsService } : {}) }); setAdding(false); };

  return (
    <section className="pf-goals pf-goals--room" aria-label="Eesmärgid">
      {end ? <p className="vw-muted">Kuidas läks täna? Üks puudutus eesmärgi kohta — järgmine kontroll arvutub ise.</p> : null}
      {shown.length ? <ul className="pf-goal-list">{shown.map((o) => {
        const today = lessonMark(o, lesson);
        return (
          <li key={o.id} className={`pf-goal${view.isDue(o) ? ' is-due' : ''}`}>
            <div className="pf-goal__head">
              {view.isDue(o) ? <span className="pf-chip is-due">Täna kontrolli</span> : null}
              {!o.goal ? <span className="pf-chip">Tähelepanek</span> : null}
            </div>
            <div className="pf-ex"><FixDiff said={o.said} correct={o.correct} /></div>
            {o.ruleId ? <FixRule ruleId={o.ruleId} /> : null}
            {!end ? <p className="pf-goal__q"><b>Küsi:</b> {checkQuestion(o)}</p> : null}
            <div className="pf-goal__checks" role="group" aria-label={`Tänane tulemus: ${o.correct || o.said}`}>
              {HELP.map((h) => <button key={h} type="button" aria-pressed={today?.result === h} className={`pf-obs-btn is-${h}${today?.result === h ? ' is-on' : ''}`}
                disabled={Boolean(busy)} onClick={() => mark(o, h)}>{today?.result === h ? '✓ ' : ''}{HELP_LABEL[h]}</button>)}
            </div>
            {view.isDue(o) ? <ConditionTicks value={conds[o.id] || { noModel: false, newSituation: false }} onChange={(v) => setConds((c) => ({ ...c, [o.id]: v }))} /> : null}
          </li>
        );
      })}</ul> : <p className="pf-goals__empty">Eesmärke pole. Lisa, mida tunnis kuulsid — see jääb õpilase profiili.</p>}
      {adding ? <AddForm onSave={add} onCancel={() => setAdding(false)} />
        : <button type="button" className="pf-obs-btn" onClick={() => setAdding(true)}>＋ Tähelepanek</button>}
    </section>
  );
}
