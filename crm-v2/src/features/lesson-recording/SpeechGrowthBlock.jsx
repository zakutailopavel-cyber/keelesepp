import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Modal } from '../../components/ui/index.js';
import { groupRecordings } from './lessonTimeline.js';
import { RANGE_LABELS, axisX, fmt, shortDay, speechGrowth } from './speechGrowth.js';
import { RecordingText } from './TranscriptView.jsx';
import SpeechLevelPanel from './SpeechLevelPanel.jsx';
import { courseTarget, speechLevelView } from './speechLevelView.js';
import './speechGrowth.css';

// „Kõne areng” (owner OK 2026-12-09, mockup docs/review/kone-areng-2026-12/): student card → „Kokkuvõte”, admins
// only (pilot). Every lesson with a speech profile from the first one, each measure „algus → praegu” with its
// direction and one plain sentence; a lesson's dot opens that lesson's „Tunni analüüs”. Logic: speechGrowth.js.
const H = 58;
const TOP = 6;
const BOTTOM = 50;

function yScale(row) {
  const all = row.points.flatMap((p) => [p.value, p.avg]);
  const min = Math.min(...all);
  const max = Math.max(...all);
  return (v) => (max > min ? TOP + (1 - (v - min) / (max - min)) * (BOTTOM - TOP) : (TOP + BOTTOM) / 2);
}

function Chart({ view, row, thin, selected, onPick }) {
  const y = yScale(row);
  const pts = row.points.map((p) => ({ ...p, x: axisX(view, p.date) * 100 }));
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)} ${y(p.value).toFixed(1)}`).join(' ');
  const avg = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(2)} ${y(p.avg).toFixed(1)}`).join(' ');
  const lastId = pts.at(-1)?.id;
  return <div className="speech-growth__chart">
    <svg viewBox={`0 0 100 ${H}`} preserveAspectRatio="none" aria-hidden="true">
      <line className="speech-growth__base" x1="0" x2="100" y1={H - 2} y2={H - 2} vectorEffect="non-scaling-stroke" />
      {pts.length > 1 ? <path className="speech-growth__avg" d={avg} vectorEffect="non-scaling-stroke" /> : null}
      {pts.length > 1 ? <path className="speech-growth__line" d={line} vectorEffect="non-scaling-stroke" /> : null}
    </svg>
    {thin.map((l) => <button key={l.id} type="button" className={`speech-growth__dot is-thin${selected === l.id ? ' is-sel' : ''}`}
      style={{ left: `${axisX(view, l.date) * 100}%`, top: `${H - 2}px` }} onClick={() => onPick(l.id)}
      aria-label={`${l.dateLabel} · ${l.title} · vähe andmeid (${l.words} sõna)`} title={`${l.dateLabel} · vähe andmeid (${l.words} sõna)`} />)}
    {pts.map((p) => <button key={p.id} type="button" className={`speech-growth__dot${selected === p.id ? ' is-sel' : p.id === lastId ? ' is-last' : ''}`}
      style={{ left: `${p.x}%`, top: `${y(p.value)}px` }} onClick={() => onPick(p.id)}
      aria-label={`${shortDay(p.date)} · ${row.label}: ${fmt(p.value)}${row.unit ? ` ${row.unit}` : ''}`} title={`${shortDay(p.date)} · ${fmt(p.value)}${row.unit ? ` ${row.unit}` : ''}`} />)}
  </div>;
}

const CHIP = { good: 'good', bad: 'bad', flat: 'flat' };

/** the block itself, from ready lessons (parts joined, „Pole viga” applied) — the lab page and the tests use it */
export function SpeechGrowthView({ lessons, studentName = '', onOpen, level = null }) {
  const [range, setRange] = useState('all');
  const view = useMemo(() => speechGrowth(lessons, { name: studentName, range }), [lessons, studentName, range]);
  const [picked, setPicked] = useState('');
  if (!view) return null;
  const counted = view.lessons.filter((l) => !l.thin);
  const selected = view.lessons.find((l) => l.id === picked) || counted.at(-1) || view.lessons.at(-1);
  const thin = view.lessons.filter((l) => l.thin);
  return <section className="speech-growth" aria-label="Kõne areng">
    <header className="speech-growth__head">
      <span className="speech-growth__badge">Admin · pilot</span>
      <h2>Kõne areng</h2>
      <span className="speech-growth__meta">kõik salvestatud tunnid · <b>{view.meta}</b> · õpilase enda laused, Vabamorf</span>
    </header>
    <p className="speech-growth__lead">{view.lead}{view.sub ? <span>{view.sub}</span> : null}</p>
    {view.olderNote ? <p className="speech-growth__version" data-version-note>{view.olderNote}</p> : null}
    <SpeechLevelPanel view={level} />

    <div className="speech-growth__tiles">
      <div><small>Tunde arvestatud</small><b>{view.counted}</b></div>
      <div><small>Vähe andmeid</small><b>{view.thin}</b> <span>alla 40 õpilase sõna</span></div>
      <div><small>„Pole viga” maha võetud</small><b>{view.dismissed}</b> <span>viga</span></div>
    </div>

    {view.rows.length ? <div className="speech-growth__strip">
      <div className="speech-growth__top">
        <h3>Iga näitaja: algus → praegu</h3>
        <div className="speech-growth__seg" role="group" aria-label="Periood">
          {Object.entries(RANGE_LABELS).map(([key, label]) => <button key={key} type="button" className={range === key ? 'is-on' : undefined} aria-pressed={range === key} onClick={() => setRange(key)}>{label}</button>)}
        </div>
      </div>
      <div className="speech-growth__table">
        {view.rows.map((r) => <div key={r.key} className="speech-growth__row" data-row={r.key}>
          <div className="speech-growth__label"><b>{r.label}</b><small>{r.hint}</small></div>
          <Chart view={view} row={r} thin={thin} selected={selected?.id} onPick={setPicked} />
          <div className="speech-growth__fromto"><b>{r.startLabel} → {r.nowLabel}</b>{r.unit ? <small>{r.unit}</small> : null}
            <span className={`speech-growth__chip is-${CHIP[r.tone]}`}>{r.word}</span></div>
          <p className="speech-growth__say">{r.say}</p>
        </div>)}
        <div className="speech-growth__axis" aria-hidden="true"><span /><span className="speech-growth__months">{view.months.map((m) => <i key={`${m.label}${m.x}`} style={{ left: `${m.x * 100}%` }}>{m.label}</i>)}</span></div>
      </div>
      <p className="speech-growth__legend"><span><i className="l1" />tund</span><span><i className="l2" />libisev keskmine (3 tundi)</span><span><i className="l3" />valitud tund</span><span><i className="l4" />vähe andmeid</span>
        <span>algus = {view.windowSize} esimese tunni keskmine, praegu = {view.windowSize} viimase keskmine · suund ainult siis, kui muutus on suurem kui tavaline kõikumine tunnist tunnini</span></p>
    </div> : <p className="speech-growth__none">Ühes tunnis ei olnud piisavalt kõnet (vähemalt 40 sõna) — näitajaid veel ei ole.</p>}

    {selected ? <div className="speech-growth__open">
      <span>Valitud: <b>{selected.dateLabel} · {selected.title}</b>{selected.thin ? ' · vähe andmeid' : ''}</span>
      {onOpen ? <button type="button" className="speech-growth__btn" onClick={() => onOpen(selected.id)}>Ava „Tunni analüüs” <ArrowRight size={14} aria-hidden="true" /></button> : null}
    </div> : null}
  </section>;
}

/** „Kokkuvõte”: the block from the recordings the tab already read; the button opens „Tunni analüüs” in a window */
export default function SpeechGrowthBlock({ recordings = [], studentName = '', studentId = '', reviewService = null, student = null, now }) {
  const lessons = useMemo(() => groupRecordings(Array.isArray(recordings) ? recordings : []), [recordings]);
  // „Kõne tase” (owner 2026-12-09: formula v2 OK) from the raw recordings: speechLevel.js picks the v2 profiles
  // and the card's course target (courseTarget: A2 / B1 / B2; none → the level without a target)
  const target = useMemo(() => courseTarget(student), [student]);
  const level = useMemo(() => speechLevelView(Array.isArray(recordings) ? recordings : [], { at: now ? new Date(now) : new Date(), target }), [recordings, target, now]);
  const [open, setOpen] = useState(null);
  const lesson = open ? lessons.find((l) => l.id === open) : null;
  return <>
    <SpeechGrowthView lessons={lessons} studentName={studentName} onOpen={setOpen} level={level} />
    {lesson ? <Modal open title={`Tunni analüüs · ${shortDay(lesson.startedAt)} · ${lesson.title || 'Tund'}`} onClose={() => setOpen(null)} className="modal--transcript">
      <RecordingText recording={lesson} reviewService={reviewService || undefined} history={lessons} studentName={studentName} studentId={studentId} isAdmin />
    </Modal> : null}
  </>;
}
