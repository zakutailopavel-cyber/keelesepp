import { useState } from 'react';
import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { clockLabel, goToStep, nextStep, startPlan, stepState } from './lessonPlan.js';
import { samePlan, scheduleState } from './teacherPlanSteps.js';
import './nowPanel.css';

// „Tund praegu” (owner OK on mockup 1, 2026-12-17): the teacher's private card of the step the lesson is at — what to
// do, what to say, what to wait for — with the step's timer, „Valmis → …” and what comes next. The steps and minutes are
// the lesson's own minute plan (teacherPlanSteps.js); the clock is the room's plan (useLessonPlan, liveLessonPlans).
// Staff only: it is rendered in the teacher's side panel / plan drawer, never in the learner's view.

const ROWS = [['do', 'Tee'], ['say', 'Ütle'], ['wait', 'Oota'], ['then', 'Siis']];
const short = (value, max = 110) => (value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value);

/**
 * `planState` from useLessonPlan; `teacherPlan` from teacherPlanSteps (non-null — the tab is shown only then);
 * `pickByHand` (useFollowFocus): the highlighted task has no step of its own → a small „Vali samm käsitsi” hint.
 */
export default function NowPanel({ planState, teacherPlan, pickByHand = false }) {
  const { plan, clock, save, now, error } = planState;
  const [open, setOpen] = useState('');
  const same = samePlan(plan.steps, teacherPlan.steps);
  const details = same ? teacherPlan.details : {};
  const steps = plan.steps;
  const index = clock.started ? clock.index : 0;
  const step = clock.done ? null : steps[index] || null;
  const detail = (step && details[step.id]) || {};
  const following = steps[index + 1] || null;
  const followingDetail = (following && details[following.id]) || {};
  const { totalMin, behindMin } = scheduleState(steps, clock);
  const plannedMin = Math.round(clock.plannedTotalMs / 60_000);
  const stepMs = clock.started ? clock.stepMs : 0;
  const plannedMs = step ? step.minutes * 60_000 : 0;
  const errors = detail.error ? [detail.error] : teacherPlan.errors;
  const toggle = (name) => setOpen((current) => (current === name ? '' : name));
  const advance = () => { setOpen(''); save(nextStep(plan, Date.now())); };
  const adopt = async () => {
    if (clock.started && !(await askConfirm('Võtta tunni minutiplaan? Kell alustab otsast.'))) return;
    save({ ...plan, steps: teacherPlan.steps.map((item) => ({ ...item, spentMs: 0 })), current: 0, startedAt: '', stepStartedAt: '' });
  };

  return <div className="lr-now" aria-label="Tund praegu">
    {!same ? <div className="lr-now__notice" role="status">
      <span>Toas on teine plaan ({steps.length} sammu). Tunni minutiplaanis on {teacherPlan.steps.length} sammu.</span>
      <button type="button" className="lr-text-btn is-primary" onClick={adopt}>Kasuta tunni minutiplaani</button>
    </div> : null}

    <ol className="lr-now__strip" aria-label="Tunni sammud">
      {steps.map((item, i) => {
        const state = stepState(plan, clock, i) || (!clock.started && i === index ? 'now' : '');
        return <li key={item.id} className={state ? `is-${state}` : ''} style={{ flexGrow: item.minutes }}>
          <button type="button" disabled={!clock.started || (i === index && !clock.done)} title={`${item.label} · ${item.minutes} min${state === 'skipped' ? ' · vahele jäetud' : ''}`}
            aria-label={`${item.label}, ${item.minutes} min${state === 'now' ? ' (praegu)' : state === 'skipped' ? ' (vahele jäetud)' : ''}`} onClick={() => { setOpen(''); save(goToStep(plan, i, now)); }}>
            {item.label}
          </button>
        </li>;
      })}
    </ol>
    <p className="lr-now__meta">
      <span>{clock.done ? 'Plaan tehtud' : `Samm ${index + 1} / ${steps.length}`}{clock.started ? ` · tunnis ${totalMin} min` : ''}</span>
      <span>Plaanis {plannedMin} min{clock.started && !clock.done ? <> · {behindMin ? <b className="is-late">{behindMin} min maas</b> : <b className="is-ok">graafikus</b>}</> : null}</span>
    </p>
    {teacherPlan.scaled && same ? <p className="lr-now__muted">Tunni plaan on {teacherPlan.planMinutes} min, tund {teacherPlan.lessonMinutes} min — sammude minutid on tunni pikkusega kooskõlas.</p> : null}

    {step ? <section className={`lr-now__card ${clock.over ? 'is-over' : ''}`} aria-label={`Praegu: ${step.label}`}>
      <header className="lr-now__head">
        <div>
          <small>{clock.started ? 'Praegu' : 'Esimene samm'} · samm {index + 1}</small>
          <h3>{step.label}</h3>
        </div>
        <p className="lr-now__time" role="timer" aria-label={`Sammu aeg ${clockLabel(stepMs)} / ${step.minutes} min`}>{clockLabel(stepMs)}<span> / {step.minutes}:00</span></p>
      </header>
      <div className="lr-now__bar" aria-hidden="true"><i style={{ width: `${Math.min(100, plannedMs ? (stepMs / plannedMs) * 100 : 0)}%` }} /></div>
      {ROWS.some(([key]) => detail[key]) ? <dl className="lr-now__rows">
        {ROWS.filter(([key]) => detail[key]).map(([key, label]) => <div key={key} className={`lr-now__row is-${key}`}>
          <dt>{label}</dt><dd>{key === 'say' ? `«${detail[key]}»` : detail[key]}</dd>
        </div>)}
      </dl> : <p className="lr-now__muted lr-now__pad">Sellel sammul pole tunni plaanis teksti.</p>}
    </section> : <section className="lr-now__card is-done"><header className="lr-now__head"><div><small>Valmis</small><h3>Kõik sammud on tehtud</h3></div></header>
      <p className="lr-now__muted lr-now__pad">Tund kokku {clockLabel(clock.totalMs)}. „Lõpeta tund” saadab kokkuvõtte ja kodutöö.</p></section>}

    {step && (detail.silent?.length || errors.length) ? <div className="lr-now__aids">
      {detail.silent?.length ? <button type="button" className={`lr-now__aid ${open === 'silent' ? 'is-open' : ''}`} aria-expanded={open === 'silent'} onClick={() => toggle('silent')}>Õpilane vaikib</button> : null}
      {errors.length ? <button type="button" className={`lr-now__aid ${open === 'errors' ? 'is-open' : ''}`} aria-expanded={open === 'errors'} onClick={() => toggle('errors')}>{detail.error ? 'Tüüpviga' : 'Tunni tüüpvead'}</button> : null}
    </div> : null}

    {step && pickByHand ? <p className="lr-now__muted lr-now__pad" role="status">Esile tõstetud ülesandel pole plaanis kindlat sammu. Vali samm käsitsi.</p> : null}
    {step && !clock.started && planState.waiting ? <p className="lr-now__muted lr-now__wait-hint" role="status">Kell käivitub, kui õpilane liitub.</p> : null}
    {step ? <button type="button" className="lr-now__go" onClick={clock.started ? advance : () => save(startPlan(plan, Date.now()))}>
      {!clock.started ? `Alusta tundi · ${step.label} (${step.minutes} min)` : following ? `Valmis → ${following.label} (${following.minutes} min)` : 'Valmis → plaan tehtud'}
    </button> : null}

    {open === 'silent' && detail.silent?.length ? <section className="lr-now__box" aria-label="Õpilane vaikib">
      <h4>Õpilane vaikib — küsi lihtsamalt</h4>
      <p className="lr-now__wait">Oota kõigepealt 5 sekundit. Paus on normaalne.</p>
      <ol>{detail.silent.map((item, i) => <li key={i}>{item}</li>)}</ol>
    </section> : null}
    {open === 'errors' && errors.length ? <section className="lr-now__box is-soft" aria-label="Tüüpvead">
      <h4>{detail.error ? 'Sage viga sellel sammul' : 'Tunni tüüpvead'}</h4>
      <ul>{errors.map((item, i) => <li key={i}>{item}</li>)}</ul>
    </section> : null}

    {following && step ? <section className="lr-now__next" aria-label="Järgmisena">
      <small>Järgmisena</small>
      <p><b>{following.label}</b>{followingDetail.do ? ` · ${short(followingDetail.do)}` : ''} · {following.minutes} min</p>
    </section> : null}
    {teacherPlan.short && step ? <p className="lr-now__short"><b>Aega jääb vähe?</b> {teacherPlan.short}</p> : null}
    <p className="lr-now__private">Ainult õpetajale — õpilane seda ei näe.</p>
    {error ? <p className="lr-error" role="alert">{error}</p> : null}
  </div>;
}
