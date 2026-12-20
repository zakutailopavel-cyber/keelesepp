import { useMemo, useState } from 'react';
import FixDiff from './FixDiff.jsx';
import { ChevronLeft } from 'lucide-react';
import ErrorHomework from '../lesson-recording/ErrorHomework.jsx';
import ErrorLoopBox from './ErrorLoopBox.jsx';
import { useClipPlayer } from '../lesson-recording/recordingAudio.js';
import { ErrorList, Good, Harjuta, LessonRows, Listen, Sheets, Texts, Why } from './SkillDetailPanel.jsx';
import { skillDetail } from './skillDetail.js';
import { skillPage } from './skillPage.js';
import { focusHomeworkSource } from './studentPictureCompose.js';
import './skillDetail.css';
import './profiil.css';

// „Profiil” skill page (owner OK 2026-12-16, docs/review/profiil-maket): opened in place of the tiles, not as a dialog.
// ✓ what goes well · ✗ errors by rule with two real examples · „Koosta tööleht nendest vigadest”; the full lists and
// „Miks see tase” stay one click away. Staff only (the caller is the staff-only „Profiil” tab).

const DATE = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}` : '');

// „＋ Eesmärgiks” (pilot P2): this mistake becomes a goal for the next lessons (GoalsBlock on „Profiil”)
function GoalButton({ e, onGoal }) {
  const [state, setState] = useState('');
  if (!onGoal) return null;
  if (state === 'done') return <span className="pf-chip is-goal">✓ eesmärk</span>;
  const go = async () => { setState('busy'); try { await onGoal(e); setState('done'); } catch { setState('fail'); } };
  return <button type="button" className="pf-goal-add" disabled={state === 'busy'} onClick={go} aria-label={`Tee eesmärgiks: ${e.said}`}>{state === 'fail' ? 'Ei õnnestunud — proovi uuesti' : '＋ Eesmärgiks'}</button>;
}

function Example({ e, lessons, player, listening, onGoal = null }) {
  return (
    <div className="pf-ex">
      {e.correct ? <FixDiff said={e.said} correct={e.correct} /> : <><s>{e.said}</s><i>parandus pole kindel — kuula</i></>}
      <span className="pf-chip" title={e.sheet || undefined}>{e.sheetId ? 'leht ' : ''}{DATE(e.date)}</span>
      <Listen id={e.id} lesson={lessons.get(e.lessonId)} ms={e.startMs} player={player} listening={listening && e.audio} label={e.said} />
      <GoalButton e={e} onGoal={onGoal} />
    </div>
  );
}

export default function SkillPage({ skill, data, now, onBack, reviewService = null, recordings = [], onGoal = null }) {
  const goal = onGoal ? (e) => onGoal(e, skill) : null;
  const detail = useMemo(() => (skill && data ? skillDetail(skill, data, { now }) : null), [skill, data, now]);
  const page = useMemo(() => skillPage(detail), [detail]);
  const { audioRef, ...player } = useClipPlayer(reviewService);
  const [topic, setTopic] = useState('');
  const [all, setAll] = useState(false);
  const [openTopic, setOpenTopic] = useState('');
  const source = useMemo(() => (page?.topics.length && detail?.errors ? focusHomeworkSource(recordings, page.topics.slice(0, 3).map(({ key, count }) => ({ key, count }))) : null), [page, detail, recordings]);
  if (!detail || !page) return null;
  const listening = Boolean(reviewService?.audioUrl);
  const lessons = new Map((detail.rows || []).map((r) => [r.id, r.lesson]));
  const showAll = (key) => { setTopic(key); setAll(true); };
  return (
    <section className="pf-page skd" aria-label={page.label} data-theme-scope="light">
      <div className="pf-page__head">
        <button type="button" className="pf-back" onClick={onBack} aria-label="Tagasi profiili"><ChevronLeft size={22} /></button>
        <h2>{page.label}</h2>
        {page.level ? <span className="pf-lv">{page.level}</span> : null}
      </div>
      {page.source ? <p className="skd-note">{page.source}</p> : null}

      <div className="pf-box is-good">
        <h3>✓ Mis tuleb hästi välja</h3>
        {page.good.length || page.sentences.length ? (
          <ul>
            {page.good.map((g) => <li key={g}>{g}</li>)}
            {page.sentences.map((g) => <li key={g.id}>„{g.text}” <span className="pf-chip">{DATE(g.date)}</span><Listen id={g.id} lesson={lessons.get(g.lessonId)} ms={g.startMs} player={player} listening={listening && g.audio} label={g.text} /></li>)}
          </ul>
        ) : <p className="skd-note">Selle kohta pole veel piisavalt andmeid.</p>}
      </div>

      {/* „Vea ring” (practice/engine/errorLoop.js): the confirmed spoken errors and their proof — staff only */}
      {skill === 'raakimine' && data?.loops?.length ? <ErrorLoopBox loops={data.loops} practice={data.practice} recordings={recordings} /> : null}

      {page.topics.length ? <div className="pf-box is-bad"><h3>✗ Vead reegli kaupa{page.counts.errors ? ` · ${page.counts.errors}` : ''}</h3></div> : null}
      {page.topics.map((t, i) => (
        <div key={t.key} className="pf-err">
          <div className="pf-err__top"><b>{i + 1}. {t.topic}</b><span>{t.count}× · {t.where}</span></div>
          {t.rule ? <p className="pf-rule">{t.rule}</p> : null}
          {(openTopic === t.key && t.all ? t.all : t.examples).map((e) => <Example key={e.id} e={e} lessons={lessons} player={player} listening={listening} onGoal={goal} />)}
          {t.trend ? <p className={`pf-trend ${t.trend.tone ? `is-${t.trend.tone}` : ''}`}>{t.trend.text}</p> : null}
          {t.source === 'sheet' && t.count > t.examples.length ? <button type="button" className="skd-link" onClick={() => setOpenTopic(openTopic === t.key ? '' : t.key)}>{openTopic === t.key ? 'Peida' : `Näita kõiki ${t.count} →`}</button> : null}
          {t.source !== 'sheet' && detail.errors && t.count > t.examples.length ? <button type="button" className="skd-link" onClick={() => showAll(t.key)}>Näita kõiki {t.count} →</button> : null}
        </div>
      ))}
      {detail.texts && !page.topics.length && detail.texts.length ? <p className="skd-note">Kirjatöödes vigu ei leitud.</p> : null}

      {page.wrong.length ? (
        <div className="pf-box is-bad">
          <h3>✗ Valed vastused · {page.wrong.length}</h3>
          <ul className="pf-qs">{page.wrong.slice(0, 8).map((q) => <li key={`${q.sheetId}:${q.n}`}>{q.prompt || `Küsimus ${q.n}`} — vastas <s>{q.given || '—'}</s>{q.answer ? <>, õige: <b>{q.answer}</b></> : null} <span className="pf-chip">{DATE(q.date)}</span></li>)}</ul>
        </div>
      ) : null}

      {source ? <div className="pf-compose"><ErrorHomework analysis={source.analysis} recording={source.recording} label="Koosta tööleht nendest vigadest" /></div> : null}

      {all && detail.errors ? <ErrorList detail={detail} lessons={lessons} player={player} listening={listening} topic={topic} setTopic={setTopic} /> : null}
      {detail.errors && !all ? <button type="button" className="pf-more" onClick={() => showAll('')}>Kõik vead ({detail.errors.length})</button> : null}
      {detail.good?.length > page.sentences.length ? <details className="pf-fold"><summary>Kõik head laused ({detail.good.length})</summary><Good detail={detail} lessons={lessons} player={player} listening={listening} /></details> : null}
      {detail.free?.length ? (
        <details className="pf-fold">
          <summary>Kirjutamisülesanded töölehtedel ({detail.free.length})</summary>
          <ul className="pf-free">{detail.free.map((f) => (
            <li key={f.id}>
              <div className="pf-free__head"><b>{f.sheet}</b><span>{f.task ? `${f.task} · ` : ''}{DATE(f.date)} · {f.words} sõna{f.done ? '' : ' · pooleli'}</span></div>
              <p className="pf-free__text">{f.text}</p>
              {f.feedback ? <p className="pf-free__fb"><b>Õpetaja:</b> {f.feedback}</p> : null}
            </li>
          ))}</ul>
        </details>
      ) : null}
      {detail.texts && (detail.texts.length || !detail.free?.length) ? <details className="pf-fold" open={!detail.texts.length ? undefined : true}><summary>Kirjatööd ({detail.texts.length})</summary><Texts detail={detail} /></details> : null}
      {detail.sheets ? <details className="pf-fold"><summary>Iga leht ja küsimus ({detail.sheets.length})</summary><Sheets detail={detail} /></details> : null}
      <details className="pf-fold"><summary>Miks see tase</summary><Why why={detail.why} />{detail.errors ? <><LessonRows detail={detail} /><Harjuta detail={detail} /></> : null}</details>
      {player.failure ? <p className="form-error" role="alert">{player.failure}</p> : null}
      {listening ? <audio ref={audioRef} preload="none" hidden aria-hidden="true" /> : null}
    </section>
  );
}
