import { Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import { Button, Card } from '../../components/ui/index.js';
import { formatMoney } from '../../components/charts/format.js';
import { accountWarning, bankMonth, categoriesOf, newBankLines, parseStatementLines, rememberAccount } from './bankLines.js';

// „Pank ise arvutab” (owner 2026-12-05): the LHV statement of the firm („Firma”) or of the owner's own account
// („Minu raha”). Upload the CSV, the bank's lines sort themselves into categories; a line the rules don't know waits in
// „Kontrolli” until the owner picks its category (and the next line from the same counterparty follows).
const money = (cents) => formatMoney(Math.round(cents || 0));
const dayLabel = (date) => (date ? date.split('-').reverse().slice(0, 2).join('.') : '');
const parseEuros = (value) => Math.round(Number(String(value).replace(',', '.').replace(/\s/g, '')) * 100);

function LineRow({ line, scope, onCategory }) {
  const [busy, setBusy] = useState(false);
  const options = categoriesOf(scope).filter((item) => item.kind === (line.amountCents > 0 ? 'in' : 'out'));
  const pick = async (event) => {
    if (!event.target.value) return;
    setBusy(true);
    try { await onCategory(line, event.target.value); } finally { setBusy(false); }
  };
  return (
    <div className="fm-bank__line">
      <span>{dayLabel(line.date)}</span>
      <span className="fm-bank__who"><strong>{line.counterparty || '—'}</strong><small>{line.description}</small></span>
      <strong className={line.amountCents > 0 ? 'is-in' : 'is-out'}>{line.amountCents > 0 ? '+' : '−'}{money(Math.abs(line.amountCents))}</strong>
      <select aria-label={`Kategooria: ${line.counterparty}`} value={line.categoryKey || ''} disabled={busy} onChange={pick}>
        <option value="">Kontrolli…</option>
        {options.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
      </select>
    </div>
  );
}

export default function BankCard({ scope, month, lines, who, balanceCents, balanceDate, onImport, onCategory, onSaveBalance }) {
  const fileRef = useRef(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [showAll, setShowAll] = useState(false);
  const [balance, setBalance] = useState('');
  const [pending, setPending] = useState(null);
  const view = bankMonth({ lines, scope, month, who, balanceCents, balanceDate });
  const title = scope === 'personal' ? 'Minu konto (LHV)' : 'Firma pank (LHV)';

  const save = async (parsed) => {
    setBusy(true); setMessage(''); setPending(null);
    try {
      const fresh = newBankLines(scope, parsed.lines, new Set(lines.map((line) => line.id)), lines);
      if (fresh.length) await onImport(fresh);
      rememberAccount(scope, parsed.ownAccount);
      const skipped = parsed.lines.length - fresh.length;
      setMessage(`Lisatud ${fresh.length} uut rida${skipped ? `, ${skipped} olid juba olemas` : ''}${parsed.errors.length ? ` · ${parsed.errors.length} rida ei saanud lugeda` : ''}.`);
    } catch (caught) {
      setMessage(caught.message || 'Väljavõtet ei saanud laadida.');
    } finally { setBusy(false); }
  };
  const upload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setMessage(''); setPending(null);
    const parsed = parseStatementLines(await file.text());
    if (!parsed.lines.length) { setMessage(parsed.errors[0] || 'Failis pole pangaridu.'); return; }
    const warning = accountWarning(scope, parsed.ownAccount);
    if (warning) { setPending({ parsed, warning }); return; }
    await save(parsed);
  };
  const saveBalance = async (event) => {
    event.preventDefault();
    const cents = parseEuros(balance);
    if (!Number.isFinite(cents) || String(balance).trim() === '') return;
    await onSaveBalance(cents, view.lastDate || new Date().toISOString().slice(0, 10));
    setBalance('');
  };

  const shown = showAll ? view.lines : view.toCheck;
  return (
    <Card className="fm-bank">
      <div className="fm-rows__head">
        <h2>{title}</h2>
        <div className="fm-rows__add">
          <input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={upload} aria-label="LHV väljavõte (CSV)" />
          <Button variant="secondary" loading={busy} onClick={() => fileRef.current?.click()}><Upload size={16} /> Laadi LHV väljavõte</Button>
        </div>
      </div>
      {message ? <p className="fm-note" role="status">{message}</p> : null}
      {pending ? <div className="fm-bank__warn" role="alert"><span>{pending.warning}</span><Button variant="secondary" onClick={() => save(pending.parsed)}>Laadi ikkagi</Button><Button variant="ghost" onClick={() => setPending(null)}>Loobu</Button></div> : null}
      {!view.total ? <p className="fm-note">Internetipangas: Konto väljavõte → periood → „Laadi alla CSV”. Sama perioodi võib laadida mitu korda — topelt ridu ei teki.</p> : <>
        <div className="fm-tiles">
          <div><span>Pangas praegu</span><strong>{view.balance ? money(view.balance.cents) : '— €'}</strong><small>{view.balance ? `seis ${dayLabel(view.balance.date)}` : 'sisesta saldo allpool'}</small></div>
          <div><span>Sisse</span><strong className="is-good">{money(view.inCents)}</strong><small>{view.lines.filter((line) => line.amountCents > 0).length} rida</small></div>
          <div><span>Välja</span><strong className="is-bad">{money(view.outCents)}</strong><small>{view.lines.filter((line) => line.amountCents < 0).length} rida</small></div>
          <div><span>Kontrolli</span><strong className={view.toCheck.length ? 'is-warn' : 'is-good'}>{view.toCheck.length}</strong><small>viimane rida {dayLabel(view.lastDate)}</small></div>
        </div>
        {view.byCategory.length ? <div className="fm-bank__cats">
          {view.byCategory.map((group) => <div key={group.key} className="fm-bank__cat"><span>{group.label}</span><small>{group.count}×</small><strong className={group.cents > 0 ? 'is-in' : 'is-out'}>{group.cents > 0 ? '+' : '−'}{money(Math.abs(group.cents))}</strong></div>)}
        </div> : null}
        <div className="fm-rows__head fm-bank__listhead">
          <h3>{showAll ? `Kõik kuu read (${view.count})` : `Kontrolli (${view.toCheck.length})`}</h3>
          <Button variant="ghost" onClick={() => setShowAll((value) => !value)}>{showAll ? 'Ainult kontrollida' : 'Näita kõiki'}</Button>
        </div>
        {shown.length ? shown.map((line) => <LineRow key={line.id} line={line} scope={scope} onCategory={onCategory} />) : <p className="fm-note">Kõik selle kuu read on kategooriates.</p>}
        {!view.balance ? <form className="fm-bank__balance" onSubmit={saveBalance}>
          <label>Saldo internetipangas {view.lastDate ? `${dayLabel(view.lastDate)} õhtul` : 'praegu'}<input inputMode="decimal" placeholder="€" value={balance} onChange={(event) => setBalance(event.target.value)} /></label>
          <Button type="submit" variant="secondary">Salvesta saldo</Button>
        </form> : null}
      </>}
    </Card>
  );
}
