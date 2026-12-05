import { ChevronLeft, ChevronRight, Lock, Plus, Save, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { Button, Card, EmptyState, ErrorState, LoadingState, PageHeader } from '../../components/ui/index.js';
import { formatMoney } from '../../components/charts/format.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { businessSettingsService } from '../../services/firebase/businessSettings.js';
import { financeApi } from '../../services/firebase/financeApi.js';
import { groupsService } from '../../services/firebase/groups.js';
import { invoicesService } from '../../services/firebase/invoices.js';
import { lessonsService } from '../../services/firebase/lessons.js';
import { ownerFinanceService } from '../../services/firebase/ownerFinance.js';
import { ownerBankLinesService } from '../../services/firebase/ownerBankLines.js';
import { ownerFinanceEntriesService } from '../../services/firebase/ownerFinanceEntries.js';
import { paymentsService } from '../../services/firebase/payments.js';
import { revenuePlansService } from '../../services/firebase/revenuePlans.js';
import { scheduleService } from '../../services/firebase/schedule.js';
import { studentsService } from '../../services/firebase/students.js';
import { teachersService } from '../../services/firebase/teachers.js';
import { todayIso } from '../cash/cashModel.js';
import { useIsOwner } from './fie/useIsOwner.js';
import BankCard from './BankCard.jsx';
import { bankMonth, whoFrom } from './bankLines.js';
import DailyCurveChart from './DailyCurveChart.jsx';
import FirmRows, { UnmarkedCard } from './FirmRows.jsx';
import MyMoneyView from './MyMoneyView.jsx';
import { personalDays } from './personalDays.js';
import { firmDays } from './firmDays.js';
import { firmMonth, normalizeOwnerFinance } from './firmMonth.js';
import { monthLabel } from './monthReconciliation.js';
import { currentMonth, shiftMonth } from './monthlyBilling.js';
import './firmMonth.css';

// „Firma kuu” (owner 2026-12-04): the firm's month for the owner alone. See firmMonth.js for the rules.
const money = (cents) => formatMoney(Math.round(cents || 0));
const settle = (load) => Promise.resolve().then(load).catch(() => null);
const DEFAULT_REPOS = {
  invoices: () => invoicesService.list(),
  plans: () => revenuePlansService.list(),
  students: () => studentsService.list({ pageSize: 500, exhaustive: true }).then((result) => result.items || []),
  lessons: () => lessonsService.listForBilling(),
  schedule: () => scheduleService.list(),
  groups: () => groupsService.list(),
  teachers: () => teachersService.list(),
  businessSettings: () => businessSettingsService.get(),
  cash: () => financeApi.cashSummary().then((summary) => summary.entries || []),
  ownerSettings: () => ownerFinanceService.get(),
  saveOwnerSettings: (values, user) => ownerFinanceService.save(values, user),
  payments: () => paymentsService.listAll(),
  fiePayments: () => paymentsService.listFie(),
  entries: (month) => ownerFinanceEntriesService.listForMonth(month),
  addEntry: (values, user) => ownerFinanceEntriesService.add(values, user),
  removeEntry: (id, user) => ownerFinanceEntriesService.remove(id, user),
  bankLines: (scope) => ownerBankLinesService.list(scope),
  addBankLines: (lines, user) => ownerBankLinesService.addMany(lines, user),
  setBankCategory: (id, category, user) => ownerBankLinesService.setCategory(id, category, user),
};

function Line({ label, cents, muted = false, hint = '' }) {
  return <div className={`fm-line${muted ? ' is-muted' : ''}`}><span>{label}{hint ? <small>{hint}</small> : null}</span><span>{cents === null ? '— €' : money(cents)}</span></div>;
}

function OwnerSettingsForm({ settings, teacherNames, onSave }) {
  const [costs, setCosts] = useState(() => (settings.extraCosts.length ? settings.extraCosts : [{ label: '', cents: 0, cash: false }]).map((item) => ({ label: item.label, euros: item.cents ? String(item.cents / 100) : '', cash: item.cash })));
  const [cashTeachers, setCashTeachers] = useState(settings.cashTeachers);
  const [bank, setBank] = useState(settings.bankBalanceCents === null ? '' : String(settings.bankBalanceCents / 100));
  const [bankDate, setBankDate] = useState(settings.bankBalanceDate || todayIso());
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const toCents = (text) => Math.round(Number(String(text).replace(',', '.').replace(/\s/g, '')) * 100) || 0;
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true); setMessage('');
    try {
      await onSave({
        extraCosts: costs.map((item) => ({ label: item.label, cents: toCents(item.euros), cash: item.cash })),
        cashTeachers,
        bankBalanceCents: String(bank).trim() === '' ? null : Math.round(Number(String(bank).replace(',', '.').replace(/\s/g, '')) * 100),
        bankBalanceDate: bankDate,
      });
      setMessage('Salvestatud');
    } catch (error) {
      setMessage(error.message || 'Ei saanud salvestada.');
    } finally { setBusy(false); }
  };
  const patch = (index, value) => setCosts((list) => list.map((item, at) => (at === index ? { ...item, ...value } : item)));
  return (
    <form className="fm-settings" onSubmit={submit}>
      <h3>Minu kulud kuus</h3>
      <p className="form-hint">Kulud, mida Ärinäitajate püsikuludes ei ole: palgamaksud, üür, sularaha väljamaksed… Näed ainult sina.</p>
      {costs.map((item, index) => (
        <div className="fm-settings__row" key={index}>
          <input aria-label={`Kulu ${index + 1} nimi`} placeholder="nt Palgamaksud" value={item.label} onChange={(event) => patch(index, { label: event.target.value })} />
          <input aria-label={`Kulu ${index + 1} summa`} inputMode="decimal" placeholder="€" value={item.euros} onChange={(event) => patch(index, { euros: event.target.value })} />
          <label><input type="checkbox" checked={item.cash} onChange={(event) => patch(index, { cash: event.target.checked })} /> sularahas</label>
          <button type="button" className="icon-button" aria-label={`Eemalda kulu ${index + 1}`} onClick={() => setCosts((list) => list.filter((_, at) => at !== index))}><Trash2 size={16} /></button>
        </div>
      ))}
      <Button type="button" variant="secondary" onClick={() => setCosts((list) => [...list, { label: '', euros: '', cash: false }])}><Plus size={16} /> Lisa kulu</Button>
      {teacherNames.length ? <>
        <h3>Õpetajad, kellele maksan sularahas</h3>
        <div className="fm-settings__teachers">
          {teacherNames.map((name) => <label key={name}><input type="checkbox" checked={cashTeachers.includes(name)} onChange={(event) => setCashTeachers((list) => (event.target.checked ? [...list, name] : list.filter((item) => item !== name)))} /> {name}</label>)}
        </div>
      </> : null}
      <h3>Raha pangas</h3>
      <div className="fm-settings__row">
        <input aria-label="Pangakonto jääk" inputMode="decimal" placeholder="€" value={bank} onChange={(event) => setBank(event.target.value)} />
        <input aria-label="Jäägi kuupäev" type="date" value={bankDate} onChange={(event) => setBankDate(event.target.value)} />
      </div>
      <div className="fm-settings__actions">{message ? <span role="status">{message}</span> : null}<Button type="submit" loading={busy}><Save size={16} /> Salvesta</Button></div>
    </form>
  );
}

export default function FirmMonthPage({ repository = DEFAULT_REPOS, today = todayIso() }) {
  const { user } = useAuth();
  const isOwner = useIsOwner();
  const [month, setMonth] = useState(() => currentMonth(new Date(`${today}T12:00:00`)));
  const [editing, setEditing] = useState(false);
  const [ownerSettings, setOwnerSettings] = useState(null);
  const [view, setView] = useState('firm');

  const state = useAsyncData(async () => {
    if (!isOwner) return null;
    const [invoices, plans, students, lessons, schedule, groups, teachers, businessSettings, cashEntries, settings, payments, fiePayments] = await Promise.all([
      repository.invoices(), repository.plans(), repository.students(), repository.lessons(),
      settle(repository.schedule), settle(repository.groups), settle(repository.teachers), settle(repository.businessSettings), settle(repository.cash), settle(repository.ownerSettings), settle(repository.payments), settle(repository.fiePayments || (() => [])),
    ]);
    return { invoices, plans, students, lessons, schedule: schedule || [], groups: groups || [], teachers: teachers || [], businessSettings: businessSettings || {}, cashEntries: cashEntries || [], ownerSettings: settings || {}, payments: payments || [], fiePayments: fiePayments || [], cashFailed: cashEntries === null };
  }, [isOwner, repository]);

  // the owner's own lines of the shown month
  const entryState = useAsyncData(async () => (isOwner && repository.entries ? (await settle(() => repository.entries(month))) || [] : []), [isOwner, repository, month]);
  // the firm's bank statement lines (all months: the balance and what the owner taught need them)
  const bankState = useAsyncData(async () => (isOwner && repository.bankLines ? (await settle(() => repository.bankLines('firm'))) || [] : []), [isOwner, repository]);
  const myBankState = useAsyncData(async () => (isOwner && repository.bankLines ? (await settle(() => repository.bankLines('personal'))) || [] : []), [isOwner, repository]);
  const settings = normalizeOwnerFinance(ownerSettings || state.data?.ownerSettings || {});
  const model = useMemo(() => (state.data ? firmMonth({ month, today, ...state.data, ownerSettings: settings }) : null), [state.data, month, today, settings]);
  const daily = useMemo(() => (state.data && model ? firmDays({ month, today, ...state.data, entries: entryState.data || [], ownerTeacher: state.data.businessSettings?.ownerTeacher || '', fixedMonthCents: model.costs.fixed.reduce((sum, item) => sum + item.cents, 0) + model.costs.extra.reduce((sum, item) => sum + item.cents, 0) }) : null), [state.data, model, month, today, entryState.data]);
  const firmWho = useMemo(() => (state.data ? whoFrom({ ownerName: state.data.businessSettings?.ownerTeacher || '', teachers: state.data.teachers, students: state.data.students, payerAccounts: state.data.payments.map((payment) => payment.payerAccount), lines: bankState.data || [] }) : {}), [state.data, bankState.data]);
  const myWho = useMemo(() => (state.data ? whoFrom({ ownerName: state.data.businessSettings?.ownerTeacher || '', students: state.data.students, lines: myBankState.data || [] }) : {}), [state.data, myBankState.data]);
  // „Minu raha praegu”: the personal account from its statement + cash in hand; without a statement the typed sum
  const myBankBalance = useMemo(() => bankMonth({ lines: myBankState.data || [], scope: 'personal', month, who: myWho, balanceCents: settings.personalBankCents, balanceDate: settings.personalBankDate }).balance, [myBankState.data, month, myWho, settings]);
  const myMoneyNow = myBankBalance ? myBankBalance.cents + (settings.personalCashCents || 0) : settings.personalBalanceCents;
  const mine = useMemo(() => (state.data ? personalDays({ month, today, ...state.data, entries: entryState.data || [], personalCosts: settings.personalCosts, balanceCents: myMoneyNow, ownerTeacher: state.data.businessSettings?.ownerTeacher || '' }) : null), [state.data, month, today, entryState.data, settings, myMoneyNow]);

  // the owner only: an admin, the accountant or anyone else gets nothing (the rules refuse ownerFinance too)
  if (!isOwner) return <div className="page-content"><EmptyState title="Ainult omanikule" description="Seda lehte näeb ainult kooli omanik." /></div>;
  if (state.loading && !state.data) return <div className="page-content"><LoadingState label="Arvutan kuu…" /></div>;
  if (state.error) return <div className="page-content"><ErrorState title="Andmeid ei saanud laadida" message={state.error.message} onRetry={state.reload} /></div>;
  if (!model || !daily || !mine) return null;

  const { income, costs, untilTenth, bank } = model;
  // both forms save the one settings doc: keep what the other form owns
  const saveSettings = async (values) => { const saved = await repository.saveOwnerSettings({ ...settings, ...values }, user); setOwnerSettings(saved); };
  const save = async (values) => { await saveSettings(values); setEditing(false); };
  const addEntry = (scope) => async (values) => { await repository.addEntry({ ...values, scope }, user); await entryState.reload(); };
  const removeEntry = async (id) => { await repository.removeEntry(id, user); await entryState.reload(); };
  const bankActions = (lineState) => ({
    onImport: async (lines) => { await repository.addBankLines(lines, user); await lineState.reload(); },
    onCategory: async (line, category) => { await repository.setBankCategory(line.id, category, user); await lineState.reload(); },
  });
  const saveFirmBalance = (cents, date) => saveSettings({ bankBalanceCents: cents, bankBalanceDate: date });
  const saveMyBank = (cents, date) => saveSettings({ personalBankCents: cents, personalBankDate: date });
  const teacherNames = [...new Set([...costs.teachers.map((row) => row.name), ...settings.cashTeachers])].sort((a, b) => a.localeCompare(b, 'et'));

  return (
    <div className="page-content firm-month">
      <PageHeader eyebrow={<><Lock size={13} aria-hidden="true" /> Näeb ainult omanik</>} title="Firma kuu"
        actions={<div className="fm-month-switch">
          <button type="button" className="icon-button" aria-label="Eelmine kuu" onClick={() => setMonth((value) => shiftMonth(value, -1))}><ChevronLeft size={18} /></button>
          <strong>{monthLabel(month)}</strong>
          <button type="button" className="icon-button" aria-label="Järgmine kuu" onClick={() => setMonth((value) => shiftMonth(value, 1))}><ChevronRight size={18} /></button>
        </div>} />

      <div className="fm-views" role="tablist" aria-label="Vaade">
        <button type="button" role="tab" aria-selected={view === 'firm'} className={view === 'firm' ? 'is-active' : ''} onClick={() => setView('firm')}>Firma</button>
        <button type="button" role="tab" aria-selected={view === 'personal'} className={view === 'personal' ? 'is-active' : ''} onClick={() => setView('personal')}>Minu raha</button>
      </div>

      {view === 'personal' ? <MyMoneyView mine={mine} settings={settings} today={today} month={month} onSaveSettings={saveSettings} onAdd={addEntry('personal')} onRemove={removeEntry} bankBalance={myBankBalance}
        bankCard={repository.bankLines ? <BankCard scope="personal" month={month} lines={myBankState.data || []} who={myWho} balanceCents={settings.personalBankCents} balanceDate={settings.personalBankDate} {...bankActions(myBankState)} onSaveBalance={saveMyBank} /> : null} /> : <>
      <div className="fm-tiles">
        <div><span>Teenitud (tunnid)</span><strong>{money(daily.totals.earnedCents)}</strong><small>{daily.totals.lessons} tundi{daily.totals.calendarCents ? ` · minu kalendri järgi ${money(daily.totals.calendarCents)}` : ''} · kuu lõpuks ≈ {money(daily.totals.forecastCents)}</small></div>
        <div><span>Laekunud</span><strong>{money(daily.totals.receivedCents)}</strong><small>pank {money(daily.totals.bankCents)} · sularaha {money(daily.totals.cashCents)}</small></div>
        {daily.totals.toCollectCents >= 0
          ? <div><span>Koguda veel</span><strong className={daily.totals.toCollectCents > 0 ? 'is-warn' : 'is-good'}>{money(daily.totals.toCollectCents)}</strong><small>teenitud − laekunud</small></div>
          : <div><span>Ette makstud</span><strong className="is-good">{money(-daily.totals.toCollectCents)}</strong><small>laekunud rohkem kui teenitud</small></div>}
        <div><span>Kulud</span><strong>{money(daily.totals.costsCents)}</strong><small>kuu algusest</small></div>
      </div>

      <UnmarkedCard unmarked={daily.unmarked} />

      <Card>
        <DailyCurveChart dates={daily.dates} lines={daily.lines} days={daily.days} />
      </Card>

      <FirmRows feed={daily.feed} today={today} month={month} onAdd={addEntry('firm')} onRemove={removeEntry} />

      {repository.bankLines ? <BankCard scope="firm" month={month} lines={bankState.data || []} who={firmWho} balanceCents={settings.bankBalanceCents} balanceDate={settings.bankBalanceDate} {...bankActions(bankState)} onSaveBalance={saveFirmBalance} /> : null}

      <h2 className="fm-section">Arvete järgi</h2>
      <div className="fm-tiles">
        <div><span>Tulu</span><strong>{money(income.totalCents)}</strong></div>
        <div><span>Kulud</span><strong>{money(costs.totalCents)}</strong></div>
        <div><span>Firma kasum</span><strong className={model.profitCents >= 0 ? 'is-good' : 'is-bad'}>{money(model.profitCents)}</strong></div>
        <div><span>Pangas</span><strong>{bank ? money(bank.cents) : '— €'}</strong><small>{bank?.date ? `seis ${bank.date.split('-').reverse().join('.')}` : 'sisesta allpool'}</small></div>
      </div>

      <div className="fm-columns">
        <Card>
          <h2>Tulu</h2>
          <Line label="Arved makstud" cents={income.paidCents} hint={`${income.invoiceCount} arvet`} />
          <Line label="Arved ootel" cents={income.pendingCents} muted hint={income.overdueCents ? `üle tähtaja ${money(income.overdueCents)}` : ''} />
          <Line label="Sularaha kooli kassasse" cents={state.data.cashFailed ? null : income.schoolCashCents} />
        </Card>
        <Card>
          <h2>Kulud</h2>
          {costs.teachers.map((row) => <Line key={row.name} label={`${row.name} · ${String(row.hours).replace('.', ',')} h`} cents={row.cents} hint={row.cash ? 'sularahas' : ''} />)}
          {costs.unrated.length ? <p className="fm-note">Tunnitasu puudub: {costs.unrated.join(', ')} (Palk ja kulud)</p> : null}
          {costs.fixed.map((item) => <Line key={`f-${item.label}`} label={item.label} cents={item.cents} hint="Ärinäitajad" />)}
          {costs.extra.map((item) => <Line key={`o-${item.label}`} label={item.label} cents={item.cents} hint={item.cash ? 'sularahas' : ''} />)}
          {!costs.extra.length ? <p className="fm-note">Lisa oma kulud (palgamaksud, üür…) nupuga „Minu kulud ja pank”.</p> : null}
        </Card>
      </div>

      <div className={`fm-tenth${untilTenth.diffCents < 0 ? ' is-short' : ''}`}>
        <strong>Kuni {untilTenth.date.split('-').reverse().join('.')}</strong>
        <span>Tuleb: maksmata arved {money(untilTenth.inCents)} · Läheb: kuu kulud {money(untilTenth.outCents)} · Vahe {money(untilTenth.diffCents)}</span>
      </div>

      <Card>
        <div className="fm-settings__toggle"><h2>Minu kulud ja pank</h2><Button variant="secondary" onClick={() => setEditing((value) => !value)}>{editing ? 'Sulge' : 'Muuda'}</Button></div>
        {editing ? <OwnerSettingsForm settings={settings} teacherNames={teacherNames} onSave={save} /> : <p className="fm-note">Püsikulud (kooli ülalpidamine, administraator) muudad <Link to="/finance">Ärinäitajates</Link>, õpetajate tunnitasud lehel „Palk ja kulud”.</p>}
      </Card>
      </>}
    </div>
  );
}
