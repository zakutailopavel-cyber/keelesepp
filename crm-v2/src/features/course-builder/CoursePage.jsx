import { ArrowDown, ArrowLeft, ArrowUp, FilePenLine, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { Button, ErrorState, PageSkeleton } from '../../components/ui/index.js';
import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { courseBuilderService } from '../../services/firebase/courseBuilder.js';
import {
  AUDIENCES,
  canDeleteLesson,
  lessonSheets,
  moduleCount,
  moduleLessons,
  pendingRequest,
  shapeOf,
  sheetLink,
  sortedModules,
  subjectLabel,
} from './courseModel.js';
import './courseBuilder.css';

// a small inline form: title + one more line (module goal / lesson topic)
function TwoFieldForm({ titleLabel, lineLabel, initial = { title: '', line: '' }, submitLabel, onSubmit, onCancel }) {
  const [title, setTitle] = useState(initial.title);
  const [line, setLine] = useState(initial.line);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const submit = async (event) => {
    event.preventDefault();
    if (title.trim().length < 2) { setError('Kirjuta pealkiri.'); return; }
    setBusy(true);
    setError('');
    try { await onSubmit({ title: title.trim(), line: line.trim() }); } catch (failure) { setError(failure?.message || 'Salvestamine ebaõnnestus.'); setBusy(false); }
  };
  return (
    <form className="cb-inline-form" onSubmit={submit}>
      <label><span>{titleLabel}</span><input value={title} maxLength={160} onChange={(event) => setTitle(event.target.value)} autoFocus /></label>
      <label><span>{lineLabel}</span><input value={line} maxLength={400} onChange={(event) => setLine(event.target.value)} /></label>
      {error ? <span className="field__error" role="alert">{error}</span> : null}
      <div className="cb-inline-actions"><Button variant="secondary" disabled={busy} onClick={onCancel}>Tühista</Button><Button type="submit" className="cb-blue" loading={busy}>{submitLabel}</Button></div>
    </form>
  );
}

function LessonCard({ course, lesson, number, onEdit, onDelete, onConfirm, busy }) {
  const navigate = useNavigate();
  const sheets = lessonSheets(course, lesson);
  const draft = lesson.courseDraft === true;
  const deletable = canDeleteLesson(lesson);
  const firstSheet = sheets[0]?.id || 'practice';
  return (
    <li className={`cb-lesson${draft ? ' is-draft' : ''}`} data-lesson-id={lesson.id}>
      <span className="cb-num">{number}</span>
      <div className="cb-lesson-main">
        <b>{lesson.title}{draft ? <span className="cb-tag">abiline · mustand</span> : null}</b>
        {lesson.languageFocus ? <p>{lesson.languageFocus}</p> : null}
      </div>
      <div className="cb-sheets">
        {draft ? (
          <>
            <Link className="cb-sheet" to={`/library/lessons/${encodeURIComponent(lesson.id)}/worksheets`}>Vaata</Link>
            <button type="button" className="cb-sheet is-primary" disabled={busy} onClick={onConfirm}>Kinnita</button>
            <button type="button" className="cb-sheet" onClick={() => navigate(sheetLink(lesson.id, firstSheet))}>Paranda</button>
          </>
        ) : sheets.map((sheet) => (
          <Link key={sheet.id} className={`cb-sheet is-${sheet.state}`} to={sheetLink(lesson.id, sheet.id)} title={sheet.state === 'published' ? 'Avaldatud — ava konstruktoris' : sheet.state === 'draft' ? 'Mustand — ava konstruktoris' : 'Lehte veel pole — ava tühi leht konstruktoris'}>
            {sheet.label}{sheet.state === 'published' ? ' ✓' : sheet.state === 'draft' ? ' ·' : ''}
          </Link>
        ))}
        <button type="button" className="cb-icon" aria-label={`Muuda tundi: ${lesson.title}`} title="Muuda nime ja teemat" onClick={onEdit}><FilePenLine size={15} /></button>
        {deletable ? <button type="button" className="cb-icon" aria-label={`Kustuta tund: ${lesson.title}`} title="Kustuta (tunnil pole veel lehte)" disabled={busy} onClick={onDelete}><Trash2 size={15} /></button> : null}
      </div>
    </li>
  );
}

// /library/courses/:courseId — a course made on the website: modules on the left, the chosen module's lessons on the
// right, each lesson's sheets open in the worksheet constructor (docs/COURSE_BUILDER.md)
export default function CoursePage({ repository = courseBuilderService }) {
  const { courseId } = useParams();
  const { user } = useAuth();
  const state = useAsyncData(() => repository.load(courseId), [courseId, repository]);
  const [chosen, setChosen] = useState('');
  const [form, setForm] = useState(''); // 'module' | 'edit-module' | 'lesson' | 'edit:<lessonId>'
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  if (state.loading && !state.data) return <PageSkeleton label="Laen kursust…" kpis={0} />;
  if (state.error) return <ErrorState message={state.error.message} onRetry={state.reload} />;

  const { course, lessons } = state.data;
  const modules = sortedModules(course);
  const module = modules.find((entry) => entry.id === chosen) || modules[0] || null;
  const list = module ? moduleLessons(lessons, module.id) : [];
  const pending = module ? pendingRequest(course, module.id) : null;
  const hasSample = list.some((lesson) => !lesson.courseDraft && Object.keys(lesson.worksheetPhases || {}).length);
  const audience = AUDIENCES.find((entry) => entry.key === course.audience)?.label || '';
  const libraryLink = `/library?aine=${encodeURIComponent(course.subject || '')}&tase=${encodeURIComponent(course.title)}`;

  const run = async (work, done = '') => {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      await work();
      if (done) setNotice(done);
      await state.reload();
    } catch (failure) {
      setError(failure?.message || 'Salvestamine ebaõnnestus.');
    } finally {
      setBusy(false);
    }
  };
  const addModule = async ({ title, line }) => {
    const next = await repository.addModule(course, { title, goal: line });
    setForm('');
    setChosen(next.at(-1)?.id || '');
    await state.reload();
  };
  const editModule = async ({ title, line }) => {
    await repository.updateModule(course, lessons, module.id, { title, goal: line });
    setForm('');
    await state.reload();
  };
  const addLesson = async ({ title, line }) => {
    await repository.addLesson(course, module, lessons, { title, topicLine: line }, { user });
    setForm('');
    await state.reload();
  };
  const editLesson = (lesson) => async ({ title, line }) => {
    await repository.updateLesson(lesson.id, { title, topicLine: line });
    setForm('');
    await state.reload();
  };
  const deleteLesson = async (lesson) => {
    if (!(await askConfirm(`Kustutan tunni „${lesson.title}”. Tunnil pole veel ühtegi lehte. Seda ei saa tagasi võtta. Jätkata?`, { confirmLabel: 'Kustuta', danger: true }))) return;
    run(() => repository.deleteLesson(lesson), 'Tund kustutati.');
  };
  const askContinue = () => run(() => repository.requestContinue(course, module.id, { user }), 'Palutud: abiline teeb järgmised tunnid mustandina.');

  return (
    <div className="page-content cb-page" data-theme-scope="light">
      <Link className="cb-back" to={libraryLink}><ArrowLeft size={16} /> Õppevara</Link>
      <header className="cb-head">
        <div>
          <span className="cb-eyebrow"><span aria-hidden="true">🎓</span> Kursus</span>
          <h1>{course.title}</h1>
          <p>{[subjectLabel(course.subject), `${course.levelFrom} → ${course.levelTo}`, audience, `${course.lessonMinutes} min`, shapeOf(course.lessonShape).label, `${lessons.length}/${course.plannedLessons} tundi`].filter(Boolean).join(' · ')}</p>
        </div>
      </header>
      {notice ? <div className="success-notice" role="status">{notice}<button aria-label="Sulge teade" onClick={() => setNotice('')}>×</button></div> : null}
      {error ? <div className="action-error" role="alert">{error}</div> : null}

      <div className="cb-course">
        <aside className="cb-modules" aria-label="Moodulid">
          <ol>
            {modules.map((entry, index) => {
              const count = moduleCount(course, lessons, entry.id);
              return (
                <li key={entry.id} className={module?.id === entry.id ? 'is-on' : ''}>
                  <button type="button" className="cb-module" aria-current={module?.id === entry.id ? 'true' : undefined} onClick={() => { setChosen(entry.id); setForm(''); }}>
                    <span>{entry.order}. {entry.title}</span><em>{count.ready}/{count.total}</em>
                  </button>
                  <span className="cb-move">
                    <button type="button" aria-label={`Moodul üles: ${entry.title}`} disabled={busy || index === 0} onClick={() => run(() => repository.moveModule(course, lessons, entry.id, -1))}><ArrowUp size={14} /></button>
                    <button type="button" aria-label={`Moodul alla: ${entry.title}`} disabled={busy || index === modules.length - 1} onClick={() => run(() => repository.moveModule(course, lessons, entry.id, 1))}><ArrowDown size={14} /></button>
                  </span>
                </li>
              );
            })}
          </ol>
          {form === 'module'
            ? <TwoFieldForm titleLabel="Mooduli nimi" lineLabel="Eesmärk (mida õppija oskab)" submitLabel="Lisa moodul" onSubmit={addModule} onCancel={() => setForm('')} />
            : <button type="button" className="cb-add" onClick={() => setForm('module')}><Plus size={16} /> Lisa moodul</button>}
          <p className="cb-help">Tund = {course.lessonShape === 'single' ? '1 leht' : '3 lehte'} konstruktoris. Kursus on Õppevaras oma nimega.</p>
        </aside>

        <section className="cb-main" aria-label="Mooduli tunnid">
          {!module ? (
            <div className="cb-empty"><h2>Alusta moodulist</h2><p>Lisa vasakul esimene moodul (nt „Mina ja minu päev”), siis selle tunnid.</p></div>
          ) : (
            <>
              <div className="cb-module-head">
                {form === 'edit-module'
                  ? <TwoFieldForm titleLabel="Mooduli nimi" lineLabel="Eesmärk" initial={{ title: module.title, line: module.goal || '' }} submitLabel="Salvesta" onSubmit={editModule} onCancel={() => setForm('')} />
                  : <div><h2>{module.order}. {module.title}</h2>{module.goal ? <p>Eesmärk: {module.goal}</p> : null}</div>}
                <div className="cb-module-actions">
                  {form !== 'edit-module' ? <Button variant="secondary" onClick={() => setForm('edit-module')}><FilePenLine size={16} /> Muuda moodulit</Button> : null}
                  <Button className="cb-blue" disabled={busy || Boolean(pending) || !hasSample} title={!hasSample ? 'Kirjuta enne vähemalt üks tund konstruktoris: see on abilisele näidis.' : undefined} onClick={askContinue}><Sparkles size={16} /> Jätka minu näidise järgi</Button>
                </div>
              </div>
              {pending ? <p className="cb-pending" role="status">✦ Palutud: abiline teeb järgmised tunnid mustandina{pending.byName ? ` (palus ${pending.byName})` : ''}. Mustandid ilmuvad siia katkendliku raamiga.</p> : null}
              {!hasSample && !pending ? <p className="cb-help">„Jätka minu näidise järgi” avaneb, kui moodulis on vähemalt üks sinu kirjutatud leht.</p> : null}
              <ol className="cb-lessons">
                {list.map((lesson, index) => (form === `edit:${lesson.id}`
                  ? <li key={lesson.id} className="cb-lesson is-editing"><TwoFieldForm titleLabel="Tunni pealkiri" lineLabel="Teema · grammatika" initial={{ title: lesson.title, line: lesson.languageFocus || '' }} submitLabel="Salvesta" onSubmit={editLesson(lesson)} onCancel={() => setForm('')} /></li>
                  : <LessonCard key={lesson.id} course={course} lesson={lesson} number={index + 1} busy={busy} onEdit={() => setForm(`edit:${lesson.id}`)} onDelete={() => deleteLesson(lesson)} onConfirm={() => run(() => repository.confirmDraft(lesson.id, { user }), 'Tund kinnitati.')} />))}
              </ol>
              {form === 'lesson'
                ? <TwoFieldForm titleLabel="Tunni pealkiri" lineLabel="Teema · grammatika (lühidalt)" submitLabel="Lisa tund" onSubmit={addLesson} onCancel={() => setForm('')} />
                : <button type="button" className="cb-add cb-add--lesson" onClick={() => setForm('lesson')}><Plus size={17} /> Lisa tund</button>}
            </>
          )}
        </section>
      </div>
      <p className="cb-note"><b>Kuidas töötab:</b> lood moodulid ja kirjutad konstruktoris esimesed tunnid (näidis). „✦ Jätka minu näidise järgi” — abiline loeb sinu lehtede ülesehitust ja teeb järgmised tunnid <b>mustandina</b>. Sina vaatad, parandad või kinnitad.</p>
    </div>
  );
}
