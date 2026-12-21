import { useEffect, useRef, useState } from 'react';
import { Check, ClipboardPlus, EarOff, X } from 'lucide-react';
import { lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import { lessonMomentsService } from '../../services/firebase/lessonMoments.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { STATUS_LABEL, lessonClock, lineTokens, liveStatus } from './liveSpeech.js';
import { liveErrorKey, useLiveErrorActions, useLiveLines } from './useLiveSpeech.js';
import LiveAudioButton from './LiveAudioButton.jsx';
import './liveSpeech.css';

/**
 * „Õpilane räägib · otse” (owner 2026-12-20, mockup „live-abiline”): the learner's own words a few seconds after they
 * were said (only the learner's audio track), errors underlined in red with the fix in green. A tap on an error opens
 * „Abiline”: „✓ Vigade hulka” saves a „Hetk” mark with the error at that place of the recording (it shows in „Tunni
 * analüüs” → „Hetked” and plays from there), „Lisa kodutöösse” gives the sentence as a homework task. Teacher only —
 * the room never renders it for the learner, and Storage rules let only the recording's teacher and admins read the lines.
 * ▶ next to a line plays the learner's kept short file (LiveAudioButton, URL asked on the press).
 * `feed` (useLiveLines) and `actions` (useLiveErrorActions): LiveRoom shares them with Kiht 1 „Abiline”; without them
 * the card reads and acts on its own.
 */
export default function LiveSpeechCard({
  invitation, user, recording = null, consent = null, transcriber = {}, feed = null, actions = null,
  service = lessonRecordingsService, moments = lessonMomentsService, homework = homeworkService, loops,
}) {
  const recordingId = recording?.id || '';
  const own = useLiveLines(feed ? '' : recordingId, service);
  const { lines, skipped, failed, audioUrl } = feed || own;
  const ownActions = useLiveErrorActions({ invitation, user, recording, moments, homework, ...(loops ? { loops } : {}) });
  const { done, busy, note, act: run } = actions || ownActions;
  const status = liveStatus({ recording: Boolean(recordingId), consent, transcriber });

  // newest at the bottom: follow it unless the teacher scrolled up to read
  const listRef = useRef(null);
  const follow = useRef(true);
  useEffect(() => {
    const el = listRef.current;
    if (el && follow.current) el.scrollTop = el.scrollHeight;
  }, [lines]);
  const onScroll = () => {
    const el = listRef.current;
    if (el) follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
  };

  const [picked, setPicked] = useState(null); // { line, error }
  const keyOf = liveErrorKey;
  const act = (kind) => (picked ? run(picked.line, picked.error, kind) : null);
  const pickedDone = picked ? done[keyOf(picked.line, picked.error)] || {} : {};

  return <section className="lr-live" aria-label="Õpilane räägib · otse">
    <header className="lr-live__head">
      <h3>Õpilane räägib · otse</h3>
      <span className={`lr-live__status is-${status}`} role="status"><i aria-hidden="true" />{STATUS_LABEL[status]}</span>
    </header>
    {lines.length ? <ol className="lr-live__lines" ref={listRef} onScroll={onScroll} aria-live="polite">
      {lines.map((line) => <li key={line.key} className={line.checking ? 'is-checking' : ''}>
        <time>{lessonClock(line.startMs)}</time><LiveAudioButton line={line} audioUrl={audioUrl} />{' '}
        {lineTokens(line).map((token, i) => {
          if (!token.error) return <span key={i}>{token.text} </span>;
          const key = keyOf(line, token.error);
          const confirmed = done[key]?.mark;
          const cls = `lr-live__err${token.error.unsure ? ' is-unsure' : ''}${confirmed ? ' is-confirmed' : ''}${picked && keyOf(picked.line, picked.error) === key ? ' is-picked' : ''}`;
          const title = token.error.unsure ? 'Võib olla valesti kuuldud — kontrolli' : 'Vali: vigade hulka või kodutöösse';
          return <button key={i} type="button" className={cls} title={title} onClick={() => setPicked({ line, error: token.error })}>
            {token.insert ? <b className="lr-live__fix">+ {token.insert}</b> : <><u>{token.text}</u> <b className="lr-live__fix">→ {token.error.fix || '(ära ütle)'}</b></>}
            {confirmed ? <Check size={13} aria-label="vigade hulgas" /> : null}
          </button>;
        })}
      </li>)}
    </ol> : <p className="lr-live__empty">{failed ? 'Otse teksti ei saa lugeda (õigused).' : status === 'listening' ? 'Kui õpilane räägib, ilmub tema tekst siia mõne sekundi pärast.' : status === 'consent' ? 'Ei salvesta.' : status === 'offline' ? 'Kooli Mac pole kättesaadav — tekst tuleb pärast tundi.' : 'Tekst ilmub, kui tund salvestub.'}</p>}

    {picked ? <div className="lr-live__helper" role="group" aria-label="Abiline">
      <div className="lr-live__helper-head">
        <strong>Abiline</strong>
        <button type="button" className="lr-live__close" aria-label="Sulge abiline" onClick={() => setPicked(null)}><X size={15} /></button>
      </div>
      <p><s>{picked.error.said || '…'}</s> → <b className="lr-live__fix">{picked.error.fix || '(ära ütle)'}</b>{picked.error.unsure ? <small> · võib olla valesti kuuldud</small> : null}</p>
      <div className="lr-live__actions">
        <button type="button" className="lr-live__btn is-primary" disabled={Boolean(busy) || pickedDone.mark} onClick={() => act('mark')}><Check size={14} /> {pickedDone.mark ? 'Vigade hulgas' : 'Vigade hulka'}</button>
        <button type="button" className="lr-live__btn" disabled={Boolean(busy) || pickedDone.homework} onClick={() => act('homework')}><ClipboardPlus size={14} /> {pickedDone.homework ? 'Kodutöös' : 'Lisa kodutöösse'}</button>
        <button type="button" className="lr-live__btn" title="Õpilane ütles õigesti, masin kuulis valesti" disabled={Boolean(busy) || pickedDone.misheard} onClick={() => act('misheard')}><EarOff size={14} /> {pickedDone.misheard ? 'Märgitud' : 'Valesti kuuldud'}</button>
      </div>
      {pickedDone.mark ? <p className="lr-live__note">Homme hommikul Harjutuses: vali õige · ütle valjusti · uus lause (kordus 7 ja 21 päeva pärast).</p> : null}
      {note ? <p className="lr-live__note" role="alert">{note}</p> : null}
    </div> : null}
    <p className="lr-live__foot">Ainult õpilase hääl · punane = võimalik viga, klõps → vigade hulka{skipped ? ` · ${skipped} lõiku jäi vahele (Mac jõudis maha)` : ''} · terve tekst jääb tunni analüüsi</p>
  </section>;
}
