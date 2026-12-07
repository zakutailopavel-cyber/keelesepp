import { BookOpen, Maximize2, PenLine, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { resolveRule } from './rules.js';
import './grammarRules.css';

// the scheme on the whole screen (phone too): a tap anywhere or Escape closes it. In a portal: the board's dialogs
// are transformed, a fixed child of them would not cover the screen.
export function SchemeViewer({ src, title, onClose }) {
  useEffect(() => {
    const key = (event) => { if (event.key === 'Escape') onClose?.(); };
    globalThis.addEventListener?.('keydown', key);
    return () => globalThis.removeEventListener?.('keydown', key);
  }, [onClose]);
  const view = <div className="gr-viewer" role="dialog" aria-label={`Skeem: ${title}`} onClick={onClose}
    onPointerDown={(event) => event.stopPropagation()} onWheel={(event) => event.stopPropagation()}>
    <img src={src} alt={`Skeem: ${title}`} />
    <button type="button" className="gr-viewer__close" aria-label="Sulge skeem" onClick={onClose}><X size={20} /></button>
  </div>;
  const body = globalThis.document?.body;
  return body ? createPortal(view, body) : view;
}

// „külastama + mida? → „muuseumi”” (the quote of the bookmark, or the case when there is no quote)
export function GovLine({ gov, quote = '' }) {
  if (!gov?.verb || !gov?.question) return null;
  return <p className="gr-gov" aria-label="Mis mõjutab?">
    <span className="gr-gov__label">Mis mõjutab?</span>
    <b>{gov.verb}</b> + <span className="gr-gov__q">{gov.question}</span>
    {quote ? <> → <b>„{quote}”</b></> : null}
    {gov.case ? <span className="gr-gov__case">{gov.case}</span> : null}
  </p>;
}

/**
 * The card of a rule bookmark, in the order a student needs it (owner 2026-12-06): title, „Mis mõjutab?” (his own word),
 * the teacher's own words, the scheme (4:5, tap → full screen) and the short rule text. Level chips only for the teacher
 * (`onEdit`). `rule` is the stored ref ({ id, title } or a teacher's own rule). Used on the board (with
 * `onClose`, `onEdit`) and in „Minu vead” (inline).
 */
export default function RuleCard({ rule: ref, gov = null, quote = '', note = '', onClose, onEdit, inline = false }) {
  const rule = resolveRule(ref);
  const [zoom, setZoom] = useState(false);
  if (!rule) return null;
  const lines = String(rule.text || '').split('\n').filter((item) => item.trim());
  const levels = (rule.levels || []).map((level) => (level === 'kool' ? 'Kool' : level));
  return <div className={`gr-card ${inline ? 'gr-card--inline' : ''}`} role={inline ? 'group' : 'dialog'} aria-label={`Reegel: ${rule.title}`}
    onPointerDown={inline ? undefined : (event) => event.stopPropagation()} onWheel={inline ? undefined : (event) => event.stopPropagation()}>
    <header>
      <BookOpen size={16} aria-hidden="true" />
      <strong>{rule.title}</strong>
      {onEdit ? levels.map((level) => <span key={level} className="gr-chip">{level}</span>) : null}
      {rule.own ? <span className="gr-chip gr-chip--own">Õpetaja reegel</span> : null}
      {onClose ? <button type="button" className="gr-card__close" aria-label="Sulge reegel" onClick={onClose}><X size={16} /></button> : null}
    </header>
    <GovLine gov={gov} quote={quote} />
    {note ? <p className="gr-card__note">{note}</p> : null}
    {rule.scheme ? <button type="button" className="gr-card__scheme" aria-label="Ava skeem suurelt" onClick={() => setZoom(true)}>
      <img src={rule.scheme} alt={`Skeem: ${rule.title}`} loading="lazy" />
      <span className="gr-card__zoom" aria-hidden="true"><Maximize2 size={14} /></span>
    </button> : null}
    {rule.scheme ? <p className="gr-card__hint" aria-hidden="true">Puuduta — suurem · нажми — крупнее</p> : null}
    {lines.length ? <div className="gr-card__text">{lines.map((item, index) => <p key={index}>{item}</p>)}</div> : null}
    {onEdit ? <footer><button type="button" className="gr-card__edit" onClick={onEdit}><PenLine size={14} aria-hidden="true" /> Muuda</button></footer> : null}
    {zoom ? <SchemeViewer src={rule.scheme} title={rule.title} onClose={() => setZoom(false)} /> : null}
  </div>;
}
