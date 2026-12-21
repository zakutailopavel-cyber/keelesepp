import { useEffect, useRef, useState } from 'react';
import { errorChart, goalLight } from './essayGrowthView.js';
import './essayGrowth.css';

// „Kirjandi areng” (owner OK 2026-12-21, mockup printimiseks/kirjandi-areng/index.html): ONE presentational card for
// the staff profile and the family's cabinet. `view` = essayGrowthView(); `goals` = essayGoals() or the released
// snapshot; `ru` = the small Russian line under each Estonian label (family cabinet). Nothing is read or written here.

const Ru = ({ on, children }) => (on && children ? <span className="ka-ru" lang="ru">{children}</span> : null);
const Sec = ({ ru, sub, children }) => <h3 className="ka-sec">{children}{ru && sub ? <span className="ka-sec__ru" lang="ru"> · {sub}</span> : null}</h3>;

// the SVG gets the card's real width as its viewBox (1 unit = 1 px), so its text keeps its real size on a phone
function useWidth(fallback = 660) {
  const ref = useRef(null);
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el) return undefined;
    const set = () => { const w = Math.round(el.getBoundingClientRect().width); if (w > 0) setWidth(w); };
    set();
    if (typeof globalThis.ResizeObserver !== 'function') return undefined;
    const ro = new globalThis.ResizeObserver(set);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

export function ErrorChart({ points, bands = true }) {
  const [ref, width] = useWidth();
  const c = errorChart(points, { width, height: width < 520 ? 220 : 250, bands });
  const label = `Õigekirjavead kirjandites: ${points.map((p) => `${p.label} ${p.errors}`).join(', ')}`;
  return <div ref={ref} className="ka-chart">
    <svg viewBox={`0 0 ${c.width} ${c.height}`} width="100%" height={c.height} role="img" aria-label={label}>
      {c.stripes.map((s) => <g key={s.key}><rect x={c.left} y={s.y} width={c.right - c.left} height={s.h} className={`ka-band ka-band--${s.points}`} />
        <text x={c.right - 6} y={s.labelY} textAnchor="end" className="ka-band__label">{s.label}</text></g>)}
      {c.ticks.map((t) => <text key={t.v} x={c.left - 6} y={t.y + 5} textAnchor="end" className="ka-axis">{t.v}</text>)}
      {c.stripes.length ? null : <line x1={c.left} x2={c.right} y1={c.bottom} y2={c.bottom} className="ka-base" />}
      {c.dots.length > 1 ? <polyline points={c.line} className="ka-line" /> : null}
      {c.dots.map((d, i) => <g key={d.id}>
        <circle cx={d.cx} cy={d.cy} r={d.last ? 6 : 5} className={d.last ? 'ka-dot ka-dot--last' : 'ka-dot'} />
        <text x={d.cx} y={d.cy - 10} textAnchor="middle" className="ka-val">{d.errors}</text>
        {i % c.labelEvery === 0 || d.last ? <text x={d.cx} y={c.bottom + 20} textAnchor="middle" className="ka-axis">{d.label}</text> : null}
        {c.titles && d.title ? <text x={d.cx} y={c.bottom + 40} textAnchor="middle" className="ka-title">{d.title.length > 22 ? `${d.title.slice(0, 21)}…` : d.title}</text> : null}
      </g>)}
    </svg>
  </div>;
}

export default function EssayGrowthCard({ view, goals = [], ru = false, actions = null, children = null, empty = null }) {
  if (!view) return <section className="ka-card" aria-label="Kirjandi areng">
    <header className="ka-head"><h2>Kirjandi areng<Ru on={ru}>как растёт сочинение</Ru></h2>{actions}</header>
    {empty || <p className="ka-muted">Kirjandeid pole veel hinnatud.</p>}
    {children}
  </section>;
  const { cfg } = view;
  return <section className="ka-card" aria-label="Kirjandi areng">
    <header className="ka-head">
      <h2>Kirjandi areng<Ru on={ru}>как растёт сочинение</Ru></h2>
      <span className="ka-pill">{cfg.exam} · {cfg.examDate}</span>
    </header>
    {actions ? <div className="ka-actions">{actions}</div> : null}

    <div className="ka-tiles">
      {view.tiles.map((t) => <div key={t.key} className={`ka-tile${t.main ? ' is-main' : ''}${t.warn ? ' is-warn' : ''}`}>
        <b>{t.value}</b><span>{t.label}</span>{ru ? <small lang="ru">{t.ru}</small> : t.sub ? <small>{t.sub}</small> : null}
      </div>)}
    </div>

    <Sec ru={ru} sub="ошибки в сочинении">Õigekirjavead kirjandis</Sec>
    <ErrorChart points={view.points} bands={cfg.bands} />
    <p className="ka-legend"><span><i className="ka-key ka-key--line" />vigu kirjandis</span>
      {cfg.bands ? <span><i className="ka-key ka-key--band" />värviline riba = mitu punkti eksamil (10 p max)</span> : null}</p>

    <Sec ru={ru} sub="по критериям экзамена">Viimane kirjand eksami hindamisjuhendi järgi</Sec>
    {view.last.title ? <p className="ka-muted ka-essay-title">„{view.last.title}” · {view.points.at(-1).label} · {view.last.words} sõna</p> : null}
    <table className="ka-table">
      <thead><tr><th scope="col">Osa</th><th scope="col">Mida hinnatakse</th><th scope="col" className="ka-n">Punktid</th></tr></thead>
      <tbody>
        {view.rows.map((r) => <tr key={r.key}><td>{r.label}</td><td>{r.what}<span className="ka-bar" aria-hidden="true"><i style={{ width: `${r.pct}%` }} /></span></td><td className="ka-n">{r.points} / {r.max}</td></tr>)}
        <tr className="ka-total"><td>Kokku</td><td>{view.tooShort ? <span className="ka-muted">alla {cfg.minWords} sõna = 0 punkti</span> : null}</td><td className="ka-n">{view.last.total} / {cfg.max}</td></tr>
      </tbody>
    </table>
    <p className="ka-muted">{cfg.examShare}{ru ? <span lang="ru"> · {cfg.examShareRu}</span> : null}</p>

    {goals.length ? <>
      <Sec ru={ru} sub="над чем работаем">Mida harjutame</Sec>
      <ul className="ka-goals">{goals.map((g) => { const [tone, et, ruText] = goalLight(g.state); return <li key={g.id}>
        <span className={`ka-light ka-light--${tone}`}>{et}{ru ? <span className="ka-sr" lang="ru"> ({ruText})</span> : null}</span><span>{g.text}</span>
      </li>; })}</ul>
    </> : null}

    {view.note ? <>
      <Sec ru={ru} sub="слово учителя">Õpetaja sõnad</Sec>
      <blockquote className="ka-quote">{view.note.text}</blockquote>
      <p className="ka-muted">Õpetaja · {view.note.date}</p>
    </> : null}
    {children}
  </section>;
}
