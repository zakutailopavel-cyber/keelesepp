import { Card } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { levelMeasurementsService } from '../../services/firebase/levelMeasurements.js';
import { learnerPhrase, monthName, pointLabel } from './levelMeasurement.js';
import './levelMeasurement.css';

const COLOUR = { g: 'roheline', y: 'kollane', r: 'punane' };

/**
 * „Sinu areng” in the learner's „Minu areng” (owner 2026-11-29): the measurements as traffic lights and one sentence,
 * no numbers. It reads only `levelSignals` — colours and months — so the points never reach the learner's browser.
 * `subject` = the subject chosen in the switcher ('' = all). Nothing is shown before the first measurement.
 */
export default function LearnerGrowthCard({ studentIds = [], subject = '', service = levelMeasurementsService }) {
  const ids = studentIds.filter(Boolean).join('|');
  const state = useAsyncData(() => (ids ? service.listSignals(ids.split('|')).catch(() => []) : Promise.resolve([])), [service, ids]);
  const signals = (state.data || []).filter((signal) => signal.points.some((point) => point.light) && (!subject || signal.subject === subject));
  if (!signals.length) return null;
  const many = new Set(signals.map((signal) => signal.subject)).size > 1;
  return <>{signals.map((signal) => <Card key={signal.id} className="lm-learner" aria-label={`Sinu areng${many ? `: ${signal.subject}` : ''}`}>
    <div>
      <h2>Sinu areng{many ? ` · ${signal.subject}` : ''}</h2>
      <p>{learnerPhrase(signal.points)}</p>
    </div>
    <ul className="lm-lights" aria-label="Tasememõõdud">
      {signal.points.map((point) => <li key={point.point} aria-label={point.light ? `${monthName(point.month) || pointLabel(point.point)}: ${COLOUR[point.light]}` : `${pointLabel(point.point)}: veel ees`}>
        <i className={`lm-light ${point.light ? `is-${point.light}` : 'is-none'}`} aria-hidden="true" />
        {point.light ? monthName(point.month) || pointLabel(point.point).toLowerCase() : pointLabel(point.point).toLowerCase()}
      </li>)}
    </ul>
  </Card>)}</>;
}
