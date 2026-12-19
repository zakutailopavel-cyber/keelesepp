import { useMemo, useState } from 'react';
import { fluencyView, fmt } from './fluencyView.js';
import './fluency.css';

// „Kõne sujuvus” on „Profiil” (owner 2026-12-18, docs/MEASURES_SPEC.md §9): four plain measures with an arrow — the
// last 4 weeks against the 4 before. Teachers see words; the numbers and the technical measures only the admin. Staff
// only (this tab is never shown to the learner or the family).
const ARROW = { 1: '↑', '-1': '↓', 0: '→' };
// an arrow only when both windows hold ≥ 2 lessons with the measure; else „vähe andmeid” (fluencyView MIN_LESSONS)

function Tile({ m, isAdmin }) {
  const { trend } = m;
  // no good/bad colour: a change is described, not graded (Astra 2026-12-18)
  const tone = 'is-flat';
  return (
    <div className={`fl-tile ${tone}`}>
      <div className="fl-tile__name">{m.label}</div>
      <div className="fl-tile__plain">{m.plain}</div>
      <div className="fl-tile__trend">
        {trend.dir === null ? <span className="fl-none">{trend.text}</span>
          : <><b aria-hidden="true">{ARROW[trend.dir]}</b><span>{trend.text}</span></>}
      </div>
      {m.cover ? <div className="fl-tile__plain">hinnatud {m.cover.judged} osalauset {m.cover.clauses}-st (viimased 4 näd.)</div> : null}
      {isAdmin ? <div className="fl-tile__num">{fmt(m.now, m.digits)} {m.unit} <i>eelmised 4 näd: {fmt(m.prev, m.digits)}</i></div> : null}
    </div>
  );
}

export function FluencyCard({ view, isAdmin = false }) {
  const [open, setOpen] = useState(false);
  if (!view.lessons) {
    return (
      <section className="fl" aria-label="Kõne sujuvus">
        <div className="fl-head"><h2>Kõne sujuvus</h2><span className="fl-mut">tunnisalvestiste põhjal</span></div>
        <p className="fl-mut">Selle õpilase tundidest pole sujuvust veel arvutatud. Tempo ja pausid tulevad tundidest alates 19.12 (sõnade ajad); „laused ilma veata” ka varasematest.</p>
      </section>
    );
  }
  return (
    <section className="fl" aria-label="Kõne sujuvus">
      <div className="fl-head">
        <h2>Kõne sujuvus</h2>
        <span className="fl-mut">viimased 4 nädalat ({view.recent} {view.recent === 1 ? 'tund' : 'tundi'}) võrreldes eelmise 4 nädalaga ({view.before})</span>
      </div>
      {view.lowLevel ? <p className="fl-warn">A1–A2: kõnetuvastus kuuleb algaja kõnet halvemini — vaata suunda, mitte täpset väärtust.</p> : null}
      <div className="fl-grid">{view.measures.map((m) => <Tile key={m.key} m={m} isAdmin={isAdmin} />)}</div>
      <p className="fl-mut fl-small">Ainult õpilase enda kõne (ette loetud ja järele korratud laused ei loe). Kui kõnet on tunnis vähe, seda tundi ei arvestata. Nool näitab muutust, mitte hinnet: aeglasem vastus raskemale ülesandele võib olla edu. Nool tuleb, kui mõlemas perioodis on vähemalt 2 tundi. Hinnang, mitte eksam.</p>
      {isAdmin ? (
        <div className="fl-admin">
          <button type="button" className="fl-link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Peida tehnilised näitajad' : 'Tehnilised näitajad (admin)'}</button>
          {open ? <>
            <table className="fl-table"><thead><tr><th>Näitaja</th><th>4 näd</th><th>eelmised</th></tr></thead>
              <tbody>{[...view.measures, ...view.admin].map((m) => <tr key={m.key}><td>{m.key} · {m.label}</td><td>{fmt(m.now, m.digits)}</td><td>{fmt(m.prev, m.digits)}</td></tr>)}</tbody>
            </table>
            <p className="fl-mut fl-small">Tunde sujuvusega: {view.lessons}, neist sõnade aegadega {view.timed}; kõnet lõikudes viimase 4 nädala jooksul {view.speechSec} s.</p>
            <table className="fl-table"><thead><tr><th>Nädal</th><th>tunde</th><th>tempo</th><th>MLR</th><th>keskel</th><th>veata %</th></tr></thead>
              <tbody>{view.weeks.slice(-8).map((w) => <tr key={w.week}><td>{w.week}</td><td>{w.lessons}</td><td>{fmt(w.artRate, 1)}</td><td>{fmt(w.mlr, 1)}</td><td>{fmt(w.midPer100, 1)}</td><td>{fmt(w.efc, 0)}</td></tr>)}</tbody>
            </table>
          </> : null}
        </div>
      ) : null}
    </section>
  );
}

export default function FluencyBlock({ recordings = [], level = '', isAdmin = false, now }) {
  const [mounted] = useState(() => Date.now());
  const view = useMemo(() => fluencyView(recordings, { now: now ?? mounted, level }), [recordings, level, now, mounted]);
  return <FluencyCard view={view} isAdmin={isAdmin} />;
}
