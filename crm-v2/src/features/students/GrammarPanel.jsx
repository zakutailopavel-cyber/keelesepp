import { Check, ChevronLeft, ChevronRight, Lock, Play, RotateCcw } from 'lucide-react';
import { Button, Card } from '../../components/ui/index.js';
import { PASS_PCT, TEST_SIZE, TOPIC_PRACTICE } from '../practice/grammarStats.js';
import './grammarPanel.css';

// the 4-part strength bar (mockup screen 1): red „vajab kordamist”, yellow „nõrgeneb”, green „tugev”
export function StrengthBar({ strength }) {
  const bars = strength?.bars || 0;
  return <span className={`gp-bar is-${strength?.tone || 'new'}`} role="img" aria-label={strength?.label || ''}>
    {[0, 1, 2, 3].map((i) => <i key={i} className={i < bars ? 'is-on' : ''} />)}
  </span>;
}

export const LOCKED_SHOWN = 2;
const listJoin = (numbers) => (numbers.length < 2 ? String(numbers[0] ?? '') : `${numbers.slice(0, -1).join(', ')} ja ${numbers[numbers.length - 1]}`);

function TopicRow({ topic, onOpen }) {
  const locked = topic.state === 'locked';
  const sub = topic.state === 'done' ? `selge · kordame vahel${topic.strength.tone === 'yellow' || topic.strength.tone === 'red' ? ` · ${topic.strength.label}` : ''}`
    : topic.state === 'current' ? `praegu õpid · kontrolltöö ${PASS_PCT} % avab järgmise`
      : `avaneb pärast teemat „${topic.after}”`;
  const icon = topic.state === 'done' ? <Check size={18} aria-hidden="true" /> : topic.state === 'current' ? <Play size={16} aria-hidden="true" /> : <Lock size={16} aria-hidden="true" />;
  const body = <>
    <span className="gp-row__icon">{icon}</span>
    <span className="gp-row__text"><b>{topic.label}</b><small>{sub}</small></span>
    {locked ? <span /> : <StrengthBar strength={topic.strength} />}
  </>;
  if (locked) return <li className="gp-row is-locked" aria-disabled="true">{body}</li>;
  return <li className={`gp-row is-${topic.state}`}><button type="button" className="gp-row__button" onClick={() => onOpen(topic.id)} aria-label={`${topic.label}: ${sub}`}>{body}</button></li>;
}

/**
 * Under „Alusta” on „Harjuta” (owner 2026-12-01, mockups harjuta-duo-maket.png 1 and harjuta-miks-maket.png 2):
 * the „Minu vead N” tile and the grammar topics of what he has had, in course order.
 *   overview  studentPractice.grammarOverview() + { loading } | null (no course / nothing held yet → nothing shown)
 */
export function GrammarOverview({ overview, onOpen, onMistakes }) {
  if (!overview) return null;
  if (overview.loading) return <Card className="gp" aria-label="Grammatika"><p className="form-hint" role="status">Laen grammatikat…</p></Card>;
  if (!overview.path?.length && !overview.mistakes) return null;
  const more = overview.modules > overview.covered && overview.covered > 0;
  // the cabinet is busy (owner 2026-11-01): of the locked topics only the next two are shown, the rest as one line
  const firstLocked = overview.path?.findIndex((topic) => topic.state === 'locked') ?? -1;
  const shown = firstLocked >= 0 ? overview.path.slice(0, firstLocked + LOCKED_SHOWN) : overview.path || [];
  const waiting = (overview.path?.length || 0) - shown.length;
  return <>
    <button type="button" className="gp-tile" onClick={onMistakes} disabled={!overview.mistakes}>
      <span className="gp-tile__icon"><RotateCcw size={18} aria-hidden="true" /></span>
      <span className="gp-tile__text"><span>Minu vead</span><b>{overview.mistakes}</b><small>{overview.mistakes ? 'korda neid' : 'vigu pole — tubli!'}</small></span>
      {overview.mistakes ? <ChevronRight size={18} aria-hidden="true" /> : null}
    </button>
    {overview.path?.length ? <Card className="gp" aria-label="Grammatika">
      <h2 className="gp__title">Grammatika · kursuse moodulid {overview.covered > 1 ? `1–${overview.covered}` : '1'}</h2>
      <ul className="gp-list">{shown.map((topic) => <TopicRow key={topic.id} topic={topic} onOpen={onOpen} />)}</ul>
      {waiting > 0 ? <p className="gp-more">+ {waiting} {waiting === 1 ? 'teema ootab' : 'teemat ootavad'} järjekorras</p> : null}
      {more ? <p className="gp__note"><Lock size={14} aria-hidden="true" /> Moodul {overview.covered + 1} avaneb pärast tundi õpetajaga</p> : null}
      <p className="gp__note gp__note--plain">Iga kord uued laused ja uued ülesandetüübid: sama lause ei tule tagasi enne 7 päeva.</p>
    </Card> : null}
  </>;
}

/**
 * One topic (mockup screen 2): its name, the lessons it was in, „Reegel lühidalt” from the course's own „Märka” card or
 * key line (none → no box), % right of the last 20, his wrong sentences of it, and the two practices.
 *   topic   a topicPath() entry; point = stored grammar point or null; wrong = his „Minu vead” sentences of this topic
 */
export function GrammarTopic({ topic, point, wrong = 0, onBack, onPractice, onTest, busy = false }) {
  if (!topic) return null;
  const pct = topic.strength?.pct;
  return <Card className="gp gp-topic" aria-label={topic.label}>
    <button type="button" className="gp-back" onClick={onBack}><ChevronLeft size={18} aria-hidden="true" /> Grammatika</button>
    <div className="gp-topic__head">
      <h2>{topic.label}</h2>
      {topic.lessons.length ? <p>Õppisid {topic.lessons.length > 1 ? 'tundides' : 'tunnis'} {listJoin(topic.lessons)}</p> : null}
    </div>
    {topic.rule ? <div className="gp-rule">
      <span className="eyebrow">Reegel lühidalt</span>
      {topic.rule.title ? <p><b>{topic.rule.title}</b></p> : null}
      {topic.rule.lines.map((line) => <p key={line} lang="et">{line}</p>)}
    </div> : null}
    <div className="gp-stats">
      <div><span>Õigesti</span><b>{pct == null ? '—' : `${pct} %`}</b><small>{point?.recent?.length ? `viimased ${Math.min(20, point.recent.length)}` : 'pole veel harjutanud'}</small></div>
      <div><span>Vigu</span><b>{wrong}</b><small>sinu laused</small></div>
    </div>
    <div className="gp-actions">
      <Button className="gp-cta" onClick={onPractice} disabled={busy}>Harjuta seda teemat · {TOPIC_PRACTICE} lauset</Button>
      <Button variant="secondary" className="gp-cta" onClick={onTest} disabled={busy}>Kontrolltöö: {TEST_SIZE} lauset ilma vihjeta</Button>
    </div>
    <p className="gp__note gp__note--center">
      {topic.state === 'done' ? `Selge ✓${topic.test != null ? ` · viimane kontrolltöö ${topic.test} %` : ''}` : `Kontrolltöö ≥ ${PASS_PCT} % → teema muutub tugevaks ja avab järgmise`}
      {topic.state !== 'done' && topic.test != null ? ` · viimati ${topic.test} %` : ''}
    </p>
  </Card>;
}
