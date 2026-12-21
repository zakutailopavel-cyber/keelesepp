import { useMemo } from 'react';
import { lessonGoalRows } from './lessonGoals.js';

/**
 * „Tunni eesmärgid” (Kiht 1 of the teacher's panel, owner OK on the mockup 2026-12-20): the lesson goals of the sheet
 * on the board with the learner's progress — they used to lie under the sheet (LiveWorksheetView „Tunni eesmärgid
 * praegu”) and are no longer on the sheet in the live room. Loaded lazily: it needs every worksheet block's check.
 */
export default function LessonGoalsCard({ sheet }) {
  const doc = sheet?.worksheetDoc || null;
  const answers = sheet?.answers;
  const rows = useMemo(() => (doc ? lessonGoalRows(doc, answers) : []), [doc, answers]);
  if (!rows.length) return null;
  const title = doc.meta?.title || sheet.title || '';
  return <section className="ll-card ll-goals" aria-label="Tunni eesmärgid">
    <p className="ll-kicker">Tunni eesmärgid{title ? <span className="ll-goals__sheet"> · {title}</span> : null}</p>
    <ul className="ll-goals__list">
      {rows.map((row) => <li key={row.id} className={row.state}><i aria-hidden="true" /><span title={row.label}>{row.label}</span><b>{row.value}</b></li>)}
    </ul>
  </section>;
}
