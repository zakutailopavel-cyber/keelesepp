// Ajaarvestus, the teacher's side (owner's mockup 2026-12-10): how long and how independently the learner wrote the
// sheet's written tasks — from the log kept with her answers (worksheet-studio/engine/timeLog.js). Staff only.
import { useMemo } from 'react';
import { timeReport } from '../worksheet-studio/engine/timeLog.js';
import '../worksheet-studio/timeTracking.css';

const KIND_CLASS = { write: 'tr-write', pause: 'tr-pause', jump: 'tr-jump' };
const KIND_LABEL = { write: 'kirjutab', pause: 'paus', jump: 'suur tekst korraga' };
const comma = (n) => String(n).replace('.', ',');
const times = (n) => `${n} ${n === 1 ? 'kord' : 'korda'}`;

export default function TimeReport({ worksheetDoc, answers }) {
  const r = useMemo(() => timeReport(worksheetDoc, answers), [worksheetDoc, answers]);
  if (!r) return null;
  return (
    <section className="tr-card" aria-label="Ajaarvestus">
      <h3>Ajaarvestus</h3>
      <div className="tr-big">
        <div><span>Aktiivne aeg</span><b>{r.activeMin} min</b></div>
        <div><span>Pausid</span><b>{r.pauseMin} min</b></div>
      </div>
      <table className="tr-rows"><tbody>
        {r.writing.map((t) => (
          <tr key={t.id}><td>Ülesanne {t.num} · {t.title}{t.minutes ? ` (${t.minutes} min)` : ''}</td><td>{t.min} min · {t.words} sõna</td></tr>
        ))}
        {r.preWords ? <tr><td>Kirjutatud enne ajaarvestuse algust</td><td>{r.preWords} sõna</td></tr> : null}
        {r.otherMin ? <tr><td>Muud ülesanded</td><td>{r.otherMin} min</td></tr> : null}
        <tr><td>Kirjutamise kiirus</td><td>{r.wpm === null ? '—' : `${comma(r.wpm)} sõna/min`}</td></tr>
        <tr className={r.pastes ? 'is-flag' : ''}><td>Kleepimise katsed</td><td>{times(r.pastes)}</td></tr>
        <tr className={r.jumps ? 'is-flag' : ''}><td>Suur tekst korraga</td><td>{times(r.jumps)}</td></tr>
        <tr><td>Lehelt lahkumisi</td><td>{r.leaves}{r.leaves ? ` · kokku ${r.leaveMin} min` : ''}</td></tr>
        {r.sittings > 1 ? <tr><td>Töötas</td><td>{r.sittings} korral</td></tr> : null}
      </tbody></table>
      {r.segments.length ? (
        <>
          <p className="tr-line-label">Kuidas töö tekkis (ajajoon)</p>
          <div className="tr-line" role="img" aria-label={r.segments.map((s) => `${KIND_LABEL[s.kind]} ${Math.round(s.share)} %`).join(', ')}>
            {r.segments.map((s, i) => <i key={i} className={KIND_CLASS[s.kind]} style={{ width: `${s.share}%` }} />)}
          </div>
          <div className="tr-legend"><span><i className="tr-write" />kirjutab</span><span><i className="tr-pause" />paus / mujal</span><span><i className="tr-jump" />suur tekst korraga</span></div>
        </>
      ) : null}
      <p className={`tr-verdict ${r.verdict.ok ? '' : 'is-check'}`} role="status">{r.verdict.ok && !r.verdict.empty ? '✓ ' : ''}{r.verdict.text}</p>
    </section>
  );
}
