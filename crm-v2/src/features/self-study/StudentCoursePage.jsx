import { CheckCircle2, ChevronDown, ChevronRight, Circle, CircleDot, Lock, PlayCircle, RotateCw } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { Button, Card, EmptyState, ErrorState, LoadingState, PageHeader } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { lessonsService } from '../../services/firebase/lessons.js';
import { libraryService } from '../../services/firebase/library.js';
import { lessonWorksheetsService } from '../../services/firebase/lessonWorksheets.js';
import { studentsService } from '../../services/firebase/students.js';
import { publishedWorksheetDoc } from '../library/libraryModel.js';
import { courseNameForLevel } from '../curriculum/courseNames.js';
import { PHASES } from '../homework/taskList.js';
import WorksheetPlayer from '../homework/WorksheetPlayer.jsx';
import { PASS_PCT, courseChoice, heldCourseLessons, lessonProgress, nextLesson, openedCourse, progressMap, selfStudyCourse } from './selfStudyModel.js';
import { courseCatalog } from './selfStudyNext.js';
import './selfStudy.css';

const api = {
  students: (uid) => studentsService.listSelf(uid),
  curriculum: () => libraryService.listCurriculum(),
  assignments: (ids) => homeworkService.listWorksheetAssignmentsByStudentIds(ids),
  lessons: async (ids) => (await Promise.all(ids.map((id) => lessonsService.listByStudent(id)))).flat(),
  sheets: (lessonId) => lessonWorksheetsService.list(lessonId),
  start: (input) => homeworkService.createSelfStudy(input),
};
const ICON = { done: CheckCircle2, started: CircleDot, none: Circle };
const LOCK_ET = `Avaneb, kui eelmine tund on tehtud vähemalt ${PASS_PCT} %-le`;
const LOCK_RU = `Откроется после предыдущего урока (от ${PASS_PCT} %)`;

// „Minu kursus” (owner 2026-10-23: самостоятельный курс нужен, сертификат нет): the course of the student's level module
// by module, each lesson's three sheets with his progress. A self-study card (isSelfStudent) opens the sheets itself
// („Õpi ise”, homework.createSelfStudy; the rules allow only the published sheet, unscored at the start), one lesson at
// a time (owner 2026-12-13, selfStudyCourse): the next lesson opens when this one is done at least PASS_PCT %; a sheet
// may be done again and the best result counts. A student who
// learns with a teacher sees only what was opened to him (variant C, owner 2026-12-11; openedCourse): the lessons with
// sheets his teacher gave and the lessons he passed (held or a sheet submitted) — those he may open again for review —
// and the next lesson's title, locked. The rest of the course is not on the page.
export default function StudentCoursePage({ repository = api }) {
  const { user } = useAuth();
  const state = useAsyncData(async () => {
    const students = await repository.students(user.uid);
    const ids = students.map((s) => s.id);
    const [curriculum, assignments, lessons] = await Promise.all([repository.curriculum().catch(() => []), repository.assignments(ids).catch(() => []), Promise.resolve().then(() => repository.lessons?.(ids) || []).catch(() => [])]);
    return { students, catalog: courseCatalog(curriculum), assignments, lessons };
  }, [repository, user.uid]);
  const [level, setLevel] = useState('');
  const [openModule, setOpenModule] = useState('');
  const [playing, setPlaying] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  // „Rada” on the home page opens one lesson here: /student/kursus?tund=<lesson id> (its module open, the row in view)
  const target = useSearchParams()[0].get('tund') || '';
  const student = state.data?.students.find((s) => s.isSelfStudent) || state.data?.students[0] || null;
  const map = useMemo(() => progressMap(state.data?.assignments || []), [state.data]);
  // the same count as „Minu areng”: a lesson held with the teacher is done
  const held = useMemo(() => heldCourseLessons(state.data?.lessons || []), [state.data]);
  const { offered: levels, current } = useMemo(() => {
    const touched = new Set([...held, ...(state.data?.assignments || []).map((item) => item.lessonId).filter(Boolean)]);
    return courseChoice(student, state.data?.catalog.levels || [], touched, state.data?.lessons || []);
  }, [state.data, student, held]);
  const shown = levels.find((entry) => entry.key === level) || current;
  const lessons = useMemo(() => (shown?.modules || []).flatMap((module) => module.lessons), [shown]);
  const selfStudy = Boolean(student?.isSelfStudent);
  const own = useMemo(() => (selfStudy ? selfStudyCourse(shown?.modules || [], map, held) : null), [selfStudy, shown, map, held]);
  const next = own ? own.next : nextLesson(lessons, map, held);
  const view = useMemo(() => (own ? { modules: own.modules, nextLocked: false } : openedCourse(shown?.modules || [], map, held, next)), [own, shown, map, held, next]);
  const nextView = own && next ? own.modules.flatMap((module) => module.lessons).find((lesson) => lesson.id === next.id) : null;
  // the lesson's three sheets are in but under PASS_PCT: do the weakest scored sheet again
  const retry = nextView?.result.submitted && !nextView.result.passed ? nextView.result.weakest : null;
  const firstLocked = own ? own.modules.flatMap((module) => module.lessons).find((lesson) => lesson.locked)?.id : '';

  const targetShown = Boolean(target) && view.modules.some((module) => module.lessons.some((lesson) => lesson.id === target));
  useEffect(() => {
    if (!targetShown || state.loading) return;
    globalThis.document?.getElementById(`tund-${target}`)?.scrollIntoView?.({ block: 'center' });
  }, [targetShown, target, state.loading]);

  if (state.loading) return <LoadingState label="Laen kursust…" />;
  if (state.error) return <ErrorState message={state.error.message || String(state.error)} onRetry={state.reload} />;
  if (!student || !shown) return <div className="page-content"><EmptyState title="Kursust veel ei ole" description="Kui õpetaja määrab sinu taseme, ilmub kursus siia." /></div>;
  // the module with the next lesson opens by itself; when it is not on the page (variant C), the latest opened one
  const defaultModule = ((targetShown ? view.modules.find((module) => module.lessons.some((lesson) => lesson.id === target)) : null)
    || view.modules.find((module) => module.lessons.some((lesson) => lesson.id === next?.id)) || view.modules.at(-1))?.key;

  // again: a new try of a sheet already done — the try begun and not finished, else a new copy (the best result counts)
  const open = async (lesson, phase, again = false) => {
    setError('');
    const entry = map[`${lesson.id}|${phase}`];
    const existing = again ? entry?.retry : entry?.assignment;
    if (existing) { setPlaying(existing); return; }
    // a lesson he passed opens again for review: the published sheet as his own unscored copy (as „Õpi ise”); a
    // self-study lesson still locked does not open
    if (!lesson.passed) return;
    setBusy(`${lesson.id}|${phase}`);
    try {
      const record = (await repository.sheets(lesson.id)).find((item) => item.id === phase || item.worksheetId === phase);
      const doc = publishedWorksheetDoc(record);
      if (!doc?.blocks?.length) throw new Error('Seda töölehte veel ei ole.');
      setPlaying(await repository.start({ student, lesson, phase, publishedDoc: doc, user }));
    } catch (nextError) { setError(nextError?.message || 'Töölehte ei saanud avada.'); } finally { setBusy(''); }
  };

  return <div className="page-content course-page">
    <PageHeader eyebrow="Minu kursus" title={courseNameForLevel(shown.key) || `Kursus · ${shown.label}`} description={selfStudy ? <>Üks tund korraga: järgmine tund avaneb, kui see on tehtud vähemalt {PASS_PCT} %-le. Tehtud tunde võid alati korrata.<span lang="ru"> · Один урок за раз: следующий откроется при результате от {PASS_PCT} %.</span></> : <>Siin on tunnid, mis sul on juba olnud, ja lehed, mille õpetaja andis. Neid võid alati korrata. Uus tund avaneb tunnis koos õpetajaga.<span lang="ru"> · Здесь пройденные уроки и листы от учителя — их можно повторять. Новый урок откроется на занятии.</span></>} />
    <p className="course-steps">Igas tunnis on kolm sammu: {['discover', 'practice', 'transfer'].map((key, index) => <span key={key}>{index + 1}. <strong>{PHASES[key].label}</strong>: {PHASES[key].purpose}{index < 2 ? '; ' : '.'}</span>)}</p>
    {levels.length > 1 ? <div className="course-levels" role="group" aria-label="Tase">{levels.map((entry) => <button type="button" key={entry.key} className={entry.key === shown.key ? 'is-active' : ''} aria-pressed={entry.key === shown.key} onClick={() => setLevel(entry.key)}>{entry.label}</button>)}</div> : null}
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    {next ? <Card className="course-next"><span className="eyebrow">Järgmine tund</span><h2>{next.number ? `${next.number}. ` : ''}{next.title}</h2>
      {selfStudy ? (retry ? <Button onClick={() => open(nextView, retry.key, true)} loading={Boolean(busy)}><RotateCw size={16} /> Tee „{retry.label}” uuesti</Button>
        : <Button onClick={() => { const p = lessonProgress(next.id, map).phases.find((ph) => ph.status !== 'done'); open(nextView || next, p?.key || 'discover'); }} loading={Boolean(busy)}><PlayCircle size={16} /> {lessonProgress(next.id, map).phases.some((ph) => ph.status !== 'none') ? 'Jätka' : 'Alusta'}</Button>)
        : view.nextLocked ? <p className="course-next__lock"><Lock size={15} aria-hidden="true" /> Avaneb tunnis koos õpetajaga.<span lang="ru"> · Откроется на уроке с учителем.</span></p>
          : <p className="form-hint">Õpetaja andis selle tunni lehed — need on all nimekirjas.</p>}
    </Card> : <Card className="course-next"><h2>Taseme kõik tunnid on tehtud!</h2></Card>}
    {!selfStudy && !view.modules.length ? <p className="form-hint course-empty">Siia tulevad tunnid, mis sul on juba olnud, ja lehed, mille õpetaja annab.</p> : null}
    {view.modules.map((module) => {
      const done = module.lessons.filter((lesson) => (own ? lesson.done : held.has(lesson.id) || lessonProgress(lesson.id, map).done === 3)).length;
      const expanded = openModule === module.key || (!openModule && module.key === defaultModule);
      return <Card key={module.key} className="course-module">
        <button type="button" className="course-module__head" aria-expanded={expanded} onClick={() => setOpenModule(expanded ? '-' : module.key)}>
          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}<strong>{module.label}</strong><span>{selfStudy ? `${done}/${module.lessons.length} tundi tehtud` : `${done} ${done === 1 ? 'tund' : 'tundi'} tehtud`}</span>
        </button>
        {expanded ? <ol className="course-lessons">{module.lessons.map((lesson) => {
          const progress = lessonProgress(lesson.id, map);
          const title = <span className="course-lesson__title">{lesson.number ? `${lesson.number}. ` : ''}{lesson.title}</span>;
          if (lesson.locked) {
            return <li key={lesson.id} id={`tund-${lesson.id}`} className={`is-locked${lesson.id === target ? ' is-target' : ''}`}>{title}<Lock size={15} aria-label="Lukus" className="course-lesson__lock" />
              {lesson.id === firstLocked ? <p className="course-lesson__locktext">{LOCK_ET}<span lang="ru"> · {LOCK_RU}</span></p> : null}</li>;
          }
          const result = own ? lesson.result : null;
          const badge = result && result.pct !== null ? <span className={`course-lesson__pct ${lesson.done ? 'is-ok' : 'is-low'}`}>{lesson.done ? '✓ ' : ''}{result.pct} %</span>
            : own && lesson.done ? <span className="course-lesson__pct is-ok">✓</span> : null;
          return <li key={lesson.id} id={`tund-${lesson.id}`} className={`${lesson.id === next?.id ? 'is-next' : ''}${lesson.id === target ? ' is-target' : ''}`}>{title}{badge}
            <span className="course-phases">{progress.phases.map((phase) => {
              const Icon = ICON[phase.status];
              const can = phase.assignment || lesson.passed;
              return <button type="button" key={phase.key} className={`course-phase is-${phase.status}`} disabled={!can || Boolean(busy)} onClick={() => open(lesson, phase.key)} title={phase.pct !== null ? `${phase.pct}%` : ''}>
                <Icon size={14} aria-hidden="true" />{phase.label}{phase.pct !== null ? ` · ${phase.pct}%` : ''}</button>;
            })}</span>
            {own && lesson.id === next?.id && retry ? <div className="course-retry" role="status">
              <p>Järgmine tund avaneb, kui selle tunni tulemus on vähemalt <strong>{PASS_PCT} %</strong>. Praegu {result.pct} %.</p>
              <p lang="ru">Следующий урок откроется при результате от {PASS_PCT} %. Сейчас {result.pct} %.</p>
              <Button variant="secondary" onClick={() => open(lesson, retry.key, true)} disabled={Boolean(busy)}><RotateCw size={14} /> Tee „{retry.label}” uuesti</Button>
            </div> : null}</li>;
        })}</ol> : null}
      </Card>;
    })}
    {playing ? <WorksheetPlayer assignment={playing} repository={homeworkService} onClose={() => { setPlaying(null); state.reload(); }} onSubmitted={state.reload} /> : null}
  </div>;
}
