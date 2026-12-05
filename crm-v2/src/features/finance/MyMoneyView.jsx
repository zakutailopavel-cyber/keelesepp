import { Plus, Save, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button, Card } from '../../components/ui/index.js';
import { formatMoney } from '../../components/charts/format.js';
import DailyCurveChart from './DailyCurveChart.jsx';
import FirmRows, { UnmarkedCard } from './FirmRows.jsx';

// „Minu raha” (owner 2026-12-04): the owner's own money — his students, his costs, until the 10th. See personalDays.js.
const money = (cents) => formatMoney(Math.round(cents || 0));
const toCents = (text) => Math.round(Number(String(text).replace(',', '.').replace(/\s/g, '')) * 100) || 0;
const shortDate = (iso) => iso.split('-').reverse().join('.');

function PersonalCostsForm({ settings, today, onSave, onClose, bankBalance = null }) {
  const [costs, setCosts] = useState(() => (settings.personalCosts.length ? settings.personalCosts : [{ label: '', cents: 0, day: 1 }]).map((item) => ({ label: item.label, euros: item.cents ? String(item.cents / 100) : '', day: item.day })));
  const start = bankBalance ? settings.personalCashCents : settings.personalBalanceCents;
  const [balance, setBalance] = useState(start === null || start === undefined ? '' : String(start / 100));
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const patch = (index, value) => setCosts((list) => list.map((item, at) => (at === index ? { ...item, ...value } : item)));
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true); setMessage('');
    try {
      await onSave({
        personalCosts: costs.map((item) => ({ label: item.label, cents: toCents(item.euros), day: Number(item.day) || 0 })),
        ...(bankBalance
          ? { personalCashCents: String(balance).trim() === '' ? null : toCents(balance) }
          : { personalBalanceCents: String(balance).trim() === '' ? null : toCents(balance), personalBalanceDate: today }),
      });
      onClose();
    } catch (error) {
      setMessage(error.message || 'Ei saanud salvestada.');
      setBusy(false);
    }
  };
  return (
    <form className="fm-settings" onSubmit={submit}>
      <h3>Minu igakuised kulud</h3>
      <p className="form-hint">Kodu, auto, toit… Päev = millal raha läheb; „kuu jooksul” jagatakse päevadele. Näed ainult sina.</p>
      {costs.map((item, index) => (
        <div className="fm-settings__row" key={index}>
          <input aria-label={`Minu kulu ${index + 1} nimi`} placeholder="nt Kodu" value={item.label} onChange={(event) => patch(index, { label: event.target.value })} />
          <input aria-label={`Minu kulu ${index + 1} summa`} inputMode="decimal" placeholder="€" value={item.euros} onChange={(event) => patch(index, { euros: event.target.value })} />
          <select aria-label={`Minu kulu ${index + 1} päev`} value={item.day} onChange={(event) => patch(index, { day: Number(event.target.value) })}>
            <option value={0}>kuu jooksul</option>
            {Array.from({ length: 31 }, (_, at) => <option key={at + 1} value={at + 1}>{at + 1}. kuupäev</option>)}
          </select>
          <button type="button" className="icon-button" aria-label={`Eemalda minu kulu ${index + 1}`} onClick={() => setCosts((list) => list.filter((_, at) => at !== index))}><Trash2 size={16} /></button>
        </div>
      ))}
      <Button type="button" variant="secondary" onClick={() => setCosts((list) => [...list, { label: '', euros: '', day: 1 }])}><Plus size={16} /> Lisa kulu</Button>
      <h3>{bankBalance ? 'Sularaha käes' : 'Minu raha praegu'}</h3>
      <p className="form-hint">{bankBalance ? `Konto jääk tuleb väljavõttest (${money(bankBalance.cents)}); lisa ainult sularaha käes.` : 'Isiklik konto + sularaha käes täna.'}</p>
      <div className="fm-settings__row">
        <input aria-label={bankBalance ? 'Sularaha käes' : 'Minu raha praegu'} inputMode="decimal" placeholder="€" value={balance} onChange={(event) => setBalance(event.target.value)} />
      </div>
      <div className="fm-settings__actions">{message ? <span role="alert">{message}</span> : null}<Button type="button" variant="secondary" onClick={onClose}>Loobu</Button><Button type="submit" loading={busy}><Save size={16} /> Salvesta</Button></div>
    </form>
  );
}

export default function MyMoneyView({ mine, settings, today, month, onSaveSettings, onAdd, onRemove, bankBalance = null, bankCard = null }) {
  const [editing, setEditing] = useState(false);
  const { totals, tenth } = mine;
  return (
    <>
      <div className="fm-tiles">
        <div><span>Teenitud (minu õpilased)</span><strong>{money(totals.earnedCents)}</strong><small>{totals.lessons} tundi{totals.calendarCents ? ` · kalendri järgi ${money(totals.calendarCents)}` : ''} · kuu lõpuks ≈ {money(totals.forecastCents)}</small></div>
        <div><span>Laekunud</span><strong>{money(totals.receivedCents)}</strong><small>sularaha {money(totals.cashCents)} · konto {money(totals.bankCents)}</small></div>
        <div><span>Minu kulud</span><strong>{money(totals.costsCents)}</strong><small>kuus kokku {money(totals.monthCostsCents)}</small></div>
        <div className={tenth.diffCents < 0 ? 'is-short' : ''}><span>Kuni {shortDate(tenth.date).slice(0, 5)} {tenth.diffCents < 0 ? 'puudu' : 'üle'}</span><strong className={tenth.diffCents < 0 ? 'is-bad' : 'is-good'}>{money(Math.abs(tenth.diffCents))}</strong><small>{tenth.balanceCents === null ? 'sisesta „Minu raha praegu”' : `praegu ${money(tenth.balanceCents)}`} + tuleb {money(tenth.inCents)} − läheb {money(tenth.outCents)}</small></div>
      </div>

      <UnmarkedCard unmarked={mine.unmarked} />

      <Card>
        <DailyCurveChart dates={mine.dates} lines={mine.lines} days={mine.days} />
      </Card>

      <div className="fm-columns">
        <Card>
          <div className="fm-settings__toggle"><h2>Igakuised kulud</h2><Button variant="secondary" onClick={() => setEditing((value) => !value)}>{editing ? 'Sulge' : 'Muuda'}</Button></div>
          {editing ? <PersonalCostsForm settings={settings} today={today} bankBalance={bankBalance} onSave={onSaveSettings} onClose={() => setEditing(false)} /> : <>
            {settings.personalCosts.map((item) => <div key={item.label} className="fm-line"><span>{item.label}<small>{item.day ? `${item.day}. kuupäev` : 'kuu jooksul'}</small></span><span>{money(item.cents)}</span></div>)}
            {!settings.personalCosts.length ? <p className="fm-note">Lisa oma kulud (kodu, auto, toit…) nupuga „Muuda”.</p> : null}
            {bankBalance ? <p className="fm-note">Minu raha praegu: konto {money(bankBalance.cents)} ({shortDate(bankBalance.date)}) + sularaha {money(settings.personalCashCents || 0)} = {money(bankBalance.cents + (settings.personalCashCents || 0))}</p> : null}
            {!bankBalance && settings.personalBalanceCents !== null ? <p className="fm-note">Minu raha {settings.personalBalanceDate ? shortDate(settings.personalBalanceDate) : ''}: {money(settings.personalBalanceCents)}</p> : null}
          </>}
        </Card>
        <Card>
          <h2>Minu õpilased ({mine.directCount})</h2>
          {mine.students.map((row) => <div key={row.studentId} className="fm-line"><span>{row.name}<small>{row.lessons} tundi{row.plannedCents ? ` · ees ${money(row.plannedCents)}` : ''}</small></span><span>{money(row.cents)}</span></div>)}
          {!mine.students.length ? <p className="fm-note">Märgi õpilase kaardil „Maksab otse omanikule”.</p> : null}
        </Card>
      </div>

      <FirmRows feed={mine.feed} today={today} month={month} bankLabel="konto" onAdd={onAdd} onRemove={onRemove} />

      {bankCard}
    </>
  );
}
