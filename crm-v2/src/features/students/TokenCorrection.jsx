import { useState } from 'react';
import { Button, Input, Modal } from '../../components/ui/index.js';
import { financeRequestId } from '../../services/firebase/financeApi.js';

const dateOf = (value) => { const m = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}.${m[2]}.${m[1]}` : ''; };
const tunde = (n) => `${n} ${n === 1 ? 'tund' : 'tundi'}`;

// „Paranda” (Oleksiy 2026-12-31): the administrator adds or removes lessons of one package by hand, always with a
// reason. The server writes the movement into the package ledger and the audit (financeApi /student-packages/adjust);
// the balance can never go below zero.
export function TokenCorrectionDialog({ row, api, onClose, onDone }) {
  const [direction, setDirection] = useState('minus');
  const [amount, setAmount] = useState('1');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // one id per opened dialog: a second click (or a retry after a lost answer) never moves the lessons twice
  const [requestId, setRequestId] = useState(() => financeRequestId('token_correction'));
  const count = /^\d+$/.test(amount.trim()) ? Number(amount) : 0;
  const after = row.left + (direction === 'plus' ? count : -count);
  const problem = !count || count > 100 ? 'Tundide arv peab olema 1–100.' : after < 0 ? `Paketis on alles ainult ${tunde(row.left)}.` : '';
  // changed values are a new correction, so they need a new id
  const change = (set) => (value) => { set(value); setError(''); setRequestId(financeRequestId('token_correction')); };
  const submit = async (event) => {
    event.preventDefault();
    if (problem || !reason.trim() || busy) return;
    setBusy(true); setError('');
    try {
      await api.adjustStudentPackage({ studentPackageId: row.id, creditsDelta: direction === 'plus' ? count : -count, reason: reason.trim(), requestId });
      onDone(`Parandatud: ${direction === 'plus' ? '+' : '−'}${tunde(count)}, alles ${after}.`);
    } catch (caught) { setError(caught.message || 'Parandust ei saanud salvestada.'); setBusy(false); }
  };
  return <Modal open title="Paranda tunde" onClose={busy ? () => {} : onClose}
    footer={<><Button variant="secondary" disabled={busy} onClick={onClose}>Loobu</Button><Button type="submit" form="token-correction-form" loading={busy} disabled={Boolean(problem) || !reason.trim()}>Salvesta</Button></>}>
    <form id="token-correction-form" className="token-correction" onSubmit={submit}>
      <p className="form-hint">{row.invoiceNum ? `Arve ${row.invoiceNum}` : row.name || 'Tunnipakett'}{row.subject ? ` · ${row.subject}` : ''} · alles {row.left}</p>
      <div className="token-correction__direction" role="group" aria-label="Parandus">
        <button type="button" aria-pressed={direction === 'minus'} onClick={() => change(setDirection)('minus')}>− Võta maha</button>
        <button type="button" aria-pressed={direction === 'plus'} onClick={() => change(setDirection)('plus')}>+ Lisa juurde</button>
      </div>
      <Input label="Mitu tundi" name="token-correction-amount" inputMode="numeric" value={amount} onChange={(event) => change(setAmount)(event.target.value)} />
      <Input label="Põhjus" name="token-correction-reason" maxLength={300} placeholder="nt 02.12 tund jäi paketist võtmata" value={reason} onChange={(event) => change(setReason)(event.target.value)} />
      {amount.trim() && problem ? <p className="form-error" role="alert">{problem}</p> : <p className="token-correction__result" role="status">Pärast parandust alles: <strong>{after}</strong></p>}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
    </form>
  </Modal>;
}

// the held lessons no package took (they were held before the first package was made): one click takes each from the
// package through the same server step as an ordinary mark
export function UncountedLessons({ lessons, api, onDone, onError }) {
  const [busy, setBusy] = useState('');
  const take = async (lesson) => {
    setBusy(lesson.id); onError('');
    try {
      const result = await api.takeLessonFromPackage(lesson.id);
      if (result.status === 'consumed') onDone(`${dateOf(lesson.date)} tund võeti paketist maha.`);
      else if (result.status === 'needs_attention') onDone(`Paketis pole piisavalt tunde: ${dateOf(lesson.date)} tund läks võlga, järgmine makstud pakett katab selle.`);
      else onError(`${dateOf(lesson.date)} tundi ei saa paketist võtta: see on juba arvel või ei kuulu paketi alla.`);
    } catch (caught) { onError(caught.message || 'Tundi ei saanud paketist võtta.'); } finally { setBusy(''); }
  };
  if (!lessons.length) return null;
  return <section className="token-uncounted" aria-label="Paketist võtmata tunnid">
    <strong>Paketist võtmata tunnid: {lessons.length}</strong>
    <p className="form-hint">Peetud paketi kuul, kuid ühestki paketist maha arvamata. Kontrolli, et tund ei ole teise arvega makstud.</p>
    <ul>{lessons.map((lesson) => <li key={lesson.id}>
      <span>{dateOf(lesson.date)}{lesson.time ? ` · ${lesson.time}` : ''}{lesson.subject ? ` · ${lesson.subject}` : ''}{lesson.status === 'Puudus_eta' ? ' · puudus, ei teatanud' : ''}</span>
      <Button className="button--sm" variant="secondary" loading={busy === lesson.id} disabled={Boolean(busy)} onClick={() => take(lesson)}>Võta paketist</Button>
    </li>)}</ul>
  </section>;
}
