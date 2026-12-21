import { ArrowRight, Copy } from 'lucide-react';
import SpeechGrowthBlock from '../lesson-recording/SpeechGrowthBlock.jsx';
import { useMemo, useState } from 'react';
import { Button, Card, LoadingState, Modal } from '../../components/ui/index.js';
import { useAsyncData } from '../../hooks/useAsyncData.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import { libraryService } from '../../services/firebase/library.js';
import { petsService } from '../../services/firebase/pets.js';
import { presenceService } from '../../services/firebase/presence.js';
import { practiceErrorsService } from '../../services/firebase/practiceErrors.js';
import { studentWordsService } from '../../services/firebase/studentWords.js';
import { extractCourseItems } from '../practice/engine/extract.js';
import { practiceCourseFor } from '../practice/studentPractice.js';
import { COURSE_LOADERS } from '../worksheet-generator/admin/course/courseLoaders.js';
import { describeAutoErrors } from '../worksheet-studio/engine/errorText.js';
import { REVIEW_KIND, TAG_LABEL, courseSegments, evidenceLine, shortDate, speakingFromSpeech, trendOf } from './kokkuvoteView.js';
import { buildStudentSummary } from './studentSummary.js';
import { buildBrainSummary } from './brainSummary.js';
import { forSubject, itemsOfSubject, studentForSubject, summarySubject } from './kokkuvoteSubject.js';
import BrainBlock from './BrainBlock.jsx';
import DifficultyTrendCard from './DifficultyTrendCard.jsx';
import { withStaffMarks } from '../calendar/lessonDifficulty.js';
import { lessonStaffMarksService } from '../../services/firebase/lessonStaffMarks.js';
import StudentPictureCard from '../learner/StudentPictureCard.jsx';
import { studentPicture } from '../learner/studentPicture.js';
import { occurrencesForDates, shiftDate, toIsoDate } from '../calendar/calendarView.js';
import ProfiilTop from '../learner/ProfiilTop.jsx';
import { subjectsOf } from './subjects.js';
import { keeleprofiilView } from '../learner/keeleprofiilView.js';
import GoalsBlock from '../learner/GoalsBlock.jsx';
import HandoverBlock from '../learner/HandoverBlock.jsx';
import { handoverCardsService } from '../../services/firebase/handoverCards.js';
import { addGoal } from '../learner/goalPractice.js';
import { newObservation } from '../learner/observationModel.js';
import { ruleForFix } from '../grammar-rules/ruleForFix.js';
import { ruleById } from '../grammar-rules/rules.js';
import { learnerObservationsService } from '../../services/firebase/learnerObservations.js';
import { learnerVocabWheelService } from '../../services/firebase/learnerVocabWheel.js';
import VocabWheelBlock from '../learner/VocabWheelBlock.jsx';
import FluencyBlock from '../learner/FluencyBlock.jsx';
import { useVocabWheel } from '../learner/useVocabWheel.js';
import { nextSectorLine, vocabWheelView } from '../learner/vocabWheel.js';
import './kokkuvote.css';

// the same reads the card already makes („Areng”, „Õpilase pilt”, „Õpilase hinnang”); nothing is written.
// recordings: a teacher gets only their own (listForStudent filters by teacherUid unless isAdmin).
const kokkuvoteRepository = {
  assignments: (studentId) => homeworkService.listWorksheetAssignmentsByStudentIds([studentId]),
  recordings: ({ studentId, user, isAdmin }) => lessonRecordingsService.listForStudent({ studentId, user, isAdmin }),
  stats: (studentId) => petsService.lessonStatsForStudents([studentId]),
  words: (studentId) => studentWordsService.listForStudent(studentId),
  presence: (studentId) => presenceService.forStudent(studentId),
  // „Mis oli raske?” of his lessons: staff-only marks, never on the lesson record (services/firebase/lessonStaffMarks.js)
  marks: (studentId) => lessonStaffMarksService.listForStudent(studentId),
  // „Vea ring” (practice/engine/errorLoop.js): the errors his teachers confirmed — shown on the skill page Rääkimine
  loops: (studentId) => practiceErrorsService.listForStudent(studentId),
  curriculum: () => libraryService.listCurriculum(),
  // Harjuta course items of his course; buildStudentSummary keeps only the lessons already held (coveredPool).
  // The course file loads only when this tab opens.
  courseItems: async (course) => (course && COURSE_LOADERS[course] ? extractCourseItems(course, (await COURSE_LOADERS[course]()).MODULES) : []),
};

/**
 * „Kokkuvõte” (owner 2026-12-08, mockup docs/review/kokkuvote-mockup-2026-12.html): ONLY renders buildStudentSummary().
 * `lessons` = the card's lessons of the chosen subject (a teacher's are already only their own); `keep` = the card's
 * filter of a teacher's own works on a shared child.
 */
// the calendar weeks looked ahead for the next lesson and the next check
const AHEAD_DAYS = 42;

export default function KokkuvoteTab({ student: card, lessons: cardLessons = [], schedule: cardSchedule = [], subject: chosenSubject = '', user, isAdmin = false, keep = null, homeworkApi, recordingApi, repository = kokkuvoteRepository, now, observationsApi = learnerObservationsService, goalWordsApi = null, vocabWheelApi = learnerVocabWheelService, handoverApi = handoverCardsService, afterNext = null }) {
  const studentId = card?.id;
  // one subject at a time (kontrollija 2026-12-09, B3): the chosen one, or the main one of a card with several
  const subject = summarySubject(card, chosenSubject);
  const student = useMemo(() => studentForSubject(card, subject), [card, subject]);
  const lessons = useMemo(() => (subject && !chosenSubject ? itemsOfSubject(cardLessons, subject, card) : cardLessons), [cardLessons, subject, chosenSubject, card]);
  const schedule = useMemo(() => (subject && !chosenSubject ? itemsOfSubject(cardSchedule, subject, card) : cardSchedule), [cardSchedule, subject, chosenSubject, card]);
  const course = practiceCourseFor(student, lessons);
  // the card gives a new `lessons` array on every render: the reads depend only on the learner, the user and the course
  const state = useAsyncData(async () => {
    const settle = (fn) => Promise.resolve().then(fn).catch(() => null);
    const listAssignments = homeworkApi?.listWorksheetAssignmentsByStudentIds ? () => homeworkApi.listWorksheetAssignmentsByStudentIds([studentId]) : () => repository.assignments(studentId);
    const listRecordings = recordingApi?.listForStudent ? () => recordingApi.listForStudent({ studentId, user, isAdmin }) : () => repository.recordings({ studentId, user, isAdmin });
    const [assignments, recordings, stats, words, presence, curriculum, items, marks, loops] = await Promise.all([
      settle(listAssignments), settle(listRecordings), settle(() => repository.stats(studentId)), settle(() => repository.words(studentId)),
      settle(() => repository.presence?.(studentId)), settle(() => repository.curriculum?.()), settle(() => repository.courseItems?.(course)),
      settle(() => repository.marks?.(studentId)), settle(() => repository.loops?.(studentId)),
    ]);
    return {
      assignments: assignments || [], recordings: recordings || [], stats: stats || [], words: words || [], marks: marks || [], loops: loops || [],
      practice: presence?.practice || null, hasAccount: typeof presence?.hasAccount === 'boolean' ? presence.hasAccount : null, curriculum: curriculum || [], items: items || [],
      partial: [assignments, recordings, stats, words].some((item) => item === null),
      loadedAt: Date.now(),
    };
  }, [homeworkApi, isAdmin, recordingApi, repository, studentId, course, user?.uid]);

  const view = useMemo(() => {
    if (!state.data) return null;
    const kept = keep ? state.data.assignments.filter(keep) : state.data.assignments;
    const { assignments, recordings, words, practice } = forSubject({ subject, student: card, lessons, assignments: kept, recordings: state.data.recordings, words: state.data.words, practice: state.data.practice, curriculum: state.data.curriculum });
    // Harjuta activity = practice.learnDays (every finished step, word or sentence); practice.days is only the old
    // „Minu vead” days (progress.js) — kontrollija 2026-12-09, B1
    const harjuta = { stats: state.data.stats, words, grammar: practice?.grammar || null, days: practice?.learnDays || [], items: state.data.items };
    const at = now ?? state.data.loadedAt;
    const summary = buildStudentSummary({ student, lessons, assignments, recordings, harjuta, course: { curriculum: state.data.curriculum }, now: at, describe: describeAutoErrors });
    const evidence = summary.noData ? '' : evidenceLine({ lessons, assignments, recordings, harjutaDays: harjuta.days, now: at });
    // „Rääkimine” without worksheet data → the „Kõne tase” level, admins only (the same rule as „Kõne areng” below)
    const criteria = isAdmin ? speakingFromSpeech(summary.criteria, recordings, at) : summary.criteria;
    // „Õpilase aju” (owner OK 2026-12-09): the card's own calendar occurrences ahead; the speech level only for admins
    const today = toIsoDate(new Date(at));
    const occurrences = Array.isArray(schedule) && schedule.length ? occurrencesForDates(schedule, Array.from({ length: AHEAD_DAYS }, (_, i) => shiftDate(today, i))) : [];
    const brain = buildBrainSummary({ summary, student, lessons, assignments, recordings, words, practice, curriculum: state.data.curriculum, occurrences, isAdmin, hasAccount: state.data.hasAccount ?? null, now: at });
    // „Õpilase pilt” (owner OK 2026-12-11): staff only — this tab is shown to admins and teachers, never to families
    const picture = studentPicture({ recordings, lessons, assignments, practice, student, hasAccount: state.data.hasAccount ?? null, now: at });
    // „Profiil” (owner OK 2026-12-16): one level (Keeleprofiil, Estonian L2 only) + skill tiles on top of this tab
    const profile = (subject || subjectsOf(card)[0] || '') === 'Eesti keel' ? { data: { assignments, recordings, words, practice, loops: state.data.loops }, view: keeleprofiilView({ assignments, recordings, words, practice, now: at }), now: at } : null;
    return { summary: criteria === summary.criteria ? summary : { ...summary, criteria }, evidence, brain, recordings, picture, profile, harjutaGrammar: practice?.grammar || null };
  }, [state.data, keep, student, card, subject, lessons, schedule, now, isAdmin]);

  // „Sõnavararatas” (owner OK 2026-12-18): the stored wheel; its next sector is also one line in „Enne tundi”
  const wheelDoc = useVocabWheel(studentId, vocabWheelApi);
  // „Üleandmiskaart” (owner OK 2026-12-18): the learner's substitute lessons in the weeks ahead
  const loadedAt = state.data?.loadedAt;
  const ahead = useMemo(() => {
    const at = now ?? loadedAt;
    if (!Array.isArray(schedule) || !schedule.length || !at) return [];
    const start = toIsoDate(new Date(at));
    return occurrencesForDates(schedule.filter((e) => e && e.substituteFor), Array.from({ length: AHEAD_DAYS }, (_, i) => shiftDate(start, i)));
  }, [schedule, now, loadedAt]);
  if (!studentId) return null;
  if (!view) {
    if (state.error) return <Card><p className="form-hint">Andmeid ei saanud laadida. <button type="button" className="ls-link" onClick={state.reload}>Proovi uuesti</button></p></Card>;
    return <Card><LoadingState label="Koostan kokkuvõtet…" /></Card>;
  }
  // „Kõne areng” (owner OK 2026-12-09): admins only (pilot), from the recordings read above
  // + „Kõne tase” with the card's course target
  const growth = isAdmin ? <SpeechGrowthBlock recordings={view.recordings} studentName={student?.name || ''} studentId={studentId} reviewService={recordingApi || null} student={student} now={now ?? state.data.loadedAt} /> : null;
  // a card with several subjects and „all” chosen: say which subject the summary is about
  const subjectNote = subject && !chosenSubject ? `Kokkuvõte: ${subject}. Teise aine kokkuvõtte jaoks vali aine üleval.` : '';
  const picture = <StudentPictureCard picture={view.picture} studentName={student?.name || ''} recordings={view.recordings} reviewService={recordingApi || lessonRecordingsService} now={now ?? state.data.loadedAt} />;
  // „＋ Eesmärgiks” on a skill page's mistake → a goal (pedagogy pilot P2): the rule of a sheet group, else of the fix
  const onGoal = observationsApi ? (e, skill) => {
    const ruleId = String(e.key || '').startsWith('rule:') ? e.key.slice(5) : (e.correct ? ruleForFix(e.said, e.correct)?.id || '' : '');
    return addGoal(observationsApi, newObservation({ studentId, skill, said: e.said, correct: e.correct || '', ruleId, ruleTitle: ruleById(ruleId)?.title || '',
      context: e.sheet ? `Tööleht „${e.sheet}”` : e.date ? `Tund ${String(e.date).slice(0, 10)}` : '', source: e.sheetId ? 'sheet' : 'recording',
      recordingId: e.lessonId || '', help: 'wrong', goal: true, user: user || {}, now: Date.now() }), { user: user || {}, ...(goalWordsApi ? { wordsService: goalWordsApi } : {}) });
  } : null;
  const vocabLine = wheelDoc ? nextSectorLine(vocabWheelView(wheelDoc, now ?? state.data?.loadedAt)) : '';
  // „Profiil” order (owner OK 2026-12-18, mockup 5): 1 „Järgmine tund” (goals to check + the wheel's next topic +
  // the handover card) — this replaces the „Enne tundi” button; 2 „Kus ta on” (level + skill tiles); 3 what he says
  // himself (wheel folded to one line, fluency); next steps, difficulties and the rest under „Rohkem”.
  // `afterNext` („Kirjandi areng”, mother-tongue learners, 2026-12-21) comes right after „Järgmine tund”: the next
  // lesson first, then the essays; without the Profiil top it opens the tab.
  const top = view.profile ? <>
    <section className="pf-next" aria-label="Järgmine tund">
      <div className="pf-next__head"><h2>Järgmine tund</h2><span>mida kontrollida ja mida tundi tuua</span></div>
      <div className="pf-next__grid">
        <GoalsBlock studentId={studentId} studentName={student?.name || ''} service={observationsApi} assignments={view.profile.data.assignments} words={view.profile.data.words} {...(goalWordsApi ? { wordsService: goalWordsApi } : {})} now={now ?? state.data.loadedAt} />
        <div className="pf-next__aside">
          {vocabLine ? <div className="pf-next__tile"><span className="pf-next__eyebrow">Too tundi · sõnad</span><p>{vocabLine}</p></div> : null}
          <HandoverBlock studentId={studentId} occurrences={ahead} service={handoverApi} observationsService={observationsApi} now={now ?? state.data.loadedAt} />
        </div>
      </div>
    </section>
    {afterNext}
    <ProfiilTop view={view.profile.view} data={view.profile.data} now={view.profile.now} reviewService={recordingApi || lessonRecordingsService} name={student?.name || ''} onGoal={onGoal} />
    <details className="pf-wheel-fold">
      <summary>Sõnavararatas — kaart kuuldust, kõik teemad</summary>
      <VocabWheelBlock doc={wheelDoc} level={student?.level || ''} now={now ?? state.data.loadedAt} observationsApi={observationsApi} studentId={studentId} user={user} isAdmin={isAdmin} />
    </details>
    {/* „Kõne sujuvus” (owner 2026-12-18): from the recordings read above; numbers for the admin only */}
    <FluencyBlock recordings={view.recordings} level={student?.level || ''} isAdmin={isAdmin} now={now ?? state.data.loadedAt} />
  </> : null;
  return <>{top ? null : afterNext}<KokkuvoteView summary={view.summary} evidence={view.evidence} partial={state.data.partial} growth={growth} brain={view.brain} subjectNote={subjectNote} picture={picture} top={top} vocabLine={vocabLine}
    difficulties={<DifficultyTrendCard lessons={withStaffMarks(lessons, state.data.marks)} grammar={view.harjutaGrammar} recordings={view.recordings} studentId={studentId} />} /></>;
}

const copyText = async (text) => { try { await globalThis.navigator.clipboard.writeText(text); return true; } catch { return false; } };

// the layout of the approved mockup; `summary` = buildStudentSummary() as is
// `top` („Profiil”, owner OK 2026-12-16): the level + skill tiles; then the next steps, and everything else (criteria,
// picture, typical errors, lessons, course path, speech growth) folds under „Rohkem”. Without `top` the old layout.
export function KokkuvoteView({ summary, evidence = '', partial = false, growth = null, brain = null, subjectNote = '', picture = null, difficulties = null, top = null, vocabLine = '' }) {
  const [open, setOpen] = useState('');
  const [allCriteria, setAllCriteria] = useState(false);
  const [copied, setCopied] = useState('');
  const { verdict, criteria, mistakes, lessons, course, review, beforeLesson, parentText } = summary;
  const segments = courseSegments(course);
  // the 8 rows: under the five lamps (opened by a lamp), or in the grid when there is no brain (tests of the old view)
  const criteriaCard = (
    <Card className="kokkuvote-card">
      <h2>Suured kriteeriumid</h2><p className="kokkuvote-card__kicker">tase · muutus viimase kuuga</p>
      {criteria.map((c) => {
        const trend = trendOf(c.speech ? c.speech.trend : c.trend);
        if (c.speech) {
          return (
            <div key={c.key} className="kokkuvote-crit" title={c.speech.basis}>
              <span className="kokkuvote-crit__label">{c.label}</span>
              <span className="kokkuvote-crit__speech"><strong>{c.speech.text}</strong> · {c.speech.note}</span>
              <span className={`kokkuvote-crit__trend is-${trend.tone || 'none'}`}>{trend.text}</span>
            </div>
          );
        }
        return (
          <div key={c.key} className={`kokkuvote-crit${c.noData ? ' is-empty' : ''}`} title={c.basis || undefined}>
            <span className="kokkuvote-crit__label">{c.label}</span>
            {c.noData ? <span className="kokkuvote-crit__none">andmeid pole</span> : <>
              <span className="kokkuvote-bar" aria-hidden="true"><i style={{ width: `${Math.max(0, Math.min(100, c.pct))}%` }} /></span>
              <strong className="kokkuvote-crit__pct">{c.pct}%</strong>
              <span className={`kokkuvote-crit__trend is-${trend.tone || 'none'}`}>{trend.text}</span>
            </>}
          </div>
        );
      })}
    </Card>
  );
  const grid = (
      <div className="kokkuvote__grid">
        {brain ? null : criteriaCard}

        <Card className="kokkuvote-card">
          <h2>Tüüpvead</h2><p className="kokkuvote-card__kicker">korduvad viimastes tundides</p>
          {mistakes.length ? mistakes.map((m) => (
            <div key={m.key} className="kokkuvote-err">
              <div><span>{m.label}</span>{m.example ? <span className="kokkuvote-err__ex">„{m.example.wrong}” → {m.example.right}</span> : null}</div>
              <strong>{m.count}×</strong>
            </div>
          )) : <p className="kokkuvote-card__empty">andmeid pole</p>}
          <p className="kokkuvote-card__foot">Allikas: vead töölehtedel ja salvestatud tundide analüüs.</p>
        </Card>

        <Card className="kokkuvote-card">
          <h2>Viimased tunnid</h2><p className="kokkuvote-card__kicker">üks rida tunni kohta</p>
          {lessons.length ? lessons.map((l) => (
            <div key={`${l.date}-${l.lessonId}`} className="kokkuvote-les">
              <span className="kokkuvote-les__date">{shortDate(l.date)}</span>
              <span>{l.title}{l.note ? <span className="kokkuvote-les__note">{l.note}</span> : null}</span>
              <span className={`kokkuvote-tag${l.tag ? ` is-${l.tag === 'hästi' ? 'good' : l.tag === 'kordame' ? 'again' : 'absent'}` : ''}`}>{TAG_LABEL[l.tag] || '—'}</span>
            </div>
          )) : <p className="kokkuvote-card__empty">andmeid pole</p>}
        </Card>

        <Card className="kokkuvote-card">
          <h2>Kursuse tee</h2><p className="kokkuvote-card__kicker">{course.noData ? 'kursus' : `${course.courseTitle} · ${course.modulesTotal} moodulit`}</p>
          {course.noData ? <p className="kokkuvote-card__empty">andmeid pole</p> : <>
            <div className="kokkuvote-path" aria-label={`${course.modulesDone} moodulit ${course.modulesTotal}-st läbi`}>{segments.map((s, index) => <i key={index} className={s ? `is-${s}` : ''} />)}</div>
            <p className="kokkuvote-card__foot">
              {course.modulesDone} {course.modulesDone === 1 ? 'moodul' : 'moodulit'} läbi
              {course.currentModule ? <> · käib „{course.currentModule.title}”</> : null}
              {course.mismatch ? <> · kursus tundide järgi{course.cardCourse ? ` (kaardil ${course.cardCourse})` : ''}</> : null}
              {course.sideModules?.length ? <> · lisamoodulid: {course.sideModules.map((m) => `${m.title} ${m.done}/${m.total}`).join(', ')}</> : null}
              {course.lastModuleCheck ? <> · {course.lastModuleCheck.title || 'mooduli kontroll'}: {course.lastModuleCheck.pct}%{course.lastModuleCheck.grade ? ` (hinne ${course.lastModuleCheck.grade})` : ''}</> : <> · mooduli kontrolli pole veel</>}
            </p>
          </>}
          <h2 className="kokkuvote-card__second">Korda Harjutas</h2>
          {review.length ? <ul className="kokkuvote-review">{review.map((r) => <li key={`${r.kind}:${r.id}`}>{r.label} <span>· {REVIEW_KIND[r.kind] || r.kind}</span></li>)}</ul> : <p className="kokkuvote-card__empty">andmeid pole</p>}
          <p className="kokkuvote-card__foot">Ainult juba toimunud tundidest, mitte ette.</p>
        </Card>
      </div>
  );
  const modals = (
    <>
      <Modal open={open === 'before'} title="Enne tundi" className="kokkuvote-modal" onClose={() => setOpen('')}>
        <p className="kokkuvote-before__sentence">{beforeLesson.sentence}</p>
        {vocabLine ? <p className="kokkuvote-before__vocab">{vocabLine}</p> : null}
        <h3>Kaks viga</h3>
        {beforeLesson.twoMistakes.length ? <ul>{beforeLesson.twoMistakes.map((line) => <li key={line}>{line}</li>)}</ul> : <p className="kokkuvote-card__empty">andmeid pole</p>}
        <h3>Korda</h3>
        {beforeLesson.review.length ? <ul>{beforeLesson.review.map((line) => <li key={line}>{line}</li>)}</ul> : <p className="kokkuvote-card__empty">andmeid pole</p>}
      </Modal>

      <Modal open={open === 'parent'} title="Vanema aruanne" className="kokkuvote-modal" onClose={() => setOpen('')}
        footer={<Button variant="primary" onClick={async () => setCopied(await copyText(parentText) ? 'Kopeeritud.' : 'Kopeerimine ei õnnestunud — vali tekst ja kopeeri käsitsi.')}><Copy size={16} /> Kopeeri tekst</Button>}>
        <p className="kokkuvote-parent__text">{parentText}</p>
        <p className="form-hint">Midagi ei saadeta automaatselt: kopeeri tekst ja saada see ise lapsevanemale.</p>
        {copied ? <p className="form-hint" role="status">{copied}</p> : null}
      </Modal>
    </>
  );
  const actions = (
    <div className="kokkuvote__actions">
      <Button variant="secondary" onClick={() => { setCopied(''); setOpen('parent'); }}>Vanema aruanne</Button>
      <Button variant="primary" onClick={() => setOpen('before')}>Enne tundi <ArrowRight size={16} /></Button>
    </div>
  );
  if (top) {
    return (
      <section className="kokkuvote" aria-label="Õpilase profiil">
        {subjectNote ? <p className="form-hint kokkuvote__partial">{subjectNote}</p> : null}
        <div className="kokkuvote__actions"><Button variant="secondary" onClick={() => { setCopied(''); setOpen('parent'); }}>Vanema aruanne</Button></div>
        {top}
        {partial ? <p className="form-hint kokkuvote__partial">Osa andmeid jäi laadimata — pilt põhineb sellel, mis laadis.</p> : null}
        <details className="pf-rest">
          <summary>Rohkem: järgmised sammud, raskused, viis kriteeriumi, tüüpvead, viimased tunnid, kursuse tee</summary>
          {brain ? <BrainBlock brain={brain} evidence={evidence} hero={false} lamps={false} /> : null}
          {difficulties}
          {picture}
          {brain ? <BrainBlock brain={brain} evidence={evidence} criteria={criteriaCard} open={allCriteria} onToggle={() => setAllCriteria((v) => !v)} steps={false} /> : null}
          {grid}
          {growth}
        </details>
        {modals}
      </section>
    );
  }
  return (
    <section className="kokkuvote" aria-label="Õpilase kokkuvõte">
      {picture}
      {actions}

      {subjectNote ? <p className="form-hint kokkuvote__partial">{subjectNote}</p> : null}
      {/* „Raskused · viimased 8 tundi” (owner 2026-12-13): the teacher's „Mis oli raske?” marks; nothing until one is made */}
      {difficulties}
      {brain ? <BrainBlock brain={brain} evidence={evidence} criteria={criteriaCard} open={allCriteria} onToggle={() => setAllCriteria((v) => !v)} /> : (
      <div className={`kokkuvote-verdict is-${verdict.tone || 'none'}`}>
        <div className="kokkuvote-verdict__main">
          <p className="kokkuvote-verdict__big">{verdict.sentence}</p>
          {evidence ? <p className="kokkuvote-verdict__evidence">{evidence}</p> : null}
        </div>
        {verdict.nextStep ? <div className="kokkuvote-verdict__next"><b>Järgmine samm</b>{verdict.nextStep}</div> : null}
      </div>
      )}
      {partial ? <p className="form-hint kokkuvote__partial">Osa andmeid jäi laadimata — kokkuvõte põhineb sellel, mis laadis.</p> : null}

      {grid}

      {growth}
      {modals}
    </section>
  );
}
