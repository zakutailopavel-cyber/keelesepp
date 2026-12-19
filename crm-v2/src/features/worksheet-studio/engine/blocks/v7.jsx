import { useRef, useState } from 'react';
import { Bike, Bus, Footprints, MapPin, Mail, Pause, Play, TrainFront, TramFront } from 'lucide-react';
import { Md } from '../ui.jsx';
import { Area, Text, Num } from '../../editor/fields.jsx';
import { wordCount } from '../writtenStyle.jsx';
import '../v7.css';

// listings: a fact / cost is { label, value } (Firestore cannot store an array inside an array — an assignment with
// [['Tube', '1']] failed to save); older data with [label, value] pairs still renders
const pairOf = (entry) => (Array.isArray(entry) ? entry : [entry?.label, entry?.value]);

// Methodology V7 blocks (owner 2026-12-17, docs/V7_BLOCKS.md): realistic sources (a rental portal, a messenger thread,
// a route map), the learner's own decision carried to later lessons, help on request in steps, a twist that is opened
// only when the step comes, a numeric calculation and a 0 / 1 / 2 / „pole andmeid” self-check. Hidden from the palette
// until the owner approves the model lesson; they render in every host like any other block.

const G = 'V7';
const toNumber = (value) => {
  const text = String(value ?? '').replace(',', '.').replace(/\s|€/g, '');
  return text === '' ? NaN : Number(text);
};
// euro amounts with cents always show two decimals: 6,90 €, not 6,9 €
const money = (n, unit) => (unit === '€' && typeof n === 'number' && !Number.isInteger(n) ? n.toFixed(2) : String(n));
const fmt = (n, unit = '') => (n === undefined || n === null || n === '' ? '' : `${money(n, unit).replace('.', ',')}${unit ? ` ${unit}` : ''}`);
const withoutId = (label, id) => String(label || '').replace(new RegExp(`^${String(id).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*[·.:)\\-–]\\s*`), '');
const initialsOf = (name = '') => String(name).split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

// array-heavy data: one JSON field, applied only when it parses (the constructor stays safe while typing)
function JsonField({ data, keys, set }) {
  const pick = Object.fromEntries(keys.map((k) => [k, data[k]]));
  const [text, setText] = useState(JSON.stringify(pick, null, 2));
  const [bad, setBad] = useState(false);
  return (
    <label className="ed-field">
      <span className="ed-label">Andmed (JSON)</span>
      <textarea className="ed-input v7-json" rows={12} value={text} spellCheck={false}
        onChange={(e) => {
          setText(e.target.value);
          try { const next = JSON.parse(e.target.value); setBad(false); set(next); } catch { setBad(true); }
        }} />
      {bad ? <small className="ed-hint">JSON ei ole veel korras — muudatus ootab.</small> : null}
    </label>
  );
}

// ── listings: rental-portal cards ─────────────────────────────────────────────────────────────────────────────────
export const listings = {
  type: 'listings', label: 'Kuulutused (portaal)', group: G, icon: 'Building2', task: false, width: 'full', tone: 'white', hidden: true,
  create: () => ({
    title: 'Pakkumised', tag: 'Õppematerjal',
    items: [
      { id: 'A', photo: null, price: 580, priceUnit: '€ / kuu', title: '1-toaline korter', address: 'Mustamäe, Tallinn', facts: [{ label: 'Tube', value: '1' }, { label: 'Pind', value: '31 m²' }, { label: 'Korrus', value: '4/5' }], costs: [{ label: 'Kommunaalid', value: '≈ 90 €' }, { label: 'Tagatisraha', value: '580 €' }], tags: ['möbleeritud'], text: 'Valgusküllane korter pargi lähedal.', contact: 'Maria', posted: '12.01.' },
    ],
  }),
  View: ({ data }) => (
    <div className="v7-listings">
      {data.title || data.tag ? (
        <div className="v7-head">{data.title ? <h4>{data.title}</h4> : null}{data.tag ? <span className="v7-tag">{data.tag}</span> : null}</div>
      ) : null}
      <div className="v7-listings-grid">
        {(data.items || []).map((item) => (
          <article key={item.id} className="v7-listing" aria-label={`Kuulutus ${item.id}`}>
            <div className="v7-listing-photo">
              {item.photo?.src ? <img src={item.photo.src} alt={item.photo.alt || ''} loading="lazy" /> : <div className="v7-photo-empty">Foto</div>}
              <span className="v7-listing-id">{item.id}</span>
              <span className="v7-price"><b>{fmt(item.price)}</b> {item.priceUnit || '€ / kuu'}</span>
            </div>
            <div className="v7-listing-body">
              <h5>{item.title}</h5>
              <p className="v7-address"><MapPin aria-hidden="true" />{item.address}</p>
              {item.facts?.length ? (
                <dl className="v7-facts">{item.facts.map(pairOf).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
              ) : null}
              {item.costs?.length ? (
                <ul className="v7-costs">{item.costs.map(pairOf).map(([label, value]) => <li key={label}><span>{label}</span><b>{value}</b></li>)}</ul>
              ) : null}
              {item.tags?.length ? <div className="v7-chips">{item.tags.map((t) => <span key={t} className="v7-chip">{t}</span>)}</div> : null}
              {item.text ? <p className="v7-listing-text"><Md text={item.text} /></p> : null}
              <div className="v7-contact">
                <span className="v7-avatar" aria-hidden="true">{initialsOf(item.contact)}</span>
                <span className="v7-contact-name">{item.contact}{item.posted ? <small>Lisatud {item.posted}</small> : null}</span>
                <span className="v7-contact-btn" aria-hidden="true"><Mail />Kirjuta</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  ),
  Editor: ({ data, set }) => (
    <>
      <Text label="Pealkiri" value={data.title} onChange={(title) => set({ title })} />
      <Text label="Silt" value={data.tag} onChange={(tag) => set({ tag })} />
      <JsonField data={data} keys={['items']} set={set} />
    </>
  ),
};

// ── chat: a messenger thread with voice messages ──────────────────────────────────────────────────────────────────
// `limit` = { left, onStart } — an exam-like message („Kuulad üks kord”): the learner plays it `plays` times, no pause;
// staff and a checked sheet get no limit
function VoicePill({ audio, print, onEnded, limit = null }) {
  const ref = useRef(null);
  const [playing, setPlaying] = useState(false);
  const seconds = Math.round(Number(audio?.seconds) || 0);
  const length = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  if (print) return <span className="v7-voice is-print">🎧 häälsõnum{seconds ? ` · ${length}` : ''} (õpetaja mängib)</span>;
  const toggle = () => {
    const el = ref.current;
    if (!el) return;
    try {
      if (el.paused) {
        if (limit && limit.left <= 0) return;
        if (limit) { el.currentTime = 0; limit.onStart(); }
        const p = el.play(); if (p?.catch) p.catch(() => {}); setPlaying(true);
      } else if (!limit) { el.pause(); setPlaying(false); }
    } catch { setPlaying(false); }
  };
  const spent = Boolean(limit) && limit.left <= 0 && !playing;
  return (
    <span className="v7-voice">
      <button type="button" className="v7-voice-btn" onClick={toggle} disabled={spent || (Boolean(limit) && playing)} aria-label={spent ? 'Häälsõnum on kuulatud' : playing ? 'Peata häälsõnum' : 'Kuula häälsõnumit'}>
        {playing ? <Pause aria-hidden="true" /> : <Play aria-hidden="true" />}
      </button>
      <span className="v7-wave" aria-hidden="true">{[5, 9, 6, 11, 7, 12, 8, 5, 10, 6, 9, 4, 8, 11, 6].map((h, i) => <i key={i} style={{ height: `${h}px` }} />)}</span>
      <span className="v7-voice-len">{length}</span>
      {limit ? <small className="v7-voice-left">{spent ? 'Kuulatud' : `Kuulata saab veel ${limit.left} ${limit.left === 1 ? 'kord' : 'korda'}`}</small> : null}
      {audio?.src ? <audio ref={ref} preload="metadata" src={audio.src} onEnded={() => { setPlaying(false); onEnded?.(); }} onPause={() => setPlaying(false)} /> : null}
    </span>
  );
}

// the transcript of a voice message stays behind „Näita teksti” on screen — for the teacher too, so the „Kuula ja leia”
// task keeps its point during the lesson; a learner gets the button only after listening
function Transcript({ text, canOpen }) {
  const [open, setOpen] = useState(false);
  if (!text) return null;
  if (!canOpen) return <small className="v7-script-lock">Tekst avaneb pärast kuulamist.</small>;
  if (!open) return <button type="button" className="v7-script-toggle" onClick={() => setOpen(true)}>Näita teksti</button>;
  return <p className="v7-script"><span>Häälsõnumi tekst</span><Md text={text} /></p>;
}

export const chat = {
  type: 'chat', label: 'Vestlus (sõnumid)', group: G, icon: 'MessagesSquare', task: false, width: 'full', tone: 'white', hidden: true,
  create: () => ({
    title: 'Vestlus', app: 'Sõnumid',
    people: [{ id: 'm', name: 'Maria (omanik)', initials: 'M' }, { id: 'me', name: 'Sina', initials: 'S' }],
    me: 'me',
    messages: [
      { from: 'm', text: 'Tere! Korter on veel vaba. Millal saaksite vaatama tulla?', time: '10.14' },
      { from: 'm', text: '', time: '10.15', audio: { src: '', seconds: 18 }, transcript: 'Üks asi veel: üür tuleb maksta iga kuu viiendaks kuupäevaks.' },
    ],
    replyPrompt: '', minWords: 0,
  }),
  answerKeys: (data) => [...(data.replyPrompt ? ['reply'] : []), ...(data.noteField && data.listenFor ? ['heard'] : [])],
  View: ({ data, ctx }) => {
    const [played, setPlayed] = useState({});
    const people = Object.fromEntries((data.people || []).map((p) => [p.id, p]));
    const others = (data.people || []).filter((p) => p.id !== data.me);
    const print = Boolean(ctx.print) || (!ctx.interactive && !ctx.review);
    const seeAll = Boolean(ctx.staff || ctx.review);
    const reply = ctx.get('reply') || '';
    const count = wordCount(reply);
    // „Kuulad üks kord” (exam practice): data.plays, or 1 when the task says so; the learner only, counted in the answers
    const plays = Number(data.plays) || (/üks kord/i.test(data.listenFor || '') ? 1 : 0);
    const limitFor = (i) => (plays && ctx.interactive && !seeAll ? { left: Math.max(0, plays - (Number(ctx.get(`$plays${i}`)) || 0)), onStart: () => ctx.set(`$plays${i}`, (Number(ctx.get(`$plays${i}`)) || 0) + 1) } : null);
    return (
      <>
      {data.title ? <div className="v7-head v7-chat-title"><h4>{data.title}</h4></div> : null}
      <div className="v7-chat">
        <div className="v7-chat-bar">
          <span className="v7-avatar is-light" aria-hidden="true">{others[0]?.initials || initialsOf(others[0]?.name)}</span>
          <span><b>{others.map((p) => p.name).join(', ') || data.title}</b><small>{data.app || 'Sõnumid'}</small></span>
        </div>
        {data.listenFor ? <p className="v7-listen-for"><b>Kuula ja leia:</b> <Md text={data.listenFor} /></p> : null}
        <ol className="v7-chat-list">
          {(data.messages || []).map((m, i) => {
            const mine = m.from === data.me;
            const who = people[m.from] || {};
            return (
              <li key={i} className={`v7-msg ${mine ? 'is-me' : 'is-them'}`}>
                {!mine ? <span className="v7-avatar" aria-hidden="true">{who.initials || initialsOf(who.name)}</span> : null}
                <div className="v7-bubble">
                  {!mine && others.length > 1 ? <span className="v7-msg-who">{who.name}</span> : null}
                  {m.audio ? <VoicePill audio={m.audio} print={print} limit={limitFor(i)} onEnded={() => setPlayed((p) => ({ ...p, [i]: true }))} /> : null}
                  {m.text ? <p><Md text={m.text} /></p> : null}
                  {m.transcript && !print ? <Transcript text={m.transcript} canOpen={seeAll || played[i] || !m.audio} /> : null}
                  {m.time ? <time>{m.time}</time> : null}
                </div>
              </li>
            );
          })}
        </ol>
        {data.noteField && data.listenFor && !data.replyPrompt ? (
          <div className="v7-compose">
            <span className="v7-compose-prompt"><b>Mida kuulsid?</b> Vasta küsimustele lühidalt.</span>
            <textarea className="ws-ruled v7-compose-text" rows={3} readOnly={!ctx.interactive} tabIndex={ctx.interactive ? 0 : -1}
              value={ctx.get('heard') || ''} onChange={(e) => ctx.set('heard', e.target.value)} aria-label="Mida kuulsid?" spellCheck={false} />
          </div>
        ) : null}
        {data.replyPrompt ? (
          <div className="v7-compose">
            <label className="v7-compose-prompt" htmlFor={undefined}><Md text={data.replyPrompt} /></label>
            <textarea className="ws-ruled v7-compose-text" rows={Number(data.minWords) >= 40 ? 7 : 3} readOnly={!ctx.interactive} tabIndex={ctx.interactive ? 0 : -1}
              value={reply} onChange={(e) => ctx.set('reply', e.target.value)} aria-label="Sinu vastus" spellCheck={false} />
            {!print && Number(data.minWords) > 0 ? <span className={`v7-count ${count >= Number(data.minWords) ? 'is-ok-count' : ''}`}>{count} / {data.minWords}+ sõna</span> : null}
          </div>
        ) : null}
      </div>
      </>
    );
  },
  Editor: ({ data, set }) => (
    <>
      <Text label="Rakendus" value={data.app} onChange={(app) => set({ app })} />
      <Text label="Kes oled sina (id)" value={data.me} onChange={(me) => set({ me })} />
      <Area label="Õpilase vastus (ülesanne; tühi = ei vasta)" value={data.replyPrompt} onChange={(replyPrompt) => set({ replyPrompt })} />
      <Num label="Min sõnu" value={data.minWords} min={0} max={300} onChange={(minWords) => set({ minWords })} />
      <JsonField data={data} keys={['people', 'messages']} set={set} />
    </>
  ),
};

// ── routemap: an SVG schematic of places and routes ───────────────────────────────────────────────────────────────
const MODES = {
  bus: { Icon: Bus, label: 'bussiga' }, tram: { Icon: TramFront, label: 'trammiga' }, walk: { Icon: Footprints, label: 'jalgsi' },
  train: { Icon: TrainFront, label: 'rongiga' }, bike: { Icon: Bike, label: 'rattaga' },
};
const MAP_H = 62;
const my = (y) => (Number(y) || 0) * (MAP_H / 100);

export const routemap = {
  type: 'routemap', label: 'Marsruudikaart', group: G, icon: 'Map', task: false, width: 'full', tone: 'white', hidden: true,
  create: () => ({
    title: 'Teekond', caption: '',
    places: [
      { id: 'A', label: 'A Mustamäe', x: 15, y: 70, kind: 'home' },
      { id: 'K', label: 'Keelekool', x: 75, y: 25, kind: 'target' },
    ],
    routes: [{ from: 'A', to: 'K', minutes: 25, mode: 'bus' }],
  }),
  View: ({ data }) => {
    const places = Object.fromEntries((data.places || []).map((p) => [p.id, p]));
    const label = (id) => places[id]?.label || id;
    return (
      <figure className="v7-map">
        {data.title ? <div className="v7-head"><h4>{data.title}</h4></div> : null}
        <svg viewBox={`0 0 100 ${MAP_H}`} role="img" aria-label={data.caption || data.title || 'Kaart'}>
          <defs>
            <pattern id="v7grid" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M5 0H0V5" fill="none" stroke="#e5e9f0" strokeWidth=".2" /></pattern>
          </defs>
          <rect x="0" y="0" width="100" height={MAP_H} rx="2" fill="#f7f9fc" />
          <rect x="0" y="0" width="100" height={MAP_H} rx="2" fill="url(#v7grid)" />
          <path d={`M0 ${MAP_H * 0.82} C 25 ${MAP_H * 0.7}, 55 ${MAP_H * 0.95}, 100 ${MAP_H * 0.78}`} fill="none" stroke="#dbe7fb" strokeWidth="3" />
          {(data.routes || []).map((r, i) => {
            const a = places[r.from];
            const b = places[r.to];
            if (!a || !b) return null;
            const ax = Number(a.x); const ay = my(a.y); const bx = Number(b.x); const by = my(b.y);
            // the pill sits nearer the start: routes that meet at one target keep their labels apart
            const t = 0.42; const mx = ax + (bx - ax) * t; const myy = ay + (by - ay) * t;
            const { Icon } = MODES[r.mode] || MODES.bus;
            return (
              <g key={i} className={`v7-route is-${r.mode || 'bus'}`}>
                <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#1d4ed8" strokeWidth=".7" strokeLinecap="round" strokeDasharray={r.mode === 'walk' ? '1.2 1.2' : undefined} opacity=".85" />
                <rect x={mx - 6.8} y={myy - 2} width="13.6" height="4" rx="2" fill="#fff" stroke="#1d4ed8" strokeWidth=".3" />
                <Icon x={mx - 5.9} y={myy - 1.25} width="2.5" height="2.5" color="#1d4ed8" strokeWidth={2.2} />
                <text x={mx + 1.5} y={myy + .8} textAnchor="middle" fontSize="2.2" fontWeight="700" fill="#0f172a">{r.minutes} min</text>
              </g>
            );
          })}
          {(data.places || []).map((p) => {
            const x = Number(p.x); const y = my(p.y);
            const home = p.kind === 'home';
            const target = p.kind === 'target';
            return (
              <g key={p.id} className={`v7-pin is-${p.kind || 'poi'}`}>
                {target
                  ? <rect x={x - 2} y={y - 2} width="4" height="4" rx=".8" fill="#0f172a" />
                  : <circle cx={x} cy={y} r={home ? 2.1 : 1.3} fill={home ? '#2563eb' : '#94a3b8'} stroke="#fff" strokeWidth=".5" />}
                {home || target ? <text className="v7-pin-id" x={x} y={y + .8} textAnchor="middle" fontSize="2.2" fontWeight="800" fill="#fff">{target ? '★' : p.id}</text> : null}
                {/* phone: only the letter, big; the names go to the list under the map */}
                <text className="v7-map-id" x={x} y={y - 3} textAnchor="middle" fontSize="4.8" fontWeight="800" fill="#0f172a" paintOrder="stroke" stroke="#f7f9fc" strokeWidth="1">{target ? '★' : p.id}</text>
                <text className="v7-map-label" x={x} y={y + (y > MAP_H - 7 ? -3.2 : 4.6)} textAnchor="middle" fontSize="2.1" fontWeight={target ? 800 : 600} fill="#0f172a" paintOrder="stroke" stroke="#f7f9fc" strokeWidth=".8">{p.label}</text>
              </g>
            );
          })}
        </svg>
        <ul className="v7-map-places">
          {(data.places || []).map((p) => <li key={p.id}><b>{p.kind === 'target' ? '★' : p.id}</b> {String(p.label || '').replace(new RegExp(`^${p.id}(?:\\s*[·.:-]\\s*|\\s+)`), '') || p.id}</li>)}
        </ul>
        <ul className="v7-map-legend">
          {(data.routes || []).map((r, i) => {
            const { Icon, label: how } = MODES[r.mode] || MODES.bus;
            return <li key={i}><Icon aria-hidden="true" /><span>{label(r.from)} → {label(r.to)}: <b>{r.minutes} min</b> {how}{r.note ? ` (${r.note})` : ''}</span></li>;
          })}
        </ul>
        {data.caption ? <figcaption>{data.caption}</figcaption> : null}
      </figure>
    );
  },
  Editor: ({ data, set }) => (
    <>
      <Text label="Pealkiri" value={data.title} onChange={(title) => set({ title })} />
      <Text label="Allkiri" value={data.caption} onChange={(caption) => set({ caption })} />
      <JsonField data={data} keys={['places', 'routes']} set={set} />
    </>
  ),
};

// ── decision: choose, keep a backup, explain; carried to later lessons ────────────────────────────────────────────
export const decision = {
  type: 'decision', label: 'Minu otsus', group: G, icon: 'Signpost', task: true, width: 'full', tone: 'white', hidden: true,
  create: () => ({
    title: 'Tee otsus.', instruction: 'Vali üks variant ja varuvariant. Põhjenda oma tingimustega.',
    options: [{ id: 'A', label: 'Korter A' }, { id: 'B', label: 'Korter B' }, { id: 'C', label: 'Korter C' }],
    askBackup: true, reasonPrompt: 'Ma valin …, sest …', minWords: 25, carry: 'korter', carryLabel: 'Minu otsused → tund 3',
  }),
  answerKeys: (data) => ['main', ...(data.askBackup ? ['backup'] : []), 'why'],
  keyItems: () => [{ prompt: '', answer: 'avatud vastus' }],
  View: ({ data, ctx }) => {
    const main = ctx.get('main') || '';
    const backup = ctx.get('backup') || '';
    const why = ctx.get('why') || '';
    const count = wordCount(why);
    const min = Number(data.minWords) || 0;
    const live = ctx.interactive;
    const pick = (key, id) => { if (live) ctx.set(key, id); };
    return (
      <div className="v7-decision">
        <div className="v7-dec-label">Minu valik</div>
        <div className="v7-options" role="radiogroup" aria-label="Minu valik">
          {(data.options || []).map((o) => (
            <button key={o.id} type="button" role="radio" aria-checked={main === o.id} disabled={!live && !ctx.review}
              className={`v7-option ${main === o.id ? 'on' : ''}`} onClick={() => pick('main', o.id)}>
              <span className="v7-option-box" aria-hidden="true">{o.id}</span><span>{withoutId(o.label, o.id)}</span>
            </button>
          ))}
        </div>
        {data.askBackup ? (
          <>
            <div className="v7-dec-label">Varuvariant</div>
            <div className="v7-options is-small" role="radiogroup" aria-label="Varuvariant">
              {(data.options || []).map((o) => (
                <button key={o.id} type="button" role="radio" aria-checked={backup === o.id} disabled={(!live && !ctx.review) || (main === o.id && live)}
                  className={`v7-option ${backup === o.id ? 'on' : ''}`} onClick={() => pick('backup', o.id)}>
                  <span className="v7-option-box" aria-hidden="true">{o.id}</span><span>{withoutId(o.label, o.id)}</span>
                </button>
              ))}
            </div>
          </>
        ) : null}
        <div className="v7-dec-label">Miks?{data.reasonPrompt ? <em> {data.reasonPrompt}</em> : null}</div>
        <textarea className="ws-ruled v7-why" rows={4} readOnly={!live} tabIndex={live ? 0 : -1} value={why}
          onChange={(e) => ctx.set('why', e.target.value)} aria-label="Põhjendus" spellCheck={false} />
        <div className="v7-dec-foot">
          {(live || ctx.review) && min ? <span className={`v7-count ${count >= min ? 'is-ok-count' : ''}`}>{count} / {min}+ sõna</span> : <span />}
          {data.carryLabel ? <span className="v7-carry">↪ {data.carryLabel}</span> : null}
        </div>
      </div>
    );
  },
  Editor: ({ data, set }) => (
    <>
      <Text label="Põhjenduse algus" value={data.reasonPrompt} onChange={(reasonPrompt) => set({ reasonPrompt })} />
      <Num label="Min sõnu" value={data.minWords} min={0} max={300} onChange={(minWords) => set({ minWords })} />
      <label className="ed-check"><input type="checkbox" checked={!!data.askBackup} onChange={(e) => set({ askBackup: e.target.checked })} /> Küsi varuvarianti</label>
      <Text label="Otsuse nimi (läheb edasi)" value={data.carry} onChange={(carry) => set({ carry })} />
      <Text label="Kuhu otsus läheb" value={data.carryLabel} onChange={(carryLabel) => set({ carryLabel })} />
      <JsonField data={data} keys={['options']} set={set} />
    </>
  ),
};

// ── hints: help in steps, on request; the count is kept for the teacher ($opened is bookkeeping, metaKeys.js) ────────
export const hints = {
  type: 'hints', label: 'Abi astmetena', group: G, icon: 'LifeBuoy', task: false, width: 'full', tone: 'white', hidden: true,
  create: () => ({ title: 'Abi, kui vaja', steps: ['Vaata oma tingimusi tunnist 1.', 'Võrdle ainult hinda ja teekonda.', 'Näidis: „Ma valin B, sest …”'] }),
  View: ({ data, ctx }) => {
    const steps = data.steps || [];
    const [local, setLocal] = useState(0);
    const saved = Number(ctx.get('$opened')) || 0;
    const opened = Math.max(saved, local);
    const all = Boolean(ctx.staff || ctx.review);
    if ((ctx.print || (!ctx.interactive && !ctx.review)) && data.printSteps) {
      return <div className="v7-hints is-print is-steps"><b>{data.title || 'Abi'}</b> {steps.map((x, i) => <span key={i}><Md text={x} /> </span>)}</div>;
    }
    if (ctx.print || (!ctx.interactive && !ctx.review)) {
      return <div className="v7-hints is-print"><span>{`${String(data.title || 'Abi').replace(/[.:\s]+$/, '')}: küsi õpetajalt, kui jääd kinni.`}</span></div>;
    }
    const shown = all ? steps.length : opened;
    const open = () => { const next = Math.min(steps.length, opened + 1); setLocal(next); ctx.set('$opened', next); };
    return (
      <div className="v7-hints">
        <div className="v7-hints-head"><b>{data.title || 'Abi'}</b>{all ? <small>Õpilane avas {saved} / {steps.length}</small> : <small>Ava ainult siis, kui jääd kinni.</small>}</div>
        <ol className="v7-hints-list">
          {steps.slice(0, shown).map((s, i) => <li key={i}><span className="v7-step-n">Abi {i + 1}</span><span><Md text={s} /></span></li>)}
        </ol>
        {!all && opened < steps.length ? (
          <button type="button" className="v7-hint-btn" onClick={open}>Abi {opened + 1} / {steps.length}</button>
        ) : null}
      </div>
    );
  },
  Editor: ({ data, set }) => (
    <>
      <Text label="Pealkiri" value={data.title} onChange={(title) => set({ title })} />
      <Area label="Sammud (üks rida = üks samm)" rows={5} value={(data.steps || []).join('\n')} onChange={(v) => set({ steps: String(v).split('\n').map((x) => x.trim()).filter(Boolean) })} />
    </>
  ),
};

// ── twist: sealed news, opened when the step comes ────────────────────────────────────────────────────────────────
export const twist = {
  type: 'twist', label: 'Ootamatu uudis', group: G, icon: 'Zap', task: false, width: 'full', tone: 'white', hidden: true,
  create: () => ({ title: 'Uudis!', lockText: 'Ava alles siis, kui oled valiku teinud.', from: 'Maria (omanik)', photo: null, audio: null, text: 'Korteris B algab järgmisel kuul remont.', transcript: '' }),
  View: ({ data, ctx }) => {
    const [local, setLocal] = useState(false);
    const [heard, setHeard] = useState(false);
    // on paper the teacher reads the news aloud at its moment; the learner writes it down here
    const paper = ctx.print || (!ctx.interactive && !ctx.review);
    // the paper stub is also rendered next to the screen card, so a browser print never shows the news text itself;
    // sealed (paper, closed card) it says only „Uudis!” — the title often tells the news („Uudis! Pank saatis SMS-i.”,
    // b1v7 module 5), so it shows only once the news is opened
    const stub = <div className={`v7-twist-print${paper ? ' is-paper' : ''}`}><b>Uudis!</b> Õpetaja loeb uudise ette. Kirjuta see siia:<span className="v7-twist-lines" aria-hidden="true" /></div>;
    if (paper) return stub;
    // the teacher's screen is often on the wall: the news stays sealed there too until the teacher opens it (her own
    // click opens only her view, it is no learner's answer); a checked sheet shows it open
    const all = Boolean(ctx.staff || ctx.review);
    const openedAt = ctx.get('$opened');
    const open = ctx.review || local || (!ctx.staff && Boolean(openedAt));
    const status = ctx.staff ? <small className="v7-twist-staff">{openedAt ? 'Õpilane avas' : 'Õpilane pole veel avanud'}</small> : null;
    if (!open) {
      return (<>{stub}
        <button type="button" className="v7-twist is-sealed v7-twist-screen" onClick={() => { setLocal(true); if (!ctx.staff) ctx.set('$opened', new Date().toISOString()); }}>
          <span className="v7-envelope" aria-hidden="true"><Mail /></span>
          <span><b>Uudis!</b><small>{data.lockText}</small>{status}</span>
          <span className="v7-twist-cta">Ava</span>
        </button></>
      );
    }
    return (<>{stub}
      <div className="v7-twist is-open v7-twist-screen">
        {data.photo?.src ? <img className="v7-twist-photo" src={data.photo.src} alt={data.photo.alt || ''} loading="lazy" /> : null}
        <div className="v7-twist-head"><span className="v7-envelope" aria-hidden="true"><Mail /></span><b>{data.title || 'Uudis!'}</b>{data.from ? <small>{data.from}</small> : null}
          {status}</div>
        {data.audio?.src ? <VoicePill audio={data.audio} onEnded={() => setHeard(true)} /> : null}
        {data.text ? <p><Md text={data.text} /></p> : null}
        {data.transcript ? <Transcript text={data.transcript} canOpen={all || heard || !data.audio?.src} /> : null}
      </div></>
    );
  },
  Editor: ({ data, set }) => (
    <>
      <Text label="Pealkiri" value={data.title} onChange={(title) => set({ title })} />
      <Text label="Lukus kaardi tekst" value={data.lockText} onChange={(lockText) => set({ lockText })} />
      <Text label="Kellelt" value={data.from} onChange={(from) => set({ from })} />
      <Area label="Uudis" value={data.text} onChange={(text) => set({ text })} />
      <Area label="Häälsõnumi tekst" value={data.transcript} onChange={(transcript) => set({ transcript })} />
    </>
  ),
};

// ── infogap: card A is on every learner's sheet; card B reaches one learner only from the teacher (key / teacher view) ──
export const infogap = {
  type: 'infogap', label: 'Infolünk A/B', group: G, icon: 'ArrowLeftRight', task: true, width: 'full', tone: 'white', hidden: true,
  create: () => ({
    title: 'Paaristöö: kumbki teab midagi.', instruction: 'Õpetaja annab ühele teist kaardi B. Ära näita oma kaarti paarilisele.',
    roleA: 'Küsi paarilise käest, kas ta on midagi uut kuulnud.', roleB: 'Sa tead uudist. Vasta ainult küsimustele.',
    foundPrompt: 'Mida sa teada said?', noteB: 'Kui sul on kaart B, räägi kaardi järgi ja jäta see väli tühjaks.',
  }),
  answerKeys: () => ['found'],
  // the key carries card B, so the teacher's print has it for handing out
  keyItems: (data) => (data.myRole ? [] : [{ prompt: 'Kaart B (anna ühele õpilasele)', answer: String(data.roleB || '') }, { prompt: 'Roll A kirjutab', answer: 'avatud vastus' }]),
  View: ({ data, ctx }) => {
    const all = Boolean(ctx.staff || ctx.review);
    const live = ctx.interactive;
    // card B on the teacher's (projected) screen stays closed until she opens it; a checked sheet shows it
    const [showB, setShowB] = useState(false);
    const bOpen = ctx.review || showB || ctx.print || !live;
    const found = ctx.get('found') || '';
    const card = (id, text) => (
      <section className={`v7-gap-card is-${id.toLowerCase()}`}><b>{id === 'A' ? 'Kaart A' : data.myRole === 'B' ? 'Kaart B · sinu roll' : 'Kaart B · ainult õpetajalt'}</b>
        {/* a blank line starts a new paragraph („**Rollivahetus:** …” stands apart from the first round, b2v7 module 2) */}
        {String(text || '').split(/\n\s*\n/).map((part, i) => <p key={i}><Md text={part.trim()} /></p>)}</section>
    );
    return (
      <div className="v7-gap">
        {/* a learner's copy (engine/learnerSheet.js) carries her own card as roleA with myRole; 'both' = both cards */}
        {all || data.myRole === 'both' ? <div className="v7-gap-cards">{card('A', data.roleA)}{data.roleB ? (bOpen || data.myRole === 'both' ? card('B', data.roleB)
          : <button type="button" className="v7-gap-card is-b is-closed" onClick={() => setShowB(true)}><b>Kaart B · ainult õpetajalt</b><small>Näita kaarti B</small></button>) : null}</div> : card(data.myRole === 'B' ? 'B' : 'A', data.roleA)}
        <div className="v7-dec-label">{data.foundPrompt || 'Mida sa teada said?'}</div>
        <textarea className="ws-ruled v7-why v7-gap-found" rows={3} readOnly={!live} tabIndex={live ? 0 : -1} value={found}
          onChange={(e) => ctx.set('found', e.target.value)} aria-label={data.foundPrompt || 'Mida sa teada said?'} spellCheck={false} />
        {data.noteB && !all && data.myRole !== 'A' && data.myRole !== 'both' ? <small className="v7-gap-note">{data.noteB}</small> : null}
        {data.selfStudy && !all ? <small className="v7-gap-note">Kaart B avaneb, kui oled oma vastuse kirjutanud ja salvestanud.</small> : null}
        {ctx.staff && ctx.role ? (
          <div className="v7-gap-roles" role="radiogroup" aria-label="Õpilase kaart">
            <span>Õpilase kaart:</span>
            {['A', 'B', 'both'].map((r) => (
              <button key={r} type="button" role="radio" aria-checked={ctx.role.value === r} disabled={ctx.role.busy}
                className={`v7-option ${ctx.role.value === r ? 'on' : ''}`} onClick={() => ctx.role.set(r)}>
                {r === 'both' ? 'Mõlemad' : r}
              </button>
            ))}
          </div>
        ) : null}
      </div>
    );
  },
  Editor: ({ data, set }) => (
    <>
      <Area label="Kaart A (kõigil lehel)" value={data.roleA} onChange={(roleA) => set({ roleA })} />
      <Area label="Kaart B (ainult õpetaja vaates ja võtmes)" value={data.roleB} onChange={(roleB) => set({ roleB })} />
      <Text label="A küsimus" value={data.foundPrompt} onChange={(foundPrompt) => set({ foundPrompt })} />
      <Text label="Märkus kaardi B saajale" value={data.noteB} onChange={(noteB) => set({ noteB })} />
    </>
  ),
};

// ── calc: numbers from the sources, the learner's results scored exactly ──────────────────────────────────────────
const calcKey = (ask, col) => `${ask.key}_${col}`;
export const calc = {
  type: 'calc', label: 'Arvuta (tabel)', group: G, icon: 'Calculator', task: true, width: 'full', tone: 'white', hidden: true,
  create: () => ({
    title: 'Arvuta.', instruction: 'Kasuta kuulutuste numbreid.', columns: ['A', 'B', 'C'], unit: '€',
    rows: [{ label: 'Üür', values: [580, 510, 380] }, { label: 'Tagatisraha', values: [380, 270, 220] }],
    ask: [{ key: 'first', label: 'Esimene makse', answers: [960, 780, 600] }],
  }),
  answerKeys: (data) => (data.ask || []).flatMap((ask) => (data.columns || []).map((_, col) => calcKey(ask, col))),
  answers: (data) => (data.ask || []).flatMap((ask) => (data.columns || []).map((_, col) => ({ key: calcKey(ask, col), accept: [String(ask.answers?.[col] ?? '')] }))),
  score: (data, get) => (data.ask || []).flatMap((ask) => (data.columns || []).map((_, col) => ({ key: calcKey(ask, col), ok: toNumber(get(calcKey(ask, col))) === Number(ask.answers?.[col]) }))),
  // the teacher's key (engine/answerKey.js): one line per asked row, every column with its number
  keyItems: (data) => (data.ask || []).map((ask) => ({ prompt: ask.label, answer: (data.columns || []).map((c, i) => `${c}: ${fmt(ask.answers?.[i], ask.unit ?? data.unit)}`).join(', ') })),
  View: ({ data, ctx }) => {
    const cols = data.columns || [];
    return (
      <div className="v7-calc-wrap">
        <table className="v7-calc">
          <thead><tr><th scope="col" />{cols.map((c) => <th key={c} scope="col">{c}</th>)}</tr></thead>
          <tbody>
            {(data.rows || []).map((row) => (
              <tr key={row.label}><th scope="row">{row.label}</th>{cols.map((c, i) => <td key={c} data-col={c}>{fmt(row.values?.[i], row.unit ?? data.unit)}</td>)}</tr>
            ))}
            {(data.ask || []).map((ask) => (
              <tr key={ask.key} className="v7-calc-ask"><th scope="row">{ask.label} = ?</th>
                {cols.map((c, i) => {
                  const key = calcKey(ask, i);
                  const state = ctx.state(key);
                  return (
                    <td key={c} data-col={c}>
                      <span className="v7-calc-cell">
                        <input className={`ws-line v7-calc-in ${state ? 'is-' + state : ''}`} inputMode="decimal" value={ctx.get(key) || ''}
                          readOnly={!ctx.interactive} tabIndex={ctx.interactive ? 0 : -1} aria-label={`${ask.label}, ${c}`}
                          autoComplete="off" onChange={(e) => ctx.set(key, e.target.value)} />
                        {(ask.unit ?? data.unit) ? <span className="v7-unit">{ask.unit ?? data.unit}</span> : null}
                      </span>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  },
  Editor: ({ data, set }) => (
    <>
      <Text label="Ühik" value={data.unit} onChange={(unit) => set({ unit })} />
      <JsonField data={data} keys={['columns', 'rows', 'ask']} set={set} />
    </>
  ),
};

// ── criteria: 0 / 1 / 2 / „pole andmeid” (no evidence) — a self-check, never a score ──────────────────────────────
const LEVELS = [['0', '0'], ['1', '1'], ['2', '2'], ['na', 'pole andmeid']];
export const criteria = {
  type: 'criteria', label: 'Kriteeriumid 0–1–2', group: G, icon: 'ListChecks', task: true, width: 'full', tone: 'white', hidden: true,
  create: () => ({
    title: 'Kontrolli oma tööd.', instruction: 'Märgi iga rea juures, kus sa praegu oled.',
    criteria: [
      { name: 'Valik ja põhjus', d0: 'Valikut pole.', d1: 'Valik on, põhjus üldine.', d2: 'Valik + 2 põhjust minu tingimustest.' },
      { name: 'Võrdlus', d0: 'Ei võrdle.', d1: 'Üks võrdlus.', d2: 'Kaks võrdlust (odavam kui, sama … kui).' },
    ],
  }),
  answerKeys: (data) => (data.criteria || []).map((_, i) => `c${i}`),
  keyItems: () => [{ prompt: '', answer: 'avatud vastus' }],
  View: ({ data, ctx }) => {
    const live = ctx.interactive;
    return (
      <div className="v7-criteria" role="table" aria-label={data.title || 'Kriteeriumid'}>
        <div className="v7-crit-row is-head" role="row">
          <span role="columnheader">Kriteerium</span>
          {LEVELS.map(([v, label]) => <span key={v} role="columnheader">{label}</span>)}
        </div>
        {(data.criteria || []).map((c, i) => {
          const key = `c${i}`;
          const value = ctx.get(key);
          const text = { 0: c.d0, 1: c.d1, 2: c.d2, na: 'Selle kohta pole veel tõendit.' };
          return (
            <div key={i} className="v7-crit-row" role="row">
              <b role="rowheader">{c.name}</b>
              {LEVELS.map(([v, label]) => (
                <button key={v} type="button" role="cell" aria-pressed={value === v} aria-label={`${c.name}: ${label}`} disabled={!live && !ctx.review}
                  className={`v7-crit-cell is-${v} ${value === v ? 'on' : ''}`} onClick={() => { if (live) ctx.set(key, v); }}>
                  <span className="v7-crit-score" aria-hidden="true">{v === 'na' ? '–' : v}</span>
                  <span className="v7-crit-text">{text[v]}</span>
                </button>
              ))}
            </div>
          );
        })}
      </div>
    );
  },
  Editor: ({ data, set }) => <JsonField data={data} keys={['criteria']} set={set} />,
};

export const v7Blocks = { listings, chat, routemap, decision, hints, twist, infogap, calc, criteria };
