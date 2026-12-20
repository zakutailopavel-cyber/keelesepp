import { askConfirm } from '../../components/ui/ConfirmHost.jsx';
/* global fetch, setTimeout, clearTimeout */
import { CheckCircle2, Clock3, Send, Star } from 'lucide-react';
import { useCallback, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { AuthContext } from '../../app/AuthContext.jsx';
import { studentWordsService } from '../../services/firebase/studentWords.js';
import { browserOffline, isOfflineError, SAVE_OFFLINE_MESSAGE, SUBMIT_OFFLINE_MESSAGE } from '../../services/firebase/offlineWrite.js';
import { cleanAnswers, clearLocalAnswers, saveLocalAnswers, startAnswers } from './localAnswers.js';
import { isLockedKey, withoutBlockAnswers } from './liveBlockOps.js';
import { liveBlockMarks, useLiveReadAloud } from './liveBlockMarks.jsx';
import { errorCards } from './engine/errorCards.js';
import { copyWithMark, markLabel, OWNER, watermarkStyle } from './contentMark.js';
import { Badge, Button, Modal, Select } from '../../components/ui/index.js';
import Sheet from './engine/Sheet.jsx';
import { answerProgress, checkDocument } from './engine/registry.js';
import { effectiveScore } from './engine/storedScore.js';
import GoalEvidence from './GoalEvidence.jsx';
import { BOARD_LIVE_SHEET_SCALE, useFitScale } from './useFitScale.js';
import BoardSheetLabel from './BoardSheetLabel.jsx';
import { SheetFlowContext, useFlowKeyboard, useScreenFlow } from './sheetFlow.js';
import { petCelebrate, petQuiet } from '../pet/petEvents.js';
import './engine/sheet.css';
import './worksheetStudio.css';
import './engine/sheetFlow.css';
import SheetAnnotations from './SheetAnnotations.jsx';
import { useWordLookup } from './WordLookup.jsx';
import { rightAnswers, shownResults, stepView } from './engine/liveLesson.js';
import { blockAnswerKey } from './engine/answerKey.js';
import BlockKeyPanel from './BlockKeyPanel.jsx';
import MistakesPanel from './MistakesPanel.jsx';
import { mistakesOf } from './engine/mistakes.js';
import AnswerFontMenu from './AnswerFontMenu.jsx';
import { announcePractice } from '../practice/events.js';
import { START_KEY, examLockBlock, formatClock, partScore } from './engine/examMode.js';
import { clockPlace, hasWritingTask, sheetTasks, suggestedMinutes } from './engine/timeLog.js';
import { useTimeTracking } from './useTimeTracking.js';
import { TimeTrackerClock, TimeTrackerLock, TimeTrackerStart } from './TimeTracker.jsx';
import { WrittenStyleContext } from './engine/writtenStyle.jsx';
import { useSecondsLeft } from './engine/blocks/harno.jsx';
import { useLearnerSheetLanguage } from './useLearnerSheetLanguage.js';
import { selfStudyDoc, staffView } from './engine/roleCards.js';

// A teacher's read-only look at a sheet: a click on a task opens its answers under it (never for a learner).
function useTeacherKey(doc, enabled) {
  const [keyId, setKeyId] = useState('');
  const notes = useMemo(() => {
    const task = enabled && keyId ? blockAnswerKey(doc, keyId) : null;
    // floats next to the task (FloatingNote): the sheet keeps its layout
    return task ? { [keyId]: { label: `Vastused: ülesanne ${task.num}`, ownClose: true, onClose: () => setKeyId(''), content: <BlockKeyPanel task={task} onClose={() => setKeyId('')} /> } } : null;
  }, [doc, keyId, enabled]);
  const onPick = enabled ? (blockId) => setKeyId((current) => (current === blockId ? '' : blockId)) : undefined;
  return { notes, onPick };
}

// Local recordings (blob: URLs) must be uploaded before the answers are stored.
async function persistRecordings({ doc, answers, assignment, repository }) {
  const next = { ...answers };
  for (const block of doc.blocks.filter((b) => b.type === 'speaking')) {
    const key = `${block.id}:audioUrl`;
    const url = next[key];
    if (typeof url !== 'string' || !url.startsWith('blob:')) continue;
    const blob = await (await fetch(url)).blob();
    const saved = await repository.uploadRecording({ studentId: assignment.studentId, assignmentId: assignment.id, blockId: block.id, blob });
    next[key] = saved.url;
  }
  Object.keys(next).filter((k) => k.endsWith(':error')).forEach((k) => { delete next[k]; });
  return next;
}

// The one thin line that stays on top of the column: how far she is and whether her work is safe.
// current: { n, of } while the written-work clock runs — the number then names the task she is on, the same as the
// clock's „Ülesanne n / of” (TimeTracker.jsx, engine/timeLog.js); the blue track still fills by the answered tasks
export function FlowBar({ answered, total, state = 'idle', time = '', saved = false, tools = null, current = null }) {
  const offline = globalThis.navigator?.onLine === false;
  const text = state === 'failed' ? (offline ? 'Võrku pole · salvestan, kui võrk tuleb' : 'Ei salvestunud · proovin uuesti') : state === 'saving' ? 'Salvestan…' : saved || state === 'saved' ? `Salvestatud${time ? ` ${time}` : ''}` : '';
  return (
    <div className="ws-flow-bar">
      {current ? <b aria-label={`Ülesanne ${current.n}, kokku ${current.of}`}>{current.n}/{current.of}</b> : <b aria-label={`Vastatud ${answered}, kokku ${total}`}>{answered}/{total}</b>}
      <span className="ws-flow-track" aria-hidden="true"><i style={{ width: `${total ? Math.round((answered / total) * 100) : 0}%` }} /></span>
      <span className={`ws-flow-save is-${state}`} role={state === 'failed' ? 'alert' : undefined}>{text}</span>
      {tools}
    </div>
  );
}

// The exam part's clock over the sheet (exam mode, engine/examMode.js): sticky, red in the last 5 minutes
export function ExamClockBar({ left, preview = false, over = false }) {
  const low = typeof left === 'number' && left <= 300;
  return (
    <div className={`ws-exam-clock ${low ? 'is-low' : ''} ${over ? 'is-over' : ''}`} role="timer" aria-live={low ? 'polite' : 'off'}>
      <Clock3 size={16} aria-hidden="true" />
      <span>{over ? 'Aeg on läbi' : <>Aega jäänud <b>{formatClock(left ?? 0)}</b></>}</span>
      {preview ? <small>eelvaade: õpetajale leht ei lukustu</small> : null}
    </div>
  );
}

// the part's points in the result (35 items → 20 p, 65 → 40 p; engine/examMode.js partScore)
const decimal = (n) => String(n).replace('.', ',');
export function PartPoints({ part }) {
  const [, share] = part.rule?.levels?.[0] || [];
  return (
    <span className="ws-part-points">
      <b>{part.part || 'Osa'}: {decimal(part.points)} / {part.max} punkti</b> ({part.correct}/{part.items} õiget)
      {share ? ` · B1-taseme tunnistuseks on vaja vähemalt ${Math.round(share * 100)} % kogu eksami punktidest ja ükski osa ei tohi olla 0 punkti.` : ''}
    </span>
  );
}

// Student player for a structured worksheet (assignment.worksheetDoc): the same sheet, the same design,
// the answers kept on the assignment. Teachers open it read-only and see the marks and the per-goal result.

const AUTOSAVE_EVERY_MS = 600;
const AUTOSAVE_MIN_DELAY_MS = 150;
// a save that failed is tried again by itself while the sheet is open
const AUTOSAVE_RETRY_MS = 5000;

// `submitLabel` / `checkSubmit` (the „Saada link” page /leht/<token>): its own button text, and a check before handing
// in that returns a message to show instead (e.g. the child's name is missing)
export default function DocWorksheetPlayer({ assignment, repository, readOnly = false, onClose, onSubmitted, inline = false, board = false, wordService, submitLabel = 'Esita tööleht', checkSubmit }) {
  const authUser = useContext(AuthContext)?.user || null;
  const isStudent = Boolean(authUser?.roles?.includes('student'));
  // the text of a listening task: staff open it always; the learner (also a guest of the room) after checking it, or when
  // the teacher shows it in the lesson (transcript.js)
  const isStaff = !isStudent && Boolean(authUser?.roles?.some((role) => role === 'admin' || role === 'teacher'));
  // A shared link's page (/l/<token>, /leht/<token>) gives the learner's copy of the sheet (`learnerCopy`, engine/
  // learnerSheet.js): it has no answers, so the server checks the hand-in and sends the marks (`serverCheck`) and, when
  // the sheet allows it, the full sheet to look back at (`reviewDoc`). The player then shows those, never its own check.
  // Staff opening a learner's copy (a V7 sheet with a pair task, engine/roleCards.js) read the full sheet and the roles
  // from the staff-only key doc: they see both cards, the key and the marks, and set each pair task's card.
  const [staffKey, setStaffKey] = useState(null);
  const staffKeyRef = useRef(null);
  const serverMode = Boolean(assignment.learnerCopy) && !staffKey;
  const [serverCheck, setServerCheck] = useState(serverMode ? assignment.serverCheck || null : null);
  const [fullSheet, setFullSheet] = useState(!serverMode || Boolean(assignment.reviewDoc));
  // the teacher may correct a task during the live lesson: the sheet follows the assignment document
  const [doc, setDoc] = useState((serverMode && assignment.reviewDoc) || assignment.worksheetDoc);
  // the device copy of the answers (localAnswers.js) when it is newer than the stored ones: saved again below
  const [start] = useState(() => startAnswers(assignment, { readOnly }));
  const [answers, setAnswers] = useState(start.answers);
  const [submitted, setSubmitted] = useState(assignment.status === 'done');
  // an old stored score that counted unanswered or unmatched tasks as wrong is shown checked again (storedScore.js)
  const [score, setScore] = useState(() => (serverMode ? assignment.serverCheck?.score || assignment.score || null : effectiveScore({ score: assignment.score, worksheetDoc: assignment.worksheetDoc, answers: assignment.answers, status: assignment.status }).score));
  const [saving, setSaving] = useState(false);
  const [savingDraft, setSavingDraft] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);
  const [error, setError] = useState('');
  const [difficulty, setDifficulty] = useState(assignment.selfAssessment?.difficulty || '');
  const [comment, setComment] = useState(assignment.selfAssessment?.comment || '');
  const [assessmentSaved, setAssessmentSaved] = useState(Boolean(assignment.selfAssessment));
  const canvasRef = useRef(null);
  const [fitRef, fitted] = useFitScale();
  // the column of a phone or tablet instead of a shrunken A4 page (sheetFlow.js). On the board the host decides: the
  // teacher's drawings lie on the A4 page, the reading page on a phone is the column.
  const hostFlow = useContext(SheetFlowContext);
  const screenFlow = useScreenFlow(!board && hostFlow === null);
  const flow = hostFlow ?? (board ? false : screenFlow);
  const scale = board ? BOARD_LIVE_SHEET_SCALE : fitted;
  const zoomStyle = flow ? undefined : { zoom: scale };
  const setCanvas = useCallback((node) => { canvasRef.current = node; fitRef(node); }, [fitRef]);

  // Exam mode (an exam part header with `lock`, engine/examMode.js): the learner starts the part's clock (or her first
  // answer does); the start is kept with the answers, so a reload goes on counting; at 0 the sheet locks and is handed
  // in. Staff previewing the sheet and a read-only look see no lock. In the live lesson (on the board) the part is not
  // timed at all (owner 2026-12-07): a start kept from the lesson locked and handed in the same sheet as homework the
  // moment the learner opened it at home — the clock runs only when she does the part on her own.
  const lockBlock = useMemo(() => examLockBlock(doc), [doc]);
  const lockOn = Boolean(lockBlock) && !readOnly && !isStaff && !board;
  const startKey = lockBlock ? `${lockBlock.id}:${START_KEY}` : '';
  const startedAt = lockBlock ? Number(answers[startKey]) || 0 : 0;
  const secondsLeft = useSecondsLeft(lockBlock && startedAt && !submitted ? startedAt + Number(lockBlock.data.minutes) * 60000 : 0);
  const timeUp = lockOn && secondsLeft === 0;
  const review = submitted || readOnly || timeUp;
  // a teacher opening the learner's sheet read-only clicks a task to see its answers; a parent opening the child's
  // sheet read-only never gets the key (staff only)
  const teacherKey = useTeacherKey(doc, readOnly && isStaff);
  const checked = useMemo(() => (!submitted ? null : serverMode ? serverCheck : checkDocument(doc, answers)), [doc, answers, submitted, serverMode, serverCheck]);
  const progress = useMemo(() => answerProgress(doc, answers), [doc, answers]);
  // after hand-in the learner (and a parent) sees her mistakes with the right answer and why (engine/mistakes.js);
  // a teacher reading the sheet has the key on a click instead
  // (a learner's copy without the full sheet back — a check lesson, an exam — has marks only: no right answers to show)
  const mistakes = useMemo(() => (checked && fullSheet && !(readOnly && isStaff) ? mistakesOf(doc, answers, checked.results) : null), [checked, fullSheet, readOnly, isStaff, doc, answers]);

  const [focusId, setFocusId] = useState(assignment.liveFocus?.blockId || '');
  // „Näita suurelt mõlemale” (the teacher's block menu): the board zooms to the pointed task instead of only showing it
  const [focusBig, setFocusBig] = useState(Boolean(assignment.liveFocus?.big));
  // more of the teacher's block menu (liveBlockMarks.jsx): „Fookus siia” dims the other tasks, a locked task takes no
  // answers, the teacher's note sits next to its task, „Loe ette” reads a task aloud on this device
  const [liveMore, setLiveMore] = useState(() => ({ spot: Boolean(assignment.liveFocus?.spot), locked: assignment.liveLocked || [], notes: assignment.liveNotes || null }));
  const readAloud = useLiveReadAloud(assignment.liveRead);
  // „Tühjenda vastused”: the teacher cleared a task's answers; this copy drops them too (else autosave brings them back)
  const clearedAt = useRef(assignment.liveCleared?.at || '');
  const [teacherMarks, setTeacherMarks] = useState(assignment.annotations || []);
  // live lesson: the teacher opens tasks one by one and shows the right answers of a task
  const [liveStep, setLiveStep] = useState(assignment.liveStep || null);
  const [liveShown, setLiveShown] = useState(assignment.liveShown || []);
  const [liveTranscripts, setLiveTranscripts] = useState(assignment.liveTranscripts || []);
  const [autosaved, setAutosaved] = useState('');
  // what the student is told about her work: saving, saved, or not saved (the autosave used to fail silently)
  const [saveState, setSaveState] = useState('idle');
  const [retry, setRetry] = useState(0);
  useFlowKeyboard(flow && !review);
  // a restored device copy counts as the learner's own edit: autosaved, never replaced by the older stored answers
  const edited = useRef(start.restored);
  // the submit was finished once (a late write after a timeout and a retry both report success)
  const finished = useRef(false);

  // double-click a word: forms + translation, and the word goes into the learner's own word list
  const words = useWordLookup({ studentId: assignment.studentId, enabled: !readOnly, ...(wordService ? { service: wordService } : {}) });
  // in exam mode the first answer (or a play of a recording) starts the part's clock if the learner did not press start
  const setAnswer = (key, value) => {
    // the part's start button does nothing in the live lesson (see lockOn)
    if (board && startKey && key === startKey) return;
    // the teacher locked this task („Lukusta vastamiseks”)
    if (isLockedKey(key, liveMore.locked)) return;
    edited.current = true;
    setAnswers((a) => ({ ...a, [key]: value, ...(lockOn && startKey && !a[startKey] && key !== startKey ? { [startKey]: Date.now() } : {}) }));
    setDraftSaved(false); setSaveState('saving');
  };

  // Ajaarvestus (docs/AJAARVESTUS.md): a learner's own sheet with a written task, at home (not in the live lesson, not
  // a guest of a link). The log is a bookkeeping value with the answers: it never starts the exam clock.
  const setMeta = useCallback((key, value) => { edited.current = true; setAnswers((a) => ({ ...a, [key]: value })); }, []);
  const trackOn = isStudent && !review && !board && !inline && hasWritingTask(doc);
  const tracking = useTimeTracking({ enabled: trackOn, answers, setMeta, canvasRef, doc });
  const trackTasks = useMemo(() => (trackOn ? sheetTasks(doc) : []), [trackOn, doc]);
  const trackMinutes = useMemo(() => (trackOn ? suggestedMinutes(doc) : 0), [trackOn, doc]);
  // „Ajakiri” (variant B, owner 2026-12-10; engine/writtenStyle.jsx): written tasks on a learner's own sheet; not in the
  // live lesson, not on the e-exam (it copies EIS), never for staff — the teacher's views and print keep their look
  const writtenOn = isStudent && !board && !inline && !lockBlock && !doc?.meta?.exam && hasWritingTask(doc);
  const writtenSaved = saveState === 'saving' ? 'Salvestan…' : saveState === 'failed' ? '' : draftSaved || saveState === 'saved' || autosaved ? `Salvestatud${autosaved ? ` ${autosaved}` : ''}` : '';
  const writtenStyle = useMemo(() => (writtenOn ? { saved: writtenSaved } : null), [writtenOn, writtenSaved]);
  const doneTasks = useMemo(() => new Set(trackTasks.filter((t) => String(answers[`${t.id}:text`] || '').trim()).map((t) => t.id)), [trackTasks, answers]);

  // the cabinet pet stays silent while a worksheet is open; it celebrates after the student is back
  useEffect(() => {
    petQuiet(true);
    return () => petQuiet(false);
  }, []);

  // Autosave (also what the teacher sees live). Local recordings are uploaded only on Salvesta / Esita.
  // A throttle, not a debounce: while the student types, the teacher sees the text about every 0.6 s instead of only after
  // a pause (owner, 2026-10-10). Firestore takes ~1 sustained write per second per document, short bursts are fine.
  const lastAutosave = useRef(0);
  // set while Esita runs: an autosave timer firing then would write status 'in_progress' over the submitted work
  const submitting = useRef(false);
  const lastSaveRun = useRef(0);
  const retryTimer = useRef(null);
  // the sheet was submitted elsewhere (another device, an old tab) or a late write landed: show the submitted work and
  // stop autosaving (Fable review U5)
  // (a ref: the autosave and the subscription below do not restart when the teacher corrects the sheet)
  const adopt = useRef(() => {});
  // the server's check of a hand-in (shared links): its marks and score, and the full sheet when it came along
  const adoptServerCheck = useCallback((stored) => {
    setServerCheck(stored?.check || null);
    setScore(stored?.check?.score || stored?.score || null);
    if (stored?.reviewDoc?.blocks) { setDoc(stored.reviewDoc); setFullSheet(true); }
  }, []);
  useLayoutEffect(() => {
    adopt.current = (stored) => {
      clearLocalAnswers(assignment.id);
      if (stored.answers && typeof stored.answers === 'object') setAnswers(stored.answers);
      if (serverMode) adoptServerCheck(stored);
      else setScore(effectiveScore({ score: stored.score, worksheetDoc: doc, answers: stored.answers, status: 'done' }).score);
      setSubmitted(true);
    };
  }, [assignment.id, doc, serverMode, adoptServerCheck]);
  // every change is kept on the device too, so no network never loses the work
  useEffect(() => {
    if (!review && edited.current) saveLocalAnswers(assignment.id, answers);
  }, [answers, review, assignment.id]);
  useEffect(() => {
    if (review || !edited.current) return undefined;
    const wait = Math.max(AUTOSAVE_MIN_DELAY_MS, AUTOSAVE_EVERY_MS - (Date.now() - lastAutosave.current));
    const run = (lastSaveRun.current += 1);
    const timer = setTimeout(() => {
      if (submitting.current) return;
      lastAutosave.current = Date.now();
      const clean = cleanAnswers(answers);
      repository.saveWorksheetDraft({ assignmentId: assignment.id, answers: clean })
        .then((saved) => {
          if (saved?.skipped && saved.status === 'done') { if (!submitting.current) adopt.current(saved); return; }
          setAutosaved(new Date().toLocaleTimeString('et-EE', { hour: '2-digit', minute: '2-digit' })); setSaveState((state) => (lastSaveRun.current === run ? 'saved' : state)); })
        .catch(() => { setAutosaved(''); if (lastSaveRun.current === run) { setSaveState('failed'); retryTimer.current = setTimeout(() => setRetry((n) => n + 1), AUTOSAVE_RETRY_MS); } });
    }, wait);
    return () => { clearTimeout(timer); clearTimeout(retryTimer.current); };
  }, [answers, review, repository, assignment.id, retry]);

  const staffCopy = Boolean(assignment.learnerCopy) && isStaff && typeof repository.getAssignmentKey === 'function';
  useEffect(() => {
    if (!staffCopy) return undefined;
    let live = true;
    repository.getAssignmentKey(assignment.id).then((key) => {
      const view = live ? staffView(assignment, key) : null;
      if (!view) return;
      staffKeyRef.current = key;
      setStaffKey({ seed: key.seed, roles: view.roles });
      setDoc(view.doc);
      setAnswers(view.answers);
      setFullSheet(true);
    }).catch(() => {});
    return () => { live = false; };
  // (once per opened assignment: the key does not change while it is open, the roles are kept here)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [staffCopy, repository, assignment.id]);
  const [roleBusy, setRoleBusy] = useState(false);
  const setRole = useCallback(async (blockId, role) => {
    setRoleBusy(true); setError('');
    try {
      const next = await repository.setAssignmentRole({ assignmentId: assignment.id, blockId, role });
      setStaffKey((key) => ({ ...key, roles: next.roles }));
    } catch (roleError) { setError(roleError.message || 'Rolli muutmine ebaõnnestus.'); }
    finally { setRoleBusy(false); }
  }, [repository, assignment.id]);

  // Live lesson: follow the task the teacher points at.
  useEffect(() => {
    if (typeof repository.subscribeWorksheetAssignment !== 'function') return undefined;
    return repository.subscribeWorksheetAssignment(assignment.id, (next) => {
      // (staff looking at a learner's copy keep the full sheet of the key doc)
      if (next.worksheetDoc?.blocks && !staffKeyRef.current) setDoc(next.worksheetDoc);
      // submitted from another device or an old tab: this copy shows the submitted work and stops autosaving (U5)
      if (!review && next.status === 'done') adopt.current(next);
      // opened from an older copy (a list loaded before the last autosave): start from the stored answers, never
      // autosave the old, emptier ones over them; once the student types, her own answers lead
      if (!review && !edited.current && next.answers && typeof next.answers === 'object') setAnswers(next.answers);
      if (!review) { setFocusId(next.liveFocus?.blockId || ''); setFocusBig(Boolean(next.liveFocus?.big)); }
      setLiveMore({ spot: Boolean(next.liveFocus?.spot), locked: next.liveLocked || [], notes: next.liveNotes || null });
      if (!review) readAloud(next.liveRead, next.worksheetDoc);
      const cleared = next.liveCleared;
      if (!review && cleared?.at && cleared.at !== clearedAt.current) {
        clearedAt.current = cleared.at;
        setAnswers((current) => withoutBlockAnswers(current, cleared.blockIds || []));
      }
      setTeacherMarks(next.annotations || []);
      setLiveStep(next.liveStep || null);
      setLiveShown(next.liveShown || []);
      setLiveTranscripts(next.liveTranscripts || []);
    }, () => {});
  }, [review, repository, assignment.id, readAloud]);
  useEffect(() => {
    if (!focusId) return;
    const el = canvasRef.current?.querySelector(`.ws-page [data-block="${focusId}"]`);
    // on the board the board moves to the task (scrolling would shift the sheet inside it, see StudentBoard)
    if (el && board && !flow) el.dispatchEvent(new globalThis.CustomEvent(focusBig ? 'ws-zoom' : 'ws-reveal', { bubbles: true }));
    else if (el && typeof el.scrollIntoView === 'function') el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, [focusId, focusBig, board, flow]);

  // „Õpi ise”: the sheet in the learner's translation language (useLearnerSheetLanguage.js); other sheets as stored
  const languageDoc = useLearnerSheetLanguage(doc, assignment);
  // „Õpi ise” with a pair task: card A first, both cards once her own answer is written (roleCards.js)
  const selfStudy = assignment.source === 'self_study' && !isStaff;
  const shownDoc = useMemo(() => (selfStudy ? selfStudyDoc(languageDoc, answers) : languageDoc), [selfStudy, languageDoc, answers]);
  const stepped = useMemo(() => (review ? { doc: shownDoc, hidden: 0 } : stepView(shownDoc, liveStep)), [shownDoc, liveStep, review]);
  const shownMarks = useMemo(() => (review ? {} : shownResults(doc, answers, liveShown)), [doc, answers, liveShown, review]);
  const answerNotes = useMemo(() => {
    if (review || !liveShown.length) return null;
    return Object.fromEntries(doc.blocks.filter((b) => liveShown.includes(b.id)).map((b) => {
      const list = rightAnswers(b);
      // next to the task, not inside it (owner 2026-11-04: the answers covered half of the task and moved it)
      const content = list.length ? <span className="ws-live-answers"><b>Õiged vastused:</b> {list.map((a, i) => <span key={i}>{i + 1}) {a}</span>)}</span> : <span className="ws-live-answers">Õpetaja vaatab selle ülesande koos sinuga üle.</span>;
      return [b.id, { label: 'Õiged vastused', chip: 'Õiged vastused', content }];
    }));
  }, [doc, liveShown, review]);

  const marks = useMemo(() => (review ? null : liveBlockMarks({ doc, focusId, ...liveMore })), [review, doc, focusId, liveMore]);

  const roles = useMemo(() => (staffKey && typeof repository.setAssignmentRole === 'function' && !submitted ? { value: staffKey.roles, set: setRole, busy: roleBusy } : null), [staffKey, repository, submitted, setRole, roleBusy]);
  const transcripts = useMemo(() => ({ role: isStaff ? 'staff' : 'student', submitted, revealed: liveTranscripts, answersShown: liveShown, roles }), [isStaff, submitted, liveTranscripts, liveShown, roles]);

  const saveDraft = async () => {
    setSavingDraft(true); setError('');
    try {
      // no network: say so at once (the answers are on this device), do not wait for the upload or the write
      if (browserOffline()) throw new Error(SAVE_OFFLINE_MESSAGE);
      const stored = await persistRecordings({ doc, answers: tracking.withLog(answers), assignment, repository });
      const saved = await repository.saveWorksheetDraft({ assignmentId: assignment.id, answers: stored });
      if (saved?.skipped && saved.status === 'done') { adopt.current(saved); onSubmitted?.(); return; }
      setAnswers(stored); setDraftSaved(true); setSaveState('saved'); onSubmitted?.();
    } catch (saveError) { setError(saveError.message || 'Töölehe salvestamine ebaõnnestus.'); }
    finally { setSavingDraft(false); }
  };

  // What a successful submit does, once: also when the write lands only after the timeout and a retry succeeds too.
  const finishSubmit = ({ stored, result, errorLog, saved }) => {
    if (finished.current) return;
    finished.current = true;
    clearLocalAnswers(assignment.id);
    // already submitted (a second device, or the first try landed late): show what is stored, no second celebration
    if (saved?.alreadyDone) { adopt.current(saved); onSubmitted?.(); return; }
    if (isStudent && !readOnly) announcePractice({ kind: 'worksheet' }); // the day streak (Fable U2)
    // the student's wrong sentences come back as his review cards („Minu vead”, „Päeva 5 minutit”)
    if (isStudent && !readOnly) {
      // (a learner's copy has no answers: the cards come from the full sheet, or not at all)
      const cardDoc = serverMode ? saved?.reviewDoc : doc;
      const cards = cardDoc ? errorCards(cardDoc, errorLog) : [];
      if (cards.length) Promise.resolve().then(() => (wordService || studentWordsService).addSheetErrors?.({ studentId: assignment.studentId, cards, user: authUser })).catch(() => {});
    }
    // (the server gives the answers back in the full sheet's own form when the full sheet comes with them)
    setAnswers(serverMode && saved?.answers && typeof saved.answers === 'object' ? saved.answers : stored);
    if (serverMode) adoptServerCheck(saved); else setScore(result.score);
    setSubmitted(true); setError(''); onSubmitted?.();
    const goals = Object.entries(result.perGoal || {}).filter(([id, g]) => id !== '_none' && g.total > 0 && g.ok === g.total).length;
    petCelebrate({ xp: 15 + goals * 5, goals });
  };

  // `auto`: the exam part's time is over — handed in as it is, without asking
  const submit = async ({ auto = false } = {}) => {
    const blocked = auto ? '' : checkSubmit?.();
    if (blocked) { setError(blocked); return; }
    if (!auto && progress.answered < progress.total && !(await askConfirm(`Vastatud ${progress.answered}/${progress.total}. Kas esitad töölehe ikkagi?`))) return;
    setSaving(true); setError(''); submitting.current = true;
    try {
      // no network: say so at once (the answers are on this device), do not wait for the upload or the write
      if (browserOffline()) throw new Error(SUBMIT_OFFLINE_MESSAGE);
      const stored = await persistRecordings({ doc, answers: tracking.withLog(answers), assignment, repository });
      // a learner's copy is checked on the server (it has no answers to check against here)
      const result = serverMode ? { score: null, perGoal: {}, results: {} } : checkDocument(doc, stored);
      const errorLog = Object.entries(result.results).filter(([, v]) => v === 'bad').slice(0, 20)
        .map(([key]) => ({ key, answer: String(stored[key] ?? '') }));
      try {
        const saved = await repository.submitWorksheet({ assignmentId: assignment.id, answers: stored, score: result.score, errorLog, learnerCopy: serverMode });
        finishSubmit({ stored, result: serverMode ? { ...result, perGoal: saved?.check?.perGoal || {} } : result, errorLog: serverMode ? saved?.errorLog || [] : errorLog, saved });
      } catch (writeError) {
        // the write timed out but may still land: then the sheet is submitted after all
        if (isOfflineError(writeError) && writeError.pending) writeError.pending.then((saved) => finishSubmit({ stored, result, errorLog, saved })).catch(() => {});
        throw writeError;
      }
    } catch (submitError) { submitting.current = false; setError(submitError.message || 'Töölehe esitamine ebaõnnestus.'); }
    finally { setSaving(false); }
  };

  // the exam part's time is over: hand in once (a failed hand-in leaves the „Esita” button, the answers stay locked)
  const handedIn = useRef(false);
  useEffect(() => {
    if (!timeUp || submitted || handedIn.current) return;
    handedIn.current = true;
    submit({ auto: true });
  // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the time runs out
  }, [timeUp, submitted]);

  const saveAssessment = async () => {
    setSaving(true); setError('');
    try { await repository.saveSelfAssessment({ assignmentId: assignment.id, difficulty, comment }); setAssessmentSaved(true); onSubmitted?.(); }
    catch (assessmentError) { setError(assessmentError.message || 'Tagasiside salvestamine ebaõnnestus.'); }
    finally { setSaving(false); }
  };

  const footer = timeUp && !submitted
    ? <><span className="worksheet-progress">Aeg on läbi · vastuseid enam muuta ei saa</span><Button loading={saving} onClick={() => submit({ auto: true })}><Send size={17} /> {submitLabel}</Button></>
    : !review
    ? <>{flow ? null : <span className="worksheet-progress">{progress.answered}/{progress.total} vastust{saveState === 'failed' ? ' · ei salvestunud, proovin uuesti' : draftSaved ? ' · Salvestatud' : autosaved ? ` · automaatselt salvestatud ${autosaved}` : ''}</span>}<Button variant="secondary" loading={savingDraft} onClick={saveDraft}>Salvesta</Button>{onClose && !flow ? <Button variant="secondary" onClick={onClose}>Sulge</Button> : null}<Button loading={saving} onClick={submit}><Send size={17} /> {submitLabel}</Button></>
    : onClose ? <>{flow ? <AnswerFontMenu className="is-up" /> : null}<Button variant="secondary" onClick={onClose}>Sulge</Button></> : null;
  // „Kiri” (AnswerFontMenu): in the header on a page, in the thin top bar of a phone's column (its header is hidden)
  // the exam part's clock, always in sight (sticky); a teacher's preview shows it without the lock
  const clockOn = Boolean(lockBlock) && !readOnly && !submitted && !board && Boolean(startedAt);
  const examClock = clockOn ? <ExamClockBar left={secondsLeft} preview={isStaff} over={timeUp} /> : null;
  const trackPlace = trackOn && tracking.started ? clockPlace(tracking.clock, trackTasks) : null;
  const flowBar = flow && !review ? <FlowBar answered={progress.answered} total={progress.total} current={trackPlace} state={saveState} time={autosaved} saved={draftSaved} tools={<>{examClock}<AnswerFontMenu /></>} /> : null;
  const timeTracker = !trackOn ? null : tracking.started
    ? <TimeTrackerClock clock={tracking.clock} tasks={trackTasks} minutes={trackMinutes} pasteNote={tracking.pasteNote} done={doneTasks} />
    : <TimeTrackerStart tasks={trackTasks} minutes={trackMinutes} onStart={tracking.start} />;
  const part = useMemo(() => (!submitted || !score ? null : serverMode ? serverCheck?.part || null : partScore(doc, answers)), [submitted, score, doc, answers, serverMode, serverCheck]);

  // whose screen: a student's sheet carries his name as a faint watermark and on copied text (staff see none)
  const mark = markLabel(useContext(AuthContext)?.user);
  const onCopy = (event) => {
    if (!mark || !event.clipboardData) return;
    const text = String(globalThis.getSelection?.() || '');
    if (!text) return;
    event.clipboardData.setData('text/plain', copyWithMark(text, mark));
    event.preventDefault();
  };
  const markLine = mark ? <p className="ws-mark-line">© {OWNER} · ainult isiklikuks õppimiseks · {mark.split(' · ©')[0]}</p> : null;
  const body = (
    <article className={`worksheet-player ws-studio ws-doc-player ${inline ? 'is-inline' : ''} ${mark ? 'is-marked' : ''} ${flow ? 'ws-narrow' : ''} ${writtenOn ? 'ws-written-b' : ''}`} style={watermarkStyle(mark)} onCopy={onCopy}>
      {flowBar}
      {flow ? null : examClock}
      <header><div><span className="eyebrow">{assignment.subject || 'Õppetöö'} · {assignment.level || doc.meta?.level || 'Tööleht'}</span><p>{assignment.topic || assignment.note || doc.meta?.canDo || 'Õpetaja määratud tööleht'}</p></div><div className="ws-player-tools"><AnswerFontMenu />{submitted ? <Badge tone="success">Esitatud</Badge> : readOnly ? <Badge tone="neutral">Ainult vaatamiseks</Badge> : <Badge tone="info">Täitmisel</Badge>}</div></header>
      {assignment.note ? <div className="worksheet-note"><strong>Õpetaja märkus</strong><p>{assignment.note}</p></div> : null}
      {submitted && score ? <div className="worksheet-result"><CheckCircle2 size={24} /><div><strong>{score.pct}% · {score.correct}/{score.total} õiget{mistakes?.points ? ` · ${mistakes.points.got}/${mistakes.points.max} punkti` : ''}</strong><span>{score.pct >= 80 ? 'Suurepärane töö!' : score.pct >= 50 ? 'Tubli! Vaata vead üle.' : 'Harjuta veel ja küsi õpetajalt abi.'}</span>{part ? <PartPoints part={part} /> : null}</div></div> : null}
      {timeUp && !submitted ? <div className="worksheet-readonly ws-exam-over" role="alert"><Clock3 size={19} /><p>Aeg on läbi. Vastused on lukus{saving ? ' ja esitatakse…' : '.'}</p></div> : null}
      {error ? <div className="action-error" role="alert">{error}<button onClick={() => setError('')}>×</button></div> : null}
      {readOnly && !submitted ? <div className="worksheet-readonly"><Clock3 size={19} /><p>Õpilane ei ole seda töölehte veel esitanud.</p></div> : null}
      {stepped.hidden > 0 ? <div className="ws-live-wait" role="status"><Clock3 size={17} aria-hidden="true" /> Õpetaja avab ülesandeid ükshaaval. Järgmine tuleb peagi.</div> : null}
      {timeTracker}
      <div className="st-canvas" ref={setCanvas} onDoubleClick={words.onDoubleClick} onPointerUp={words.onPointerUp}>
        <SheetAnnotations annotations={teacherMarks}>
        <div className="st-zoom" style={zoomStyle}>
          <WrittenStyleContext.Provider value={writtenStyle}>
          <Sheet flow={flow} doc={stepped.doc} mode={review ? 'review' : 'interactive'} answers={answers} setAnswer={review ? undefined : setAnswer} results={checked?.results || shownMarks} focusId={review ? '' : focusId} blockPopovers={answerNotes || teacherKey.notes} onPick={teacherKey.onPick} transcripts={transcripts} blockClasses={marks?.classes || null} blockBadges={marks?.badges || null} />
          </WrittenStyleContext.Provider>
        </div>
        </SheetAnnotations>
      </div>
      {trackOn && tracking.started ? <TimeTrackerLock /> : null}
      <MistakesPanel mistakes={mistakes} />
      {checked ? <GoalEvidence doc={doc} evidence={checked} learner /> : null}
      {words.popup}
      {markLine}
      {submitted && !readOnly ? <section className="worksheet-assessment"><div><Star size={21} /><div><strong>Kuidas tööleht tundus?</strong><span>Tagasiside aitab õpetajal järgmisi ülesandeid kohandada.</span></div></div>{assessmentSaved ? <p><CheckCircle2 size={17} /> Tagasiside salvestatud. Aitäh!</p> : <><Select id="worksheet-difficulty" label="Raskusaste" value={difficulty} onChange={(event) => setDifficulty(event.target.value)}><option value="">Vali</option><option value="1">Väga lihtne</option><option value="2">Lihtne</option><option value="3">Paras</option><option value="4">Raske</option><option value="5">Väga raske</option></Select><label className="textarea-field"><span>Kommentaar</span><textarea rows="3" value={comment} onChange={(event) => setComment(event.target.value)} placeholder="Mis oli raske või jäi arusaamatuks?" /></label><Button loading={saving} disabled={!difficulty} onClick={saveAssessment}>Saada tagasiside</Button></>}</section> : null}
    </article>
  );
  // on the board: the sheet first and nothing above it, so it lies exactly like the teacher's copy; the rest below
  if (board) {
    const sheetFirst = <article className={`worksheet-player ws-studio ws-doc-player is-inline is-board ${mark ? 'is-marked' : ''} ${flow ? 'ws-narrow' : ''}`} style={watermarkStyle(mark)} onCopy={onCopy}>
      {flowBar}
      {/* over the sheet, not above it (the sheet lies exactly like the teacher's copy): the student sees why tasks are missing */}
      {stepped.hidden > 0 ? <div className="ws-live-wait is-over" role="status"><Clock3 size={17} aria-hidden="true" /> Õpetaja avab ülesandeid ükshaaval. Järgmine tuleb peagi.</div> : null}
      <BoardSheetLabel title={assignment.title || doc.meta?.title} />
      <div className="st-canvas" ref={setCanvas} onDoubleClick={words.onDoubleClick} onPointerUp={words.onPointerUp}>
        <SheetAnnotations annotations={teacherMarks}>
        <div className="st-zoom" style={zoomStyle}>
          {/* the live lesson sheet (engine/liveSheet.js): one continuous page, no A4 footer / logo, pair tasks without recorder */}
          <Sheet flow={flow} doc={stepped.doc} mode={review ? 'review' : 'interactive'} answers={answers} setAnswer={review ? undefined : setAnswer} results={checked?.results || shownMarks} focusId={review ? '' : focusId} blockPopovers={answerNotes || teacherKey.notes} onPick={teacherKey.onPick} transcripts={transcripts} blockClasses={marks?.classes || null} blockBadges={marks?.badges || null} live="student" />
        </div>
        </SheetAnnotations>
      </div>
      {error ? <div className="action-error" role="alert">{error}<button onClick={() => setError('')}>×</button></div> : null}
      {submitted && score ? <div className="worksheet-result"><CheckCircle2 size={24} /><div><strong>{score.pct}% · {score.correct}/{score.total} õiget</strong></div></div> : null}
      {checked ? <GoalEvidence doc={doc} evidence={checked} learner /> : null}
      {words.popup}
      {markLine}
    </article>;
    // on the board the font menu sits with the buttons under the sheet
    return <section className="ws-inline-player is-board" aria-label={assignment.title}>{sheetFirst}{footer || !flow ? <div className="ws-inline-footer">{flow ? null : <AnswerFontMenu className="is-up" />}{footer}</div> : null}</section>;
  }
  // inline: inside the Live Classroom room, next to video and board (no dialog)
  if (inline) return <section className="ws-inline-player" aria-label={assignment.title}><h3>{assignment.title}</h3>{body}{footer ? <div className="ws-inline-footer">{footer}</div> : null}</section>;
  return <Modal open title={assignment.title} onClose={onClose} className={`modal--worksheet modal--worksheet-doc ${flow ? 'modal--sheet-flow' : ''}`} footer={footer}>{body}</Modal>;
}

const STAFF_TRANSCRIPTS = { role: 'staff' };
const SUBMITTED_TRANSCRIPTS = { role: 'student', submitted: true };

// Teacher review inside the homework submission dialog: the sheet with the learner's answers and marks.
// annotations: teacher marks on the sheet (SheetAnnotations); editable for staff.
// answerKey: staff only — a click on a task shows its answers under it.
// explain: the learner's own look at a checked sheet — her mistakes with the right answer and why (MistakesPanel)
export function DocWorksheetSubmissionPreview({ worksheetDoc, answers = {}, annotations = [], editable = false, onAnnotationsChange, answerKey = false, explain = false }) {
  const [fitRef, scale] = useFitScale();
  const teacherKey = useTeacherKey(worksheetDoc, answerKey);
  const checked = useMemo(() => checkDocument(worksheetDoc, answers), [worksheetDoc, answers]);
  return <div className="ws-studio ws-doc-player">
    <div className="ws-review-tools">{editable ? <p className="sa-hint">Vali ülesandes tekst või klõpsa õpilase vastusel, et lisada viga või märkus.{answerKey ? ' Klõps ülesandel näitab selle õigeid vastuseid (ainult sulle).' : ''}</p> : null}<AnswerFontMenu /></div>
    <div className="st-canvas" ref={fitRef}>
      <SheetAnnotations annotations={annotations} editable={editable} onChange={onAnnotationsChange} analysis={editable ? { level: worksheetDoc?.meta?.level || 'A2' } : null}>
        <div className="st-zoom" style={{ zoom: scale }}>
          <Sheet doc={worksheetDoc} mode="review" answers={answers} results={checked.results} blockPopovers={teacherKey.notes} onPick={teacherKey.onPick} transcripts={answerKey ? STAFF_TRANSCRIPTS : SUBMITTED_TRANSCRIPTS} />
        </div>
      </SheetAnnotations>
    </div>
    {explain ? <MistakesPanel mistakes={mistakesOf(worksheetDoc, answers, checked.results)} /> : null}
    <GoalEvidence doc={worksheetDoc} evidence={checked} learner />
  </div>;
}
