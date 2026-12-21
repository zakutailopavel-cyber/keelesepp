import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronRight, ClipboardPlus, EarOff, X } from 'lucide-react';
import { lessonRecordingsService } from '../../services/firebase/lessonRecordings.js';
import { lessonMomentsService } from '../../services/firebase/lessonMoments.js';
import { homeworkService } from '../../services/firebase/homework.js';
import { STATUS_LABEL, agoLabel, correctedSentence, filterLabel, hintAsError, hintQueue, hintTokens, isLagging, lessonClock, lineTokens, liveStatus } from './liveSpeech.js';
import { liveErrorKey, useLiveErrorActions, useLiveLines } from './useLiveSpeech.js';
import LiveAudioButton from './LiveAudioButton.jsx';
import './liveSpeech.css';

// what the teacher did with a hint, kept in this browser per recording (a reload does not bring a hint back)
const storeKey = (recordingId) => `ks-abiline:${recordingId}`;
const readHandled = (recordingId) => {
  try { return recordingId ? JSON.parse(globalThis.localStorage?.getItem(storeKey(recordingId)) || '{}') || {} : {}; } catch { return {}; }
};
function useHandledHints(recordingId) {
  const saved = useMemo(() => readHandled(recordingId), [recordingId]);
  const [mine, setMine] = useState({ id: '', map: {} });
  const handled = mine.id === recordingId ? mine.map : saved;
  const mark = useCallback((id, how) => {
    setMine((current) => {
      const base = current.id === recordingId ? current.map : readHandled(recordingId);
      const next = { ...base, [id]: how };
      try { if (recordingId) globalThis.localStorage?.setItem(storeKey(recordingId), JSON.stringify(next)); } catch { /* private mode */ }
      return { id: recordingId, map: next };
    });
  }, [recordingId]);
  return [handled, mark];
}

/**
 * „Abiline” (Abiline v2, owner OK on mockup A 2026-12-21, printimiseks/abiline-makett-v2; first version „Õpilane räägib ·
 * otse” 2026-12-20). The school Mac turns the learner's live speech into lines and a short queue of hints
 * (tools/lesson-transcriber/liveHints.js): only errors that are sure, repeated (or a pattern the correction model gets
 * right), not self-corrected, not Russian, not read from the sheet — at most one new one per 2.5 min. The card shows ONE:
 * the learner's sentence with the wrong word struck, the right form, a ready question that lets the learner correct
 * himself, and three buttons: „✓ Ütlesin” (a „Hetk” at that place of the recording → „Tunni analüüs” → „Hetked”, next
 * hint), „Kodutöösse” (the sentence as a homework task), „Pole viga” (hidden here, and a „Pole viga” mark on the
 * recording — the same errorReview / analyzerFeedback the lesson analysis learns from). The running text is folded under
 * „Kõik read (N)” in grey. Teacher only — the room never renders it for the learner, Storage lets only the recording's
 * teacher and admins read the lines. An older lines file without hints shows „Kõik korras” and the lines.
 */
export default function LiveSpeechCard({
  invitation, user, recording = null, consent = null, transcriber = {}, feed = null, actions = null,
  service = lessonRecordingsService, moments = lessonMomentsService, homework = homeworkService, loops,
}) {
  const recordingId = recording?.id || '';
  const own = useLiveLines(feed ? '' : recordingId, service);
  const { lines, skipped, failed, audioUrl, hints = [], summary = { total: lines?.length || 0, selfCorrected: 0, reading: false, lagMs: 0, waiting: 0 } } = feed || own;
  const ownActions = useLiveErrorActions({ invitation, user, recording, moments, homework, ...(loops ? { loops } : {}) });
  const { done, busy, note, act } = actions || ownActions;
  const status = liveStatus({ recording: Boolean(recordingId), consent, transcriber });
  const [handled, markHandled] = useHandledHints(recordingId);
  const [open, setOpen] = useState(false);
  const [dismissNote, setDismissNote] = useState('');
  const [saidNote, setSaidNote] = useState(false); // „✓ Ütlesin” also starts the error's „Vea ring” in Harjuta
  const [picked, setPicked] = useState(null); // an error picked in „Kõik read”: { line, error }

  const newestMs = lines.length ? lines[lines.length - 1].startMs : 0;
  const queue = useMemo(() => hintQueue(hints, handled, newestMs), [hints, handled, newestMs]);
  const hint = queue[0] || null;
  const lag = status === 'listening' && isLagging(summary);
  const hintLine = hint ? lines.find((l) => l.seq === hint.lineSeq) : null;

  // newest at the bottom of „Kõik read”: follow it unless the teacher scrolled up to read
  const listRef = useRef(null);
  const follow = useRef(true);
  useEffect(() => {
    const el = listRef.current;
    if (el && follow.current) el.scrollTop = el.scrollHeight;
  }, [lines, open]);
  const onScroll = () => {
    const el = listRef.current;
    if (el) follow.current = el.scrollHeight - el.scrollTop - el.clientHeight < 40;
  };

  const onSaid = async (kind) => {
    if (!hint) return;
    const { line, error } = hintAsError(hint);
    if (await act(line, error, kind)) {
      markHandled(hint.id, kind === 'mark' ? 'said' : 'homework');
      setSaidNote(kind === 'mark');
    }
  };
  const onDismiss = async () => {
    if (!hint) return;
    const current = hint;
    markHandled(current.id, 'dismissed');
    setDismissNote('');
    // a „Pole viga” mark on the recording teaches the analysis (analysis.js dismissedPairs); failing it hides the hint anyway
    if (typeof service?.dismissError === 'function' && recording?.id) {
      try {
        await service.dismissError({
          recording, user, reason: 'Otse tunnis (Abiline)',
          error: { said: current.sentence, corrected: correctedSentence(current.sentence, current), kind: current.label, startMs: current.startMs, source: 'gec' },
        });
      } catch { setDismissNote('Peidetud. Märget „Pole viga” ei saanud salvestada.'); }
    }
  };
  const hintDone = hint ? done[liveErrorKey(hintAsError(hint).line, { index: 0 })] || {} : {};

  const statusLabel = lag ? `~${Math.max(1, Math.round(summary.lagMs / 1000))} s hiljem` : STATUS_LABEL[status];
  const statusClass = lag ? 'lagging' : status;
  const foot = lag && summary.waiting ? `${summary.waiting} lõiku ootab` : summary.selfCorrected ? `Ise parandas ${summary.selfCorrected}×` : skipped ? `${skipped} lõiku jäi vahele` : '';

  let body = null;
  if (open) body = null; // „Kõik read” open: the list takes the card (mockup „Kõik read lahti”)
  else if (hint) {
    body = <div className="lr-hint">
      <div className="lr-hint__meta">
        <span className="lr-chip">{hint.label}</span>
        {hint.count > 1 ? <span className="lr-chip is-warn">{hint.count}× tunnis</span> : null}
        <span className="lr-hint__ago">{agoLabel(hint.startMs, newestMs)}</span>
        {hintLine ? <LiveAudioButton line={hintLine} audioUrl={audioUrl} className="lr-hint__play" /> : null}
      </div>
      <p className="lr-hint__sentence">
        {hintTokens(hint).map((t, i) => (t.said ? <s key={i} className="lr-hint__said">{t.said}</s>
          : t.gap ? <span key={i} className="lr-hint__gap" aria-label="siit puudub sõna">‸</span>
            : <span key={i} className={t.glue ? 'is-glue' : ''}>{t.text}</span>))}
      </p>
      <p className="lr-hint__fix"><span aria-hidden="true">→</span> {hint.context ? <span>{hint.context} </span> : null}<b>{hint.fix || '(ära ütle)'}</b><span className="lr-chip is-ok"><Check size={13} aria-hidden="true" /> õige</span></p>
      {hint.prompt ? <div className="lr-hint__ask"><small>Küsi</small><p>{hint.prompt}</p></div> : null}
      <div className="lr-hint__actions">
        <button type="button" className="lr-hint__btn is-primary" disabled={Boolean(busy)} onClick={() => onSaid('mark')}><Check size={15} aria-hidden="true" /> Ütlesin</button>
        <button type="button" className="lr-hint__btn" disabled={Boolean(busy) || hintDone.homework} onClick={() => onSaid('homework')}>Kodutöösse</button>
        <button type="button" className="lr-hint__btn is-quiet" disabled={Boolean(busy)} onClick={onDismiss}>Pole viga</button>
      </div>
      {note ? <p className="lr-live__note" role="alert">{note}</p> : null}
    </div>;
  } else if (status !== 'listening') {
    body = <div className="lr-well"><p>{failed ? 'Otse teksti ei saa lugeda (õigused).' : status === 'consent' ? 'Ei salvesta.' : status === 'offline' ? 'Kooli Mac pole kättesaadav — tekst tuleb pärast tundi.' : status === 'off' ? 'Otse tekst on Macis välja lülitatud.' : 'Vihjed tulevad, kui tund salvestub.'}</p></div>;
  } else if (summary.reading) {
    body = <div className="lr-well is-tint"><strong>Loeb lehelt — ei kontrolli</strong><p>Tekst on sama mis lehel. Vigu ei näita, kuni õpilane hakkab ise rääkima.</p></div>;
  } else if (lag) {
    body = <div className="lr-well is-warn"><strong>Mac jääb maha</strong><p>Vihjed tulevad hiljem. Tund salvestub edasi, terve tekst on pärast tundi „Tunni analüüsis”.</p></div>;
  } else {
    body = <div className="lr-well"><strong>Kõik korras.</strong><p>Vihje tuleb, kui sama viga kordub.{summary.selfCorrected ? ` Õpilane parandas ise ${summary.selfCorrected}×.` : ''}</p></div>;
  }

  return <section className="lr-live" aria-label="Abiline · kõne">
    <header className="lr-live__head">
      <h3>Abiline</h3>
      {queue.length && !open ? <span className="lr-chip is-count" aria-label={`vihje 1, kokku ${queue.length}`}>1 / {queue.length}</span> : null}
      <span className={`lr-live__status is-${statusClass}`} role="status"><i aria-hidden="true" />{statusLabel}</span>
    </header>
    {body}
    {dismissNote ? <p className="lr-live__note" role="alert">{dismissNote}</p> : null}
    {saidNote && !open ? <p className="lr-live__hint-note">Homme hommikul Harjutuses: vali õige · ütle valjusti · uus lause (kordus 7 ja 21 päeva pärast).</p> : null}
    <div className="lr-live__fold">
      <button type="button" className="lr-live__toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        {open ? <ChevronDown size={15} aria-hidden="true" /> : <ChevronRight size={15} aria-hidden="true" />} Kõik read ({summary.total || lines.length})
      </button>
      <span className="lr-live__foot">{open ? (hint ? <button type="button" className="lr-live__back" onClick={() => setOpen(false)}>tagasi vihje juurde</button> : null) : foot}</span>
    </div>
    {open ? (lines.length ? <ol className="lr-live__lines" ref={listRef} onScroll={onScroll}>
      {lines.map((line) => <li key={line.key} className={`${line.checking ? 'is-checking' : ''}${line.filter ? ' is-filtered' : ''}`}>
        <time>{lessonClock(line.startMs)}</time>
        <span className="lr-live__text">
          {line.filter ? <>{line.text} <span className="lr-chip is-small" title={line.lang === 'ru' ? 'Vene keeles — ei kontrolli' : undefined}>{filterLabel(line)}</span></>
            : lineTokens(line).map((token, i) => {
              if (!token.error || token.error.unsure) return <span key={i}>{token.text ?? ''}{token.text ? ' ' : ''}</span>;
              const key = liveErrorKey(line, token.error);
              return <Fragment key={i}><button type="button" className={`lr-live__err${done[key]?.mark ? ' is-confirmed' : ''}${picked && liveErrorKey(picked.line, picked.error) === key ? ' is-picked' : ''}`}
                title="Vali: vigade hulka, kodutöösse või valesti kuuldud" onClick={() => setPicked({ line, error: token.error })}>
                {token.insert ? null : <><u>{token.text}</u> </>}<b className="lr-live__fix">→ {token.error.fix || '(ära ütle)'}</b>{done[key]?.mark ? <Check size={13} aria-label="vigade hulgas" /> : null}
              </button>{' '}</Fragment>;
            })}
        </span>
        <LiveAudioButton line={line} audioUrl={audioUrl} />
      </li>)}
    </ol> : <p className="lr-live__empty">Kui õpilane räägib, ilmub tema tekst siia mõne sekundi pärast.</p>) : null}
    {open && picked ? <ErrorHelper picked={picked} done={done[liveErrorKey(picked.line, picked.error)] || {}} busy={busy} note={note} onAct={(kind) => act(picked.line, picked.error, kind)} onClose={() => setPicked(null)} /> : null}
  </section>;
}

// one error picked in „Kõik read” (any line, not only a hint): the actions of the first live card stay available
function ErrorHelper({ picked, done, busy, note, onAct, onClose }) {
  return <div className="lr-live__helper" role="group" aria-label="Viga">
    <div className="lr-live__helper-head">
      <p><s>{picked.error.said || '…'}</s> → <b className="lr-live__fix">{picked.error.fix || '(ära ütle)'}</b></p>
      <button type="button" className="lr-live__close" aria-label="Sulge" onClick={onClose}><X size={15} /></button>
    </div>
    <div className="lr-live__actions">
      <button type="button" className="lr-hint__btn is-primary" disabled={Boolean(busy) || done.mark} onClick={() => onAct('mark')}><Check size={14} /> {done.mark ? 'Vigade hulgas' : 'Vigade hulka'}</button>
      <button type="button" className="lr-hint__btn" disabled={Boolean(busy) || done.homework} onClick={() => onAct('homework')}><ClipboardPlus size={14} /> {done.homework ? 'Kodutöös' : 'Kodutöösse'}</button>
      <button type="button" className="lr-hint__btn is-quiet" title="Õpilane ütles õigesti, masin kuulis valesti" disabled={Boolean(busy) || done.misheard} onClick={() => onAct('misheard')}><EarOff size={14} /> {done.misheard ? 'Märgitud' : 'Valesti kuuldud'}</button>
    </div>
    {done.mark ? <p className="lr-live__hint-note">Homme hommikul Harjutuses: vali õige · ütle valjusti · uus lause (kordus 7 ja 21 päeva pärast).</p> : null}
    {note ? <p className="lr-live__note" role="alert">{note}</p> : null}
  </div>;
}
