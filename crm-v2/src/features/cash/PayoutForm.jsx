import { Minus, X } from 'lucide-react';
import { useState } from 'react';
import { Button, Card, Input, Select } from '../../components/ui/index.js';
import { financeRequestId } from '../../services/firebase/financeApi.js';
import { euro, PAYOUT_CATEGORIES, payoutMonthChoices, todayIso } from './cashModel.js';

// „Maksin välja” (owner 2026-12-14, mockup kassa-valjamakse): the admin records cash that left the box — a salary, a
// purchase, rent / utilities, something else. The server checks everything again (functions/cash-core.js payoutEntry):
// admin only, never more than is in hand, a salary names its person and its month. One request id per opened form:
// a double click or a retry after a network error never writes the payout twice.
const OTHER = '__other';

export default function PayoutForm({ api, people = [], availableCents = 0, onClose, onDone }) {
  const months = payoutMonthChoices();
  const [values, setValues] = useState(() => ({ category: 'palk', toUid: '', toName: '', forMonth: months[0].value, amount: '', paidAt: todayIso(), note: '' }));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [requestId] = useState(() => financeRequestId('cash_payout'));
  const set = (patch) => setValues((current) => ({ ...current, ...patch }));
  const salary = values.category === 'palk';
  const typedName = values.toUid === OTHER;
  const person = people.find((item) => item.uid === values.toUid);

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      await api.recordCashPayout({
        category: values.category, amount: values.amount, paidAt: values.paidAt, note: values.note, requestId,
        ...(person ? { toUid: person.uid } : { toName: typedName ? values.toName : '' }),
        ...(salary ? { forMonth: values.forMonth } : {}),
      });
      const who = person?.name || (typedName ? values.toName.trim() : '');
      await onDone?.(`Väljamakse on kirjas: ${values.amount.trim()} €${who ? ` · ${who}` : ''}.`);
    } catch (caught) { setError(caught.message || 'Salvestamine ebaõnnestus.'); setBusy(false); }
  };

  return (
    <Card as="section" className="cash-payout" aria-label="Maksin välja">
      <header className="cash-payout__head">
        <div>
          <h2><Minus size={18} aria-hidden="true" /> Maksin välja</h2>
          <p className="form-hint">Sularaha, mis läks kassast välja: palk, ost, üür. Ei mõjuta arveid ega õpilaste tunde.</p>
        </div>
        <button type="button" className="icon-button" aria-label="Sulge vorm" onClick={onClose}><X size={18} aria-hidden="true" /></button>
      </header>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <form className="cash-payout__form" onSubmit={submit}>
        <fieldset className="cash-payout__chips">
          <legend>Mille eest</legend>
          {PAYOUT_CATEGORIES.map((item) => (
            <label key={item.id} className={values.category === item.id ? 'is-chosen' : ''}>
              <input type="radio" name="cash-payout-category" value={item.id} checked={values.category === item.id} onChange={() => set({ category: item.id })} />
              <span>{item.label}</span>
            </label>
          ))}
        </fieldset>
        <div className="cash-payout__pair">
          <Select label="Kellele" value={values.toUid} onChange={(event) => set({ toUid: event.target.value })} required={salary}>
            <option value="">{salary ? 'Vali inimene…' : 'Pole oluline'}</option>
            {people.map((item) => <option key={item.uid} value={item.uid}>{item.name}</option>)}
            <option value={OTHER}>Keegi teine (kirjutan nime)</option>
          </Select>
          {salary ? <Select label="Mis kuu eest (palk)" value={values.forMonth} onChange={(event) => set({ forMonth: event.target.value })} required>
            {months.map((month) => <option key={month.value} value={month.value}>{month.label}</option>)}
          </Select> : null}
        </div>
        {typedName ? <Input label="Saaja nimi" value={values.toName} onChange={(event) => set({ toName: event.target.value })} placeholder="nt pood või inimese nimi" maxLength={120} required={salary} /> : null}
        <div className="cash-payout__pair">
          <Input label="Summa (€)" inputMode="decimal" value={values.amount} onChange={(event) => set({ amount: event.target.value })} placeholder="0,00" required />
          <Input label="Kuupäev" type="date" max={todayIso()} value={values.paidAt} onChange={(event) => set({ paidAt: event.target.value })} required />
        </div>
        <p className="form-hint">Sinu käes on praegu {euro(availableCents)} — rohkem välja maksta ei saa.</p>
        <Input label="Märkus (valikuline)" value={values.note} onChange={(event) => set({ note: event.target.value })} placeholder="nt 44 tundi × 10 €" maxLength={500} />
        <div><Button type="submit" variant="accent" loading={busy} disabled={!values.amount.trim()}>Märgi väljamakstuks</Button></div>
      </form>
    </Card>
  );
}
