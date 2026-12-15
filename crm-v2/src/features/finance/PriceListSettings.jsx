import { useState } from 'react';
import { Button, Card, Input, LoadingState } from '../../components/ui/index.js';
import { financeApi } from '../../services/firebase/financeApi.js';
import { displayDate } from './finance.js';
import { RATE_ROWS, validatePriceList } from './priceList.js';
import { DISCOUNT_HOURLY_RATES_CENTS, STANDARD_HOURLY_RATE_CENTS, centsText, parseRateCents } from './priceTerms.js';
import { usePriceList } from './usePriceList.js';
import './priceList.css';

const rateText = (cents) => (Number(cents) / 100).toFixed(2).replace('.', ',');
const formOf = (list) => ({
  validFrom: list.validFrom,
  rates: Object.fromEntries(RATE_ROWS.map(({ key }) => [key, rateText(list.rates[key])])),
  two: String(list.multiCourse.two),
  threePlus: String(list.multiCourse.threePlus),
});
const percentOf = (text) => (/^\d{1,2}$/.test(String(text).trim()) ? Number(String(text).trim()) : NaN);

/**
 * Finantsid → Seaded → „Hinnakiri” (owner 2026-12-13, mockup 1): the one place where the school's hourly rates and the
 * multi-course discount are written. Only an administrator sees and saves it (financeApi /price-list/save writes
 * accountingSettings/priceList with an audit line). A student's price comes from here by subject and level; the plans
 * themselves change only when a card is saved or the transition („Üleminek”) is applied — earlier lessons keep their price.
 */
export default function PriceListSettings({ api = financeApi }) {
  const loaded = usePriceList({ api });
  if (loaded.loading) return <Card><LoadingState inline label="Laen hinnakirja…" /></Card>;
  // a fresh form for every list that arrives (first load, after a save)
  return <PriceListForm key={`${loaded.updatedAt}|${loaded.priceList.validFrom}`} api={api} {...loaded} />;
}

function PriceListForm({ api, priceList, saved, updatedAt, updatedByName, error, reload }) {
  const [form, setForm] = useState(() => formOf(priceList));
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (patch) => { setForm((current) => ({ ...current, ...patch })); setMessage(''); };
  const save = async (event) => {
    event.preventDefault();
    const checked = validatePriceList({
      validFrom: form.validFrom,
      rates: Object.fromEntries(RATE_ROWS.map(({ key }) => [key, parseRateCents(form.rates[key])])),
      multiCourse: { two: percentOf(form.two), threePlus: percentOf(form.threePlus) },
    });
    setErrors(checked.errors);
    if (!checked.valid) return;
    setBusy(true);
    try {
      await api.savePriceList(checked.list);
      setMessage('Hinnakiri salvestatud.');
      setBusy(false);
      reload();
      return;
    } catch (failure) {
      setErrors({ form: failure?.message || 'Salvestamine ebaõnnestus.' });
    } finally {
      setBusy(false);
    }
  };
  const moved = form.validFrom !== priceList.validFrom && saved;
  return (
    <Card className="price-list">
      <div className="section-heading"><div><span className="eyebrow">Näeb ja muudab ainult administraator</span><h2>Hinnakiri</h2></div></div>
      <p className="price-list__lead">Kehtib alates {displayDate(priceList.validFrom)} · varasemad tunnid jäävad vana hinnaga{saved ? '' : ' · salvestamata: kehtivad omaniku otsuse (13.12.2026) väärtused'}</p>
      {error ? <p className="action-error" role="alert">{error} Näidatud on vaikimisi väärtused.</p> : null}
      <form className="price-list__form" onSubmit={save} aria-label="Hinnakiri">
        <table className="price-list__table">
          <thead><tr><th scope="col">Tase / suund</th><th scope="col">€ / 60 min</th><th scope="col">Enne</th></tr></thead>
          <tbody>
            {RATE_ROWS.map(({ key, label }) => <tr key={key}>
              <th scope="row">{label}</th>
              <td><Input aria-label={`${label}, € / 60 min`} inputMode="decimal" value={form.rates[key]} error={errors[`rate:${key}`]} onChange={(event) => set({ rates: { ...form.rates, [key]: event.target.value } })} /></td>
              <td className="price-list__before">{centsText(STANDARD_HOURLY_RATE_CENTS)}</td>
            </tr>)}
          </tbody>
        </table>
        <h3>Mitme kursuse soodustus (üks maksja)</h3>
        <table className="price-list__table">
          <thead><tr><th scope="col">Kursusi maksjal</th><th scope="col">Soodustus</th></tr></thead>
          <tbody>
            <tr><th scope="row">1</th><td>0 %</td></tr>
            <tr><th scope="row">2</th><td><span className="price-list__percent"><Input aria-label="Soodustus, 2 kursust (%)" inputMode="numeric" value={form.two} error={errors['multi:two']} onChange={(event) => set({ two: event.target.value })} /><span>% kõigile</span></span></td></tr>
            <tr><th scope="row">3 ja rohkem</th><td><span className="price-list__percent"><Input aria-label="Soodustus, 3 ja rohkem kursust (%)" inputMode="numeric" value={form.threePlus} error={errors['multi:threePlus']} onChange={(event) => set({ threePlus: event.target.value })} /><span>% kõigile</span></span></td></tr>
          </tbody>
        </table>
        <p className="price-list__hint">Kursus = õpilane × aine. Maksja on kaardiga seotud lapsevanem; kui vanemat pole, maksab õpilane ise. Soodustus on arvel eraldi real ja ümardatakse üks kord arve kohta (sendi täpsusega).</p>
        <div className="price-list__from">
          <Input label="Kehtib alates" type="date" value={form.validFrom} error={errors.validFrom} onChange={(event) => set({ validFrom: event.target.value })} />
          {moved ? <p className="price-list__hint" role="note">Uus alguskuupäev alustab uut hinnakirja: praegune jääb kehtima kuni {displayDate(form.validFrom)} (eelmise päevani) ja varasemad arved arvutatakse selle järgi.</p> : null}
        </div>
        <p className="price-list__note" role="note">Vanad soodushinnad {DISCOUNT_HOURLY_RATES_CENTS.map((cents) => centsText(cents)).join(' / ')} € / h lõpevad päev enne hinnakirja algust. Erihind jääb võimalikuks ainult põhjusega (nt kooli kulul) — õpilase kaardil „Erihind põhjusega”.</p>
        <p className="price-list__hint">Hinnakirja muutmine ei muuda ühegi õpilase salvestatud hinda: õpilase hind uueneb kaardi salvestamisel või üleminekuga. Grupitunni hind on kaardil eraldi ja hinnakirjast ei sõltu.</p>
        {errors.form ? <p className="action-error" role="alert">{errors.form}</p> : null}
        <div className="price-list__actions">
          {message ? <span role="status">{message}</span> : updatedAt ? <span className="price-list__hint">Viimati muudetud {displayDate(String(updatedAt).slice(0, 10))}{updatedByName ? ` · ${updatedByName}` : ''}</span> : null}
          <Button type="submit" loading={busy}>Salvesta hinnakiri</Button>
        </div>
      </form>
    </Card>
  );
}
