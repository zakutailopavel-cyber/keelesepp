import { useEffect, useMemo, useState } from 'react';
import { RECENT_DAYS, RINGS, WINDOWS, growthLine, vocabWheelView } from './vocabWheel.js';
import './vocabWheel.css';

// „Sõnavararatas” on „Profiil” (owner OK 2026-12-18, mockup Documents/Codex/2026-12-14/new-chat/vocab-wheel,
// docs/VOCAB_WHEEL.md): the words the learner says himself, by Harno topic (sector) and word level (ring); a click on a
// sector lists its words, the words met in his materials and what he may have wanted to say but could not (to check).
// Staff only. Word levels and coverage sit under „Täpsemalt” (Astra review 2026-12-18).
const R = { A2: [62, 150], B1: [150, 222], B2: [222, 272], C1: [272, 302] };
const OUT = [306, 318];
const pol = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
function arc(r0, r1, a0, a1) {
  const [x0, y0] = pol(r1, a0); const [x1, y1] = pol(r1, a1); const [x2, y2] = pol(r0, a1); const [x3, y3] = pol(r0, a0);
  return `M${x0} ${y0}A${r1} ${r1} 0 0 1 ${x1} ${y1}L${x2} ${y2}A${r0} ${r0} 0 0 0 ${x3} ${y3}Z`;
}
function hash(s) { let h = 2166136261; for (const c of s) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; }
function tone(t) {
  const v = Math.max(0, Math.min(1, t)); const a = [238, 241, 255]; const b = [56, 89, 255]; const c = [20, 32, 138];
  const [p, q, u] = v < 0.6 ? [a, b, v / 0.6] : [b, c, (v - 0.6) / 0.4];
  return `rgb(${p.map((x, i) => Math.round(x + (q[i] - x) * u)).join(',')})`;
}
const DM = (d) => (d ? `${d.slice(8, 10)}.${d.slice(5, 7)}` : '');
const narrow = () => typeof window !== 'undefined' && window.matchMedia?.('(max-width: 600px)').matches;

export function VocabWheel({ view, selected, onSelect, compact = false }) {
  const n = view.sectors.length; const A = (2 * Math.PI) / n;
  return (
    <svg className="vw-svg" viewBox={compact ? '-392 -392 784 784' : '-480 -372 960 744'} role="img" aria-label="Sõnavararatas">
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
            {b.intents.map((it, j) => {
              const [x, y] = pol(312, a0 + ((a1 - a0) * (j + 1)) / (b.intents.length + 1)); const s = compact ? 13 : 9;
              return <path key={`${it.date}-${j}`} className="vw-intent" d={`M${x} ${y - s} L${x + s * 0.9} ${y + s * 0.6} L${x - s * 0.9} ${y + s * 0.6} Z`} fill={it.conf === 'low' ? '#fff' : '#e5332a'}><title>{`${it.ru} → ${it.et}`}</title></path>;
            })}
            <text x={lx} y={ly} textAnchor={anchor} dominantBaseline="middle" className="vw-label" fontSize={compact ? 22 : 12.5} fontWeight={sel ? 700 : 500}>{compact ? b.name.split(' ')[0] : b.name}</text>
            <text x={lx} y={ly + (compact ? 22 : 14)} textAnchor={anchor} dominantBaseline="middle" className="vw-sub" fontSize={compact ? 19 : 11}>
              {(b.state === 'none' ? 'puutumata' : compact ? String(b.words.length) : `${b.words.length} sõna${b.state === 'thin' ? ' · õhuke' : ''}`) + (b.intents.length ? ` · ${b.intents.length}▲` : '')}
            </text>
          </g>
        );
      })}
      {RINGS.map((lv) => <text key={lv} x="0" y={-(R[lv][0] + R[lv][1]) / 2 + 4} textAnchor="middle" className="vw-ring">{lv}</text>)}
      <circle r="58" fill="#fff" stroke="#111" strokeWidth="1.2" />
      <text y="-8" textAnchor="middle" fontSize="22" fontWeight="700">{view.activeTopic}</text>
      <text y="9" textAnchor="middle" className="vw-sub" fontSize="10">aktiivset</text>
      <text y="21" textAnchor="middle" className="vw-sub" fontSize="10">teemasõna</text>
      {view.noTopicIntents ? <text y="38" textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#e5332a">{view.noTopicIntents} ▲ teemata</text> : null}
    </svg>
  );
}

function Chips({ items, empty = '—', render }) {
  return items.length ? <div className="vw-chips">{items.map(render)}</div> : <p className="vw-empty">{empty}</p>;
}

export function VocabWheelPanel({ view, selected }) {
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
      <h4>Õppematerjalides kohatud, pole öelnud — {b.passive.length}</h4>
      <Chips items={b.passive.slice(0, 40)} render={(p) => <span key={p.w} className="vw-chip is-pas">{p.w}<em>{p.src === 'harjuta' ? 'Harjuta' : 'leht'}</em></span>} />
      <h4 className="vw-red">▲ Kontrolli: tahtis öelda, ei leidnud sõna? — {b.intents.length}</h4>
      {b.intents.length ? <p className="vw-mut vw-small">Kõnetuvastuse ja mudeli oletus — õpetaja pole kinnitanud. Küsi tunnis üle.</p> : null}
      <Chips items={b.intents} empty="— selles sektoris pole" render={(it, j) => <span key={`${it.date}-${j}`} className={`vw-chip is-int${it.conf === 'low' ? ' is-low' : ''}`}>{it.ru}<em>→ {it.et || '—'} · {DM(it.date)}</em></span>} />
      <details className="vw-more"><summary>Täpsemalt: sõnade tase</summary>
        <p className="vw-mut">{levels}. Ringid seest välja A2 → C1 = sõna tase sõnaloendis, mitte õpilase tase.</p>
        {b.unsure.length ? <><h4>Ainult „ebakindel” tuvastus — ei loeta</h4><Chips items={b.unsure} render={(u) => <span key={u.w} className="vw-chip is-uns">{u.w}</span>} /></> : null}
      </details>
      <h4>Kõik sektorid</h4>
      <table className="vw-rank"><tbody>{[...view.sectors].sort((x, y) => y.score - x.score).map((s) => (
        <tr key={s.key} className={s.key === b.key ? 'is-sel' : ''}><td>{s.name}</td><td className="vw-rank__bar"><i style={{ width: `${(100 * s.score) / max}%` }} /></td>
          <td className="vw-mut">{s.state === 'none' ? 'puutumata' : `${s.words.length} · ${s.active.length} aktiivset`}{s.grown.length ? <b> +{s.grown.length}</b> : null}{s.intents.length ? <b className="vw-red"> {s.intents.length}▲</b> : null}</td></tr>
      ))}</tbody></table>
    </div>
  );
}

export default function VocabWheelBlock({ doc, level = '', now }) {
  const [selected, setSelected] = useState('');
  const [win, setWin] = useState('all');
  const [compact, setCompact] = useState(narrow);
  useEffect(() => {
    const mq = typeof window !== 'undefined' && window.matchMedia?.('(max-width: 600px)');
    if (!mq) return undefined;
    const on = () => setCompact(mq.matches); mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  const view = useMemo(() => vocabWheelView(doc, now, win), [doc, now, win]);
  const last4 = useMemo(() => (win === 'all' ? vocabWheelView(doc, now, 'last4') : null), [doc, now, win]);
  if (!view) return null;
  const grow = win === 'all' ? (last4 ? `Viimased 4 nädalat: ${growthLine(last4)}` : '') : growthLine(view);
  const weekMax = Math.max(1, ...view.weeks.map((w) => w.newActive || 0));
  const c = view.coverage;
  const pct = (a) => `${Math.round((100 * (a || 0)) / Math.max(1, c.lemmas || 0))} %`;
  const weak = /^A[12]/.test(String(level));
  return (
    <section className="vw" aria-label="Sõnavararatas">
      <header className="vw-head"><h2>Sõnavararatas</h2><span className="vw-mut">õpilase enda kõne · {view.lessons} tundi {DM(view.from)}–{DM(view.to)} · ainult töötajatele</span></header>
      <div className="vw-tools">
        <div className="vw-switch" role="group" aria-label="Ajavahemik">{WINDOWS.map((w) => (
          <button key={w.key} type="button" className={win === w.key ? 'is-on' : ''} aria-pressed={win === w.key} onClick={() => setWin(w.key)}>{w.label}</button>
        ))}</div>
        {win !== 'all' ? <span className="vw-mut">{DM(view.range[0])}–{DM(view.range[1])}</span> : null}
      </div>
      {grow ? <p className="vw-grow">{grow}</p> : null}
      {view.weeks.length ? (
        <div className="vw-weekbox"><small className="vw-mut">Uued korduvad teemasõnad nädalas</small>
          <div className="vw-weeks" aria-label="Uued korduvad teemasõnad nädalas">
            {view.weeks.map((w) => <span key={w.week} title={`${DM(w.start)}: +${w.newActive || 0}`}><i style={{ height: `${Math.round((100 * (w.newActive || 0)) / weekMax)}%` }} /><em>{DM(w.start)}</em></span>)}
          </div>
        </div>
      ) : null}
      <div className="vw-next"><span>Järgmine sektor tunniplaani</span><b>{view.next.name}</b>
        <small>{view.next.intents.length ? `${view.next.intents.length}× kontrolli, kas tahtis öelda ja ei leidnud sõna; ` : ''}{view.next.words.length} sõna kõnes{view.next.passive.length ? `; ${view.next.passive.length} sõna oli lehtedel / Harjutas → rääkimisülesanne nende sõnadega` : '; teema tuleb tunnis sisse tuua'}. Harjuta kordab ainult juba läbitud sõnu.</small></div>
      <div className="vw-grid">
        <div className="vw-wheel">
          <VocabWheel view={view} selected={selected || view.next.key} onSelect={setSelected} compact={compact} />
          <p className="vw-legend">Paks raam = aktiivne sõna (≥ 2 tundi) · Toon = küllastus (sõnad × tunnid × värskus) · ● öeldud ≤ {RECENT_DAYS} p · ○ ammu · täpi suurus = mitmes tunnis · katkendkaar = kohatud õppematerjalides · <span className="vw-red">▲ kontrolli: tahtis öelda?</span> · triibud = puutumata</p>
          <p className="vw-mut vw-small">Aktiivne sõna = öeldud ise vähemalt 2 eri tunnis (see ei tähenda, et õppis selle just nüüd). Ette loetud ja järele korratud laused ning „ebakindlad” sõnad ei lähe arvesse.{weak ? ' A1/A2: kõnetuvastus on ebatäpne — usalda sõnu, mis on ≥ 2 tunnis.' : ''}</p>
          <details className="vw-more"><summary>Täpsemalt: tuvastuse katvus</summary>
            <p className="vw-mut vw-small">Leitud {c.lemmas || 0} eri sõna nende tundide salvestustes (mitte sõnavara suurus) · sõnaloendist leitud tase {pct(c.lemmasLeveled)} · teema {pct(c.lemmasSectored)}; ülejäänud on üldsõnad ({view.general}), teemata sõnad või tuvastusvead.</p>
          </details>
        </div>
        <VocabWheelPanel view={view} selected={selected || view.next.key} />
      </div>
    </section>
  );
}
