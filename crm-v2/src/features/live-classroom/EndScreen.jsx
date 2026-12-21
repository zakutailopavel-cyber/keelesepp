import { Suspense } from 'react';
import { ArrowLeft, Plus } from 'lucide-react';
import { LoadingState } from '../../components/ui/index.js';
import RoomPartBoundary from './RoomPartBoundary.jsx';
import { AttendanceList } from './LessonPlanPanel.jsx';
import { doneSteps } from './liveLayers.js';
import { percent } from './talkMeter.js';
import './liveLayers.css';

const STATE_LABEL = { done: 'tehtud', now: 'praegu', skipped: 'vahele jäetud', ahead: 'tegemata' };

/**
 * Kiht 3 „Lõpeta tund” (owner OK on the mockup 2026-12-20): ending the lesson on one screen over the room — what was
 * done (the plan's steps, talk share, today's mistakes), homework, marking (attendance + note + the calendar mark).
 * `renderEnd(columns)` gives the existing LessonEndPanel; this screen only lays it out (its `columns`) — nothing about how the
 * summary, homework, attendance or the calendar mark is saved changes.
 */
export default function EndScreen({ planState, participants, startMs, talk, today, summary = '', onBack, onHomework, renderEnd }) {
  const { plan, clock } = planState;
  const steps = doneSteps(plan, clock);
  const done = <div className="le-done">
    <ol className="le-steps">{steps.map((step) => <li key={step.id} className={`is-${step.state}`}>
      <span>{step.label}</span><small>{step.spentMin ? `${step.spentMin} / ` : ''}{step.minutes} min · {STATE_LABEL[step.state]}</small>
    </li>)}</ol>
    {/* `summary`: the group room's own line (no single learner's talk share or mistakes) */}
    <p className="vw-muted">Tund kestis {clock.started ? `${Math.round(clock.totalMs / 60_000)} min` : '—'} · {summary || <>õpilane rääkis {percent(talk?.share ?? null)} · lehel {today?.count || 0} viga</>}</p>
  </div>;
  const homework = <button type="button" className="vw-btn le-add" onClick={onHomework}><Plus size={15} aria-hidden="true" /> Anna kodutöö</button>;
  const mark = <><h3 className="vw-heading">Kohalolu</h3><AttendanceList planState={planState} participants={participants} startMs={startMs} /></>;
  return <section className="le-screen" role="region" aria-label="Tunni lõpp">
    <header className="le-screen__head">
      <button type="button" className="ll-btn" onClick={onBack}><ArrowLeft size={16} aria-hidden="true" /> Tagasi tundi</button>
      <h2>Lõpeta tund</h2>
      <p className="ll-muted">Kontrolli ja kinnita — üks ekraan.</p>
    </header>
    <div className="le-screen__body">
      <RoomPartBoundary label="Tunni lõppu"><Suspense fallback={<LoadingState label="Laen…" />}>{renderEnd({ done, homework, mark })}</Suspense></RoomPartBoundary>
    </div>
  </section>;
}
