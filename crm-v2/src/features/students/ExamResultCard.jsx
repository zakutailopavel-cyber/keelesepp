import { Badge } from '../../components/ui/index.js';
import { examGroups, examWorks, partPct, pointsText, ruleText } from '../homework/examResult.js';

// „Eksami tulemus” (owner 2026-12-25, docs/EXAM_RESULT.md): the parts of one mock exam (one lesson's sheets given
// together) on the student card „Tööd” — per part points / max and %, the total, and „Ootab hindamist” while a writing
// part is not marked. Staff only: the student card is a staff screen; no learner or parent screen shows these numbers.

const STATE = {
  missing: { label: 'Esitamata', tone: 'neutral' },
  pending: { label: 'Ootab hindamist', tone: 'info' },
  none: { label: 'Ei arvestata', tone: 'neutral' },
};
const dateText = (day) => (day ? day.split('-').reverse().join('.') : '');

function PartRow({ part, onOpen }) {
  const percent = partPct(part);
  const state = part.state === 'scored' ? { label: part.rubric ? 'Hinnatud' : part.reviewed ? 'Kontrollitud' : 'Ootab kontrolli', tone: part.rubric || part.reviewed ? 'success' : 'neutral' } : STATE[part.state];
  return (
    <button type="button" className="exam-result__part" onClick={() => onOpen(part.item.open)}>
      <span className="exam-result__label"><strong>{part.label}</strong><small>{part.detail}</small></span>
      <span className={`exam-result__bar${part.state === 'pending' ? ' is-pending' : ''}`} aria-hidden="true"><i style={{ width: `${percent ?? 0}%` }} /></span>
      <span className="exam-result__points">{pointsText(part.points)} / {pointsText(part.max)} p</span>
      <span className="exam-result__pct">{percent === null ? '' : `${percent} %`}</span>
      <span><Badge tone={state.tone}>{state.label}</Badge></span>
    </button>
  );
}

export default function ExamResultCard({ items, open, onOpen }) {
  const groups = examGroups(examWorks(items, open));
  if (!groups.length) return null;
  return (
    <section className="exam-results" aria-label="Eksami tulemus">
      {groups.map((group) => (
        <article className="exam-result" key={group.key}>
          <header className="exam-result__head">
            <div><span className="eyebrow">Eksami tulemus{group.assignedAt ? ` · määratud ${dateText(group.assignedAt)}` : ''}</span><h3>{group.title}</h3><small className="exam-result__staff">Näevad ainult õpetajad</small></div>
            <div className="exam-result__total">
              {group.complete ? <><b>{group.pct} %</b><small>{pointsText(group.points)} / {pointsText(group.max)} p</small></>
                : <><Badge tone="info">{group.waiting ? 'Ootab hindamist' : 'Osad esitamata'}</Badge>{group.scoredMax ? <small>hinnatud osad: {pointsText(group.scoredPoints)} / {pointsText(group.scoredMax)} p</small> : null}</>}
            </div>
          </header>
          {group.parts.map((part) => <PartRow key={part.id} part={part} onOpen={onOpen} />)}
          <p className="exam-result__rule">{ruleText(group.rule)} Klõps osal avab selle kontrolli.</p>
        </article>
      ))}
    </section>
  );
}
