import { BellRing, CalendarClock, CheckCircle2, Compass, Database, Eye, KeyRound, Save, ShieldAlert, ShieldCheck, UserRound } from 'lucide-react';
import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth, usePreviewNavigation } from '../../app/AuthContext.jsx';
import { Badge, Button, Card, Input, PageHeader, Select } from '../../components/ui/index.js';
import PeopleOverview from '../../components/PeopleOverview.jsx';
import { firebaseErrorMessage } from '../../utils/firebaseErrors.js';
import { hasAnyRole, ROLES, roleLabels } from '../../utils/roles.js';
import { teacherScopeMigrationApi } from '../../services/firebase/teacherScopeMigrationApi.js';
import { parentsService } from '../../services/firebase/parents.js';
import { authService } from '../../services/firebase/auth.js';
import { studentsService } from '../../services/firebase/students.js';
import PetSettingsCard from '../pet/PetSettingsCard.jsx';
import DailyReminder from '../vocabulary/DailyReminder.jsx';
import '../vocabulary/vocabulary.css';
import GoogleCalendarCard from '../google-calendar/GoogleCalendarCard.jsx';
import DataCleanupPanel from './DataCleanupPanel.jsx';
import StudyDirectionsCard from './StudyDirectionsCard.jsx';
import MissingDataSettingsCard from './MissingDataSettingsCard.jsx';
import LearnerEmailsCard from './LearnerEmailsCard.jsx';
import TeacherDigestCard from './TeacherDigestCard.jsx';
import TermsEmailCard from '../terms/TermsEmailCard.jsx';
import { termsService } from '../../services/firebase/terms.js';
import SheetBuilderCard from './SheetBuilderCard.jsx';
import './dataCleanup.css';
import '../common/finalReadiness.css';

function initialProfile(user) {
  return {
    displayName: user.displayName || '',
    phone: user.profile?.phone || user.profile?.parentPhone || '',
  };
}

export default function SettingsPage({ parentRepository = parentsService, studentRepository = studentsService, googleCalendarRepository, directionsRepository, missingDataRepository, learnerEmailsRepository, sheetBuilderRepository, teacherDigestRepository, termsRepository = termsService }) {
  const { user, preview, configured, updateProfile, sendPasswordReset } = useAuth();
  const previewNavigation = usePreviewNavigation();
  const [form, setForm] = useState(() => initialProfile(user));
  const [saving, setSaving] = useState(false);
  const [resetting, setResetting] = useState(false);
  const [success, setSuccess] = useState('');
  const [actionError, setActionError] = useState('');
  const [migrationPreview, setMigrationPreview] = useState(null);
  const [migrationLoading, setMigrationLoading] = useState(false);
  const [migrationError, setMigrationError] = useState('');
  const [migrationApplyResult, setMigrationApplyResult] = useState(null);
  const [migrationApplyLoading, setMigrationApplyLoading] = useState(false);
  const [migrationApplyArmed, setMigrationApplyArmed] = useState(false);
  const [migrationEnforceResult, setMigrationEnforceResult] = useState(null);
  const [migrationEnforceLoading, setMigrationEnforceLoading] = useState(false);
  const [migrationEnforceArmed, setMigrationEnforceArmed] = useState(false);
  const [supportType, setSupportType] = useState('parent');
  const [supportTarget, setSupportTarget] = useState('');
  const [supportData, setSupportData] = useState(null);
  const [supportLoading, setSupportLoading] = useState(false);
  const [supportError, setSupportError] = useState('');
  const isAdmin = hasAnyRole(user.roles, [ROLES.ADMIN]);
  // owner 2026-10-26: „настройки для учителей … собрать в кучу, а то там много разных блоков” — four tabs instead of
  // one long wall of cards: my account; my work (staff); the school and technical tools (admin)
  const [searchParams, setSearchParams] = useSearchParams();
  const tabs = [
    { id: 'konto', label: 'Minu konto' },
    ...(hasAnyRole(user.roles, [ROLES.ADMIN, ROLES.TEACHER]) ? [{ id: 'too', label: 'Minu töö' }] : []),
    ...(isAdmin ? [{ id: 'kool', label: 'Kool' }, { id: 'tehniline', label: 'Tehniline' }] : []),
  ];
  const tab = tabs.some((item) => item.id === searchParams.get('tab')) ? searchParams.get('tab') : 'konto';
  const chooseTab = (id) => setSearchParams(id === 'konto' ? {} : { tab: id }, { replace: true });
  const isStaff = hasAnyRole(user.roles, [ROLES.ADMIN, ROLES.TEACHER]);

  const loadSupportUsers = async () => {
    setSupportLoading(true);
    setSupportError('');
    try {
      const [parents, studentResult] = await Promise.all([
        parentRepository.list(),
        studentRepository.list({ status: 'active', pageSize: 500, exhaustive: true }),
      ]);
      setSupportData({ parents, students: studentResult.items });
    } catch (error) {
      setSupportError(firebaseErrorMessage(error, 'Kasutajate laadimine ebaõnnestus.'));
    } finally {
      setSupportLoading(false);
    }
  };

  const openSupportView = () => {
    if (!supportData || !supportTarget) return;
    if (supportType === 'parent') {
      const parent = supportData.parents.find((item) => item.id === supportTarget);
      if (!parent) return;
      previewNavigation.open({ user: { uid: parent.id, email: parent.email || '', displayName: parent.displayName || parent.email || 'Lapsevanem', profile: parent, roles: [ROLES.PARENT] }, label: parent.displayName || parent.email || 'Lapsevanem' }, '/parent');
      return;
    }
    const student = supportData.students.find((item) => item.id === supportTarget);
    if (!student) return;
    previewNavigation.open({ user: { uid: student.studentUid || student.linkedUserId || `preview-student:${student.id}`, email: student.email || '', displayName: student.name || 'Õpilane', profile: student, roles: [ROLES.STUDENT] }, studentId: student.id, label: student.name || 'Õpilane' }, '/student');
  };

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    setSuccess('');
    setActionError('');
    try {
      const updated = await updateProfile(form);
      setForm(initialProfile(updated));
      setSuccess('Konto andmed salvestati.');
    } catch (error) {
      setActionError(firebaseErrorMessage(error, 'Konto andmete salvestamine ebaõnnestus.'));
    } finally {
      setSaving(false);
    }
  };

  const resetPassword = async () => {
    setResetting(true);
    setSuccess('');
    setActionError('');
    try {
      const email = await sendPasswordReset();
      setSuccess(`Parooli taastamise link saadeti aadressile ${email}.`);
    } catch (error) {
      setActionError(firebaseErrorMessage(error, 'Parooli taastamise lingi saatmine ebaõnnestus.'));
    } finally {
      setResetting(false);
    }
  };

  const previewTeacherScopeMigration = async () => {
    setMigrationLoading(true);
    setMigrationError('');
    try {
      const result = await teacherScopeMigrationApi.preview();
      setMigrationPreview(result);
    } catch (error) {
      setMigrationError(firebaseErrorMessage(error, 'Preview käivitamine ebaõnnestus.'));
    } finally {
      setMigrationLoading(false);
    }
  };

  const applyTeacherScopeMigration = async () => {
    if (!migrationApplyArmed) {
      setMigrationApplyArmed(true);
      return;
    }
    setMigrationApplyArmed(false);
    setMigrationApplyLoading(true);
    setMigrationError('');
    try {
      const result = await teacherScopeMigrationApi.apply();
      setMigrationApplyResult(result);
    } catch (error) {
      setMigrationError(firebaseErrorMessage(error, 'Apply käivitamine ebaõnnestus.'));
    } finally {
      setMigrationApplyLoading(false);
    }
  };

  const enforceTeacherScopeMigration = async () => {
    if (!migrationEnforceArmed) {
      setMigrationEnforceArmed(true);
      return;
    }
    setMigrationEnforceArmed(false);
    setMigrationEnforceLoading(true);
    setMigrationError('');
    try {
      const result = await teacherScopeMigrationApi.enforce();
      setMigrationEnforceResult(result);
    } catch (error) {
      setMigrationError(firebaseErrorMessage(error, 'Enforce käivitamine ebaõnnestus.'));
    } finally {
      setMigrationEnforceLoading(false);
    }
  };

  return <div className="page-content">
    <PageHeader eyebrow="Konto" title="Seaded" description="Sinu kontaktandmed, ligipääs ja konto turvalisus." />
    <PeopleOverview label="Konto kokkuvõte" eyebrow="Turvaline konto" title={user.displayName || 'Minu seaded'} description={isStaff ? 'Profiil, rollid, ühendused ja tugivahendid ühes kontrollitud vaates.' : 'Sinu andmed, roll ja konto turvalisus.'} metrics={[
      { icon: UserRound, label: 'Profiil', value: form.displayName ? 'Valmis' : 'Puudulik', hint: form.phone ? 'telefon lisatud' : 'telefon puudub' },
      { icon: ShieldCheck, label: 'Rollid', value: user.roles.length, hint: roleLabels(user.roles) },
      // the database connection and the support view mean nothing to a student or a parent
      ...(isStaff ? [
        { icon: Database, label: 'Firebase', value: configured ? 'Ühendatud' : 'Puudub', hint: 'andmed ja autentimine' },
        { icon: Eye, label: 'Tugivaade', value: isAdmin ? 'Saadaval' : 'Piiratud', hint: isAdmin ? 'administraatorile' : 'vastavalt rollile' },
      ] : []),
    ]} />
    {success ? <div className="success-notice" role="status">{success}<button aria-label="Sulge teade" onClick={() => setSuccess('')}>×</button></div> : null}
    {actionError ? <div className="action-error" role="alert">{actionError}<button aria-label="Sulge veateade" onClick={() => setActionError('')}>×</button></div> : null}
    {tabs.length > 1 ? <nav className="settings-tabs" role="tablist" aria-label="Seadete osad">{tabs.map((item) => <button type="button" role="tab" key={item.id} aria-selected={tab === item.id} className={tab === item.id ? 'is-active' : ''} onClick={() => chooseTab(item.id)}>{item.label}</button>)}</nav> : null}
    {tab === 'konto' ? <section className="settings-grid">
      <Card className="settings-profile-card"><div className="settings-icon"><UserRound /></div><h2>Minu andmed</h2><form className="settings-profile-form" onSubmit={save}><Input id="settings-name" label="Nimi" autoComplete="name" required maxLength="160" value={form.displayName} onChange={(event) => setForm({ ...form, displayName: event.target.value })} /><Input id="settings-phone" label="Telefon" type="tel" autoComplete="tel" maxLength="40" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} /><Input id="settings-email" label="E-post" type="email" value={user.email} disabled /><p className="form-hint">E-posti või rolli muutmiseks pöördu administraatori poole.</p><Button type="submit" loading={saving}><Save size={17} /> Salvesta andmed</Button></form></Card>
      {hasAnyRole(user.roles, [ROLES.STUDENT]) && !preview ? <PetSettingsCard user={user} /> : null}
      {/* the daily reminder of „Täna” (owner 2026-11-09: moved here from „Sõnad”) */}
      {hasAnyRole(user.roles, [ROLES.STUDENT]) && !preview ? <Card><div className="settings-icon"><BellRing /></div><h2>Igapäevane meeldetuletus</h2><p className="settings-copy">Telefoni kalender tuletab iga päev meelde „Täna” 10 minutit.<span lang="ru"> · Напоминание в календаре телефона.</span></p><DailyReminder /></Card> : null}
      <Card><div className="settings-icon"><ShieldCheck /></div><h2>Ligipääs</h2><div className="detail-list"><div><dt>Kasutaja</dt><dd>{user.displayName}</dd></div><div><dt>E-post</dt><dd>{user.email}</dd></div><div><dt>Rollid</dt><dd>{roleLabels(user.roles)}</dd></div>{isStaff ? <div><dt>Konto UID</dt><dd className="mono">{user.uid}</dd></div> : null}</div></Card>
      <Card><div className="settings-icon"><KeyRound /></div><h2>Turvalisus</h2><p className="settings-copy">Parooli ei kuvata ega muudeta siin otse. Saadame turvalise taastamislingi ainult sinu konto e-posti aadressile.</p><Button variant="secondary" loading={resetting} onClick={resetPassword}>Saada parooli taastamise link</Button></Card>
    </section> : null}
    {tab === 'too' ? <section className="settings-grid">
      {isStaff ? <Card><div className="settings-icon"><Compass /></div><h2>Juhend</h2><p className="settings-copy">Süsteemi tutvustus õpetajale: esimesed sammud ja kõik KeeleSepa võimalused ühes kohas · Все возможности системы для учителя.</p><Link className="button button--secondary" to="/guide"><Compass size={17} /> Ava juhend</Link></Card> : null}
      <Card><div className="settings-icon"><CalendarClock /></div><h2>Minu vabad ajad</h2><p className="settings-copy">Märgi nädala ajad, mil saad tunde anda (roheline), ainult veebis (kollane) või ei saa (punane). Neid kasutavad Planeerija, „Ei saa tulla?” ja tundide lisamine.</p><Link className="button button--secondary" to="/calendar?ajad=1">Ava minu ajad kalendris</Link></Card>
      {hasAnyRole(user.roles, [ROLES.ADMIN, ROLES.TEACHER]) && !preview ? <GoogleCalendarCard user={user} {...(googleCalendarRepository ? { repository: googleCalendarRepository } : {})} /> : null}
    </section> : null}
    {tab === 'kool' ? <section className="settings-grid">
      {isAdmin && !preview ? <SheetBuilderCard {...(sheetBuilderRepository ? { service: sheetBuilderRepository } : {})} /> : null}
      {isAdmin && !preview ? <MissingDataSettingsCard user={user} {...(missingDataRepository ? { service: missingDataRepository } : {})} /> : null}
      {isAdmin && !preview ? <StudyDirectionsCard user={user} studentService={studentRepository} {...(directionsRepository ? { service: directionsRepository } : {})} /> : null}
      {isAdmin && !preview ? <LearnerEmailsCard user={user} {...(learnerEmailsRepository ? { service: learnerEmailsRepository } : {})} /> : null}
      {isAdmin && !preview ? <TeacherDigestCard user={user} {...(teacherDigestRepository ? { service: teacherDigestRepository } : {})} /> : null}
      {isAdmin && !preview ? <TermsEmailCard user={user} service={termsRepository} /> : null}
      {isAdmin ? <Card><div className="settings-icon"><Eye /></div><h2>Vanema / õpilase vaade</h2><p className="settings-copy">Ava valitud lapsevanema või õpilase kabinet ilma tema parooli ja Firebase Auth seanssi muutmata. Tugivaade on vaikimisi ainult lugemiseks.</p>{!supportData ? <Button variant="secondary" loading={supportLoading} onClick={loadSupportUsers}>Laadi kasutajad</Button> : <div className="settings-profile-form"><Select label="Vaate tüüp" value={supportType} onChange={(event) => { setSupportType(event.target.value); setSupportTarget(''); }}><option value="parent">Lapsevanem</option><option value="student">Õpilane</option></Select><Select label={supportType === 'parent' ? 'Lapsevanem' : 'Õpilane'} value={supportTarget} onChange={(event) => setSupportTarget(event.target.value)}><option value="">Vali kasutaja</option>{(supportType === 'parent' ? supportData.parents : supportData.students).map((item) => <option value={item.id} key={item.id}>{supportType === 'parent' ? (item.displayName || item.email || 'Nimetu lapsevanem') : (item.name || 'Nimetu õpilane')}</option>)}</Select><Button disabled={!supportTarget} onClick={openSupportView}><Eye size={17} /> Ava read-only vaade</Button></div>}{supportError ? <p className="form-hint" role="alert">{supportError}</p> : null}</Card> : null}
    </section> : null}
    {tab === 'tehniline' ? <section className="settings-grid">
      <Card><div className="settings-icon"><Database /></div><h2>Firebase</h2><div className="integration-row"><div><strong>Andmebaasi ühendus</strong><span>Autentimine ja Firestore</span></div><Badge tone={configured ? 'success' : 'danger'}>{configured ? 'Ühendatud' : 'Seadistamata'}</Badge></div><div className="integration-row"><div><strong>Ligipääsureeglid</strong><span>Rollipõhine kaitse</span></div><CheckCircle2 size={20} color="#067647" /></div></Card>
      {/* „Vead” (2026-11-04): errors reported from people's browsers, grouped; new ones also on the dashboard */}
      {isAdmin ? <Card><div className="settings-icon"><ShieldAlert /></div><h2>Vead</h2><p className="settings-copy">Vead, mis tekkisid õpilaste, õpetajate ja vanemate brauserites: lehe vead, kokku kukkunud lehed, keelatud salvestused ning videokõne ja kaamera probleemid. Ilma nimede ja sisestatud andmeteta.</p><Link className="button button--secondary" to="/vead">Ava vead</Link></Card> : null}
      {isAdmin && !preview ? <TestStudentCard /> : null}
      {isAdmin ? <DataCleanupPanel user={user} /> : null}
      {/* in force since 2026-08-05 (securityMigrations/teacherUidV1): opens only with ?tab=tehniline&migratsioon=1; the server endpoints stay */}
      {isAdmin && searchParams.get('migratsioon') === '1' ? <Card><div className="settings-icon"><ShieldAlert /></div><h2>Teacher-scope migratsioon (diagnostika)</h2><p className="settings-copy">Ajutine admin-tööriist: kontrollib, kas õpetajate andmed on valmis range teacherUid-põhise ligipääsu jaoks, käivitab backfilli ja lülitab range kontrolli sisse. Iga toiming nõuab kaht klõpsu (kinnitus ilma brauseri hüpikaknata). Rollback on olemas serveris.</p><div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}><Button variant="secondary" loading={migrationLoading} onClick={previewTeacherScopeMigration}>Preview</Button><Button variant={migrationApplyArmed ? 'primary' : 'secondary'} loading={migrationApplyLoading} onClick={applyTeacherScopeMigration}>{migrationApplyArmed ? 'Kinnita: rakenda backfill' : 'Rakenda (apply)'}</Button><Button variant={migrationEnforceArmed ? 'primary' : 'secondary'} loading={migrationEnforceLoading} onClick={enforceTeacherScopeMigration}>{migrationEnforceArmed ? 'Kinnita: luba range piirang' : 'Luba range piirang (enforce)'}</Button></div>{migrationError ? <p className="form-hint" role="alert">{migrationError}</p> : null}{migrationPreview ? <pre className="mono" style={{ whiteSpace: 'pre-wrap', fontSize: '12px', marginTop: '12px' }}>{JSON.stringify(migrationPreview, null, 2)}</pre> : null}{migrationApplyResult ? <pre className="mono" style={{ whiteSpace: 'pre-wrap', fontSize: '12px', marginTop: '12px' }}>{JSON.stringify(migrationApplyResult, null, 2)}</pre> : null}{migrationEnforceResult ? <pre className="mono" style={{ whiteSpace: 'pre-wrap', fontSize: '12px', marginTop: '12px' }}>{JSON.stringify(migrationEnforceResult, null, 2)}</pre> : null}</Card> : null}
    </section> : null}
  </div>;

}

// Admin switches to the test student (a real sign-in, so lesson invitations, the room and homework work as for a student)
function TestStudentCard({ service = authService }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const start = async () => {
    setBusy(true); setError('');
    try { await service.signInAsTestStudent(); globalThis.location?.assign('/'); }
    catch (nextError) { setError(nextError.message || 'Testõpilasena sisselogimine ebaõnnestus.'); setBusy(false); }
  };
  return <Card><div className="settings-icon"><UserRound /></div><h2>Testõpilane</h2><p className="settings-copy">Logi sisse testõpilasena, et proovida tundi, kutset, töölehti ja kodutöid õpilase silmadega. Sinu administraatori seanss lõpeb; tagasi saad, kui vajutad „Lõpeta testseanss” ja logid uuesti sisse.</p><Button variant="secondary" loading={busy} onClick={start}><UserRound size={17} /> Ava testõpilasena</Button>{error ? <p className="form-hint" role="alert">{error}</p> : null}</Card>;
}

