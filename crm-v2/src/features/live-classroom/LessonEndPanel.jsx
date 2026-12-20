import { useEffect, useState } from 'react';
import { homeworkService as defaultHomework } from '../../services/firebase/homework.js';
import { lessonSummariesService } from '../../services/firebase/lessonSummaries.js';
import { lessonCopiesService } from '../../services/firebase/studentBoard.js';
import { pagesToCopy } from '../board/lessonBoards.js';
import { studentWordsService } from '../../services/firebase/studentWords.js';
import { lessonWordsOf } from '../vocabulary/wordsModel.js';
import { saveLessonHandoff, unfinishedSheets } from './lessonHandoff.js';
import { localDay, lessonLinkFor, looseLessonKey } from './lessonLink.js';
import { calendarStatusOf, markLabel } from './roomAttendance.js';
import '../vocabulary/vocabulary.css';
import LessonNoteField from '../calendar/LessonNoteField.jsx';
import RoomGoals from '../learner/RoomGoals.jsx';
import { isLessonNoteReady } from '../calendar/lessonNote.js';
import { DifficultyChips } from '../calendar/MarkAssistParts.jsx';
import { localDate } from '../../utils/localDate.js';

const inWeek = () => localDate(new Date(Date.now() + 7 * 24 * 60 * 60 * 1000));

/**
 * Live Classroom „Lõpeta tund” (teacher): the lesson summary the student and parents get — the board pages used in the
 * lesson, its new words and homework (read live) and an optional note. Worksheets not finished in the lesson become
 * homework with one click. When the room was started from a calendar lesson, the calendar then marks that lesson held
 * („Toimunud”) with the note and the worksheets' curriculum topic (lessonHandoff.js). `attendance`: the student's mark
 * from the room's „Tunniplaan” (Kohal / Hilines → „Toimunud”, Puudub → „Puudus (ei teatanud)”), handed over the same way.
 */
export default function LessonEndPanel({
  invitation, user, subject = '', startedAt = '', pages = [], sheets = [], ending = false, onEnd,
  lessonKey: linkedKey, saveHandoff = saveLessonHandoff, attendance = null,
  summaryService = lessonSummariesService, wordsService = studentWordsService, homeworkService = defaultHomework,
  boardCopies = lessonCopiesService, goalsService = null, columns = null,
}) {
  const [note, setNote] = useState('');
  const [words, setWords] = useState([]);
  const [homework, setHomework] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // the calendar lesson the room was started from; without one the lesson is added to the calendar afterwards
  const [linked] = useState(() => linkedKey ?? lessonLinkFor(invitation.id));
  const lessonKey = linked || looseLessonKey(invitation.studentId, localDay(Date.now()));
  const [markHeld, setMarkHeld] = useState(true);
  // „Tunni tahvlid”: a read-only copy of the lesson's board pages stays in the student's (and parents') area
  const copyPages = pagesToCopy(pages);
  const [keepBoard, setKeepBoard] = useState(true);
  const [giving, setGiving] = useState('');
  // „Lõpeta” tapped while a held mark still lacks its note (owner 2026-12-13)
  const [noteTried, setNoteTried] = useState(false);
  // „Mis oli raske?” (owner 2026-12-13): goes to the calendar's mark with the note
  const [hard, setHard] = useState([]);
  useEffect(() => {
    try {
      // the lesson's words as „Sõnad” shows them: linked to the lesson + the student's own ones added during it
      const since = Date.parse(startedAt) ? new Date(Date.parse(startedAt) - 2 * 60 * 1000).toISOString() : '';
      return wordsService.subscribeForStudent(invitation.studentId, (items) => setWords(lessonWordsOf(items, { invitationId: invitation.id, since })), () => {});
    } catch { return undefined; }
  }, [invitation.id, invitation.studentId, wordsService, startedAt]);
  useEffect(() => {
    let alive = true;
    Promise.resolve().then(() => homeworkService.listForLesson?.({ studentId: invitation.studentId, invitationId: invitation.id }) || [])
      // keep what was given here while the list was loading
      .then((items) => { if (alive) setHomework((current) => [...items, ...current.filter((item) => !items.some((loaded) => loaded.id === item.id))]); }).catch(() => {});
    return () => { alive = false; };
  }, [homeworkService, invitation.id, invitation.studentId]);

  // an unfinished worksheet of the lesson → homework „Lõpeta tööleht” due in a week (the sheet keeps its answers)
  const given = new Set(homework.map((item) => item.worksheetAssignmentId).filter(Boolean));
  const giveSheet = async (sheet) => {
    setGiving(sheet.id); setError('');
    try {
      const item = await homeworkService.createFromLesson({ invitation, user, task: `Lõpeta tööleht „${sheet.title}”`, due: inWeek(), worksheet: { id: sheet.id, title: sheet.title } });
      setHomework((current) => [...current, item]);
    } catch (next) {
      setError(next?.message || 'Kodutööd ei saanud lisada.');
    } finally {
      setGiving('');
    }
  };

  // the board copy of the lesson (lessonBoards.js); ending twice finds the same copy
  const copyBoard = () => boardCopies.save({ studentId: invitation.studentId, sourceRoot: 'whiteboards', sourceId: invitation.studentId, pages: copyPages, lessonKey: invitation.id, user });
  const copying = keepBoard && copyPages.length > 0 && Boolean(boardCopies?.save);
  const finish = async (withSummary) => {
    setError('');
    const status = calendarStatusOf(attendance);
    // the calendar marks this lesson held with the note: then the note is required (owner 2026-12-13, lessonNote.js)
    if (markHeld && status !== 'Puudus_eta' && !isLessonNoteReady(note)) { setNoteTried(true); return; }
    if (lessonKey && markHeld) saveHandoff(lessonKey, { notes: note, lessonIds: sheets.map((sheet) => sheet.lessonId), ...(status ? { status } : {}), ...(status !== 'Puudus_eta' ? { difficulties: hard } : {}) });
    if (withSummary) {
      setBusy(true);
      try {
        await summaryService.save({ invitation, user, subject, startedAt, note, pages });
      } catch (next) {
        setBusy(false);
        setError(`${next?.message || 'Kokkuvõtet ei saanud salvestada.'} Võid tunni lõpetada ka ilma kokkuvõtteta.`);
        return;
      }
      try {
        if (copying) await copyBoard();
      } catch (next) {
        setBusy(false);
        setError(`Kokkuvõte on saadetud, aga ${next?.message ? `tahvli koopiat ei saanud salvestada (${next.message})` : 'tahvli koopiat ei saanud salvestada'}. Proovi uuesti või võta linnuke „Jäta õpilasele tunni tahvel” ära.`);
        return;
      }
      setBusy(false);
    } else if (copying) {
      // ending without a summary never waits: the copy finishes in the background (the teacher's page stays open)
      Promise.resolve().then(copyBoard).catch(() => {});
    }
    // the server marks the calendar lesson held when the room closes (functions/live-auto-mark.js) only on 'held': a
    // lesson whose student was „Puudub” or whose box was unticked is left to the teacher (never a billable default)
    onEnd?.({ endMark: markHeld && status !== 'Puudus_eta' ? 'held' : 'skip' });
  };

  const intro = <p className="vw-note">Õpilane ja vanem näevad pärast tundi kokkuvõtet: tunni lehed, uued sõnad ja kodutöö.</p>;
  const pagesPart = <>
    <h3 className="vw-heading">Tahvli lehed ({pages.length})</h3>
    {pages.length ? <ul className="vw-list">{pages.map((page) => <li key={page.id}><span>{page.title || 'Leht'}</span></li>)}</ul> : <p className="vw-muted">Tunnis kasutati ainult põhitahvlit.</p>}
    {copyPages.length ? <label className="vw-check"><input type="checkbox" checked={keepBoard} onChange={(event) => setKeepBoard(event.target.checked)} /> Jäta õpilasele tunni tahvel ({copyPages.map((page) => page.title || 'Leht').join(', ')}) — ainult vaatamiseks, „Tunni tahvlid” all</label> : null}
  </>;
  const sheetsPart = sheets.length ? <>
    <h3 className="vw-heading">Töölehed tunnis ({sheets.length})</h3>
    <ul className="vw-list">{sheets.map((sheet) => {
      const open = unfinishedSheets([sheet]).length > 0;
      return <li key={sheet.id}><span><strong>{sheet.title}</strong><small>{open ? 'Pooleli' : 'Esitatud'}</small></span>
        {open ? (given.has(sheet.id) ? <small className="vw-muted">Kodutööks antud ✓</small>
          : <button type="button" className="vw-btn" disabled={Boolean(giving) || busy || ending} onClick={() => giveSheet(sheet)}>Anna kodutööks</button>) : null}</li>;
    })}</ul>
  </> : null;
  const goalsPart = invitation.studentId ? <><h3 className="vw-heading">Eesmärgid</h3><RoomGoals studentId={invitation.studentId} lesson={invitation.id} scheduleId={invitation.scheduleId || ''} date={invitation.occurrenceDate || ''} end {...(goalsService ? { service: goalsService } : {})} /></> : null;
  const wordsPart = <>
    <h3 className="vw-heading">Uued sõnad ({words.length})</h3>
    {words.length ? <><p className="vw-muted">{words.map((item) => item.word).join(', ')}</p><p className="vw-muted">Õpilane leiab need Sõnavaras kaardipakina „Tund {new Date().toLocaleDateString('et-EE', { day: 'numeric', month: 'short' })}”.</p></> : <p className="vw-muted">Sõnu ei lisatud („Sõnad”).</p>}
  </>;
  const homeworkPart = <>
    <h3 className="vw-heading">Kodutöö ({homework.length})</h3>
    {homework.length ? <ul className="vw-list">{homework.map((item) => <li key={item.id}><span>{item.task}</span></li>)}</ul> : <p className="vw-muted">Kodutööd ei antud („Rohkem” → „Anna kodutöö”).</p>}
  </>;
  const markPart = <>
    {markHeld && attendance?.status !== 'absent'
      ? <><LessonNoteField className="vw-lnote" value={note} onChange={setNote} showError={noteTried} label="Märkus ja sõnum õpilasele (läheb ka päevikusse)" placeholder="Tegime: … Kodus harjuta: …" />
        <DifficultyChips value={hard} onChange={setHard} /></>
      : <label className="vw-field"><span>Sõnum õpilasele (valikuline)</span>
        <textarea rows={3} maxLength={2000} value={note} onChange={(event) => setNote(event.target.value)} placeholder="Tubli töö! Järgmises tunnis kordame …" /></label>}
    {/* Kiht 3 shows the attendance buttons themselves in its column */}
    {attendance && !columns ? <p className="vw-muted">Kohalolu tunniplaanis: <strong>{markLabel(attendance)}</strong>{attendance.auto ? ' (soovitus — muuda „Tunniplaanis”)' : ''}</p> : null}
    <label className="vw-check"><input type="checkbox" checked={markHeld} onChange={(event) => setMarkHeld(event.target.checked)} /> {attendance?.status === 'absent'
      ? `Märgi tund kalendris: Puudus (ei teatanud)${linked ? '' : ' — kalender pakub selle lisada'}`
      : linked
      ? 'Märgi tund kalendris toimunuks (teema töölehest, märkus läheb päevikusse)'
      : 'Tund ei olnud kalendris: kalender pakub selle lisada ja märkida toimunuks (teema töölehest, märkus päevikusse)'}</label>
    <p className="vw-note">Salvestatud tunni AI analüüs ilmub mõne minuti pärast õpilase kaardile („Tunnid”). Seal on õpilase vigade teemad ja nupud „Anna kodutöö teemade järgi” ning „Lisa parandused kaartidele”.</p>
    {error ? <p className="vw-error" role="alert">{error}</p> : null}
    <div className="vw-actions">
      <button type="button" className="vw-btn is-primary" disabled={busy || ending} onClick={() => finish(true)}>Saada kokkuvõte ja lõpeta tund</button>
      <button type="button" className="vw-btn" disabled={busy || ending} onClick={() => finish(false)}>Lõpeta ilma kokkuvõtteta</button>
    </div>
  </>;

  // Kiht 3 „Lõpeta tund” (layered room, 2026-12-20): the same parts on one screen in three columns — what was done,
  // homework, marking. `columns` { done, homework, mark }: extra nodes the room puts on top of each column.
  if (columns) {
    return <div className="vw-panel vw-panel--columns">
      <section className="vw-col" aria-label="Mis tehti"><h2 className="vw-col__title">1 · Mis tehti</h2>{columns.done}{pagesPart}{wordsPart}{goalsPart}</section>
      <section className="vw-col" aria-label="Kodutöö"><h2 className="vw-col__title">2 · Kodutöö</h2>{columns.homework}{sheetsPart}{homeworkPart}</section>
      <section className="vw-col" aria-label="Märkimine"><h2 className="vw-col__title">3 · Märkimine</h2>{columns.mark}{intro}{markPart}</section>
    </div>;
  }
  return (
    <div className="vw-panel">
      {intro}
      {pagesPart}
      {sheetsPart}
      {goalsPart}
      {wordsPart}
      {homeworkPart}
      {markPart}
    </div>
  );
}
