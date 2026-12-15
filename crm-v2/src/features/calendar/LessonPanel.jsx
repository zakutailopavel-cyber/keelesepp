import { askText } from '../../components/ui/ConfirmHost.jsx';
import { CalendarClock, Check, Repeat2, HandCoins, History, Pencil, RotateCcw, Search, Trash2, UserRoundX, Video, X, XCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Badge, Button, EmptyState } from '../../components/ui/index.js';
import { buildLibraryItems, searchLibrary, sortLibrary } from '../library/libraryModel.js';
import { INDIVIDUAL_TOPIC, TOPIC_SOURCE, pickFromRecord, suggestTopic, topicFromPick, topicLine } from './lessonTopic.js';
import { isGoogleOwned, lessonSyncState } from '../google-calendar/googleCalendarModel.js';
import '../google-calendar/googleCalendar.css';
import SubjectTag from './SubjectTag.jsx';
import DeviceCheckNotice from '../device-check/DeviceCheckNotice.jsx';
import GroupDeviceCheckNotice from '../device-check/GroupDeviceCheckNotice.jsx';
import ClassroomRecordButton from '../lesson-recording/ClassroomRecordButton.jsx';
import { holidayFor, holidayLine } from './schoolHolidays.js';
import LessonNoteField from './LessonNoteField.jsx';
import { isLessonNoteReady } from './lessonNote.js';
import { COURSE_SOURCE, DifficultyChips, NoteDraft } from './MarkAssistParts.jsx';
import { useMarkAssist } from './useMarkAssist.js';

// the panel puts the cursor in the note on a computer; on a phone the keyboard would cover the panel when it is only looked at
const finePointer = () => { try { return Boolean(globalThis.matchMedia?.('(pointer: fine)').matches); } catch { return false; } };

const STATUS_LABEL = { Toimunud: 'Toimunud', Puudus_eta: 'Puudus (ei teatanud)', Puudus_p: 'Puudus (teatas ette)', Planeeritud: 'Planeeritud' };

function TopicPicker({ catalog, value, onChange }) {
  const level = catalog.levels.find((entry) => entry.key === value.level) || null;
  const module = level?.modules.find((entry) => entry.key === value.module) || null;
  return (
    <div className="lp-topic" role="group" aria-label="Tunni teema">
      <label><span>Tase</span>
        <select value={value.level} onChange={(event) => onChange({ level: event.target.value, module: '', lessonId: '' })}>
          <option value="">—</option>
          {catalog.levels.map((entry) => <option value={entry.key} key={entry.key}>{entry.label}</option>)}
        </select>
      </label>
      <label><span>Teema</span>
        <select value={value.module} disabled={!level} onChange={(event) => onChange({ ...value, module: event.target.value, lessonId: '' })}>
          <option value="">—</option>
          {(level?.modules || []).map((entry) => <option value={entry.key} key={entry.key}>{entry.label}</option>)}
        </select>
      </label>
      <label className="lp-topic__lesson"><span>Tund</span>
        <select value={value.lessonId} disabled={!module} onChange={(event) => onChange({ ...value, lessonId: event.target.value })}>
          <option value="">—</option>
          {(module?.lessons || []).map((entry) => <option value={entry.id} key={entry.id}>{entry.number ? `${entry.number}. ` : ''}{entry.title}</option>)}
        </select>
      </label>
    </div>
  );
}

function HomeworkPicker({ library, value, onChange }) {
  const [query, setQuery] = useState('');
  const items = useMemo(() => (library ? buildLibraryItems(library.curriculumLessons, library.exercises) : []), [library]);
  const results = query.trim() ? sortLibrary(searchLibrary(items, { query }), 'relevance').slice(0, 6) : [];
  if (value) {
    return <div className="lp-homework is-picked"><span><strong>{value.title}</strong><small>{[value.typeLabel, value.level].filter(Boolean).join(' · ')}</small></span><button type="button" aria-label="Eemalda kodutöö" onClick={() => onChange(null)}><X size={16} /></button></div>;
  }
  return (
    <div className="lp-homework">
      <label className="lp-search"><Search size={15} /><input aria-label="Otsi kodutööd Õppevarast" placeholder="Kodutöö Õppevarast (valikuline)…" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
      {results.length ? <ul>{results.map(({ item }) => <li key={item.key}><button type="button" onClick={() => { onChange(item); setQuery(''); }}><strong>{item.title}</strong><small>{[item.typeLabel, item.level].filter(Boolean).join(' · ')}</small></button></li>)}</ul> : null}
    </div>
  );
}

/**
 * Side panel for one lesson occurrence: last time, "Toimus" with topic (level → theme → lesson), note, homework,
 * absence, edit time and cancel. Groups show the attendance sheet instead (children).
 */
// The note, topic and homework typed before the lesson is marked are a draft in this browser: closing the panel (or
// the tab) does not lose them; they are sent with „Tund toimus” / „Puudus” and the draft is then removed.
const draftKey = (item) => `ks-lesson-draft:${item?.occurrenceId || ''}`;
function readDraft(item) {
  if (!item?.occurrenceId) return null;
  try { return JSON.parse(window.localStorage.getItem(draftKey(item)) || 'null'); } catch { return null; }
}

export default function LessonPanel({ item, notice = '', history = [], catalog, library, loadingLibrary = false, student, saving = false, error = '', today = '', onClose, onDone, onUpdateDetails, onEdit, onCancelLesson, onDeleteLesson, onChangeMark, onRemoveMark, onSchoolCovered, onCancelGroupLesson, onSubstitute, teachers = [], onStartLive, liveBlocked = '', liveHint = '', startingLive = false, deviceCheck, viewer = null, groupStudents = [], markAssist, children }) {
  const done = Boolean(item?.recordProblem || item?.lessonRecordId || ['Toimunud', 'Puudus_eta', 'Puudus_p'].includes(item?.status));
  const suggestion = useMemo(() => (catalog && item && !item.isGroup ? suggestTopic(catalog, { studentLevel: student?.level || '', history, plan: student?.studyPlan }) : null), [catalog, history, item, student?.level, student?.studyPlan]);
  const [draft] = useState(() => readDraft(item));
  const [picked, setPicked] = useState(draft?.picked || null);
  const [notes, setNotes] = useState(draft?.notes || '');
  const [homework, setHomework] = useState(draft?.homework || null);
  const [fixing, setFixing] = useState(false);
  // „Kooli kulul”: the reason the admin is typing, or null when the form is closed
  const [covering, setCovering] = useState(null);
  // „Asendab”: the chosen substitute teacher's id, or null when the form is closed
  const [substitute, setSubstitute] = useState(null);
  // editing the topic and the note of a marked lesson: { pick, notes } or null
  const [editing, setEditing] = useState(null);
  // „Tund toimus” was tapped without the note (owner 2026-12-13): the field shows what is missing
  const [noteTried, setNoteTried] = useState(false);
  // „Mis oli raske?” (owner 2026-12-13): null = untouched, the recording's pre-selection applies
  const [hard, setHard] = useState(draft?.hard || null);
  // the note taken from the recording's draft („Kinnita mustand”), and the course lesson taken from the recording
  const [fromDraft, setFromDraft] = useState('');
  const [fromRecording, setFromRecording] = useState('');
  // a recorded lesson's help (chips, note draft, „Salvestuse järgi …”); read only for a lesson that can be marked held
  const assist = useMarkAssist(!done && item && !item.isGroup && !(today && item.occurrenceDate > today) ? item : null, viewer, { catalog, student, history, load: markAssist });
  useEffect(() => {
    if (!item?.occurrenceId) return;
    try {
      if (notes.trim() || picked || homework || hard) window.localStorage.setItem(draftKey(item), JSON.stringify({ notes, picked, homework, ...(hard ? { hard } : {}), savedAt: Date.now() }));
      else window.localStorage.removeItem(draftKey(item));
    } catch { /* storage may be disabled */ }
  }, [item, notes, picked, homework, hard]);
  if (!item) return null;
  // A lesson can be marked held only on its day or later; an absence announced in advance can be marked any time.
  const future = Boolean(today && item.occurrenceDate > today);
  const topic = picked || (suggestion ? { level: suggestion.level, module: suggestion.moduleKey, lessonId: suggestion.id } : { level: '', module: '', lessonId: '' });
  const chosen = topic.lessonId ? catalog?.byId.get(topic.lessonId) || null : null;
  const difficulties = hard ?? assist.difficulties;
  // the recording points to another course lesson than the one chosen now
  const recorded = assist.suggestion?.lesson && assist.suggestion.id !== topic.lessonId ? assist.suggestion : null;
  // "Last time" is the lesson before this one, never this lesson's own mark.
  const last = history.find((lesson) => lesson.id !== item.lessonRecordId && (lesson.date < item.occurrenceDate || (lesson.date === item.occurrenceDate && !item.lessonRecordId)));
  const record = item.record;
  const save = async (status, schoolCoveredReason = '') => {
    // a new „Toimunud” needs the teacher's note (lessonNote.js); an absence does not
    if (status === 'Toimunud' && !isLessonNoteReady(notes)) { setNoteTried(true); document.getElementById(`lp-note-${item.occurrenceId}`)?.querySelector('textarea')?.focus(); return; }
    const ok = await (status === 'Toimunud'
      ? onDone({ status, ...topicFromPick(catalog, topic, notes), topicSource: fromRecording && fromRecording === topic.lessonId ? COURSE_SOURCE.RECORDING : TOPIC_SOURCE.PANEL, difficulties, ...(fromDraft && notes.trim() === fromDraft.trim() ? { noteSource: 'draft' } : {}), homework, ...(schoolCoveredReason ? { schoolCoveredReason } : {}) })
      : onDone({ status, ...topicFromPick(null, {}, notes), topic: '', homework: null }));
    if (ok) { try { window.localStorage.removeItem(draftKey(item)); } catch { /* storage may be disabled */ } }
  };
  const googleOwned = isGoogleOwned(item);
  // a „Toimunud” / „Puudus” status with no journal entry behind it (old or imported data, admin 2026-10-09): nothing is
  // booked for it, so the lesson may still be cancelled or deleted like a planned one
  const orphanMark = done && !item.isGroup && !record && item.recordProblem !== 'duplicate';
  const sync = lessonSyncState(item);
  const schoolCovered = record?.billingStatus === 'school_covered';
  // only a held lesson that is not yet on an invoice or otherwise settled (admin only: the prop is passed for admins)
  const canCover = Boolean(onSchoolCovered && record && record.status === 'Toimunud' && !record.billingStatus && !record.invoiceId);
  const absent = item.status === 'Puudus_eta' || item.status === 'Puudus_p' || ['Puudus_eta', 'Puudus_p'].includes(record?.status);

  return (
    <aside className="lp" role="dialog" aria-modal="false" aria-label={`Tund: ${item.studentName || ''}`}>
      <header className="lp-head">
        <div>
          <span className="eyebrow">{new Date(`${item.occurrenceDate}T12:00:00`).toLocaleDateString('et-EE', { weekday: 'long', day: 'numeric', month: 'long' })} · {item.time} · {item.duration} min</span>
          <h2>{!item.isGroup && student?.id ? <a className="lp-student-link" href={`/students/${encodeURIComponent(student.id)}`} title="Ava õpilase kaart">{item.studentName || student.name || 'Õpilane'}</a> : item.studentName || 'Õpilane'}{item.isGroup ? <Badge tone="success">Grupp</Badge> : null}</h2>
          <p>{item.subject && !item.isGroup ? <span className="lp-subject"><SubjectTag subject={item.subject} />{item.subject}</span> : null}{[item.teacher, student?.level].filter(Boolean).join(' · ')}</p>
          {item.substituteFor ? <p className="lp-substitute"><Repeat2 size={14} aria-hidden="true" /> Asendus: <b>{item.teacher}</b> asendab õpetajat {item.substituteFor.teacher || '—'}</p> : null}
        </div>
        <button type="button" className="lp-close" aria-label="Sulge" onClick={onClose}><X size={18} /></button>
      </header>

      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {/* school holiday (owner 2026-12-12): ask the family early whether the lesson takes place; staff-only panel */}
      {!done && holidayFor(item.occurrenceDate) ? <p className="lp-holiday" title={holidayLine(holidayFor(item.occurrenceDate))}><span className="lp-holiday__tag">{holidayFor(item.occurrenceDate).emoji} Koolivaheaeg</span> uuri perelt, kas tund toimub</p> : null}
      {notice ? <p className="lp-hint lp-notice" role="status">{notice}</p> : null}

      {onStartLive && !item.isGroup && !done && item.occurrenceDate === today ? (
        <section className="lp-live" aria-label="Live Classroom">
          <Button loading={startingLive} disabled={Boolean(liveBlocked) || saving} onClick={onStartLive}><Video size={17} /> Alusta tundi</Button>
          <p className="lp-hint">{liveBlocked || liveHint || `${item.studentName || 'Õpilane'} saab kutse oma kabinetti; tunniruum avaneb kohe.`}</p>
        </section>
      ) : null}

      {/* „Salvesta tund klassis” (owner 2026-12-11): a classroom lesson of today, recorded on this device with one button */}
      {!item.isGroup && item.occurrenceDate === today && student?.id && viewer?.uid ? <ClassroomRecordButton item={item} student={student} user={viewer} /> : null}

      {/* the student's last „Seadme kontroll” (owner 2026-11-04): a warning before the lesson, nothing when all is fine */}
      {!item.isGroup && !done && student?.id ? <DeviceCheckNotice studentId={student.id} viewer={viewer} {...(deviceCheck ? { service: deviceCheck } : {})} /> : null}
      {item.isGroup && !done && groupStudents.length ? <GroupDeviceCheckNotice students={groupStudents.filter((member) => member?.id && member.active !== false).map((member) => ({ studentId: member.id, name: member.name || '' }))} viewer={viewer} {...(deviceCheck ? { service: deviceCheck } : {})} /> : null}

      {!item.isGroup ? (
        <section className="lp-last">
          <History size={16} aria-hidden="true" />
          <div><span>Eelmine kord</span>{last ? <><strong>{topicLine(last) || INDIVIDUAL_TOPIC}</strong><small>{last.date}{last.notes ? ` · ${last.notes}` : ''}</small></> : <strong>Varasemaid tunde pole</strong>}</div>
        </section>
      ) : null}

      {item.recordProblem ? <section className="lp-fix" role="alert">
        <p>{item.recordProblem === 'duplicate' ? 'Selle kuupäeva kohta leiti mitu tunni märget.' : 'Tund on märgitud arvestatuks, kuid seotud päevikukannet ei leitud.'} Kontrolli päevikut enne uue märke lisamist.</p>
        <a className="link-button" href={`/students/${encodeURIComponent(item.studentId)}`}>Ava õpilase päevik</a>
      </section> : null}
      {children}

      {!item.isGroup && done ? (
        <section className="lp-done">
          <Badge tone={absent ? 'danger' : 'success'}>{STATUS_LABEL[record?.status || item.status] || 'Arvestatud'}{schoolCovered ? ' · kooli kulul' : ''}</Badge>
          {schoolCovered ? <p className="lp-hint">Õpilaselt tasu ei võeta ja paketist tundi maha ei arvata; õpetajale läheb tund arvesse.{record.billingDispositionReason ? ` Põhjus: ${record.billingDispositionReason}` : ''}</p> : null}
          {record && !editing ? <><strong>{topicLine(record) || INDIVIDUAL_TOPIC}</strong>{record.notes ? <p>{record.notes}</p> : null}</> : null}
          {record && onUpdateDetails && !editing ? <button type="button" className="link-button" onClick={() => setEditing({ pick: pickFromRecord(catalog, record), notes: record.notes || '' })}><Pencil size={13} /> Muuda teemat või märkust</button> : null}
          {record && editing ? (
            <div className="lp-notes-edit" role="group" aria-label="Muuda teemat või märkust">
              {catalog ? <TopicPicker catalog={catalog} value={editing.pick} onChange={(pick) => setEditing({ ...editing, pick })} /> : <p className="lp-hint">{loadingLibrary ? 'Laen Õppevara teemasid…' : 'Teemad pole saadaval.'}</p>}
              <p className="lp-hint">Õpilane ja lapsevanem näevad: <b>{topicLine(topicFromPick(catalog, editing.pick)) || INDIVIDUAL_TOPIC}</b></p>
              <label className="lp-notes"><span>Märkus (näeb ka õpilane ja lapsevanem)</span><textarea rows={3} maxLength={1000} value={editing.notes} onChange={(event) => setEditing({ ...editing, notes: event.target.value })} /></label>
              <div className="lp-actions"><Button loading={saving} onClick={async () => { if (await onUpdateDetails({ ...topicFromPick(catalog, editing.pick, editing.notes), topicSource: TOPIC_SOURCE.PANEL })) setEditing(null); }}>Salvesta</Button><Button variant="secondary" disabled={saving} onClick={() => setEditing(null)}>Loobu</Button></div>
            </div>
          ) : null}
          {orphanMark ? <p className="lp-hint lp-orphan">See märge on ilma päevikukandeta — arvele midagi ei läinud. Kui tund on vale, tühista või kustuta see allpool.</p> : null}
          {canCover && covering === null ? <button type="button" className="link-button" onClick={() => setCovering('')}><HandCoins size={13} /> Kooli kulul (õpilane ei maksa)</button> : null}
          {canCover && covering !== null ? (
            <div className="lp-notes-edit" role="group" aria-label="Kooli kulul">
              <label className="lp-notes"><span>Põhjus (kohustuslik, jääb auditisse)</span><textarea rows={2} maxLength={500} placeholder="Nt: proovitund, õpetaja hilines, kompensatsioon…" value={covering} onChange={(event) => setCovering(event.target.value)} /></label>
              <p className="lp-hint">Tund jääb toimunuks ja õpetajale arvesse. Õpilaselt ei võeta tasu; kui paketist arvati tund juba maha, tuleb see tagasi.</p>
              <div className="lp-actions"><Button loading={saving} disabled={!covering.trim()} onClick={async () => { if (await onSchoolCovered('school_covered', covering.trim())) setCovering(null); }}>Kinnita: kooli kulul</Button><Button variant="secondary" disabled={saving} onClick={() => setCovering(null)}>Loobu</Button></div>
            </div>
          ) : null}
          {schoolCovered && onSchoolCovered ? <button type="button" className="link-button" disabled={saving} onClick={async () => { const reason = (await askText('Miks õpilane siiski maksab? (põhjus jääb auditisse)')); if (reason && reason.trim()) onSchoolCovered('unset', reason.trim()); }}><RotateCcw size={13} /> Tühista „kooli kulul”</button> : null}
          {record && onChangeMark && !fixing && !record.billingStatus ? <button type="button" className="link-button" onClick={() => setFixing(true)}>Märkisid valesti? Paranda</button> : null}
          {record && fixing ? (
            <div className="lp-fix" role="group" aria-label="Paranda märge">
              {['Toimunud', 'Puudus_p', 'Puudus_eta'].filter((status) => status !== record.status && !(future && status !== 'Puudus_p')).map((status) => (
                <Button key={status} variant="secondary" disabled={saving} onClick={() => onChangeMark(status)}>{STATUS_LABEL[status]}</Button>
              ))}
              <Button variant="secondary" disabled={saving} onClick={onRemoveMark}><RotateCcw size={15} /> Eemalda märge (tund planeeritud)</Button>
              <button type="button" className="link-button" onClick={() => setFixing(false)}>Loobu</button>
            </div>
          ) : null}
        </section>
      ) : null}

      {!item.isGroup && !done ? (
        <section className="lp-form" aria-label="Tund toimus">
          {future ? <p className="lp-hint">Tund on {new Date(`${item.occurrenceDate}T12:00:00`).toLocaleDateString('et-EE', { weekday: 'long', day: 'numeric', month: 'long' })}. Toimunuks saab selle märkida tunni päeval; ette saab märkida ainult etteteatatud puudumise.</p> : <>
          <h3>Mida tunnis tehti?</h3>
          {!catalog ? <p className="lp-hint">{loadingLibrary ? 'Laen Õppevara teemasid…' : 'Teemad pole saadaval.'}</p> : (
            <>
              <TopicPicker catalog={catalog} value={topic} onChange={setPicked} />
              {recorded ? <button type="button" className="lmark-course__rec" onClick={() => { setPicked({ level: recorded.lesson.level, module: recorded.lesson.moduleKey, lessonId: recorded.id }); setFromRecording(recorded.id); }}>{recorded.line} <span>Vali see</span></button> : null}
              <p className="lp-hint">{chosen || topic.module ? <>Õpilane ja lapsevanem näevad: <b>{topicLine(topicFromPick(catalog, topic))}</b></> : <>Teemata tund salvestub kui <b>„{INDIVIDUAL_TOPIC}”</b>.</>}{chosen || topic.level ? <> · <button type="button" className="link-button" onClick={() => setPicked({ level: '', module: '', lessonId: '' })}>Ilma teemata</button></> : null}</p>
            </>
          )}
          {!notes.trim() ? <NoteDraft draft={assist.draft} onConfirm={(text) => { setNotes(text); setFromDraft(text); setNoteTried(false); }} /> : null}
          <div id={`lp-note-${item.occurrenceId}`}><LessonNoteField value={notes} onChange={setNotes} showError={noteTried} autoFocus={!draft?.notes && finePointer()} /></div>
          <DifficultyChips value={difficulties} onChange={setHard} auto={hard ? [] : assist.difficulties} />
          {notes.trim() || picked || homework ? <p className="lp-hint lp-draft">Mustand on selles brauseris alles ka akna sulgemisel. Õpilane näeb märkust pärast „Tund toimus”.</p> : null}
          <HomeworkPicker library={library} value={homework} onChange={setHomework} />
          </>}
          <div className="lp-actions">
            {future ? null : <Button loading={saving} onClick={() => save('Toimunud')}><Check size={17} /> Tund toimus</Button>}
            <Button variant="secondary" disabled={saving} onClick={() => save('Puudus_p')}><UserRoundX size={16} /> Puudus (teatas ette)</Button>
            {future ? null : <Button variant="secondary" disabled={saving} onClick={() => save('Puudus_eta')}><UserRoundX size={16} /> Puudus (ei teatanud)</Button>}
            {future || !onSchoolCovered ? null : <Button variant="secondary" disabled={saving} onClick={() => setCovering(covering === null ? '' : null)}><HandCoins size={16} /> Kooli kulul</Button>}
          </div>
          {!future && onSchoolCovered && covering !== null ? (
            <div className="lp-notes-edit" role="group" aria-label="Kooli kulul">
              <label className="lp-notes"><span>Põhjus (kohustuslik, jääb auditisse)</span><textarea rows={2} maxLength={500} placeholder="Nt: proovitund, õpetaja hilines, kompensatsioon…" value={covering} onChange={(event) => setCovering(event.target.value)} /></label>
              <p className="lp-hint">Tund märgitakse toimunuks ja läheb õpetajale arvesse. Õpilaselt tasu ei võeta ega paketist tundi maha arvata.</p>
              <div className="lp-actions"><Button loading={saving} disabled={!covering.trim()} onClick={() => save('Toimunud', covering.trim())}>Tund toimus kooli kulul</Button><Button variant="secondary" disabled={saving} onClick={() => setCovering(null)}>Loobu</Button></div>
            </div>
          ) : null}
        </section>
      ) : null}

      {sync ? (
        <section className="lp-gcal" aria-label="Google Calendar">
          <Badge tone={sync.tone}>{sync.label}</Badge>
          {sync.hint ? <p>{sync.hint}</p> : null}
        </section>
      ) : null}

      {/* the side drawer (owner 2026-11-09) passes no time / cancel handlers: those stay in the calendar */}
      {(!done || orphanMark) && !item.isGroup && !googleOwned && (onEdit || onCancelLesson) ? (
        <footer className="lp-foot">
          {!done && onEdit ? <Button variant="secondary" disabled={saving} onClick={onEdit}><Pencil size={15} /> Muuda aega</Button> : null}
          {!done && onSubstitute ? <Button variant="secondary" disabled={saving} aria-expanded={substitute !== null} onClick={() => setSubstitute(substitute === null ? '' : null)}><Repeat2 size={15} /> Asendab</Button> : null}
          {!done && onSubstitute && substitute !== null ? (
            <div className="lp-notes-edit lp-substitute-form" role="group" aria-label="Asendab">
              <label className="lp-notes"><span>Kes annab selle tunni?</span>
                <select aria-label="Asendav õpetaja" value={substitute} onChange={(event) => setSubstitute(event.target.value)}>
                  <option value="">Vali õpetaja…</option>
                  {teachers.filter((teacher) => teacher.id !== item.teacherUid).map((teacher) => <option key={teacher.id} value={teacher.id}>{teacher.name}{item.substituteFor && teacher.id === item.substituteFor.teacherUid ? ' (põhiõpetaja)' : ''}</option>)}
                </select>
              </label>
              <p className="lp-hint">Muutub ainult see tund{item.recurring ? ' — järgmised jäävad õpetajale ' + (item.substituteFor?.teacher || item.teacher || '') : ''}. Tund läheb asendaja kalendrisse ja tasu arvestatakse talle.</p>
              <div className="lp-actions"><Button loading={saving} disabled={!substitute} onClick={async () => { const chosen = teachers.find((teacher) => teacher.id === substitute); if (chosen && await onSubstitute(chosen)) setSubstitute(null); }}>Kinnita asendus</Button><Button variant="secondary" disabled={saving} onClick={() => setSubstitute(null)}>Loobu</Button></div>
            </div>
          ) : null}
          {onCancelLesson ? <Button variant="danger" disabled={saving} onClick={onCancelLesson}><XCircle size={15} /> Tühista tund</Button> : null}
          {onDeleteLesson ? <Button variant="danger" disabled={saving} onClick={onDeleteLesson}><Trash2 size={15} /> Kustuta</Button> : null}
          {onDeleteLesson ? <p className="lp-hint">„Tühista” — tund jääb ära. „Kustuta” — tund lisati kogemata (vale õpilane või päev).</p> : null}
        </footer>
      ) : null}
      {item.isGroup && onCancelGroupLesson ? (
        <footer className="lp-foot">
          <Button variant="danger" disabled={saving} onClick={onCancelGroupLesson}><XCircle size={15} /> Tühista see grupitund</Button>
        </footer>
      ) : null}
      {item.isGroup && !children ? <EmptyState title="Grupi andmed puuduvad" /> : null}
      {!item.isGroup && item.recurring && !googleOwned ? <p className="lp-hint lp-series"><CalendarClock size={14} /> Kordub igal nädalal. Lohista kalendris, et muuta ühte tundi või kõiki järgmisi.</p> : null}
    </aside>
  );
}
