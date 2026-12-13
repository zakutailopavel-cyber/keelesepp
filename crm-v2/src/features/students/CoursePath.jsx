import { Check, ChevronRight, Lock, Play, RotateCw, Trophy } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PASS_PCT } from './coursePath.js';

const sheetsText = (n) => `${n} ${n === 1 ? 'leht' : 'lehte'}`;
// the zigzag of the mockup: 0 · 1 · 2 · 1 · 0 steps to the right
const offset = (index) => 2 - Math.abs((index % 4) - 2);

function subline(item, { when, firstLocked }) {
  if (item.kind === 'done') return <small>tehtud{item.pct !== null && item.pct !== undefined ? ` · ${item.pct} %` : ''}</small>;
  if (item.kind === 'current') {
    if (item.action === 'retry') return <small className="kb-node__go">Tee uuesti · {item.pct} % <span>(vaja {PASS_PCT} %)</span></small>;
    return <small className="kb-node__go">{item.action === 'continue' ? `Jätka · veel ${sheetsText(item.sheets)}` : `Alusta · ${sheetsText(item.sheets)}`}</small>;
  }
  if (item.kind === 'waiting') return <small>Avaneb tunnis <span lang="ru">· откроется на уроке</span>{when ? <b> · {when}</b> : null}</small>;
  if (item.kind === 'open') return <small>Õpetaja andis lehe</small>;
  if (item.kind === 'locked' && firstLocked) return <small>avaneb pärast eelmist tundi · ≥ {PASS_PCT} %</small>;
  if (item.kind === 'trophy' && item.ru) return <small lang="ru">{item.ru}</small>;
  return null;
}

function Dot({ item }) {
  const size = item.kind === 'current' ? 30 : 24;
  if (item.kind === 'trophy' || (item.exam && item.kind !== 'done')) return <Trophy size={size} aria-hidden="true" />;
  if (item.kind === 'done') return <Check size={28} strokeWidth={3.2} aria-hidden="true" />;
  if (item.kind === 'current') return item.action === 'retry' ? <RotateCw size={28} strokeWidth={2.6} aria-hidden="true" /> : <Play size={30} fill="currentColor" aria-hidden="true" />;
  if (item.kind === 'locked') return <Lock size={22} aria-hidden="true" />;
  return <ChevronRight size={26} strokeWidth={2.6} aria-hidden="true" />;
}

const STATE = { done: 'tehtud', current: 'praegune tund', waiting: 'järgmine tund', open: 'avatud', locked: 'lukus', trophy: '' };

/**
 * „Rada” (owner 2026-12-13, mockup B): about five nodes of the course (students/coursePath.js) in a zigzag. A lesson
 * node opens that lesson on „Minu kursus”; `when` is the time of the next lesson with the teacher for the waiting node.
 */
export default function CoursePath({ path, loading = false, when = '' }) {
  if (loading) return <section className="kb-path" aria-label="Minu kursus" aria-busy="true"><ol className="kb-nodes">{[0, 1, 2].map((index) => <li key={index} className="kb-node is-skeleton" style={{ '--o': offset(index) }}><span className="kb-node__row"><i className="kb-node__dot" /><span className="kb-node__text"><b>&nbsp;</b></span></span></li>)}</ol></section>;
  if (!path) return <section className="kb-path" aria-label="Minu kursus"><Link className="kb-path__all" to="/student/kursus">Kogu kursus <ChevronRight size={16} aria-hidden="true" /></Link></section>;
  const firstLocked = path.nodes.find((item) => item.kind === 'locked')?.key;
  return <section className="kb-path" aria-label="Minu kursus">
    <ol className="kb-nodes">{path.nodes.map((item, index) => {
      const body = <>
        <i className="kb-node__dot"><Dot item={item} /></i>
        <span className="kb-node__text"><b>{item.title}</b>{subline(item, { when, firstLocked: item.key === firstLocked })}</span>
      </>;
      return <li key={item.key} className={`kb-node is-${item.kind}${item.done ? ' is-reached' : ''}`} style={{ '--o': offset(index) }} aria-current={item.kind === 'current' ? 'step' : undefined}>
        {item.to ? <Link className="kb-node__row" to={item.to} aria-label={`${item.title}${STATE[item.kind] ? ` — ${STATE[item.kind]}` : ''}`}>{body}</Link> : <span className="kb-node__row">{body}</span>}
      </li>;
    })}</ol>
    <Link className="kb-path__all" to="/student/kursus">Kogu kursus <ChevronRight size={16} aria-hidden="true" /></Link>
  </section>;
}
