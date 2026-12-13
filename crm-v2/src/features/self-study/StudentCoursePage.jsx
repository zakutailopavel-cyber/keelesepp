import { CheckCircle2, ChevronDown, ChevronRight, Circle, CircleDot, Lock, PlayCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useAuth } from '../../app/AuthContext.jsx';
import { Button, Card, EmptyState, ErrorState, LoadingState, PageHeader } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { lessonsService } from '../../services/firebase/lessons.js';
import { libraryService } from '../../services/firebase/library.js';
import { lessonWorksheetsService } from '../../services/firebase/lessonWorksheets.js';
import { studentsService } from '../../services/firebase/students.js';
import { buildTopicCatalog } from '../calendar/lessonTopic.js';
import { publishedWorksheetDoc } from '../library/libraryModel.js';
import { courseNameForLevel } from '../curriculum/courseNames.js';
import { PHASES } from '../homework/taskList.js';
import WorksheetPlayer from '../homework/WorksheetPlayer.jsx';
import { courseChoice, heldCourseLessons, lessonProgress, nextLesson, openedCourse, progressMap } from './selfStudyModel.js';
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
// only the course itself (roadmapManaged lessons): old hand-made library lessons — some named after a student — and
// their modules without sheets stay out of a student's course map
export const courseLessons = (lessons = []) => (lessons.some((lesson) => lesson.roadmapManaged) ? lessons.filter((lesson) => lesson.roadmapManaged) : lessons);

// „Minu kursus” (owner 2026-10-23: самостоятельный курс нужен, сертификат нет): the course of the student's level module
// by module, each lesson's three sheets with his progress. A self-study card (isSelfStudent) opens the sheets itself
// („Õpi ise”, homework.createSelfStudy; the rules allow only the published sheet, unscored at the start); a student who
// learns with a teacher sees only what was opened to him (variant C, owner 2026-12-11; openedCourse): the lessons with
// sheets his teacher gave and the lessons he passed (held or a sheet submitted) — those he may open again for review —
// and the next lesson's title, locked. The rest of the course is not on the page.
export default function StudentCoursePage({ repository = api }) {
  const { user } = useAuth();
  const state = useAsyncData(async () => {
    const students = await repository.students(user.uid);
    const ids = students.map((s) => s.id);
    const [curriculum, assignments, lessons] = await Promise.all([repository.curriculum().catch(() => []), repository.assignments(ids).catch(() => []), Promise.resolve().then(() => repository.lessons?.(ids) || []).catch(() => [])]);
    return { students, catalog: buildTopicCatalog(courseLessons(curriculum?.curriculumLessons || curriculum || [])), assignments, lessons };
  }, [repository, user.uid]);
  const [level, setLevel] = useState('');
  const [openModule, setOpenModule] = useState('');
  const [playing, setPlaying] = useState(null);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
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
  const next = nextLesson(lessons, map, held);
  const selfStudy = Boolean(student?.isSelfStudent);
  const view = useMemo(() => (selfStudy ? { modules: (shown?.modules || []).map((module) => ({ ...module, lessons: module.lessons.map((lesson) => ({ ...lesson, passed: true })) })), nextLocked: false }
    : openedCourse(shown?.modules || [], map, held, next)), [selfStudy, shown, map, held, next]);

  if (state.loading) return <LoadingState label="Laen kursust…" />;
  if (state.error) return <ErrorState message={state.error.message || String(state.error)} onRetry={state.reload} />;
  if (!student || !shown) return <div className="page-content"><EmptyState title="Kursust veel ei ole" description="Kui õpetaja määrab sinu taseme, ilmub kursus siia." /></div>;
  // the module with the next lesson opens by itself; when it is not on the page (variant C), the latest opened one
  const defaultModule = (view.modules.find((module) => module.lessons.some((lesson) => lesson.id === next?.id)) || view.modules.at(-1))?.key;

  const open = async (lesson, phase) => {
    setError('');
    const existing = map[`${lesson.id}|${phase}`]?.assignment;
    if (existing) { setPlaying(existing); return; }
    // a lesson he passed opens again for review: the published sheet as his own unscored copy (as „Õpi ise”)
    if (!selfStudy && !lesson.passed) return;
    setBusy(`${lesson.id}|${phase}`);
    try {
      const record = (await repository.sheets(lesson.id)).find((item) => item.id === phase || item.worksheetId === phase);
      const doc = publishedWorksheetDoc(record);
      if (!doc?.blocks?.length) throw new Error('Seda töölehte veel ei ole.');
      setPlaying(await repository.start({ student, lesson, phase, publishedDoc: doc, user }));
    } catch (nextError) { setError(nextError?.message || 'Töölehte ei saanud avada.'); } finally { setBusy(''); }
  };

  return <div className="page-content course-page">
    <PageHeader eyebrow="Minu kursus" title={courseNameForLevel(shown.key) || `Kursus · ${shown.label}`} description={selfStudy ? 'Siin on kogu kursus. Mine tund tunni haaval.' : <>Siin on tunnid, mis sul on juba olnud, ja lehed, mille õpetaja andis. Neid võid alati korrata. Uus tund avaneb tunnis koos õpetajaga.<span lang="ru"> · Здесь пройденные уроки и листы от учителя — их можно повторять. Новый урок откроется на занятии.</span></>} />
    <p className="course-steps">Igas tunnis on kolm sammu: {['discover', 'practice', 'transfer'].map((key, index) => <span key={key}>{index + 1}. <strong>{PHASES[key].label}</strong>: {PHASES[key].purpose}{index < 2 ? '; ' : '.'}</span>)}</p>
    {levels.length > 1 ? <div className="course-levels" role="group" aria-label="Tase">{levels.map((entry) => <button type="button" key={entry.key} className={entry.key === shown.key ? 'is-active' : ''} aria-pressed={entry.key === shown.key} onClick={() => setLevel(entry.key)}>{entry.label}</button>)}</div> : null}
    {error ? <p className="form-error" role="alert">{error}</p> : null}
    {next ? <Card className="course-next"><span className="eyebrow">Järgmine tund</span><h2>{next.number ? `${next.number}. ` : ''}{next.title}</h2>
      {selfStudy ? <Button onClick={() => { const p = lessonProgress(next.id, map).phases.find((ph) => ph.status !== 'done'); open(next, p?.key || 'discover'); }} loading={Boolean(busy)}><PlayCircle size={16} /> {lessonProgress(next.id, map).done ? 'Jätka' : 'Alusta'}</Button>
        : view.nextLocked ? <p className="course-next__lock"><Lock size={15} aria-hidden="true" /> Avaneb tunnis koos õpetajaga.<span lang="ru"> · Откроется на уроке с учителем.</span></p>
          : <p className="form-hint">Õpetaja andis selle tunni lehed — need on all nimekirjas.</p>}
    </Card> : <Card className="course-next"><h2>Taseme kõik tunnid on tehtud!</h2></Card>}
    {!selfStudy && !view.modules.length ? <p className="form-hint course-empty">Siia tulevad tunnid, mis sul on juba olnud, ja lehed, mille õpetaja annab.</p> : null}
    {view.modules.map((module) => {
      const done = module.lessons.filter((lesson) => held.has(lesson.id) || lessonProgress(lesson.id, map).done === 3).length;
      const expanded = openModule === module.key || (!openModule && module.key === defaultModule);
      return <Card key={module.key} className="course-module">
        <button type="button" className="course-module__head" aria-expanded={expanded} onClick={() => setOpenModule(expanded ? '-' : module.key)}>
          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}<strong>{module.label}</strong><span>{selfStudy ? `${done}/${module.lessons.length} tundi tehtud` : `${done} ${done === 1 ? 'tund' : 'tundi'} tehtud`}</span>
        </button>
        {expanded ? <ol className="course-lessons">{module.lessons.map((lesson) => {
          const progress = lessonProgress(lesson.id, map);
          return <li key={lesson.id} className={lesson.id === next?.id ? 'is-next' : ''}><span className="course-lesson__title">{lesson.number ? `${lesson.number}. ` : ''}{lesson.title}</span>
            <span className="course-phases">{progress.phases.map((phase) => {
              const Icon = ICON[phase.status];
              const can = phase.assignment || selfStudy || lesson.passed;
              return <button type="button" key={phase.key} className={`course-phase is-${phase.status}`} disabled={!can || Boolean(busy)} onClick={() => open(lesson, phase.key)} title={phase.pct !== null ? `${phase.pct}%` : ''}>
                <Icon size={14} aria-hidden="true" />{phase.label}{phase.pct !== null ? ` · ${phase.pct}%` : ''}</button>;
            })}</span></li>;
        })}</ol> : null}
      </Card>;
    })}
    {playing ? <WorksheetPlayer assignment={playing} repository={homeworkService} onClose={() => { setPlaying(null); state.reload(); }} onSubmitted={state.reload} /> : null}
  </div>;
}
