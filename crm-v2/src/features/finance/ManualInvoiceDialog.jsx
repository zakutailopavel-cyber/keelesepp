import { Download, Plus } from 'lucide-react';
import { Fragment, useEffect, useMemo, useState } from 'react';
import { Button, Input, Modal, Select } from '../../components/ui/index.js';
import { manualInvoiceApi } from '../../services/firebase/manualInvoiceApi.js';
import { invoiceDeliveryApi } from '../../services/firebase/financeApi.js';
import { base64DocumentBlob } from '../../services/firebase/paymentDocuments.js';
import { INVOICE_NOTE_MAX, invoiceNotesService, saveCreationNote } from '../../services/firebase/invoiceNotes.js';
import { revenuePlansService } from '../../services/firebase/revenuePlans.js';
import { invoicePayerPreview } from './invoicePayer.js';
import IssuerSelect from './fie/IssuerSelect.jsx';

function nextDueDate() {
  const now = new Date();
  const currentMonthDue = new Date(now.getFullYear(), now.getMonth(), 10, 12);
  const target = now <= currentMonthDue
    ? currentMonthDue
    : new Date(now.getFullYear(), now.getMonth() + 1, 10, 12);
  return target.toISOString().slice(0, 10);
}

// „Kõik ained ühel arvel”: one invoice with a line per subject card of the same student, each with its own amount
// (owner 2026-10-12: one amount per subject; 2026-10-14: one invoice, not one per subject)
const ALL_SUBJECTS = '__all__';
// „Mille eest” (owner 2026-11-27): bill another subject than the card's, or „Muu” — no subject, the description alone
const OTHER = '__other__';

const emptyForm = () => ({
  studentId: '',
  amounts: {},
  description: '',
  billFor: '',
  billForCard: '',
  amount: '',
  due: nextDueDate(),
  note: '',
});

const formatDate = (value) => {
  const match = String(value || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : '—';
};

const formatMoney = (value) => new Intl.NumberFormat('et-EE', {
  style: 'currency', currency: 'EUR', minimumFractionDigits: 2,
}).format(Number(value) || 0);

function downloadDocument(document) {
  const url = document.url || URL.createObjectURL(base64DocumentBlob(document));
  const link = globalThis.document.createElement('a');
  link.href = url;
  link.download = document.filename || document.fileName || 'arve.pdf';
  link.click();
  if (!document.url) URL.revokeObjectURL(url);
}

// the student cards the finance page already holds (owner 2026-10-12: the list took long to load through the function)
function invoiceStudents(cards = []) {
  return cards
    .filter((card) => card && card.active !== false && !card.convertedToParent && String(card.name || '').trim())
    .map((card) => {
      const subject = String(card.subject || '').trim();
      const hint = [card.parentName, card.parentEmail || card.email, subject].map((value) => String(value || '').trim()).filter(Boolean).join(' · ');
      return { id: card.id, name: String(card.name).trim(), subject, parent: String(card.parentName || card.parentEmail || card.email || '').trim(), hint, payer: invoicePayerPreview(card) };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'et'));
}

// one row per name; a student learning two subjects has two cards (one per subject) → the „Aine” field
function groupByName(students = []) {
  const groups = new Map();
  for (const student of students) {
    const list = groups.get(student.name) || [];
    list.push(student);
    groups.set(student.name, list);
  }
  return [...groups.entries()].map(([name, cards]) => ({ name, cards }));
}

const subjectOf = (student) => student.subject || String(student.hint || '').split(' · ').at(-1) || '';
const cardLabel = (student, cards) => {
  const subject = subjectOf(student) || 'Aine määramata';
  const sameSubject = cards.filter((card) => subjectOf(card) === subjectOf(student)).length > 1;
  return sameSubject && student.parent ? `${subject} · ${student.parent}` : subject;
};

export default function ManualInvoiceDialog({ onCreated, deliveryApi = invoiceDeliveryApi, studentCards = null, notesRepository = invoiceNotesService, planRepository = revenuePlansService }) {
  const [open, setOpen] = useState(false);
  const [students, setStudents] = useState([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [query, setQuery] = useState('');
  // the card the admin already confirmed to bill without an e-mail (a second „Loo arve” goes ahead)
  const [noEmailConfirmed, setNoEmailConfirmed] = useState('');
  // „Maksab otse omanikule” (owner 2026-12-04): the student pays the owner personally — a school invoice is a mistake
  // unless it is the owner's FIE one; warn once, a second press creates it anyway
  const [ownerDirect, setOwnerDirect] = useState({ studentId: '', direct: false });
  const [ownerDirectConfirmed, setOwnerDirectConfirmed] = useState('');

  // loadingStudents is not a dependency: setting it would re-run the effect, cancel this request and never load
  useEffect(() => {
    if (!open || students.length) return undefined;
    if (studentCards?.length) { setStudents(invoiceStudents(studentCards)); return undefined; }
    let active = true;
    setLoadingStudents(true);
    manualInvoiceApi
      .listStudents()
      .then((items) => {
        if (!active) return;
        setStudents([...items].sort((a, b) =>
          String(a.name || '').localeCompare(String(b.name || ''), 'et'),
        ));
      })
      .catch((requestError) => {
        if (active) setError(requestError.message || 'Õpilaste laadimine ebaõnnestus.');
      })
      .finally(() => {
        if (active) setLoadingStudents(false);
      });
    return () => {
      active = false;
    };
  }, [open, students.length, studentCards]);

  // the admin types part of the name (or parent / e-mail) and picks from the matches
  const matches = useMemo(() => {
    const needle = query.trim().toLocaleLowerCase('et');
    if (!needle) return students;
    return students.filter((student) => `${student.name} ${student.hint || ''}`.toLocaleLowerCase('et').includes(needle));
  }, [query, students]);

  const selectedStudent = useMemo(
    () => students.find((student) => student.id === form.studentId),
    [form.studentId, students],
  );
  const groups = useMemo(() => groupByName(matches), [matches]);
  const [pickedName, setPickedName] = useState('');
  const name = selectedStudent?.name || pickedName;
  const sameName = useMemo(() => students.filter((student) => student.name === name), [students, name]);
  const allSubjects = form.studentId === ALL_SUBJECTS && sameName.length > 1;
  const bothLines = allSubjects ? sameName.map((card) => ({ card, amount: form.amounts[card.id] || '' })) : [];
  const bothTotal = bothLines.reduce((sum, line) => sum + (Number(line.amount) || 0), 0);
  // the payer the server will store (functions/invoice-payer-core.js): a combined invoice takes its first card
  const payerCard = allSubjects ? bothLines[0]?.card : selectedStudent;
  // the choice belongs to the card it was made for: another student starts from that card's own subject again
  const cardSubject = selectedStudent ? subjectOf(selectedStudent) : '';
  const billFor = selectedStudent && !allSubjects && form.billForCard === form.studentId ? form.billFor : '';
  const noSubject = billFor === OTHER;
  const lineSubject = noSubject ? '' : billFor || cardSubject;
  const otherSubjects = useMemo(() => [...new Set(students.map(subjectOf).filter(Boolean))].filter((subject) => subject !== cardSubject).sort((a, b) => a.localeCompare(b, 'et')), [students, cardSubject]);
  const payer = payerCard ? payerCard.payer || invoicePayerPreview(payerCard) : null;
  const pickName = (value) => {
    setError('');
    setNoEmailConfirmed('');
    setPickedName(value);
    const cards = students.filter((student) => student.name === value);
    setForm((current) => ({ ...current, studentId: cards.length === 1 ? cards[0].id : '' }));
  };

  const resetAndClose = () => {
    setOpen(false);
    setError('');
    setQuery('');
    setPickedName('');
    setNoEmailConfirmed('');
    setForm(emptyForm());
  };

  useEffect(() => {
    const id = form.studentId;
    if (!id || id === ALL_SUBJECTS || !planRepository?.get) return undefined;
    let active = true;
    Promise.resolve().then(() => planRepository.get(id)).then((plan) => { if (active) setOwnerDirect({ studentId: id, direct: plan?.paysOwnerDirectly === true }); }).catch(() => {});
    return () => { active = false; };
  }, [form.studentId, planRepository]);
  const paysOwner = ownerDirect.direct && ownerDirect.studentId === form.studentId && form.issuer !== 'fie';

  const close = () => {
    if (!saving) resetAndClose();
  };

  const submit = async (event, downloadPdf = false) => {
    event.preventDefault();
    setError('');
    if (!form.studentId) return setError(pickedName && sameName.length > 1 ? 'Vali aine.' : 'Vali õpilane.');
    if (!form.description.trim()) return setError(noSubject ? 'Kirjuta makse selgitus.' : 'Lisa arve kirjeldus.');
    if (allSubjects) {
      if (bothLines.some((line) => !(Number(line.amount) > 0))) return setError('Lisa summa igale ainele.');
    } else if (!(Number(form.amount) > 0)) return setError('Lisa korrektne summa.');
    if (!form.due) return setError('Lisa maksetähtaeg.');
    if (paysOwner && ownerDirectConfirmed !== form.studentId) {
      setOwnerDirectConfirmed(form.studentId);
      return setError('See õpilane maksab otse omanikule (kaardil „Maksab otse omanikule”): kooli arvet tavaliselt ei tehta. Vajuta uuesti, kui arve on ikkagi vaja.');
    }
    // no e-mail on the card (nor a linked parent account): warn once, a second press creates it anyway
    if (payer?.missingEmail && noEmailConfirmed !== form.studentId) {
      setNoEmailConfirmed(form.studentId);
      return setError('Arvel pole saaja e-posti: lisa õpilase kaardile lapsevanema e-post (arved) või vajuta uuesti, et luua arve ilma e-postita.');
    }

    if (allSubjects) {
      setSaving(true);
      try {
        // one invoice, a line per subject; the request id stays with the form, so a retry never makes it twice
        const requestId = form.requestId || `manual_combined_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
        setForm((current) => ({ ...current, requestId }));
        // the note is internal: it goes to invoiceNotes, never onto the invoice the payer can read
        const result = await manualInvoiceApi.createCombined({ ...form, note: '', requestId, items: bothLines.map((line) => ({ studentId: line.card.id, amount: line.amount })) });
        const noted = await saveCreationNote(notesRepository, result.invoice, form.note);
        if (downloadPdf) downloadDocument(await deliveryApi.pdf(result.invoice.id));
        resetAndClose();
        await onCreated?.(result.invoice, noted);
      } catch (requestError) {
        setError(requestError.message || 'Arve loomine ebaõnnestus.');
      } finally {
        setSaving(false);
      }
      return undefined;
    }

    setSaving(true);
    try {
      const result = await manualInvoiceApi.create({ ...form, note: '', subject: noSubject ? '' : billFor, noSubject });
      const invoice = result.invoice;
      const noted = await saveCreationNote(notesRepository, invoice, form.note);
      if (downloadPdf) downloadDocument(await deliveryApi.pdf(invoice.id));
      resetAndClose();
      await onCreated?.(invoice, noted);
    } catch (requestError) {
      setError(requestError.message || 'Arve loomine ebaõnnestus.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <Plus size={17} /> Lisa arve
      </Button>
      <Modal
        open={open}
        className="modal--manual-invoice"
        title="Lisa arve"
        onClose={close}
        footer={(
          <>
            {/* by the buttons, always in view: at the end of the long form it sat under the footer's edge and looked
                white (owner 2026-10-19) */}
            {error ? <p className="action-error manual-invoice-error" role="alert">{error}</p> : null}
            <Button variant="secondary" disabled={saving} onClick={close}>Loobu</Button>
            <Button
              variant="secondary"
              loading={saving}
              type="button"
              onClick={(event) => submit(event, true)}
            ><Download size={17} /> Loo ja laadi PDF</Button>
            <Button loading={saving} type="submit" form="manual-invoice-form">Loo arve</Button>
          </>
        )}
      >
        {/* noValidate: our own Estonian messages instead of the browser's barely visible bubble */}
        <div className="manual-invoice-layout">
        <form id="manual-invoice-form" className="form-grid manual-invoice-form" onSubmit={submit} noValidate>
          <Input
            className="form-grid__wide"
            label="Otsi õpilast"
            type="search"
            placeholder="Kirjuta nimi, lapsevanem või e-post"
            value={query}
            disabled={loadingStudents}
            onChange={(event) => {
              const next = event.target.value;
              setQuery(next);
              const needle = next.trim().toLocaleLowerCase('et');
              const found = needle ? students.filter((student) => `${student.name} ${student.hint || ''}`.toLocaleLowerCase('et').includes(needle)) : [];
              const names = [...new Set(found.map((student) => student.name))];
              if (names.length === 1) pickName(names[0]);
            }}
          />
          <Select
            className="form-grid__wide"
            label="Õpilane"
            value={name}
            disabled={loadingStudents}
            onChange={(event) => pickName(event.target.value)}
            required
          >
            <option value="">{loadingStudents ? 'Laen õpilasi…' : groups.length ? `Vali õpilane (${groups.length})` : 'Keegi ei vasta otsingule'}</option>
            {(name && !groups.some((group) => group.name === name) ? [{ name, cards: sameName }, ...groups] : groups).map((group) => (
              <option key={group.name} value={group.name}>{group.cards.length > 1 ? `${group.name} · ${group.cards.length} ainet` : group.cards[0]?.hint ? `${group.name} · ${group.cards[0].hint}` : group.name}</option>
            ))}
          </Select>
          {sameName.length > 1 ? (
            <Select
              className="form-grid__wide"
              label="Aine"
              value={form.studentId}
              onChange={(event) => { setError(''); setForm({ ...form, studentId: event.target.value }); }}
              required
            >
              <option value="">Vali aine ({sameName.length})</option>
              {sameName.map((student) => <option key={student.id} value={student.id}>{cardLabel(student, sameName)}</option>)}
              <option value={ALL_SUBJECTS}>Kõik ained ühel arvel ({sameName.length})</option>
            </Select>
          ) : null}
          {selectedStudent && !allSubjects ? (
            <Select
              className="form-grid__wide"
              label="Mille eest"
              value={billFor}
              onChange={(event) => { setError(''); setForm({ ...form, billFor: event.target.value, billForCard: form.studentId }); }}
            >
              <option value="">{cardSubject ? `${cardSubject} (õpilase aine)` : 'Õpilase aine'}</option>
              {otherSubjects.map((subject) => <option key={subject} value={subject}>{subject}</option>)}
              <option value={OTHER}>Muu — kirjutan ise</option>
            </Select>
          ) : null}
          <Input
            className="form-grid__wide"
            label={noSubject ? 'Makse selgitus (läheb arvele)' : 'Kirjeldus'}
            placeholder={noSubject ? 'Näiteks: B1 eksami proovitest' : 'Näiteks: õppematerjalid või eksamitasu'}
            value={form.description}
            onChange={(event) => setForm({ ...form, description: event.target.value })}
            required
          />
          {allSubjects ? bothLines.map((line) => (
            <Input
              key={line.card.id}
              label={`Summa — ${subjectOf(line.card) || 'aine'} (€)`}
              type="number"
              min="0.01"
              step="0.01"
              value={line.amount}
              onChange={(event) => setForm({ ...form, amounts: { ...form.amounts, [line.card.id]: event.target.value } })}
              required
            />
          )) : (
            <Input
              label="Summa (€)"
              type="number"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={(event) => setForm({ ...form, amount: event.target.value })}
              required
            />
          )}
          <Input
            label="Maksetähtaeg"
            type="date"
            value={form.due}
            onChange={(event) => setForm({ ...form, due: event.target.value })}
            required
          />
          <IssuerSelect id="manual-invoice-issuer" value={form.issuer || ''} onChange={(issuer) => setForm({ ...form, issuer })} />
          <div className="field form-grid__wide">
            <label className="field__label" htmlFor="manual-invoice-note">Sisemine märkus</label>
            <textarea
              id="manual-invoice-note"
              className="field__textarea"
              rows="3"
              maxLength={INVOICE_NOTE_MAX}
              value={form.note}
              onChange={(event) => setForm({ ...form, note: event.target.value })}
              placeholder="Mille eest arve on, soovi korral"
            />
            <small className="field__hint">Ainult töötajatele: ei ilmu arvele ega e-kirja, õpilane ja lapsevanem seda ei näe.</small>
          </div>
          {allSubjects ? (
            <p className="form-hint form-grid__wide">
              Luuakse <strong>üks arve</strong> õpilasele <strong>{name}</strong>: igal ainel oma rida ja summa.
            </p>
          ) : null}
          {selectedStudent ? (
            <p className="form-hint form-grid__wide">
              Arve koostatakse õpilasele <strong>{selectedStudent.name}</strong>{lineSubject ? <> ({lineSubject})</> : noSubject ? <> (ilma aineta)</> : null} ja lisatakse kohe arvete nimekirja.
            </p>
          ) : null}
          {paysOwner ? (
            <p className="form-hint form-grid__wide manual-invoice-payer--warning" data-testid="manual-invoice-owner-direct">
              See õpilane maksab otse omanikule — kooli arvet tavaliselt ei tehta.
            </p>
          ) : null}
          {payer ? (
            <p className={`form-hint form-grid__wide${payer.missingEmail || payer.shortName ? ' manual-invoice-payer--warning' : ''}`} data-testid="manual-invoice-payer">
              Maksja: <strong>{payer.payerName || '—'}</strong> · {payer.email || (payer.missingEmail ? 'Arvel pole saaja e-posti' : 'e-post lapsevanema kontolt')}
              {payer.shortName ? <> · Kaardil on ainult üks nimi („{payer.studentName}”): arvele läheb kaardi nimi, paranda see enne kaardil.</> : null}
            </p>
          ) : null}
        </form>
        <aside className="manual-invoice-preview" aria-label="Arve eelvaade">
          <div className="manual-invoice-preview__label">Arve eelvaade</div>
          <div className="manual-invoice-paper">
            <header>
              <div><strong>EP Koolitus</strong><span>KeeleSepp</span></div>
              <dl>
                <div><dt>Arve nr.</dt><dd>Tekib loomisel</dd></div>
                <div><dt>Kuupäev</dt><dd>{formatDate(new Date().toISOString().slice(0, 10))}</dd></div>
                <div><dt>Tähtaeg</dt><dd>{formatDate(form.due)}</dd></div>
                <div><dt>Valuuta</dt><dd>EUR</dd></div>
              </dl>
            </header>
            <h3>ARVE</h3>
            <section className="manual-invoice-paper__payer">
              <span>Maksja / õpilane</span>
              <strong>{payer?.payerName || selectedStudent?.name || name || 'Vali õpilane'}</strong>
              <small>{payer ? [payer.payerName !== payer.studentName ? `Õpilane: ${payer.studentName}` : '', payer.email || (payer.missingEmail ? 'Arvel pole saaja e-posti' : '')].filter(Boolean).join(' · ') || selectedStudent?.hint : 'Maksja andmed lisatakse õpilase kaardilt'}</small>
            </section>
            <div className="manual-invoice-paper__line">
              <span>Nimetus</span><span>Kogus</span><span>Summa</span>
              {allSubjects ? bothLines.map((line) => <Fragment key={line.card.id}><strong>{form.description.trim() || 'Arve kirjeldus'} · {subjectOf(line.card)}</strong><span>1</span><strong>{formatMoney(line.amount)}</strong></Fragment>)
                : <><strong>{form.description.trim() || (noSubject ? 'Makse selgitus' : 'Arve kirjeldus')}{lineSubject ? ` · ${lineSubject}` : ''}</strong><span>1</span><strong>{formatMoney(form.amount)}</strong></>}
            </div>
            <div className="manual-invoice-paper__total"><span>{allSubjects ? `Kokku (${sameName.length} ainet)` : 'Summa tasumiseks'}</span><strong>{formatMoney(allSubjects ? bothTotal : form.amount)}</strong></div>
            <footer><span>Makseinfo lisatakse ettevõtte seadetest.</span><span>PDF luuakse pärast arve salvestamist.</span></footer>
          </div>
        </aside>
        </div>
      </Modal>
    </>
  );
}
