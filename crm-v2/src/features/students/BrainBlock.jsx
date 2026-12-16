import './brain.css';

// „Õpilase aju” — the new top of „Kokkuvõte” (owner OK 2026-12-09 on the mockup „Мозг ученика”). Renders ONLY
// buildBrainSummary() (brainSummary.js); no numbers are made here.

const LAMP_CLASS = { good: 'is-good', watch: 'is-watch', alarm: 'is-alarm', none: 'is-none' };
const CONF_CLASS = { kindel: 'is-solid', keskmine: 'is-mid', esialgne: 'is-thin' };

function Spark({ series }) {
  if (!Array.isArray(series) || series.length < 3) return null;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const span = max - min || 1;
  const points = series.map((v, i) => `${Math.round((i / (series.length - 1)) * 100)},${Math.round(22 - ((v - min) / span) * 18)}`).join(' ');
  return <svg className="brain-lamp__spark" viewBox="0 0 100 26" preserveAspectRatio="none" aria-hidden="true"><polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" /></svg>;
}

const Confidence = ({ level }) => (level ? <span className={`brain-conf ${CONF_CLASS[level] || ''}`}>{level}</span> : null);

function Lamp({ lamp, onOpen, open }) {
  return (
    <button type="button" className={`brain-lamp ${LAMP_CLASS[lamp.state]}`} onClick={onOpen} aria-expanded={open} aria-label={`${lamp.label}: ${lamp.stateLabel}. Ava kõik 8 kriteeriumi`}>
      <span className="brain-lamp__top">
        <i className="brain-lamp__dot" aria-hidden="true" />
        <span className="brain-lamp__name">{lamp.label}</span>
        <span className="brain-lamp__state">{lamp.stateLabel}</span>
      </span>
      {lamp.state === 'none' ? <span className="brain-lamp__need">{lamp.need}</span> : <>
        <span className="brain-lamp__value">{lamp.value}{lamp.valueNote ? <small>{lamp.valueNote}</small> : null}</span>
        {lamp.caption ? <span className="brain-lamp__need">{lamp.caption}</span> : null}
        <span className={`brain-lamp__trend is-${lamp.trend.tone}`}>{lamp.trend.text}</span>
        <Spark series={lamp.series} />
      </>}
      {lamp.facts.length ? <span className="brain-lamp__facts">{lamp.facts.map((f) => <span key={f.label}><span>{f.label}</span><b>{f.value}</b></span>)}</span> : null}
      <span className="brain-lamp__src">{lamp.state === 'none' ? null : <>{lamp.source} </>}<Confidence level={lamp.confidence} /></span>
    </button>
  );
}

/** brain: buildBrainSummary(); criteria: the old „Suured kriteeriumid” card, shown when a lamp is opened */
// `hero` / `lamps` / `steps` false: „Profiil” shows its own level and skill tiles on top and the steps under them;
// the lamps go under „Rohkem”
export default function BrainBlock({ brain, evidence = '', criteria = null, open = false, onToggle = () => {}, hero: showHero = true, lamps: showLamps = true, steps: showSteps = true }) {
  const { hero, goal, lamps, steps, unknown, certainty, thin } = brain;
  // a thin picture has only the next lesson and the check (N4)
  const stepsTitle = steps.length === 3 ? 'Järgmised 3 sammu' : 'Järgmised sammud';
  return (
    <div className="brain">
      {showHero ? <div className={`brain-hero${thin ? ' is-thin' : ''}${goal ? '' : ' no-goal'}`}>
        <div className="brain-hero__main">
          <p className="brain-hero__kicker">{hero.kicker}</p>
          <p className="brain-hero__big">{hero.sentence}</p>
          {hero.sub ? <p className="brain-hero__ev">{hero.sub}</p> : null}
          {evidence ? <p className="brain-hero__ev">{evidence}</p> : null}
          <span className="brain-hero__conf">Usaldus: <b>{hero.confidence.level}</b>{hero.confidence.note ? <> · {hero.confidence.note}</> : null}</span>
        </div>
        {goal ? (
          <div className="brain-goal">
            <p className="brain-goal__kicker">{goal.kicker}</p>
            <div className="brain-goal__scale" role="img" aria-label={goal.lines.join(' ')}>
              <i className="brain-goal__rail" /><i className="brain-goal__fill" style={{ width: `${goal.marker}%` }} />
              <i className="brain-goal__dot" style={{ left: `${goal.marker}%` }} />
            </div>
            {goal.ticks.length ? <div className="brain-goal__ticks">{goal.ticks.map((t) => <span key={t.label} style={{ left: `${t.at}%` }}>{t.label}</span>)}</div> : null}
            {goal.lines.map((line) => <p key={line} className="brain-goal__line">{line}</p>)}
          </div>
        ) : null}
      </div> : null}

      {showLamps ? <section className="brain-sec" aria-label="Viis suurt kriteeriumi">
        <h2>Viis suurt kriteeriumi</h2>
        <p className="brain-kick">väärtus · muutus 30 päevaga · millest see on arvutatud · kui kindel</p>
        <div className="brain-lamps">{lamps.map((lamp) => <Lamp key={lamp.key} lamp={lamp} open={open} onOpen={onToggle} />)}</div>
        <div className="brain-legend">
          <span><i className="brain-legend__dot is-good" />korras · ees · samas tempos</span><span><i className="brain-legend__dot is-watch" />jälgi · jääb maha · esialgne</span>
          <span><i className="brain-legend__dot is-alarm" />probleem (harjumus, kõne langus) — tegele kohe</span><span><i className="brain-legend__dot is-none" />andmeid pole</span>
          <span>usaldus: <Confidence level="kindel" /> <Confidence level="keskmine" /> <Confidence level="esialgne" /></span>
          <button type="button" className="brain-legend__more" onClick={onToggle} aria-expanded={open}>{open ? 'Peida 8 kriteeriumi' : 'Kõik 8 kriteeriumi'}</button>
        </div>
        {open ? criteria : null}
      </section> : null}

      {showSteps ? <div className={`brain-grid${steps.length ? '' : ' is-single'}`}>
        {steps.length ? (
          <section className="brain-card" aria-label={stepsTitle}>
            <h2>{stepsTitle}</h2>
            <p className="brain-kick">tehtud kriteeriumidest · õpetaja otsustab</p>
            <ol className="brain-steps">
              {steps.map((s, i) => (
                <li key={s.key} className="brain-step">
                  <span className="brain-step__num">{i + 1}</span>
                  <div>
                    <p className="brain-step__when">{s.kicker}</p>
                    <p className="brain-step__what">{s.title}</p>
                    <p className="brain-step__why">{s.text}</p>
                    {s.tags.length ? <p className="brain-chips">{s.tags.map((t) => <span key={t.text} className={`brain-chip${t.accent ? ' is-accent' : ''}`}>{t.text}</span>)}</p> : null}
                  </div>
                </li>
              ))}
            </ol>
          </section>
        ) : null}
        <section className="brain-card" aria-label="Mida veel ei tea">
          <h2>Mida veel ei tea</h2>
          <p className="brain-kick">puuduvad andmed · mitte 0 %</p>
          {unknown.length ? <ul className="brain-miss">{unknown.map((u) => <li key={u.title}><i aria-hidden="true" /><span><b>{u.title}</b><span>{u.text}</span></span></li>)}</ul> : <p className="brain-empty">Kõigi viie kohta on andmeid.</p>}
          <div className="brain-relbox"><b>Kui kindel see pilt on?</b><p>{certainty}</p></div>
        </section>
      </div> : null}
    </div>
  );
}
