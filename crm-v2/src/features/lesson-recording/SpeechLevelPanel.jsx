import { chartScale } from './speechLevelView.js';

// „Kõne tase” inside „Kõne areng” (owner 2026-12-09, formula v2; mockup docs/review/kone-areng-2026-12/ on PR 1636):
// the level now, the course target with its 6 measures, the level month by month and one sentence why. Admins only
// (the whole block is). Logic: speechLevelView.js; the formula: speechLevel.js.
const CONF = { esialgne: 'esialgne', keskmine: 'keskmine', kindel: 'kindel' };

function MonthChart({ months, goal }) {
  const { lo, hi, ticks } = chartScale(months, goal ? goal.score : null);
  const y = (s) => (1 - (s - lo) / (hi - lo)) * 100;
  const n = months.length;
  const x = (i) => (n > 1 ? 6 + (i / (n - 1)) * 88 : 50);
  const line = months.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(2)} ${y(p.score).toFixed(2)}`).join(' ');
  return <div className="speech-level__chart">
    <div className="speech-level__plot">
      <div className="speech-level__ticks" aria-hidden="true">{ticks.map((t) => <span key={t.label} style={{ top: `${y(t.score)}%` }}>{t.label}</span>)}</div>
      <div className="speech-level__area">
        {ticks.map((t) => <i key={t.label} className="speech-level__grid" style={{ top: `${y(t.score)}%` }} />)}
        {goal ? <i className="speech-level__goal" style={{ top: `${y(goal.score)}%` }}><span>siht {goal.to}</span></i> : null}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {n > 1 ? <path d={line} vectorEffect="non-scaling-stroke" /> : null}
        </svg>
        {months.map((p, i) => <span key={p.key} className={`speech-level__pt${p.current ? ' is-now' : ''}${goal && p.score < goal.score && goal.score - p.score < 0.25 ? ' is-below' : ''}`} style={{ left: `${x(i)}%`, top: `${y(p.score)}%` }}>
          <b>{p.label}</b>
        </span>)}
      </div>
    </div>
    <div className="speech-level__months">
      {months.map((p, i) => <span key={p.key} className={n > 1 && i === 0 ? 'is-first' : n > 1 && i === n - 1 ? 'is-last' : undefined} style={{ left: `${x(i)}%` }}>{p.month}<small>{p.lessons} t</small>{p.current ? <small>praegu</small> : null}</span>)}
    </div>
    <ol className="speech-level__sr">{months.map((p) => <li key={p.key}>{p.month} {p.year}: {p.text}, {p.lessons} tundi</li>)}</ol>
  </div>;
}

export default function SpeechLevelPanel({ view }) {
  if (!view) return null;
  const { goal } = view;
  return <>
    <div className={`speech-level${goal ? '' : ' is-no-goal'}`}>
      <div className="speech-level__now">
        <small>Kõne tase praegu · hinnang</small>
        <b className="speech-level__big">{view.text}</b>
        <span className="speech-level__range">vahemik {view.rangeText} · skoor {view.scoreText}</span>
        <div className="speech-level__base">
          <span className={`speech-level__conf is-${view.confidence}`}>usaldus: {CONF[view.confidence]}</span>
          <p>alus: {view.base}</p>
        </div>
      </div>

      {goal ? <div className="speech-level__goalcard">
        <h3>Kursuse siht · {goal.title}</h3>
        <b className="speech-level__big is-dark">{goal.to}</b>
        <p className="speech-level__dist">{goal.distance}{goal.eta && !goal.reached ? <>; {goal.eta.text}</> : null}.</p>
        <ul className="speech-level__rows">
          {goal.rows.map((r) => <li key={r.key} className={r.ok ? 'is-ok' : undefined} data-measure={r.key}>
            <span aria-label={r.ok ? 'piir käes' : 'piir veel ees'}>{r.ok ? '✓' : '○'}</span><b>{r.label}</b><em>{r.valueText} / {r.limitText}</em>
          </li>)}
        </ul>
        <p className="speech-level__note">näitaja koond (120 päeva, kaalutud) vs {goal.to} piir · ✓ = piir käes{view.confidence === 'esialgne' ? ' · ajahinnang tuleb, kui usaldus pole enam esialgne' : ''}</p>
      </div> : null}

      <div className="speech-level__months-card">
        <h3>Tase kuude kaupa</h3>
        <p className="speech-level__note">iga punkt = kõik selle kuu lõpuni kogunenud tunnid (120 päeva, uuemad kaaluvad rohkem)</p>
        <MonthChart months={view.months} goal={goal} />
      </div>
    </div>

    {view.sentence ? <div className="speech-level__why">
      <b>{view.sentence.text}</b>
      <small>{view.sentence.note}</small>
    </div> : null}
    <p className="speech-level__exam">Hinnang tundide salvestuste põhjal, mitte eksam — tõeline tase selgub tasemetööl / eksamil.</p>
  </>;
}
