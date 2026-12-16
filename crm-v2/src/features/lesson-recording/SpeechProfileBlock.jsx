import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { speechProfileView } from './speechProfileView.js';

// „Kuidas õpilane räägib” (owner OK 2026-12-09, docs/review/tunnianaluus-sygav-2026-12.html): the learner's speech
// profile of the lesson (analysis.profile from the school Mac, no AI). Two-week pilot: the caller shows it to admins
// only. A lesson without a profile renders nothing — no empty box.
const MARK = { uses: '✓', errors: '~', avoids: '—' };
const COLUMN = { uses: 'Kasutab ise', errors: 'Kasutab, aga vigadega', avoids: 'Väldib' };

function Said({ s }) {
  if (s.ok) return <q className="speech-profile__said">{s.said}</q>;
  return <>
    <q className="speech-profile__said">{s.said}</q>
    {s.corrected ? <span className="speech-profile__fix">→ {s.corrected}</span> : s.evidence ? <span className="speech-profile__fix is-evidence">viga: {s.evidence}</span> : null}
  </>;
}

export default function SpeechProfileBlock({ recording, history = [], studentName = '', studentId = '' }) {
  const view = useMemo(() => speechProfileView({ recording, history, name: studentName }), [recording, history, studentName]);
  if (!view) return null;
  return <section className="speech-profile" aria-label={view.title}>
    <header className="speech-profile__head">
      <span className="speech-profile__badge">Uus · pilot</span>
      <h3>{view.title}</h3>
      <span className="speech-profile__meta">õpilase enda laused · sõnavormid Vabamorf · {view.meta}</span>
    </header>
    <p className="speech-profile__headline">{view.headline.join(' ')}</p>

    <div className="speech-profile__map">{['uses', 'errors', 'avoids'].map((state) => (
      <div key={state} className={`speech-profile__col is-${state}`} data-state={state}>
        <h4><span className="speech-profile__mark" aria-hidden="true">{MARK[state]}</span>{COLUMN[state]}</h4>
        {view.columns[state].length ? <ul>{view.columns[state].map((r) => (
          <li key={r.key}><span>{r.name}</span><small>{r.detail}</small></li>
        ))}</ul> : <p className="speech-profile__none">—</p>}
      </div>
    ))}</div>

    <div className="speech-profile__grid">
      {view.sentences.length ? <div className="speech-profile__card">
        <h4>Õpilase enda laused</h4>
        <p className="speech-profile__kicker">aeg = koht salvestuses</p>
        <ul className="speech-profile__sentences">{view.sentences.map((s, i) => (
          <li key={i} className={s.ok ? 'is-ok' : 'is-error'}>
            <span className="speech-profile__mark" aria-hidden="true">{s.ok ? '✓' : '~'}</span>
            <div><Said s={s} /><small>{[s.label, s.time].filter(Boolean).join(' · ')}</small></div>
          </li>
        ))}</ul>
      </div> : null}
      {view.practice.length ? <div className="speech-profile__card">
        <h4>Mida edasi harjutada</h4>
        <p className="speech-profile__kicker">korduvad vead selles tunnis</p>
        <ol className="speech-profile__practice">{view.practice.map((p, i) => (
          <li key={p.kind}><span className="speech-profile__n">{i + 1}</span>
            <div><b>{p.label}</b><small>{[`${p.count}× selles tunnis`, p.history, p.example].filter(Boolean).join(' · ')}</small></div></li>
        ))}</ol>
      </div> : null}
    </div>

    <div className="speech-profile__tiles">
      {view.tiles.map((t) => <div key={t.key} className="speech-profile__tile" data-tile={t.key}><span>{t.label}</span><strong>{t.value}</strong><small>{t.detail}</small></div>)}
      <div className="speech-profile__tile is-cases" data-tile="cases"><span>Käänded</span><strong>{view.cases.kinds} / {view.cases.of}</strong>
        <ul className="speech-profile__bars">{view.cases.rows.map((c) => (
          <li key={c.name}><span>{c.name}</span><i aria-hidden="true"><b style={{ width: `${c.width}%` }} /></i><small>{c.count}</small></li>
        ))}</ul>
      </div>
    </div>

    {view.trend ? <div className="speech-profile__card speech-profile__trend">
      <h4>Viimased {view.trend.lessons.length} tundi</h4>
      <p className="speech-profile__kicker">sama õpilane · tulp = tund · {view.trend.lessons[0].date} → {view.trend.lessons.at(-1).date}</p>
      <div className="speech-profile__table" role="table" aria-label="Võrdlus varasemate tundidega">
        {view.trend.rows.map((r) => (
          <div key={r.key} className="speech-profile__row" role="row" data-row={r.key}>
            <span role="cell" className="speech-profile__rowlabel">{r.label}</span>
            <span role="cell" className="speech-profile__spark" aria-hidden="true">{r.bars.map((b, i) => <i key={i} className={b.current ? 'is-current' : undefined} style={{ height: `${b.height}%` }} />)}</span>
            <span role="cell" className={`speech-profile__now is-${r.tone}`}><b>{r.nowLabel}</b> {r.word}</span>
            <small role="cell">{r.meaning}{r.allTime ? <span className="speech-profile__all" data-all={r.key}><b>Kogu aeg</b> algus ({r.allTime.month}) {r.allTime.startLabel} → nüüd <em>{r.allTime.nowLabel}</em>{r.unit}</span> : null}</small>
          </div>
        ))}
      </div>
      {view.versionNote ? <p className="speech-profile__kicker speech-profile__version" data-version-note>{view.versionNote}</p> : null}
      {studentId && view.trend.allLessons > view.trend.lessons.length ? <Link className="speech-profile__growth-link" to={`/students/${encodeURIComponent(studentId)}?tab=summary`}>Kõik {view.trend.allLessons} tundi ajateljel → Profiil · Rohkem · „Kõne areng”</Link> : null}
    </div> : view.versionNote ? <p className="speech-profile__kicker speech-profile__version" data-version-note>Võrdlust varasemate tundidega ei ole: {view.versionNote}</p> : null}
    <p className="speech-profile__foot">Pilot: reeglid leiavad umbes 3 viga 4-st ja eksivad umbes 1 korra 4-st — kontrolli enne, kui õpilasele ütled.</p>
  </section>;
}
