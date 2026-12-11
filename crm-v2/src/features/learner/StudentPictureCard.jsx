// „Õpilase pilt” — the one card per learner (owner „да” to the mockup 2026-12-11). ONLY renders studentPicture():
// the level now + target + pace + one sentence, 5 criteria on 1–5 dots, „Järgmises tunnis” (3 topics, ≤ 2 examples
// each with „▶ Kuula”) and „Koosta tund nendest” (the existing „Kodutöö vigadest” composer on these topics' errors).
// Staff only (admin + the learner's teacher): the caller (KokkuvoteTab, staff tab of the student card) never renders
// it for students or parents — families see only what the owner opened.
import { useMemo, useState } from 'react';
import { Play, Square } from 'lucide-react';
import { Card } from '../../components/ui/index.js';
import ErrorHomework from '../lesson-recording/ErrorHomework.jsx';
import { groupRecordings } from '../lesson-recording/lessonTimeline.js';
import { ERROR_CLIP_MS, ERROR_LEAD_MS, canPlayAt, playableSegments, useClipPlayer } from '../lesson-recording/recordingAudio.js';
import { WINDOW_DAYS as SPEECH_DAYS } from '../lesson-recording/speechLevel.js';
import { focusHomeworkSource } from './studentPictureCompose.js';
import '../lesson-recording/lessonRecording.css';
import './studentPicture.css';

const firstName = (name = '') => String(name).trim().split(/\s+/)[0] || '';
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function Dots({ score }) {
  return <span className="opilase-pilt__dots" aria-hidden="true">
    {[1, 2, 3, 4, 5].map((n) => <i key={n} className={n <= score ? 'is-on' : ''} />)}
  </span>;
}

/**
 * picture = studentPicture() as is; recordings = the same recordings it was built from (the audio places and the
 * composer's errors); reviewService = lessonRecordingsService (audioUrl) — without it there is no „Kuula”.
 */
export default function StudentPictureCard({ picture, studentName = '', recordings = [], reviewService = null, homeworkServices, now }) {
  const [openKey, setOpenKey] = useState('');
  const { audioRef, ...player } = useClipPlayer(reviewService);
  const lessonsById = useMemo(() => new Map(groupRecordings(Array.isArray(recordings) ? recordings : []).map((l) => [l.id, l])), [recordings]);
  const source = useMemo(() => (picture ? focusHomeworkSource(recordings, picture.nextFocus) : null), [picture, recordings]);
  if (!picture) return null;

  const { level, criteria, nextFocus, confidence, basis } = picture;
  const name = firstName(studentName);
  const scored = criteria.filter((c) => Number.isFinite(c.score1to5));
  const weakest = scored.length ? Math.min(...scored.map((c) => c.score1to5)) : null;
  const meta = basis.speechLessons
    ? `${plural(basis.speechLessons, 'tund', 'tundi')} · ${SPEECH_DAYS} päeva`
    : `${plural(basis.recordedLessons, 'salvestatud tund', 'salvestatud tundi')}`;
  const preliminary = level.confidence === 'esialgne' || (!level.confidence && confidence === 'esialgne');
  const listening = Boolean(reviewService?.audioUrl);
  const listen = (id, lesson, ms) => (player.playingId === id ? player.stop()
    : player.play(playableSegments(lesson), ms, { id, track: 'student', lead: ERROR_LEAD_MS, length: ERROR_CLIP_MS }));

  return (
    <Card className="opilase-pilt" aria-label="Õpilase pilt">
      <header className="opilase-pilt__head">
        <h2>Õpilase pilt{name ? ` · ${name}` : ''}</h2>
        <span className="opilase-pilt__meta">{meta}</span>
      </header>

      <div className="opilase-pilt__level">
        <span className="opilase-pilt__kicker">Tase praegu{preliminary ? <em className="opilase-pilt__tag">esialgne</em> : null}</span>
        {level.now ? <p className="opilase-pilt__big">
          {level.now}{level.target ? <> <span aria-hidden="true">→</span> siht {level.target}</> : null}
          {level.pace ? <span className="opilase-pilt__pace"> · {level.pace}</span> : null}
        </p> : <p className="opilase-pilt__big">Taset pole veel</p>}
        {level.sentence ? <p className="opilase-pilt__sentence">{level.sentence}</p>
          : level.source === 'card' ? <p className="opilase-pilt__sentence">Tase kaardilt — kõneprofiiliga tunde pole veel.</p> : null}
      </div>

      <ul className="opilase-pilt__criteria">
        {criteria.map((c) => {
          const has = Number.isFinite(c.score1to5);
          const weak = has && c.score1to5 === weakest && c.score1to5 <= 2;
          const open = openKey === c.key;
          return <li key={c.key} className={`opilase-pilt__crit${weak ? ' is-weak' : ''}${has ? '' : ' is-empty'}`}>
            <button type="button" className="opilase-pilt__row" title={c.basis} aria-expanded={open} onClick={() => setOpenKey(open ? '' : c.key)}>
              <span className="opilase-pilt__label">{c.label}</span>
              {has ? <><Dots score={c.score1to5} /><span className="sr-only">{c.score1to5} / 5</span></> : <span className="opilase-pilt__none">vähe andmeid</span>}
            </button>
            {open ? <p className="opilase-pilt__basis">{c.basis}</p> : null}
          </li>;
        })}
      </ul>

      <section className="opilase-pilt__next" aria-label="Järgmises tunnis">
        <h3>Järgmises tunnis</h3>
        {nextFocus.length ? <ol>
          {nextFocus.map((t) => <li key={t.key}>
            <p className="opilase-pilt__topic"><b>{t.topic}</b> — {plural(t.count, 'viga', 'viga')}</p>
            {t.examples.length ? <ul className="opilase-pilt__examples">
              {t.examples.map((x, i) => {
                const id = `${t.key}:${i}`;
                const lesson = lessonsById.get(x.recordingId);
                const playable = listening && x.audio && lesson && canPlayAt(x.startMs, playableSegments(lesson));
                const on = player.playingId === id;
                return <li key={id}>
                  <span className="opilase-pilt__said">„{x.said}”</span>
                  {x.correct ? <><span aria-hidden="true"> → </span><span className="opilase-pilt__correct">{x.correct}</span></> : null}
                  {playable ? <button type="button" className={`opilase-pilt__listen${on ? ' is-on' : ''}`} aria-pressed={on} aria-label={on ? 'Peata' : `Kuula: ${x.said}`} onClick={() => listen(id, lesson, x.startMs)}>
                    {on ? <Square size={11} aria-hidden="true" /> : <Play size={11} aria-hidden="true" />}{on ? 'Peata' : 'Kuula'}
                  </button> : null}
                </li>;
              })}
            </ul> : null}
          </li>)}
        </ol> : <p className="opilase-pilt__empty">Analüüsitud tundides vigu pole (või tunde pole veel analüüsitud).</p>}
        {player.failure ? <p className="form-error" role="alert">{player.failure}</p> : null}
        {listening ? <audio ref={audioRef} preload="none" hidden aria-hidden="true" /> : null}
      </section>

      {source ? <div className="opilase-pilt__compose">
        <ErrorHomework analysis={source.analysis} recording={source.recording} label="Koosta tund nendest"
          {...(homeworkServices ? { services: homeworkServices } : {})} {...(now ? { now: new Date(now) } : {})} />
      </div> : null}
    </Card>
  );
}
