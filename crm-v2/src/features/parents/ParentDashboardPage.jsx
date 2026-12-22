import { CalendarClock, CalendarDays, CheckCircle2, ChevronRight, ClipboardList, MessageSquareText, Receipt } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../app/AuthContext.jsx';
import { Badge, Button, Card, EmptyState, ErrorState, Skeleton, SkeletonRow, SkeletonScreen } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { invoicesService } from '../../services/firebase/invoices.js';
import { lessonChangeRequestsService } from '../../services/firebase/lessonChangeRequests.js';
import { lessonsService } from '../../services/firebase/lessons.js';
import { scheduleService } from '../../services/firebase/schedule.js';
import { announcementsService } from '../../services/firebase/announcements.js';
import { studentAvailabilityService } from '../../services/firebase/studentAvailability.js';
import { studentsService } from '../../services/firebase/students.js';
import { groupStudentPeople } from '../../services/firebase/students.js';
import LearnerAnnouncementsCard from '../announcements/LearnerAnnouncementsCard.jsx';
import AvailabilityCard from '../availability-poll/AvailabilityCard.jsx';
import { occurrencesForDates, shiftDate, toIsoDate } from '../calendar/calendarView.js';
import { INDIVIDUAL_TOPIC } from '../calendar/lessonTopic.js';
import { holidaySpan } from '../calendar/schoolHolidays.js';
import { isAbsenceOnly, requestFor } from '../calendar/rescheduleModel.js';
import { taskCount, taskDueText } from '../homework/taskList.js';
import { targetLevelOf } from '../progress-points/levelCurve.js';
import OpenInvoicesCard from '../payments/OpenInvoicesCard.jsx';
import RescheduleDialog from '../students/RescheduleDialog.jsx';
import { invoiceBalanceCents, isInvoiceOverdue } from '../students/studentFinance.js';
import SubjectSwitcher from '../students/SubjectSwitcher.jsx';
import { itemSubject, onlySubject, subjectsOf } from '../students/subjects.js';
import LessonSummariesCard from '../vocabulary/LessonSummariesCard.jsx';
import LessonBoardsCard from '../board/LessonBoardsCard.jsx';
import MyWordsCard from '../vocabulary/MyWordsCard.jsx';
import { ChildrenWordGrowth } from '../vocabulary/WordGrowthCard.jsx';
import ChildSwitch, { childKeyOf } from './ChildSwitch.jsx';
import ChildProgressCard from './ChildProgressCard.jsx';
import { childSummary, isRealInvoice, lessonGoingOn, moneyDue, upcomingLessons } from './parentHome.js';
import JoinLessonBox from './JoinLessonBox.jsx';
import { liveLessonInvitationsService } from '../../services/firebase/liveLessonInvitations.js';
import { liveGuestService } from '../../services/firebase/liveGuest.js';
import { INVITATION_STATUS, firstName as firstNameOf, normalizeInvitation, openChildLesson, serverNow, studentAccountUid } from '../live-classroom/invitationModel.js';
import NowLearningCard from './NowLearningCard.jsx';
import ParentEssayCard from '../essay-growth/ParentEssayCard.jsx';
import { WIDE_TABS_FROM, placeOf, scheduleRows, tabFromHash, timesAsk, visibleTabs } from './parentTabs.js';
import InvoicePdfButton from './InvoicePdfButton.jsx';
import UnpaidInvoicesNotice from './UnpaidInvoicesNotice.jsx';
import './parentHome.css';

function unique(items) {
  return [...new Map(items.map((item) => [item.id, item])).values()];
}

// the same meanings as in the calendar (LessonPanel): Puudus_eta = did not tell, Puudus_p = told in advance
const LESSON_MARK = {
  Toimunud: ['Toimus', 'success'],
  Puudus_p: ['Puudus (teatas ette)', 'neutral'],
  Puudus_eta: ['Puudus (ei teatanud)', 'danger'],
};

const money = (cents) => (Number(cents || 0) / 100).toLocaleString('et-EE', { style: 'currency', currency: 'EUR' });
const day = (iso, options = { weekday: 'short', day: 'numeric', month: 'short' }) => new Date(`${String(iso).slice(0, 10)}T12:00:00`).toLocaleDateString('et-EE', options);
const SHORT_DAY = { day: 'numeric', month: 'short' };

function Ru({ children }) {
  return <span className="pd-ru" lang="ru"> · {children}</span>;
}

// while the first data loads: the greeting, the child's card (what the child learns now) beside the side cards
// (next lessons, homework, invoices), and the collapsed sections below
function ParentHomeSkeleton() {
  return <SkeletonScreen className="page-content pd-page" label="Laen pere ülevaadet…">
    <div><Skeleton lines={1} className="skeleton--heading" /><Skeleton lines={1} className="skeleton--sub" /></div>
    <SkeletonRow kind="split">
      <Skeleton variant="card" className="skeleton--tall" />
      <div className="skeleton-screen"><Skeleton variant="card" /><Skeleton variant="card" /><Skeleton variant="card" /></div>
    </SkeletonRow>
    <Skeleton lines={3} />
  </SkeletonScreen>;
}

// the child's side cards: next lessons, homework, the teacher's words, money, contact. Short, one tap to the details.
function ChildCards({ child, summary, upcoming, subjects, onlyOneSubject, lessonRequest, onReschedule, readOnly, due, dueNames, onInvoices, invoicesCount, onSchedule }) {
  const { todo, late, total, feedback } = summary;
  const today = toIsoDate();
  const childKey = childKeyOf(child);
  const next = upcoming.slice(0, 3);
  return <div className="pd-side">
    <section className="pd-card" aria-label="Järgmised tunnid">
      <div className="pd-row">
        <small><CalendarDays size={14} aria-hidden="true" /> Järgmised tunnid<Ru>следующие уроки</Ru></small>
        {next.length ? <ul className="pd-next">{next.map((lesson) => {
          const request = lessonRequest(lesson);
          return <li key={lesson.occurrenceId}>
            <span><strong>{day(lesson.occurrenceDate)} kell {lesson.time}</strong><small>{[subjects > 1 && !onlyOneSubject ? itemSubject(lesson, child) : '', lesson.teacher].filter(Boolean).join(' · ')}</small></span>
            {request?.status === 'pending' ? <em role="status">{isAbsenceOnly(request) ? 'Teade saadetud' : 'Palve saadetud'}<Ru>отправлено</Ru></em>
              : request?.status === 'accepted' && isAbsenceOnly(request) ? <em role="status">Õpetaja teab, et laps ei tule.<Ru>учитель знает</Ru></em>
                : readOnly ? null : <button type="button" className="pd-linkbtn" onClick={() => onReschedule(lesson)}>Ei saa tulla?<Ru>не сможет прийти?</Ru></button>}
          </li>;
        })}</ul> : <p className="pd-muted">Tunde ei ole plaanis.<Ru>уроков пока нет</Ru></p>}
        <button type="button" className="pd-linkbtn" data-preview-allowed onClick={onSchedule}>Kogu tunniplaan<Ru>всё расписание</Ru></button>
      </div>
    </section>

    <section className="pd-card" aria-label="Kodutööd">
      <div className="pd-row">
        <small><ClipboardList size={14} aria-hidden="true" /> Kodutööd<Ru>домашние задания</Ru></small>
        {todo.length ? <>
          <strong>{taskCount(todo.length)} vaja teha{late ? <span className="pd-late"> · {late} hilineb</span> : null}</strong>
          <ul className="pd-tasks">{todo.slice(0, 2).map((task) => <li key={task.key}><span>{task.title}</span>{task.due ? <small>{taskDueText(task.due, today)}</small> : null}</li>)}</ul>
          <Link className="pd-action" to="/homework" state={{ child: childKey }}>Vaata ülesandeid <ChevronRight size={17} aria-hidden="true" /></Link>
        </> : total ? <>
          <strong className="pd-ok"><CheckCircle2 size={17} aria-hidden="true" /> Kõik on tehtud<Ru>всё сделано</Ru></strong>
          <Link className="pd-linkbtn" to="/homework" state={{ child: childKey }}>Vaata ülesandeid</Link>
        </> : <p className="pd-muted">Praegu ülesandeid ei ole.<Ru>заданий пока нет</Ru></p>}
      </div>
      <div className="pd-row">
        <small>Õpetaja viimane tagasiside<Ru>последний отзыв учителя</Ru></small>
        {feedback ? <>
          {feedback.text ? <p className="pd-quote">{feedback.text}</p> : null}
          <p className="pd-muted">{[feedback.grade ? `Hinne ${feedback.grade}` : '', feedback.about, feedback.date ? day(feedback.date, SHORT_DAY) : ''].filter(Boolean).join(' · ')}</p>
        </> : <p className="pd-muted">Tagasisidet veel ei ole.<Ru>отзыва пока нет</Ru></p>}
      </div>
    </section>

    {/* money: what is due, never how many paid lessons are left (owner 2026-11-02: admin and accountant only) */}
    <section className={`pd-card ${due.cents > 0 ? 'pd-card--due' : ''}`} aria-label="Arved">
      <div className="pd-row">
        <small><Receipt size={14} aria-hidden="true" /> Arved<Ru>счета</Ru></small>
        {due.cents > 0 ? <div role="status">
          <strong>Tasumata {money(due.cents)}{due.overdue ? <span className="pd-late"> · tähtaeg möödas</span> : null}</strong>
          <p className="pd-muted">{dueNames.length ? `${dueNames.join(', ')} · ` : ''}<span lang="ru">{due.overdue ? 'к оплате, срок прошёл' : 'к оплате'}</span></p>
        </div> : <p className="pd-muted">{invoicesCount ? 'Kõik arved on tasutud.' : 'Arveid ei ole.'}<Ru>{invoicesCount ? 'всё оплачено' : 'счетов нет'}</Ru></p>}
        <button type="button" className="pd-linkbtn" data-preview-allowed onClick={onInvoices}>Vaata arveid<Ru>счета</Ru></button>
      </div>
    </section>

    <Link className="pd-link-row" to="/messages"><span><strong><MessageSquareText size={16} aria-hidden="true" style={{ verticalAlign: '-3px' }} /> Kirjuta õpetajale<Ru>написать учителю</Ru></strong><small>{child.teacher ? `${child.teacher} · ` : ''}Sõnumid kooliga · сообщения</small></span><ChevronRight size={18} aria-hidden="true" /></Link>
  </div>;
}


const WEEKDAY = ['P', 'E', 'T', 'K', 'N', 'R', 'L'];
const dateBlock = (iso) => { const date = new Date(`${String(iso).slice(0, 10)}T12:00:00`); return { day: date.getDate(), weekday: WEEKDAY[date.getDay()] }; };
const endTime = (time, duration) => {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(time || ''));
  if (!match) return '';
  const end = Number(match[1]) * 60 + Number(match[2]) + (Number(duration) > 0 ? Number(duration) : 60);
  return `${String(Math.floor(end / 60) % 24).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`;
};
const longDate = (iso, locale) => new Date(`${iso}T12:00:00`).toLocaleDateString(locale, { day: 'numeric', month: 'long' });

// a computer shows six tabs, a phone four (parentTabs.js); jsdom and old browsers count as a computer
function useWide() {
  const query = `(min-width: ${WIDE_TABS_FROM}px)`;
  const read = () => { try { return globalThis.matchMedia ? globalThis.matchMedia(query).matches : true; } catch { return true; } };
  const [wide, setWide] = useState(read);
  useEffect(() => {
    let list = null;
    try { list = globalThis.matchMedia?.(query) || null; } catch { list = null; }
    if (!list?.addEventListener) return undefined;
    const update = () => setWide(list.matches);
    list.addEventListener('change', update);
    return () => list.removeEventListener('change', update);
  }, [query]);
  return wide;
}

// „märgi sobivad ajad” (owner 2026-12-13): only while the school collects times and this child's are not marked
function TimesAskBox({ ask, name, readOnly, onMark }) {
  return <section className="pd-ask" aria-label="Märgi sobivad ajad">
    <h2>Uus tunniplaan · märgi sobivad ajad</h2>
    <p className="pd-ask__ru" lang="ru">Новое расписание · отметьте удобное время</p>
    <p>Kool koostab uut tunniplaani. Märgi, millal {name || 'laps'} saab tunnis olla — 2 minutit.{ask.deadline ? <> Palun märgi hiljemalt <strong>{longDate(ask.deadline, 'et-EE')}</strong>.</> : null}</p>
    <p className="pd-ask__ru" lang="ru">Школа составляет новое расписание. Отметьте, когда {name || 'ребёнок'} может заниматься — 2 минуты.{ask.deadline ? ` Срок: ${longDate(ask.deadline, 'ru-RU')}.` : ''}</p>
    {readOnly ? null : <button type="button" className="pd-ask__btn" onClick={onMark}><CalendarClock size={17} aria-hidden="true" /> Märgi ajad<span lang="ru"> · отметить</span></button>}
  </section>;
}

// „Tunniplaan”: the next lessons as date blocks, the school holidays among them, „Ei saa tulla?” as before
function ScheduleCard({ rows, subjectTag, lessonRequest, onReschedule, readOnly }) {
  return <section className="pd-card pd-plan" aria-label="Järgmised tunnid">
    <div className="pd-card__head"><h2>Järgmised tunnid<Ru>следующие уроки</Ru></h2></div>
    {rows.length ? <ul className="pd-plan__list">{rows.map((row) => {
      const block = dateBlock(row.date);
      if (row.kind === 'holiday') {
        return <li key={`holiday-${row.holiday.id}`} className="pd-plan__row is-holiday">
          <span className="pd-date" aria-hidden="true"><strong>{block.day}</strong><small>{block.weekday}</small></span>
          <span className="pd-plan__text"><strong>Koolivaheaeg<Ru>каникулы</Ru></strong><small>{holidaySpan(row.holiday).replace(/\s/g, '')} · {row.holiday.name}</small></span>
          <span className="pd-chip">vaheaeg</span>
        </li>;
      }
      const { lesson } = row;
      const request = lessonRequest(lesson);
      const end = endTime(lesson.time, lesson.duration);
      return <li key={lesson.occurrenceId} className="pd-plan__row">
        <span className="pd-date" aria-label={day(lesson.occurrenceDate)}><strong>{block.day}</strong><small>{block.weekday}</small></span>
        <span className="pd-plan__text"><strong>{lesson.time || 'Aeg täpsustub'}{lesson.time && end ? `–${end}` : ''}</strong><small>{[subjectTag(lesson) || lesson.subject, lesson.teacher || 'Õpetaja', placeOf(lesson)].filter(Boolean).join(' · ')}</small></span>
        {request?.status === 'pending' ? <Badge tone="warning">{isAbsenceOnly(request) ? 'Teade saadetud' : 'Palve saadetud'}</Badge>
          : request?.status === 'accepted' && isAbsenceOnly(request) ? <Badge tone="neutral">Ei tule · märgitud</Badge>
            : readOnly ? null : <button type="button" className="pd-pill" onClick={() => onReschedule(lesson)}>Ei saa tulla?<span className="pd-ru" lang="ru"> · не сможет?</span></button>}
      </li>;
    })}</ul> : <p className="pd-muted pd-plan__empty">Lähimaid tunde ei ole. Kui õpetaja lisab tunni, näete seda siin.<Ru>когда учитель добавит урок, он появится здесь</Ru></p>}
  </section>;
}

export default function ParentDashboardPage({ studentRepository = studentsService, homeworkRepository = homeworkService, scheduleRepository = scheduleService, invoiceRepository = invoicesService, lessonRepository = lessonsService, changeRequests = lessonChangeRequestsService, availabilityService = studentAvailabilityService, wordsService, summaryService, announcementService, boardCopiesService, pointsService, goalsLoader, speechService, essayService, paymentsApi, invoicePdfApi, paymentClaims, invitationService = liveLessonInvitationsService, guestService = liveGuestService }) {
  const { user, preview } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const wide = useWide();
  const [rescheduling, setRescheduling] = useState(null);
  const [childKey, setChildKey] = useState('');
  // one child with several subjects (owner 2026-10-20): the lessons and homework of one subject, or all
  const [subject, setSubject] = useState('');
  // „Märgi ajad” in the blue box opens the editor of „Millal tund sobib?” on the „Tunniplaan” tab
  const [editTimes, setEditTimes] = useState(0);
  // the tab lives in the link (#tunniplaan …), so the school can send a parent straight to it (owner 2026-12-13)
  const tab = tabFromHash(location.hash, wide);
  const selectTab = (id) => {
    navigate({ pathname: location.pathname, search: location.search, hash: `#${id}` }, { replace: true, state: location.state });
    try { globalThis.scrollTo?.({ top: 0, behavior: 'smooth' }); } catch { /* jsdom */ }
  };
  const state = useAsyncData(async () => {
    const studentRecords = await studentRepository.listOwned(user.uid);
    const studentIds = studentRecords.map((student) => student.id);
    const [homework, assignments, submissions, scheduleLists, invoiceLists, lessonLists] = await Promise.all([
      homeworkRepository.listByStudentIds(studentIds),
      Promise.resolve().then(() => homeworkRepository.listWorksheetAssignmentsByStudentIds?.(studentIds) || []).catch(() => []),
      Promise.resolve().then(() => homeworkRepository.listSubmissionsByStudentIds?.(studentIds) || []).catch(() => []),
      Promise.all(studentIds.map((studentId) => scheduleRepository.listByStudent(studentId))),
      Promise.all(studentIds.map((studentId) => invoiceRepository.listByStudent(studentId))),
      Promise.all(studentIds.map((studentId) => (lessonRepository?.listByStudent ? lessonRepository.listByStudent(studentId).catch(() => []) : []))),
    ]);
    const requests = await Promise.resolve().then(() => changeRequests?.listForStudents?.(studentIds) || []).catch(() => []);
    return { students: groupStudentPeople(studentRecords), studentRecords, homework, assignments, submissions, schedule: unique(scheduleLists.flat()), invoices: unique(invoiceLists.flat()), lessons: unique(lessonLists.flat()), requests };
  }, [homeworkRepository, invoiceRepository, lessonRepository, scheduleRepository, studentRepository, user.uid]);
  // is the school collecting times? (an active „Sobivad ajad” announcement — server-matched to this parent's children)
  const announcer = announcementService || announcementsService;
  const asks = useAsyncData(() => Promise.resolve().then(() => (announcer.mine ? announcer.mine() : null)).catch(() => null), [announcer, user.uid]);
  const people = state.data?.students || [];
  const currentChild = people.find((person) => childKeyOf(person) === childKey) || people[0] || null;
  const currentId = currentChild?.id || '';
  const times = useAsyncData(() => (currentId ? Promise.resolve().then(() => availabilityService.get(currentId)).catch(() => null) : Promise.resolve(null)), [availabilityService, currentId]);

  // „Liitu tunniga (laps)” (owner 2026-12-22): the lessons the server addressed to this parent for a child without a login
  const [liveInvites, setLiveInvites] = useState([]);
  const [clock, setClock] = useState(() => serverNow());
  const [joining, setJoining] = useState('');
  const [joinError, setJoinError] = useState('');
  useEffect(() => {
    if (preview || !invitationService?.subscribeIncoming) return undefined;
    try { return invitationService.subscribeIncoming(user.uid, setLiveInvites, () => setLiveInvites([])); } catch { return undefined; }
  }, [invitationService, preview, user.uid]);
  useEffect(() => {
    const timer = globalThis.setInterval(() => setClock(serverNow()), 20_000);
    return () => globalThis.clearInterval(timer);
  }, []);

  const today = toIsoDate();
  const nextDates = useMemo(() => Array.from({ length: 28 }, (_, index) => shiftDate(today, index)), [today]);
  // from today, minus what is already over by the Tallinn clock (a lesson held this morning is not „next”)
  const occurrences = useMemo(() => (state.data ? upcomingLessons(occurrencesForDates(state.data.schedule, nextDates)) : []), [nextDates, state.data]);

  if (state.loading) return <ParentHomeSkeleton />;
  if (state.error) return <ErrorState message={state.error.message} onRetry={state.reload} />;
  const { students, studentRecords, invoices, lessons, homework, assignments, submissions } = state.data;
  // one row per child without a login of their own whose lesson is on now or whose teacher invited the parent
  const openInvites = liveInvites.map((item) => normalizeInvitation(item.id, item, clock));
  const joinItems = students.flatMap((person) => {
    const records = person.records || [person];
    if (records.some((record) => studentAccountUid(record))) return [];
    const ids = records.map((record) => record.id);
    const invitation = openChildLesson(openInvites, ids, clock);
    const lesson = lessonGoingOn(occurrences.filter((item) => ids.includes(item.studentId)), new Date(clock));
    if (!invitation && !lesson) return [];
    return [{ key: childKeyOf(person), name: firstNameOf(person.name) || person.name, invitation, lesson, invited: Boolean(invitation), teacher: invitation?.teacherName || lesson?.teacher || '', subject: invitation?.title || lesson?.subject || '', time: lesson?.time || '', ids }];
  });
  const joinLesson = async (item) => {
    setJoining(item.key);
    setJoinError('');
    try {
      const own = item.invitation && item.invitation.studentUid === user.uid ? item.invitation : null;
      let invitationId = '';
      if (own) {
        if (own.status === INVITATION_STATUS.PENDING) await invitationService.respond(own.id, INVITATION_STATUS.ACCEPTED, user);
        invitationId = own.id;
      } else {
        // the lesson of this child that the teacher started (another parent had it, or the guest link): the server checks
        // that this account is the card's parent and gives the lesson to it
        const tries = item.invitation ? [item.invitation.studentId] : [item.lesson?.studentId, ...item.ids].filter((id, index, all) => id && all.indexOf(id) === index);
        let lastError = null;
        for (const studentId of tries) {
          try { invitationId = (await guestService.joinAsParent({ studentId, invitationId: item.invitation?.id || '' })).invitationId; break; } catch (error) { lastError = error; }
        }
        if (!invitationId) throw lastError || new Error('Tundi ei leitud.');
      }
      navigate(`/live-classroom?invitation=${encodeURIComponent(invitationId)}`);
    } catch (error) {
      setJoinError(error?.message || 'Tunniga ei saanud liituda. Proovi uuesti.');
    } finally {
      setJoining('');
    }
  };

  const hello = <><h1 className="pd-hello">Tere, {user.displayName || 'lapsevanem'}!</h1><p className="pd-sub">{students.length > 1 ? 'Kuidas lastel läheb?' : 'Kuidas lapsel läheb?'}<Ru>{students.length > 1 ? 'как дела у детей?' : 'как дела у ребёнка?'}</Ru></p></>;
  // no recording question any more: recording is in the service contract (owner 2026-12-20, consentModel.js)
  if (!students.length) return <div className="page-content pd-page">{hello}<Card><EmptyState title="Õpilase kaarti ei ole kontoga seotud" description="Palu administraatoril siduda lapse olemasolev õpilase kaart sinu kontoga. · Попросите администратора привязать карточку ребёнка к вашему аккаунту." /></Card></div>;

  const child = currentChild;
  const recordIds = (person) => person.recordIds || [person.id];
  const ofPerson = (person, items) => { const ids = new Set(recordIds(person)); return items.filter((item) => ids.has(item.studentId)); };
  const summaryOf = (person, chosen = '') => {
    const student = (item) => (person.records || [person]).find((record) => record.id === item.studentId) || person;
    const only = (items) => onlySubject(ofPerson(person, items), chosen, student);
    return childSummary({ homework: only(homework), assignments: only(assignments), submissions: ofPerson(person, submissions), lessons: only(lessons), occurrences: only(occurrences), today });
  };
  const subjects = subjectsOf(child);
  const chosen = subjects.length > 1 ? subject : '';
  const summary = summaryOf(child, chosen);
  // the chip: name + level (+ what is still to do), so a parent of two sees both at a glance
  const switchMarks = Object.fromEntries(students.map((person) => { const { todo, total } = summaryOf(person); const only = person.enrollments?.length === 1 ? person.enrollments[0] : null; const level = only?.level && only?.targetLevel ? `${only.level} → ${only.targetLevel}` : person.level; return [childKeyOf(person), [level, todo.length ? `${todo.length} vaja teha` : total ? 'kõik tehtud' : ''].filter(Boolean).join(' · ')]; }));

  const studentOf = (item) => studentRecords.find((record) => record.id === item.studentId) || null;
  const childOnly = (items) => onlySubject(ofPerson(child, items), chosen, studentOf);
  const upcoming = childOnly(occurrences).slice(0, 6);
  const childLessons = childOnly(lessons);
  const childAssignments = childOnly(assignments);
  const doneLessons = childLessons
    .filter((lesson) => !lesson.status || LESSON_MARK[lesson.status])
    .sort((a, b) => `${b.date} ${b.time || ''}`.localeCompare(`${a.date} ${a.time || ''}`)).slice(0, 6);
  const subjectTag = (item) => (subjects.length > 1 && !chosen ? itemSubject(item, studentOf(item)) : '');
  const familyInvoices = invoices.filter(isRealInvoice).sort((a, b) => String(b.date || '').localeCompare(String(a.date || ''))).slice(0, 6);
  const due = moneyDue(invoices);
  // the family's money under one child's card: say whose it is
  const dueNames = students.length > 1 ? [...new Set(invoices.filter((invoice) => isRealInvoice(invoice) && invoiceBalanceCents(invoice) > 0).map((invoice) => (studentOf(invoice)?.name || invoice.studentName || '').trim().split(/\s+/)[0]).filter(Boolean))] : [];
  const childRecords = child.records || [child];
  const childRecordIds = recordIds(child);
  const firstName = String(child.name || '').trim().split(/\s+/)[0];
  const openInvoices = () => selectTab('arved');
  const studentFor = (lesson) => studentOf(lesson) || { id: lesson.studentId, name: lesson.studentName };
  const lessonRequest = (lesson) => requestFor(state.data.requests, lesson);
  // the blue box: only while the school collects times AND this child's are not marked (or older than the poll)
  const ask = times.loading ? null : timesAsk({ announcements: asks.data, studentIds: [child.id], availability: times.data, today });
  const askBox = ask ? <TimesAskBox ask={ask} name={firstName} readOnly={Boolean(preview)} onMark={() => { selectTab('tunniplaan'); setEditTimes((count) => count + 1); }} /> : null;
  const planRows = scheduleRows(upcoming, { today, until: nextDates.at(-1) });
  const boards = <LessonBoardsCard studentIds={childRecordIds} {...(boardCopiesService ? { service: boardCopiesService } : {})} />;
  const notices = <LearnerAnnouncementsCard user={user} emptyText={wide ? 'Teateid koolilt praegu ei ole. · Объявлений пока нет.' : ''} {...(announcementService ? { service: announcementService } : {})} />;

  const panels = {
    ulevaade: <>
      {askBox}
      <div className="pd-layout">
        <div className="pd-main">
          {/* „Areng” (owner 2026-11-04): one curve of measured proficiency toward the level, mock exams marked; owner
              2026-12-09: one card with two tabs „Keeleoskus · Kõne” (the speech level from the last summary the admin sent) */}
          <ChildProgressCard key={`areng-${childKeyOf(child)}`} name={firstName} studentIds={childRecordIds} assignments={ofPerson(child, assignments)} targetLevel={targetLevelOf(child)} {...(pointsService ? { service: pointsService } : {})} {...(goalsLoader ? { loadGoals: goalsLoader } : {})} {...(wordsService ? { wordsService } : {})} {...(speechService ? { speechService } : {})} />
          {/* „Kirjandi areng” (owner OK 2026-12-21): mother-tongue learners only, only what the admin released */}
          <ParentEssayCard key={`kirjand-${childKeyOf(child)}`} records={childRecords} {...(essayService ? { service: essayService } : {})} />
          <NowLearningCard lessons={childLessons} assignments={childAssignments} today={today} />
        </div>
        <ChildCards child={child} summary={summary} upcoming={upcoming} subjects={subjects.length} onlyOneSubject={chosen} lessonRequest={lessonRequest} onReschedule={setRescheduling} readOnly={Boolean(preview)}
          due={due} dueNames={dueNames} onInvoices={openInvoices} invoicesCount={familyInvoices.length} onSchedule={() => selectTab('tunniplaan')} />
      </div>
      {/* „Teated” on a phone (the tab is computer-only): the school's announcements already answered, to read again */}
      {wide ? null : notices}
    </>,
    // phone: lessons → „Millal tund sobib?” → past lessons; computer: two columns (as in the mockup)
    tunniplaan: <div className="pd-plan-grid">
      <div className="pd-plan-grid__col pd-plan-grid__next">
        {askBox}
        <ScheduleCard rows={planRows} subjectTag={subjectTag} lessonRequest={lessonRequest} onReschedule={setRescheduling} readOnly={Boolean(preview)} />
      </div>
      <div className="pd-plan-grid__col pd-plan-grid__times">
        {/* „Millal tund sobib?” for the child (owner 2026-10-21), now with the week grid */}
        <AvailabilityCard key={`ajad-${child.id}`} studentId={child.id} studentName={child.name} user={user} mode="own" subjects={subjects} service={availabilityService} editRequest={editTimes} onSaved={times.reload} />
      </div>
      <div className="pd-plan-grid__col pd-plan-grid__past">
        {/* no lesson balance here: how many paid lessons are left is for the administrator and the accountant (owner 2026-11-02) */}
        <Card><div className="section-heading"><div><h2>Viimased tunnid<Ru>прошедшие уроки</Ru></h2></div></div>{doneLessons.length ? <div className="simple-list parent-home-done">{doneLessons.map((lesson) => <div key={lesson.id}><div><strong>{lesson.topic || (lesson.status && lesson.status !== 'Toimunud' ? 'Tund jäi vahele' : INDIVIDUAL_TOPIC)}</strong><span>{[day(lesson.date, SHORT_DAY), subjectTag(lesson), [lesson.topicLevel, lesson.topicModule].filter(Boolean).join(' · ')].filter(Boolean).join(' · ')}</span>{lesson.billingStatus === 'school_covered' ? <Badge tone="success">Tasuta (kooli kulul)</Badge> : null}{lesson.notes ? <small className="parent-home-note">{lesson.notes}</small> : null}</div><Badge tone={(LESSON_MARK[lesson.status] || LESSON_MARK.Toimunud)[1]}>{(LESSON_MARK[lesson.status] || LESSON_MARK.Toimunud)[0]}</Badge></div>)}</div> : <EmptyState title="Läbitud tunde veel ei ole" />}</Card>
      </div>
    </div>,
    areng: <>
      <ChildrenWordGrowth students={childRecords} {...(wordsService ? { service: wordsService } : {})} />
      <LessonSummariesCard studentIds={childRecordIds} {...(summaryService ? { summaryService } : {})} {...(wordsService ? { wordsService } : {})} homeworkService={homeworkRepository} />
      <MyWordsCard studentIds={childRecordIds} readOnly {...(wordsService ? { service: wordsService } : {})} />
      {/* „Tunni tahvlid” on a phone (the tab is computer-only) */}
      {wide ? null : boards}
    </>,
    // the whole family's invoices; „Tasumata arved” appears only with card payments and pays them
    arved: <>
      <OpenInvoicesCard invoices={invoices} readOnly={Boolean(preview)} {...(paymentsApi ? { api: paymentsApi } : {})} />
      <Card><div className="section-heading"><div><h2>Viimased arved<Ru>последние счета</Ru></h2></div></div>{familyInvoices.length ? <div className="simple-list parent-home-invoices">{familyInvoices.map((invoice) => {
        const open = invoiceBalanceCents(invoice);
        const overdue = isInvoiceOverdue(invoice);
        return <div key={invoice.id}><div><strong>{invoice.num ? `Arve ${invoice.num}` : 'Arve'} · {money(invoice.amountCents ?? Math.round(Number(invoice.amount || 0) * 100))}</strong><span>{[studentOf(invoice)?.name || invoice.studentName, invoice.desc, invoice.due ? `maksetähtaeg ${day(invoice.due, { day: 'numeric', month: 'short', year: 'numeric' })}` : ''].filter(Boolean).join(' · ')}</span>{open ? <small className="parent-home-note">Tasumata {money(open)}</small> : null}{preview ? null : <InvoicePdfButton invoice={invoice} {...(invoicePdfApi ? { api: invoicePdfApi } : {})} />}</div><Badge tone={!open ? 'success' : overdue ? 'danger' : 'info'}>{!open ? 'Tasutud' : overdue ? 'Tähtaeg möödas' : 'Tasumata'}</Badge></div>;
      })}</div> : <EmptyState title="Arveid ei ole" />}</Card>
    </>,
    // „Tunni tahvlid”: the lesson boards as they were at the end of each lesson, read-only
    tahvlid: boards,
    // „Teated”: the school's announcements already answered (owner 2026-10-24), to read again
    teated: notices,
  };

  return <div className="page-content pd-page">
    {hello}
    {/* „Liitu tunniga (laps)” (2026-12-22): a lesson on now comes before everything else */}
    <JoinLessonBox items={joinItems} busy={joining} error={joinError} readOnly={Boolean(preview)} onJoin={joinLesson} />
    {/* „Arve ootab tasumist” (owner 2026-11-09): unpaid invoices first, in the CRM only; invoice data, never a lesson balance */}
    <UnpaidInvoicesNotice invoices={invoices} readOnly={Boolean(preview)} onOpenInvoices={openInvoices} {...(invoicePdfApi ? { pdfApi: invoicePdfApi } : {})} {...(paymentClaims ? { claimsRepository: paymentClaims } : {})}
      nameOf={(invoice) => (students.length > 1 ? (studentOf(invoice)?.name || invoice.studentName || '').trim().split(/\s+/)[0] : '')}
      {...(paymentsApi ? { api: paymentsApi } : {})} />
    {/* the parent's own question: an administrator's preview cannot answer it (as in the student's view) */}
    <ChildSwitch people={students} value={childKeyOf(child)} onChange={(key) => { setChildKey(key); setSubject(''); }} marks={switchMarks} />
    <SubjectSwitcher subjects={subjects} value={subject} onChange={setSubject} label="Näita õppeainet" />

    <article className="pd-child" aria-label={child.name}>
      <header className="pd-child__head">
        <span className="pd-avatar" aria-hidden="true">{(firstName || '?').charAt(0).toUpperCase()}</span>
        <div>
          <h2>{child.name}</h2>
          {(child.enrollments || []).filter((item) => !chosen || itemSubject({ subject: item.subject }) === chosen).map((item) => <p key={item.id || `${item.subject}-${item.teacher}`}>{[item.subject, item.level ? `${item.level}${item.targetLevel ? ` → ${item.targetLevel}` : ''}` : '', item.teacher].filter(Boolean).join(' · ')}</p>)}
        </div>
      </header>
      {/* tabs (owner 2026-12-13): a phone shows four and scrolls sideways when they do not fit, a computer six */}
      <nav className="pd-tabs" aria-label="Lapse lehed · разделы">
        <div role="tablist">
          {visibleTabs(wide).map((item) => <button key={item.id} type="button" role="tab" id={`pd-tab-${item.id}`} aria-selected={tab === item.id} aria-controls="pd-panel" data-preview-allowed className={tab === item.id ? 'is-active' : ''} onClick={() => selectTab(item.id)}>
            <strong>{item.et}</strong><small lang="ru">{item.ru}</small>
          </button>)}
        </div>
      </nav>
      <div className="pd-panel" role="tabpanel" id="pd-panel" aria-labelledby={`pd-tab-${tab}`}>{panels[tab]}</div>
    </article>

    {rescheduling ? <RescheduleDialog lesson={rescheduling} student={studentFor(rescheduling)} user={user} role="parent"
      busy={upcoming.map((item) => ({ date: item.occurrenceDate, time: item.time, duration: item.duration }))} requests={changeRequests}
      onClose={() => setRescheduling(null)} onSent={() => { setRescheduling(null); state.reload(); }} /> : null}
  </div>;
}
