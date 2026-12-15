import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../app/AuthContext.jsx';
import { Button, Card, ErrorState, LoadingState } from '../../components/ui/index.js';
import { downloadWorkbook } from '../accounting/accountingExcel.js';
import { financeApi } from '../../services/firebase/financeApi.js';
import { priceTransitionService } from '../../services/firebase/priceTransition.js';
import { revenuePlansService } from '../../services/firebase/revenuePlans.js';
import { studentsService } from '../../services/firebase/students.js';
import { normalizePriceList } from './priceList.js';
import {
  changeText, defaultSelection, exportFileName, fullDate, hourlyText, shortDate, transitionRows, transitionSummary, transitionWorkbook,
} from './priceTransition.js';
import './priceTransition.css';

// „Üleminek 1.01.2027” (owner 2026-12-13, mockup „Hinnad 2027” panel 3): every active card, its price now and from the
// price list's start date, the cards somebody has to look at, „Laadi Excel” (the backup) and „Rakenda”.
// Everything is injectable (students, plans, priceList, user, service, download) — the screen itself reads nothing.

const MONTHS_FROM = ['jaanuarist', 'veebruarist', 'märtsist', 'aprillist', 'maist', 'juunist', 'juulist', 'augustist', 'septembrist', 'oktoobrist', 'novembrist', 'detsembrist'];
const titleDate = (date) => { const [, month, day] = String(date).split('-').map(Number); return `${day}. ${MONTHS_FROM[month - 1] || ''}`; };
const KIND_CHIP = { discount: 'soodus', special: 'erihind' };
const RESULT_TONE = { applied: 'blue', already: 'muted', changed: 'warn', missing: 'warn', skipped: 'muted', error: 'warn' };

function Chip({ tone = 'blue', children }) {
  return <span className={`pt-chip pt-chip--${tone}`}>{children}</span>;
}

function Row({ row, checked, onToggle, disabled, newLabel }) {
  const moves = row.status === 'apply' || row.status === 'review' || row.status === 'already';
  return (
    <tr className={`pt-row${row.needsDecision ? ' is-attention' : ''}`}>
      <td className="pt-row__check">
        {row.applicable
          ? <input type="checkbox" checked={checked} disabled={disabled} onChange={() => onToggle(row.studentId)} aria-label={`Rakenda: ${row.studentName}`} />
          : <span aria-hidden="true">–</span>}
      </td>
      <th scope="row" className="pt-row__name">{row.label}</th>
      <td className="pt-row__now" data-label="Praegu">
        {row.currentKind === 'none' ? '—' : hourlyText(row.subjects, 'currentHourlyCents')}
        {KIND_CHIP[row.currentKind] ? <Chip tone="dark">{KIND_CHIP[row.currentKind]}</Chip> : null}
      </td>
      <td className="pt-row__new" data-label={newLabel}>
        {moves ? <strong>{hourlyText(row.subjects, 'newNetHourlyCents')}</strong> : row.status === 'blocked' ? '?' : '—'}
      </td>
      <td className="pt-row__chips">{row.flags.map((flag) => <Chip key={flag.code} tone={flag.tone}>{flag.label}</Chip>)}</td>
    </tr>
  );
}

export default function PriceTransitionPanel({ students = [], plans = [], priceList = null, user = null, service = priceTransitionService, download = downloadWorkbook, onApplied = null }) {
  const list = useMemo(() => normalizePriceList(priceList), [priceList]);
  const rows = useMemo(() => transitionRows({ students, plans, priceList: list }), [students, plans, list]);
  const [picked, setPicked] = useState(null); // null = the rows ticked from the start
  const [downloaded, setDownloaded] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState('');

  const selected = useMemo(() => {
    const applicable = new Set(rows.filter((row) => row.applicable).map((row) => row.studentId));
    return new Set([...(picked || defaultSelection(rows))].filter((id) => applicable.has(id)));
  }, [rows, picked]);
  const summary = useMemo(() => transitionSummary(rows, selected), [rows, selected]);
  const isAdmin = Boolean(user?.roles?.includes('admin'));
  const from = fullDate(list.validFrom);

  const toggle = (id) => { const next = new Set(selected); if (next.has(id)) next.delete(id); else next.add(id); setPicked(next); setConfirming(false); };
  const excel = () => { download(transitionWorkbook(rows, plans, list), exportFileName(list)); setDownloaded(true); };
  const apply = async () => {
    setBusy(true); setError('');
    try {
      const done = await service.apply({ rows: rows.filter((row) => selected.has(row.studentId)), priceList: list }, user);
      setResults(done); setConfirming(false);
      if (onApplied) await onApplied(done);
    } catch (problem) {
      setError(problem?.message || 'Rakendamine ebaõnnestus.');
    } finally { setBusy(false); }
  };
  const applied = (results || []).filter((item) => item.status === 'applied').length;

  return (
    <Card className="pt" aria-labelledby="pt-title">
      <header className="pt__head">
        <h2 id="pt-title">Uued hinnad {titleDate(list.validFrom)}</h2>
        <p>Kõik aktiivsed õpilased: praegune tunnihind (€ / 60 min) ja hind alates {from}.</p>
      </header>

      <div className="pt__tiles">
        <div><strong>{summary.students}</strong><span>õpilast</span></div>
        <div><strong>{changeText(summary.monthlyChangeCents)}</strong><span>kuus (prognoos)</span></div>
        <div><strong>{summary.needsDecision}</strong><span>vajab otsust</span></div>
      </div>

      {rows.length ? (
        <table className="pt__table">
          <thead><tr><th aria-label="Rakenda" /><th scope="col">Õpilane</th><th scope="col">Praegu</th><th scope="col">{shortDate(list.validFrom)}</th><th aria-label="Märkused" /></tr></thead>
          <tbody>{rows.map((row) => <Row key={row.studentId} row={row} checked={selected.has(row.studentId)} onToggle={toggle} disabled={busy} newLabel={shortDate(list.validFrom)} />)}</tbody>
        </table>
      ) : <p className="pt__empty">Aktiivseid õpilasi ei ole.</p>}

      <div className="pt__actions">
        <Button variant="secondary" onClick={excel} disabled={!rows.length}>Laadi Excel</Button>
        <Button onClick={() => { setConfirming(true); setResults(null); }} disabled={!isAdmin || !summary.toApply || busy || confirming}>Rakenda alates {from}</Button>
      </div>
      <p className="pt__note">Tee enne varukoopia: laadi Excel alla. Detsembri tunnid jäävad vana hinnaga.{isAdmin ? '' : ' Rakendada saab ainult administraator.'}</p>

      {confirming ? (
        <div className="pt__confirm" role="group" aria-label="Kinnita rakendamine">
          <strong>Kirjutatakse {summary.toApply} {summary.toApply === 1 ? 'plaan' : 'plaani'}</strong>
          <p>Uus hind kehtib alates {from}. Praegune hind jääb plaani ajalukku ja varasemad tunnid jäävad selle hinnaga. Linnukeseta read ei muutu.</p>
          <p className={downloaded ? 'pt__backup is-done' : 'pt__backup'}>{downloaded ? 'Varukoopia on alla laaditud.' : 'Tee enne varukoopia: laadi Excel alla.'}</p>
          <div className="pt__actions">
            {downloaded ? null : <Button variant="secondary" onClick={excel}>Laadi Excel</Button>}
            <Button onClick={apply} loading={busy} disabled={!downloaded}>Kinnita ja rakenda ({summary.toApply})</Button>
            <Button variant="secondary" onClick={() => setConfirming(false)} disabled={busy}>Tühista</Button>
          </div>
        </div>
      ) : null}
      {error ? <p className="pt__error" role="alert">{error}</p> : null}

      {results ? (
        <div className="pt__results" role="status">
          <strong>Rakendatud {applied} / {results.length}</strong>
          <ul>{results.map((item) => <li key={item.studentId}><span>{item.studentName}</span><Chip tone={RESULT_TONE[item.status] || 'muted'}>{item.message}</Chip></li>)}</ul>
        </div>
      ) : null}
    </Card>
  );
}

// loads the cards, the plans and the price list; after „Rakenda” the plans are read again
const defaultRepository = {
  students: () => studentsService.list({ pageSize: 500, exhaustive: true }).then((result) => result.items || []),
  plans: () => revenuePlansService.list(),
  priceList: () => financeApi.priceList().then((result) => result?.priceList || null),
};

export function PriceTransitionSection({ repository = defaultRepository, service = priceTransitionService, download = downloadWorkbook }) {
  const { user } = useAuth();
  const [state, setState] = useState({ status: 'loading' });
  const read = useCallback(() => Promise.all([repository.students(), repository.plans(), repository.priceList()])
    .then(([students, plans, priceList]) => ({ status: 'ready', students, plans, priceList }))
    .catch((problem) => ({ status: 'error', message: problem?.message || '' })), [repository]);
  const load = useCallback(() => read().then(setState), [read]);
  useEffect(() => {
    let alive = true;
    read().then((next) => { if (alive) setState(next); });
    return () => { alive = false; };
  }, [read]);
  if (state.status === 'loading') return <LoadingState label="Laen hindu…" />;
  if (state.status === 'error') return <ErrorState message={state.message} onRetry={() => { setState({ status: 'loading' }); load(); }} />;
  return <PriceTransitionPanel students={state.students} plans={state.plans} priceList={state.priceList} user={user} service={service} download={download} onApplied={load} />;
}
