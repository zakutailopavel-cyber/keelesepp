import { Fragment, useContext, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, BarChart3, BookOpen, Check, FilePlus2, Languages, PenLine, Play, Sparkles, Square, Users } from 'lucide-react';
import { AuthContext } from '../../app/AuthContext.jsx';
import { homeworkService } from '../../services/firebase/homework.js';
import { studentWordsService } from '../../services/firebase/studentWords.js';
import { cardsFromErrors, focusTopics, homeworkFromAnalysis, parentNoteFromAnalysis } from './afterLesson.js';
import { lessonSummariesService } from '../../services/firebase/lessonSummaries.js';
import { Badge, Button, Card, EmptyState, Input, Modal, LoadingState } from '../../components/ui/index.js';
import { RECORDING_STATUS, lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import { transcriptCorrectionsService } from '../../services/firebase/transcriptCorrections.js';
import { correctionId, lineClip, lineCorrection, lineSource, sourceRecording } from './transcriptCorrection.js';
import { applyErrorReview, errorKey, errorRuleId } from './errorReview.js';
import FixRule from '../grammar-rules/FixRule.jsx';
import { ERROR_CLIP_MS, ERROR_LEAD_MS, canPlayAt, playableSegments, useClipPlayer } from './recordingAudio.js';
import { lessonAnalysis, wordDiff } from './lessonTimeline.js';
import { analysisStatus, useTranscriberStatus } from './transcriberStatus.js';
import { errorsWorksheet } from './errorWorksheet.js';
import LessonMoments from './LessonMoments.jsx';
import ErrorHomework from './ErrorHomework.jsx';
import { lessonTrend } from './lessonTrend.js';
import { lessonVerdict } from './lessonVerdict.js';
import { lessonReport } from './lessonReport.js';
import SpeechProfileBlock from './SpeechProfileBlock.jsx';
import OwnPracticeBlock from './OwnPracticeBlock.jsx';
import PlanCheck from './PlanCheck.jsx';
import './lessonRecording.css';
import { countableErrors, isUnsureError } from './countableErrors.js';
import { studentLanguageTime } from './transcriptLanguage.js';

const clock = (ms) => { const s = Math.floor((ms || 0) / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const dateLabel = (iso) => (iso ? new Date(iso).toLocaleString('et-EE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—');
const STATUS = {
  recording: ['Salvestamisel', 'info'], uploaded: ['Ootab tekstiks tegemist', 'neutral'], transcribing: ['Teen tekstiks…', 'info'],
  done: ['Tekst valmis', 'success'], failed: ['Viga', 'danger'],
};
// `room`: a classroom lesson recorded on one device (owner 2026-12-11) until the Mac separates the voices
const SPEAKER = { teacher: 'Õpetaja', student: 'Õpilane', room: 'Klass' };
// each line knows its language since the transcriber detects it per phrase (older lines have none)
export const LANGUAGE = { et: 'Eesti keel', ru: 'Vene keel', en: 'Inglise keel' };
const IN_LANGUAGE = { et: 'eesti keeles', ru: 'vene keeles', en: 'inglise keeles' };
const wordsIn = (lines) => lines.reduce((n, l) => n + String(l.text).split(/\s+/).filter(Boolean).length, 0);

// how much of what the student said was in the language being learned
export function studentLanguageShare(transcript = [], lang = 'et') {
  const said = transcript.filter((l) => l.speaker === 'student');
  const all = wordsIn(said);
  const inLang = wordsIn(said.filter((l) => l.lang === lang));
  return { all, inLang, share: all ? Math.round((inLang / all) * 100) : 0, known: said.some((l) => l.lang) };
}

// the line's language as a small grey chip; a line in another language than the one being learned (Russian) is shown
// grey (`is-foreign`), a line the Mac kept in Estonian although it sounded Russian gets „ET?” (`langUnsure`)
export function LangTag({ line, learned = 'et' }) {
  if (line.langUnsure) return <small className="transcript__lang is-doubt" title="Keel ebakindel: võis olla ka vene keel. Vead sellelt realt on „kontrolli”.">ET?</small>;
  if (!line.lang || !LANGUAGE[line.lang]) return null;
  return <small className={`transcript__lang${line.lang !== learned ? ' is-other' : ''}`} title={LANGUAGE[line.lang]}>{line.lang.toUpperCase()}</small>;
}
const lineClass = (line, learned) => `is-${line.speaker}${line.lang && line.lang !== learned ? ' is-foreign' : ''}`;

// a word the transcriber was unsure of (`line.unsure` = word indexes) is underlined: a guess, not what was surely said
export function LineText({ line }) {
  if (!line.unsure?.length) return line.text;
  const marked = new Set(line.unsure);
  return String(line.text).split(' ').map((word, i) => (
    <Fragment key={i}>{i ? ' ' : ''}{marked.has(i) ? <span className="transcript__unsure" title="Ebakindel sõna: kuula salvestisest üle">{word}</span> : word}</Fragment>
  ));
}

const LINE_HINT = 'Kirjuta nii, nagu õpilane päriselt ütles — ka vigadega.';

// One line of „Tunni tekst” with ▶ (that line from the recording, −1 s … +1 s) and ✎ (the teacher's correction:
// ground truth for the transcriber's accuracy, transcriptCorrection.js; owner OK of the mockup 2026-12-20)
function CorrectableLine({ line, correction, canEdit, onSave, playing, onPlay, canPlay, learned = 'et' }) {
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState('');
  const [failure, setFailure] = useState('');
  const fixed = Boolean(correction);
  const save = async (text, key) => {
    setBusy(key); setFailure('');
    try { await onSave(text); setDraft(null); } catch (err) { setFailure(err?.message || 'Salvestamine ei õnnestunud.'); } finally { setBusy(''); }
  };
  const editing = draft !== null;
  return <li className={`${lineClass(line, learned)}${fixed ? ' is-corrected' : ''}${editing ? ' is-editing' : ''}`}>
    <time>{clock(line.startMs)}</time>
    <b>{SPEAKER[line.speaker] || line.speaker} <LangTag line={line} learned={learned} /></b>
    <p>{fixed ? <>{correction.corrected ? correction.corrected : <em className="transcript__noise">rida oli müra</em>} <span className="transcript__fixed">parandatud</span>
      {correction.corrected !== correction.original ? <small className="transcript__was">oli: <s>{correction.original}</s></small> : null}</> : <LineText line={line} />}</p>
    {canPlay || canEdit ? <span className="transcript__acts">
      {canPlay ? <button type="button" className={`transcript__ib is-play${playing ? ' is-on' : ''}`} aria-pressed={playing} aria-label={playing ? `Peata ${clock(line.startMs)}` : `Kuula rida ${clock(line.startMs)}`} onClick={onPlay}>
        {playing ? <Square size={11} aria-hidden="true" /> : <Play size={11} aria-hidden="true" />}</button> : null}
      {canEdit ? <button type="button" className={`transcript__ib${editing ? ' is-on' : ''}`} aria-pressed={editing} aria-label={`Paranda rida ${clock(line.startMs)}`} onClick={() => { setFailure(''); setDraft(editing ? null : (correction ? correction.corrected : String(line.text ?? ''))); }}>
        <PenLine size={12} aria-hidden="true" /></button> : null}
    </span> : null}
    {editing ? <div className="transcript__edit">
      <textarea aria-label="Parandatud rida" rows="2" maxLength={2000} value={draft} autoFocus onChange={(e) => setDraft(e.target.value)} />
      <div className="transcript__edit-row">
        <Button loading={busy === 'save'} disabled={Boolean(busy) || !draft.trim()} onClick={() => save(draft, 'save')}>Salvesta</Button>
        <Button variant="secondary" disabled={Boolean(busy)} onClick={() => setDraft(null)}>Tühista</Button>
        <Button variant="secondary" className="transcript__noise-btn" loading={busy === 'noise'} disabled={Boolean(busy)} onClick={() => save('', 'noise')}>Rida oli müra</Button>
        <span className="form-hint">{LINE_HINT}</span>
      </div>
      {failure ? <p className="form-error" role="alert">{failure}</p> : null}
    </div> : null}
  </li>;
}

// `editable` (after the lesson, staff): ▶ and ✎ at each line, the teacher's corrections read in one query; the
// live view during the lesson (RoomRecorder) stays read-only. Student lines first: they are the training data.
export function Transcript({ recording, newestFirst = false, editable = false, isAdmin = false, level = '', audio = lessonRecordingsService, corrections: correctionsService = transcriptCorrectionsService }) {
  const user = useContext(AuthContext)?.user || null;
  // only the lesson's own teacher writes (firestore.rules: no admin override, the 256 KB rules limit); an admin sees
  // the corrections of every lesson read-only
  const canEdit = Boolean(editable && user?.uid && recording.teacherUid === user.uid);
  const showFixes = Boolean(editable && user?.uid && (canEdit || isAdmin));
  const hasStudent = recording.transcript.some((l) => l.speaker === 'student');
  const [q, setQ] = useState('');
  const [who, setWho] = useState(editable && hasStudent ? 'student' : 'all');
  const [lang, setLang] = useState('all');
  const [fixes, setFixes] = useState({});
  const [loadError, setLoadError] = useState('');
  const partIds = useMemo(() => (Array.isArray(recording.parts) && recording.parts.length ? recording.parts : [recording.id]).filter(Boolean), [recording.parts, recording.id]);
  const partKey = partIds.join('|');
  useEffect(() => {
    if (!showFixes || !correctionsService?.listForLesson) return undefined;
    let alive = true;
    correctionsService.listForLesson({ ids: partKey.split('|'), user, isAdmin })
      .then((found) => { if (alive) setFixes(found || {}); })
      .catch(() => { if (alive) setLoadError('Parandusi ei saanud laadida.'); });
    return () => { alive = false; };
  }, [showFixes, correctionsService, partKey, user, isAdmin]);
  const segments = useMemo(() => (editable ? playableSegments(recording) : []), [editable, recording]);
  const { audioRef, ...player } = useClipPlayer(audio);
  const canPlay = Boolean(editable && audio?.audioUrl && segments.length);
  const langs = useMemo(() => Object.keys(LANGUAGE).filter((key) => recording.transcript.some((l) => l.lang === key)), [recording.transcript]);
  const lines = useMemo(() => {
    const needle = q.toLocaleLowerCase('et');
    const list = recording.transcript.map((line, index) => ({ line, index }))
      .filter(({ line: l }) => (who === 'all' || l.speaker === who) && (lang === 'all' || l.lang === lang) && (!q || String(l.text).toLocaleLowerCase('et').includes(needle)));
    return newestFirst ? [...list].reverse() : list;
  }, [recording.transcript, q, who, lang, newestFirst]);
  const studentWords = wordsIn(recording.transcript.filter((l) => l.speaker === 'student'));
  const learned = recording.language === 'en' ? 'en' : 'et';
  const share = studentLanguageShare(recording.transcript, learned);
  const time = studentLanguageTime(recording.transcript, learned);
  const fixedCount = showFixes ? recording.transcript.filter((line, i) => lineCorrection(fixes, recording, line, i)).length : 0;
  const saveLine = (line, index) => async (text) => {
    const source = sourceRecording(recording, line, index);
    const at = lineSource(recording, line, index);
    const had = Boolean(lineCorrection(fixes, recording, line, index));
    const entry = await correctionsService.save({ recording: source, lineIdx: at.idx, text, user, level, keepSame: had });
    if (entry) setFixes((current) => ({ ...current, [correctionId(entry.recordingId, entry.lineIdx)]: entry }));
  };
  const playLine = (key, index) => {
    if (player.playingId === key) { player.stop(); return; }
    const clip = lineClip(recording.transcript, index);
    const line = recording.transcript[index];
    if (clip) player.play(segments, clip.ms, { id: key, track: line.speaker === 'teacher' ? 'teacher' : 'student', lead: clip.lead, length: clip.length });
  };
  return (
    <div className="transcript">
      {editable && (canEdit || canPlay) ? <p className="form-hint transcript__intro">Iga rea juures: ▶ kuula seda kohta salvestisest{canEdit ? ' · ✎ paranda rida. Parandus läheb analüüsi ja täpsuse mõõtmisse' : ''}.{fixedCount ? ` Parandatud ridu: ${fixedCount}.` : ''}</p> : null}
      <div className="transcript__tools">
        <Input id={`transcript-search-${recording.id || 'x'}`} label="Otsi" value={q} onChange={(e) => setQ(e.target.value)} placeholder="sõna tekstist" />
        <div className="transcript__who" role="group" aria-label="Kes räägib">
          {[['all', 'Kõik'], ['student', 'Õpilane'], ['teacher', 'Õpetaja']].map(([k, l]) => <button type="button" key={k} aria-pressed={who === k} onClick={() => setWho(k)}>{l}</button>)}
        </div>
        {langs.length > 1 ? <div className="transcript__who" role="group" aria-label="Keel">
          {[['all', 'Kõik keeled'], ...langs.map((key) => [key, LANGUAGE[key]])].map(([k, l]) => <button type="button" key={k} aria-pressed={lang === k} onClick={() => setLang(k)}>{l}</button>)}
        </div> : null}
        <span className="transcript__stat">Õpilane ütles {studentWords} sõna{share.known ? `, neist ${IN_LANGUAGE[learned]} ${share.inLang} (${share.share}%)` : ''}{time.known && time.all ? ` · kõneajast ${IN_LANGUAGE[learned]} ${time.share}%` : ''}</span>
      </div>
      {lines.length ? <ol className={`transcript__lines${editable && (canEdit || canPlay) ? ' is-editable' : ''}`}>{lines.map(({ line: l, index }) => {
        if (!editable) return <li key={`${l.startMs}-${index}`} className={lineClass(l, learned)}><time>{clock(l.startMs)}</time><b>{SPEAKER[l.speaker] || l.speaker} <LangTag line={l} learned={learned} /></b><p><LineText line={l} /></p></li>;
        const at = lineSource(recording, l, index);
        const key = `line-${at.id}-${at.idx}`;
        return <CorrectableLine key={key} line={l} correction={showFixes ? lineCorrection(fixes, recording, l, index) : null} canEdit={canEdit} onSave={saveLine(l, index)}
          canPlay={canPlay && canPlayAt(l.startMs, segments)} playing={player.playingId === key} onPlay={() => playLine(key, index)} learned={learned} />;
      })}</ol> : <EmptyState title="Midagi ei leitud" />}
      {editable && canPlay ? <audio ref={audioRef} preload="none" hidden aria-hidden="true" /> : null}
      {editable && player.failure ? <p className="form-error" role="alert">{player.failure}</p> : null}
      {loadError ? <p className="form-error" role="alert">{loadError}</p> : null}
      {editable && (canEdit || canPlay) ? <p className="form-hint">Punktiiriga alla joonitud = arvuti ei olnud kindel. ▶ mängib selle rea (algus −1 s kuni lõpp +1 s).</p> : null}
    </div>
  );
}

function Analysis({ recording }) {
  const a = useMemo(() => lessonAnalysis(recording.transcript), [recording.transcript]);
  const minutes = (ms) => `${Math.round(ms / 60000)} min`;
  return <div className="lesson-analysis">
    <dl className="lesson-analysis__stats">
      <div><dt>Õpilase osa kõnest</dt><dd>{a.studentShare}%</dd></div>
      <div><dt>Õpilane ütles</dt><dd>{a.student.words} sõna · {minutes(a.student.ms)}</dd></div>
      <div><dt>Õpetaja ütles</dt><dd>{a.teacher.words} sõna · {minutes(a.teacher.ms)}</dd></div>
      <div><dt>Õpilase vastuseid</dt><dd>{a.student.turns}</dd></div>
    </dl>
    {a.longestStudentLine ? <p><b>Pikim õpilase lause:</b> „{a.longestStudentLine}”</p> : null}
    {a.studentQuestions.length ? <div><b>Õpilase küsimused:</b><ul>{a.studentQuestions.slice(0, 10).map((q, i) => <li key={i}>{q}</li>)}</ul></div> : null}
  </div>;
}

// The learner's likely errors (TartuNLP's Estonian correction model on the school Mac): what was said, with the
// changed words struck through and the right ones in bold. A model's suggestion, so the teacher checks it.
const Diff = ({ error }) => <span>{wordDiff(error.said, error.corrected).map((w, k) => (
  <Fragment key={k}>{k ? ' ' : ''}{w.type === 'del' ? <s>{w.text}</s> : w.type === 'ins' ? <ins>{w.text}</ins> : w.text}</Fragment>
))}</span>;

// „Pole viga” (owner 2026-11-04): the teacher marks a flag of the model as wrong (with a short reason if he wants);
// it leaves the counts, „Pärast tundi”, the worksheet and the trend, and can be undone below the list.
// „▶ Kuula” (owner 2026-12-11): each error with a time plays the learner's track from 2 s before it for ~8 s
// (recordingAudio.js); a second click stops it. Not after the 60-day audio deletion. An unsure error („kontrolli
// salvestisest”) is tinted and gets „Viga”: confirmed after listening, it counts like any other (errorReview.js).
function LearnerErrors({ errors, dismissed = [], onDismiss = null, onRestore = null, onConfirm = null, segments = [], player = null }) {
  const [asking, setAsking] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState('');
  const [failure, setFailure] = useState('');
  const act = async (key, action) => {
    setBusy(key); setFailure('');
    try { await action(); setAsking(''); setReason(''); } catch (err) { setFailure(err?.message || 'Ei õnnestunud.'); } finally { setBusy(''); }
  };
  const listen = (key, error) => (player.playingId === key ? player.stop()
    : player.play(segments, error.startMs, { id: key, track: 'student', lead: ERROR_LEAD_MS, length: ERROR_CLIP_MS }));
  return <div className="lesson-ai__errors">
    <b>Õpilase vead ({errors.length})</b>
    {errors.length ? <ol>{errors.map((e, i) => {
      const key = errorKey(e);
      const unsure = isUnsureError(e);
      const on = player?.playingId === key;
      return <li key={key || i} className={unsure ? 'is-unsure' : undefined}><time>{clock(e.startMs)}</time><Diff error={e} />
        <span className="lesson-ai__errors-side">{unsure ? <small title="Kõnetuvastus polnud selles lauses kindel">kontrolli salvestisest</small> : null}
          {e.confirmed ? <small className="lesson-ai__confirmed" title={`${e.confirmed.byName || 'Õpetaja'} · ${dateLabel(e.confirmed.confirmedAt)}`}><Check size={12} aria-hidden="true" /> kuulatud</small> : null}
          {player && canPlayAt(e.startMs, segments) ? <button type="button" className={`lesson-ai__listen${on ? ' is-on' : ''}`} aria-pressed={on} aria-label={on ? `Peata ${clock(e.startMs)}` : `Kuula viga ${clock(e.startMs)}`} onClick={() => listen(key, e)}>
            {on ? <Square size={11} aria-hidden="true" /> : <Play size={11} aria-hidden="true" />}{on ? 'Peata' : 'Kuula'}</button> : null}
          {unsure && onConfirm && asking !== key ? <button type="button" className="lesson-ai__notanerror" title="Kuulasin üle: see on õpilase viga" disabled={busy === key} onClick={() => act(key, () => onConfirm(e))}>Viga</button> : null}
          {onDismiss && asking !== key ? <button type="button" className="lesson-ai__notanerror" title="Mudel eksis: see ei ole õpilase viga" onClick={() => { setAsking(key); setReason(''); }}>Pole viga</button> : null}</span>
        {/* the precise rule of a sure correction (P1, 2026-12-16): „Reegel: …” opens the rule card */}
        <FixRule ruleId={errorRuleId(e)} />
        {asking === key ? <div className="lesson-ai__dismiss-form">
          <Input id={`dismiss-reason-${key}`} label="Põhjus (valikuline)" value={reason} maxLength={200} onChange={(event) => setReason(event.target.value)} placeholder="nt õige vorm, kõnetuvastuse viga" />
          <Button variant="secondary" loading={busy === key} onClick={() => act(key, () => onDismiss(e, reason))}>Kinnita „Pole viga”</Button>
          <Button variant="secondary" onClick={() => setAsking('')}>Loobu</Button>
        </div> : null}
      </li>;
    })}</ol> : <p className="form-hint">Eestikeelsetes lausetes vigu ei leitud.</p>}
    {dismissed.length ? <details className="lesson-ai__dismissed">
      <summary>Märgitud „Pole viga” ({dismissed.length})</summary>
      <ol>{dismissed.map((e) => <li key={e.key} className="is-dismissed"><time>{clock(e.startMs)}</time><Diff error={e} />
        <span className="lesson-ai__errors-side">{onRestore ? <button type="button" className="lesson-ai__notanerror" disabled={busy === e.key} onClick={() => act(e.key, () => onRestore(e))}>Taasta</button> : null}</span>
        <small className="lesson-ai__why">{e.review?.byName || 'Õpetaja'} · {dateLabel(e.review?.at)}{e.review?.reason ? ` · „${e.review.reason}”` : ''}</small>
      </li>)}</ol>
    </details> : null}
    {player?.failure ? <p className="form-error" role="alert">{player.failure}</p> : null}
    {failure ? <p className="form-error" role="alert">{failure}</p> : null}
  </div>;
}

// „Pärast tundi”: the learner's error topics and two next steps — homework on them, word cards from his corrected
// sentences (owner 2026-10-12). Both are written only when the teacher presses the button.
export function AfterLesson({ analysis, recording, homework = homeworkService, words = studentWordsService, summaries = lessonSummariesService, compact = false, extra = null }) {
  // outside the app (tests, previews) there may be no signed-in user: then the buttons are not shown
  const user = useContext(AuthContext)?.user || null;
  const [busy, setBusy] = useState('');
  const [done, setDone] = useState({});
  const [error, setError] = useState('');
  const topics = focusTopics(analysis);
  const plan = homeworkFromAnalysis({ analysis, recording });
  const cards = cardsFromErrors(analysis?.errors);
  // „Kokkuvõte vanemale”: the teacher reads and edits the plain text before it goes to the family's lesson summary
  const [parentText, setParentText] = useState(null);
  const parentDraft = recording?.invitationId ? parentNoteFromAnalysis({ analysis }) : '';
  if (!user || !recording?.studentId || (!plan && !cards.length)) return compact && extra ? <div className="lesson-ai__actions">{extra}</div> : null;
  const run = (key, action) => async () => {
    setBusy(key); setError('');
    try { const result = await action(); setDone((current) => ({ ...current, [key]: result })); } catch (failure) { setError(failure?.message || 'Ei õnnestunud.'); } finally { setBusy(''); }
  };
  const giveHomework = run('homework', async () => {
    await homework.create({ ...plan, teacherUid: user?.uid || '', teacherName: user?.displayName || '', createdAt: new Date().toISOString() });
    return `Kodutöö antud: „${plan.task}”, tähtaeg ${plan.due}.`;
  });
  const addCards = run('cards', async () => {
    for (const card of cards) await words.add({ studentId: recording.studentId, invitationId: recording.invitationId || '', user, ...card });
    return `${cards.length} parandatud lauset on õpilase sõnakaartidel.`;
  });
  const sendParent = run('parent', async () => {
    await summaries.appendNote({ invitationId: recording.invitationId, studentId: recording.studentId, text: parentText, user, title: recording.title || '' });
    setParentText(null);
    return 'Kokkuvõte on õpilase ja vanema „Tunnid” all.';
  });
  return <div className={`lesson-ai__after${compact ? ' is-compact' : ''}`}>
    {compact ? null : <b>Pärast tundi</b>}
    {topics.length && !compact ? <ul className="lesson-ai__topics">{topics.map((t) => <li key={t.key || t.topic}><span>{String(t.topic).split('(')[0].trim()}</span><em>{t.count}×{t.teacher ? ` · ${t.teacher} õpetajalt` : ''}</em></li>)}</ul> : null}
    <div className="lesson-ai__actions">
      {plan ? <Button variant={compact ? 'primary' : 'secondary'} loading={busy === 'homework'} disabled={Boolean(done.homework)} onClick={giveHomework}><BookOpen size={15} aria-hidden="true" /> {done.homework ? 'Kodutöö antud' : 'Anna kodutöö teemade järgi'}</Button> : null}
      {parentDraft && parentText === null ? <Button variant="secondary" disabled={Boolean(done.parent)} onClick={() => setParentText(parentDraft)}><Users size={15} aria-hidden="true" /> {done.parent ? 'Kokkuvõte saadetud' : 'Kokkuvõte vanemale'}</Button> : null}
      {cards.length ? <Button variant="secondary" loading={busy === 'cards'} disabled={Boolean(done.cards)} onClick={addCards}><Languages size={15} aria-hidden="true" /> {done.cards ? 'Kaardid lisatud' : `Lisa parandused kaartidele (${cards.length})`}</Button> : null}
      {extra}
    </div>
    {parentText !== null ? <div className="lesson-ai__parent">
      <label className="textarea-field"><span>Kokkuvõte vanemale ja õpilasele (ainult teemad, mitte transkriptsioon)</span>
        <textarea rows="8" maxLength={2000} value={parentText} onChange={(event) => setParentText(event.target.value)} /></label>
      <div className="lesson-ai__actions">
        <Button loading={busy === 'parent'} disabled={!parentText.trim()} onClick={sendParent}>Saada</Button>
        <Button variant="secondary" onClick={() => setParentText(null)}>Loobu</Button>
      </div>
    </div> : null}
    {done.parent ? <p className="form-hint" role="status">{done.parent}</p> : null}
    {done.homework ? <p className="form-hint" role="status">{done.homework}</p> : null}
    {done.cards ? <p className="form-hint" role="status">{done.cards}</p> : null}
    {error ? <p className="form-error" role="alert">{error}</p> : null}
  </div>;
}

const SUMMARY_PARTS = [['meeldis', 'Meeldis / aktiivne', 'is-good'], ['raske', 'Oli raske', 'is-hard'], ['jargmiseks', 'Järgmiseks tunniks', 'is-next']];
// The didactic analysis made on the school Mac with local models (nothing leaves the Mac). Teacher and admins only.
// „Tee tööleht vigadest”: the learner's own sentences of this lesson as a draft in the constructor (not saved yet)
function useErrorsDraft(recording, analysis) {
  const navigate = useNavigate();
  const usable = countableErrors(analysis?.errors).length;
  const open = () => {
    const date = recording?.startedAt ? new Date(recording.startedAt).toLocaleDateString('et-EE', { day: 'numeric', month: 'numeric' }) : '';
    const document = errorsWorksheet({ errors: analysis?.errors || [], studentName: recording?.studentName || '', date });
    if (document) navigate('/library/worksheets/new', { state: { document, from: 'lesson-errors' } });
  };
  return { usable, open };
}

// `parts` (owner OK 2026-12-09, „Tunni analüüs”): the window shows the AI summary and the error list in two folded
// blocks; the next-step buttons („Pärast tundi”, „Tee tööleht vigadest”) moved up to „Korda järgmiseks tunniks”
export function LessonAi({ analysis: given, recording = null, reviewService = lessonRecordingsService, onChanged = null, homeworkServices = null, parts = ['summary', 'after', 'errors', 'draft'] }) {
  const user = useContext(AuthContext)?.user || null;
  // „Pole viga” marks made here are shown at once; the saved ones come with the recording (errorReview.js)
  const [marks, setMarks] = useState({});
  const raw = recording?.analysisRaw || given;
  const analysis = useMemo(() => (Array.isArray(raw?.errors) ? applyErrorReview(raw, { ...(recording?.errorReview || {}), ...marks }) : raw), [raw, recording?.errorReview, marks]);
  const draft = useErrorsDraft(recording, analysis);
  // „▶ Kuula” at each error: the lesson's audio while it is kept (60 days), through the same service as „Hetked”
  const segments = useMemo(() => playableSegments(recording), [recording]);
  const { audioRef, ...player } = useClipPlayer(reviewService);
  const listening = Boolean(reviewService?.audioUrl && segments.length);
  const has = (part) => parts.includes(part);
  if (!analysis || analysis.error || (!analysis.summary && !analysis.errors)) return null;
  const canReview = Boolean(user && recording?.id && reviewService?.dismissError);
  const dismiss = async (error, reason) => {
    const { key, entry } = await reviewService.dismissError({ recording, error, reason, user });
    setMarks((current) => ({ ...current, [key]: entry }));
    onChanged?.();
  };
  const canConfirm = Boolean(canReview && reviewService?.confirmError);
  const confirm = async (error) => {
    const { key, entry } = await reviewService.confirmError({ recording, error, user });
    setMarks((current) => ({ ...current, [key]: entry }));
    onChanged?.();
  };
  const restore = async (error) => {
    const { key, undoneAt } = await reviewService.restoreError({ recording, key: error.key, user });
    setMarks((current) => ({ ...current, [key]: { ...error.review, undoneAt } }));
    onChanged?.();
  };
  const s = analysis.summary;
  return <section className="lesson-ai" aria-label="Tunni analüüs (AI)">
    {has('summary') ? <header><Sparkles size={15} aria-hidden="true" /><b>AI analüüs</b><small>kohalik mudel kooli arvutis · ainult õpetajale · kontrolli üle</small></header> : null}
    {has('summary') && s?.kokkuvote ? <p>{s.kokkuvote}</p> : null}
    {has('summary') && s ? <div className="lesson-ai__parts">{SUMMARY_PARTS.filter(([k]) => s[k]?.length).map(([k, label, cls]) => (
      <div key={k} className={cls}><b>{label}</b><ul>{s[k].map((t, i) => <li key={i}>{t}</li>)}</ul></div>
    ))}</div> : null}
    {has('after') ? <AfterLesson analysis={analysis} recording={recording} /> : null}
    {has('errors') && Array.isArray(analysis.errors) ? <LearnerErrors errors={analysis.errors} dismissed={analysis.dismissedErrors || []} onDismiss={canReview ? dismiss : null} onRestore={canReview ? restore : null} onConfirm={canConfirm ? confirm : null} segments={segments} player={listening ? player : null} /> : null}
    {has('errors') && listening ? <audio ref={audioRef} preload="none" hidden aria-hidden="true" /> : null}
    {has('draft') && draft.usable ? <div><Button variant="secondary" onClick={draft.open}><FilePlus2 size={15} aria-hidden="true" /> Tee tööleht vigadest ({draft.usable})</Button></div> : null}
    {has('errors') && recording && Array.isArray(analysis.errors) && analysis.errors.length ? <ErrorHomework analysis={analysis} recording={recording} services={homeworkServices || undefined} /> : null}
  </section>;
}

const VERDICT_TONE = { good: 'Hea tund', watch: 'Üks asi vajab tähelepanu', alarm: 'Vajab tähelepanu', none: 'Liiga vähe kõnet' };
const CHANGE = { better: '✓ tavalisest parem', worse: '✗ tavalisest halvem' };
// „Tunni hinnang” (owner 2026-12-08): the conclusion of one lesson first — one sentence, four criteria with a band and
// the change against the learner's own last lessons, one next step (lessonVerdict.js)
export function LessonVerdict({ recording, history = [] }) {
  const verdict = useMemo(() => {
    const rows = lessonTrend(history.some((r) => r?.id === recording.id) ? history : [...history, recording]);
    const at = rows.findIndex((r) => r.id === recording.id);
    return at === -1 ? null : lessonVerdict(rows[at], rows.slice(0, at));
  }, [recording, history]);
  if (!verdict) return null;
  return <section className={`lesson-verdict is-${verdict.tone}`} aria-label="Tunni hinnang">
    <div className="lesson-verdict__head">
      <span className="lesson-verdict__tone">Tunni hinnang · {VERDICT_TONE[verdict.tone]}</span>
      <p className="lesson-verdict__text">{verdict.verdict}</p>
      {verdict.next ? <p className="lesson-verdict__next"><strong>Järgmises tunnis:</strong> {verdict.next}</p> : null}
    </div>
    {verdict.criteria.length ? <div className="lesson-verdict__grid">{verdict.criteria.map((c) => (
      <div key={c.key} className={`lesson-verdict__tile is-${c.band?.key || 'thin'}`} data-criterion={c.key}>
        <span>{c.label}</span>
        <strong>{c.value === null ? 'ei analüüsitud' : `${String(c.value).replace('.', ',')}${c.unit} · ${c.band.label}`}</strong>
        <small>{c.change ? `${CHANGE[c.change]} (tavaliselt ${String(c.usual).replace('.', ',')}${c.unit})` : c.usual !== null ? `tavaliselt ${String(c.usual).replace('.', ',')}${c.unit}` : 'võrdlust veel pole'}</small>
      </div>))}</div> : null}
  </section>;
}

const DOT = { green: 'is-green', yellow: 'is-yellow', red: 'is-red', gray: 'is-gray' };
const TAG_TONE = { hästi: 'is-green', kordame: 'is-yellow' };
const minutesOf = (recording) => {
  const ends = (recording.transcript || []).map((l) => Number(l.endMs) || 0);
  return ends.length ? Math.max(1, Math.round(Math.max(...ends) / 60000)) : 0;
};

// „ma pean ~~juua~~” → ma pean **jooma**: what was said with the wrong words struck, then the right sentence
function SaidRight({ said, corrected }) {
  const diff = wordDiff(said, corrected);
  const side = (skip, Mark) => diff.filter((w) => w.type !== skip).map((w, k) => <Fragment key={k}>{k ? ' ' : ''}{w.type === 'same' ? w.text : <Mark>{w.text}</Mark>}</Fragment>);
  return <>„{side('ins', 's')}” → {side('del', 'ins')}</>;
}

// „Korda järgmiseks tunniks”: the lesson's error topics (most frequent first) with one of the learner's sentences,
// then the next-step buttons that were under „Pärast tundi” (homework, word cards) and „Tee tööleht vigadest”
function RepeatCard({ report, recording }) {
  const draft = useErrorsDraft(recording, recording.analysis);
  return <section className="lesson-report__card" aria-label="Korda järgmiseks tunniks">
    <h3>Korda järgmiseks tunniks</h3>
    <p className="lesson-report__kicker">Ainult selle ja varasemate tundide asjad, mitte ette</p>
    {report.repeat.length ? <ol className="lesson-report__repeat">{report.repeat.map((item) => (
      <li key={item.key}><span className="lesson-report__n" aria-hidden="true">{item.n}</span>
        <div><b>{item.topic}</b>{item.said ? <small className="lesson-report__ex"><SaidRight said={item.said} corrected={item.corrected} /></small> : null}</div>
        <em>{item.count}× tunnis</em></li>
    ))}</ol> : <p className="form-hint">{Array.isArray(recording.analysis?.errors) ? 'Selles tunnis korduvaid vigu ei leitud.' : 'Vigade teemad ilmuvad, kui AI analüüs on valmis.'}</p>}
    <AfterLesson analysis={recording.analysis} recording={recording} compact
      extra={draft.usable ? <Button variant="secondary" onClick={draft.open}><FilePlus2 size={15} aria-hidden="true" /> Tee tööleht vigadest ({draft.usable})</Button> : null} />
  </section>;
}

// „Kokkuvõttes”: this lesson among the learner's last recorded lessons, tagged as in „Kokkuvõte”, and the way there
function SummaryCard({ report, studentId = '' }) {
  return <section className="lesson-report__card" aria-label="Kokkuvõttes">
    <h3>Kokkuvõttes</h3>
    <p className="lesson-report__kicker">See tund õpilase üldpildis</p>
    <ul className="lesson-report__lessons">{report.recent.map((r) => (
      <li key={r.id} className={r.current ? 'is-current' : undefined}><span>{r.date}</span>
        <div><b>{r.title}</b>{r.note ? <small>{r.note}</small> : null}</div>
        {r.tag ? <span className={`lesson-report__tag ${TAG_TONE[r.tag] || ''}`}>{r.tag}</span> : <span />}</li>
    ))}</ul>
    {report.typical ? <ul className="lesson-report__flow"><li>Tüüpvead: {report.typical.topic} nüüd <b>{report.typical.total}×</b> (selles tunnis +{report.typical.thisLesson})</li></ul> : null}
    {report.studentId || studentId ? <Link className="button button--secondary lesson-report__open" to={`/students/${encodeURIComponent(report.studentId || studentId)}?tab=summary`}>Ava Profiil <ArrowRight size={15} aria-hidden="true" /></Link> : null}
  </section>;
}

// „Tunni analüüs” (owner OK 2026-12-09, docs/review/tunnianaluus-mockup-2026-12.html): the conclusion first — one
// plain sentence with the next step, five traffic lights, what to repeat, the lesson in the summary (lessonReport.js)
export function LessonReport({ recording, history = [], sheets = null, studentName = '', studentId = '' }) {
  const report = useMemo(() => lessonReport({ recording, history, sheets, name: studentName }), [recording, history, sheets, studentName]);
  if (!report) return null;
  const minutes = minutesOf(recording);
  return <section className={`lesson-report is-${report.tone}`} aria-label="Tunni kokkuvõte">
    <div className="lesson-report__meta">
      {minutes ? <span className="lesson-report__pill">salvestatud {minutes} min</span> : null}
      <span className="lesson-report__pill">{report.compared ? `võrreldud ${report.compared} varasema tunniga` : 'esimene salvestatud tund'}</span>
    </div>
    <div className="lesson-report__verdict">
      <div>
        <span className="lesson-report__tone"><i className={`lesson-report__dot ${report.tone === 'good' ? 'is-green' : report.tone === 'none' ? 'is-gray' : report.tone === 'alarm' ? 'is-red' : 'is-yellow'}`} aria-hidden="true" />{report.toneLabel}</span>
        <p className="lesson-report__headline">{report.headline}</p>
        <p className="lesson-report__evidence">{report.evidence}</p>
      </div>
      {report.next ? <div className="lesson-report__next"><b>Järgmises tunnis</b>{report.next}</div> : null}
    </div>
    {report.lights.length ? <div className="lesson-report__lights">{report.lights.map((l) => (
      <div key={l.key} className={`lesson-report__light ${DOT[l.light]}`} data-light={l.key}>
        <span className="lesson-report__label"><i className={`lesson-report__dot ${DOT[l.light]}`} aria-hidden="true" />{l.label}</span>
        <strong>{l.value}</strong>
        <span className="lesson-report__word">{l.word}</span>
        {l.detail ? <small>{l.detail}</small> : null}
      </div>
    ))}</div> : null}
    <PlanCheck recording={recording} />
    <div className="lesson-report__grid">
      <RepeatCard report={report} recording={recording} />
      <SummaryCard report={report} studentId={studentId} />
    </div>
  </section>;
}

// the old blocks stay, folded, so nothing is lost (owner 2026-12-09)
function Fold({ title, hint, children, open = false }) {
  return <details className="lesson-fold" open={open || undefined}>
    <summary><b>{title}</b>{hint ? <span>{hint}</span> : null}</summary>
    <div className="lesson-fold__body">{children}</div>
  </details>;
}

const WAITING = {
  recording: 'Tund on veel salvestamisel.',
  uploaded: 'Salvestis on üles laaditud. Tekst ilmub siia, kui kooli arvuti on selle tekstiks teinud (tavaliselt mõne minuti jooksul).',
  transcribing: 'Teen tekstiks… Tekst ilmub siia mõne minuti jooksul.',
  failed: 'Tekstiks tegemine ebaõnnestus.',
};

// The text of one recording as it is now: analysis + transcript when done, otherwise what it waits for.
// „Hetked” (the teacher's marks from the room) and the lesson's audio come first, whatever the text's status.
// `isAdmin`: „Kuidas õpilane räägib” (analysis.profile) is a two-week pilot for admins only (owner 2026-12-09).
export function RecordingText({ recording, transcriber = null, reviewService, onChanged = null, moments = [], history = [], sheets = null, studentName = '', studentId = '', isAdmin = false, level = '' }) {
  const marks = <LessonMoments recording={recording} moments={moments} errors={Array.isArray(recording.analysis?.errors) ? recording.analysis.errors : []} service={reviewService || lessonRecordingsService} />;
  if (recording.status === RECORDING_STATUS.done) {
    const ai = analysisStatus(recording, transcriber || {});
    const errors = Array.isArray(recording.analysis?.errors) ? recording.analysis.errors.length : null;
    const hasSummary = Boolean(recording.analysis?.summary && !recording.analysis.error);
    const words = (who) => wordsIn(recording.transcript.filter((l) => l.speaker === who));
    return recording.transcript?.length
      ? <>
        <LessonReport recording={recording} history={history} sheets={sheets} studentName={studentName} studentId={studentId} />
        <OwnPracticeBlock recording={recording} studentName={studentName} isAdmin={isAdmin} service={reviewService?.lessonPractice ? reviewService : lessonRecordingsService} />
        {isAdmin ? <SpeechProfileBlock recording={recording} history={history} studentName={studentName} studentId={studentId} /> : null}
        {marks}
        {ai && ai.key !== 'ready' ? <p className={`lesson-ai__status is-${ai.key}`} role="status">{ai.label}</p> : null}
        {errors !== null ? <Fold title={`Õpilase vead (${errors})`} hint="mudeli leitud · õpetaja kontrollib · „Pole viga”">
          <LessonAi analysis={recording.analysis} recording={recording} reviewService={reviewService} onChanged={onChanged} parts={['errors']} />
        </Fold> : null}
        {hasSummary ? <Fold title="AI analüüs" hint="kohalik mudel · vene keeles · meeldis / raske / järgmiseks">
          <LessonAi analysis={recording.analysis} recording={recording} reviewService={reviewService} onChanged={onChanged} parts={['summary']} />
        </Fold> : null}
        <Fold title="Arvud ja võrdlus" hint="tunni hinnang · kõne osa · küsimused">
          <LessonVerdict recording={recording} history={history} /><Analysis recording={recording} />
        </Fold>
        <Fold title="Tunni tekst" hint={`${words('student')} + ${words('teacher')} sõna · ▶ kuula rida · ✎ paranda`}><Transcript recording={recording} editable isAdmin={isAdmin} level={level} audio={reviewService?.audioUrl ? reviewService : lessonRecordingsService} /></Fold>
      </>
      : <>{marks}<p className="form-hint">Salvestisest ei leitud kõnet (liiga lühike või vaikne).</p></>;
  }
  return <>{marks}<p className="form-hint">{WAITING[recording.status] || WAITING.uploaded}{recording.error ? ` ${recording.error}` : ''}</p></>;
}

// Teacher/admin: the student's Live Classroom lessons; each opens the lesson analysis (transcript) or its board.
// `inline` (one lesson opened from the student card): the text of each recording is shown right away.
export default function LessonsCard({ rows, studentId, loading, error, onReload, inline = false, transcriberService, history: allLessons = null, sheets = null, studentName = '', isAdmin = false, level = '' }) {
  const [open, setOpen] = useState(null);
  const transcriber = useTranscriberStatus(transcriberService ? { service: transcriberService } : {});
  const statuses = rows.map((row) => analysisStatus(row.recording, transcriber));
  // all the learner's recordings: each lesson's verdict compares it with the lessons before it
  // (`history` when the rows are only a part of them, e.g. one day opened from the student card)
  const history = useMemo(() => allLessons || rows.map((row) => row.recording).filter(Boolean), [allLessons, rows]);
  // while an analysis is waiting or running the list refreshes itself, so „valmis” appears without a reload
  const pendingAi = statuses.some((st) => st && (st.key === 'waiting' || st.key === 'running'));
  useEffect(() => {
    if (!pendingAi || !onReload) return undefined;
    const timer = globalThis.setInterval(onReload, 30 * 1000);
    return () => globalThis.clearInterval(timer);
  }, [pendingAi, onReload]);
  return (
    <Card>
      <div className="section-heading"><div><span className="eyebrow">Live Classroom · ainult õpetajale</span><h2>Tunnid</h2></div>{onReload ? <Button variant="secondary" onClick={onReload}>Värskenda</Button> : null}</div>
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      {loading ? <LoadingState inline className="form-hint" label="Laen…" /> : rows.length ? (
        <div className="simple-list lesson-rows">{rows.map((row) => {
          const r = row.recording;
          const status = r ? (STATUS[r.status] || STATUS.uploaded) : null;
          return <div key={row.key} className={inline && r ? 'lesson-rows__item is-inline' : undefined}>
            <div><strong>{r ? dateLabel(r.startedAt) : dateLabel(row.at)} · {row.title}</strong><span>{r ? `${r.teacherName || 'Õpetaja'} · salvestatud${r.parts?.length > 1 ? ` (${r.parts.length} osas)` : ''}` : row.pageId ? 'ainult tahvel' : 'salvestamata'}{row.moments?.length ? ` · hetki ${row.moments.length}` : ''}{row.pageTitle ? ` · leht „${row.pageTitle}”` : ''}</span></div>
            {status ? <span className="lesson-rows__badges"><Badge tone={status[1]}>{status[0]}</Badge>{(() => { const ai = analysisStatus(r, transcriber); return ai ? <Badge tone={ai.tone}>{ai.key === 'ready' ? 'AI analüüs' : ai.key === 'running' ? ai.label : ai.key === 'failed' ? 'AI viga' : 'AI ootab'}</Badge> : null; })()}</span> : null}
            <span className="lesson-rows__actions">
              {r && !inline ? <Button variant="secondary" onClick={() => setOpen(r)}><BarChart3 size={15} /> Tunni analüüs</Button> : null}
              {r || row.pageId ? <Link className="button button--secondary" to={`/board/${studentId}${row.pageId ? `?page=${encodeURIComponent(row.pageId)}` : ''}`}><PenLine size={15} /> Tahvel</Link> : null}
            </span>
            {inline && r ? <div className="lesson-rows__text"><RecordingText recording={r} transcriber={transcriber} reviewService={transcriberService} onChanged={onReload} moments={row.moments || []} history={history} sheets={sheets} studentName={studentName} studentId={studentId} isAdmin={isAdmin} level={level} /></div> : null}
            {!r && row.moments?.length ? <div className="lesson-rows__text"><LessonMoments moments={row.moments} /></div> : null}
          </div>;
        })}</div>
      ) : <EmptyState title="Live Classroomi tunde veel ei ole" description="Tund ilmub siia, kui see on salvestatud või tahvlile on tehtud tunnileht." />}
      {open ? <Modal open title={`Tunni analüüs · ${dateLabel(open.startedAt)} · ${open.title || 'Tund'}`} onClose={() => setOpen(null)} className="modal--transcript">
        {(() => {
          const row = rows.find((item) => item.recording?.id === open.id);
          return <RecordingText recording={row?.recording || open} transcriber={transcriber} reviewService={transcriberService} onChanged={onReload} moments={row?.moments || []} history={history} sheets={sheets} studentName={studentName} studentId={studentId} isAdmin={isAdmin} level={level} />;
        })()}
      </Modal> : null}
    </Card>
  );
}
