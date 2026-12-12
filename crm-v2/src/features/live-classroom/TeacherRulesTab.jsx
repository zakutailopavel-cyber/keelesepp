import { useMemo } from 'react';
import LessonHints from './LessonHints.jsx';
import { todayMistakes } from './todayMistakes.js';

// „Reeglid” in the teacher's side panel: the learner's mistakes in this lesson (todayMistakes.js), then the error topics
// of the earlier analysed lessons („Täna harjutada”, LessonHints) — before 2026-12-12 a box over the board.
export default function TeacherRulesTab({ invitation, sheets = [], lessons = [], loading = false, onWarmup }) {
  const today = useMemo(() => todayMistakes(sheets), [sheets]);
  return <>
    <section className="lr-tpanel-sec" aria-label="Õpilase vead täna">
      <h3>Õpilase vead täna</h3>
      {today.count ? <ul className="lr-tpanel-list">
        {today.marks.map((mark) => <li key={mark.key}>
          <span><s>{mark.said}</s>{mark.corrected ? <> → <b className="is-fix">{mark.corrected}</b></> : null}</span>
          {mark.why ? <small>{mark.why}</small> : null}
          <small>{mark.sheet} · sinu märge</small>
        </li>)}
        {today.tasks.map((task) => <li key={task.key}>
          <span><b>{task.num ? `${task.num}. ` : ''}{task.title || 'Ülesanne'}</b> — {task.wrong} viga</span>
          <small>{task.sheet}</small>
        </li>)}
      </ul> : <p className="lr-tpanel-muted">Selles tunnis pole veel vigu. Märgi viga lehel topeltklõpsuga („Viga”) — see tuleb siia.</p>}
    </section>
    <section className="lr-tpanel-sec" aria-label="Varasematest tundidest">
      <h3>Varasematest tundidest</h3>
      {loading ? <p className="lr-tpanel-muted">Laen…</p> : <LessonHints invitation={invitation} lessons={lessons} onWarmup={onWarmup} alwaysOpen />}
      {!loading && !lessons.length ? <p className="lr-tpanel-muted">Analüüsitud tunde veel pole.</p> : null}
    </section>
  </>;
}
