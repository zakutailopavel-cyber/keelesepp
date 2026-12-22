// „AI-õpetaja” in the student card (staff only; docs/RAAGI_APP.md „Õpetaja vaade”; mockup 6-opetaja-crm.png): what the
// learner did with Liis — minutes, sessions, what improved, the errors and a suggestion for the next lesson. Admins
// switch the card in and out of the pilot here. The learner and parents never see this tab.
import { useEffect, useState } from 'react';
import { tutorPilotService, tutorSessionsService } from '../../../services/firebase/tutorSessions.js';
import { FORMAT_NAMES, staffSummary } from './staffSummary.js';
import './aiTutorTab.css';

function spanOf(e) {
  const a = String(e.said || '').split(/\s+/);
  const b = String(e.corrected || '').split(/\s+/);
  if (!e.span?.said || !e.span?.corrected) return { before: '', wrong: e.said, right: e.corrected };
  return { before: a.slice(0, e.span.said[0]).join(' '), wrong: a.slice(e.span.said[0], e.span.said[1]).join(' ').replace(/[.!?]$/, ''), right: b.slice(e.span.corrected[0], e.span.corrected[1]).join(' ').replace(/[.!?]$/, '') };
}
const tick = <svg width="22" height="18" viewBox="0 0 30 24" aria-hidden="true"><path d="M3 13 L11 20 L27 3" stroke="#1F5FD1" strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>;

export default function AiTutorTab({ student, user, isAdmin = false, pilotApi = tutorPilotService, sessionsApi = tutorSessionsService, now = undefined, onPilotChange }) {
  const [state, setState] = useState({ loading: true, on: false, sessions: [], error: '' });
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    let live = true;
    Promise.all([pilotApi.isOn(student.id), sessionsApi.listForStudent(student.id)])
      .then(([on, sessions]) => { if (live) setState({ loading: false, on, sessions, error: '' }); })
      .catch((e) => { if (live) setState({ loading: false, on: false, sessions: [], error: e.message || 'Ei saanud laadida.' }); });
    return () => { live = false; };
  }, [student.id, pilotApi, sessionsApi]);

  const toggle = async () => {
    setBusy(true);
    try { const on = await pilotApi.set(student.id, !state.on, user); setState((s) => ({ ...s, on })); onPilotChange?.(on); }
    catch (e) { setState((s) => ({ ...s, error: e.message || 'Ei saanud muuta.' })); }
    setBusy(false);
  };
  if (state.loading) return <div className="ait"><p className="ait-empty">Laen…</p></div>;
  const s = staffSummary(state.sessions, now ?? Date.now());
  const maxDay = Math.max(1, ...s.perDay.map((d) => d.minutes));
  const copy = async () => { try { await globalThis.navigator?.clipboard?.writeText(s.suggestion.join('\n')); setCopied(true); } catch { setCopied(false); } };

  return (
    <section className="ait" aria-label="AI-õpetaja">
      {isAdmin ? (
        <div className="ait-pilot">
          <span>„Räägi” piloot (AI-õpetaja Liis): <b>{state.on ? 'sees' : 'väljas'}</b>{state.on ? <> · õpilane avab <code>crm.epkoolitus.ee/raagi</code> oma kontoga</> : ' · teised ei näe rakendust ega linki'}</span>
          <button type="button" className={`ait-btn${state.on ? '' : ' dark'}`} onClick={toggle} disabled={busy}>{state.on ? 'Lülita välja' : 'Lisa piloti'}</button>
        </div>
      ) : null}
      {state.error ? <p className="ait-empty" role="alert">{state.error}</p> : null}
      <div className="ait-head">
        <div className="ait-mono">AI-õpetaja Liis · {s.topics?.length ? `teemad: ${s.topics.join(', ')}` : 'teema „Tutvumine”'} (A2)</div>
        <div className="ait-week">
          <div className="ait-mono">Viimased 7 päeva · minutid</div>
          <div className="ait-bars" aria-hidden="true">{s.perDay.map((d, i) => <i key={i} className={d.today ? 'today' : ''} style={{ height: d.minutes ? Math.max(6, Math.round((d.minutes / maxDay) * 34)) : 2 }} />)}</div>
          <div className="ait-days">{s.perDay.map((d, i) => <span key={i}>{d.letter}</span>)}</div>
        </div>
      </div>
      <div className="ait-grid">
        <div className="ait-left">
          <div className="ait-stats">
            <div className="ait-stat"><b>{s.minutes}<small>min</small></b><span>harjutas 7 päevaga</span></div>
            <div className="ait-stat"><b>{s.sessions}</b><span>sessiooni · {s.formats} formaati</span></div>
            <div className="ait-stat"><b>{s.lastScore ?? '—'}{s.lastScore !== null ? <small>/10</small> : null}</b><span>viimane tulemus</span></div>
            <div className="ait-stat"><b className="blue">{s.days}<small>/7</small></b><span>päeval harjutas</span></div>
          </div>
          <div className="ait-h2"><h3>Sessioonid</h3><span className="ait-mono">Liisi märkmed · eesti keeles</span></div>
          {s.rows.length ? (
            <ul className="ait-rows">
              {s.rows.map((r) => (
                <li key={r.id}>
                  <span className="ait-when">{r.when}</span>
                  <span className="ait-fmt"><i className={`ait-dot ${r.format}`} />{FORMAT_NAMES[r.format] || r.format}</span>
                  <span>{r.topic !== 'Tutvumine' ? <b>{r.topic}: </b> : null}{r.summary}</span>
                  <span className="ait-min">{r.minutes} min</span>
                  <span className="ait-res">{r.result}</span>
                </li>
              ))}
            </ul>
          ) : <p className="ait-empty">Õpilane ei ole veel Liisiga harjutanud.</p>}
          <p className="ait-note">Liis kasutab teema sõnavara ja sinu tunnis kinnitatud vigu. Õpilane ja vanemad seda lehte ei näe.</p>
        </div>
        <div className="ait-right">
          <div className="ait-h2" style={{ marginTop: 0 }}><h3>Mis paraneb</h3><span className="ait-mono">vs. eelmine nädal</span></div>
          {s.improved.length ? (
            <ul className="ait-imp">
              {s.improved.map((x) => (
                <li key={x.rule}>
                  {tick}
                  <span>{x.label}<small>{x.right} / {x.tries} õigesti{x.prevTries ? `, eelmisel nädalal ${x.prevRight} / ${x.prevTries}` : ''}</small></span>
                  <span className="ait-mono">{x.isNew ? 'uus' : '↑'}</span>
                </li>
              ))}
            </ul>
          ) : <p className="ait-empty">Võrdlust veel ei ole.</p>}
          <div className="ait-h2"><h3>Vead</h3><span className="ait-mono">korda · parandas ise</span></div>
          {s.errors.length ? (
            <ul className="ait-err">
              {s.errors.map((e) => {
                const p = spanOf(e);
                return (
                  <li key={`${e.said}→${e.corrected}`}>
                    <span className="s">{p.before ? `${p.before} ` : ''}<span className="ait-circ">{p.wrong}</span><span className="to">→ {p.right}</span></span>
                    <span className="n">{e.count}× · {e.fixedCount}</span>
                  </li>
                );
              })}
            </ul>
          ) : <p className="ait-empty">Vigu ei ole.</p>}
          {s.suggestion.length ? (
            <div className="ait-sug">
              <div className="ait-mono" style={{ color: 'var(--ink)' }}>Soovitus järgmiseks tunniks</div>
              {s.suggestion.map((line) => <p key={line}>{line}</p>)}
            </div>
          ) : null}
          {s.suggestion.length ? <div className="ait-actions"><button type="button" className="ait-btn dark" onClick={copy}>{copied ? 'Kopeeritud ✓' : 'Kopeeri tunniplaani jaoks'}</button></div> : null}
        </div>
      </div>
    </section>
  );
}
