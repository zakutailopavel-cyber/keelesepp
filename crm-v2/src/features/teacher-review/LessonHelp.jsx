// „Kas tund aitas?” — the block of the teacher's lesson review (mockup printimiseks/kas-tund-aitas, approved 22.12.2026).
// Data: review.help from the school Mac (tools/lesson-transcriber/lessonHelp.js); formatting: lessonHelpModel.js.
import { clock } from './teacherReviewModel.js';
import { comparedLabel, helpView, markLabel, shortDay } from './lessonHelpModel.js';

const Chip = ({ chip }) => (chip ? <span className={`tlh-chip${chip.tone ? ` tlh-chip--${chip.tone}` : ''}`}>{chip.text}</span> : null);

function Play({ id, atMs, play }) {
  if (!play?.canPlay || !Number.isFinite(atMs)) return null;
  const on = play.playingId === id;
  return <button type="button" className="tlh-play" aria-pressed={on} aria-label={`Kuula kohta ${clock(atMs)}`} onClick={() => play.onPlay(id, atMs)}>{on ? '■' : '▶'} {clock(atMs)}</button>;
}

function Goal({ view, play }) {
  const { goal, name } = view;
  const st = goal.structure;
  const words = goal.words;
  return (
    <div className="tlh-box">
      <h3>Tunni eesmärk <Chip chip={view.goalChip} /></h3>
      {goal.mark ? <div className="tlh-line">Märkes: <b>{markLabel(goal.mark)}</b>{goal.mark.module ? ` (${goal.mark.module})` : ''}.</div> : <div className="tlh-line">Tunnil ei ole kursuse tunni märget.</div>}
      {goal.mark?.note ? <div className="tlh-line">Märkus: „{goal.mark.note}”</div> : null}
      {words?.total ? <div><span className="tlh-big">{words.said.length} / {words.total}</span> <small className="tlh-muted">{goal.mark?.number ? `tunni ${goal.mark.number}` : 'märgitud tunni'} sõnast kõlas tunnis</small></div> : null}
      {words?.said?.length ? <div className="tlh-chips">{words.said.slice(0, 8).map((w) => <span key={w} className="tlh-chip tlh-chip--blue">{w}</span>)}</div> : null}
      <div className="tlh-sep" />
      {st ? <>
        <div className="tlh-line"><b>Tegelik eesmärk — {st.label}.</b> {name} ise: {st.uses.map((u, i) => <span key={u.label}>{i ? ', ' : ''}<span className="tlh-q">{u.label}</span> {u.count}×</span>)}.</div>
        {st.firstError ? <div className="tlh-line">
          Alguses vigu selles ({st.errors}×, kuni {clock(st.lastErrorMs)}): <span className="tlh-q">„{st.firstError.text}”</span> <Play id="goal-err" atMs={st.firstError.atMs} play={play} />
          {st.laterCorrect && st.example ? <><br />Pärast seda {st.laterCorrect} korda õigesti: <span className="tlh-q">„{st.example.text}”</span> <Play id="goal-ok" atMs={st.example.atMs} play={play} /></> : null}
        </div> : st.example ? <div className="tlh-line">Näide: <span className="tlh-q">„{st.example.text}”</span> <Play id="goal-ok" atMs={st.example.atMs} play={play} /></div> : null}
        <div className="tlh-chips"><Chip chip={view.structureChip} /></div>
      </> : <div className="tlh-line tlh-muted">Ühte korduvat struktuuri (vähemalt 5 lauset) tunnis ei leitud.</div>}
    </div>
  );
}

function Uptake({ view, play }) {
  const up = view.uptake;
  return (
    <div className="tlh-box">
      <h3>Kas parandus jäi külge? <Chip chip={view.uptakeChip} /></h3>
      {up.total ? <>
        <div className="tlh-line">Pärast sinu parandust ütles {view.name} õige vormi ise järele:</div>
        <ul className="tlh-ups">
          {up.items.map((x, i) => (
            <li key={`${x.atMs}-${i}`}>
              <span className={`tlh-mark ${x.ok ? 'is-yes' : 'is-no'}`} aria-label={x.ok ? 'jah' : 'ei'}>{x.ok ? '✓' : '–'}</span>
              <span><s>{x.wrong}</s> → „{x.teacher}” → {x.ok ? `„${x.learner}”` : 'ei korranud'}
                {x.later ? <> <b className="tlh-good">Hiljem ise veel {x.later}×</b>{x.laterExamples?.length ? ` (${x.laterExamples.map((e) => `„${e}”`).join(', ')})` : ''}</> : null}
              </span>
              <Play id={`up${i}`} atMs={x.atMs} play={play} />
            </li>
          ))}
        </ul>
        {up.total > up.items.length ? <div className="tlh-small tlh-muted">+ veel {up.total - up.items.length}</div> : null}
        <div className="tlh-small tlh-muted">Lühike õige vastus kohe pärast parandust on hea märk. „Hiljem ise” = sama vorm õigesti vähemalt 2 min hiljem.</div>
      </> : <div className="tlh-line tlh-muted">Selles tunnis ei leidnud süsteem sinu parandusi (õpetaja ütleb õpilase lause õigesti uuesti).</div>}
    </div>
  );
}

function Trend({ view }) {
  const t = view.trend;
  if (!t) {
    return <div className="tlh-box"><h3>Võrreldes eelmiste tundidega</h3><div className="tlh-line tlh-muted">Varasemaid analüüsitud tunde ei ole — võrdlus tuleb järgmistest tundidest.</div></div>;
  }
  const last = t.days.length - 1;
  return (
    <div className="tlh-box">
      <h3>Võrreldes eelmiste tundidega <Chip chip={{ tone: t.chipTone, text: t.chip }} /></h3>
      <table className="tlh-trend">
        <thead><tr><th />{t.days.map((d, i) => <th key={`${d}-${i}`} className={i < last ? 'tlh-old' : ''}>{d}</th>)}<th>täna</th><th aria-label="muutus" /></tr></thead>
        <tbody>
          {t.rows.map((r) => (
            <tr key={r.key}>
              <td>{r.label}</td>
              {r.cells.map((c, i) => <td key={i} className={i < last ? 'tlh-old' : ''}>{c}</td>)}
              <td className="tlh-today">{r.todayCell}</td>
              <td className={`tlh-arrow is-${r.tone}`}>{r.arrow}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="tlh-small tlh-muted">Roheline nool = parem (vigade puhul allapoole).{t.unreliable.length ? ` ${t.unreliable.join(' ')}` : ''}</div>
    </div>
  );
}

function Retention({ view }) {
  const r = view.retention;
  if (!r) {
    return <div className="tlh-box"><h3>Mis jäi eelmisest tunnist?</h3><div className="tlh-line tlh-muted">Eelmist analüüsitud tundi ei ole.</div></div>;
  }
  return (
    <div className="tlh-box">
      <h3>Mis jäi eelmisest tunnist? {r.little ? <Chip chip={{ tone: '', text: 'andmeid vähe' }} /> : null}</h3>
      <div className="tlh-line">{[r.dayLabel, r.markText].filter(Boolean).join(' · ')}</div>
      {r.words?.total ? <>
        <div><span className="tlh-big">{r.words.used.length} / {r.words.total}</span> <small className="tlh-muted">tolle tunni sõnast kasutas {view.name} täna ise</small></div>
        {r.words.used.length ? <div className="tlh-chips">{r.words.used.slice(0, 8).map((w) => <span key={w} className="tlh-chip tlh-chip--blue">{w}</span>)}</div> : null}
      </> : <div className="tlh-line tlh-muted">Tolle tunni märkes ei olnud kursuse tundi — sõnu ei saa võrrelda.</div>}
      {r.forms?.length ? <div className="tlh-line">{r.dayLabel} parandatud vormid (<span className="tlh-q">{r.forms.join(', ')}</span>){r.formsUsed?.length ? ` — täna ütles ise õigesti: ${r.formsUsed.join(', ')}.` : ' — tänases tunnis neid ei kõlanud.'}</div> : null}
      {r.recurring ? <>
        <div className="tlh-sep" />
        <div className="tlh-line"><b>Kordub kolmandat tundi:</b> {r.recurring.label}{r.recurring.example ? <> (<span className="tlh-q">„{r.recurring.example.said}”</span> → <span className="tlh-q">„{r.recurring.example.corrected}”</span>)</> : null}.</div>
        <div className="tlh-chips">
          {r.recurring.counts.map((c) => <span key={c.day} className="tlh-chip">{shortDay(c.day)} · {c.n} viga</span>)}
          <span className="tlh-chip tlh-chip--warn">täna · {r.recurring.today}</span>
        </div>
        <div className="tlh-small tlh-muted">Sobib järgmise tunni 5-minutiliseks harjutuseks.</div>
      </> : null}
    </div>
  );
}

/** the block, or nothing for a review without `help` (v1). play = { canPlay, playingId, onPlay(id, atMs) } */
export default function LessonHelp({ review, play = null }) {
  const view = helpView(review);
  if (!view) return null;
  return (
    <section className="tlh" aria-label="Kas tund aitas?">
      <div className="tlh-head">
        <h2>Kas tund aitas?</h2>
        <div className="tlh-chips">{view.compared ? <span className="tlh-chip">{comparedLabel(view.compared)}</span> : null}<span className="tlh-chip">ainult salvestisest</span></div>
      </div>
      <div className="tlh-verdict">
        <span className={`tlh-chip${view.verdict.tone ? ` tlh-chip--${view.verdict.tone}` : ''}`}>{view.verdict.label}</span>
        <p>{view.verdict.text}</p>
      </div>
      <div className="tlh-grid">
        <Goal view={view} play={play} />
        <Uptake view={view} play={play} />
        <Trend view={view} />
        <Retention view={view} />
      </div>
      <div className="tlh-foot">Mida see plokk ei näe: kuulamist, lugemist ja kirjutamist tunnis; tekst on automaatne ja võib eksida{view.unsure ? ` (täna ${view.unsure} ${view.unsure === 1 ? 'lause' : 'lauset'} „kontrolli”)` : ''}. See on märk õpetajale, mitte hinne. Õpilane ja vanemad seda ei näe.</div>
    </section>
  );
}
