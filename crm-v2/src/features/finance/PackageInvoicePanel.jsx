import { Check, Coins, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Card, EmptyState, Input, LoadingState } from '../../components/ui/index.js';
import { toIsoDate } from '../calendar/calendarView.js';
import { groupsService } from '../../services/firebase/groups.js';
import { lessonTokensService } from '../../services/firebase/lessonTokens.js';
import { manualInvoiceApi } from '../../services/firebase/manualInvoiceApi.js';
import { parentsService } from '../../services/firebase/parents.js';
import { scheduleService } from '../../services/firebase/schedule.js';
import { defaultBillingMonth, GROUP_PRICE_MISSING, shiftMonth } from './monthlyBilling.js';
import { packageBillingRows, packageDue, packageInvoiceGroups, packageInvoiceRequest } from './packageBilling.js';
import { TOKEN_INVOICE_NOT_SENT } from './tokenInvoiceRows.js';
import './packageInvoicePanel.css';

const money = (cents) => new Intl.NumberFormat('et-EE', { style: 'currency', currency: 'EUR' }).format(Number(cents || 0) / 100);
const monthName = (month) => new Date(`${month}-15T12:00:00`).toLocaleDateString('et-EE', { month: 'long', year: 'numeric' });
const STATUS = {
  ready: { label: 'Arvele', tone: 'info' },
  covered: { label: 'Tunde piisab', tone: 'success' },
  'no-lessons': { label: 'Tunde pole', tone: 'neutral' },
  'no-price': { label: 'Hind puudub', tone: 'danger' },
  past: { label: 'Kuu on möödas', tone: 'neutral' },
};

// „Tunnipaketi arved” (owner 2026-12-03, mockup 3): the month's package invoices with one button. Every card on lesson
// packages, the lessons it still needs paid to the end of the month (packageBilling.js); a line that its packages or an
// unpaid package invoice already cover is not offered. Every line can be switched off or its number changed; one invoice
// per payer. Invoices are only created, never e-mailed from here (Oleksiy 2026-11-06): „Saada” in the invoice list.
export default function PackageInvoicePanel({
  students = [], plans = [], lessons = [], invoices = [], month: controlledMonth, onMonthChange, onChanged,
  scheduleRepository = scheduleService, groupRepository = groupsService, parentRepository = parentsService,
  tokensRepository = lessonTokensService, invoiceApi = manualInvoiceApi, today = toIsoDate(new Date()),
}) {
  const [localMonth, setLocalMonth] = useState(() => defaultBillingMonth());
  const month = controlledMonth || localMonth;
  const setMonth = (value) => { setLocalMonth(value); onMonthChange?.(value); setProgress(''); setError(''); };
  const [data, setData] = useState({ loading: true, schedule: [], groups: [], parents: [], packages: [], owed: [], error: '' });
  const [reloadKey, setReloadKey] = useState(0);
  // the admin's choices per month: lines switched off, changed numbers, another due date (every line is on by default)
  const [offBy, setOffBy] = useState({});
  const [countsBy, setCountsBy] = useState({});
  const [dueBy, setDueBy] = useState({});
  const off = offBy[month] || new Set();
  const counts = countsBy[month] || {};
  const due = dueBy[month] || packageDue(month, today);
  const setDue = (value) => setDueBy((current) => ({ ...current, [month]: value }));
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [showAll, setShowAll] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.all([
      scheduleRepository.list(),
      groupRepository.list(),
      parentRepository?.list ? parentRepository.list().catch(() => []) : [],
      tokensRepository.listCountedPackages(),
      tokensRepository.listOwed(),
    ]).then(([schedule, groups, parents, packages, owed]) => {
      if (alive) setData({ loading: false, schedule, groups: Array.isArray(groups) ? groups : groups?.items || [], parents: parents || [], packages, owed, error: '' });
    }).catch((caught) => { if (alive) setData((current) => ({ ...current, loading: false, error: caught.message || 'Pakette ei saanud laadida.' })); });
    return () => { alive = false; };
  }, [scheduleRepository, groupRepository, parentRepository, tokensRepository, reloadKey]);

  const rows = useMemo(() => (data.loading ? [] : packageBillingRows({ month, today, students, plans, lessons, invoices, ...data })), [data, month, today, students, plans, lessons, invoices]);
  const ready = rows.filter((row) => row.status === 'ready');
  const lessonsOf = (row) => (row.key in counts ? counts[row.key] : row.need);
  const selected = new Set(ready.filter((row) => !off.has(row.key)).map((row) => row.key));
  const chosen = ready.filter((row) => selected.has(row.key) && lessonsOf(row) > 0);
  const groups = packageInvoiceGroups(chosen);
  const totalCents = chosen.reduce((sum, row) => sum + lessonsOf(row) * row.priceCents, 0);
  const covered = rows.filter((row) => row.status === 'covered');
  const check = rows.filter((row) => row.status === 'no-price' || (row.status === 'ready' && (row.priceFallback || !row.payerEmail)));
  const visible = showAll ? rows : rows.filter((row) => row.status === 'ready' || row.status === 'no-price');

  const setOff = (next) => setOffBy((current) => ({ ...current, [month]: next }));
  const toggle = (key) => { const next = new Set(off); if (next.has(key)) next.delete(key); else next.add(key); setOff(next); };
  const setCount = (key, value) => setCountsBy((current) => ({ ...current, [month]: { ...(current[month] || {}), [key]: Math.max(0, Math.min(100, Math.floor(Number(value) || 0))) } }));

  const create = async () => {
    setBusy(true); setError('');
    let done = 0;
    try {
      for (const group of groups) {
        const request = packageInvoiceRequest(group, { due, lessonsOf });
        if (request.combined) await invoiceApi.createTokensCombined(request.payload);
        else await invoiceApi.createTokens(request.payload);
        done += 1;
        setProgress(`Loodud ${done} / ${groups.length}`);
      }
      setProgress(`Valmis: ${done} arvet. ${TOKEN_INVOICE_NOT_SENT}`);
    } catch (caught) {
      setError(`${caught.message || 'Arvete loomine katkes.'} Juba loodud arved (${done}) jäid alles ja neid enam ei pakuta.`);
    } finally {
      setBusy(false);
      setReloadKey((value) => value + 1);
      await onChanged?.();
    }
  };

  return (
    <Card className="package-invoices" id="tunnipaketid">
      <div className="section-heading">
        <div>
          <span className="eyebrow">Tunnipaketid</span>
          <h2>Tunnipaketi arved · {monthName(month)}</h2>
          <p className="form-hint">Tunnid kalendrist kuu lõpuni miinus tunnid paketis ja tasumata paketiarvetel. Kellel tunde piisab, sellele arvet ei tehta.</p>
        </div>
      </div>
      <div className="package-invoices__controls">
        <Button variant="secondary" aria-label="Eelmine kuu" onClick={() => setMonth(shiftMonth(month, -1))}>‹</Button>
        <Input label="Arvelduskuu" type="month" value={month} onChange={(event) => event.target.value && setMonth(event.target.value)} />
        <Button variant="secondary" aria-label="Järgmine kuu" onClick={() => setMonth(shiftMonth(month, 1))}>›</Button>
        <Input label="Maksetähtaeg" type="date" value={due} min={today} onChange={(event) => event.target.value && setDue(event.target.value)} />
      </div>
      {data.loading ? <LoadingState label="Loen pakette ja tunniplaani…" /> : (
        <>
          <div className="package-invoices__sum" data-testid="package-summary">
            <div><span>Arveid</span><strong>{groups.length}</strong></div>
            <div><span>Summa</span><strong>{money(totalCents)}</strong></div>
            <div><span>Tunde piisab, arvet pole vaja</span><strong>{covered.length}</strong></div>
            <div className={check.length ? 'is-warn' : ''}><span>Vajab kontrolli</span><strong>{check.length}</strong></div>
          </div>
          {data.error ? <p className="form-error" role="alert">{data.error}</p> : null}
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          {!visible.length ? <EmptyState title={rows.length ? 'Kõigil on tunde piisavalt' : 'Tunnipaketiga õpilasi pole'} description={rows.length ? 'Selle kuu tunnid on paketis või tasumata paketiarvel olemas.' : 'Õpilase kaardil: Finantsid → Arveldus → Tunnipakett.'} action={<Coins size={28} />} /> : (
            <div className="package-invoices__table" role="table" aria-label={`Tunnipaketi arved ${month}`}>
              <div className="package-invoices__head" role="row"><span /><span>Maksja / õpilane</span><span>Pakett</span><span>Tunde ees</span><span>Paketis alles</span><span>Arvele</span><span>Summa</span><span>Olek</span></div>
              {visible.map((row) => {
                const status = STATUS[row.status];
                const count = lessonsOf(row);
                const isReady = row.status === 'ready';
                return (
                  <div key={row.key} className={`package-invoices__row${isReady && !selected.has(row.key) ? ' is-off' : ''}`} role="row">
                    <span>{isReady ? <input type="checkbox" aria-label={`Vali ${row.student.name} ${row.label}`} checked={selected.has(row.key)} onChange={() => toggle(row.key)} /> : null}</span>
                    <span>
                      <strong>{row.student.parentName || row.student.payerName || row.student.name}</strong>
                      <small>{row.student.parentName || row.student.payerName ? row.student.name : 'õpilane maksab ise'}{row.payerEmail ? '' : ' · e-post puudub'}</small>
                    </span>
                    <span>{row.label}{row.priceCents ? <small>{money(row.priceCents)} / tund</small> : null}{row.priceFallback && isReady ? <small className="action-error" role="note">{GROUP_PRICE_MISSING}</small> : null}</span>
                    <span>{row.aheadCredits}<small>{row.lessonsInMonth} selles kuus{row.owedCredits ? ` · ${row.owedCredits} võlgu` : ''}</small></span>
                    <span>{row.left}{row.pendingCredits ? <small>+{row.pendingCredits} tasumata arvel {row.pendingNums.join(', ')}</small> : null}</span>
                    <span>{isReady ? <input className="package-invoices__count" type="number" min="0" max="100" inputMode="numeric" aria-label={`Tunde arvele: ${row.student.name} ${row.label}`} value={count} onChange={(event) => setCount(row.key, event.target.value)} /> : '—'}</span>
                    <span><strong>{isReady && count ? money(count * row.priceCents) : '—'}</strong></span>
                    <span><Badge tone={status.tone}>{status.label}</Badge></span>
                  </div>
                );
              })}
            </div>
          )}
          <div className="package-invoices__footer">
            <span aria-live="polite">{busy ? progress : `Valitud ${chosen.length} / ${ready.length} rida → ${groups.length} arvet · ${money(totalCents)}`}</span>
            <label className="checkbox-field"><input type="checkbox" checked={showAll} onChange={(event) => setShowAll(event.target.checked)} /> <span>Näita ka neid, kellel tunde piisab ({rows.filter((row) => row.status !== 'ready' && row.status !== 'no-price').length})</span></label>
            {check.length ? <span className="package-invoices__warn"><TriangleAlert size={16} /> {check.length} rida vajab kontrolli: hind või e-post puudub.</span> : null}
            <div>
              <Button variant="secondary" disabled={busy || !ready.length} onClick={() => setOff(new Set())}>Vali kõik</Button>
              <Button variant="secondary" disabled={busy || !selected.size} onClick={() => setOff(new Set(ready.map((row) => row.key)))}>Tühista valik</Button>
              <Button disabled={busy || !groups.length} loading={busy} onClick={create}><Coins size={17} /> Koosta {groups.length} arvet · {money(totalCents)}</Button>
            </div>
          </div>
          <p className="form-hint">Ühe maksja (lapsevanema) kõik lapsed ja ained on ühel arvel. {TOKEN_INVOICE_NOT_SENT.replace('Arve on loodud, aga EI OLE saadetud. ', 'Arveid ei saadeta automaatselt: ')} Tunnid lisatakse kaardile pärast makset.</p>
          {progress.startsWith('Valmis') ? <p className="package-invoices__done" role="status"><Check size={16} /> {progress}</p> : null}
        </>
      )}
    </Card>
  );
}
