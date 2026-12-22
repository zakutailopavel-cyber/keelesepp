import { isPlaceholderEmail } from '../../utils/placeholderEmail.js';
import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Input, Modal, Select } from '../../components/ui/index.js';
import { firebaseErrorMessage } from '../../utils/firebaseErrors.js';
import { canonicalTeacherName } from '../../utils/teachers.js';
import { STUDENT_LEVELS } from './studentOptions.js';
import { facebookContact, instagramContact } from '../../utils/socialLinks.js';
import { similarStudents } from './similarStudents.js';
import { mainSubject, tracksOf } from './subjects.js';
import SubjectSelect from './SubjectSelect.jsx';
import { AuthContext } from '../../app/AuthContext.jsx';
import { familyContactsService } from '../../services/firebase/familyContacts.js';
import { birthDateFromIsikukood, isikukoodError } from '../../utils/isikukood.js';

const emptyForm = { name: '', parentName: '', parentEmail: '', parentPhone: '', email: '', phone: '', facebook: '', instagram: '', level: 'A1', targetLevel: 'B1', subject: 'Eesti keel', grade: '', group: '', teacher: '', active: true };

function validate(values) {
  const errors = {};
  if (!values.name.trim()) errors.name = 'Nimi on kohustuslik.';
  if (values.email && !/^\S+@\S+\.\S+$/.test(values.email)) errors.email = 'Kontrolli e-posti aadressi.';
  else if (isPlaceholderEmail(values.email)) errors.email = 'See aadress on välja mõeldud — kirjuta päris e-post või jäta tühjaks.';
  if (values.parentEmail && !/^\S+@\S+\.\S+$/.test(values.parentEmail)) errors.parentEmail = 'Kontrolli e-posti aadressi.';
  else if (isPlaceholderEmail(values.parentEmail)) errors.parentEmail = 'See aadress on välja mõeldud — kirjuta päris e-post või jäta tühjaks.';
  if (values.phone && values.phone.replace(/\D/g, '').length < 5) errors.phone = 'Kontrolli telefoninumbrit.';
  if (values.parentPhone && values.parentPhone.replace(/\D/g, '').length < 5) errors.parentPhone = 'Kontrolli telefoninumbrit.';
  if (values.facebook && !facebookContact(values.facebook)) errors.facebook = 'Sisesta Facebooki kasutajanimi või profiili link.';
  if (values.instagram && !instagramContact(values.instagram)) errors.instagram = 'Sisesta Instagrami kasutajanimi (@nimi) või profiili link.';
  return errors;
}

// EHIS data (owner 2026-12-22): isikukood / birth date live in studentPrivate/{studentId} (admin only, firestore.rules),
// never on the students doc; shown and saved here only for an administrator on an existing card
const emptyEhis = { isikukood: '', birthDate: '', noIsikukood: false };
function ehisErrors(ehis) {
  const errors = {};
  const codeError = isikukoodError(ehis.isikukood);
  if (codeError) errors.isikukood = codeError;
  if (!ehis.isikukood && ehis.birthDate && !/^\d{4}-\d{2}-\d{2}$/.test(ehis.birthDate)) errors.birthDate = 'Sünniaeg kujul AAAA-KK-PP.';
  return errors;
}
const sameEhis = (a, b) => ['isikukood', 'birthDate'].every((key) => String(a?.[key] || '') === String(b?.[key] || '')) && Boolean(a?.noIsikukood) === Boolean(b?.noIsikukood);

export default function StudentForm({ open, student, initial = null, teachers = [], canAssignTeacher = false, defaultTeacher = '', showConsent = false, existingStudents = [], onClose, onSubmit, ehisService = familyContactsService }) {
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  // an existing card's parent e-mail: administrator only (firestore.rules students update)
  const parentLocked = Boolean(student) && !canAssignTeacher;
  const auth = useContext(AuthContext);
  const showEhis = Boolean(student?.id) && canAssignTeacher;
  const [ehis, setEhis] = useState({ status: 'idle', saved: null, values: emptyEhis });

  useEffect(() => {
    if (open) {
      setValues(student
        ? { ...emptyForm, ...student, teacher: canonicalTeacherName(student.teacher), recordingConsent: student.recordingConsent !== false }
        : { ...emptyForm, ...(initial || {}), teacher: canonicalTeacherName(defaultTeacher) });
      setErrors({});
      setSubmitError('');
    }
  }, [defaultTeacher, initial, open, student]);
  useEffect(() => {
    if (!open || !showEhis) return undefined;
    let alive = true;
    Promise.resolve().then(() => { if (alive) setEhis({ status: 'loading', saved: null, values: emptyEhis }); return ehisService.ehisOf(student.id); })
      .then((saved) => { if (alive) setEhis({ status: 'ready', saved, values: { ...emptyEhis, ...(saved || {}) } }); })
      .catch(() => { if (alive) setEhis({ status: 'error', saved: null, values: emptyEhis }); });
    return () => { alive = false; };
  }, [ehisService, open, showEhis, student?.id]);
  const changeEhis = (field, value) => {
    setEhis((current) => {
      const values = { ...current.values, [field]: value };
      // the code decides the birth date
      if (field === 'isikukood') values.birthDate = birthDateFromIsikukood(value) || (value ? '' : current.values.birthDate);
      return { ...current, values };
    });
    setErrors((current) => { const next = { ...current }; delete next[field]; return next; });
  };

  const change = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  };
  const submit = async (event) => {
    event.preventDefault();
    const nextErrors = { ...validate(values), ...(showEhis && ehis.status === 'ready' ? ehisErrors(ehis.values) : {}) };
    setErrors(nextErrors);
    const firstInvalidField = Object.keys(nextErrors)[0];
    if (firstInvalidField) {
      event.currentTarget.elements.namedItem(firstInvalidField)?.focus();
      return;
    }
    setSubmitting(true); setSubmitError('');
    try {
      const ehisChanged = showEhis && ehis.status === 'ready' && !sameEhis(ehis.values, ehis.saved || emptyEhis);
      if (ehisChanged) await ehisService.saveEhis(student.id, ehis.values, auth?.user);
      const { isikukood: _code, birthDate: _birth, noIsikukood: _none, ...cardValues } = values;
      await onSubmit(cardValues); onClose();
    } catch (error) { setSubmitError(firebaseErrorMessage(error)); } finally { setSubmitting(false); }
  };

  // a new card for a child who already has one: the second subject goes onto that card (Oleksiy 2026-10-24)
  const similar = student ? [] : similarStudents(values.name, existingStudents);
  // a card with several subjects: this form edits the main one, the others are under „Õppesuunad”
  const otherTracks = student ? tracksOf(student).filter((track) => track.subject !== mainSubject(student)) : [];

  return (
    <Modal open={open} onClose={submitting ? () => {} : onClose} title={student ? 'Muuda õpilast' : 'Lisa õpilane'} footer={<><Button variant="secondary" type="button" onClick={onClose} disabled={submitting}>Loobu</Button><Button type="submit" form="student-form" loading={submitting}>Salvesta</Button></>}>
      <form id="student-form" className="form-grid" onSubmit={submit} noValidate>
        <Input label="Õpilase nimi *" name="name" value={values.name} onChange={change} error={errors.name} />
        {similar.length ? <div className="form-grid__wide student-form__similar" role="status"><strong>Sama nimega õpilane on juba olemas.</strong> Kui see on sama laps ja ta alustab uut ainet, ära loo uut kaarti: ava tema kaart ja lisa „Õppesuunad” alla uus aine oma õpetaja ja tasemega.<ul>{similar.slice(0, 3).map((card) => <li key={card.id}><Link to={`/students/${encodeURIComponent(card.id)}?enrollments=1`} onClick={onClose}>{card.name}</Link> · {tracksOf(card).map((track) => [track.subject, track.teacher].filter(Boolean).join(' – ')).join(', ')}</li>)}</ul></div> : null}
        <Input label="Lapsevanema nimi" name="parentName" value={values.parentName} onChange={change} />
        {/* new invoices go here (functions index.js: parentEmail → payerEmail); issued invoices keep their address */}
        {/* owner 2026-12-01: the parent's e-mail links the parent's account to the child — only the administrator changes it */}
        <div>
          <Input label="Lapsevanema e-post (arved)" name="parentEmail" type="email" value={values.parentEmail || ''} onChange={change} error={errors.parentEmail} readOnly={parentLocked} {...(parentLocked ? { 'aria-describedby': 'parent-email-admin' } : {})} />
          {parentLocked ? <p id="parent-email-admin" className="form-hint">Muudab administraator</p> : null}
        </div>
        <Input label="Lapsevanema telefon" name="parentPhone" value={values.parentPhone || ''} onChange={change} error={errors.parentPhone} />
        <Input label="E-post" name="email" type="email" value={values.email} onChange={change} error={errors.email} />
        <Input label="Telefon" name="phone" value={values.phone} onChange={change} error={errors.phone} />
        {canAssignTeacher ? <Input label="Facebook (kasutajanimi või link)" name="facebook" value={values.facebook || ''} onChange={change} error={errors.facebook} /> : null}
        {canAssignTeacher ? <Input label="Instagram (@kasutajanimi või link)" name="instagram" value={values.instagram || ''} onChange={change} error={errors.instagram} /> : null}
        <Select label="Praegune tase" name="level" value={values.level} onChange={change}>{STUDENT_LEVELS.map((level) => <option key={level} value={level}>{level || 'Määramata'}</option>)}</Select>
        <Select label="Sihttase" name="targetLevel" value={values.targetLevel} onChange={change}>{STUDENT_LEVELS.map((level) => <option key={level} value={level}>{level || 'Määramata'}</option>)}</Select>
        <SubjectSelect label={otherTracks.length ? 'Õppeaine (põhiaine)' : 'Õppeaine'} name="subject" value={values.subject} onChange={change} />
        {otherTracks.length ? <p className="form-hint form-grid__wide">Siin on põhiaine andmed (aine, tase, õpetaja). Teised ained: {otherTracks.map((track) => [track.subject, track.teacher].filter(Boolean).join(' – ')).join(', ')} — neid muudab nupp „Õppesuunad”.</p> : null}
        <Input label="Klass / vanuserühm" name="grade" value={values.grade} onChange={change} />
        <Input label="Rühm" name="group" value={values.group} onChange={change} />
        {canAssignTeacher ? <Select label="Õpetaja" name="teacher" value={values.teacher} onChange={change}><option value="">Määramata</option>{teachers.map((teacher) => <option key={teacher} value={teacher}>{teacher}</option>)}</Select> : <Input label="Õpetaja" name="teacher" value={values.teacher || defaultTeacher} disabled />}
        {/* recording is in the contract; „Ei salvesta” only for exceptions (owner 2026-12-21, consentModel.js) */}
        {showConsent ? <label className="student-form__check form-grid__wide"><input type="checkbox" name="recordingConsent" checked={values.recordingConsent === false} onChange={(e) => setValues((current) => ({ ...current, recordingConsent: !e.target.checked }))} />
          <span><b>Ei salvesta</b></span></label> : null}
        {showEhis ? <fieldset className="form-grid__wide student-form__ehis">
          <legend>EHIS (näeb ainult administraator)</legend>
          {ehis.status === 'loading' ? <p className="form-hint">Laen…</p> : null}
          {ehis.status === 'error' ? <p className="form-hint">EHIS andmeid ei saanud laadida — neid ei muudeta.</p> : null}
          {ehis.status === 'ready' ? <div className="form-grid">
            <Input label="Isikukood" name="isikukood" inputMode="numeric" autoComplete="off" maxLength={11} value={ehis.values.isikukood} onChange={(event) => changeEhis('isikukood', event.target.value.replace(/\s/g, ''))} error={errors.isikukood} disabled={ehis.values.noIsikukood} />
            <Input label="Sünniaeg" name="birthDate" type="date" value={ehis.values.birthDate} onChange={(event) => changeEhis('birthDate', event.target.value)} error={errors.birthDate} readOnly={Boolean(ehis.values.isikukood)} />
            <label className="student-form__check form-grid__wide"><input type="checkbox" name="noIsikukood" checked={Boolean(ehis.values.noIsikukood)} onChange={(event) => setEhis((current) => ({ ...current, values: { ...current.values, noIsikukood: event.target.checked, ...(event.target.checked ? { isikukood: '' } : {}) } }))} />
              <span>Eesti isikukoodi pole (siis on vaja sünniaega)</span></label>
          </div> : null}
        </fieldset> : null}
        {submitError ? <p className="form-error form-grid__wide" role="alert">{submitError}</p> : null}
      </form>
    </Modal>
  );
}
