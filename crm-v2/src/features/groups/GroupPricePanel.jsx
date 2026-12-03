import { Check, Coins } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Input, Select } from '../../components/ui/index.js';
import { lessonTokensService } from '../../services/firebase/lessonTokens.js';
import { BILLING_MODES, LESSON_MINUTES, revenuePlansService } from '../../services/firebase/revenuePlans.js';
import { groupPriceRows, groupStandardPrice, planValuesWithGroupPrice, weeklyGroupLessons } from './groupPricing.js';

const money = (cents) => new Intl.NumberFormat('et-EE', { style: 'currency', currency: 'EUR' }).format((Number(cents) || 0) / 100);
const MODE_SHORT = { advance: 'Kuu ette', actual: 'Pärast toimunud tunde', current: 'Jooksev kuu', package: 'Tunnipakett' };

/**
 * „Hind ja tunnid” (owner 2026-12-03, mockup 2): the group's price set once. The admin sees every child's group price
 * (the group's own, the child's own = a discount, or none), ticks the children and saves the price to their plans.
 * Admin only: prices are read from and written to studentRevenuePlans, never to the group (teachers read groups).
 */
export default function GroupPricePanel({ group, members = [], user, planRepository = revenuePlansService, tokensRepository = lessonTokensService }) {
  const [data, setData] = useState({ loading: true, plans: [], packages: [], error: '' });
  const [reloadKey, setReloadKey] = useState(0);
  const [price, setPrice] = useState(null);
  const [minutes, setMinutes] = useState(null);
  const [packageBilling, setPackageBilling] = useState(true);
  const [off, setOff] = useState(() => new Set());
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    Promise.all([planRepository.list(), tokensRepository?.listCountedPackages ? tokensRepository.listCountedPackages().catch(() => []) : []])
      .then(([plans, packages]) => { if (alive) setData({ loading: false, plans, packages, error: '' }); })
      .catch((caught) => { if (alive) setData({ loading: false, plans: [], packages: [], error: caught.message || 'Hindu ei saanud lugeda.' }); });
    return () => { alive = false; };
  }, [planRepository, tokensRepository, reloadKey]);

  const rows = useMemo(() => groupPriceRows({ group, members, plans: data.plans, packages: data.packages }), [group, members, data]);
  const standard = groupStandardPrice(rows);
  const lessonMinutes = Number((group.lessons || [])[0]?.duration) || 60;
  // the form starts from the group's price (or the lesson length of the group when nobody has a price yet)
  const priceText = price ?? (standard ? String(standard.lessonPriceCents / 100).replace('.', ',') : '');
  const minutesValue = minutes ?? String(standard?.lessonMinutes || (LESSON_MINUTES.includes(lessonMinutes) ? lessonMinutes : 60));
  const priceCents = Math.round(Number(String(priceText).replace(',', '.')) * 100);
  const validPrice = Number.isFinite(priceCents) && priceCents > 0 && priceCents <= 1000000;
  // ticked by default: every child without its own price; a child with its own price (a discount) only when ticked
  const chosen = rows.filter((row) => (row.status === 'own' ? off.has(row.student.id) : !off.has(row.student.id)));
  const changes = chosen.filter((row) => !row.price || row.price.lessonPriceCents !== priceCents || String(row.price.lessonMinutes) !== String(minutesValue));
  const toggle = (id) => setOff((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const isChosen = (row) => chosen.includes(row);

  const save = async () => {
    setBusy(true); setError(''); setDone('');
    let saved = 0;
    try {
      for (const row of changes) {
        const values = planValuesWithGroupPrice(row.plan, { subject: group.subject, priceCents, minutes: Number(minutesValue), weekly: weeklyGroupLessons(group), packageBilling });
        await planRepository.save(row.student, values, user, row.plan);
        saved += 1;
      }
      setDone(`Salvestatud ${saved} lapse hind.`);
      setOff(new Set());
    } catch (caught) {
      setError(`${caught.message || 'Hinda ei saanud salvestada.'} Salvestatud enne viga: ${saved}.`);
    } finally {
      setBusy(false);
      setReloadKey((value) => value + 1);
    }
  };

  return (
    <section className="group-price" aria-label="Hind ja tunnid">
      <h3><Coins size={17} /> Hind ja tunnid</h3>
      <p className="form-hint">Grupi hind kehtib kõigile grupi lastele ({group.subject}). Hind salvestub iga lapse arveldusse; õpetajad seda ei näe. Lapsel, kellel on oma hind (soodustus), jääb see alles, kui sa teda ei vali.</p>
      {data.error ? <p className="form-error" role="alert">{data.error}</p> : null}
      {data.loading ? <p className="form-hint">Loen hindu…</p> : (
        <>
          <div className="group-price__form">
            <Input label="Hind lapsevanemale (€ ühe tunni eest)" inputMode="decimal" value={priceText} onChange={(event) => setPrice(event.target.value)} placeholder="40" />
            <Select id={`gp-minutes-${group.id}`} label="Tunni pikkus" value={minutesValue} onChange={(event) => setMinutes(event.target.value)}>
              {LESSON_MINUTES.map((value) => <option key={value} value={value}>{value} min</option>)}
            </Select>
            <label className="checkbox-field"><input type="checkbox" checked={packageBilling} onChange={(event) => setPackageBilling(event.target.checked)} /> <span>Uued lapsed tunnipaketil (arve iga kuu selle kuu grupitundide eest)</span></label>
          </div>
          <div className="group-price__list" role="table" aria-label="Laste hinnad">
            <div className="group-price__row group-price__head" role="row"><span /><span>Laps</span><span>Grupi hind</span><span>Arveldus</span><span>Paketis</span></div>
            {rows.map((row) => (
              <div key={row.student.id} className="group-price__row" role="row">
                <span><input type="checkbox" aria-label={`Vali ${row.student.name}`} checked={isChosen(row)} onChange={() => toggle(row.student.id)} /></span>
                <span><strong>{row.student.name}</strong></span>
                <span>
                  {row.status === 'none' ? <Badge tone="warning">hind puudub</Badge> : null}
                  {row.status === 'group' ? <>{money(row.price.lessonPriceCents)} / {row.price.lessonMinutes} min <Badge tone="success">grupi hind</Badge></> : null}
                  {row.status === 'own' ? <>{money(row.price.lessonPriceCents)} / {row.price.lessonMinutes} min <Badge tone="info">oma hind</Badge></> : null}
                </span>
                <span>{row.plan ? MODE_SHORT[row.billingMode] || BILLING_MODES.find((mode) => mode.id === row.billingMode)?.label || '—' : <small>{packageBilling ? 'luuakse: Tunnipakett' : 'luuakse: Kuu ette'}</small>}</span>
                <span>{row.left === null ? '—' : `${row.left} alles`}</span>
              </div>
            ))}
          </div>
          {error ? <p className="form-error" role="alert">{error}</p> : null}
          {done ? <p className="group-price__done" role="status"><Check size={15} /> {done}</p> : null}
          <div className="group-price__footer">
            <span className="form-hint">{changes.length ? `Muutub ${changes.length} lapse hind → ${validPrice ? money(priceCents) : '—'} / ${minutesValue} min` : 'Valitud lastel on see hind juba olemas.'}</span>
            <Button disabled={busy || !validPrice || !changes.length} loading={busy} onClick={save}>Salvesta hind valitud lastele ({changes.length})</Button>
          </div>
          <p className="form-hint">Kuu tunnipaketi arved: Finantsid → Arvete koostamine → „Tunnipaketi arved”.</p>
        </>
      )}
    </section>
  );
}
