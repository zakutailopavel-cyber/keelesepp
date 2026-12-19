import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { GitMerge, HeartHandshake, KeyRound, Mail, Pencil, Phone, Search, ShieldAlert, UserCheck, UserPlus, WalletCards } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { Badge, Button, Card, EmptyState, ErrorState, Input, LoadingState, Modal, PageHeader, Select } from '../../components/ui/index.js';
import PeopleOverview from '../../components/PeopleOverview.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { invoicesService } from '../../services/firebase/invoices.js';
import { parentsService } from '../../services/firebase/parents.js';
import { studentsService } from '../../services/firebase/students.js';
import { teachersService } from '../../services/firebase/teachers.js';
import { accountApprovalsService } from '../../services/firebase/accountApprovals.js';
import { ROLES } from '../../utils/roles.js';
import { STUDENT_LEVELS } from '../students/studentOptions.js';
import ParentInviteDialog from './ParentInviteDialog.jsx';
import ParentAccountCard from './ParentAccountCard.jsx';
import { nameLikeness } from '../students/duplicateCandidates.js';
import SubjectSelect from '../students/SubjectSelect.jsx';
import { buildParentRows, exactParentDuplicateClusters, filterParentRows } from './parentModel.js';
import { childPickerGroups, isArchivedCard } from './childPicker.js';
import ArchivedLinkAsk from './ArchivedLinkAsk.jsx';
import { localDate } from '../../utils/localDate.js';

const statuses = {
  new: { label: 'Uus', tone: 'info' },
  written: { label: 'Kirjutatud', tone: 'neutral' },
  called: { label: 'Helistatud', tone: 'neutral' },
  waiting: { label: 'Ootab vastust', tone: 'danger' },
  agreed: { label: 'Kokkulepitud', tone: 'success' },
  problem: { label: 'Probleem', tone: 'danger' },
  active: { label: 'Aktiivne', tone: 'success' },
};
const channels = { phone: 'Telefon', email: 'E-post', whatsapp: 'WhatsApp', telegram: 'Telegram', other: 'Muu' };

function money(cents) {
  return (Number(cents || 0) / 100).toLocaleString('et-EE', { style: 'currency', currency: 'EUR' });
}

function editValues(parent) {
  return {
    parentContactStatus: parent.parentContactStatus || 'new',
    parentContactChannel: parent.parentContactChannel || 'phone',
    parentNextContactAt: parent.parentNextContactAt || '',
    parentContactOwner: parent.parentContactOwner || '',
    parentContactNotes: parent.parentContactNotes || '',
    phone: parent.phone || '',
    payerMethod: parent.payerMethod === 'cash' ? 'cash' : 'bank',
    displayName: parent.displayName || '',
    email: parent.email || '',
    applyToCards: true,
  };
}

export default function ParentsPage({ repository = parentsService, studentRepository = studentsService, invoiceRepository = invoicesService, teacherRepository = teachersService, accountApi = accountApprovalsService }) {
  const { user } = useAuth();
  const admin = user.roles.includes(ROLES.ADMIN);
  const teacherOnly = user.roles.includes(ROLES.TEACHER) && !admin;
  const [searchParams, setSearchParams] = useSearchParams();
  // „Ava lapsevanema kaart” from a student's card (Oleksiy 2026-10-22): /parents?parent=<id> shows that parent only
  const onlyParent = searchParams.get('parent') || '';
  // a card linked to its parent only by e-mail or name (no account id): /parents?student=<card id> shows that child's parents
  const onlyStudent = onlyParent ? '' : searchParams.get('student') || '';
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('all');
  const [editingId, setEditingId] = useState('');
  const [editForm, setEditForm] = useState(null);
  const [linkingId, setLinkingId] = useState('');
  const [creatingId, setCreatingId] = useState('');
  const [childForm, setChildForm] = useState(null);
  const [studentQuery, setStudentQuery] = useState('');
  // „Lisa laps” on an archived card: { id } of the card waiting for „Taasta ja seo” / „Seo arhiveerituna”
  const [archivedAsk, setArchivedAsk] = useState(null);
  const [saving, setSaving] = useState('');
  const [success, setSuccess] = useState('');
  const [actionError, setActionError] = useState('');
  const [inviting, setInviting] = useState(false);
  // „See on õpilane”: the parent account is really the learner (owner 2026-10-17)
  const [convertingId, setConvertingId] = useState('');
  const [convertCardId, setConvertCardId] = useState('');
  // the „Konto” block (admin, 2026-11-04): opened per card; open at once when one parent is shown
  const [accountIds, setAccountIds] = useState(() => new Set());

  const state = useAsyncData(async () => {
    const [studentResult, invoices, teachers, allParents] = await Promise.all([
      // active AND archived cards (Oleksiy 2026-11-06: an archived child can be linked); the trash is left out
      studentRepository.list({ status: 'all', pageSize: 500, exhaustive: true, ...(teacherOnly ? { scopeTeacherUid: user.uid } : {}) }),
      admin ? invoiceRepository.list() : Promise.resolve([]),
      admin ? teacherRepository.list() : Promise.resolve([]),
      teacherOnly ? null : repository.list(),
    ]);
    // a teacher reads only the parents linked to the own cards (2026-12-18), never every account
    const parents = allParents || (repository.listForStudents ? await repository.listForStudents(studentResult.items) : []);
    return { parents, students: studentResult.items.filter((student) => !student.convertedToParent && !student.deletedAt && !student.purgedAt), invoices, teachers: teachers.filter((teacher) => teacher.disabled !== true) };
  }, [admin, invoiceRepository, repository, studentRepository, teacherOnly, teacherRepository, user.uid]);

  const rows = useMemo(() => state.data ? buildParentRows(state.data.parents, state.data.students, state.data.invoices) : [], [state.data]);
  const scopedRows = useMemo(() => teacherOnly ? rows.filter((row) => row.children.length || row.suggestedChildren.length) : rows, [rows, teacherOnly]);
  const visibleRows = useMemo(() => (onlyParent ? scopedRows.filter((row) => row.parent.id === onlyParent) : onlyStudent ? scopedRows.filter((row) => [...row.children, ...row.suggestedChildren].some((child) => (child.recordIds || [child.id]).includes(onlyStudent))) : filterParentRows(scopedRows, { query, status })), [onlyParent, onlyStudent, query, scopedRows, status]);
  const editingRow = rows.find((row) => row.parent.id === editingId) || null;
  const linkingRow = rows.find((row) => row.parent.id === linkingId) || null;
  const creatingRow = rows.find((row) => row.parent.id === creatingId) || null;
  const convertingRow = rows.find((row) => row.parent.id === convertingId) || null;
  const duplicateClusters = useMemo(() => admin && state.data ? exactParentDuplicateClusters(state.data.parents, state.data.students) : [], [admin, state.data]);
  const sameNameOf = (parent) => {
    const name = String(parent.displayName || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('et');
    return name ? (state.data?.parents || []).filter((item) => String(item.displayName || '').trim().replace(/\s+/g, ' ').toLocaleLowerCase('et') === name) : [];
  };
  const toggleAccount = (id) => setAccountIds((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; });
  const linkGroups = childPickerGroups(state.data?.students || [], studentQuery);

  const openConvert = (row) => {
    const named = [...row.children].sort((a, b) => nameLikeness(row.parent.displayName, b.name) - nameLikeness(row.parent.displayName, a.name));
    setConvertCardId(row.children.length === 1 || (named[0] && nameLikeness(row.parent.displayName, named[0].name) > 0) ? named[0].id : '');
    setActionError(''); setSuccess(''); setConvertingId(row.parent.id);
  };
  const convertToStudent = async () => {
    const card = convertingRow?.children.find((child) => child.id === convertCardId);
    if (!convertingRow || !card) return;
    setSaving('convert'); setActionError('');
    try {
      const result = await accountApi.convertParentToStudent({ uid: convertingRow.parent.id, studentId: card.id });
      setSuccess(`${convertingRow.parent.displayName || convertingRow.parent.email} on nüüd õpilane kaardil „${card.name}”.${result?.keepParent ? ' Teiste laste lapsevanema roll jäi alles.' : ''}`);
      setConvertingId('');
      await state.reload();
    } catch (error) {
      setActionError(error.message || 'Kontot ei saanud õpilaseks muuta.');
    } finally {
      setSaving('');
    }
  };

  if (state.loading) return <LoadingState label="Laen lapsevanemaid…" />;
  if (state.error) return <ErrorState message={state.error.message} onRetry={state.reload} />;

  const openEdit = (row) => {
    setEditingId(row.parent.id);
    setEditForm(editValues(row.parent));
    setActionError('');
  };

  const saveParent = async (event) => {
    event.preventDefault();
    setSaving('edit');
    setActionError('');
    try {
      const parent = editingRow.parent;
      const identityChanged = editForm.displayName.trim() !== (parent.displayName || '') || editForm.email.trim().toLowerCase() !== (parent.email || '').toLowerCase() || editForm.phone.trim() !== (parent.phone || '');
      let result = null;
      // name, e-mail and phone on the server: the account, the profile and the children's cards together
      if (identityChanged) result = await accountApi.updateParentProfile({ uid: parent.id, displayName: editForm.displayName, email: editForm.email, phone: editForm.phone, applyToCards: editForm.applyToCards });
      const { displayName: _name, email: _email, applyToCards: _cards, payerMethod, ...crm } = editForm;
      await repository.updateCrm(result ? { ...parent, displayName: result.displayName } : parent, result ? { ...crm, phone: result.phone } : crm, user);
      if (payerMethod !== (parent.payerMethod === 'cash' ? 'cash' : 'bank')) await repository.setPayerMethod(parent, payerMethod, (editingRow.children || []).flatMap((child) => (child.recordIds || [child.id]).map((id) => ({ id }))), user);
      setEditingId('');
      setEditForm(null);
      setSuccess(result
        ? `Lapsevanema andmed salvestati.${result.loginEmailChanged ? ` Sisselogimise e-post on nüüd ${result.email} (parool jäi samaks).` : ''}${result.cards.length ? ` Uuendatud laste kaardid: ${result.cards.map((card) => card.name).join(', ')}.` : ''}`
        : 'Lapsevanema kontaktandmed salvestati.');
      await state.reload();
    } catch (error) {
      setActionError(error.message || 'Lapsevanema andmete salvestamine ebaõnnestus.');
    } finally {
      setSaving('');
    }
  };

  const reviewParent = async (row) => {
    setSaving(`review:${row.parent.id}`);
    setActionError('');
    try {
      await repository.markReviewed(row.parent, user);
      setSuccess('Registreering märgiti kontrollituks.');
      await state.reload();
    } catch (error) {
      setActionError(error.message || 'Registreeringu kontrollimine ebaõnnestus.');
    } finally {
      setSaving('');
    }
  };

  const linkStudent = async (student, force = false, { restore, confirmed = false } = {}) => {
    if (force && !(await askConfirm(`Määrata ${student.name} sellele lapsevanemale? Olemasolev vanemaseos kirjutatakse üle ning sama lapse selgelt seotud õppekaardid viiakse kaasa.`))) return;
    // an archived card: ask first „Taasta ja seo” / „Seo arhiveerituna”
    if (isArchivedCard(student) && !confirmed) { setActionError(''); setArchivedAsk({ id: student.id }); return; }
    setSaving(restore === undefined ? `link:${student.id}` : restore ? 'archived:restore' : 'archived:keep');
    setActionError('');
    try {
      const result = await repository.linkStudent(linkingRow.parent, student, user, { force, relatedStudents: state.data.students, ...(restore ? { restore: true } : {}) });
      setStudentQuery('');
      setArchivedAsk(null);
      setSuccess(`${student.name} seoti lapsevanemaga${result?.linkedRecordCount > 1 ? ` (${result.linkedRecordCount} õppekaarti)` : ''}.${isArchivedCard(student) ? (restore ? ' Kaart taastati arhiivist.' : ' Kaart jääb arhiivi.') : ''}`);
      await state.reload();
    } catch (error) {
      setActionError(error.message || 'Õpilase sidumine ebaõnnestus.');
    } finally {
      setSaving('');
    }
  };

  const openCreate = (row) => {
    const firstTeacher = state.data?.teachers?.[0];
    setLinkingId('');
    setCreatingId(row.parent.id);
    setChildForm({
      name: row.missingNames[0] || '',
      teacherUid: firstTeacher?.id || '',
      teacher: firstTeacher?.name || '',
      subject: 'Eesti keel',
      level: 'A1',
      targetLevel: 'B1',
      grade: '',
    });
    setActionError('');
  };

  const createStudent = async (event) => {
    event.preventDefault();
    setSaving('create');
    setActionError('');
    try {
      const teacher = state.data.teachers.find((item) => item.id === childForm.teacherUid);
      const parentId = creatingRow.parent.id;
      const childName = childForm.name.trim();
      await repository.createMissingStudent(creatingRow.parent, { ...childForm, name: childName, teacher: teacher?.name || '' }, state.data.students, user);
      setCreatingId('');
      setChildForm(null);
      setStudentQuery('');
      setSuccess(`${childName} õpilase kaart loodi ja lisati lapsevanema laste hulka.`);
      await state.reload();
      setLinkingId(parentId);
    } catch (error) {
      setActionError(error.message || 'Õpilase kaardi loomine ebaõnnestus.');
    } finally {
      setSaving('');
    }
  };

  const mergeCluster = async (cluster) => {
    const confirmed = (await askConfirm(`Arhiveerida ${cluster.duplicates.length} sama e-posti aadressiga duplikaati ja viia nende selged õpilaslingid kontole ${cluster.primary.displayName || cluster.primary.email}? Firebase Auth kontosid ei kustutata.`));
    if (!confirmed) return;
    setSaving(`merge:${cluster.key}`);
    setActionError('');
    try {
      const result = await repository.mergeDuplicates(cluster.primary, cluster.duplicates, state.data.students, user);
      setSuccess(`${result.duplicateCount} duplikaati arhiveeriti, ${result.reassignedStudentCount} õpilaslinki viidi põhikontole.`);
      await state.reload();
    } catch (error) {
      setActionError(error.message || 'Duplikaatide ühendamine ebaõnnestus.');
    } finally {
      setSaving('');
    }
  };

  const linkedCount = scopedRows.filter((row) => row.children.length).length;
  const needsReview = scopedRows.filter((row) => row.needsReview || row.missingNames.length || row.suggestedChildren.length);
  const today = localDate();
  const todayContacts = scopedRows.filter((row) => row.parent.parentNextContactAt === today).length;
  const balance = admin ? scopedRows.reduce((sum, row) => sum + row.balanceCents, 0) : 0;

  return <div className="page-content">
    <PageHeader eyebrow="CRM" title="Lapsevanemad" description={teacherOnly ? 'Sinu õpilastega seotud lapsevanemad ja kontaktid.' : 'Lapsevanemate kontaktid, seotud lapsed ja registreeringute kontroll.'}
      actions={admin ? <Button onClick={() => setInviting(true)}><UserPlus size={16} /> Lisa lapsevanem</Button> : null} />
    {admin ? <ParentInviteDialog open={inviting} onClose={() => { setInviting(false); state.reload(); }} students={state.data.students} service={accountApi} studentRepository={studentRepository} /> : null}
    {success ? <div className="success-notice" role="status">{success}<button aria-label="Sulge teade" onClick={() => setSuccess('')}>×</button></div> : null}
    {actionError ? <div className="action-error" role="alert">{actionError}<button aria-label="Sulge veateade" onClick={() => setActionError('')}>×</button></div> : null}
    <PeopleOverview label="Lapsevanemate kokkuvõte" eyebrow="Suhete ülevaade" title="Lapsevanemate töölaud" description="Seosed, järgmised kontaktid ja tähelepanu vajavad registreeringud." metrics={[
      { icon: HeartHandshake, label: 'Lapsevanemaid', value: scopedRows.length, hint: 'nähtavas tööalas' },
      { icon: UserCheck, label: 'Seotud lastega', value: linkedCount, hint: 'kontrollitud seost' },
      { icon: UserPlus, label: 'Vajab tähelepanu', value: needsReview.length, hint: `${todayContacts} kontakti täna` },
      { icon: WalletCards, label: admin ? 'Tasumata jääk' : 'Kontaktid täna', value: admin ? money(balance) : todayContacts, hint: admin ? 'kõik kuud · seotud laste arved' : 'vajab ühendust' },
    ]} />

    {admin && needsReview.length ? <Card className="parent-review-queue"><div className="section-heading"><div><span className="eyebrow">Kontroll</span><h2>Uued registreeringud</h2></div><Badge tone="danger">{needsReview.length}</Badge></div>{needsReview.slice(0, 8).map((row) => <div key={row.parent.id}><div><strong>{row.parent.displayName || row.parent.email}</strong><span>{row.suggestedChildren.length ? `Sidumata, sobib e-posti järgi: ${row.suggestedChildren.map((student) => student.name).join(', ')}` : row.missingNames.length ? `Sidumata: ${row.missingNames.join(', ')}` : 'Registreering vajab kinnitamist'}</span></div>{row.missingNames.length || row.suggestedChildren.length ? <Button variant="secondary" disabled={Boolean(saving)} onClick={() => { setLinkingId(row.parent.id); setStudentQuery(''); }}>Lisa laps</Button> : null}{row.missingNames.length && !row.suggestedChildren.length ? <Button variant="secondary" disabled={Boolean(saving)} onClick={() => openCreate(row)}>Loo kaart</Button> : null}{row.needsReview ? <Button disabled={Boolean(saving)} onClick={() => reviewParent(row)}>Kontrollitud</Button> : null}</div>)}</Card> : null}

    {admin && duplicateClusters.length ? <Card className="parent-duplicate-queue"><div className="section-heading"><div><span className="eyebrow">Andmekvaliteet</span><h2>Täpsed lapsevanema duplikaadid</h2></div><Badge tone="danger">{duplicateClusters.length}</Badge></div><p className="form-hint"><ShieldAlert size={16} /> Kuvatakse ainult täpselt sama e-posti aadressiga aktiivsed kontod. Teiseseid Firestore kirjeid saab arhiveerida; Auth-kontosid ei kustutata.</p>{duplicateClusters.map((cluster) => <div key={cluster.key}><div><strong>{cluster.email}</strong><span>Põhikonto: {cluster.primary.displayName || cluster.primary.id} · {cluster.duplicates.length} duplikaati · {cluster.linkedStudentCount} selget õpilaslinki</span></div><Button variant="danger" loading={saving === `merge:${cluster.key}`} disabled={Boolean(saving)} onClick={() => mergeCluster(cluster)}><GitMerge size={16} /> Ühenda</Button></div>)}</Card> : null}

    <Card className="parent-toolbar people-directory-toolbar"><div className="search-field"><Search size={18} /><input aria-label="Otsi lapsevanemat" placeholder="Otsi vanema, lapse või õpetaja järgi" value={query} onChange={(event) => setQuery(event.target.value)} /></div><Select aria-label="Lapsevanema staatus" value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">Kõik staatused</option>{Object.entries(statuses).map(([value, meta]) => <option value={value} key={value}>{meta.label}</option>)}<option value="cash">Maksab sularahas</option></Select></Card>

    {onlyParent ? <p className="parent-only-note" role="status">Näitan ühte lapsevanemat. <button type="button" className="link-button" onClick={() => setSearchParams({})}>Näita kõiki</button></p> : null}{onlyStudent ? <p className="parent-only-note" role="status">{visibleRows.length ? 'Näitan selle õpilase lapsevanemat.' : 'Selle õpilasega pole ühtegi lapsevanema kontot seotud (kaardil on ainult nimi või e-post).'} <button type="button" className="link-button" onClick={() => setSearchParams({})}>Näita kõiki</button></p> : null}
    {visibleRows.length ? <div className="parent-grid">{visibleRows.map((row) => {
      const meta = statuses[row.parent.parentContactStatus] || statuses.new;
      return <Card className={row.parent.parentNextContactAt === today ? 'parent-card is-due' : 'parent-card'} key={row.parent.id}><header><div className="parent-avatar">{(row.parent.displayName || row.parent.email || 'LV').split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toLocaleUpperCase('et')}</div><div><h2>{row.parent.displayName || 'Nimetu lapsevanem'}{row.parent.payerMethod === 'cash' ? <> <Badge tone="warning">sularaha</Badge></> : null}{row.parent.selfPayer && !row.parent.roles?.includes('parent') && row.parent.role !== 'parent' ? <> <Badge tone="info">Õpib ise</Badge></> : null}</h2><span>{row.parent.email || 'E-post puudub'}</span></div><Badge tone={meta.tone}>{meta.label}</Badge></header><div className="parent-contact-links">{row.parent.phone ? <a href={`tel:${row.parent.phone}`}><Phone size={16} /> {row.parent.phone}</a> : <span><Phone size={16} /> Telefon puudub</span>}{row.parent.email ? <a href={`mailto:${row.parent.email}`}><Mail size={16} /> Saada e-kiri</a> : null}</div><dl><div><dt>Kanal</dt><dd>{channels[row.parent.parentContactChannel] || 'Muu'}</dd></div><div><dt>Järgmine kontakt</dt><dd>{row.parent.parentNextContactAt || 'Määramata'}</dd></div><div><dt>Vastutaja</dt><dd>{row.parent.parentContactOwner || 'Määramata'}</dd></div>{admin ? <div><dt>Tasumata jääk</dt><dd>{money(row.balanceCents)}</dd></div> : null}</dl><section><div className="parent-section-head"><strong>Lapsed</strong><Badge tone={row.children.length ? 'success' : 'danger'}>{row.children.length || 'Sidumata'}</Badge></div>{row.children.length ? row.children.map((student) => <Link to={`/students/${student.id}`} key={student.personKey || student.id}><span><strong>{student.name}</strong>{(student.enrollments || []).map((enrollment) => <small key={enrollment.id}>{enrollment.subject || 'Õppeaine puudub'} · {enrollment.teacher || 'Õpetaja puudub'} · {enrollment.level || '—'}</small>)}</span><Badge tone="info">{student.enrollments?.length > 1 ? `${student.enrollments.length} ainet` : student.level || '—'}</Badge></Link>) : <p>{row.requestedNames.length ? `Registreerimisel sisestatud: ${row.requestedNames.join(', ')}` : 'Lapse andmed puuduvad.'}</p>}{(row.archivedChildren || []).map((student) => <Link to={`/students/${student.id}`} key={`archived-${student.personKey || student.id}`}><span><strong>{student.name}</strong><small>{student.subject || 'Õppeaine puudub'} · {student.teacher || 'Õpetaja puudub'}</small></span><Badge tone="warning">Arhiveeritud</Badge></Link>)}{row.suggestedChildren.length ? <p className="form-hint">Sidumata, kuid sobib e-posti või nime järgi: {row.suggestedChildren.map((student) => student.name).join(', ')}. Lapsevanem ei näe neid enne sidumist{admin ? ' — vajuta „Lisa laps”' : ''}.</p> : null}</section><p className="parent-notes"><strong>Märkmed:</strong> {row.parent.parentContactNotes || 'Märkmeid ei ole.'}</p>{admin && (onlyParent || accountIds.has(row.parent.id)) ? <ParentAccountCard parent={row.parent} kids={row.children} sameName={sameNameOf(row.parent)} service={accountApi} onApproved={(text) => { setSuccess(`${row.parent.displayName || row.parent.email}: ${text}`); state.reload(); }} /> : null}{admin ? <footer><Button variant="secondary" onClick={() => openEdit(row)}><Pencil size={16} /> Muuda</Button>{onlyParent ? null : <Button variant="secondary" aria-expanded={accountIds.has(row.parent.id)} onClick={() => toggleAccount(row.parent.id)}><KeyRound size={16} /> Konto</Button>}<Button variant="secondary" onClick={() => { setLinkingId(row.parent.id); setStudentQuery(''); }}><UserPlus size={16} /> Lisa laps</Button>{row.children.length ? <Button variant="secondary" onClick={() => openConvert(row)}><UserCheck size={16} /> See on õpilane</Button> : null}{row.needsReview ? <Button onClick={() => reviewParent(row)}>Kontrollitud</Button> : null}</footer> : null}</Card>;
    })}</div> : <Card><EmptyState title="Lapsevanemaid ei leitud" description={query || status !== 'all' ? 'Muuda otsingut või filtrit.' : 'Sinu tööalas ei ole seotud lapsevanemaid.'} /></Card>}

    <Modal open={Boolean(editingRow && editForm)} title={`Muuda: ${editingRow?.parent.displayName || editingRow?.parent.email || ''}`} onClose={() => !saving && setEditingId('')} footer={<><Button variant="secondary" disabled={Boolean(saving)} onClick={() => setEditingId('')}>Loobu</Button><Button type="submit" form="parent-edit-form" loading={saving === 'edit'}>Salvesta</Button></>}>
      {editForm ? <form id="parent-edit-form" className="form-grid" onSubmit={saveParent}><Input id="parent-name" label="Nimi" required value={editForm.displayName} onChange={(event) => setEditForm({ ...editForm, displayName: event.target.value })} /><Input id="parent-email" label="E-post (ka sisselogimiseks)" type="email" required value={editForm.email} onChange={(event) => setEditForm({ ...editForm, email: event.target.value })} />{editForm.email.trim().toLowerCase() !== (editingRow?.parent.email || '').toLowerCase() ? <p className="form-hint form-grid__wide">Lapsevanem logib edaspidi sisse uue e-postiga, parool jääb samaks. Juba saadetud arved jäävad vana aadressiga.</p> : null}<label className="checkbox-field form-grid__wide"><input type="checkbox" checked={editForm.applyToCards} onChange={(event) => setEditForm({ ...editForm, applyToCards: event.target.checked })} /> <span>Uuenda ka laste kaartidel (uued arved lähevad uuele nimele ja e-postile)</span></label><Select id="parent-status" label="Kontakti staatus" value={editForm.parentContactStatus} onChange={(event) => setEditForm({ ...editForm, parentContactStatus: event.target.value })}>{Object.entries(statuses).map(([value, meta]) => <option value={value} key={value}>{meta.label}</option>)}</Select><Select id="parent-payer-method" label="Makseviis" value={editForm.payerMethod} onChange={(event) => setEditForm({ ...editForm, payerMethod: event.target.value })}><option value="bank">Pangaülekanne</option><option value="cash">Sularaha (kinnitame ise, kes raha sai)</option></Select><Select id="parent-channel" label="Suhtluskanal" value={editForm.parentContactChannel} onChange={(event) => setEditForm({ ...editForm, parentContactChannel: event.target.value })}>{Object.entries(channels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</Select><Input id="parent-phone" label="Telefon" value={editForm.phone} onChange={(event) => setEditForm({ ...editForm, phone: event.target.value })} /><Input id="parent-next-contact" label="Järgmine kontakt" type="date" value={editForm.parentNextContactAt} onChange={(event) => setEditForm({ ...editForm, parentNextContactAt: event.target.value })} /><Input id="parent-owner" className="form-grid__wide" label="Vastutaja" value={editForm.parentContactOwner} onChange={(event) => setEditForm({ ...editForm, parentContactOwner: event.target.value })} /><label className="textarea-field form-grid__wide"><span>Märkmed</span><textarea aria-label="Lapsevanema märkmed" rows="5" value={editForm.parentContactNotes} onChange={(event) => setEditForm({ ...editForm, parentContactNotes: event.target.value })} /></label></form> : null}
    </Modal>

    <Modal open={Boolean(convertingRow)} title={`See on õpilane: ${convertingRow?.parent.displayName || convertingRow?.parent.email || ''}`} onClose={() => saving !== 'convert' && setConvertingId('')}
      footer={<><Button variant="secondary" disabled={saving === 'convert'} onClick={() => setConvertingId('')}>Loobu</Button><Button loading={saving === 'convert'} disabled={!convertCardId} onClick={convertToStudent}><UserCheck size={16} /> Muuda õpilaseks</Button></>}>
      {convertingRow ? <div className="assignment-form">
        <p className="form-hint">Kasuta, kui inimene registreeris end lapsevanemana, kuid õpib ise. Konto muutub valitud kaardil õpilase enda kontoks ja lapsevanema seos sellelt kaardilt kaob. Kui kontoga on seotud teisi lapsi, jääb ka lapsevanema roll alles.</p>
        <fieldset className="assignment-sheets"><legend>Kelle kaart see on?</legend>{convertingRow.children.map((child) => <label key={child.id}><input type="radio" name="convert-card" checked={convertCardId === child.id} onChange={() => setConvertCardId(child.id)} /> {child.name}</label>)}</fieldset>
        {actionError ? <p className="action-error" role="alert">{actionError}</p> : null}
      </div> : null}
    </Modal>
    <Modal open={Boolean(linkingRow)} title={`Lisa laps: ${linkingRow?.parent.displayName || linkingRow?.parent.email || ''}`} onClose={() => { if (!saving) { setLinkingId(''); setArchivedAsk(null); } }} className="modal--parent-link" footer={<Button variant="secondary" disabled={Boolean(saving)} onClick={() => { setLinkingId(''); setArchivedAsk(null); }}>Valmis</Button>}>
      {linkingRow ? <div className="parent-link-manager"><div className="parent-linked-children"><div className="parent-link-manager__heading"><div><strong>Juba lisatud lapsed</strong><span>{linkingRow.children.length || linkingRow.archivedChildren?.length ? 'Kõik selle lapsevanemaga seotud õpilased.' : 'Selle lapsevanemaga pole veel ühtegi õpilast seotud.'}</span></div><Badge tone={linkingRow.children.length ? 'success' : 'neutral'}>{linkingRow.children.length + (linkingRow.archivedChildren?.length || 0)}</Badge></div>{linkingRow.children.length || linkingRow.archivedChildren?.length ? <div className="parent-linked-children__list">{linkingRow.children.map((student) => <Link to={`/students/${student.id}`} key={student.personKey || student.id}><span><strong>{student.name}</strong>{(student.enrollments || []).map((enrollment) => <small key={enrollment.id}>{enrollment.subject || 'Õppeaine puudub'} · {enrollment.teacher || 'Õpetaja puudub'} · {enrollment.level || '—'}</small>)}</span><Badge tone="info">{student.enrollments?.length > 1 ? `${student.enrollments.length} ainet` : student.level || '—'}</Badge></Link>)}{(linkingRow.archivedChildren || []).map((student) => <Link to={`/students/${student.id}`} key={`archived-${student.personKey || student.id}`}><span><strong>{student.name}</strong><small>{student.subject || 'Õppeaine puudub'} · {student.teacher || 'Õpetaja puudub'}</small></span><Badge tone="warning">Arhiveeritud</Badge></Link>)}</div> : null}</div><div className="parent-link-manager__heading"><div><strong>Lisa olemasolev õpilane</strong><span>Vali õpilase kaart või loo uus kaart.</span></div><Button variant="secondary" disabled={Boolean(saving)} onClick={() => openCreate(linkingRow)}><UserPlus size={16} /> Loo uus lapse kaart</Button></div><p className="form-hint">Lapsel võib olla mitu lapsevanemat. „Lisa ka sellele vanemale” jätab senise vanema alles; vale seose saab eemaldada õpilase kaardil („Lapsevanemad” → „Eemalda seos”).</p><div className="search-field"><Search size={17} /><input aria-label="Otsi õpilast lisamiseks" placeholder="Otsi nime, e-posti, telefoni või lapsevanema järgi" value={studentQuery} onChange={(event) => setStudentQuery(event.target.value)} /></div>{actionError ? <p className="action-error" role="alert">{actionError}</p> : null}<div className="parent-link-manager__results">{[['active', 'Aktiivsed õpilased', linkGroups.active], ['archived', 'Arhiveeritud', linkGroups.archived]].map(([key, heading, items]) => items.length ? <div key={key} role="group" aria-label={heading}>{key === 'archived' || linkGroups.archived.length ? <h3 className="parent-link-manager__group">{heading} ({items.length})</h3> : null}{key === 'archived' ? <p className="form-hint">Arhiveeritud õpilase saab siduda: enne küsitakse, kas kaart taastada aktiivseks.</p> : null}{items.map((student) => {
        const linked = [...linkingRow.children, ...(linkingRow.archivedChildren || [])].some((child) => (child.recordIds || [child.id]).includes(student.id));
        const otherParent = (student.linkedParentId || student.parentUid || student.guardianUid) && !linked;
        const archived = isArchivedCard(student);
        return <section key={student.id}><span><strong>{student.name}</strong><small>{student.subject || 'Õppeaine puudub'} · {student.teacher || 'Õpetaja puudub'}</small>{archived ? <span style={{ justifySelf: 'start' }}><Badge tone="warning">Arhiveeritud</Badge></span> : null}</span>{linked ? <Badge tone="success">Lisatud</Badge> : <Button variant="secondary" loading={saving === `link:${student.id}`} disabled={Boolean(saving) || archivedAsk?.id === student.id} onClick={() => linkStudent(student)}>{otherParent ? 'Lisa ka sellele vanemale' : 'Lisa'}</Button>}{archivedAsk?.id === student.id ? <ArchivedLinkAsk name={student.name} busy={saving === 'archived:restore' ? 'restore' : saving === 'archived:keep' ? 'keep' : false} onRestore={() => linkStudent(student, false, { restore: true, confirmed: true })} onKeep={() => linkStudent(student, false, { restore: false, confirmed: true })} onCancel={() => setArchivedAsk(null)} /> : null}</section>;
      })}</div> : null)}{!linkGroups.active.length && !linkGroups.archived.length ? <EmptyState title="Õpilasi ei leitud" description={studentQuery ? 'Otsing vaatab aktiivseid ja arhiveeritud õpilasi (prügikasti kaarte mitte).' : ''} /> : null}</div></div> : null}
    </Modal>

    <Modal open={Boolean(creatingRow && childForm)} title={`Loo õpilase kaart: ${creatingRow?.parent.displayName || creatingRow?.parent.email || ''}`} onClose={() => !saving && setCreatingId('')} footer={<><Button variant="secondary" disabled={Boolean(saving)} onClick={() => setCreatingId('')}>Loobu</Button><Button type="submit" form="parent-child-form" loading={saving === 'create'}>Loo ja seo</Button></>}>
      {childForm ? <form id="parent-child-form" className="form-grid" onSubmit={createStudent}><p className="form-hint form-grid__wide">Kaart seotakse kohe selle lapsevanemaga. Sama nimega aktiivse õpilase olemasolul loomine peatatakse ja tuleb kasutada olemasoleva kaardi lisamist.</p><Input id="parent-child-name" label="Lapse nimi" value={childForm.name} required onChange={(event) => setChildForm({ ...childForm, name: event.target.value })} /><Select id="parent-child-teacher" label="Õpetaja" value={childForm.teacherUid} required onChange={(event) => setChildForm({ ...childForm, teacherUid: event.target.value })}><option value="">Vali õpetaja</option>{state.data.teachers.map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name}</option>)}</Select><SubjectSelect id="parent-child-subject" label="Õppeaine" value={childForm.subject} required onChange={(event) => setChildForm({ ...childForm, subject: event.target.value })} /><Input id="parent-child-grade" label="Klass / vanuserühm" value={childForm.grade} onChange={(event) => setChildForm({ ...childForm, grade: event.target.value })} /><Select id="parent-child-level" label="Praegune tase" value={childForm.level} onChange={(event) => setChildForm({ ...childForm, level: event.target.value })}>{STUDENT_LEVELS.filter(Boolean).map((level) => <option key={level} value={level}>{level}</option>)}</Select><Select id="parent-child-target" label="Sihttase" value={childForm.targetLevel} onChange={(event) => setChildForm({ ...childForm, targetLevel: event.target.value })}>{STUDENT_LEVELS.filter(Boolean).map((level) => <option key={level} value={level}>{level}</option>)}</Select></form> : null}
    </Modal>
  </div>;
}
