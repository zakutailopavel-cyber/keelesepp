import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { Card, EmptyState, ErrorState, LoadingState, PageHeader } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { lessonsService } from '../../services/firebase/lessons.js';
import { lessonStaffMarksService } from '../../services/firebase/lessonStaffMarks.js';
import { petsService } from '../../services/firebase/pets.js';
import { scheduleService } from '../../services/firebase/schedule.js';
import { studentsService } from '../../services/firebase/students.js';
import { studentMonologuesService } from '../../services/firebase/studentMonologues.js';
import { studentWordsService } from '../../services/firebase/studentWords.js';
import { occurrencesForDates, shiftDate, toIsoDate } from '../calendar/calendarView.js';
import { monologueLevel, monologueTask } from '../monologue/monologueModel.js';
import PetLoop from '../pet/PetLoop.jsx';
import { petNeeds } from '../pet/petCare.js';
import { petProgress } from '../pet/petModel.js';
import { langOf, nextReward } from '../pet/petLoop.js';
import { petRequest } from '../pet/petRequest.js';
import { fullSentence } from '../practice/engine/items.js';
import { grammarOverview, loadCoursePool, loadGrammarPractice, loadStudentPractice, practiceCourseFor, sentencesAvailable } from '../practice/studentPractice.js';
import { mistakeItems } from '../practice/grammarStats.js';
import { usePracticeProgress } from '../practice/usePracticeProgress.js';
import { useStudentWordsState } from '../vocabulary/useStudentWords.js';
import { hasWordAudio, loadWordAudio } from '../vocabulary/wordAudio.js';
import { COURSE_LOADERS } from '../worksheet-generator/admin/course/courseLoaders.js';
import { dailyPlan } from '../vocabulary/dailyReview.js';
import { ownWords, todaySteps } from './nextStep.js';
import PracticeFlow, { TeacherTaskCard, WeekCard } from './PracticeFlow.jsx';
import WordTaskCard from './WordTaskCard.jsx';
import { GrammarOverview, GrammarTopic } from './GrammarPanel.jsx';
import GrammarRun from './GrammarRun.jsx';
import { practiceErrorsService } from '../../services/firebase/practiceErrors.js';

const mainCard = (students = []) => students.find((student) => !student.isSelfStudent) || students[0];

// true once the element comes near the screen (the grammar card sits under „Alusta”: its course file — megabytes of
// lessons — loads only when the student scrolls to it); without IntersectionObserver at once
function useNearScreen(ref, ready) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ready || near) return undefined;
    const Observer = globalThis.IntersectionObserver;
    if (!Observer || !ref.current) { const id = globalThis.setTimeout(() => setNear(true), 0); return () => globalThis.clearTimeout(id); }
    const observer = new Observer((entries) => { if (entries.some((entry) => entry.isIntersecting)) setNear(true); }, { rootMargin: '300px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ready, near, ref]);
  return near;
}

/**
 * „Harjuta” (owner 2026-11-09): the student's daily practice in its own tab after „Täna” — one button runs homework,
 * the words due today, one sentence & grammar lesson (with his own wrong sentences) and, on a self-study card, the
 * course; the pet thanks at the end. nextStep.js decides the steps; „Täna” points here when practice is next.
 * Since 2026-11-28: home's „Alusta” opens `?alusta=1` and the run starts at once on the whole screen; its „Valmis”
 * leads back home. The pet card carries the day's one request (pet/petRequest.js).
 */
export default function StudentPracticePage({
  studentRepository = studentsService, homeworkRepository = homeworkService, scheduleRepository = scheduleService,
  lessonRepository = lessonsService, petRepository = petsService, monologueRepository = studentMonologuesService,
  wordsService = studentWordsService, practiceService, courseLoaders = COURSE_LOADERS, focusRepository = lessonStaffMarksService, loopRepository = practiceErrorsService,
}) {
  const { user, preview } = useAuth();
  const state = useAsyncData(async () => {
    const students = preview?.studentId
      ? [await studentRepository.getById(preview.studentId)].filter(Boolean)
      : await studentRepository.listSelf(user.uid);
    const ids = students.map((student) => student.id);
    const monologueCard = students.find((student) => monologueLevel(student)) || null;
    const [pet, sheets, homework, submissions, scheduleLists, lessonLists, monologues, loops] = await Promise.all([
      Promise.resolve().then(() => petRepository.get?.(user.uid)).catch(() => null),
      Promise.resolve().then(() => homeworkRepository.listWorksheetAssignmentsByStudentIds?.(ids) || []).catch(() => []),
      homeworkRepository.listByStudentIds(ids),
      homeworkRepository.listSubmissionsByStudentIds(ids),
      Promise.all(ids.map((id) => scheduleRepository.listByStudent(id))),
      Promise.all(ids.map((id) => lessonRepository.listByStudent(id))),
      monologueCard && !preview ? Promise.resolve().then(() => monologueRepository?.listByStudent?.(monologueCard.id)).catch(() => null) : null,
      // „Vea ring” (practice/engine/errorLoop.js): the errors his teacher confirmed in a lesson → his own cards
      Promise.resolve().then(() => loopRepository?.listForStudents?.(ids) || []).catch(() => []),
    ]);
    const monologue = monologueCard && Array.isArray(monologues) ? monologueTask({ student: monologueCard, monologues }) : null;
    return { students, pet: pet || null, sheets, homework, submissions, schedule: scheduleLists.flat(), lessons: lessonLists.flat(), tasks: monologue ? [{ ...monologue, to: '/student/monoloog' }] : [], loops: loops || [] };
  }, [homeworkRepository, lessonRepository, loopRepository, preview?.studentId, scheduleRepository, studentRepository, user.uid]);
  const { words, loaded: wordsLoaded } = useStudentWordsState((state.data?.students || []).map((student) => student.id), wordsService);
  const progress = usePracticeProgress(user, { readOnly: Boolean(preview), ...(practiceService ? { service: practiceService } : {}) });
  const [reaction, setReaction] = useState('');
  // „Ava kaardid” on a teacher's word task in „Ülesanded” (?kaardid=<homeworkId>): that task's cards first
  const location = useLocation();
  const query = new globalThis.URLSearchParams(location.search);
  const wordTaskId = query.get('kaardid') || '';
  const autoStart = query.get('alusta') === '1';
  const navigate = useNavigate();
  const topicId = query.get('teema') || '';
  // the grammar card (owner 2026-12-01): the course items he has had load after the page, not before it
  const [coursePool, setCoursePool] = useState(null);
  const [grammarRun, setGrammarRun] = useState(null);
  const grammarRef = useRef(null);
  const near = useNearScreen(grammarRef, Boolean(state.data?.students?.length));
  const wantCourse = near || Boolean(topicId);
  useEffect(() => {
    if (!wantCourse || !state.data?.students?.length) return undefined;
    let alive = true;
    loadCoursePool({ student: mainCard(state.data.students), lessons: state.data.lessons, loaders: courseLoaders })
      .then((loaded) => { if (alive) setCoursePool({ loading: false, ...loaded }); })
      .catch(() => { if (alive) setCoursePool({ loading: false, pool: [] }); });
    return () => { alive = false; };
  }, [wantCourse, state.data, courseLoaders]);
  const today = toIsoDate();
  const grammar = progress.grammar;
  const overview = useMemo(() => {
    if (!practiceCourseFor(mainCard(state.data?.students || []), state.data?.lessons || [])) return null; // English / no level: no course grammar
    if (!coursePool) return { loading: true };
    if (!coursePool.pool?.length) return null;
    return grammarOverview({ pool: coursePool.pool, grammar, today, modules: coursePool.modules, covered: coursePool.covered });
  }, [coursePool, grammar, today, state.data]);

  if (state.loading) return <div className="page-content"><LoadingState label="Laen tänast harjutust…" /></div>;
  if (state.error) return <div className="page-content"><ErrorState message={state.error.message} onRetry={state.reload} /></div>;
  const { students, pet, sheets, homework, submissions, lessons, tasks } = state.data;
  const header = <PageHeader title="Harjuta" description={<>Tänane harjutus ühe nupuga: sõnad ja laused. Õpetaja ülesanne on all.<span lang="ru"> · Тренировка на сегодня; задание учителя — ниже.</span></>} />;
  if (!students.length) return <div className="page-content">{header}<Card><EmptyState title="Õpilase profiil ei ole kontoga seotud" description="Palu administraatoril siduda õpilase kaart sinu kontoga." /></Card></div>;

  const main = mainCard(students);
  const lang = langOf(main?.subject || '');
  const occurrences = occurrencesForDates(state.data.schedule, [today, shiftDate(today, 1)]);
  const plan = todaySteps({
    occurrences, homework, assignments: sheets, submissions, tasks, words, sentences: sentencesAvailable({ student: main, lessons, words, loops: state.data.loops }),
    selfStudent: students.some((student) => student.isSelfStudent), done: progress.today.done, today,
  });
  // when the sentences step starts: his recorded lessons' corrected sentences (the second source of „my mistakes”) and the
  // audio manifest (listening only for sentences with a stored recording); either may fail and is then left out
  const loadPractice = async () => {
    const [stats, , focusTopics] = await Promise.all([
      Promise.resolve().then(() => (preview?.studentId ? petRepository.lessonStatsForStudents?.([preview.studentId]) : petRepository.lessonStats?.(user.uid))).catch(() => []),
      Promise.resolve().then(() => loadWordAudio()).catch(() => null),
      // the grammar topics his teacher marked as hard: weights only (practiceFocus), never the teacher's marks themselves
      Promise.resolve().then(() => focusRepository?.focusFor?.(main?.id)).catch(() => null),
    ]);
    return loadStudentPractice({ student: main, lessons, words, stats: stats || [], loops: state.data.loops, focusTopics, loaders: courseLoaders, seed: `${user.uid}|${today}`, canListen: (item) => hasWordAudio(fullSentence(item)), grammar, today, ownSchedule: progress.practice.own || null });
  };
  // „Ütle valjusti” of a „Vea ring” set: the take goes to his card's homework folder (never in the staff preview)
  const onVoice = preview || !loopRepository?.uploadVoice ? undefined : (item, blob) => {
    const loop = state.data.loops.find((entry) => entry.id === item.ownKey);
    return loopRepository.uploadVoice({ studentId: loop?.studentId || main?.id, key: item.ownKey, blob });
  };
  // a grammar practice from the card: „Harjuta seda teemat”, „Kontrolltöö”, „Minu vead”
  const topic = topicId ? overview?.path?.find((entry) => entry.id === topicId && entry.state !== 'locked') || null : null;
  const startGrammar = async (mode, id = '') => {
    const label = mode === 'mistakes' ? '' : overview?.path?.find((entry) => entry.id === id)?.label || '';
    setGrammarRun({ mode, topicId: id, label, loading: true, items: [] });
    try {
      await Promise.resolve().then(() => loadWordAudio()).catch(() => null);
      const built = await loadGrammarPractice({ student: main, lessons, loaders: courseLoaders, grammar, today, mode, topicId: id,
        seed: `${user.uid}|${today}|${mode}|${id}|${(grammar?.seen || []).length}`, canListen: mode === 'test' ? false : (item) => hasWordAudio(fullSentence(item)) });
      setGrammarRun({ mode, topicId: id, label, loading: false, items: built.items, types: built.types });
    } catch (error) {
      setGrammarRun({ mode, topicId: id, label, loading: false, items: [], error: error?.message || 'Harjutust ei saanud avada.' });
    }
  };
  const finishGrammar = (results) => {
    const run = grammarRun;
    if (!run) return;
    progress.saveGrammar(results, run.mode === 'test' ? { kind: 'test', focus: run.topicId } : { kind: 'lesson', ...(run.mode === 'topic' ? { types: run.types } : {}) });
  };
  const openTopic = (id) => { navigate(`/student/harjuta?teema=${encodeURIComponent(id)}`); globalThis.scrollTo?.(0, 0); };
  const closeTopic = () => navigate('/student/harjuta');
  const topicWrong = topic ? mistakeItems(coursePool?.pool || [], grammar).filter((item) => (item.grammar || []).includes(topic.id)).length : 0;
  const grammarScreen = grammarRun ? <GrammarRun key={`${grammarRun.mode}-${grammarRun.topicId}-${grammarRun.loading}`} run={grammarRun} lang={lang === 'en' ? 'en' : 'ru'} xp={progress.today.xp}
    onFinish={finishGrammar} onClose={() => setGrammarRun(null)} /> : null;
  const wordTask = wordTaskId ? homework.find((item) => item.id === wordTaskId) || null : null;
  const petGrowth = petProgress({ lessons, submissions, homework, words, practiceXp: progress.xp });
  const petStage = petGrowth.stage;
  const hasPet = Boolean(pet?.kind && !pet.optedOut);
  const needs = petNeeds({ words, homework, submissions, lessons, playedAt: pet?.playedAt });
  const ask = hasPet ? petRequest({ plan, words, today, lang, needs }) : null;
  // the end of the day: the fed pet's thanks, the nearest reward, and the cards that come back tomorrow
  const fedLine = hasPet ? petRequest({ plan: { steps: [{ key: 'words', state: 'done' }] }, lang }) : null;
  const reward = hasPet ? nextReward({ progress: petGrowth, pet }) : null;
  const tomorrowDay = shiftDate(today, 1);
  const tomorrow = dailyPlan(ownWords(words), { now: new Date(`${tomorrowDay}T12:00:00`).getTime(), today: tomorrowDay }).words.length;

  if (topic) {
    return <div className="page-content">
      {header}
      <div className="pf-page"><div className="pf-column">
        <GrammarTopic topic={topic} point={grammar?.points?.[topic.id] || null} wrong={topicWrong} onBack={closeTopic}
          onPractice={() => startGrammar('topic', topic.id)} onTest={() => startGrammar('test', topic.id)} busy={Boolean(grammarRun?.loading)} />
      </div></div>
      {grammarScreen}
    </div>;
  }

  // the pet's block of the day (its request and „Kõht”) stands inside the flow, between the pills and the path
  const petCard = hasPet ? <PetLoop user={user} studentId={students[0].id} pet={pet} readOnly={Boolean(preview)} lessons={lessons} submissions={submissions} homework={homework} assignments={sheets} words={words}
    subject={main?.subject || ''} practiceXp={progress.xp} streak={progress.streak} reaction={reaction === 'finished' ? '' : reaction} ready={plan.todo.length > 0} ask={ask} repository={petRepository} /> : null;
  return <div className="page-content">
    {header}
    <div className="pf-page rada-page">
      <div className="pf-column rada-main">
        {wordTask ? <WordTaskCard key={wordTask.id} homework={wordTask} words={words} language={main?.preferredLanguage || ''} wordsService={wordsService} repository={homeworkRepository}
          readOnly={Boolean(preview)} onTick={(key) => progress.save({ done: [key] })} onDone={() => { setReaction('words'); state.reload(); }} /> : null}
        <PracticeFlow plan={plan} today={progress.today} streak={progress.streak} totalXp={progress.xp} pet={pet} petStage={petStage} lang={lang} language={main?.preferredLanguage || ''}
          words={words} wordsService={wordsService} readOnly={Boolean(preview)} loadPractice={loadPractice} petSlot={petCard}
          autoStart={autoStart && !wordTask && wordsLoaded} onLeave={autoStart ? () => navigate('/student') : undefined}
          learnDays={progress.practice.learnDays || []} reward={reward} tomorrow={tomorrow} thanks={fedLine} onVoice={onVoice}
          onTick={(key) => progress.save({ done: [key] })} onReact={setReaction} onGrammar={(results, options) => progress.saveGrammar(results, options)} />
      </div>
      <div className="pf-column rada-side">
        {/* the teacher's next task: after the practice, never its first step (owner + review 2026-11-11) */}
        <TeacherTaskCard task={plan.task} hidden={Boolean(wordTask && plan.task?.id === `homework-${wordTask.id}`)} />
        <WeekCard learnDays={progress.practice.learnDays || []} today={today} />
        {/* „Minu vead” and the grammar topics in course order (owner 2026-12-01): under the day's one button */}
        <div ref={grammarRef} className="pf-column"><GrammarOverview overview={overview} onOpen={openTopic} onMistakes={() => startGrammar('mistakes')} /></div>
      </div>
    </div>
    {grammarScreen}
  </div>;
}
