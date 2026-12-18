import { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../../app/AuthContext.jsx';
import { handoverCardsService } from '../../services/firebase/handoverCards.js';
import { learnerObservationsService } from '../../services/firebase/learnerObservations.js';
import { pilotsService, ratingSetsService } from '../../services/firebase/pilots.js';
import { studentsService } from '../../services/firebase/students.js';
import { teachersService } from '../../services/firebase/teachers.js';
import { goalsView } from '../learner/observationModel.js';
import { RESULT_LABEL } from '../learner/handoverCard.js';
import { MIN_FOR_PCT, WINDOW, newPilot, pilotSummary } from '../learner/pilotSummary.js';
import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { clipsQuestion } from '../learner/blindRating.js';
import RatingAdmin from './RatingAdmin.jsx';
import './pilot.css';

// „Piloot” (owner OK 2026-12-18, mockup 3; docs/PEDAGOGY_PILOT.md „Piloot”): the admin picks 5–8 learners and 1–2
// goals each; one delayed probe per goal 6–9 days after it was set (no model, a new situation — the teacher ticks
// both after the attempt); the summary: „Sai ise” among the probed, skipped among the planned, the substitute's
// probes apart, whether the handover card was enough. Then the blind rating of 10 answers by two teachers. Admin only.
const STATE = { waiting: 'ootab akent', due: 'kontrolli nüüd', checked: '', notHeard: 'vormi ei kõlanud', skipped: 'vahele jäi' };
const MAX_GOALS = 2;
const short = (date) => (date ? `${date.slice(8, 10)}.${date.slice(5, 7)}` : '');

export default function PilotPage({ confirm = askConfirm, services = { pilots: pilotsService, students: studentsService, observations: learnerObservationsService, cards: handoverCardsService, teachers: teachersService, ratings: ratingSetsService } }) {
  const user = useContext(AuthContext)?.user || null;
  const [now] = useState(() => Date.now());
  const [pilot, setPilot] = useState(undefined);
  const [students, setStudents] = useState([]);
  const [obs, setObs] = useState({});
  const [cards, setCards] = useState({});
  const [adding, setAdding] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let live = true;
    Promise.resolve().then(() => services.pilots.list()).then((list) => { if (live) setPilot((list || []).find((p) => p.status === 'active') || null); })
      .catch(() => { if (live) { setPilot(null); setError('Pilooti ei saanud lugeda.'); } });
    Promise.resolve().then(() => services.students.list({ exhaustive: true })).then((r) => { if (live) setStudents((r?.items || r || []).filter((s) => s.active !== false)); }).catch(() => {});
    return () => { live = false; };
  }, [services]);
  const ids = useMemo(() => pilot?.studentIds || [], [pilot]);
  useEffect(() => {
    const stops = ids.map((id) => {
      try { return services.observations.subscribeForStudent(id, (list) => setObs((m) => ({ ...m, [id]: list })), () => setObs((m) => ({ ...m, [id]: [] }))); } catch { return () => {}; }
    });
    ids.forEach((id) => Promise.resolve().then(() => services.cards.listForStudent(id)).then((list) => setCards((m) => ({ ...m, [id]: list || [] }))).catch(() => {}));
    return () => stops.forEach((stop) => stop?.());
  }, [ids, services]);

  if (pilot === undefined) return <p className="pi-muted">Laen pilooti…</p>;
  const save = async (patch) => {
    setError('');
    try { await services.pilots.update(pilot.id, { ...patch, updatedAt: new Date().toISOString() }); setPilot((p) => ({ ...p, ...patch })); } catch { setError('Ei õnnestunud salvestada.'); }
  };
  if (!pilot) {
    const start = async () => {
      const draft = newPilot({ title: 'Kas õpilane saab ise hakkama?', user: user || {}, now });
      try { const id = await services.pilots.create(draft); setPilot({ ...draft, id }); } catch { setError('Pilooti ei saanud luua.'); }
    };
    return (
      <section className="page-content pi-page">
        <h1>Piloot</h1>
        <p>5–8 õpilast, igaühel 1–2 eesmärki. Kontroll {WINDOW.from}.–{WINDOW.to}. päeval pärast eesmärgi seadmist, ilma näidiseta ja uues olukorras.</p>
        {error ? <p className="pi-error">{error}</p> : null}
        <button type="button" className="pi-btn is-main" onClick={start}>Alusta pilooti</button>
      </section>
    );
  }
  const name = (id) => students.find((s) => s.id === id)?.name || 'Õpilane';
  const allGoals = ids.flatMap((id) => (obs[id] || []).filter((o) => o.goal || o.status === 'mastered'));
  const chosen = allGoals.filter((o) => (pilot.goalIds || []).includes(o.id));
  const allCards = ids.flatMap((id) => cards[id] || []);
  const sum = pilotSummary(chosen, { now, cards: allCards });
  const toggleGoal = (o) => {
    const mine = (pilot.goalIds || []).filter((g) => allGoals.find((x) => x.id === g)?.studentId === o.studentId);
    const on = (pilot.goalIds || []).includes(o.id);
    if (!on && mine.length >= MAX_GOALS) return;
    save({ goalIds: on ? pilot.goalIds.filter((g) => g !== o.id) : [...(pilot.goalIds || []), o.id] });
  };
  const pct = (v) => (v == null ? '' : ` · ${v} %`);
  // „Lõpeta piloot” (owner 2026-12-18): every rating set's clips are deleted after one question; ratings and the summary stay
  const finish = async () => {
    setError('');
    try {
      const sets = await services.ratings.list();
      const all = await Promise.all(sets.map(async (set) => ({ id: set.id, codes: await services.ratings.clipCodes(set.id) })));
      const n = all.reduce((sum, x) => sum + x.codes.length, 0);
      if (!(await confirm(`Lõpetan piloodi. ${n ? clipsQuestion(n) : 'Klippe pole.'}`, { danger: Boolean(n), confirmLabel: 'Lõpeta', title: 'Lõpeta piloot' }))) return;
      await Promise.all(all.map((x) => (x.codes.length ? services.ratings.removeClips(x.id, x.codes) : null)));
      await save({ status: 'done', endedAt: new Date().toISOString() });
      setPilot(null);
    } catch { setError('Pilooti ei saanud lõpetada.'); }
  };
  return (
    <section className="page-content pi-page" aria-label="Piloot">
      <header className="pi-head">
        <div><h1>Piloot: kas õpilane saab ise hakkama?</h1>
          <p className="pi-muted">{short(pilot.startDate)}–{short(pilot.endDate)} · {ids.length} õpilast · {chosen.length} eesmärki · kontroll {WINDOW.from}.–{WINDOW.to}. päeval</p></div>
        <button type="button" className="pi-btn" onClick={finish}>Lõpeta piloot</button>
      </header>
      {error ? <p className="pi-error" role="alert">{error}</p> : null}
      <div className="pi-tiles">
        <div className="pi-tile is-blue"><span>Sai ise (kontrollitud eesmärkidest)</span><b>{sum.self} / {sum.checked}{pct(sum.selfPct)}</b><small>neist näidiseta + uues olukorras: {sum.selfConfirmed} / {sum.confirmed}</small></div>
        <div className="pi-tile"><span>Abiga · Ei saanud veel</span><b>{sum.hint} · {sum.wrong}</b><small>vormi ei kõlanud: {sum.notHeard}</small></div>
        <div className="pi-tile"><span>Vahele jäänud (planeeritutest)</span><b>{sum.skipped} / {sum.planned}{pct(sum.skippedPct)}</b><small>kontrolli nüüd: {sum.due}</small></div>
        <div className="pi-tile is-ink"><span>Asendustunnis</span><b>{sum.sub.self} / {sum.sub.checked}</b><small>oma õpetajaga {sum.own.self} / {sum.own.checked} · kaart piisas {sum.cards.yes}, küsis {sum.cards.asked}, segane {sum.cards.unclear} · kinnitamata kaarte {sum.cards.unprepared}</small></div>
      </div>
      <p className="pi-muted">Protsendid alles alates {MIN_FOR_PCT} kontrollist. Väikese valimiga otsime põhjusi, mitte tõestust.</p>

      <div className="pi-card">
        <h2>Õpilased ja eesmärgid</h2>
        <table className="pi-table">
          <thead><tr><th>Õpilane</th><th>Eesmärk</th><th>Kontrolli aken</th><th>Tulemus</th></tr></thead>
          <tbody>{sum.rows.map((r) => (
            <tr key={r.id}><td>{name(r.studentId)}</td><td>{r.title}</td><td>{short(r.opens)}–{short(r.closes)}</td>
              <td>{r.state === 'checked' ? <span className={`pi-chip is-${r.result}`}>{RESULT_LABEL[r.result]}</span> : <span className={`pi-chip is-${r.state}`}>{STATE[r.state]}</span>}
                {r.by === 'sub' ? <span className="pi-chip is-sub">asendus</span> : null}{r.state === 'checked' && !r.confirmed ? <small className="pi-muted"> tingimused kinnitamata</small> : null}</td></tr>
          ))}</tbody>
        </table>
        {!sum.rows.length ? <p className="pi-muted">Vali allpool igale õpilasele 1–2 eesmärki.</p> : null}
      </div>

      <div className="pi-card">
        <h2>Osalejad</h2>
        {ids.map((id) => {
          const goals = goalsView(obs[id] || []);
          const list = [...goals.goals, ...goals.moreGoals];
          return (
            <div key={id} className="pi-who">
              <div className="pi-who__head"><b>{name(id)}</b><button type="button" className="pi-link" onClick={() => save({ studentIds: ids.filter((x) => x !== id), goalIds: (pilot.goalIds || []).filter((g) => !(obs[id] || []).some((o) => o.id === g)) })}>Eemalda</button></div>
              {list.length ? list.map((o) => <label key={o.id} className="pi-goal"><input type="checkbox" checked={(pilot.goalIds || []).includes(o.id)} onChange={() => toggleGoal(o)} /> {o.ruleTitle || o.correct || o.said} <small className="pi-muted">· seatud {short(String(o.createdAt || '').slice(0, 10))}</small></label>)
                : <p className="pi-muted">Avatud eesmärke pole — õpetaja lisab need Profiilis.</p>}
            </div>
          );
        })}
        {ids.length < 8 ? <div className="pi-add">
          <select aria-label="Lisa õpilane" value={adding} onChange={(e) => setAdding(e.target.value)}>
            <option value="">— vali õpilane —</option>
            {students.filter((s) => !ids.includes(s.id)).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <button type="button" className="pi-btn" disabled={!adding} onClick={() => { save({ studentIds: [...ids, adding] }); setAdding(''); }}>＋ Lisa</button>
        </div> : null}
      </div>

      <RatingAdmin rows={sum.rows.filter((r) => r.state === 'checked')} goals={chosen} cards={allCards} name={name} teachersService={services.teachers} service={services.ratings} />
    </section>
  );
}
