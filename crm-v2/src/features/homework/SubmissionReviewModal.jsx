import { CheckCircle2, ClipboardCheck, Clock3, MessageSquare, Star } from 'lucide-react';
import { useState } from 'react';
import { Badge, Button, Modal, Select } from '../../components/ui/index.js';
import { DocWorksheetSubmissionPreview } from '../worksheet-studio/DocWorksheetPlayer.jsx';
import { VisualWorksheetSubmissionPreview } from './WorksheetPlayer.jsx';
import TextAnnotationEditor from './TextAnnotationEditor.jsx';
import { submissionWritingFields } from './annotations.js';
import { GRADE_LABEL, skillList, suggestedSkills } from './skillGrades.js';
import { formatDate, readableValue } from './submissionFormat.js';
import { describeAutoErrors } from '../worksheet-studio/engine/errorText.js';
import { addLine, feedbackTemplates, suggestedGrade } from './reviewTemplates.js';
import './reviewLayout.css';
import LearnerTextAnalysis, { learnerTexts } from './LearnerTextAnalysis.jsx';
import { paperMeasured, paperStartGrades } from './paperWork.js';
import { studentWordsService } from '../../services/firebase/studentWords.js';
import { addFixesToErrors } from './fixesToErrors.js';
import TimeReport from './TimeReport.jsx';
import { rubricSummary, withRubricAnswers } from './rubricScores.js';


function AnswerList({ answers }) {
  const entries = answers && typeof answers === 'object' ? Object.entries(answers) : [];
  if (!entries.length) return <p className="submission-empty-answer">Vastuseid ei ole salvestatud.</p>;
  return <div className="submission-answers">{entries.map(([key, value], index) => <div key={key}><span>{index + 1}. vastus</span><strong>{readableValue(value)}</strong></div>)}</div>;
}

// a work done on paper: its points per criterion (homework/paperWork.js)
function PaperParts({ data }) {
  return (
    <section className="paper-parts">
      <h3>Punktid paberil töö eest</h3>
      {data.paperNote ? <p className="form-hint">{data.paperNote}</p> : null}
      <table><tbody>{(data.paperParts || []).map((part, index) => <tr key={index}><td>{part.label}</td><td><b>{part.points}</b> / {part.max}</td></tr>)}</tbody>
        <tfoot><tr><td>Kokku</td><td><b>{data.score?.correct}</b> / {data.score?.total}</td></tr></tfoot></table>
    </section>
  );
}

// „Hindamine eksami skaalal” (docs/EXAM_RESULT.md): the teacher's points per criterion of every writing task on the sheet
// (blocks `examrubric`). Staff only; saved on the assignment (`rubricScores`), they make the part's points in the
// student's „Eksami tulemus” card. The learner never sees them.
function RubricScoring({ summary, saving, dirty, note, onPick, onSave }) {
  return (
    <section className="review-rubric" aria-label="Hindamine eksami skaalal">
      <h3>Hindamine eksami skaalal</h3>
      <p className="form-hint">Punkte näevad ainult õpetajad. Need lähevad õpilase kaardil „Eksami tulemuse” alla.</p>
      {summary.tasks.map((task) => (
        <div className="review-rubric__task" key={task.blockId}>
          <strong>{task.label}</strong>
          {task.criteria.map((criterion, index) => (
            <div className="review-rubric__criterion" key={index}>
              <span>{criterion.name}{criterion.hint ? <small>{criterion.hint}</small> : null}</span>
              <span className="review-rubric__points" role="group" aria-label={`${task.label}: ${criterion.name}`}>
                {Array.from({ length: criterion.max + 1 }, (_, point) => (
                  <button type="button" key={point} className={task.given[index] === point ? 'is-on' : ''} aria-pressed={task.given[index] === point} aria-label={`${criterion.name}: ${point} punkti`} onClick={() => onPick(task.blockId, index, task.given[index] === point ? null : point)}>{point}</button>
                ))}
              </span>
            </div>
          ))}
          <p className="review-rubric__sum"><span>Kokku</span><b>{task.complete ? task.points : '—'} / {task.max} p</b></p>
        </div>
      ))}
      {summary.tasks.length > 1 ? <p className="review-rubric__sum review-rubric__sum--all"><span>Kõik ülesanded</span><b>{summary.points} / {summary.max} p{summary.complete ? '' : ` · hindamata ${summary.tasks.length - summary.scored}`}</b></p> : null}
      <div className="review-rubric__actions"><Button variant="secondary" loading={saving} disabled={!dirty} onClick={onSave}>Salvesta punktid</Button><small>{note || 'Salvestub ka „Saada tagasiside” vajutamisel.'}</small></div>
    </section>
  );
}

// A submitted work, checked in one large window: the student's sheet with answers on the left, everything the teacher
// decides on the right — grade, skill grades (they move the student's skill map in „Areng”) and the comment.
// `onSavedNext` (staff queue): „Saada ja järgmine” opens the next work waiting for a review.
export default function SubmissionReviewModal({ submission, staff, repository, user, skillMap = null, onClose, onSaved, onSavedNext, onRubricSaved, wordsService = studentWordsService }) {
  const [current, setCurrent] = useState(submission);
  // an unreviewed auto-checked work starts with the grade the automatic check suggests
  const autoGrade = submission.reviewStatus === 'reviewed' ? null : suggestedGrade(submission.percentage);
  const [review, setReview] = useState({ teacherGrade: submission.teacherGrade ?? autoGrade ?? '', teacherFeedback: submission.teacherFeedback || '' });
  const worksheetDoc = current.submissionKind === 'worksheet' ? current.source?.worksheetDoc : null;
  const paper = current.source?.exerciseType === 'paper';
  const measured = paperMeasured(current);
  const suggested = [...new Set([...Object.keys(measured), ...suggestedSkills(worksheetDoc)])];
  const skills = skillList(skillMap || {});
  const [grades, setGrades] = useState(() => (submission.reviewStatus === 'reviewed' ? { ...(submission.skillGrades || {}) } : { ...paperStartGrades(submission), ...(submission.skillGrades || {}) }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [errorsNote, setErrorsNote] = useState('');
  const toErrors = (fixes) => {
    setErrorsNote('');
    addFixesToErrors({ studentId: current.studentId, fixes, user, words: wordsService })
      .then((count) => setErrorsNote(count ? `Lisatud õpilase „Minu vigadesse”: ${count}` : 'Need laused on õpilase „Minu vigades” juba olemas.'))
      .catch(() => setErrorsNote('„Minu vigadesse” ei saanud lisada.'));
  };

  // the exam rubric's points (staff only): taken from the saved `rubricScores`, or from points given on the live sheet
  const canScoreRubric = Boolean(staff && worksheetDoc && repository.saveRubricScores);
  const [rubricScores, setRubricScores] = useState(() => {
    const start = rubricSummary(worksheetDoc, submission.source?.rubricScores, submission.answers);
    return Object.fromEntries(start.tasks.map((task) => [task.blockId, task.given]));
  });
  const rubric = canScoreRubric ? rubricSummary(worksheetDoc, rubricScores) : null;
  const [rubricDirty, setRubricDirty] = useState(false);
  const [rubricSaving, setRubricSaving] = useState(false);
  const [rubricNote, setRubricNote] = useState('');
  const pickRubric = (blockId, index, value) => {
    setRubricScores((scores) => { const given = [...(scores[blockId] || [])]; given[index] = value; return { ...scores, [blockId]: given }; });
    setRubricDirty(true);
    setRubricNote('');
  };
  const saveRubric = async () => {
    setRubricSaving(true);
    try {
      const saved = await repository.saveRubricScores({ submission: current, rubricScores, user });
      setCurrent((value) => ({ ...value, source: { ...value.source, ...saved } }));
      setRubricDirty(false);
      setRubricNote(`Salvestatud: ${saved.rubricPoints.points} / ${saved.rubricPoints.max} p${saved.rubricPoints.complete ? '' : ' (kõik kriteeriumid pole veel hinnatud)'}.`);
      onRubricSaved?.(saved);
      return true;
    } catch (saveError) {
      setRubricNote(saveError.message || 'Punkte ei saanud salvestada.');
      return false;
    } finally {
      setRubricSaving(false);
    }
  };

  const saveAnnotations = async (annotations) => {
    const saved = await repository.saveSubmissionAnnotations({ submission: current, annotations, user });
    setCurrent((value) => ({ ...value, annotations: saved }));
    return saved;
  };
  const save = async (next = false) => {
    if (rubric?.tasks.length && rubricDirty && !(await saveRubric())) return;
    setSaving(true); setError('');
    try {
      const result = await repository.reviewSubmission({ submission: current, ...review, user, ...(skillMap ? { skillGrades: grades } : {}) });
      (next && onSavedNext ? onSavedNext : onSaved)?.(result);
    } catch (saveError) {
      setError(saveError.message || 'Tagasisidet ei saanud salvestada.');
    } finally {
      setSaving(false);
    }
  };
  const ordered = [...suggested, ...skills.filter((skill) => !suggested.includes(skill))];

  return (
    <Modal open title={current.title || 'Esitatud töö'} onClose={onClose} className="modal--review" footer={staff ? <>{error ? <span className="form-error review-error" role="alert">{error}</span> : null}<Button variant="secondary" onClick={onClose}>Sulge</Button>{onSavedNext ? <Button variant="secondary" disabled={saving} onClick={() => save(true)}>Saada ja järgmine</Button> : null}<Button loading={saving} onClick={() => save()}><MessageSquare size={17} /> Saada tagasiside</Button></> : <Button variant="secondary" onClick={onClose}>Sulge</Button>}>
      <div className="review-layout">
        <div className="review-layout__work">
          {/* a learner came for the teacher's words: they stand first, also on a phone */}
          {!staff && current.reviewStatus === 'reviewed' ? <section className="returned-feedback"><div><MessageSquare size={20} /><strong>Õpetaja tagasiside</strong>{current.teacherGrade ? <Badge tone="success">Hinne {current.teacherGrade}</Badge> : null}</div><p>{current.teacherFeedback || 'Õpetaja jättis tööle hinde ilma kommentaarita.'}</p><small>{current.reviewedByName ? `${current.reviewedByName} · ` : ''}{formatDate(current.reviewedAt)}</small></section> : null}
          {paper ? <PaperParts data={current.source} /> : worksheetDoc?.blocks?.length
            ? <DocWorksheetSubmissionPreview worksheetDoc={worksheetDoc} answers={rubric?.tasks.length ? withRubricAnswers(current.answers || {}, rubricScores) : current.answers || {}} annotations={current.annotations || []} editable={staff} answerKey={staff} explain={!staff} onAnnotationsChange={saveAnnotations} />
            : <>
              {current.submissionKind === 'worksheet' ? <section><h3>{staff ? 'Tööleht vastustega' : 'Vastused'}</h3><VisualWorksheetSubmissionPreview files={current.source?.files || []} answers={current.answers || {}} /></section> : null}
              <section><h3>{staff ? 'Õpilase vastused' : 'Vastused'}</h3><AnswerList answers={current.answers} /></section>
            </>}
          <TextAnnotationEditor fields={submissionWritingFields(current)} annotations={current.annotations || []} editable={staff} onChange={saveAnnotations} />
        </div>
        <aside className="review-layout__side">
          <div className="submission-review__hero"><div><span className="eyebrow">{!staff ? 'Ülesanne' : paper ? 'Paberil töö' : current.submissionKind === 'worksheet' ? 'Tööleht' : 'Interaktiivne harjutus'}</span><strong>{current.studentName}</strong><small>{paper || !staff ? 'Tehtud' : 'Esitatud'} {formatDate(current.completedAt)}</small></div><div>{current.percentage != null ? <b>{current.percentage}%</b> : <ClipboardCheck size={28} />}{current.score?.total ? <small>{current.score.correct}/{current.score.total} {paper ? 'punkti' : 'õiget'}</small> : null}</div></div>
          {staff && worksheetDoc?.blocks?.length ? <TimeReport worksheetDoc={worksheetDoc} answers={current.answers || {}} /> : null}
          {staff ? <LearnerTextAnalysis texts={learnerTexts({ worksheetDoc, answers: current.answers || {}, fields: submissionWritingFields(current) })} level={worksheetDoc?.meta?.level || 'A2'} onFeedback={(lines) => setReview((r) => ({ ...r, teacherFeedback: lines.reduce((text, line) => addLine(text, line), r.teacherFeedback || '') }))} onErrors={current.studentId ? toErrors : undefined} /> : null}
          {staff && errorsNote ? <p className="form-hint" role="status">{errorsNote}</p> : null}
          {current.selfAssessment ? <section className="submission-self"><strong>{staff ? 'Õpilase enesehinnang' : 'Enesehinnang'}</strong><p>{current.selfAssessment.difficulty ? `Raskus: ${current.selfAssessment.difficulty}. ` : ''}{current.selfAssessment.comment || 'Kommentaari ei lisatud.'}</p></section> : null}
          {Array.isArray(current.errorLog) && current.errorLog.length ? (
            <section>
              <h3>{staff ? 'Automaatselt tuvastatud vead' : 'Vead'} ({current.errorLog.length})</h3>
              {worksheetDoc?.blocks?.length
                ? <ul className="auto-errors">{describeAutoErrors(worksheetDoc, current.errorLog).map((item, index) => <li key={index}><strong>{item.task}{item.where ? ` — ${item.where}` : ''}</strong><span><s>{item.answer || 'vastus puudub'}</s>{item.expected ? <> → <b>{item.expected}</b></> : null}</span></li>)}</ul>
                : <div className="submission-errors">{current.errorLog.map((item, index) => <p key={index}>{readableValue(item)}</p>)}</div>}
            </section>
          ) : null}
          {rubric?.tasks.length ? <RubricScoring summary={rubric} saving={rubricSaving} dirty={rubricDirty} note={rubricNote} onPick={pickRubric} onSave={saveRubric} /> : null}
          {staff ? (
            <>
              <section className="submission-feedback">
                <h3>Hinne</h3>
                <div className="submission-grade"><Select id="teacher-grade" label="Hinne 1–5" value={review.teacherGrade} onChange={(event) => setReview({ ...review, teacherGrade: event.target.value })}><option value="">Hindeta</option>{[1, 2, 3, 4, 5].map((grade) => <option key={grade} value={grade}>{grade}</option>)}</Select><Star size={21} /></div>
                {autoGrade ? <p className="form-hint">Soovitus automaatkontrolli järgi: {autoGrade} ({current.percentage}%).</p> : null}
                {current.storedScore ? <p className="form-hint">Salvestatud tulemus {current.storedScore.correct}/{current.storedScore.total} luges vastamata või muutunud ülesanded valeks; siin on see õpilase lehe järgi uuesti arvutatud{current.score?.unmatched ? ` (${current.score.unmatched} vastust ei vasta enam lehele)` : ''}.</p> : null}
              </section>
              {skillMap ? (
                <section className="review-skills" aria-label="Oskuste hinnang">
                  <h3>Oskused</h3>
                  <p className="form-hint">Hinda oskusi, mida see töö näitas. Hinnang muudab õpilase arengukaarti („Areng”); kordushindamine asendab eelmise.</p>
                  {ordered.map((skill) => (
                    <label key={skill} className={`review-skill ${suggested.includes(skill) ? 'is-suggested' : ''}`}>
                      <span>{skill}{skill in (skillMap || {}) ? <small>{skillMap[skill]}%</small> : <small>uus</small>}{skill in measured && grades[skill] ? <small className="review-skill__measured">punktid: {measured[skill]}% → poolel teel</small> : null}</span>
                      <select aria-label={`Oskus ${skill}`} value={grades[skill] || ''} onChange={(event) => setGrades((value) => { const next = { ...value }; if (event.target.value) next[skill] = Number(event.target.value); else delete next[skill]; return next; })}>
                        <option value="">ei hinda</option>
                        {[5, 4, 3, 2, 1].map((grade) => <option key={grade} value={grade}>{GRADE_LABEL[grade]}</option>)}
                      </select>
                    </label>
                  ))}
                </section>
              ) : null}
              <label className="textarea-field"><span>Kommentaar õpilasele</span><textarea aria-label="Kommentaar õpilasele" rows="5" value={review.teacherFeedback} onChange={(event) => setReview({ ...review, teacherFeedback: event.target.value })} placeholder="Mis läks hästi ja mida järgmisel korral parandada?" /></label>
              <div className="review-templates" role="group" aria-label="Valmis laused">{feedbackTemplates(current).map((line) => <button type="button" key={line} className="review-template" onClick={() => setReview((value) => ({ ...value, teacherFeedback: addLine(value.teacherFeedback, line) }))}>{line}</button>)}</div>
            </>
          ) : current.reviewStatus === 'reviewed' ? null : <section className="submission-waiting"><Clock3 size={20} /><p>Õpetaja ei ole tööle veel tagasisidet saatnud.</p></section>}
          {current.reviewStatus === 'reviewed' && staff ? <p className="form-hint"><CheckCircle2 size={14} /> Kontrollitud {formatDate(current.reviewedAt)}{current.reviewedByName ? ` · ${current.reviewedByName}` : ''}</p> : null}
        </aside>
      </div>
    </Modal>
  );
}
