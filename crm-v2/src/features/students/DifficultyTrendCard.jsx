import { Check, TrendingDown, TrendingUp } from 'lucide-react';
import { Card } from '../../components/ui/index.js';
import { difficultyEvidence, difficultyTrend } from '../calendar/lessonDifficulty.js';
import './difficultyTrend.css';

/**
 * „Raskused · viimased 8 tundi” (owner 2026-12-13, mockup markimine-makett.png screen 3): in how many of the learner's
 * last marked lessons the teacher tapped each „Mis oli raske?” chip, whether it gets rarer, and what the system saw on
 * the same topic (Harjuta answers, the recorded lessons' errors). Staff only: it sits in „Kokkuvõte”, which families
 * never open.
 *   lessons     the learner's lesson records        grammar   users.practice.grammar | null
 *   recordings  his recorded lessons („Pole viga” applied)
 */
export default function DifficultyTrendCard({ lessons = [], grammar = null, recordings = [], studentId = '' }) {
  const trend = difficultyTrend(lessons, studentId ? { studentId } : {});
  if (!trend.total) return null;
  return <Card className="dtrend" aria-label="Raskused">
    <h3 className="dtrend__title">Raskused · {trend.total === 1 ? 'viimane tund' : `viimased ${trend.total} tundi`}</h3>
    {trend.rows.length ? <ul className="dtrend__rows">{trend.rows.map((row) => {
      const seen = difficultyEvidence(row.key, { grammar, recordings });
      const extra = [seen.pct !== null ? `Harjuta: ${seen.pct} % õigesti (${seen.asked} vastust)` : '', seen.errors ? `salvestustes ${seen.errors} viga` : ''].filter(Boolean).join(' · ');
      return <li key={row.key}>
        <span className="dtrend__name">{row.label}</span>
        <span className="dtrend__bar" aria-hidden="true"><i style={{ width: `${row.pct}%` }} /></span>
        <span className="dtrend__count">{row.count} / {row.total}
          {row.solved ? <Check size={15} aria-label="viimastes tundides enam mitte" /> : row.trend === 'down' ? <TrendingDown size={15} aria-label="jääb harvemaks" /> : row.trend === 'up' ? <TrendingUp size={15} aria-label="sageneb" /> : null}</span>
        {extra ? <small>{extra}</small> : null}
      </li>;
    })}</ul> : <p className="form-hint">Viimastes tundides ei märkinud õpetaja ühtegi raskust.</p>}
    <p className="form-hint dtrend__note">Õpetaja märgib tunni märkimisel „Mis oli raske?”. Õpilase Harjuta kordab neid teemasid; õpilane ja vanem seda kaarti ei näe.</p>
  </Card>;
}
