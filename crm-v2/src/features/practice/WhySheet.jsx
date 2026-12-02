import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ArrowRight } from 'lucide-react';
import { whyOf } from './engine/whyOf.js';

// After a wrong answer (owner 2026-12-01): a sheet over the task — the learner's answer, the right one, „Miks?” and a
// small scheme — that cannot be skipped: „Sain aru” opens after `wait` seconds (15). „Peaaegu” (only õ ä ö ü) opens none.
export const WHY_WAIT = 15;

// the right answer inside the sentence in the accent colour
function Marked({ text, part }) {
  const at = part && part !== text ? text.indexOf(part) : -1;
  if (at < 0) return text;
  return <>{text.slice(0, at)}<mark className="pr-why__mark">{part}</mark>{text.slice(at + part.length)}</>;
}

export default function WhySheet({ item, given = '', lang = 'ru', wait = WHY_WAIT, onDone }) {
  const why = whyOf(item, lang);
  const [left, setLeft] = useState(wait);
  const button = useRef(null);
  useEffect(() => {
    if (left <= 0) { button.current?.focus({ preventScroll: true }); return undefined; }
    const t = globalThis.setTimeout(() => setLeft((n) => n - 1), 1000);
    return () => globalThis.clearTimeout(t);
  }, [left]);
  // nothing behind the sheet reacts to the keyboard; Enter works only once the button is open
  useEffect(() => {
    const onKey = (event) => {
      if (event.key !== 'Enter' && event.key !== ' ' && !/^[1-9]$/.test(event.key)) return;
      if (event.target === button.current && left <= 0) return;
      event.preventDefault(); event.stopImmediatePropagation();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [left]);
  if (!why) return null;
  const open = left <= 0;
  const node = <div className="pr-why" role="dialog" aria-modal="true" aria-labelledby="pr-why-title">
    <div className="pr-why__dim" aria-hidden="true" />
    <section className="pr-why__sheet">
      <span className="pr-why__grip" aria-hidden="true" />
      {given ? <p className="pr-why__given">Sinu vastus: <s lang="et">{given}</s></p> : null}
      <h2 id="pr-why-title" className="pr-why__right" lang="et">Õige: <Marked text={why.right} part={why.answer} /></h2>
      {why.meaning ? <p className="pr-why__meaning" lang={lang}>{why.meaning}</p> : null}
      {why.reason || why.point ? <div className="pr-why__reason">
        <p lang="et"><b>Miks? </b>{why.reason || why.point.et}</p>
        {why.reasonLocal ? <p className="pr-why__local" lang={lang}>{why.reasonLocal}</p> : why.point?.local ? <p className="pr-why__local" lang={lang}>{why.point.local}</p> : null}
      </div> : null}
      {why.chain.length || why.table.length || why.rule || why.example ? <div className="pr-why__scheme" lang="et">
        {why.rule ? <p className="pr-why__rule">{why.rule}</p> : null}
        {why.chain.length ? <ol className="pr-why__chain">{why.chain.map((step, i) => <li key={i}>{i ? <span className="pr-why__arrow" aria-hidden="true">→</span> : null}<b>{step}</b></li>)}</ol> : null}
        {why.table.length ? <table className="pr-why__table"><tbody>{why.table.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody></table> : null}
        {why.example ? <p className="pr-why__example">Veel: {why.example}</p> : null}
      </div> : null}
      <button ref={button} type="button" className={`pr-why__go${open ? ' is-open' : ''}`} disabled={!open} onClick={onDone} style={{ '--pr-wait': `${wait}s` }}>
        <i aria-hidden="true" />
        <span>{open ? <>Sain aru · edasi <ArrowRight size={18} aria-hidden="true" /></> : `Loe rahulikult… ${left}`}</span>
      </button>
      <p className="pr-why__later">See lause tuleb tagasi tunni lõpus.</p>
    </section>
  </div>;
  return globalThis.document?.body ? createPortal(node, globalThis.document.body) : node;
}
