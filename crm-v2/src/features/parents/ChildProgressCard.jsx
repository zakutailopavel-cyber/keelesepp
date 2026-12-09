import { useEffect, useState } from 'react';
import { LoadingState } from '../../components/ui/index.js';
import ParentSpeechView from '../learner/ParentSpeechView.jsx';
import { validSnapshot } from '../learner/parentSpeechReport.js';
import { monthLabel } from '../learner/parentMonthReport.js';
import ProficiencyCard from '../progress-points/ProficiencyCard.jsx';
import { parentSpeechService } from '../../services/firebase/parentSpeech.js';
import '../learner/parentSpeech.css';

const Ru = ({ children }) => <span className="pd-ru" lang="ru"> · {children}</span>;
const TABS = [['oskus', 'Keeleoskus', 'владение'], ['kone', 'Kõne', 'речь']];

// „Kuidas … räägib”: the speech part of the last summary the admin sent (parentSpeech/{studentId}); nothing until then
export function SpeechPanel({ item, loading, name = '', tabs }) {
  const title = <header className="pf-head"><h2>{name ? `Kuidas ${name} räägib` : 'Kuidas laps räägib'}<Ru>{name ? `как говорит ${name}` : 'как говорит ребёнок'}</Ru></h2></header>;
  if (loading) return <section className="pf-card" aria-label="Kõne">{tabs}{title}<LoadingState inline className="pf-empty" label="Laen…" /></section>;
  const snapshot = item?.speech;
  if (!validSnapshot(snapshot)) return <section className="pf-card" aria-label="Kõne">{tabs}{title}
    <p className="pf-empty"><span>Kõne arengu hinnang tuleb koos kuu kokkuvõttega.<Ru>оценка речи придёт вместе с итогами месяца</Ru></span>
      <small>Hinnang tehakse tundide salvestuste põhjal, kui tunde on vähemalt viis.</small></p>
  </section>;
  return <section className="pf-card" aria-label="Kõne">{tabs}{title}
    {!snapshot.thin ? <p className="ps-level"><strong>{snapshot.now}</strong>{snapshot.target ? <span>siht {snapshot.target}</span> : null}</p> : null}
    <ParentSpeechView snapshot={snapshot} language={item.language} changes={Array.isArray(item.changes) ? item.changes : undefined} heading={false} ru />
    {item.month ? <p className="ps-when">Kuu kokkuvõte: {monthLabel(item.month)}</p> : null}
  </section>;
}

/**
 * The family cabinet's progress card (owner 2026-12-09: „B1 keeleoskus” and „Kuidas … räägib” in ONE card with tabs):
 * „Keeleoskus” = the course-goal curve (ProficiencyCard), „Kõne” = the speech level month by month from the last summary
 * the admin sent. Only this child's cards; never lessons left.
 */
export default function ChildProgressCard({ studentIds = [], name = '', speechService = parentSpeechService, ...proficiency }) {
  const [tab, setTab] = useState('oskus');
  // { key, item }: loading while the stored key is not this child's (no synchronous reset inside the effect)
  const [speech, setSpeech] = useState({ key: '', item: null });
  const key = studentIds.join('|');
  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => speechService.latestForStudents(studentIds)).then((item) => { if (alive) setSpeech({ key, item }); })
      .catch(() => { if (alive) setSpeech({ key, item: null }); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, speechService]);
  const tabs = <div className="pf-tabs" role="tablist" aria-label="Areng">
    {TABS.map(([id, label, ru]) => <button key={id} type="button" role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{label}<span className="pd-ru" lang="ru"> · {ru}</span></button>)}
  </div>;
  return tab === 'kone'
    ? <SpeechPanel item={speech.key === key ? speech.item : null} loading={speech.key !== key} name={name} tabs={tabs} />
    : <ProficiencyCard studentIds={studentIds} name={name} tabs={tabs} {...proficiency} />;
}
