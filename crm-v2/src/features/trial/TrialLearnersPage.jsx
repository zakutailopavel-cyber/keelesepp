import { useMemo, useState } from 'react';
import { useAuth } from '../../app/AuthContext.jsx';
import { askConfirm } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { trialLearnersService } from '../../services/firebase/trialLearners.js';
import { isOwnerEmail } from '../../utils/roles.js';
import { ADMIN_STATES, filterRows, sortRows, TRIAL_FILTERS, trialRow } from './trialModel.js';
import './trial.css';

// „Proovijad” (owner's mockup screen 6, 2026-12-22): who started the trial module, where they stopped, what they chose.
// Admins only. A trial learner is not a student (no card): never in invoices, calendars, lesson balances or finance.
// Messages to them are written by hand and only after the owner's yes — this page sends nothing.
// The flag: „Peidus” until the owner says „выкатываем”; testers' e-mails may make trial accounts before that.
export default function TrialLearnersPage({ service = trialLearnersService, now }) {
  const { user } = useAuth();
  const owner = isOwnerEmail(user?.email);
  const state = useAsyncData(async () => {
    const [learners, flag, testers] = await Promise.all([service.list(), service.getFlag().catch(() => ({ open: false })), service.getTesters().catch(() => [])]);
    return { learners, flag, testers, loadedAt: Date.now() };
  }, [service]);
  const [filter, setFilter] = useState('all');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  // the clock of the list: when the data loaded (tests pass `now`)
  const rows = useMemo(() => sortRows((state.data?.learners || []).map((t) => trialRow(t, now ?? state.data?.loadedAt))), [state.data, now]);
  const counts = useMemo(() => Object.fromEntries(TRIAL_FILTERS.map((f) => [f.key, filterRows(rows, f.key).length])), [rows]);
  const shown = filterRows(rows, filter);

  const run = async (work) => { setError(''); try { await work(); await state.reload(); } catch (e) { setError(e?.message || 'Ei õnnestunud.'); } };
  const toggleOpen = async () => {
    const open = !state.data?.flag.open;
    const ok = await askConfirm(open
      ? 'Avada proovimoodul kõigile? Siis saab iga inimene luua proovikonto (rakenduses). Seni näevad seda ainult administraatorid ja testijad.'
      : 'Peita proovimoodul? Uusi proovikontosid enam luua ei saa (testijad saavad). Olemasolevad proovijad jätkavad.', { confirmLabel: open ? 'Ava kõigile' : 'Peida', title: 'Proovimoodul' });
    if (ok) run(() => service.setOpen(open));
  };

  if (state.loading && !state.data) return <section className="page-content tr-page"><p className="tr-muted">Laen proovijaid…</p></section>;
  if (state.error) return <section className="page-content tr-page"><p className="tr-error" role="alert">{state.error.message || 'Proovijaid ei saanud laadida.'}</p></section>;
  const { flag, testers } = state.data;

  return <section className="page-content tr-page" aria-label="Proovijad">
    <div className="tr-card">
      <header className="tr-head">
        <h1>Proovijad</h1>
        <div className="tr-chips" role="group" aria-label="Filter">
          {TRIAL_FILTERS.map((f) => <button type="button" key={f.key} className={`tr-chip${filter === f.key ? ' is-on' : ''}`} aria-pressed={filter === f.key} onClick={() => setFilter(f.key)}>{f.label} {counts[f.key]}</button>)}
        </div>
      </header>
      {error ? <p className="tr-error" role="alert">{error}</p> : null}
      <div className="tr-scroll">
        <table className="tr-table">
          <thead><tr><th>Õppija</th><th>Moodul</th><th>Edenemine</th><th>Vestlused</th><th>Eesmärk</th><th>Viimati</th><th><span className="sr-only">Olek</span></th></tr></thead>
          <tbody>{shown.map((r) => <tr key={r.id}>
            <td>{r.name}</td><td>{r.module}</td><td>{r.progress}</td><td>{r.talks}</td><td>{r.goal}</td><td>{r.last}</td>
            <td>{editing === r.id
              ? <select aria-label={`Olek: ${r.name}`} className="tr-select" defaultValue={r.state} onChange={(e) => { setEditing(null); run(() => service.setAdminState(r.id, e.target.value)); }} onBlur={() => setEditing(null)}>
                {Object.entries(ADMIN_STATES).map(([key, label]) => <option key={key} value={key}>{label}</option>)}</select>
              : <button type="button" className={`tr-state is-${r.state}`} onClick={() => setEditing(r.id)} title="Muuda olekut">{r.stateLabel}</button>}</td>
          </tr>)}</tbody>
        </table>
        {!shown.length ? <p className="tr-muted tr-empty">{rows.length ? 'Selles valikus pole kedagi.' : 'Proovijaid veel ei ole.'}</p> : null}
      </div>
      <p className="tr-muted">Proovija ei ole õpilane, kuni ta ei osta kursust või tundi — ta ei satu arvetesse ega õpetaja kalendrisse.</p>
    </div>

    <div className="tr-card tr-flag">
      <div>
        <p className="tr-eyebrow">Proovimoodul</p>
        <p className="tr-flag__state"><span className={`tr-dot${flag.open ? ' is-open' : ''}`} aria-hidden="true" />{flag.open ? 'Avatud kõigile' : 'Peidus — ainult administraatorid ja testijad'}</p>
        <p className="tr-muted">Õppija vaade tuleb eraldi rakendusse (samad kontod). Siin: nimekiri, testijad ja avamine.</p>
      </div>
      {owner ? <button type="button" className={`tr-btn${flag.open ? '' : ' is-main'}`} onClick={toggleOpen}>{flag.open ? 'Peida' : 'Ava kõigile'}</button>
        : <p className="tr-muted">Avab omanik.</p>}
    </div>

    <Testers testers={testers} onSave={(emails) => run(() => service.setTesters(emails))} />
  </section>;
}

function Testers({ testers, onSave }) {
  const [text, setText] = useState(testers.join('\n'));
  return <form className="tr-card tr-testers" onSubmit={(e) => { e.preventDefault(); onSave(text.split(/[\s,;]+/)); }}>
    <label htmlFor="tr-testers"><span className="tr-eyebrow">Testijad</span>
      <span className="tr-muted">Nende e-postidega saab proovikonto luua ka siis, kui moodul on peidus. Üks rida = üks e-post.</span></label>
    <textarea id="tr-testers" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="nimi@example.com" />
    <button type="submit" className="tr-btn">Salvesta testijad</button>
  </form>;
}
