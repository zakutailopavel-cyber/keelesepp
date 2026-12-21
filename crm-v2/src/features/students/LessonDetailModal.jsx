import { useEffect, useMemo, useState } from 'react';
import { Badge, Modal, LoadingState } from '../../components/ui/index.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import { lessonSummariesService } from '../../services/firebase/lessonSummaries.js';
import { lessonMomentsService } from '../../services/firebase/lessonMoments.js';
import { studentBoardService } from '../../services/firebase/studentBoard.js';
import { studentWordsService } from '../../services/firebase/studentWords.js';
import LessonsCard from '../lesson-recording/TranscriptView.jsx';
import { dayKey, lessonTimeline } from '../lesson-recording/lessonTimeline.js';
import { displayDate } from '../finance/finance.js';
import { ROLES } from '../../utils/roles.js';
import { essayResultsService } from '../../services/firebase/essayResults.js';
import EssayEntryForm from '../essay-growth/EssayEntryForm.jsx';
import { nativeGrade } from '../essay-growth/essayScore.js';

// One lesson of the student card („Tunnid”) opened on its own: the mark, topic and notes, and everything from that day —
// homework given, the lesson summary, new words, the recording with its analysis and the board page.

const quiet = (subscribe) => {
  try { return subscribe(); } catch { return undefined; }
};

export default function LessonDetailModal({
  lesson, student, user, isAdmin = false, markLabel, onClose,
  homeworkApi = homeworkService, summaryApi = lessonSummariesService, wordsApi = studentWordsService,
  recordingApi = lessonRecordingsService, boardApi = studentBoardService, momentsApi = lessonMomentsService, essayApi = essayResultsService,
}) {
  const day = lesson.date;
  const [homework, setHomework] = useState([]);
  const [summaries, setSummaries] = useState([]);
  const [words, setWords] = useState([]);
  const [recordings, setRecordings] = useState({ loading: true, error: '', items: [] });
  const [pages, setPages] = useState([]);
  const [moments, setMoments] = useState([]);
  // „Tunni analüüs”: the course lesson's sheets for the tiles „Töölehe ülesanded” and „Tunni eesmärk” (null = not read)
  const [sheets, setSheets] = useState(null);
  // „Kirjandi areng” (owner OK 2026-12-21): staff mark this lesson's essay — mother-tongue learners (9. / 12. klass) only
  const essayGrade = user?.roles?.some((role) => role === ROLES.ADMIN || role === ROLES.TEACHER) ? nativeGrade(student) : '';
  const [essay, setEssay] = useState(false);
  const [essaySaved, setEssaySaved] = useState(false);

  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => homeworkApi.listByStudentIds([student.id])).then((items) => { if (alive) setHomework(items || []); }).catch(() => {});
    Promise.resolve().then(() => recordingApi.listForStudent({ studentId: student.id, user, isAdmin }))
      .then((items) => { if (alive) setRecordings({ loading: false, error: '', items: items || [] }); })
      .catch((error) => { if (alive) setRecordings({ loading: false, error: error.message || 'Salvestisi ei saanud laadida.', items: [] }); });
    Promise.resolve().then(() => momentsApi?.listForStudent?.({ studentId: student.id, user, isAdmin }) || [])
      .then((items) => { if (alive) setMoments(items || []); }).catch(() => {});
    if (lesson.topicLessonId && homeworkApi.listWorksheetAssignmentsByStudentIds) {
      Promise.resolve().then(() => homeworkApi.listWorksheetAssignmentsByStudentIds([student.id]))
        .then((items) => { if (alive) setSheets((items || []).filter((item) => item.lessonId === lesson.topicLessonId)); }).catch(() => {});
    }
    const stops = [
      quiet(() => summaryApi.subscribeForStudent(student.id, setSummaries, () => setSummaries([]))),
      quiet(() => wordsApi.subscribeForStudent(student.id, setWords, () => setWords([]))),
      quiet(() => boardApi.subscribePages(student.id, setPages, () => setPages([]))),
    ];
    return () => { alive = false; stops.forEach((stop) => stop?.()); };
  }, [boardApi, homeworkApi, isAdmin, lesson.topicLessonId, momentsApi, recordingApi, student.id, summaryApi, user, wordsApi]);

  const dayHomework = homework.filter((item) => (item.date || dayKey(item.createdAt)) === day);
  const daySummaries = summaries.filter((item) => dayKey(item.startedAt || item.endedAt) === day);
  const dayWords = words.filter((item) => dayKey(item.createdAt) === day);
  const timeline = useMemo(() => lessonTimeline(recordings.items, pages, moments), [moments, pages, recordings.items]);
  const rows = useMemo(() => timeline.filter((row) => row.day === day), [day, timeline]);
  // „Tunni hinnang” compares this lesson with all the learner's earlier lessons, as in the student's tab
  const history = useMemo(() => timeline.map((row) => row.recording).filter(Boolean), [timeline]);
  const nothing = !dayHomework.length && !daySummaries.length && !dayWords.length && !rows.length && !recordings.loading;

  return (
    <Modal open title={`Tund ${day || ''}${lesson.time ? ` · ${lesson.time}` : ''}`} onClose={onClose} className="lesson-detail">
      <div className="lesson-detail__body">
        <dl className="detail-list">
          <div><dt>Staatus</dt><dd><Badge tone={lesson.verified ? 'success' : 'info'}>{markLabel}</Badge>{lesson.verified && lesson.verifiedByName ? <small> · kontrollis {lesson.verifiedByName}</small> : null}</dd></div>
          <div><dt>Õpetaja</dt><dd>{lesson.teacher || student.teacher || '—'}</dd></div>
          <div><dt>Õppeaine</dt><dd>{lesson.subject || student.subject || '—'}</dd></div>
          <div><dt>Kestus</dt><dd>{lesson.duration ? `${lesson.duration} min` : '—'}</dd></div>
          <div><dt>Teema</dt><dd>{[lesson.topic, lesson.topicLevel, lesson.topicModule].filter(Boolean).join(' · ') || '—'}</dd></div>
        </dl>
        {essayGrade && lesson.id && !essay ? <section className="lesson-detail__essay">
          <button type="button" className="ka-link" onClick={() => { setEssaySaved(false); setEssay(true); }}>＋ Kirjandi tulemus</button>
          {essaySaved ? <small role="status"> Salvestatud — näha „Profiil” → „Kirjandi areng”.</small> : null}
        </section> : null}
        {essay ? <EssayEntryForm inline student={student} grade={essayGrade} lessons={[lesson]} lessonId={lesson.id} user={user}
          onSave={async (record) => { await essayApi.add(record); setEssaySaved(true); }} onClose={() => setEssay(false)} /> : null}
        {lesson.notes ? <section><h3>Märkmed</h3><p className="lesson-detail__note">{lesson.notes}</p></section> : null}
        {daySummaries.map((summary) => (
          <section key={summary.id}>
            <h3>Tunni kokkuvõte</h3>
            {summary.note ? <p className="lesson-detail__note">{summary.note}</p> : null}
            {summary.pages.length ? <p className="form-hint">Tahvlilehed: {summary.pages.map((page) => page.title || 'leht').join(', ')}</p> : null}
          </section>
        ))}
        {dayHomework.length ? (
          <section>
            <h3>Kodutöö</h3>
            <ul className="lesson-detail__list">{dayHomework.map((item) => <li key={item.id}><span>{item.task || item.title || 'Kodutöö'}</span><small>{[item.due ? `tähtaeg ${displayDate(item.due)}` : '', item.status].filter(Boolean).join(' · ')}</small></li>)}</ul>
          </section>
        ) : null}
        {dayWords.length ? (
          <section>
            <h3>Uued sõnad ({dayWords.length})</h3>
            <p className="lesson-detail__words">{dayWords.map((item) => [item.word, item.translation].filter(Boolean).join(' – ')).join(' · ')}</p>
          </section>
        ) : null}
        {rows.length || recordings.error ? <LessonsCard rows={rows} history={history} sheets={sheets} studentName={student.name || ''} studentId={student.id} loading={false} error={recordings.error} inline isAdmin={isAdmin} level={student.level || ''} /> : null}
        {recordings.loading ? <LoadingState inline className="form-hint" label="Laen tunni materjale…" /> : null}
        {nothing ? <p className="form-hint">Selle päeva kohta pole kodutööd, kokkuvõtet, sõnu ega salvestist.</p> : null}
      </div>
    </Modal>
  );
}
