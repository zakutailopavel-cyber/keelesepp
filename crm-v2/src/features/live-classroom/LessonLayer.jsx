import { Suspense, useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, ClipboardPlus, EarOff, MoreHorizontal } from 'lucide-react';
import { homeworkService as defaultHomework } from '../../services/firebase/homework.js';
import { localDate } from '../../utils/localDate.js';
import { adoptSteps, clockLabel, goToStep, nextStep, startPlan } from './lessonPlan.js';
import { samePlan } from './teacherPlanSteps.js';
import { percent, TALK_TARGET } from './talkMeter.js';
import { assistantHints, markHomeworkTask, nowStep } from './liveLayers.js';
import { liveErrorKey } from './useLiveSpeech.js';
import LiveAudioButton from './LiveAudioButton.jsx';
import './liveLayers.css';

const inWeek = () => localDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));

/**
 * „Praegu” (Kiht 1): the step the lesson is at — what to say, what comes next, ◀ / „Edasi ▶”. The steps are the
 * lesson's own minute plan (teacherPlanSteps) or the room's default plan with its default lines (liveLayers.js). The
 * clock is the room's plan (useLessonPlan → liveLessonPlans, written exactly as „Tunniplaan” writes it).
 */
export function NowCard({ planState, teacherPlan = null, pickByHand = false, onMore, onEnd }) {
  const { plan, clock, save, now: nowMs, error } = planState;
  const same = Boolean(teacherPlan) && samePlan(plan.steps, teacherPlan.steps);
  const now = nowStep(plan, clock, same ? teacherPlan.details : {});
  const back = () => save(goToStep(plan, now.index - 1, nowMs || Date.now()));
  const forward = () => save(clock.started ? nextStep(plan, Date.now()) : startPlan(plan, Date.now()));
  // a plan built from the board's sheets (sheetLessonPlan.js) is never put over a running lesson by itself: one click
  // takes it, the clock runs on (a finished plan starts over)
  const fitToSheet = () => save(adoptSteps(plan, teacherPlan.steps, Date.now())
    || { ...plan, steps: teacherPlan.steps.map((step) => ({ ...step, spentMs: 0 })), current: 0, startedAt: '', stepStartedAt: '' });
  if (now.done || !now.step) {
    return <section className="ll-card ll-now is-done" aria-label="Praegu: plaan tehtud">
      <p className="ll-kicker">Praegu · plaan tehtud</p>
      <h3 className="ll-now__title">Kõik sammud on tehtud</h3>
      <p className="ll-muted">Tund kokku {clockLabel(clock.totalMs)}. Viimane samm: kokkuvõte ja kodutöö.</p>
      <button type="button" className="ll-btn is-primary ll-now__go" onClick={onEnd}>Lõpeta tund</button>
    </section>;
  }
  return <section className={`ll-card ll-now${now.over ? ' is-over' : ''}`} aria-label={`Praegu: ${now.step.label}`}>
    <header className="ll-now__head">
      <p className="ll-kicker">{clock.started ? 'Praegu' : 'Esimene samm'} · samm {now.index + 1} / {now.count}</p>
      <span className="ll-now__time" role="timer" aria-label={`Sammu aeg ${clockLabel(now.stepMs)} / ${now.step.minutes} min`}>{clockLabel(now.stepMs)} / {now.step.minutes}:00</span>
    </header>
    <h3 className="ll-now__title">{now.step.label}</h3>
    <div className="ll-now__bar" aria-hidden="true"><i style={{ width: `${Math.round(now.progress * 100)}%` }} /></div>
    {now.say ? <p className="ll-now__say"><b>Ütle:</b> „{now.say}”</p> : null}
    {now.do ? <p className={now.say ? 'll-muted' : 'll-now__say'}>{now.say ? null : <b>Tee: </b>}{now.do}</p> : null}
    {!now.say && !now.do ? <p className="ll-muted">Sellel sammul pole plaanis teksti.</p> : null}
    {pickByHand ? <p className="ll-muted" role="status">Esile tõstetud ülesandel pole plaanis kindlat sammu — vali samm noolega.</p> : null}
    {!clock.started && planState.waiting ? <p className="ll-muted" role="status">Kell käivitub, kui õpilane liitub.</p> : null}
    {teacherPlan?.fromSheet && !same ? <p className="ll-muted" role="status">Plaan ei vasta lehele ({teacherPlan.kind === 'speaking' ? 'suuline tund' : 'lehe etapid'}). <button type="button" className="ll-link" onClick={fitToSheet}>Kohanda plaan lehe järgi</button></p> : null}
    {teacherPlan && !teacherPlan.fromSheet && !same ? <p className="ll-muted">Toas on teine plaan. <button type="button" className="ll-link" onClick={() => onMore?.('now')}>Tunni minutiplaan →</button></p> : null}
    <p className="ll-muted ll-now__next">{now.following ? <>Järgmine: <b>{now.following.label}</b> · {now.following.minutes} min</> : 'Järgmine: tunni lõpp'}</p>
    <div className="ll-now__nav">
      <button type="button" className="ll-btn ll-now__back" aria-label="Eelmine samm" disabled={!clock.started || now.index === 0} onClick={back}><ChevronLeft size={18} aria-hidden="true" /></button>
      <button type="button" className="ll-btn is-primary ll-now__go" onClick={forward}>
        {!clock.started ? 'Alusta' : now.following ? 'Edasi' : 'Plaan tehtud'} <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
    {error ? <p className="lr-error" role="alert">{error}</p> : null}
  </section>;
}

/**
 * „Abiline” (Kiht 1): one concrete hint at a time (liveLayers.js assistantHints) — the teacher's „Viga” marks on the
 * sheet with the fix, error types the learner repeats in live speech („Otse kõne · võimalik viga”), tasks with wrong
 * answers, too little learner talk, the step's typical error. The hint on screen stays until the teacher presses
 * „Järgmine” (a new live error never pushes it away). „Lisa kodutöösse” of a sheet mark uses the same homework call as
 * the live text card; a live error's „✓ Vigade hulka” / „Lisa kodutöösse” are the live text card's own actions
 * (`liveActions`, useLiveErrorActions) — nothing is added without the teacher's click. ▶ plays the learner's own short
 * file of the shown error (`liveAudio` = useLiveLines().audioUrl).
 */
export function AssistantCard({ invitation, user, today, now, errors = [], talk, live = [], liveActions = null, liveAudio = null, listening = false, onMore, homework = defaultHomework, title = 'Abiline' }) {
  const [dismissed, setDismissed] = useState({});
  const [explain, setExplain] = useState('');
  const [busy, setBusy] = useState(false);
  const [given, setGiven] = useState({});
  const [note, setNote] = useState('');
  const [pinned, setPinned] = useState('');
  const hints = assistantHints({ today, now, errors, talk, live, dismissed });
  const idOf = (item) => item?.pin || item?.key || '';
  const index = Math.max(0, hints.findIndex((item) => idOf(item) === pinned));
  const hint = hints[index] || null;
  const shownId = idOf(hint);
  // the hint on screen is remembered (state adjusted while rendering, React's pattern for derived state)
  if (shownId && shownId !== pinned) setPinned(shownId);
  const later = () => {
    setExplain(''); setNote(''); setPinned('');
    setDismissed((current) => ({ ...current, [hint.key]: Date.now() }));
  };
  const toHomework = async () => {
    if (!hint || busy || typeof homework?.createFromLesson !== 'function') return;
    setBusy(true); setNote('');
    try {
      await homework.createFromLesson({ invitation, user, task: markHomeworkTask(hint.said), due: inWeek(), boardPage: null, worksheet: null, voice: false });
      setGiven((current) => ({ ...current, [hint.key]: true }));
    } catch (err) {
      setNote(err?.message || 'Ei õnnestunud. Proovi uuesti.');
    } finally { setBusy(false); }
  };
  const speech = hint?.kind === 'speech';
  const liveDone = speech ? liveActions?.done?.[liveErrorKey(hint.line, hint.error)] || {} : {};
  const liveBusy = Boolean(liveActions?.busy);
  const canExplain = speech ? hint.examples?.length > 0 : hint?.kind === 'mark' && Boolean(hint.why);
  return <section className="ll-card ll-assist" aria-label="Abiline">
    <header className="ll-assist__head">
      <p className="ll-kicker">{title}</p>
      <span className={`ll-assist__status${listening ? ' is-on' : ''}`}><i aria-hidden="true" />{listening ? 'Kuulab' : 'Vaatab lehte'}</span>
    </header>
    {hint ? <div className={`ll-hint${speech ? ' is-speech' : ''}`} role="status">
      <p className="ll-hint__where">
        {/* the source: live speech gets its chip; a sheet hint says „Lehel · …” itself */}
        {speech ? <span className="ll-hint__src is-speech">otse kõne</span> : null}
        {hint.where}{hints.length > 1 ? <span> · {index + 1} / {hints.length}</span> : null}
      </p>
      {speech ? <p className="ll-hint__title">{hint.title}<LiveAudioButton line={hint.line} audioUrl={liveAudio} /></p> : null}
      {(hint.kind === 'mark' || speech) && (hint.said || hint.fix) ? <p className="ll-hint__fix">{hint.said ? <s>{hint.said}</s> : null}{hint.fix ? <>{hint.said ? ' → ' : '+ '}<b>{hint.fix}</b></> : null}</p> : null}
      {hint.text ? <p className="ll-hint__text">{hint.text}</p> : null}
      {explain === hint.key && hint.kind === 'mark' ? <p className="ll-hint__text">{hint.why}</p> : null}
      {explain === hint.key && speech ? <ul className="ll-hint__examples">
        {hint.examples.map((example, i) => <li key={i}>Õige lause: „{example.right}”</li>)}
      </ul> : null}
      <div className="ll-hint__actions">
        {canExplain ? <button type="button" className="ll-btn" aria-pressed={explain === hint.key} onClick={() => setExplain(explain === hint.key ? '' : hint.key)}>Selgita</button> : null}
        {hint.kind === 'mark' ? <button type="button" className="ll-btn is-primary" disabled={busy || given[hint.key]} onClick={toHomework}><ClipboardPlus size={14} aria-hidden="true" /> {given[hint.key] ? 'Kodutöös' : 'Lisa kodutöösse'}</button> : null}
        {speech && liveActions ? <>
          <button type="button" className="ll-btn" disabled={liveBusy || liveDone.mark} onClick={() => liveActions.act(hint.line, hint.error, 'mark')}><Check size={14} aria-hidden="true" /> {liveDone.mark ? 'Vigade hulgas' : 'Vigade hulka'}</button>
          <button type="button" className="ll-btn" disabled={liveBusy || liveDone.homework} onClick={() => liveActions.act(hint.line, hint.error, 'homework')}><ClipboardPlus size={14} aria-hidden="true" /> {liveDone.homework ? 'Kodutöös' : 'Lisa kodutöösse'}</button>
          <button type="button" className="ll-btn" title="Õpilane ütles õigesti, masin kuulis valesti" disabled={liveBusy || liveDone.misheard} onClick={() => liveActions.act(hint.line, hint.error, 'misheard')}><EarOff size={14} aria-hidden="true" /> {liveDone.misheard ? 'Märgitud' : 'Valesti kuuldud'}</button>
        </> : null}
        {hint.kind === 'task' ? <button type="button" className="ll-btn" onClick={() => onMore?.('rules')}>Kõik vead</button> : null}
        <button type="button" className={`ll-btn${speech ? ' is-primary' : ''}`} onClick={later}>{hints.length > 1 ? 'Järgmine' : 'Hiljem'}</button>
      </div>
      {note ? <p className="lr-error" role="alert">{note}</p> : null}
      {speech && liveActions?.note ? <p className="lr-error" role="alert">{liveActions.note}</p> : null}
    </div> : <p className="ll-muted">Praegu pole midagi teha. Kui märgid lehel vea („Viga”), õpilane eksib ülesandes või kordab rääkides sama viga, tuleb vihje siia.</p>}
  </section>;
}

/** Kiht 1 bottom line: the learner's share of the talk time (sound level, not words) and today's mistakes on the sheet. */
export function TalkCard({ talk, today }) {
  const share = talk?.share ?? null;
  const low = share !== null && share < TALK_TARGET;
  return <section className="ll-card ll-talk" aria-label="Kõneaeg">
    <p className="ll-talk__row"><span>Õpilane räägib</span><b className={low ? 'is-low' : ''}>{percent(share)}</b></p>
    <div className="ll-talk__bar" aria-hidden="true"><i style={{ width: `${share === null ? 0 : Math.round(share * 100)}%` }} /><s style={{ left: `${TALK_TARGET * 100}%` }} /></div>
    <p className="ll-muted">Täna lehel {today?.count || 0} {today?.count === 1 ? 'viga' : 'viga'} · eesmärk: õpilane räägib vähemalt {Math.round(TALK_TARGET * 100)} %</p>
  </section>;
}

/**
 * Kiht 1 „Tund” in the teacher's side panel (under the live text card that TeacherSidePanel puts on top): „Praegu”,
 * „Abiline”, `goals` („Tunni eesmärgid” of the sheet on the board, LessonGoalsCard — no longer under the sheet) and the
 * talk share. `onMore(tab)` opens a tool of Kiht 2; `onEnd` opens Kiht 3.
 */
export default function LessonLayer({ planState, teacherPlan, pickByHand, today, talk, live = [], liveActions = null, liveAudio = null, listening, invitation, user, homework, goals = null, onMore, onEnd, assistTitle = 'Abiline' }) {
  const same = Boolean(teacherPlan) && samePlan(planState.plan.steps, teacherPlan.steps);
  const now = useMemo(() => nowStep(planState.plan, planState.clock, same ? teacherPlan.details : {}), [planState.plan, planState.clock, same, teacherPlan]);
  return <div className="ll-layer">
    <NowCard planState={planState} teacherPlan={teacherPlan} pickByHand={pickByHand} onMore={onMore} onEnd={onEnd} />
    <AssistantCard invitation={invitation} user={user} today={today} now={now} errors={same ? teacherPlan.errors : []} talk={talk} live={live} liveActions={liveActions} liveAudio={liveAudio} listening={listening} onMore={onMore} title={assistTitle} {...(homework ? { homework } : {})} />
    {goals ? <Suspense fallback={null}>{goals}</Suspense> : null}
    <TalkCard talk={talk} today={today} />
    <button type="button" className="ll-more" onClick={() => onMore?.('')}><MoreHorizontal size={16} aria-hidden="true" /> Sõnad, vead, plaan, kodutöö, eesmärgid</button>
  </div>;
}
