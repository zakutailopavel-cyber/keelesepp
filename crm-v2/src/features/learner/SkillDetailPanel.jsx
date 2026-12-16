import { useMemo, useState } from 'react';
import { Modal } from '../../components/ui/index.js';
import { ERROR_CLIP_MS, ERROR_LEAD_MS, canPlayAt, playableSegments, useClipPlayer } from '../lesson-recording/recordingAudio.js';
import { PAGE_SIZE, pageOfErrors, skillDetail } from './skillDetail.js';
import './skillDetail.css';

// „Osaoskuse koond” (owner 2026-12-11): everything one Keeleprofiil skill rests on, in a dialog (full screen on a phone).
// Staff only: KeeleprofiilTab opens it for the admin and the learner's own teacher (the card itself is scoped so).
// `data` = what the tab read; `reviewService` = lessonRecordingsService (audioUrl) — without it there is no „▶ Kuula”.

const DATE = (iso) => (iso ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : '—');
const num = (v, d = 1) => (Number.isFinite(v) ? String(Math.round(v * 10 ** d) / 10 ** d).replace('.', ',') : '—');
const TREND = { better: ['↓ väheneb', 'is-good'], worse: ['↑ kasvab', 'is-bad'], same: ['→ sama', ''] };

export function Why({ why }) {
  return (
    <section className="skd-sec">
      <h3>Miks see tase{why.level ? <span className="skd-lv">{why.level}</span> : null}</h3>
      {why.rows.length ? (
        <div className="skd-why" role="table">
          {why.rows.map((r) => (
            <div key={r.key} className="skd-why__row" role="row">
              <span role="cell">{r.label}</span><b role="cell">{r.value}</b>
              <span role="cell" className={`skd-why__next ${r.ok === true ? 'is-ok' : r.ok === false ? 'is-short' : ''}`}>{r.next ? `${r.ok === true ? '✓ ' : ''}${r.next}` : ''}</span>
            </div>
          ))}
        </div>
      ) : null}
      {why.note ? <p className="skd-note">{why.note}</p> : null}
    </section>
  );
}

export function Listen({ id, lesson, ms, player, listening, label }) {
  if (!listening || !lesson || !canPlayAt(ms, playableSegments(lesson))) return null;
  const on = player.playingId === id;
  const play = () => (on ? player.stop() : player.play(playableSegments(lesson), ms, { id, track: 'student', lead: ERROR_LEAD_MS, length: ERROR_CLIP_MS }));
  return <button type="button" className={`skd-listen${on ? ' is-on' : ''}`} aria-pressed={on} aria-label={on ? 'Peata' : `Kuula: ${label}`} onClick={play}>{on ? '■ Peata' : '▶ Kuula'}</button>;
}

function Bars({ perLesson }) {
  const max = Math.max(1, ...perLesson.map((p) => p.count));
  return (
    <div className="skd-bars" aria-label={`Tundide kaupa: ${perLesson.map((p) => p.count).join(', ')}`}>
      {perLesson.map((p) => <span key={p.lessonId} title={`${DATE(p.date)}: ${p.count}`} style={{ height: `${Math.max(6, (p.count / max) * 100)}%` }} className={p.count ? '' : 'is-zero'} />)}
    </div>
  );
}

function Summary({ analysis }) {
  if (!analysis?.topics.length) return null;
  return (
    <div className="skd-sum">
      <div className="skd-sum__box">
        <div className="skd-cap">3 kõige püsivamat viga</div>
        {analysis.persistent.length ? <ol>{analysis.persistent.map((t) => <li key={t.key}><b>{t.topic}</b><span>{t.count} korda · {t.lessons} tunnis</span></li>)}</ol>
          : <p className="skd-note">Ükski viga ei kordu veel mitmes tunnis.</p>}
      </div>
      <div className="skd-sum__box is-good">
        <div className="skd-cap">Mis paranes</div>
        {analysis.improved.length ? <ul>{analysis.improved.map((t) => <li key={t.key}><b>{t.topic}</b><span>{num(t.trend.before)} → {num(t.trend.now)} 100 sõna kohta</span></li>)}</ul>
          : <p className="skd-note">Langust veel ei näe (vaja vähemalt 4 analüüsitud tundi).</p>}
      </div>
    </div>
  );
}

function TopicCard({ t, onShow }) {
  const trend = t.trend ? TREND[t.trend.dir] : null;
  return (
    <div className="skd-topic">
      <div className="skd-topic__head"><b>{t.topic}</b><span className="skd-count">{t.count}×</span></div>
      <div className="skd-topic__meta">{t.lessons} tunnis{trend ? <span className={`skd-trend ${trend[1]}`}>{trend[0]} ({num(t.trend.before)} → {num(t.trend.now)} / 100 sõna)</span> : <span className="skd-trend">trendi jaoks vähe tunde</span>}</div>
      <Bars perLesson={t.perLesson} />
      {t.forms.length ? <div className="skd-forms"><span className="skd-cap">Tüüpilised vormid</span>{t.forms.map((f) => <span key={f.form} className="skd-chip" title={f.example}>{f.form} <i>{f.count}× · {f.example}</i></span>)}</div> : null}
      <div className="skd-cover">
        <span className="skd-cap">Mis seda harjutab</span>
        {t.coverage.harjuta.length || t.coverage.sheets.length ? (
          <ul>
            {t.coverage.harjuta.map((h) => <li key={h.id}>Harjuta · {h.label}: <b>{h.pct} %</b> ({h.right}/{h.asked}){h.learned ? ' · selgeks õpitud' : ''}</li>)}
            {t.coverage.sheets.map((s) => <li key={s.id}>Tööleht · {s.title} {DATE(s.date)}: <b>{s.score?.pct !== undefined ? `${s.score.pct} %` : s.done ? 'tehtud' : 'tegemata'}</b></li>)}
          </ul>
        ) : <p className="skd-note">Seda teemat pole veel harjutatud — „Koosta kodutöö vigadest” tunni vaates.</p>}
      </div>
      <button type="button" className="skd-link" onClick={() => onShow(t.key)}>Näita kõiki {t.count} viga →</button>
    </div>
  );
}

export function ErrorList({ detail, lessons, player, listening, topic, setTopic }) {
  const [lessonId, setLessonId] = useState('');
  const [page, setPage] = useState(1);
  const topics = detail.analysis.topics;
  const shown = pageOfErrors(detail.errors, { topic, lessonId, page });
  const lessonOptions = detail.rows.filter((r) => detail.errors.some((e) => e.lessonId === r.id));
  return (
    <section className="skd-sec" id="skd-errors">
      <h3>Kõik vead <span className="skd-muted">{shown.total}</span></h3>
      <div className="skd-filters">
        <label><span>Teema</span><select value={topic} onChange={(e) => { setTopic(e.target.value); setPage(1); }}><option value="">Kõik teemad</option>{topics.map((t) => <option key={t.key} value={t.key}>{t.topic} ({t.count})</option>)}</select></label>
        <label><span>Tund</span><select value={lessonId} onChange={(e) => { setLessonId(e.target.value); setPage(1); }}><option value="">Kõik tunnid</option>{lessonOptions.map((r) => <option key={r.id} value={r.id}>{DATE(r.date)} · {r.title}</option>)}</select></label>
      </div>
      {shown.items.length ? (
        <ul className="skd-errors">
          {shown.items.map((e) => (
            <li key={e.id} className="skd-err">
              <div className="skd-err__meta"><span>{DATE(e.date)}{Number.isFinite(e.startMs) ? ` · ${Math.floor(e.startMs / 60000)}:${String(Math.floor((e.startMs % 60000) / 1000)).padStart(2, '0')}` : ''}</span><span className="skd-chip">{e.topic}</span></div>
              <div className="skd-err__said"><span className="skd-tag">ütles</span>{e.said}</div>
              {e.correct ? <div className="skd-err__ok"><span className="skd-tag is-ok">õige</span>{e.correct}</div> : <div className="skd-err__none">Parandus pole kindel — kuula salvestist.</div>}
              {e.context ? (
                <div className="skd-ctx">
                  {[e.context.before, e.context.line, e.context.after].filter(Boolean).map((l, i) => <p key={i} className={l === e.context.line ? 'is-line' : ''}><b>{l.speaker === 'teacher' ? 'Õp' : 'Õpil'}:</b> {l.text}</p>)}
                </div>
              ) : null}
              <Listen id={e.id} lesson={lessons.get(e.lessonId)} ms={e.startMs} player={player} listening={listening && e.audio} label={e.said} />
            </li>
          ))}
        </ul>
      ) : <p className="skd-note">Vigu pole{topic || lessonId ? ' selle valikuga' : ''}.</p>}
      {shown.pages > 1 ? (
        <div className="skd-pages">
          <button type="button" disabled={shown.page <= 1} onClick={() => setPage(shown.page - 1)}>← Eelmised</button>
          <span>{(shown.page - 1) * PAGE_SIZE + 1}–{Math.min(shown.total, shown.page * PAGE_SIZE)} / {shown.total}</span>
          <button type="button" disabled={shown.page >= shown.pages} onClick={() => setPage(shown.page + 1)}>Järgmised →</button>
        </div>
      ) : null}
    </section>
  );
}

export function LessonRows({ detail }) {
  if (!detail.rows?.length) return <section className="skd-sec"><h3>Tundide kaupa</h3><p className="skd-note">Salvestatud ja analüüsitud tunde pole.</p></section>;
  const grammar = detail.key !== 'raakimine';
  return (
    <section className="skd-sec">
      <h3>Tundide kaupa</h3>
      <div className="skd-table" role="table">
        <div className="skd-table__row is-head" role="row"><span>Kuupäev</span><span>Sõnu</span><span>{detail.key === 'sonavara' ? 'Üle A1' : 'Lause'}</span><span>{grammar ? 'Teema vigu' : 'Vigu'}</span><span>/100</span></div>
        {detail.rows.map((r) => (
          <div key={r.id} className="skd-table__row" role="row">
            <span>{DATE(r.date)}{r.step ? <i>{r.step}</i> : null}</span><span>{r.words || '—'}</span>
            <span>{detail.key === 'sonavara' ? (Number.isFinite(r.aboveA1) ? `${num(r.aboveA1, 0)} %` : '—') : r.sentence ? `${num(r.sentence)} sõna` : '—'}</span>
            <span>{r.analysed ? (grammar ? r.count : r.errors.length) : '—'}{r.unsure && !grammar ? <i>+{r.unsure} ebakindel</i> : null}</span>
            <span>{r.analysed && r.words ? num(((grammar ? r.count : r.errors.length) / r.words) * 100) : '—'}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export function Good({ detail, lessons, player, listening }) {
  return (
    <section className="skd-sec">
      <h3>Head laused <span className="skd-muted">{detail.good.length}</span></h3>
      <p className="skd-note">Laused ilma leitud veata, pikemad ja kõrvallausega esimesena — need tõstavad taset.</p>
      {detail.good.length ? <ul className="skd-good">{detail.good.map((g) => (
        <li key={g.id}><p>„{g.text}”</p><div className="skd-err__meta"><span>{DATE(g.date)}</span>{g.why.map((w) => <span key={w} className="skd-chip is-good">{w}</span>)}<Listen id={g.id} lesson={lessons.get(g.lessonId)} ms={g.startMs} player={player} listening={listening && g.audio} label={g.text} /></div></li>
      ))}</ul> : <p className="skd-note">Tunnianalüüs pole veel häid lauseid välja toonud.</p>}
    </section>
  );
}

export function Texts({ detail }) {
  const [open, setOpen] = useState('');
  return (
    <section className="skd-sec">
      <h3>Kõik kirjatööd <span className="skd-muted">{detail.texts.length}</span></h3>
      {detail.texts.length ? <ul className="skd-texts">{detail.texts.map((t) => (
        <li key={t.id}>
          <button type="button" className="skd-row-btn" aria-expanded={open === t.id} onClick={() => setOpen(open === t.id ? '' : t.id)}>
            <span><b>{t.title}</b><i>{DATE(t.date)} · {t.words} sõna{t.timed ? ' · eksamitingimustes' : ''}</i></span>
            <span className="skd-lv">{t.step || '—'}</span>
          </button>
          <div className="skd-kinds">{Number.isFinite(t.err) ? <span className="skd-chip">{num(t.err)} viga / 100 sõna</span> : null}{t.kinds.map((k) => <span key={k.key} className="skd-chip is-err">{k.label} × {k.count}</span>)}</div>
          {open === t.id ? <div className="skd-body">{t.body ? <p>{t.body}</p> : <p className="skd-note">Teksti ennast pole salvestatud.</p>}<p className="skd-note">Vigade liigid on ülal; täpset kohta tekstis analüüs ei salvesta.</p></div> : null}
        </li>
      ))}</ul> : <p className="skd-note">Kirjatöid pole.</p>}
    </section>
  );
}

export function Sheets({ detail }) {
  const [open, setOpen] = useState('');
  return (
    <section className="skd-sec">
      <h3>Iga leht ja küsimus <span className="skd-muted">{detail.sheets.length}</span></h3>
      {detail.sheets.length ? <ul className="skd-texts">{detail.sheets.map((s) => (
        <li key={s.id}>
          <button type="button" className="skd-row-btn" aria-expanded={open === s.id} onClick={() => setOpen(open === s.id ? '' : s.id)}>
            <span><b>{s.title}</b><i>{DATE(s.date)} · lehe tase {s.level || '—'}</i></span>
            <span className="skd-lv">{s.ok}/{s.total} · {s.pct} %</span>
          </button>
          {open === s.id ? <ol className="skd-qs">{s.questions.map((q) => (
            <li key={q.n} className={q.ok ? 'is-ok' : 'is-bad'}>
              <span className="skd-mark">{q.ok ? '✓' : '✗'}</span>
              <span>{q.prompt || `Küsimus ${q.n}`}<i>Vastas: {q.given || '—'}{!q.ok && q.answer ? ` · õige: ${q.answer}` : ''}</i></span>
            </li>
          ))}</ol> : null}
        </li>
      ))}</ul> : <p className="skd-note">Esitatud lehti selle oskusega pole.</p>}
    </section>
  );
}

export function Harjuta({ detail }) {
  if (detail.harjuta) {
    return (
      <section className="skd-sec">
        <h3>Harjuta grammatika</h3>
        {detail.harjuta.length ? <div className="skd-table is-3" role="table">{detail.harjuta.map((h) => (
          <div key={h.id} className="skd-table__row" role="row"><span>{h.label}</span><span>{h.right}/{h.asked}</span><span><b>{h.pct} %</b>{h.learned ? <i>selge</i> : null}</span></div>
        ))}</div> : <p className="skd-note">Harjutas pole grammatikat tehtud.</p>}
      </section>
    );
  }
  if (detail.vocabulary) {
    const v = detail.vocabulary;
    return <section className="skd-sec"><h3>Harjuta sõnakaardid</h3><div className="skd-facts"><span>kaarte <b>{v.cards}</b></span><span>kindlalt meeles <b>{v.learned}</b></span><span>ununeb <b>{v.forgotten}</b></span></div></section>;
  }
  return null;
}

/** the dialog itself; `skill` = a key of DETAIL_SKILLS or '' (closed) */
export default function SkillDetailPanel({ skill, data, now, onClose, reviewService = null }) {
  const detail = useMemo(() => (skill && data ? skillDetail(skill, data, { now }) : null), [skill, data, now]);
  const { audioRef, ...player } = useClipPlayer(reviewService);
  const [tab, setTab] = useState('why');
  const [topic, setTopic] = useState('');
  if (!detail) return null;
  const listening = Boolean(reviewService?.audioUrl);
  const lessons = new Map((detail.rows || []).map((r) => [r.id, r.lesson]));
  const spoken = Boolean(detail.errors);
  const tabs = spoken ? [['why', 'Miks ja tunnid'], ['errors', `Vead (${detail.errors.length})`], ...(detail.good ? [['good', `Head laused (${detail.good.length})`]] : [])] : [];
  const show = (key) => { setTopic(key); setTab('errors'); };
  return (
    <Modal open title={`${detail.label} · kõik, millel hinnang põhineb`} onClose={onClose} className="skd-modal">
      <div className="skd">
        {spoken ? <Summary analysis={detail.analysis} /> : null}
        {tabs.length ? <div className="skd-tabs" role="tablist">{tabs.map(([k, l]) => <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'is-on' : ''} onClick={() => setTab(k)}>{l}</button>)}</div> : null}
        {!spoken || tab === 'why' ? <Why why={detail.why} /> : null}
        {spoken && tab === 'why' ? <><LessonRows detail={detail} /><Harjuta detail={detail} /></> : null}
        {spoken && tab === 'errors' ? (
          <>
            {detail.analysis.topics.length ? <section className="skd-sec"><h3>Vigade analüüs teemade kaupa</h3><div className="skd-topics">{detail.analysis.topics.map((t) => <TopicCard key={t.key} t={t} onShow={show} />)}</div></section> : null}
            <ErrorList detail={detail} lessons={lessons} player={player} listening={listening} topic={topic} setTopic={setTopic} />
          </>
        ) : null}
        {spoken && tab === 'good' ? <Good detail={detail} lessons={lessons} player={player} listening={listening} /> : null}
        {detail.texts ? <Texts detail={detail} /> : null}
        {detail.sheets ? <Sheets detail={detail} /> : null}
        {player.failure ? <p className="form-error" role="alert">{player.failure}</p> : null}
        {listening ? <audio ref={audioRef} preload="none" hidden aria-hidden="true" /> : null}
      </div>
    </Modal>
  );
}
