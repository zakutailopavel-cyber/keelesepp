import { useContext, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import { Button, Card, EmptyState, LoadingState } from '../../components/ui/index.js';
import { teacherReviewsService } from '../../services/firebase/teacherReviews.js';
import { isOwnerEmail } from '../../utils/roles.js';
import { Transcript } from '../lesson-recording/TranscriptView.jsx';
import { joinRecordingParts } from '../lesson-recording/lessonTimeline.js';
import { useClipPlayer } from '../lesson-recording/recordingAudio.js';
import LessonHelp from './LessonHelp.jsx';
import { clock, dateOf, inLanguage, minutes, responseStatus, statCards, STATUS_LABEL, timelineRuns, timeOf, trackFor } from './teacherReviewModel.js';
import '../lesson-recording/lessonRecording.css';
import './teacherReview.css';

const CLIP_LEAD_MS = 2000;
const CLIP_MS = 25000;

// One item of „Mis oli hea” / „Mida järgmine kord teisiti”: the time and ▶ play that moment of the recording
function Item({ item, canPlay, playing, onPlay }) {
  const at = Number.isFinite(item.atMs) ? item.atMs : null;
  return <li>
    {at !== null ? <span className="tlr-time">{clock(at)}</span> : null}
    {item.title ? <b>{item.title}. </b> : null}{item.text}
    {at !== null && canPlay ? <button type="button" className="tlr-play" aria-pressed={playing} aria-label={`Kuula kohta ${clock(at)}`} onClick={onPlay}>{playing ? '■' : '▶'}</button> : null}
  </li>;
}

// the review itself (also used by the lab page)
export function TeacherReview({ review, response = null, onRespond = null, viewer = null, service = teacherReviewsService, transcript: transcriptSlot = null }) {
  const [answer, setAnswer] = useState(response);
  const [writing, setWriting] = useState(false);
  const [why, setWhy] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const segments = useMemo(() => (Array.isArray(review.segments) ? review.segments.filter((s) => s?.path) : []), [review.segments]);
  const { audioRef, ...player } = useClipPlayer(service);
  const canPlay = Boolean(service?.audioUrl && segments.length);
  const runs = timelineRuns(review.timeline);
  const stats = statCards(review);
  const own = Boolean(viewer?.uid && viewer.uid === review.teacherUid);
  const status = responseStatus(answer);
  const play = (id, item) => {
    if (player.playingId === id) { player.stop(); return; }
    player.play(segments, item.atMs, { id, track: trackFor(item), lead: CLIP_LEAD_MS, length: CLIP_MS });
  };
  const respond = async (kind) => {
    if (!onRespond) return;
    setBusy(true); setError('');
    try {
      const saved = await onRespond({ status: kind, text: kind === 'disagree' ? why : '' });
      setAnswer(saved); setWriting(false);
    } catch (e) {
      setError(e?.message || 'Ei saanud salvestada.');
    } finally { setBusy(false); }
  };
  const lang = inLanguage(review.lang);
  return (
    <Card as="article" className="tlr-review" aria-label="Tunni tagasiside">
      <div className="tlr-top">
        <div>
          <h1>{review.studentLabel} · {dateOf(review.startedAt)} · {timeOf(review.startedAt)}</h1>
          <p>{[review.title, `${minutes(review.numbers?.lessonMs)} min salvestist`, own ? '' : review.teacherName ? `õpetaja ${review.teacherName}` : ''].filter(Boolean).join(' · ')}</p>
        </div>
        <span className="tlr-pill">🔒 {own ? 'ainult sinule' : 'õpetajale ja juhatajale'}</span>
      </div>
      <div className="tlr-stats">
        {stats.map((s) => <div key={s.key} className={`tlr-stat${s.tone ? ` tlr-stat--${s.tone}` : ''}`}><b>{s.value}</b><span>{s.label}</span></div>)}
      </div>
      {runs.length ? <>
        <div className="tlr-legend">Tunni keel ajas</div>
        <div className="tlr-bar" role="img" aria-label={`Tunni keel ajas: sinine = ${lang}, hall = muu keel`}>
          {runs.map((r, i) => <i key={i} className={`is-${r.kind}`} style={{ width: `${r.share}%` }} />)}
        </div>
        <div className="tlr-legend">■ sinine = {lang} · ■ hall = muu keel · tühi = vaikus</div>
      </> : null}
      {/* „Kas tund aitas?” after the four numbers, before „Mis oli hea” (mockup); a v1 review has no block */}
      <LessonHelp review={review} play={{ canPlay, playingId: player.playingId?.startsWith('help-') ? player.playingId.slice(5) : null, onPlay: (id, atMs) => play(`help-${id}`, { atMs, key: 'help' }) }} />
      <div className="tlr-cols">
        <section className="tlr-sec" aria-label="Mis oli hea"><h2>✓ Mis oli hea</h2><ul>
          {(review.good || []).map((item, i) => <Item key={`g${i}`} item={item} canPlay={canPlay} playing={player.playingId === `g${i}`} onPlay={() => play(`g${i}`, item)} />)}
        </ul></section>
        <section className="tlr-sec tlr-sec--fix" aria-label="Mida järgmine kord teisiti"><h2>↻ Mida järgmine kord teisiti</h2><ul>
          {(review.better || []).map((item, i) => <Item key={`b${i}`} item={item} canPlay={canPlay} playing={player.playingId === `b${i}`} onPlay={() => play(`b${i}`, item)} />)}
        </ul></section>
      </div>
      {review.next?.length ? <div className="tlr-next"><b>Järgmiseks tunniks:</b>{review.next.length === 1 ? ` ${review.next[0]}` : <ul>{review.next.map((x, i) => <li key={i}>{x}</li>)}</ul>}</div> : null}
      {canPlay ? <audio ref={audioRef} preload="none" hidden aria-hidden="true" /> : null}
      {player.failure ? <p className="form-error" role="alert">{player.failure}</p> : null}
      <div className="tlr-foot">
        {own && onRespond ? <>
          <Button variant={status === 'read' ? 'primary' : 'secondary'} loading={busy && !writing} onClick={() => respond('read')} disabled={busy}>✓ Loetud</Button>
          <Button variant={status === 'disagree' ? 'primary' : 'secondary'} onClick={() => setWriting((x) => !x)} disabled={busy}>Ei ole nõus — kirjuta miks</Button>
        </> : null}
        {transcriptSlot}
      </div>
      {writing ? <div className="tlr-answer">
        <label htmlFor="tlr-why">Miks sa ei ole nõus? (läheb juhatajale)</label>
        <textarea id="tlr-why" value={why} maxLength={1000} onChange={(e) => setWhy(e.target.value)} placeholder="Nt: õpilane palus vene keeles seletada, sest…" />
        <div className="tlr-answer__row"><Button onClick={() => respond('disagree')} loading={busy} disabled={!why.trim()}>Saada juhatajale</Button><Button variant="secondary" onClick={() => setWriting(false)}>Tühista</Button></div>
      </div> : null}
      {error ? <p className="form-error" role="alert">{error}</p> : null}
      <p className="tlr-status">{status === 'new' ? (own ? 'Märgi loetuks, kui oled läbi vaadanud.' : 'Õpetaja ei ole veel lugenud.') : `${STATUS_LABEL[status]}${answer?.at ? ` · ${dateOf(answer.at)} ${timeOf(answer.at)}` : ''}${status === 'disagree' && answer?.text ? `: „${answer.text}”` : ''}`}</p>
      <p className="tlr-legend">Numbrid on arvutatud salvestisest (kes rääkis, mis keeles, kui kaua); tekst on {review.source === 'llm' ? 'tehisintellekti ettepanek' : 'tehtud reeglite järgi'} — mitte hinne.</p>
    </Card>
  );
}

// „Ava tunni tekst”: the lesson's own text (the recording documents), the same view as on the student's card
function LessonText({ ids, service }) {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState({ loading: false, recording: null, error: '' });
  const toggle = async () => {
    if (open) { setOpen(false); return; }
    setOpen(true);
    if (state.recording) return;
    setState({ loading: true, recording: null, error: '' });
    try {
      const parts = await service.recordingParts(ids);
      setState({ loading: false, recording: joinRecordingParts(parts), error: parts.length ? '' : 'Tunni teksti ei leitud.' });
    } catch {
      setState({ loading: false, recording: null, error: 'Tunni teksti ei saanud avada.' });
    }
  };
  return <>
    <Button variant="secondary" onClick={toggle} aria-expanded={open}>{open ? 'Peida tunni tekst' : 'Ava tunni tekst'}</Button>
    {open ? <div className="tlr-transcript" style={{ flexBasis: '100%' }}>
      {state.loading ? <LoadingState label="Laen tunni teksti…" /> : null}
      {state.error ? <p className="form-error">{state.error}</p> : null}
      {state.recording ? <Transcript recording={state.recording} editable audio={service} /> : null}
    </div> : null}
  </>;
}

export default function TeacherReviewPage({ service = teacherReviewsService }) {
  const { recordingId = '' } = useParams();
  const user = useContext(AuthContext)?.user || null;
  // the loaded lesson's id: another id in the address = still loading (no state reset inside the effect)
  const [loaded, setLoaded] = useState({ id: null, review: null, response: null, error: '' });
  useEffect(() => {
    let alive = true;
    Promise.all([service.review(recordingId), service.response(recordingId).catch(() => null)])
      .then(([review, response]) => { if (alive) setLoaded({ id: recordingId, review, response, error: '' }); })
      .catch((e) => { if (alive) setLoaded({ id: recordingId, review: null, response: null, error: e?.code === 'storage/unauthorized' ? 'Seda tagasisidet näevad ainult tunni õpetaja ja juhataja.' : 'Tagasisidet ei saanud avada.' }); });
    return () => { alive = false; };
  }, [recordingId, service]);
  const state = loaded.id === recordingId ? { ...loaded, loading: false } : { loading: true, review: null, response: null, error: '' };
  const onRespond = ({ status, text }) => service.saveResponse({ recordingId, status, text, user });
  return (
    <div className="page-content tlr-page">
      <p><Link to="/tagasiside">← Kõik tagasisided</Link></p>
      {state.loading ? <LoadingState label="Laen tagasisidet…" /> : null}
      {!state.loading && state.error ? <EmptyState title="Ei saa avada" description={state.error} /> : null}
      {!state.loading && !state.error && !state.review ? <EmptyState title="Tagasisidet veel ei ole" description="See tehakse öösel pärast tunni analüüsi." /> : null}
      {state.review ? <TeacherReview key={recordingId} review={state.review} response={state.response} viewer={user} service={service}
        onRespond={onRespond} transcript={<LessonText ids={state.review.parts || [recordingId]} service={service} />} /> : null}
      {state.review && isOwnerEmail(user?.email) && user?.uid !== state.review.teacherUid ? <p className="tlr-legend">Sina näed seda omanikuna; teised administraatorid ei näe.</p> : null}
    </div>
  );
}
