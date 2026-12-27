import { useCallback, useEffect, useMemo, useState } from 'react';
import { Button, Modal } from '../../../components/ui/index.js';
import { accountApprovalsService } from '../../../services/firebase/accountApprovals.js';
import { financeApi as defaultFinanceApi, financeRequestId } from '../../../services/firebase/financeApi.js';
import { groupsService } from '../../../services/firebase/groups.js';
import { invoicesService } from '../../../services/firebase/invoices.js';
import { lessonTokensService } from '../../../services/firebase/lessonTokens.js';
import { lessonsService } from '../../../services/firebase/lessons.js';
import { revenuePlansService } from '../../../services/firebase/revenuePlans.js';
import { scheduleService } from '../../../services/firebase/schedule.js';
import { studentLeaveService } from '../../../services/firebase/studentLeave.js';
import { studentsService } from '../../../services/firebase/students.js';
import { toIsoDate } from '../../calendar/calendarView.js';
import { cardPayerName } from '../../finance/invoicePayer.js';
import { studentGroupEvents } from '../studentGroupLessons.js';
import { accountsToDisable, euro, familySummary, finalAmount, parseEuro, samePayerCards, schedulePlan, settlementPlan, settlementRows, shortDate, unmarkedLessons } from './leaveSettlement.js';
import './studentLeave.css';

const STEPS = ['Viimane päev', 'Kalender', 'Tasaarveldus', 'Tagastus', 'Kaardid ja kontod'];
const DAY_ET = { Mon: 'E', Tue: 'T', Wed: 'K', Thu: 'N', Fri: 'R', Sat: 'L', Sun: 'P' };
const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || '';
const errorText = (error) => error?.message || 'Toiming ebaõnnestus.';

function printText(title, text) {
  const win = globalThis.open?.('', '_blank', 'noopener=no,width=760,height=900');
  if (!win) return;
  const escape = (value) => String(value).replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[char]);
  win.document.write(`<!doctype html><html lang="et"><head><meta charset="utf-8"><title>${escape(title)}</title><style>body{font:14px/1.5 Geist,Arial,sans-serif;margin:32px}pre{white-space:pre-wrap;font:inherit;margin:0 0 28px}</style></head><body><pre>${escape(text)}</pre></body></html>`);
  win.document.close();
  win.focus();
  win.print();
}

// „Lõpeta õpe” (admin, docs/ACCOUNTING.md „Õppe lõpetamine”): a family leaves. 1 last day + the cards of the same payer;
// 2 the calendar series end (endDate, nothing deleted); 3 the settlement per child + subject; 4 credit notes → the payer's
// advance → the refund (recorded now, or later from the bank line); 5 archive the cards and switch the logins off.
// Every step writes on its own button and can be repeated (each write is idempotent); nothing is sent to the family.
export default function StudentLeaveWizard({ open, student, user, onClose, onDone,
  studentApi = studentsService, lessonApi = lessonsService, invoiceApi = invoicesService, scheduleApi = scheduleService,
  groupApi = groupsService, planApi = revenuePlansService, tokensApi = lessonTokensService, financeApi = defaultFinanceApi,
  accountApi = accountApprovalsService, leaveApi = studentLeaveService, today = toIsoDate() }) {
  const [step, setStep] = useState(0);
  const [lastDay, setLastDay] = useState(today);
  const [allStudents, setAllStudents] = useState([]);
  const [selected, setSelected] = useState(() => new Set(student ? [student.id] : []));
  const [data, setData] = useState({ loading: false, error: '', byId: {} });
  const [overrides, setOverrides] = useState({});
  const [overrideText, setOverrideText] = useState({});
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState({ schedule: false, settlement: null, refunds: [], cards: false, accounts: [] });
  const [refund, setRefund] = useState({ mode: 'now', date: today, method: 'bank', reference: '' });
  const [archiveCards, setArchiveCards] = useState(true);
  const [disableAccounts, setDisableAccounts] = useState(true);
  const [requestId] = useState(() => financeRequestId('leave'));
  const [lang, setLang] = useState('et');

  useEffect(() => {
    if (!open) return undefined;
    let live = true;
    Promise.resolve(studentApi.list?.({ status: 'active', pageSize: 500, exhaustive: true })).then((result) => {
      const list = Array.isArray(result) ? result : result?.items;
      if (!live || !Array.isArray(list)) return;
      setAllStudents(list);
      setSelected(new Set(samePayerCards(student, list).map((card) => card.id)));
    }).catch(() => {});
    return () => { live = false; };
  }, [open, student, studentApi]);

  const family = useMemo(() => samePayerCards(student, allStudents.length ? allStudents : [student]), [student, allStudents]);
  const cards = family.filter((card) => selected.has(card.id));

  // everything of the chosen cards the steps need (admin reads)
  const load = useCallback(async () => {
    setData((current) => ({ ...current, loading: true, error: '' }));
    try {
      const groups = await (groupApi?.list ? groupApi.list().catch(() => []) : []);
      const entries = await Promise.all(cards.map(async (card) => {
        const [lessons, schedule, invoices, plan, packages, owed] = await Promise.all([
          lessonApi.listByStudent(card.id),
          scheduleApi.listByStudent(card.id),
          invoiceApi.listByStudent(card.id),
          planApi.get(card.id).catch(() => null),
          tokensApi.listByStudent(card.id).catch(() => []),
          tokensApi.owedByStudent(card.id).catch(() => []),
        ]);
        return [card.id, { card, lessons, schedule, invoices, plan, packages, owed, groupEvents: studentGroupEvents(groups, card.id) }];
      }));
      setData({ loading: false, error: '', byId: Object.fromEntries(entries) });
    } catch (caught) {
      setData((current) => ({ ...current, loading: false, error: errorText(caught) }));
    }
  }, [cards, groupApi, invoiceApi, lessonApi, planApi, scheduleApi, tokensApi]);

  const calendar = useMemo(() => cards.map((card) => {
    const item = data.byId[card.id];
    return item ? { card, ...schedulePlan({ entries: item.schedule, groupEvents: item.groupEvents, lastDay }) } : null;
  }).filter(Boolean), [cards, data.byId, lastDay]);

  const rows = useMemo(() => cards.flatMap((card) => {
    const item = data.byId[card.id];
    if (!item) return [];
    const starts = [...item.packages.map((pkg) => String(pkg.issuedAt || pkg.createdAt || '').slice(0, 10)), ...item.invoices.filter((inv) => inv.planMonth).map((inv) => `${inv.planMonth}-01`)].filter(Boolean).sort();
    const from = starts[0] && starts[0] > `${lastDay.slice(0, 4)}-01-01` ? starts[0] : `${lastDay.slice(0, 7)}-01`;
    const unmarked = unmarkedLessons({ student: card, entries: item.schedule, groupEvents: item.groupEvents, lessons: item.lessons, from, lastDay });
    return settlementRows({ student: card, plan: item.plan, invoices: item.invoices, lessons: item.lessons, packages: item.packages, owed: item.owed, unmarked, lastDay });
  }), [cards, data.byId, lastDay]);

  const plan = useMemo(() => settlementPlan(rows, overrides, reason), [rows, overrides, reason]);
  const payerName = cardPayerName(student || {});
  const summary = familySummary({ payerName, lastDay, rows, overrides, refund, lang });
  const accounts = useMemo(() => accountsToDisable(cards, allStudents), [cards, allStudents]);

  const go = async (next) => {
    setError('');
    if (next === 1 && step === 0) await load();
    setStep(next);
  };

  const endCalendar = async () => {
    setBusy('schedule'); setError('');
    try {
      for (const group of calendar) for (const action of group.actions) await leaveApi.endScheduleEntry(action, lastDay, user, scheduleApi);
      await leaveApi.log({ type: 'students.leave_schedule_ended', label: `Õppe lõpetamine ${shortDate(lastDay)}: ${calendar.reduce((n, group) => n + group.actions.length, 0)} kalendrikirjet lõpetatud`, meta: { studentIds: cards.map((card) => card.id), lastDay, entryIds: calendar.flatMap((group) => group.actions.map((action) => action.entry.id)) }, user });
      setDone((current) => ({ ...current, schedule: true }));
      await load();
    } catch (caught) { setError(errorText(caught)); } finally { setBusy(''); }
  };

  const settle = async (again = false) => {
    setBusy('settle'); setError('');
    try {
      const reasonText = [`Õppe lõpetamine ${shortDate(lastDay)}`, reason.trim()].filter(Boolean).join(': ');
      const result = await financeApi.settleStudentLeave({ studentIds: cards.map((card) => card.id), lastDay, reason: reasonText, items: plan.items.map(({ invoiceNum: _num, ...item }) => item), requestId, again });
      setDone((current) => ({ ...current, settlement: result }));
    } catch (caught) { setError(errorText(caught)); } finally { setBusy(''); }
  };

  // the refund is the family's net amount (a debt of one child stays as the advance for its invoice)
  const recordRefund = async () => {
    setBusy('refund'); setError('');
    try {
      let rest = Math.max(0, plan.netCents);
      const recorded = [];
      for (const credit of done.settlement?.credits || []) {
        if (rest <= 0) break;
        const amount = Math.min(rest, Number(credit.amountCents) || 0);
        if (!amount) continue;
        await financeApi.refundPayerCredit(credit.creditId, { amount: amount / 100, refundedAt: refund.date, method: refund.method, reference: refund.reference, reason: `Õppe lõpetamine ${shortDate(lastDay)}: tagastus perele` });
        recorded.push({ creditId: credit.creditId, amountCents: amount });
        rest -= amount;
      }
      setDone((current) => ({ ...current, refunds: recorded }));
    } catch (caught) { setError(errorText(caught)); } finally { setBusy(''); }
  };

  const finishCards = async () => {
    setBusy('cards'); setError('');
    try {
      const switched = [];
      if (disableAccounts) {
        for (const uid of [...accounts.students, ...accounts.parents]) {
          await accountApi.setAccountDisabled({ uid, disabled: true, reason: `Õppe lõpetamine ${shortDate(lastDay)}`, requestId: `${requestId}_acc_${uid}`.replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 120) });
          switched.push(uid);
        }
      }
      if (archiveCards) await studentApi.setPersonActive(cards.map((card) => card.id), false);
      await leaveApi.log({ type: 'students.leave_closed', label: `Õppe lõpetamine ${shortDate(lastDay)}: ${archiveCards ? `${cards.length} kaarti arhiveeritud` : 'kaardid jäid aktiivseks'}${switched.length ? `, ${switched.length} kontot välja lülitatud` : ''}`, meta: { studentIds: cards.map((card) => card.id), lastDay, archived: archiveCards, accountsDisabled: switched.length }, user });
      setDone((current) => ({ ...current, cards: true, accounts: switched }));
      onDone?.();
    } catch (caught) { setError(errorText(caught)); } finally { setBusy(''); }
  };

  const copy = async () => { try { await globalThis.navigator.clipboard.writeText(`${familySummary({ payerName, lastDay, rows, overrides, refund, lang: 'et' })}\n\n${familySummary({ payerName, lastDay, rows, overrides, refund, lang: 'ru' })}`); } catch { /* clipboard denied */ } };
  const print = () => printText('Õppe lõpetamine', `${familySummary({ payerName, lastDay, rows, overrides, refund, lang: 'et' })}\n\n\n${familySummary({ payerName, lastDay, rows, overrides, refund, lang: 'ru' })}`);

  const stepper = <ol className="leave-steps" aria-label="Sammud">{STEPS.map((label, index) => <li key={label} className={index === step ? 'is-on' : index < step ? 'is-done' : ''}>{index + 1} · {label}</li>)}</ol>;
  const footer = <>
    {step > 0 ? <Button variant="secondary" disabled={Boolean(busy)} onClick={() => go(step - 1)}>Tagasi</Button> : <Button variant="secondary" onClick={onClose}>Loobu</Button>}
    {step < STEPS.length - 1 ? <Button disabled={Boolean(busy) || !cards.length || !lastDay || (step === 2 && plan.problems.some((text) => /märkimata/.test(text)))} onClick={() => go(step + 1)}>Edasi</Button> : <Button variant="secondary" onClick={onClose}>Sulge</Button>}
  </>;

  return <Modal open={open} title="Lõpeta õpe" onClose={() => !busy && onClose?.()} footer={footer} className="leave-wizard">
    <p className="form-hint">Maksja: {payerName || '—'} · midagi ei kustutata ega saadeta perele.</p>
    {stepper}
    {data.error ? <p className="form-error" role="alert">{data.error}</p> : null}
    {error ? <p className="form-error" role="alert">{error}</p> : null}

    {step === 0 ? <section className="leave-card">
      <h3>Kes ja millal</h3>
      <label className="leave-field">Viimane päev <input type="date" value={lastDay} onChange={(event) => setLastDay(event.target.value)} aria-label="Viimane päev" /></label>
      <p className="form-hint">Viimane päev, mil tund võis toimuda. Pärast seda tunde ei ole.</p>
      <div className="leave-chips">{family.map((card) => <label key={card.id} className="leave-chip"><input type="checkbox" checked={selected.has(card.id)} disabled={card.id === student?.id} onChange={(event) => setSelected((current) => { const next = new Set(current); if (event.target.checked) next.add(card.id); else next.delete(card.id); return next; })} /> {card.name}</label>)}</div>
      {family.length > 1 ? <p className="form-hint">Sama maksjaga kaardid on valitud; linnukese saab eemaldada.</p> : null}
    </section> : null}

    {step === 1 ? <section className="leave-card">
      <h3>Kalender: need tunnid lõpevad</h3>
      <p className="form-hint">Iganädalane sari saab lõppkuupäeva {shortDate(lastDay)} (sari ja ajalugu jäävad alles). Ühekordne tulevane tund → „Tühistatud”.</p>
      {data.loading ? <p>Laen…</p> : <table className="leave-table"><thead><tr><th>Õpilane</th><th>Tund</th><th>Õpetaja</th><th className="n">Tulevasi tunde</th><th>Mis juhtub</th></tr></thead><tbody>
        {calendar.flatMap((group) => group.actions.map((action) => <tr key={action.entry.id}><td>{firstName(group.card.name)}</td><td>{action.entry.recurring ? `${DAY_ET[action.entry.day] || ''} ${action.entry.time || ''} · iganädalane` : `${shortDate(action.entry.date)} ${action.entry.time || ''}`}{action.entry.subject ? ` · ${action.entry.subject}` : ''}</td><td>{action.entry.teacher || '—'}</td><td className="n">{action.futureCount}</td><td>{action.kind === 'end' ? `lõpp ${shortDate(lastDay)}` : 'Tühistatud'}</td></tr>))}
        {!calendar.some((group) => group.actions.length) ? <tr><td colSpan={5}>Pärast viimast päeva tunde ei ole.</td></tr> : null}
      </tbody></table>}
      {calendar.some((group) => group.groups.length) ? <p className="form-hint">Rühmatunnid: {calendar.flatMap((group) => group.groups.map((event) => <span key={`${group.card.id}-${event.groupId}`} className="leave-chip">{firstName(group.card.name)} · {event.studentName}</span>))} — eemalda õpilane rühmast rühma lehel (siin ei muudeta).</p> : null}
      <div className="leave-actions"><Button loading={busy === 'schedule'} disabled={done.schedule || !calendar.some((group) => group.actions.length)} onClick={endCalendar}>{done.schedule ? 'Kalender lõpetatud' : 'Lõpeta tunnid kalendris'}</Button></div>
    </section> : null}

    {step === 2 ? <section className="leave-card">
      <h3>Tasaarveldus lapse ja aine kaupa</h3>
      <p className="form-hint">Makstud = paketid / kuuarved. Toimunud ja ette teatamata puudumine võtavad tunni; teatatud puudumine ei võta.</p>
      <table className="leave-table"><thead><tr><th>Laps · aine</th><th>Arveldus</th><th className="n">Makstud</th><th className="n">Toimunud</th><th className="n">Puudus e.t.</th><th className="n">Teatatud</th><th className="n">Märkimata</th><th className="n">Alles</th><th className="n">Tunnihind</th><th className="n">Summa</th><th>Muuda (€)</th></tr></thead><tbody>
        {rows.map((row) => { const amount = finalAmount(row, overrides); return <tr key={row.key}>
          <td>{firstName(row.studentName)} · {row.subject}</td><td>{row.sourceLabel}</td><td className="n">{String(row.paid).replace('.', ',')}</td><td className="n">{row.held}</td><td className="n">{row.noShow}</td><td className="n">{row.notified}</td>
          <td className="n">{row.unmarked ? <span className="leave-chip is-warn">{row.unmarked}</span> : 0}</td><td className="n">{String(row.left).replace('.', ',')}</td><td className="n">{euro(row.unitPriceCents)}</td>
          <td className="n">{row.unmarked ? <span className="leave-chip is-warn">märgi enne</span> : amount > 0 ? <strong>tagastus {euro(amount)}</strong> : amount < 0 ? <strong className="leave-debt">võlg {euro(-amount)}</strong> : '0,00'}</td>
          <td><input className="leave-amount" aria-label={`Summa ${row.studentName} ${row.subject}`} disabled={row.billing !== 'package' && row.billing !== 'monthly'} value={overrideText[row.key] ?? ''} placeholder={euro(row.amountCents)} onChange={(event) => { const text = event.target.value; setOverrideText((current) => ({ ...current, [row.key]: text })); setOverrides((current) => ({ ...current, [row.key]: parseEuro(text) === null ? undefined : parseEuro(text) })); }} /></td>
        </tr>; })}
        <tr className="leave-total"><td colSpan={9}>Kokku: tagastada {euro(plan.refundCents)} €{plan.debtCents ? ` · võlg ${euro(plan.debtCents)} €` : ''}</td><td className="n">{plan.netCents >= 0 ? `${euro(plan.netCents)} €` : `−${euro(-plan.netCents)} €`}</td><td /></tr>
      </tbody></table>
      <label className="leave-field leave-field--wide">Põhjus (kohustuslik, kui summat muudeti) <input value={reason} onChange={(event) => setReason(event.target.value)} placeholder="nt kokkulepe perega" /></label>
      {plan.problems.length ? <ul className="leave-problems">{plan.problems.map((text) => <li key={text}>{text}</li>)}</ul> : null}
    </section> : null}

    {step === 3 ? <section className="leave-card">
      <h3>Tagastus</h3>
      <p className="form-hint">Iga arve kohta krediitarve kasutamata tundide eest; makstud arvel jääb raha üle → maksja ettemaks (konto 2500); siis tagastus. Paketi allesolevad tunnid võetakse paketist maha.</p>
      <table className="leave-table"><thead><tr><th>Laps · aine</th><th>Arve</th><th className="n">Tunde paketist maha</th><th className="n">Krediitarve</th></tr></thead><tbody>
        {plan.items.map((item, index) => <tr key={`${item.studentPackageId}-${item.invoiceId}-${index}`}><td>{firstName(cards.find((card) => card.id === item.studentId)?.name)} · {item.subject}</td><td>{item.invoiceNum || '—'}</td><td className="n">{item.credits || '—'}</td><td className="n">{item.amountCents ? euro(item.amountCents) : '—'}</td></tr>)}
        {!plan.items.length ? <tr><td colSpan={4}>Midagi ei krediteerita.</td></tr> : null}
      </tbody></table>
      <div className="leave-actions"><Button loading={busy === 'settle'} disabled={Boolean(done.settlement) || !plan.items.length || plan.problems.length > 0} onClick={() => settle(false)}>{done.settlement ? 'Krediteeritud' : 'Koosta krediitarved ja ettemaks'}</Button>{/juba lõpetatud/.test(error) && !done.settlement ? <Button variant="secondary" loading={busy === 'settle'} onClick={() => settle(true)}>Tasaarvelda uuesti</Button> : null}</div>
      {done.settlement ? <p className="leave-ok">Krediitarved: {done.settlement.items.filter((item) => item.creditNoteNum).map((item) => item.creditNoteNum).join(', ') || '—'} · ettemaks {euro(done.settlement.advanceCents)} €{done.settlement.items.some((item) => item.credits) ? ` · paketist maha ${done.settlement.items.reduce((n, item) => n + (item.credits || 0), 0)} tundi` : ''}</p> : null}
      {done.settlement && plan.netCents > 0 ? <fieldset className="leave-refund"><legend>Tagastus {euro(Math.min(plan.netCents, done.settlement.advanceCents))} €</legend>
        <label className="leave-radio"><input type="radio" name="leave-refund" checked={refund.mode === 'now'} onChange={() => setRefund((current) => ({ ...current, mode: 'now' }))} /> Tagastasin praegu</label>
        {refund.mode === 'now' ? <div className="leave-row"><input type="date" aria-label="Tagastuse kuupäev" value={refund.date} onChange={(event) => setRefund((current) => ({ ...current, date: event.target.value }))} /><select aria-label="Viis" value={refund.method} onChange={(event) => setRefund((current) => ({ ...current, method: event.target.value }))}><option value="bank">Pank</option><option value="cash">Sularaha</option></select><input aria-label="Viide" placeholder="Viide / selgitus" value={refund.reference} onChange={(event) => setRefund((current) => ({ ...current, reference: event.target.value }))} /><Button loading={busy === 'refund'} disabled={done.refunds.length > 0 || !done.settlement.advanceCents} onClick={recordRefund}>{done.refunds.length ? 'Tagastus kirjas' : 'Kirjuta tagastus'}</Button></div> : null}
        <label className="leave-radio"><input type="radio" name="leave-refund" checked={refund.mode === 'later'} onChange={() => setRefund((current) => ({ ...current, mode: 'later' }))} /> Tagastan pangas hiljem</label>
        {refund.mode === 'later' ? <p className="form-hint">Ettemaks jääb avatuks. Kui ülekanne on pangas tehtud, kirjuta tagastus Rahandus → Ettemaksud („Tagasta”) või seo pangarida sellega.</p> : null}
      </fieldset> : null}
      {done.settlement && plan.debtCents > 0 ? <p className="form-hint">Võlg {euro(plan.debtCents)} €: koosta arve tavapäraselt; ülejäänud ettemaksu saab kasutada selle arve tasumiseks.</p> : null}
    </section> : null}

    {step === 4 ? <section className="leave-card">
      <h3>Kaardid ja kontod</h3>
      <label className="leave-check"><input type="checkbox" checked={archiveCards} onChange={(event) => setArchiveCards(event.target.checked)} /> <span><b>Arhiveeri kaardid ({cards.length})</b><small>Kaovad aktiivsete nimekirjast ja kalendri valikutest; ID, tunnid, arved ja ajalugu säilivad; saab taastada.</small></span></label>
      <label className="leave-check"><input type="checkbox" checked={disableAccounts} disabled={!accounts.students.length && !accounts.parents.length} onChange={(event) => setDisableAccounts(event.target.checked)} /> <span><b>Lülita kontod välja</b> — {accounts.parents.length} lapsevanema, {accounts.students.length} õpilase konto<small>{accounts.keptParents.length ? 'Lapsevanema konto, kellel on veel aktiivne laps, jääb sisse. ' : ''}Sisselogimine keelatakse (saab hiljem lubada).</small></span></label>
      <div className="leave-actions"><Button loading={busy === 'cards'} disabled={done.cards || (!archiveCards && !disableAccounts)} onClick={finishCards}>{done.cards ? 'Tehtud' : 'Kinnita'}</Button></div>
    </section> : null}

    {step >= 2 ? <section className="leave-card">
      <div className="leave-row leave-row--between"><h3>Kokkuvõte perele — midagi ei saadeta</h3><span className="leave-row"><Button variant="secondary" onClick={() => setLang(lang === 'et' ? 'ru' : 'et')}>{lang === 'et' ? 'По-русски' : 'Eesti keeles'}</Button><Button variant="secondary" onClick={copy}>Kopeeri</Button><Button variant="secondary" onClick={print}>Prindi / PDF</Button></span></div>
      <pre className="leave-summary" aria-label="Kokkuvõte perele">{summary}</pre>
    </section> : null}
  </Modal>;
}
