import { Check } from 'lucide-react';
import './weekDots.css';

/**
 * The week as seven circles, Monday first (practice/progress.js weekOf): a tick on a learning day, a ring on today.
 * `fresh` marks today's tick as just earned (the end of the day in „Harjuta”). Owner 2026-11-28: the goal is 5 days of 7.
 */
export default function WeekDots({ week, fresh = false }) {
  const label = `See nädal: ${week.done} päeva ${week.goal}-st`;
  return <ol className="wk" aria-label={label}>
    {week.days.map((day) => <li key={day.date} className={`${day.done ? 'is-done' : ''} ${day.today ? 'is-today' : ''} ${fresh && day.today && day.done ? 'is-fresh' : ''}`}>
      <span className="wk__dot" role="img" aria-label={`${day.name}: ${day.done ? 'harjutatud' : day.today ? 'täna' : day.future ? 'ees' : 'vahele jäänud'}`}>{day.done ? <Check size={18} strokeWidth={3} aria-hidden="true" /> : null}</span>
      <small aria-hidden="true">{day.letter}</small>
    </li>)}
  </ol>;
}
