import { CalendarRange, Check, FileText, Search, Send, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, Card, EmptyState, Input, LoadingState } from '../../components/ui/index.js';
import { invoiceDeliveryApi } from '../../services/firebase/financeApi.js';
import { groupsService } from '../../services/firebase/groups.js';
import { lessonsService } from '../../services/firebase/lessons.js';
import { manualInvoiceApi } from '../../services/firebase/manualInvoiceApi.js';
import { scheduleService } from '../../services/firebase/schedule.js';
import { parentsService } from '../../services/firebase/parents.js';
import { LESSON_MINUTES, revenuePlansService } from '../../services/firebase/revenuePlans.js';
import { studentsService } from '../../services/firebase/students.js';
import { unmarkedLessonsService } from '../../services/firebase/unmarkedLessons.js';
import { billingCheckRange } from '../calendar/unmarkedLessons.js';
import UnmarkedGate from './UnmarkedGate.jsx';
import { financialPeriodLabel } from './financialPeriod.js';
import { DUE_DAY_NOTE } from './dueDay.js';
import { usePriceList } from './usePriceList.js';
import { combinedMonthlyPayload, defaultBillingMonth, invoiceGroups, invoiceItems, monthlyBillingRows, monthlyInvoicePayload, shiftMonth } from './monthlyBilling.js';
import './monthlyInvoicePanel.css';

const money = (cents) => new Intl.NumberFormat('et-EE', { style: 'currency', currency: 'EUR' }).format(Number(cents || 0) / 100);
const num = (value) => String(Math.round(value * 100) / 100).replace('.', ',');
const dateLabel = (iso) => (iso ? new Date(`${iso}T12:00:00`).toLocaleDateString('et-EE') : '—');
const MODES = [['all', 'Kõik'], ['advance', 'Kuu ette'], ['actual', 'Toimunud tunnid'], ['current', 'Jooksev kuu'], ['package', 'Tunnipakett']];
const STATUS = {
  ready: { label: 'Valmis', tone: 'info' },
  invoiced: { label: 'Arve olemas', tone: 'success' },
  'no-price': { label: 'Hind puudub', tone: 'danger' },
  'no-lessons': { label: 'Tunde pole', tone: 'neutral' },
  'nothing-to-pay': { label: 'Tasaarveldus katab', tone: 'neutral' },
  package: { label: 'Tunnipakett', tone: 'neutral' },
  // per-subject billing (owner 2026-11-06): „Pärast toimunud tunde” and a subject billed ahead cannot share one invoice
  'mixed-timing': { label: 'Arveldusviisid ei sobi', tone: 'danger' },
  'owner-direct': { label: 'Maksab otse omanikule', tone: 'neutral' },
};

// Finance v2 §2, tab "Kuuarved": one invoice per student for the lessons planned in the chosen month, with last
// month's difference. Nothing is created or e-mailed until the admin presses a button.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Under a row that cannot be invoiced yet: the lesson price (saved to the student's billing plan, admin only) and/or
// the payer e-mail (saved on the student card) right here, so the month does not need 30 profile visits.
function RowFix({ row, user, planRepository, studentRepository, onPlan, onEmail }) {
  const needsPrice = row.status === 'no-price';
  const needsEmail = !row.payerEmail;
  const [price, setPrice] = useState('');
  const [minutes, setMinutes] = useState(String(row.plan?.lessonMinutes || 60));
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  if (!needsPrice && !needsEmail) return null;
  const savePrice = async (event) => {
    event.preventDefault();
    setBusy('price'); setError('');
    try {
      // weekly lessons only feed the revenue forecast: keep the plan's value or estimate it from this month
      const weeklyLessons = row.plan?.weeklyLessons || Math.max(0.5, Math.round((row.lessonCount / 4.33) * 2) / 2);
      const plan = await planRepository.save(row.student, { lessonPrice: price, weeklyLessons, lessonMinutes: minutes, billingMode: row.plan?.billingMode || 'advance' }, user, row.plan || null);
      onPlan(plan);
    } catch (caught) { setError(caught.message || 'Hinda ei saanud salvestada.'); } finally { setBusy(''); }
  };
  const saveEmail = async (event) => {
    event.preventDefault();
    if (!EMAIL.test(email.trim())) { setError('Sisesta korrektne e-posti aadress.'); return; }
    setBusy('email'); setError('');
    try {
      await studentRepository.update(row.student.id, { parentEmail: email.trim() });
      onEmail(email.trim());
    } catch (caught) { setError(caught.message || 'E-posti ei saanud salvestada.'); } finally { setBusy(''); }
  };
  return (
    <div className="monthly-invoices__fix">
      {needsPrice ? (
        <form onSubmit={savePrice} aria-label={`Tunni hind: ${row.student.name}`}>
          <label><span>Tunni hind (€)</span><input inputMode="decimal" value={price} onChange={(event) => setPrice(event.target.value)} placeholder="20" required /></label>
          <label><span>Tunni pikkus</span><select value={minutes} onChange={(event) => setMinutes(event.target.value)}>{LESSON_MINUTES.map((value) => <option key={value} value={value}>{value} min</option>)}</select></label>
          <Button type="submit" variant="secondary" loading={busy === 'price'} disabled={Boolean(busy) || !price.trim()}>Salvesta hind</Button>
        </form>
      ) : null}
      {needsEmail ? (
        <form onSubmit={saveEmail} aria-label={`Maksja e-post: ${row.student.name}`}>
          <label><span>Maksja e-post</span><input type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="lapsevanem@näide.ee" required /></label>
          <Button type="submit" variant="secondary" loading={busy === 'email'} disabled={Boolean(busy) || !email.trim()}>Salvesta e-post</Button>
        </form>
      ) : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </div>
  );
}

export default function MonthlyInvoicePanel({
  students = [], plans = [], lessons = [], invoices = [], user,
  scheduleRepository = scheduleService, groupRepository = groupsService,
  invoiceApi = manualInvoiceApi, deliveryApi = invoiceDeliveryApi, lessonRepository = lessonsService, parentRepository = parentsService,
  planRepository = revenuePlansService, studentRepository = studentsService, unmarkedRepository = unmarkedLessonsService,
  onChanged, month: controlledMonth, onMonthChange,
}) {
  const [localMonth, setLocalMonth] = useState(() => defaultBillingMonth());
  const month = controlledMonth || localMonth;
  const setMonth = (value) => { setLocalMonth(value); onMonthChange?.(value); };
  const [mode, setMode] = useState('all');
  const [query, setQuery] = useState('');
  const [calendar, setCalendar] = useState({ loading: true, schedule: [], groups: [], parents: [], error: '' });
  const [selected, setSelected] = useState(() => new Set());
  const [open, setOpen] = useState('');
  const [busy, setBusy] = useState('');
  const [progress, setProgress] = useState('');
  const [error, setError] = useState('');
  const [waived, setWaived] = useState({});
  // „Märkimata tunnid: N” (2026-12-25): last month's and this month's unmarked lessons block the invoices until they are
  // marked or the admin ticks „Koostan ikkagi” with a reason (activityLog finance.unmarked_override)
  const [unmarked, setUnmarked] = useState({ ok: false, check: null });
  const checkRange = billingCheckRange(month);
  // owner 2026-10-14: all subjects of a student and all children of a parent on one invoice (default)
  const [combine, setCombine] = useState(true);
  // prices and e-mails entered in the table count at once, without reloading the finance page
  const [planFixes, setPlanFixes] = useState({});
  const [emailFixes, setEmailFixes] = useState({});
  const allPlans = useMemo(() => [...plans.filter((plan) => !planFixes[plan.studentId || plan.id]), ...Object.values(planFixes)], [plans, planFixes]);
  const allStudents = useMemo(() => students.map((student) => (emailFixes[student.id] ? { ...student, parentEmail: emailFixes[student.id] } : student)), [students, emailFixes]);

  useEffect(() => {
    let alive = true;
    // parent accounts give the payer e-mail when the student card has none; not fatal when they cannot be read
    Promise.all([scheduleRepository.list(), groupRepository.list(), parentRepository?.list ? parentRepository.list().catch(() => []) : []])
      .then(([schedule, groups, parents]) => { if (alive) setCalendar({ loading: false, schedule, groups: Array.isArray(groups) ? groups : groups?.items || [], parents: parents || [], error: '' }); })
      .catch((caught) => { if (alive) setCalendar({ loading: false, schedule: [], groups: [], parents: [], error: caught.message || 'Tunniplaani ei saanud laadida.' }); });
    return () => { alive = false; };
  }, [scheduleRepository, groupRepository, parentRepository]);

  // Hinnakiri 2027: the price list gives every row its payer's multi-course discount (the server counts the same)
  const { priceList } = usePriceList();
  const lessonsWithWaivers = useMemo(() => lessons.map((lesson) => (lesson.id in waived ? { ...lesson, billingWaived: waived[lesson.id] } : lesson)), [lessons, waived]);
  const rows = useMemo(() => (calendar.loading ? [] : monthlyBillingRows({ month, students: allStudents, plans: allPlans, schedule: calendar.schedule, groups: calendar.groups, lessons: lessonsWithWaivers, invoices, parents: calendar.parents, priceList })),
    [calendar, month, allStudents, allPlans, lessonsWithWaivers, invoices, priceList]);
  const search = query.trim().toLocaleLowerCase('et');
  const visible = rows.filter((row) => (mode === 'all' || row.mode === mode) && (!search || [row.student.name, row.student.parentName, row.student.payerName, row.payerEmail]
    .some((value) => String(value || '').toLocaleLowerCase('et').includes(search))));
  const ready = visible.filter((row) => row.status === 'ready');
  const chosen = ready.filter((row) => selected.has(row.student.id));
  const totalCents = chosen.reduce((sum, row) => sum + row.totalCents, 0);
  const groups = invoiceGroups(chosen, combine);

  useEffect(() => { setSelected(new Set(ready.map((row) => row.student.id))); }, [month, mode, calendar.loading]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = (id) => setSelected((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });

  const create = async (send) => {
    if (unmarkedRepository && !unmarked.ok) { setError('Märkimata tunnid: märgi need või vali „Koostan ikkagi” ja kirjuta põhjus.'); return; }
    setBusy(send ? 'send' : 'create'); setError('');
    let done = 0; let sent = 0;
    try {
      if (unmarkedRepository && unmarked.check?.override) await unmarkedRepository.logOverride({ user, action: 'monthly_invoices', month, check: unmarked.check });
      for (const group of groups) {
        const [first] = group.rows;
        // a line per card and per subject: two subjects of one card are one invoice with two lines
        const items = invoiceItems(group.rows);
        const result = items.length > 1
          ? await invoiceApi.createMonthlyCombined(combinedMonthlyPayload(group.rows, month))
          : await invoiceApi.createMonthly({ ...monthlyInvoicePayload(first, month), ...items[0] });
        // the owner's FIE lines and the other teachers' lines of one family come back as two invoices (owner 2026-11-09)
        const made = result.invoices || [result.invoice];
        done += 1;
        if (send && first.payerEmail) for (const invoice of made) { await deliveryApi.send(invoice.id); sent += 1; }
        setProgress(`Loodud ${done} / ${groups.length}${send ? `, saadetud ${sent}` : ''}`);
      }
      setProgress(`Valmis: ${done} arvet${send ? `, e-postiga saadetud ${sent}` : ''}.`);
      await onChanged?.();
    } catch (caught) {
      setError(`${caught.message || 'Arvete loomine katkes.'} Juba loodud arved (${done}) jäid alles; kordamisel neid uuesti ei looda.`);
    } finally { setBusy(''); }
  };

  const setWaiver = async (lesson, value) => {
    setWaived((current) => ({ ...current, [lesson.id]: value }));
    try { await lessonRepository.setBillingWaived(lesson.id, value, user); }
    catch (caught) { setWaived((current) => ({ ...current, [lesson.id]: !value })); setError(caught.message || 'Erandit ei saanud salvestada.'); }
  };

  return (
    <Card className="monthly-invoices" id="kuuarved">
      <div className="section-heading">
        <div><span className="eyebrow">Kuuarved</span><h2>Arved kuu tundide eest</h2><p className="form-hint">Planeeritud tunnid kalendrist × hind õpilase arveldusseadetest. Eelmise kuu erinevus lisatakse tasaarveldusena.</p></div>
      </div>
      <div className="monthly-invoices__controls">
        <Button variant="secondary" aria-label="Eelmine kuu" onClick={() => setMonth(shiftMonth(month, -1))}>‹</Button>
        <Input label="Arvelduskuu" type="month" value={month} onChange={(event) => event.target.value && setMonth(event.target.value)} />
        <Button variant="secondary" aria-label="Järgmine kuu" onClick={() => setMonth(shiftMonth(month, 1))}>›</Button>
        <div className="monthly-invoices__modes" role="group" aria-label="Arveldusviis">
          {MODES.map(([id, label]) => <button key={id} type="button" aria-pressed={mode === id} className={mode === id ? 'is-active' : ''} onClick={() => setMode(id)}>{label}</button>)}
        </div>
      </div>
      <p className="form-hint" data-testid="due-day-note">{DUE_DAY_NOTE}</p>
      <div className="monthly-invoices__search">
        <Input label="Otsi õpilast või maksjat" type="search" placeholder="Nimi või e-post" icon={<Search size={17} />} value={query} onChange={(event) => setQuery(event.target.value)} />
        <span aria-live="polite">{visible.length} / {rows.length} õpilast</span>
      </div>
      {calendar.error ? <p className="form-error" role="alert">{calendar.error}</p> : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {calendar.loading ? <LoadingState label="Loen tunniplaani…" /> : !visible.length ? <EmptyState title={search ? 'Õpilast ei leitud' : 'Selle kuu kohta arveid ei ole'} description={search ? 'Proovi teist nime või e-posti aadressi.' : 'Õpilastel pole arveldusseadeid ega planeeritud tunde.'} action={<CalendarRange size={28} />} /> : (
        <div className="monthly-invoices__table" role="table" aria-label={`Kuuarved ${month}`}>
          <div className="monthly-invoices__head" role="row"><span /><span>Õpilane</span><span>Tunde</span><span>Tasaarveldus</span><span>Alles</span><span>Summa</span><span>Tähtaeg</span><span>Olek</span></div>
          {visible.map((row) => {
            const status = STATUS[row.status];
            const noShows = row.correction.noShows || [];
            return (
              <div key={row.student.id} className="monthly-invoices__group">
                <div className="monthly-invoices__row" role="row">
                  <span>{row.status === 'ready' ? <input type="checkbox" aria-label={`Vali ${row.student.name}`} checked={selected.has(row.student.id)} onChange={() => toggle(row.student.id)} /> : null}</span>
                  <span><strong>{row.student.name}</strong><small>{row.subjectParts?.length ? `${row.subjectParts.map((part) => `${part.label || part.subject} ${num(part.plannedUnits + part.correction.units)} × ${part.priceCents ? money(part.priceCents) : 'hind puudub'}`).join(' · ')} · ` : row.student.subject ? `${row.student.subject} · ` : ''}{row.mode === 'advance' ? 'Kuu ette' : row.mode === 'actual' ? 'Toimunud tunnid' : 'Jooksev kuu'} · {row.priceCents ? `${money(row.priceCents)} / ${row.plan?.lessonMinutes || 60} min` : 'hind määramata'}{row.packageSubjects?.length ? ` · tunnipaketiga: ${row.packageSubjects.join(', ')}` : ''}{row.payerEmail ? '' : ' · e-post puudub'}{row.status === 'mixed-timing' ? ' · ühel ainel on „Pärast toimunud tunde”, teisel ettemaks: muuda õpilase kaardil (Arveldus) ühe aine arveldusviisi' : ''}</small>{row.formatWarnings?.length && !row.existing ? row.formatWarnings.map((warning) => <small key={warning} className="action-error" role="note" data-format-warning={row.student.id}>{warning}</small>) : null}</span>
                  <span>{row.lessonCount}{row.plan && row.plannedUnits !== row.lessonCount ? <small>{num(row.plannedUnits)} ühikut</small> : null}</span>
                  <span>{row.correction.units ? <button type="button" className="linklike" aria-expanded={open === row.student.id} onClick={() => setOpen(open === row.student.id ? '' : row.student.id)}>{row.correction.units > 0 ? '+' : ''}{num(row.correction.units)}</button> : noShows.length ? <button type="button" className="linklike" onClick={() => setOpen(open === row.student.id ? '' : row.student.id)}>0</button> : '—'}</span>
                  <span title="Arvetega makstud tunnid miinus peetud tunnid">{row.lessonsLeft === null ? '—' : num(row.lessonsLeft)}{row.correction.unmarked ? <small>{num(row.correction.unmarked)} märkimata</small> : null}</span>
                  <span><strong>{row.existing ? money(row.existing.amountCents) : row.priceCents ? money(row.totalCents) : '—'}</strong>{!row.existing && row.discount ? <small data-row-discount title={`Mitme kursuse soodustus: ${row.discount.courses} kursust, arvel eraldi real`}>−{row.discount.percent} % · {row.discount.courses} kursust</small> : null}</span>
                  <span>{dateLabel(row.existing?.due || row.due)}</span>
                  <span><Badge tone={status.tone}>{row.existing ? `${status.label} ${row.existing.num || ''}${row.existing.partOfCombined ? ' (ühisarve)' : ''}` : status.label}</Badge></span>
                </div>
                {!row.existing && user?.roles?.includes('admin') ? (
                  <RowFix
                    row={row}
                    user={user}
                    planRepository={planRepository}
                    studentRepository={studentRepository}
                    onPlan={(plan) => { setPlanFixes((current) => ({ ...current, [plan.studentId]: plan })); setSelected((current) => new Set([...current, row.student.id])); }}
                    onEmail={(value) => setEmailFixes((current) => ({ ...current, [row.student.id]: value }))}
                  />
                ) : null}
                {open === row.student.id ? (
                  <div className="monthly-invoices__detail">
                    <p>{row.correction.note || 'Eelmise kuu tunnid läksid plaanipäraselt.'}</p>
                    {noShows.length ? <><p className="form-hint">Ette teatamata puudumised eelmisel kuul. Linnukesega tund on erand ja seda ei arvestata:</p>
                      <ul>{noShows.map((lesson) => <li key={lesson.id}><label><input type="checkbox" checked={Boolean(waived[lesson.id] ?? lesson.billingWaived)} onChange={(event) => setWaiver(lesson, event.target.checked)} /> {dateLabel(lesson.date)} {lesson.time || ''} — erand, ära arvesta</label></li>)}</ul></> : null}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}
      {unmarkedRepository && checkRange && !calendar.loading && ready.length ? (
        <UnmarkedGate from={checkRange.from} to={checkRange.to} periodLabel={`${financialPeriodLabel(shiftMonth(month, -1))} ja ${financialPeriodLabel(month)}`} overrideLabel="Koostan ikkagi" repository={unmarkedRepository} user={user} onChange={setUnmarked} />
      ) : null}
      <div className="monthly-invoices__footer">
        <span aria-live="polite">{busy ? progress : ready.length ? `Valitud ${chosen.length} / ${ready.length} rida → ${groups.length} arvet · ${money(totalCents)}` : ''}</span>
        <label className="checkbox-field monthly-invoices__combine"><input type="checkbox" checked={combine} onChange={(event) => setCombine(event.target.checked)} /> <span>Üks arve maksja kohta (õpilase kõik ained ja lapsevanema kõik lapsed ühel arvel)</span></label>
        {rows.some((row) => row.status === 'no-price') ? <span className="monthly-invoices__warn"><TriangleAlert size={16} /> Osal õpilastel puudub hind: sisesta see õpilase real (või profiilis → Arveldus).</span> : null}
        <div>
          <Button variant="secondary" disabled={!chosen.length || Boolean(busy) || (unmarkedRepository && !unmarked.ok)} loading={busy === 'create'} onClick={() => create(false)}><FileText size={17} /> Koosta kõik</Button>
          <Button disabled={!chosen.length || Boolean(busy) || (unmarkedRepository && !unmarked.ok)} loading={busy === 'send'} onClick={() => create(true)}><Send size={17} /> Koosta ja saada</Button>
        </div>
      </div>
      {progress.startsWith('Valmis') ? <p className="monthly-invoices__done" role="status"><Check size={16} /> {progress}</p> : null}
    </Card>
  );
}
