import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button, Card } from '../../components/ui/index.js';
import { formatMoney } from '../../components/charts/format.js';

// „Firma kuu” / „Minu raha” rows: the month's events by day and the owner's own lines (+ Tulu / + Kulu / + Sain raha).
const money = (cents) => formatMoney(Math.round(cents || 0));
const ENTRY_KINDS = {
  in: { title: 'Lisa tulu', kind: 'in', method: 'bank', placeholder: 'nt Ruumi rent' },
  out: { title: 'Lisa kulu', kind: 'out', method: 'bank', placeholder: 'nt Üür Laki 11b' },
  cash: { title: 'Sain sularaha', kind: 'in', method: 'cash', placeholder: 'nt Milan · detsember' },
};

function EntryForm({ type, today, onSave, onClose, bankLabel }) {
  const preset = ENTRY_KINDS[type];
  const [date, setDate] = useState(today);
  const [label, setLabel] = useState('');
  const [euros, setEuros] = useState('');
  const [method, setMethod] = useState(preset.method);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (event) => {
    event.preventDefault();
    const amountCents = Math.round(Number(String(euros).replace(',', '.').replace(/\s/g, '')) * 100);
    if (!label.trim() || !(amountCents > 0)) { setError('Kirjuta nimetus ja summa.'); return; }
    setBusy(true); setError('');
    try { await onSave({ date, label, amountCents, kind: preset.kind, method }); onClose(); }
    catch (caught) { setError(caught.message || 'Rida ei saanud salvestada.'); setBusy(false); }
  };
  return (
    <form className="fm-entry" onSubmit={submit} aria-label={preset.title}>
      <strong>{preset.title}</strong>
      <input aria-label="Kuupäev" type="date" value={date} onChange={(event) => setDate(event.target.value)} />
      <input aria-label="Nimetus" placeholder={preset.placeholder} value={label} onChange={(event) => { setLabel(event.target.value); setError(''); }} />
      <input aria-label="Summa eurodes" inputMode="decimal" placeholder="€" value={euros} onChange={(event) => { setEuros(event.target.value); setError(''); }} />
      {type === 'cash' ? null : <select aria-label="Kuidas" value={method} onChange={(event) => setMethod(event.target.value)}><option value="bank">{bankLabel}</option><option value="cash">sularaha</option></select>}
      <Button type="submit" loading={busy}>Salvesta</Button>
      <Button type="button" variant="secondary" onClick={onClose}>Loobu</Button>
      {error ? <span className="field__error" role="alert">{error}</span> : null}
    </form>
  );
}

export default function FirmRows({ feed, today, month, onAdd, onRemove, bankLabel = 'pank' }) {
  const [adding, setAdding] = useState('');
  const [showAll, setShowAll] = useState(false);
  return (
    <Card>
      <div className="fm-rows__head">
        <h2>Read</h2>
        <div className="fm-rows__add">
          <Button variant="secondary" onClick={() => setAdding('in')}><Plus size={16} /> Tulu</Button>
          <Button variant="secondary" onClick={() => setAdding('out')}><Plus size={16} /> Kulu</Button>
          <Button variant="secondary" onClick={() => setAdding('cash')}><Plus size={16} /> Sain sularaha</Button>
        </div>
      </div>
      {adding ? <EntryForm key={adding} type={adding} bankLabel={bankLabel} today={today.slice(0, 7) === month ? today : `${month}-01`} onClose={() => setAdding('')} onSave={onAdd} /> : null}
      {feed.length ? <div className="fm-rows" role="table" aria-label="Kuu read">
        {(showAll ? feed : feed.slice(0, 25)).map((row) => (
          <div key={row.key} className="fm-rows__row" role="row">
            <span role="cell">{row.date.split('-').reverse().slice(0, 2).join('.')}</span>
            <span role="cell">{row.label}{row.own ? <small> · minu rida</small> : null}</span>
            <span role="cell" className="fm-rows__method">{row.method}</span>
            <span role="cell" className={row.sign < 0 ? 'is-out' : row.earned ? 'is-earned' : 'is-in'}>{row.sign < 0 ? '− ' : '+ '}{money(row.cents)}</span>
            <span role="cell">{row.own ? <button type="button" className="icon-button" aria-label={`Eemalda rida ${row.label}`} onClick={() => onRemove(row.id)}><Trash2 size={15} /></button> : null}</span>
          </div>
        ))}
      </div> : <p className="fm-note">Selles kuus ridu veel pole.</p>}
      {feed.length > 25 ? <Button variant="secondary" onClick={() => setShowAll((value) => !value)}>{showAll ? 'Näita vähem' : `Näita kõiki (${feed.length})`}</Button> : null}
    </Card>
  );
}

// owner 2026-12-04 (point 4): lessons a teacher has not marked yet — not in „Teenitud” until marked
export function UnmarkedCard({ unmarked }) {
  if (!unmarked.length) return null;
  const count = unmarked.reduce((total, row) => total + row.count, 0);
  const cents = unmarked.reduce((total, row) => total + row.cents, 0);
  const day = (iso) => iso.split('-').reverse().slice(0, 2).join('.');
  return (
    <div className="fm-unmarked" role="region" aria-label="Märkimata tunnid">
      <div className="fm-unmarked__head"><strong>Märkimata tunnid: {count} · ≈ {money(cents)}</strong><small>ei ole veel „Teenitud” sees</small></div>
      {unmarked.map((row) => (
        <details key={row.teacher}>
          <summary><span>{row.teacher} · {row.count} {row.count === 1 ? 'tund' : 'tundi'} · {row.count === 1 ? '' : 'vanim '}{day(row.oldest)}</span><span>{money(row.cents)}</span></summary>
          <ul>{row.lessons.map((lesson, at) => <li key={`${lesson.date}-${at}`}>{day(lesson.date)} · {lesson.studentName}</li>)}</ul>
        </details>
      ))}
      <small>Sinu enda tunnid loetakse kalendri järgi ka märkimata.</small>
    </div>
  );
}
