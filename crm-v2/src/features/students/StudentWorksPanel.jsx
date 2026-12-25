import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { CalendarClock, ClipboardCheck, Eye, FileText, Lock, Unlock } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge, Button, Card, EmptyState, ErrorState, LoadingState, Modal } from '../../components/ui/index.js';
import LiveWorksheetView from '../worksheet-studio/LiveWorksheetView.jsx';
import { answerProgress } from '../worksheet-studio/engine/registry.js';
import '../homework/reviewLayout.css';
import SubmissionReviewModal from '../homework/SubmissionReviewModal.jsx';
import PaperWorkModal from '../homework/PaperWorkModal.jsx';
import ExamResultCard from './ExamResultCard.jsx';
import { sortWorks } from '../homework/workOrder.js';
import { formatDate } from '../homework/submissionFormat.js';
import { studentWorksheetsService } from '../../services/firebase/studentWorksheets.js';
import { localDate } from '../../utils/localDate.js';
import { MISSED_DAYS, NOW_LIMIT, reassignDue, sheetQueue } from '../homework/sheetQueue.js';

// Student card „Tööd”: worksheets given but not handed in yet (open live: the teacher sees the answers as they are now,
// autosaved by the student's player) and every worksheet and exercise the student handed in, opened in the large
// check window where the teacher grades it and grades the skills it showed (that moves the skill map in „Areng”).
const today = () => localDate();
function openState(assignment) {
  const doc = assignment.worksheetDoc;
  const progress = doc?.blocks?.length ? answerProgress(doc, assignment.answers || {}) : null;
  const answered = progress ? progress.answered : Object.keys(assignment.answers || {}).length;
  const overdue = assignment.dueDate && assignment.dueDate < today();
  return {
    label: answered ? (progress ? `Pooleli · ${progress.answered}/${progress.total} vastust` : `Pooleli · ${answered} vastust`) : 'Alustamata',
    tone: overdue ? 'danger' : answered ? 'info' : 'neutral',
    overdue,
  };
}
const daysLate = (due) => Math.round((Date.parse(`${today()}T12:00:00`) - Date.parse(`${due}T12:00:00`)) / 864e5);

/**
 * „Vahele jäänud” (owner 2026-12-11): sheets whose deadline passed more than a week ago — the student no longer sees
 * them (homework/sheetQueue.js). „Määra uuesti” gives the same sheet a new deadline (only `dueDate` changes, the old
 * one is kept) and it joins the student's queue again. Nothing here is deleted.
 */
function MissedSheets({ sheets, homeworkApi, onChanged }) {
  const [editing, setEditing] = useState('');
  const [due, setDue] = useState(reassignDue(today()));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!sheets.length) return null;
  const canReassign = Boolean(homeworkApi.setWorksheetDueDate);
  const save = async (sheet) => {
    setBusy(true); setError('');
    try { await homeworkApi.setWorksheetDueDate(sheet.id, due); setEditing(''); onChanged(`„${sheet.title}” on uuesti määratud, tähtaeg ${due}.`); }
    catch (failure) { setError(failure.message || 'Tähtaega ei saanud muuta.'); }
    finally { setBusy(false); }
  };
  return (
    <section className="student-works__open student-works__missed" aria-label="Vahele jäänud">
      <h3>Vahele jäänud ({sheets.length})</h3>
      {error ? <p className="action-error" role="alert">{error}</p> : null}
      <div className="submission-list">
        {sheets.map((sheet) => (
          <div className="submission-row submission-row--static" key={sheet.id}>
            <i><CalendarClock size={20} /></i>
            <span className="submission-row__main"><strong>{sheet.title}</strong><small>{`tähtaeg ${sheet.dueDate} · ${daysLate(sheet.dueDate)} p möödas`}{Object.keys(sheet.answers || {}).length ? ' · pooleli' : ' · alustamata'}</small></span>
            {editing === sheet.id ? (
              <span className="student-works__reassign">
                <label>Uus tähtaeg <input type="date" value={due} min={today()} onChange={(event) => setDue(event.target.value)} /></label>
                <Button loading={busy} disabled={!due || due < today()} onClick={() => save(sheet)}>Salvesta</Button>
                <Button variant="secondary" disabled={busy} onClick={() => setEditing('')}>Loobu</Button>
              </span>
            ) : canReassign ? <Button variant="secondary" onClick={() => { setDue(reassignDue(today())); setEditing(sheet.id); setError(''); }}>Määra uuesti</Button> : null}
          </div>
        ))}
      </div>
      <p className="form-hint">Õpilane näeb korraga kuni {NOW_LIMIT} lehte („Praegu”), lähim tähtaeg ees; teised ootavad lukus („Järgmisena”) ja avanevad, kui ta ühe esitab (järjekorras lehe aknas „Ava kohe” avab selle kohe). Leht, mille tähtajast on möödas üle {MISSED_DAYS} päeva, kaob õpilase nimekirjast ja jääb siia. „Määra uuesti” annab samale lehele uue tähtaja — vastused jäävad alles. Tehtud lehed lähevad nädala pärast õpilase „Arhiivi”. Midagi ei kustutata.</p>
    </section>
  );
}

// `keep`: which works this viewer sees (a teacher of one subject of a shared child sees only their subject's works)
export default function StudentWorksPanel({ student, user, homeworkApi, privateWorksheetApi = studentWorksheetsService, onSkillMap, keep = null }) {
  const [state, setState] = useState({ loading: true, error: '', items: [], open: [], drafts: [], draftError: '' });
  const [watching, setWatching] = useState(null);
  const [opened, setOpened] = useState(null);
  const [notice, setNotice] = useState('');
  const [removing, setRemoving] = useState(false);
  const [removeError, setRemoveError] = useState('');
  const [addingPaper, setAddingPaper] = useState(false);
  const [openingNow, setOpeningNow] = useState(false);

  const [version, setVersion] = useState(0);
  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => Promise.all([
      homeworkApi.listSubmissionsByStudentIds([student.id]),
      homeworkApi.listWorksheetAssignmentsByStudentIds ? homeworkApi.listWorksheetAssignmentsByStudentIds([student.id]) : [],
      privateWorksheetApi.listDraftsByStudent(student.id)
        .then((items) => ({ items, error: '' }))
        .catch((error) => ({ items: [], error: error.message || 'Isiklikke mustandeid ei saanud laadida.' })),
    ]))
      .then(([items, assignments, drafts]) => { if (alive) setState({ loading: false, error: '', items: items || [], open: sortWorks((assignments || []).filter((item) => item.status !== 'done' && item.reviewStatus !== 'reviewed')), drafts: drafts.items || [], draftError: drafts.error }); })
      .catch((error) => { if (alive) setState({ loading: false, error: error.message || 'Töid ei saanud laadida.', items: [], open: [], drafts: [], draftError: '' }); });
    return () => { alive = false; };
  }, [homeworkApi, privateWorksheetApi, student.id, version]);
  const load = () => { setState((current) => ({ ...current, loading: true, error: '' })); setVersion((value) => value + 1); };

  // a sheet given by mistake: taken back before it is handed in (the student's answers on it go too)
  const removeWatching = async () => {
    if (!watching || !homeworkApi.removeWorksheetAssignment) return;
    if (!(await askConfirm(`Eemaldada „${watching.title}” õpilaselt? Tööleht kaob tema töölehtede alt koos tehtud vastustega.`))) return;
    setRemoving(true);
    setRemoveError('');
    try {
      await homeworkApi.removeWorksheetAssignment(watching.id);
      setNotice(`„${watching.title}” eemaldati õpilaselt.`);
      setWatching(null);
      load();
    } catch (error) {
      setRemoveError(error.message || 'Töölehte ei saanud eemaldada.');
    } finally {
      setRemoving(false);
    }
  };

  // „Ava kohe” (owner 2026-12-25): a sheet locked in the student's queue opens at once (a teacher's test, `alwaysOpen`)
  const openNow = async () => {
    if (!watching || !homeworkApi.openWorksheetNow) return;
    setOpeningNow(true);
    setRemoveError('');
    try {
      await homeworkApi.openWorksheetNow(watching.id);
      setNotice(`„${watching.title}” on õpilasel nüüd kohe avatud (ei oota järjekorras).`);
      setWatching(null);
      load();
    } catch (error) {
      setRemoveError(error.message || 'Lehte ei saanud avada.');
    } finally {
      setOpeningNow(false);
    }
  };

  // what this viewer may see: filtered when shown, so a new filter never reloads the works
  const items = keep ? state.items.filter(keep) : state.items;
  const open = keep ? state.open.filter(keep) : state.open;
  const pending = items.filter((item) => item.reviewStatus !== 'reviewed').length;
  // the student's queue as he sees it (sheetQueue.js): which open sheets wait locked, which are missed
  const queue = sheetQueue(open.filter((item) => item.source !== 'self_study'), { today: today() });
  const locked = new Set(queue.next.map((item) => item.id));
  const missed = queue.missed;
  const waiting = open.filter((item) => !missed.includes(item));

  return (
    <Card className="profile-wide student-works">
      <div className="section-heading"><div><span className="eyebrow">Õpilase tööd</span><h2>Töölehed ja harjutused</h2></div><div className="student-works__actions">{pending ? <Badge tone="info">{pending} ootab kontrolli</Badge> : null}{homeworkApi.addPaperWork ? <Button variant="secondary" onClick={() => setAddingPaper(true)}>Lisa paberil töö</Button> : null}<Link className="button button--primary" to={`/students/${encodeURIComponent(student.id)}/worksheets/new`}>Koosta isiklik tööleht</Link></div></div>
      {notice ? <div className="success-notice" role="status">{notice}<button type="button" onClick={() => setNotice('')} aria-label="Sulge teade">×</button></div> : null}
      {state.draftError ? <p className="form-hint" role="alert">{state.draftError}</p> : null}
      {!state.loading && !state.error && state.drafts.length ? (
        <section className="student-works__open" aria-label="Isiklikud mustandid">
          <h3>Isiklikud mustandid ({state.drafts.length})</h3>
          <div className="submission-list">{state.drafts.map((draft) => <Link className="submission-row" key={draft.id} to={`/students/${encodeURIComponent(student.id)}/worksheets/${encodeURIComponent(draft.id)}`}><i><FileText size={20} /></i><span className="submission-row__main"><strong>{draft.title}</strong><small>Nähtav ainult õpetajatele, kuni määrad selle õpilasele</small></span><Badge tone="neutral">Mustand</Badge></Link>)}</div>
        </section>
      ) : null}
      {!state.loading && !state.error ? <ExamResultCard items={items} open={open} onOpen={(how) => (how.kind === 'review' ? setOpened(how.target) : setWatching(how.target))} /> : null}
      {!state.loading && !state.error && waiting.length ? (
        <section className="student-works__open" aria-label="Määratud, veel esitamata">
          <h3>Määratud, veel esitamata ({waiting.length})</h3>
          <div className="submission-list">
            {waiting.map((assignment, index) => {
              const info = openState(assignment);
              return (
                <button type="button" className="submission-row" key={assignment.id} onClick={() => setWatching(assignment)}>
                  <i><FileText size={20} /></i>
                  <span className="submission-row__main"><strong><span className="work-step" aria-label={`${index + 1}. samm`}>{index + 1}.</span> {assignment.title}</strong><small>{[assignment.assignedAt ? `määratud ${formatDate(assignment.assignedAt)}` : '', assignment.dueDate ? `tähtaeg ${assignment.dueDate}` : ''].filter(Boolean).join(' · ')}</small></span>
                  {locked.has(assignment.id) ? <Badge tone="neutral"><Lock size={12} aria-hidden="true" /> Järjekorras</Badge> : null}
                  <Badge tone={info.tone}>{info.overdue ? `${info.label} · hilinenud` : info.label}</Badge>
                  <Eye size={18} aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </section>
      ) : null}
      {!state.loading && !state.error ? <MissedSheets sheets={missed} homeworkApi={homeworkApi} onChanged={(message) => { setNotice(message); load(); }} /> : null}
      {!state.loading && !state.error && open.length ? <h3 className="student-works__subhead">Esitatud tööd</h3> : null}
      {state.loading ? <LoadingState label="Laen töid…" /> : state.error ? <ErrorState message={state.error} onRetry={load} /> : items.length ? (
        <div className="submission-list">
          {items.map((item) => {
            const reviewed = item.reviewStatus === 'reviewed';
            const deltas = Object.entries(item.skillGrades || {});
            return (
              <button type="button" className="submission-row" key={`${item.submissionKind}-${item.id}`} onClick={() => setOpened(item)}>
                <i>{item.submissionKind === 'worksheet' ? <FileText size={20} /> : <ClipboardCheck size={20} />}</i>
                <span className="submission-row__main"><strong>{item.title}</strong><small>{formatDate(item.completedAt)}{deltas.length ? ` · ${deltas.map(([skill, grade]) => `${skill} ${grade}`).join(', ')}` : ''}</small></span>
                <span className="submission-row__score">{item.percentage != null ? <b>{item.percentage}%</b> : null}{item.teacherGrade ? <small>Hinne {item.teacherGrade}</small> : null}</span>
                <Badge tone={reviewed ? 'success' : 'info'}>{reviewed ? 'Kontrollitud' : 'Ootab kontrolli'}</Badge>
              </button>
            );
          })}
        </div>
      ) : <EmptyState title="Esitatud töid veel ei ole" description="Kui õpilane esitab töölehe või harjutuse, ilmub see siia." />}
      {watching ? (
        <Modal open title={`${watching.title} · praegune seis`} onClose={() => { setWatching(null); setRemoveError(''); load(); }} className="modal--review"
          footer={<>{homeworkApi.openWorksheetNow && locked.has(watching.id) ? <Button loading={openingNow} disabled={removing} onClick={openNow}><Unlock size={16} aria-hidden="true" /> Ava kohe</Button> : null}{homeworkApi.removeWorksheetAssignment ? <Button variant="secondary" loading={removing} disabled={openingNow} onClick={removeWatching}>Eemalda õpilaselt</Button> : null}</>}>
          <div className="review-layout review-layout--single">
            <div className="review-layout__work">
              {removeError ? <p className="action-error" role="alert">{removeError}</p> : null}
              {locked.has(watching.id) ? <p className="form-hint" role="note"><Lock size={13} aria-hidden="true" /> Leht ootab õpilasel järjekorras („Järgmisena”) ega ole veel avatud. „Ava kohe” teeb sellest kontrolltöö: see avaneb kohe, olenemata teistest lehtedest.</p> : null}
              <p className="form-hint">Õpilane ei ole tööd veel esitanud. Näed tema vastuseid nii, nagu need praegu on — uued vastused ilmuvad kohe.</p>
              <LiveWorksheetView assignmentId={watching.id} repository={homeworkApi} embedded />
            </div>
          </div>
        </Modal>
      ) : null}
      {addingPaper ? (
        <PaperWorkModal student={student} user={user} repository={homeworkApi} onClose={() => setAddingPaper(false)}
          onCreated={(created) => { setAddingPaper(false); setOpened(created); load(); }} />
      ) : null}
      {opened ? (
        <SubmissionReviewModal
          key={`${opened.submissionKind}-${opened.id}`}
          submission={opened}
          staff
          repository={homeworkApi}
          user={user}
          skillMap={student.skillMap || {}}
          onClose={() => setOpened(null)}
          onRubricSaved={load}
          onSaved={(result) => {
            setOpened(null);
            if (result?.skillMap) onSkillMap?.(result.skillMap);
            setNotice('Tagasiside saadeti õpilasele. Oskuste hinnang on arengukaardil.');
            load();
          }}
        />
      ) : null}
    </Card>
  );
}
