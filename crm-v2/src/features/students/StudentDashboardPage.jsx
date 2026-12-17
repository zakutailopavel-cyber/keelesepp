import { CalendarClock, CalendarDays, Check, ChevronDown, ChevronRight, Flame, Languages, ListTodo, Megaphone, MessageSquareText, PawPrint, PenLine, Play, Sparkles, SpellCheck, TrendingUp, WalletCards } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { Card, EmptyState, ErrorState, Skeleton, SkeletonRow, SkeletonScreen } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { invoicesService } from '../../services/firebase/invoices.js';
import { lessonChangeRequestsService } from '../../services/firebase/lessonChangeRequests.js';
import { lessonsService } from '../../services/firebase/lessons.js';
import { petsService } from '../../services/firebase/pets.js';
import { scheduleService } from '../../services/firebase/schedule.js';
import { studentsService } from '../../services/firebase/students.js';
import { announcementsService } from '../../services/firebase/announcements.js';
import { isAbsenceOnly, requestFor } from '../calendar/rescheduleModel.js';
import RescheduleDialog from './RescheduleDialog.jsx';
import { readDone } from '../self-study/reviewStore.js';
import { courseCatalog, selfStudyNext } from '../self-study/selfStudyNext.js';
import { libraryService } from '../../services/firebase/library.js';
import PetLoop from '../pet/PetLoop.jsx';
import { petNeeds } from '../pet/petCare.js';
import { langOf } from '../pet/petLoop.js';
import { petRequest } from '../pet/petRequest.js';
import { nextLesson as firstLessonAhead } from '../pet/petLife.js';
import { studentMonologuesService } from '../../services/firebase/studentMonologues.js';
import { monologueLevel, monologueTask } from '../monologue/monologueModel.js';
import { LESSON_SIZE } from '../practice/engine/lesson.js';
import { DAILY_XP_CAP, weekOf } from '../practice/progress.js';
import { sentencesAvailable } from '../practice/studentPractice.js';
import { usePracticeProgress } from '../practice/usePracticeProgress.js';
import { occurrencesForDates, shiftDate, toIsoDate } from '../calendar/calendarView.js';
import { invoiceBalanceCents } from './studentFinance.js';
import OpenInvoicesCard from '../payments/OpenInvoicesCard.jsx';
import { linkpayApi } from '../../services/firebase/linkpayApi.js';
import { parentCardIds } from '../parents/parentModel.js';
import RecordingConsentPrompt from '../lesson-recording/RecordingConsentPrompt.jsx';
import { useStudentWords } from '../vocabulary/useStudentWords.js';
import SubjectSwitcher from './SubjectSwitcher.jsx';
import { itemSubject, onlySubject, subjectsOf } from './subjects.js';
import { dailyPlan } from '../vocabulary/dailyReview.js';
import { feedbackSeenAt, homeNotes, homeSections, newFeedback, nextStep, ownWords, PRACTICE_PATH, todaySteps } from './nextStep.js';
import WeekDots from './WeekDots.jsx';
import { latestTeacherNote, topicNow } from './topicNow.js';
import LessonSoonPrefetch from '../live-classroom/LessonSoonPrefetch.jsx';
import './studentHome.css';
import { StudentTranslationLanguage } from './TranslationLanguageCard.jsx';

function unique(items) {
  return [...new Map(items.map((item) => [item.id, item])).values()];
}

function money(cents) {
  return (Number(cents || 0) / 100).toLocaleString('et-EE', { style: 'currency', currency: 'EUR' });
}

function dateLabel(value) {
  if (!value) return 'Kuupäev puudub';
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('et-EE', { day: 'numeric', month: 'short' });
}

const firstName = (name) => String(name || '').trim().split(/\s+/)[0] || 'õpilane';
// the next lesson in a few characters: „täna 16:00”, „T 16:00” within a week, else „3. dets 16:00”
function lessonWhen(lesson, today) {
  if (lesson.occurrenceDate === today) return `täna ${lesson.time}`;
  const date = new Date(`${lesson.occurrenceDate}T12:00:00`);
  const days = Math.round((date.getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000);
  if (Number.isNaN(days) || days > 6) return `${dateLabel(lesson.occurrenceDate)} ${lesson.time}`;
  return `${date.toLocaleDateString('et-EE', { weekday: 'short' })} ${lesson.time}`;
}
const NOTE_ICON = { feedback: MessageSquareText, announcement: Megaphone, invoice: WalletCards, availability: CalendarClock };
const SECTION_ICON = { tasks: ListTodo, words: Languages, mistakes: SpellCheck, boards: PenLine, progress: TrendingUp };

// while the first data loads: the greeting, the next step beside the pet, the week and the short rows
function StudentHomeSkeleton() {
  return <SkeletonScreen className="page-content sh-page" label="Laen sinu õpinguid…">
    <Skeleton lines={1} className="skeleton--heading" />
    <SkeletonRow kind="split">
      <Skeleton variant="card" className="skeleton--tall" />
      <Skeleton variant="card" className="skeleton--tall" />
    </SkeletonRow>
    <Skeleton variant="card" />
    <Skeleton lines={5} />
  </SkeletonScreen>;
}

/** Unpaid invoice: one line; with card payments on, „Maksa” opens the existing payment card right here. */
function InvoiceNote({ note, invoices, readOnly, api = linkpayApi }) {
  const [canPay, setCanPay] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    let live = true;
    Promise.resolve().then(() => api.config()).then((config) => live && setCanPay(Boolean(config?.enabled))).catch(() => {});
    return () => { live = false; };
  }, [api]);
  return <li>
    <div><WalletCards size={17} aria-hidden="true" /> <span>{note.text}</span>{canPay ? <button type="button" className="link-button" aria-expanded={open} onClick={() => setOpen(!open)}>Maksa</button> : null}</div>
    {open ? <OpenInvoicesCard invoices={invoices} readOnly={readOnly} api={api} /> : null}
  </li>;
}

export default function StudentDashboardPage({
  studentRepository = studentsService,
  homeworkRepository = homeworkService,
  scheduleRepository = scheduleService,
  invoiceRepository = invoicesService,
  lessonRepository = lessonsService,
  petRepository = petsService,
  monologueRepository = studentMonologuesService,
  practiceService,
  changeRequests = lessonChangeRequestsService,
  announcementService = announcementsService,
  consentService,
  wordsService,
  paymentsApi,
  curriculumRepository = libraryService,
}) {
  const { user, preview } = useAuth();
  const [rescheduling, setRescheduling] = useState(false);
  // several subjects on one card (owner 2026-10-20): the next lesson and the work of one subject, or all
  const [subject, setSubject] = useState('');
  const state = useAsyncData(async () => {
    const students = preview?.studentId
      ? [await studentRepository.getById(preview.studentId)].filter(Boolean)
      : await studentRepository.listSelf(user.uid);
    const studentIds = students.map((student) => student.id);
    // a child's invoices are the business of the parent linked to the card: not even read for this page
    const ownInvoiceCards = students.filter((student) => !parentCardIds(student).some((id) => id !== user.uid)).map((student) => student.id);
    // „Kuu monoloog” (bug fixed 2026-11-09: home never passed it to the decider): the card with an Estonian A2–C1 track
    const monologueCard = students.find((student) => monologueLevel(student)) || null;
    const [pet, sheets, homework, submissions, scheduleLists, invoiceLists, lessonLists, monologues] = await Promise.all([
      // staff in a preview see the same pet read-only, if the rules let them read it
      Promise.resolve().then(() => petRepository.get?.(user.uid)).catch(() => null),
      Promise.resolve().then(() => homeworkRepository.listWorksheetAssignmentsByStudentIds?.(studentIds) || []).catch(() => []),
      homeworkRepository.listByStudentIds(studentIds),
      homeworkRepository.listSubmissionsByStudentIds(studentIds),
      Promise.all(studentIds.map((studentId) => scheduleRepository.listByStudent(studentId))),
      Promise.all(ownInvoiceCards.map((studentId) => invoiceRepository.listByStudent(studentId))),
      Promise.all(studentIds.map((studentId) => lessonRepository.listByStudent(studentId))),
      monologueCard && !preview ? Promise.resolve().then(() => monologueRepository?.listByStudent?.(monologueCard.id)).catch(() => null) : null,
    ]);
    const requests = await Promise.resolve().then(() => changeRequests?.listForStudents?.(studentIds) || []).catch(() => []);
    // a self-study card: the course, so „Kursus” names the same next lesson as „Minu kursus” (owner 2026-12-13)
    const catalog = students.some((student) => student.isSelfStudent)
      ? await Promise.resolve().then(() => curriculumRepository?.listCurriculum?.()).then((list) => (list ? courseCatalog(list) : null)).catch(() => null) : null;
    const monologue = monologueCard && Array.isArray(monologues) ? monologueTask({ student: monologueCard, monologues }) : null;
    return {
      pet: pet || null, sheets, students, homework, submissions, schedule: unique(scheduleLists.flat()), invoices: unique(invoiceLists.flat()), lessons: unique(lessonLists.flat()), requests,
      tasks: monologue ? [{ ...monologue, to: '/student/monoloog' }] : [],
      catalog,
    };
  }, [curriculumRepository, homeworkRepository, invoiceRepository, lessonRepository, preview?.studentId, scheduleRepository, studentRepository, user.uid]);

  // the school's open announcements, after the page is drawn: a line appears if there is one (the gate shows them first)
  const [pendingNotes, setPendingNotes] = useState([]);
  useEffect(() => {
    if (preview || !announcementService?.mine) return undefined;
    let live = true;
    Promise.resolve().then(() => announcementService.mine()).then((result) => { if (live) setPendingNotes(Array.isArray(result?.pending) ? result.pending : []); }).catch(() => {});
    return () => { live = false; };
  }, [announcementService, preview, user.uid]);

  // words of „Minu sõnad” also feed the pet (learned words, practice days)
  const words = useStudentWords((state.data?.students || []).map((student) => student.id), ...(wordsService ? [wordsService] : []));
  const today = toIsoDate();
  const nextDates = useMemo(() => Array.from({ length: 28 }, (_, index) => shiftDate(today, index)), [today]);
  // „Minu vead” practised today (this device or the account), and today's „Harjuta” progress (practice/progress.js)
  const reviewedToday = readDone(user?.uid).errors?.date === today || user?.profile?.practice?.errorsDate === today;
  const practice = usePracticeProgress(user, { readOnly: Boolean(preview), ...(practiceService ? { service: practiceService } : {}) });
  if (state.loading) return <StudentHomeSkeleton />;
  if (state.error) return <ErrorState message={state.error.message} onRetry={state.reload} />;

  const { students, submissions, invoices, sheets, pet } = state.data;
  const greeting = <h1 className="sh-hello">Tere, {firstName(user.displayName)}!</h1>;
  const hello = <header className="sh-top">{greeting}{practice.streak ? <span className="sh-streak" title="Õppimise päevi järjest"><Flame size={17} aria-hidden="true" /> {practice.streak} {practice.streak === 1 ? 'päev' : 'päeva'}</span> : null}</header>;
  if (!students.length) {
    return <div className="page-content sh-page"><div className="sh">{hello}<Card><EmptyState title="Õpilase profiil ei ole kontoga seotud" description="Palu administraatoril siduda õpilase kaart sinu kontoga. Nime või e-posti põhjal profiili automaatselt ei seostata." /></Card></div></div>;
  }

  const studentMap = new Map(students.map((student) => [student.id, student]));
  const subjects = subjectsOf(students);
  const chosen = subjects.length > 1 ? subject : '';
  const studentOf = (item) => studentMap.get(item.studentId) || null;
  const homework = onlySubject(state.data.homework, chosen, studentOf);
  const assignments = onlySubject(sheets, chosen, studentOf);
  const occurrences = onlySubject(occurrencesForDates(state.data.schedule, nextDates), chosen, studentOf);
  const lessonAhead = firstLessonAhead(occurrences);
  const nextRequest = requestFor(state.data.requests, lessonAhead);
  const cancelRequest = async () => { try { await changeRequests.cancel(nextRequest.id); } finally { state.reload(); } };

  // the one decider (nextStep.js): with the monologue and practice; practice leads to the „Harjuta” tab
  const tasks = state.data.tasks;
  const main = students.find((student) => !student.isSelfStudent) || students[0];
  const sentences = sentencesAvailable({ student: main, lessons: state.data.lessons, words });
  const courseNext = selfStudyNext({ students, catalog: state.data.catalog, assignments: sheets, lessons: state.data.lessons });
  const step = nextStep({ occurrences, homework, assignments, tasks, words, sentences, courseNext, done: practice.today.done, today });
  // the day's practice and the teacher's next task, exactly as „Harjuta” shows them (todaySteps)
  const plan = todaySteps({ occurrences: occurrences.filter((item) => item.occurrenceDate <= shiftDate(today, 1)), homework, assignments, submissions, tasks, words, sentences, selfStudent: students.some((student) => student.isSelfStudent), courseNext, done: practice.today.done, today });
  const sections = homeSections({ homework, assignments, submissions, tasks, words, mistakesDoneToday: reviewedToday, done: practice.today.done, today });
  const upcoming = occurrences.filter((item) => item.status !== 'Tühistatud').slice(0, 5);
  // one progress meter: the pet's level counts the practice XP; the streak is days with a „Harjuta” step done
  const { streak } = practice;
  const learnDays = practice.practice.learnDays || [];
  const week = weekOf(learnDays, today);
  const offerPet = !preview && !pet?.optedOut && !pet?.kind;
  const unpaid = invoices.filter((invoice) => invoice.status !== 'Tühistatud' && invoiceBalanceCents(invoice) > 0);
  const unpaidCents = unpaid.reduce((sum, invoice) => sum + invoiceBalanceCents(invoice), 0);
  const notes = homeNotes({ feedback: newFeedback(submissions, feedbackSeenAt(user.uid)), announcements: preview ? [] : pendingNotes, unpaidCents, money });

  // the first screen (owner 2026-11-28, mockup 1): ONE big step. While the day's practice waits it is „Tänane harjutus”
  // (how much, about how long, XP, the day of the streak); otherwise the one next step of nextStep.js as before.
  const practiceNext = step.key === 'review' || step.key === 'sentences';
  const wordStep = plan.steps.find((item) => item.key === 'words');
  const sentenceStep = plan.steps.find((item) => item.key === 'sentences');
  // „N sõna” counts words; XP is one per card (a word can come both ways round)
  const wordPlan = wordStep?.state === 'todo' ? dailyPlan(ownWords(words), { today }) : null;
  const wordCount = wordPlan?.words.length || 0;
  const cardCount = wordPlan?.count || 0;
  const sentencesLeft = sentenceStep?.state === 'todo';
  const practiceParts = [wordCount ? `${wordCount} sõna` : '', sentencesLeft ? (wordCount ? 'laused' : 'Laused ja grammatika') : ''].filter(Boolean).join(' ja ');
  const practiceMinutes = Math.max(1, plan.steps.filter((item) => item.state === 'todo' && item.key !== 'course').reduce((sum, item) => sum + item.minutes, 0));
  const xpLeft = Math.max(0, Math.min(DAILY_XP_CAP - practice.today.xp, cardCount + (sentencesLeft ? LESSON_SIZE : 0)));
  const streakDay = learnDays.includes(today) ? streak : streak + 1;
  const begun = plan.steps.some((item) => item.state === 'done');
  // the pet's one request of the day: the day's practice itself (petRequest.js), with „Kõht”
  const hasPet = Boolean(pet?.kind && !pet.optedOut);
  const ask = hasPet ? petRequest({ plan, words, today, lang: langOf(chosen || main?.subject || ''), needs: petNeeds({ words, homework: state.data.homework, submissions, lessons: state.data.lessons, playedAt: pet.playedAt }) }) : null;
  const task = plan.task;
  const topic = topicNow({ sheets: assignments, submissions });
  const teacherNote = latestTeacherNote(submissions, today);
  // a lesson that has already started is not „ahead”, but it is the one to show in the row (prototype fix)
  const lessonShown = lessonAhead || (step.key === 'lesson' ? step.lesson : null);
  const lessonNow = !lessonAhead && Boolean(lessonShown);
  const planOpen = step.to === '#tunniplaan' || Boolean(nextRequest);

  return <div className="page-content sh-page"><div className="sh">
    {hello}
    {!preview?.studentId ? <RecordingConsentPrompt students={students} user={user} role="student" {...(consentService ? { service: consentService } : {})} /> : null}
    <SubjectSwitcher subjects={subjects} value={subject} onChange={setSubject} label="Minu õppeained" />

    {/* the first screen (owner 2026-11-28, mockup 1): one big step, the pet's one request, the week; the rest is short */}
    <div className="sh-hero">
      <div className="sh-main">
        {/* Design 2.0 „B” (owner 2026-12-17): the pet and the next step are one card — the pet asks, the button answers */}
        <div className={`sh-duo${hasPet ? ' has-pet' : ''}`}>
          {hasPet ? <PetLoop user={user} studentId={students[0].id} pet={pet} readOnly={Boolean(preview)} lessons={state.data.lessons} submissions={submissions} homework={state.data.homework} assignments={sheets} words={words} subject={chosen || students[0].subject || ''}
          practiceXp={practice.xp} streak={streak} ask={ask} repository={petRepository} /> : null}
          {offerPet ? <Link className="sh-pet" to="/student/lemmik"><i style={{ display: 'grid', placeItems: 'center' }}><PawPrint size={40} aria-hidden="true" /></i><span><strong>Vali endale sõber</strong><small>Õppesõber kasvab koos sinuga</small></span></Link> : null}
        {practiceNext ? <section className="sh-step sh-step--practice" aria-label="Järgmine samm">
          <small>Järgmine samm <span lang="ru">· следующий шаг</span></small>
          <strong>Tänane harjutus</strong>
          <span>{practiceParts} · umbes {practiceMinutes} {practiceMinutes === 1 ? 'minut' : 'minutit'}</span>
          <p className="sh-step__chips">
            {xpLeft ? <span><Sparkles size={15} aria-hidden="true" /> kuni +{xpLeft} XP</span> : null}
            <span><Flame size={15} aria-hidden="true" /> {streakDay}. päev järjest</span>
          </p>
          <Link to={`${PRACTICE_PATH}?alusta=1`}><Play size={18} aria-hidden="true" /> {begun ? 'Jätka' : 'Alusta'}</Link>
        </section> : <section className={`sh-step ${step.key === 'done' ? 'is-done' : ''}`} aria-label="Järgmine samm">
          <small>Järgmine samm <span lang="ru">· следующий шаг</span></small>
          <strong>{step.title}</strong>
          <span>{step.detail}</span>
          {step.to.startsWith('#') ? <a href={step.to}>{step.button} <ChevronRight size={17} aria-hidden="true" /></a> : <Link to={step.to}>{step.button} <ChevronRight size={17} aria-hidden="true" /></Link>}
        </section>}
        {teacherNote ? <p className="sh-note"><MessageSquareText size={17} aria-hidden="true" /> <span><b>Õpetaja kommentaar</b> <small>· {teacherNote.title}</small><q>{teacherNote.text}</q></span></p> : null}
        </div>
        <section className="sh-week" aria-label="See nädal">
          <header><h2>See nädal</h2><span>eesmärk: {week.goal} päeva · tehtud {week.done}</span></header>
          <WeekDots week={week} />
        </section>
        <section className="sh-topic" aria-label="Minu teema">
          {topic.current ? <>
            <small>Praegu õpid <span lang="ru">· сейчас изучаешь</span></small>
            <strong>{topic.current.title}</strong>
            {topic.current.canDo ? <p><span>Eesmärk:</span> {topic.current.canDo}</p> : null}
          </> : <>
            <small>Minu teema <span lang="ru">· моя тема</span></small>
            <p>Pärast esimest tundi näed siin oma teemat ja seda, mida juba oskad.</p>
          </>}
          {topic.proof ? <p className="sh-topic__proof"><Check size={16} aria-hidden="true" /> <span><b>Tegid ära:</b> {topic.proof.canDo} <small>· õpetaja vaatas töö üle</small></span></p>
            : topic.current ? <p className="sh-topic__wait">Kui teed „Kasuta” lehe ja õpetaja vaatab selle üle, ilmub siia, mida juba oskad.</p> : null}
          {topic.recall ? <p className="sh-topic__recall"><Link to="/homework">Meenuta oma otsust {topic.recall.lesson}. tunnist <ChevronRight size={15} aria-hidden="true" /></Link> <small>Jäi tund vahele? Ava eelmise tunni „Otsusta” leht, vali üks variant ja kirjuta: „Ma valisin …, sest …”.</small></p> : null}
        </section>
      </div>
      <div className="sh-side">

        {/* what the teacher gave and the next lesson: one short row each (nothing is lost: the rows open the same pages / lines) */}
        <section className="sh-rows" aria-label="Õpetaja ja tunnid">
          {task ? <Link className="sh-row" to="/homework">
            <ListTodo size={20} aria-hidden="true" />
            <span><b>Õpetaja ülesanne</b> <small>· {task.kind === 'overdue' ? 'hilinenud' : task.due ? `tähtaeg ${dateLabel(task.due)}` : task.title}</small></span>
            <em aria-label={`${task.count} ootel`}>{task.count}</em>
          </Link> : null}
          <details className="sh-plan" id="tunniplaan" open={planOpen || undefined}>
            <summary className="sh-row">
              <CalendarDays size={20} aria-hidden="true" />
              <span><b>{lessonNow ? 'Tund' : 'Järgmine tund'}</b> <small>· {lessonNow ? 'käib praegu' : lessonAhead ? <>{lessonWhen(lessonAhead, today)}{subjects.length > 1 ? ` · ${itemSubject(lessonAhead, studentOf(lessonAhead))}` : ''}</> : 'tunde ei ole plaanis'}</small></span>
              <ChevronDown size={18} aria-hidden="true" />
            </summary>
            {lessonAhead && !preview ? <LessonSoonPrefetch lesson={lessonAhead} /> : null}
            <div className="sh-lesson">
              <span>{lessonNow ? <>Tund käib praegu{lessonShown.teacher ? ` · ${lessonShown.teacher}` : ''} · <Link to="/live-classroom">Sisene tundi</Link></> : lessonAhead
                ? <>Järgmine tund: <strong>{lessonAhead.occurrenceDate === today ? 'täna' : dateLabel(lessonAhead.occurrenceDate)} {lessonAhead.time}</strong>{lessonAhead.teacher ? ` · ${lessonAhead.teacher}` : ''}</>
                : 'Tunde ei ole plaanis'}</span>
              {lessonAhead && !preview ? (nextRequest?.status === 'pending' ? <p className="form-hint" role="status">{isAbsenceOnly(nextRequest) ? 'Teade, et sa ei tule, on õpetajale saadetud.' : 'Palve tund üle viia on saadetud. Tund jääb oma kohale, kuni õpetaja vastab.'} <button type="button" className="link-button" onClick={cancelRequest}>Võta palve tagasi</button></p>
                : nextRequest?.status === 'accepted' && isAbsenceOnly(nextRequest) ? <p className="form-hint" role="status">Õpetaja märkis, et sa sellesse tundi ei tule.</p>
                : nextRequest?.status === 'declined' ? <p className="form-hint" role="status">Õpetaja ei saanud tundi üle viia{nextRequest.teacherNote ? `: ${nextRequest.teacherNote}` : ''}. Tund jääb samale ajale. <button type="button" className="link-button" onClick={() => setRescheduling(true)}>Küsi uuesti</button></p>
                  : <button type="button" className="link-button" onClick={() => setRescheduling(true)}>Ei saa tulla?</button>) : null}
              {lessonAhead && !preview ? <Link className="link-button" to="/kontroll">Kontrolli seadet <span lang="ru">· проверить камеру и звук</span></Link> : null}
            </div>
            {upcoming.length > 1 ? <div className="sh-plan__more">
              <h3>Järgmised tunnid ({upcoming.length})</h3>
              <ul>{upcoming.map((item) => <li key={`${item.id}-${item.occurrenceDate}-${item.time}`}>
                <b>{item.occurrenceDate === today ? 'täna' : dateLabel(item.occurrenceDate)} {item.time}</b>
                <span>{[subjects.length > 1 ? itemSubject(item, studentOf(item)) : '', item.teacher].filter(Boolean).join(' · ')}</span>
              </li>)}</ul>
            </div> : null}
          </details>
        </section>
      </div>
    </div>

    {notes.length ? <ul className="sh-notes" aria-label="Sulle on uudiseid">{notes.map((note) => {
      if (note.key === 'invoice') return <InvoiceNote key={note.key} note={note} invoices={unpaid} readOnly={Boolean(preview)} {...(paymentsApi ? { api: paymentsApi } : {})} />;
      const Icon = NOTE_ICON[note.key];
      return <li key={note.key}><Link to={note.to}><Icon size={17} aria-hidden="true" /> {note.text} <ChevronRight size={15} aria-hidden="true" /></Link></li>;
    })}</ul> : null}

    {/* everything else stays one tap away, folded: one short row per section with a small count */}
    <details className="sh-more">
      <summary>Kõik muu: sõnad, vead, areng <ChevronDown size={18} aria-hidden="true" /></summary>
      <section className="sh-sections" aria-label="Minu õppimine">
        <ul>{sections.map((item) => {
          const Icon = SECTION_ICON[item.key];
          return <li key={item.key} className={item.done ? 'is-done' : ''}><Link to={item.to}>
            <Icon size={18} aria-hidden="true" />
            <b>{item.label}</b>
            <small>{item.detail}</small>
            {item.count ? <em>{item.count}</em> : item.done ? <Check size={16} className="sh-sections__done" aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}
          </Link></li>;
        })}</ul>
      </section>
      {main ? <StudentTranslationLanguage key={main.id} student={main} readOnly={Boolean(preview)} /> : null}
    </details>
    {rescheduling && lessonAhead ? <RescheduleDialog lesson={lessonAhead} student={studentMap.get(lessonAhead.studentId) || students[0]} user={user} role="student"
      busy={occurrences.slice(0, 6).map((item) => ({ date: item.occurrenceDate, time: item.time, duration: item.duration }))} requests={changeRequests}
      onClose={() => setRescheduling(false)} onSent={() => { setRescheduling(false); state.reload(); }} /> : null}
  </div></div>;
}
