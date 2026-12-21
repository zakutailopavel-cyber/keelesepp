import { useEffect, useMemo, useState } from 'react';
import { RECENT_DAYS, RINGS, WINDOWS, growthLine, spansLine, vocabWheelView } from './vocabWheel.js';
import { HARNO_TASKS, KIND, TASK_RESULTS, intentAction, intentStates, needTask, recommendations, taskAction, taskLast } from './vocabWheelCare.js';
import './vocabWheel.css';

// „Sõnavararatas” on „Profiil” (owner OK 2026-12-18, mockup Documents/Codex/2026-12-14/new-chat/vocab-wheel,
// docs/VOCAB_WHEEL.md): the words the learner says himself, by Harno topic (sector) and word level (ring); a click on a
// sector lists its words and what he may have wanted to say but could not. Staff only. Main screen after the Astra
// review (2026-12-18): wheel, period and amount of speech, difficulties to confirm, two recommendations and a ready
// Harno-style speaking task with the teacher's mark; the rest under „Täpsemalt”, technical numbers for the admin only.
const R = { A2: [62, 150], B1: [150, 222], B2: [222, 272], C1: [272, 302] };
const OUT = [306, 318];
const pol = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
function arc(r0, r1, a0, a1) {
  const [x0, y0] = pol(r1, a0); const [x1, y1] = pol(r1, a1); const [x2, y2] = pol(r0, a1); const [x3, y3] = pol(r0, a0);
  return `M${x0} ${y0}A${r1} ${r1} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`;
}
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
function tone(t) {
  // the Rahulik blue scale (docs/DESIGN_SYSTEM.md): blue soft #EEF2FF → brand blue #2F55D4 → a deep blue
  const v = Math.max(0, Math.min(1, t)); const a = [238, 242, 255]; const b = [47, 85, 212]; const c = [24, 40, 112];
  const [p, q, u] = v < 0.6 ? [a, b, v / 0.6] : [b, c, (v - 0.6) / 0.4];
  return `rgb(${p.map((x, i) => Math.round(x + (q[i] - x) * u)).join(',')})`;
}
const DM = (d) => (d ? `${d.slice(8, 10)}.${d.slice(5, 7)}` : '');
const narrow = () => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 600px)').matches;

export function VocabWheel({ view, selected, onSelect, compact = false, states = null, showLevels = false }) {
  const n = view.sectors.length; const A = (2 * Math.PI) / n;
  return (
    <svg className="vw-svg" viewBox={compact ? '-392 -392 784 784' : '-512 -372 1024 744'} role="img" aria-label="Sõnavararatas">
      <defs>
        <pattern id="vw-hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="7" stroke="#111" strokeWidth=".8" opacity=".5" /></pattern>
      </defs>
      {view.sectors.map((b, i) => {
        const a0 = i * A; const a1 = (i + 1) * A; const am = (a0 + a1) / 2;
        const [lx, ly] = pol(compact ? 345 : 350, am);
        const anchor = compact || Math.abs(lx) < 20 ? 'middle' : lx > 0 ? 'start' : 'end';
        const sel = selected === b.key;
        return (
          <g key={b.key} className={`vw-sector${sel ? ' is-sel' : ''}`} role="button" tabIndex={0} aria-label={`${b.name}: ${b.words.length} sõna`}
            onClick={() => onSelect(b.key)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelect(b.key); } }}>
            {RINGS.map((lv) => <path key={lv} className="vw-cell" d={arc(R[lv][0], R[lv][1], a0 + 0.004, a1 - 0.004)} fill={b.state === 'none' ? 'url(#vw-hatch)' : tone(b.sat[lv])} />)}
            <path d={arc(OUT[0], OUT[1], a0 + 0.004, a1 - 0.004)} fill={b.cells.OUT.length ? '#111' : '#fff'} opacity={b.cells.OUT.length ? 0.25 + 0.15 * Math.min(4, b.cells.OUT.length) : 1} stroke="#c9ccd6" strokeWidth=".6" strokeDasharray="2 2" />
            {b.passive.length ? (() => { const r = 328 + Math.min(14, b.passive.length); const [x0, y0] = pol(r, a0 + 0.06); const [x1, y1] = pol(r, a1 - 0.06);
              return <path d={`M${x0} ${y0}A${r} ${r} 0 0 1 ${x1} ${y1}`} fill="none" stroke="#111" strokeWidth="1.6" strokeDasharray="4 4" />; })() : null}
            {b.words.filter((w) => R[w.l]).map((w) => {
              const ang = a0 + 0.08 + (a1 - a0 - 0.16) * hash(w.w); const [r0, r1] = R[w.l]; const [x, y] = pol(r0 + 6 + (r1 - r0 - 12) * hash(`${w.w}·`), ang);
              return <circle key={w.w} cx={x} cy={y} r={w.n >= 4 ? 4.6 : w.n >= 2 ? 3.3 : 2.2} fill={w.days <= RECENT_DAYS ? '#111' : '#fff'} stroke="#111" strokeWidth="1.1" opacity=".9" />;
            })}
            {(() => {
              const open = b.intents.filter((it) => !['closed', 'dismissed'].includes(states?.[it.id]?.state));
              if (!open.length) return null;
              if (compact) {   // phones: one badge with the count per topic (Astra review)
                const [x, y] = pol(286, am);   // inside the sector, clear of the labels (Astra review 2)
                return <g className="vw-badge"><circle cx={x} cy={y} r="17" fill="#b42318" stroke="#fff" strokeWidth="2" /><text x={x} y={y + 1} textAnchor="middle" dominantBaseline="middle" fontSize="19" fontWeight="700" fill="#fff">{open.length}</text></g>;
              }
              return open.map((it, j) => {
                const [x, y] = pol(312, a0 + ((a1 - a0) * (j + 1)) / (open.length + 1)); const s = 9;
                const sure = states?.[it.id]?.state === 'confirmed';
                return <path key={`${it.id || it.date}-${j}`} className="vw-intent" d={`M${x} ${y - s} L${x + s * 0.9} ${y + s * 0.6} L${x - s * 0.9} ${y + s * 0.6} Z`} fill={sure ? '#b42318' : '#fff'}><title>{`${it.ru} → ${it.et}`}</title></path>;
              });
            })()}
            <text x={lx} y={ly} textAnchor={anchor} dominantBaseline="middle" className="vw-label" fontSize={compact ? 22 : 17} fontWeight={sel ? 700 : 500}>{compact ? b.name.split(' ')[0] : b.name}</text>
            <text x={lx} y={ly + (compact ? 22 : 18)} textAnchor={anchor} dominantBaseline="middle" className="vw-sub" fontSize={compact ? 19 : 14}>
              {b.state === 'none' ? 'puutumata' : compact ? String(b.words.length) : `${b.words.length} sõna${b.state === 'thin' ? ' · õhuke' : ''}`}
            </text>
          </g>
        );
      })}
      {showLevels ? RINGS.map((lv) => <text key={lv} x="0" y={-(R[lv][0] + R[lv][1]) / 2 + 4} textAnchor="middle" className="vw-ring">{lv}</text>) : null}
      <circle r="58" fill="#fff" stroke="#111" strokeWidth="1.2" />
      <text y="-8" textAnchor="middle" fontSize="22" fontWeight="700">{view.activeTopic}</text>
      <text y="10" textAnchor="middle" className="vw-sub" fontSize="12">aktiivset</text>
      <text y="24" textAnchor="middle" className="vw-sub" fontSize="12">teemasõna</text>
      {view.noTopicIntents ? <text y="40" textAnchor="middle" fontSize="12" fontWeight="700" fill="#b42318">{view.noTopicIntents} ▲ teemata</text> : null}
    </svg>
  );
}

function Chips({ items, empty = '—', render }) {
  return items.length ? <div className="vw-chips">{items.map(render)}</div> : <p className="vw-empty">{empty}</p>;
}

const STATE_LABEL = { check: 'kontrolli', confirmed: 'kinnitatud', closed: 'omandatud' };

// one difficulty: what he wanted to say (or did not understand) and the full Estonian sentence; the teacher answers
// „Õige” / „Muuda” / „Pole vaja” and chooses „tahtis öelda” or „ei saanud aru”
export function IntentItem({ it, st, sectorName = '', onAnswer }) {
  const [edit, setEdit] = useState(false);
  const [text, setText] = useState(it.et || '');
  const [kind, setKind] = useState(st?.record?.skill === 'kuulamine' ? 'understand' : 'say');
  const [busy, setBusy] = useState(false);
  const state = st?.state || 'check';
  const sentence = st?.record?.correct || it.et;
  const send = async (action, correct = sentence) => {   // „Õige” keeps a teacher's earlier edit (Astra review 2)
    if (!onAnswer) return;
    setBusy(true);
    try { await onAnswer({ intent: it, sectorName, action, correct, kind }); setEdit(false); } finally { setBusy(false); }
  };
  return (
    <li className={`vw-int is-${state}`}>
      <div className="vw-int__top"><span className="vw-int__ru">{it.ru}</span><span className={`vw-int__state is-${state}`}>{STATE_LABEL[state]}</span></div>
      {st?.heard ? <p className="vw-int__heard">Ütles hiljem ise „{st.heard.w}” ({DM(st.heard.date)}) — kontrolli tunnis ja märgi „Eesmärgid” all.</p> : null}
      {edit ? (
        <div className="vw-int__edit">
          <input aria-label="Eestikeelne lause" value={text} maxLength={300} onChange={(e) => setText(e.target.value)} />
          <button type="button" disabled={busy || !text.trim()} onClick={() => send('edit', text)}>Salvesta</button>
          <button type="button" className="is-ghost" onClick={() => setEdit(false)}>Loobu</button>
        </div>
      ) : <p className="vw-int__et">→ {sentence || '—'}<em>{DM(it.date)}{it.word && it.word !== sentence ? ` · õpetaja: ${it.word}` : ''}</em></p>}
      {onAnswer && state !== 'closed' && !edit ? (
        <div className="vw-int__act">
          <div className="vw-kind" role="group" aria-label="Mis juhtus">{Object.entries(KIND).map(([k, v]) => (
            <button key={k} type="button" className={kind === k ? 'is-on' : ''} aria-pressed={kind === k} onClick={() => setKind(k)}>{v.label}</button>
          ))}</div>
          <button type="button" disabled={busy} onClick={() => send('confirm')}>Õige</button>
          <button type="button" disabled={busy} onClick={() => { setText(sentence || ''); setEdit(true); }}>Muuda</button>
          <button type="button" className="is-ghost" disabled={busy} onClick={() => send('dismiss')}>Pole vaja</button>
        </div>
      ) : null}
    </li>
  );
}

// the ready Harno-style speaking task of a topic and the teacher's mark after it
export function TaskCard({ sector, last, onMark, title = 'Rääkimisülesanne', task = null }) {
  const t = task || HARNO_TASKS[sector.key];
  const [busy, setBusy] = useState(false);
  if (!t) return null;
  const mark = async (r) => { if (!onMark) return; setBusy(true); try { await onMark(sector, r); } finally { setBusy(false); } };
  return (
    <div className="vw-task">
      <span className="vw-task__k">{title} · {sector.name} · {t.format}</span>
      <p>{t.text}</p>
      {onMark ? (
        <div className="vw-task__act" role="group" aria-label={`Tulemus: ${sector.name}`}>
          {TASK_RESULTS.map((r) => <button key={r.key} type="button" disabled={busy} className={last?.result === r.key ? 'is-on' : ''} onClick={() => mark(r.key)}>{r.label}</button>)}
          {last ? <small>viimati {DM(last.at)}: {TASK_RESULTS.find((r) => r.key === last.result)?.label || '—'}</small> : null}
        </div>
      ) : null}
    </div>
  );
}

export function VocabWheelPanel({ view, selected, states = {}, onAnswer, onMark, observations = [], isAdmin = false }) {
  const b = view.sectors.find((s) => s.key === selected) || view.next;
  const max = Math.max(1, ...view.sectors.map((s) => s.score));
  const levels = [...RINGS, 'OUT'].map((lv) => `${lv === 'OUT' ? 'nimekirjast väljas' : lv}: ${b.cells[lv].length}`).join(' · ');
  return (
    <div className="vw-panel">
      <h3>{b.name}</h3>
      <p className="vw-mut">Harno teemaring: {b.harno} · aktiivseid {b.active.length}{b.grown.length ? ` (+${b.grown.length} uut korduvat)` : ''}</p>
      <h4>Ütleb (≤ {RECENT_DAYS} p) — {b.recent.length}</h4>
      <Chips items={b.recent} render={(w) => <span key={w.w} className={`vw-chip is-hot${w.active ? ' is-active' : ''}`}>{w.w}<em>{w.n}× · {DM(w.last)}</em></span>} />
      <h4>Ütles ammu (&gt; {RECENT_DAYS} p) — {b.old.length}</h4>
      <Chips items={b.old} render={(w) => <span key={w.w} className={`vw-chip is-old${w.active ? ' is-active' : ''}`}>{w.w}<em>{w.n}× · {DM(w.last)}</em></span>} />
      <h4 className="vw-red">▲ Raskused selles teemas — {b.intents.length}</h4>
      {b.intents.length ? <ul className="vw-ints">{b.intents.map((it, j) => <IntentItem key={it.id || `${it.date}-${j}`} it={it} st={states[it.id]} sectorName={b.name} onAnswer={it.id ? onAnswer : null} />)}</ul> : <p className="vw-empty">— selles sektoris pole</p>}
      <TaskCard sector={b} last={taskLast(observations, b.key)} onMark={onMark} />
      <details className="vw-more"><summary>Täpsemalt: materjalid, tasemed, kõik teemad</summary>
        <h4>Õppematerjalides kohatud, pole öelnud — {b.passive.length}</h4>
        <Chips items={b.passive.slice(0, 40)} render={(p) => <span key={p.w} className="vw-chip is-pas">{p.w}<em>{p.src === 'harjuta' ? 'Harjuta' : 'leht'}</em></span>} />
        <p className="vw-mut">{levels}. Ringid seest välja A2 → C1 = sõna tase sõnaloendis, mitte õpilase tase.</p>
        {isAdmin && b.unsure.length ? <><h4>Ainult „ebakindel” tuvastus — ei loeta</h4><Chips items={b.unsure} render={(u) => <span key={u.w} className="vw-chip is-uns">{u.w}</span>} /></> : null}
        <h4>Kõik teemad</h4>
        <table className="vw-rank"><tbody>{[...view.sectors].sort((x, y) => y.score - x.score).map((s) => (
          <tr key={s.key} className={s.key === b.key ? 'is-sel' : ''}><td>{s.name}</td><td className="vw-rank__bar"><i style={{ width: `${(100 * s.score) / max}%` }} /></td>
            <td className="vw-mut">{s.state === 'none' ? 'puutumata' : `${s.words.length} · ${s.active.length} aktiivset`}{s.grown.length ? <b> +{s.grown.length}</b> : null}{isAdmin ? ` · ${s.score.toFixed(1)}` : ''}</td></tr>
        ))}</tbody></table>
      </details>
    </div>
  );
}

const apply = async (api, act) => {
  if (!api || !act) return;
  if (act.add) await api.add(act.add);
  else if (act.update) await api.update(...act.update);
};

export default function VocabWheelBlock({ doc, level = '', now, observationsApi = null, studentId = '', user = {}, isAdmin = false }) {
  const [selected, setSelected] = useState('');
  const [observations, setObservations] = useState([]);
  useEffect(() => {
    if (!observationsApi?.subscribeForStudent || !studentId || !doc) return undefined;
    try { return observationsApi.subscribeForStudent(studentId, setObservations, () => {}); } catch { return undefined; }
  }, [observationsApi, studentId, doc]);
  const [win, setWin] = useState('all');
  const [compact, setCompact] = useState(narrow);
  useEffect(() => {
    const mq = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 600px)');
    if (!mq) return undefined;
    const on = () => setCompact(mq.matches); mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  const states = useMemo(() => intentStates(doc, observations), [doc, observations]);
  const view = useMemo(() => vocabWheelView(doc, now, win, { states }), [doc, now, win, states]);
  const last4 = useMemo(() => vocabWheelView(doc, now, 'last4', { states }), [doc, now, states]);
  const prev4 = useMemo(() => vocabWheelView(doc, now, 'prev4', { states }), [doc, now, states]);
  if (!view) return null;
  const grow = win === 'all' ? (last4 ? `Viimased 4 nädalat: ${growthLine(last4)}` : '') : growthLine(view);
  const spans = spansLine(last4, prev4);
  const weekMax = Math.max(1, ...view.weeks.map((w) => w.newActive || 0));
  const c = view.coverage;
  const pct = (a) => `${Math.round((100 * (a || 0)) / Math.max(1, c.lemmas || 0))} %`;
  const weak = /^A[12]/.test(String(level));
  const recs = recommendations(view, states);
  const open = view.sectors.flatMap((b) => b.intents.map((it) => ({ it, b }))).filter(({ it }) => ['check', 'confirmed'].includes(states[it.id]?.state || 'check'))
    .sort((x, y) => String(y.it.date).localeCompare(String(x.it.date)));
  const onAnswer = observationsApi && studentId ? (a) => apply(observationsApi, intentAction({ studentId, observations, user, now: Date.now(), sectorName: a.sectorName, intent: a.intent, action: a.action, correct: a.correct, kind: a.kind })) : null;
  const onMark = observationsApi && studentId ? (sector, result) => apply(observationsApi, taskAction({ studentId, sector, result, observations, user, now: Date.now() })) : null;
  return (
    <section className="vw" aria-label="Sõnavararatas">
      <header className="vw-head"><h2>Sõnavararatas</h2><span className="vw-mut">õpilase enda kõne · {view.lessons} tundi {DM(view.from)}–{DM(view.to)}{c.ownSentences ? ` · ${c.ownSentences} omalauset` : ''} · ainult töötajatele</span></header>
      <div className="vw-tools">
        <div className="vw-switch" role="group" aria-label="Ajavahemik">{WINDOWS.map((w) => (
          <button key={w.key} type="button" className={win === w.key ? 'is-on' : ''} aria-pressed={win === w.key} onClick={() => setWin(w.key)}>{w.label}</button>
        ))}</div>
        {win !== 'all' ? <span className="vw-mut">{DM(view.range[0])}–{DM(view.range[1])}</span> : null}
      </div>
      {grow ? <p className="vw-grow">{grow}{spans ? <small className="vw-mut"> {spans}</small> : null}</p> : null}
      <div className="vw-recs">{recs.map((r) => (
        <button key={r.kind} type="button" className={`vw-rec is-${r.kind}`} onClick={() => setSelected(r.sector.key)}>
          <span>{r.label}</span><b>{r.sector.name}</b><small>{r.why}</small>
        </button>
      ))}</div>
      {recs[0] ? <TaskCard sector={recs[0].sector} last={taskLast(observations, recs[0].sector.key)} onMark={onMark} title="Valmis ülesanne järgmiseks tunniks"
        task={recs[0].need ? needTask(recs[0].need, states[recs[0].need.id]) : null} /> : null}
      {open.length ? (
        <div className="vw-diff"><h3>Raskused — kinnita või jäta kõrvale ({open.length})</h3>
          <p className="vw-mut vw-small">Kõnetuvastuse ja mudeli oletus: õpilane tahtis midagi öelda ega leidnud sõna. Kinnitatud raskus saab eesmärgiks („Eesmärgid”); see suletakse sinu hilisema kontrolliga seal.</p>
          <ul className="vw-ints">{open.slice(0, 3).map(({ it, b }, j) => <IntentItem key={it.id || j} it={it} st={states[it.id]} sectorName={b.name} onAnswer={it.id ? onAnswer : null} />)}</ul>
          {open.length > 3 ? <p className="vw-mut vw-small">Veel {open.length - 3} — vali teema rattal.</p> : null}
        </div>
      ) : null}
      <div className="vw-grid">
        <div className="vw-wheel">
          <VocabWheel view={view} selected={selected || recs[0]?.sector.key || view.next.key} onSelect={setSelected} compact={compact} states={states} />
          {/* phones: the wheel's labels are too small to read and tap, so the topics are also keys under it (the same choice) */}
          {compact ? <div className="vw-topics" role="group" aria-label="Teemad">{view.sectors.map((b) => {
            const on = (selected || recs[0]?.sector.key || view.next.key) === b.key;
            return <button key={b.key} type="button" className={on ? 'is-on' : ''} aria-pressed={on} onClick={() => setSelected(b.key)}>{b.name}<em>{b.state === 'none' ? 'puutumata' : b.words.length}</em></button>;
          })}</div> : null}
          <p className="vw-legend">Toon = kui palju ja kui hiljuti ta teemast räägib · ● öeldud ≤ {RECENT_DAYS} p · ○ ammu · paks raam = aktiivne sõna (≥ 2 tunnis) · <span className="vw-red">▲ raskus ({compact ? 'arv' : 'täidetud = kinnitatud'})</span> · triibud = puutumata</p>
          <details className="vw-more"><summary>Täpsemalt: kasv nädalate kaupa, mõisted</summary>
            {view.weeks.length ? (
              <div className="vw-weekbox"><small className="vw-mut">Uued korduvad teemasõnad nädalas</small>
                <div className="vw-weeks" aria-label="Uued korduvad teemasõnad nädalas">
                  {view.weeks.map((w) => <span key={w.week} title={`${DM(w.start)}: +${w.newActive || 0}`}><i style={{ height: `${Math.round((100 * (w.newActive || 0)) / weekMax)}%` }} /><em>{DM(w.start)}</em></span>)}
                </div>
              </div>
            ) : null}
            <p className="vw-mut vw-small">Aktiivne sõna = öeldud ise vähemalt 2 eri tunnis (see ei tähenda, et õppis selle just nüüd). Ringid seest välja = sõna tase sõnaloendis A2 → C1. Katkendkaar = sõnad õppematerjalidest. Ette loetud ja järele korratud laused ning „ebakindlad” sõnad ei lähe arvesse.{weak ? ' A1/A2: kõnetuvastus on ebatäpne — usalda sõnu, mis on ≥ 2 tunnis.' : ''}</p>
          </details>
          {isAdmin ? <p className="vw-mut vw-small">Admin: leitud {c.lemmas || 0} eri sõna (mitte sõnavara suurus) · tase {pct(c.lemmasLeveled)} · teema {pct(c.lemmasSectored)} · üldsõnu {view.general} · ebakindlaid {c.unsureTokens || 0}/{c.tokens || 0}.</p> : null}
        </div>
        <VocabWheelPanel view={view} selected={selected || recs[0]?.sector.key || view.next.key} states={states} onAnswer={onAnswer} onMark={onMark} observations={observations} isAdmin={isAdmin} />
      </div>
    </section>
  );
}
