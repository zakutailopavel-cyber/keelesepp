import { CheckCircle2, CircleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { unmarkedLessonsService } from '../../services/firebase/unmarkedLessons.js';
import { MARKING_START, OVERRIDE_MIN_REASON, unmarkedAuditCheck, unmarkedGateState } from '../calendar/unmarkedLessons.js';
import './unmarkedGate.css';

const shortDate = (iso) => (iso ? `${Number(iso.slice(8, 10))}.${Number(iso.slice(5, 7))}` : '');
const lessonsWord = (count) => (count === 1 ? 'tund' : 'tundi');
// the page lists from MARKING_START; an older period opens its „Vanemad” view
const pageLink = (row, from) => (from < MARKING_START ? '/calendar/markimata?vanemad=1' : `/calendar/markimata?opetaja=${encodeURIComponent(row.teacher)}`);

/**
 * „Märkimata tunnid: N” (2026-12-25) — the blocking check before „Sulge kuu” and before the month's invoices. Lists the
 * period's counted unmarked lessons (1:1 and group, features/calendar/unmarkedLessons.js) per teacher with a link to
 * mark them. With N = 0 the parent may go on; with N > 0 (or a failed check) only after „<overrideLabel>” + a reason.
 * `onChange({ ok, check })`: `check` is what goes to the audit (unmarkedAuditCheck: counts and teachers, no students).
 */
export default function UnmarkedGate({ from, to, periodLabel, overrideLabel = 'Jätkan ikkagi', repository = unmarkedLessonsService, user, onChange }) {
  const [state, setState] = useState({ loading: true, error: '', total: 0, byTeacher: [] });
  const [force, setForce] = useState(false);
  const [reason, setReason] = useState('');
  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => {
      if (alive) { setState({ loading: true, error: '', total: 0, byTeacher: [] }); setForce(false); setReason(''); }
      return repository.forRange({ user, from, to });
    })
      .then((result) => { if (alive) setState({ loading: false, error: '', total: result.total, byTeacher: result.byTeacher }); })
      .catch((caught) => { if (alive) setState({ loading: false, error: caught?.message || 'Märkimata tunde ei õnnestunud kontrollida.', total: 0, byTeacher: [] }); });
    return () => { alive = false; };
  }, [repository, user?.uid, from, to]); // eslint-disable-line react-hooks/exhaustive-deps
  const gate = unmarkedGateState({ ...state, force, reason });
  useEffect(() => {
    onChange?.({ ok: gate.ok, check: state.loading ? null : unmarkedAuditCheck({ ...state, from, to, force, reason }) });
  }, [gate.ok, state, force, reason, from, to]); // eslint-disable-line react-hooks/exhaustive-deps

  if (state.loading) return <div className="unmarked-gate is-loading" aria-live="polite">Kontrollin märkimata tunde ({periodLabel})…</div>;
  if (!gate.needsReason) {
    return <div className="unmarked-gate is-clear" aria-live="polite" data-testid="unmarked-gate"><CheckCircle2 size={18} /> <span><strong>Märkimata tunde pole</strong><small>{periodLabel}: kõik möödunud tunnid on märgitud.</small></span></div>;
  }
  return (
    <section className="unmarked-gate has-open" aria-label="Märkimata tunnid" data-testid="unmarked-gate">
      <header>
        <CircleAlert size={18} />
        <span>
          <strong>{state.error ? 'Märkimata tunde ei õnnestunud kontrollida' : `Märkimata tunnid: ${state.total}`}</strong>
          <small>{state.error || `${periodLabel}: need tunnid on kalendris veel „Planeeritud”. Arved ja kuu ümberarvutus lähtuvad plaanist, mitte tegelikkusest.`}</small>
        </span>
      </header>
      {state.byTeacher.length ? (
        <ul className="unmarked-gate__teachers">
          {state.byTeacher.map((row) => (
            <li key={row.teacherUid || row.teacher}>
              <span><b>{row.teacher}</b><small>{row.count} {lessonsWord(row.count)}{row.group ? `, neist ${row.group} grupitund${row.group === 1 ? '' : 'i'}` : ''} · vanim {shortDate(row.oldest)}</small></span>
              <Link to={pageLink(row, from)}>Märgi tunnid →</Link>
            </li>
          ))}
        </ul>
      ) : null}
      <label className="unmarked-gate__force">
        <input type="checkbox" checked={force} onChange={(event) => setForce(event.target.checked)} />
        <span>{overrideLabel}</span>
      </label>
      {force ? (
        <label className="textarea-field unmarked-gate__reason">
          <span>Põhjus (läheb auditisse) *</span>
          <textarea aria-label="Põhjus, miks märkimata tunnid jäävad" rows="2" value={reason} onChange={(event) => setReason(event.target.value)}
            placeholder="Nt õpetaja on puhkusel, tunnid märgitakse hiljem; vahe parandatakse järgmise kuu arvel." />
          {reason.trim().length < OVERRIDE_MIN_REASON ? <small>Vähemalt {OVERRIDE_MIN_REASON} märki.</small> : null}
        </label>
      ) : null}
    </section>
  );
}
