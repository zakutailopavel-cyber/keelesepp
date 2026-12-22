// Format 3 „Vestlus” (mockup 4-vestlus.png): the 2-minute quick review as voice messages, like a messenger chat.
// Liis asks, the learner answers by voice (hold the mic) or text; a mistake comes back as a quoted correction with the
// short rule, „Kuula uuesti” and „Vihikusse”.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ALL_RULES, rulesOf } from '../content/topics.js';
import { createConversation } from '../engine/conversation.js';
import { conversationResult } from '../engine/session.js';
import { playUrl, sayLines, stopSaying, useRecorder } from './media.js';
import { BackChevron, Check, Keyboard, Mic, Play, Ticks, Wave } from './parts.jsx';
import Liis from './liis/Liis.jsx';
import { useLiisReaction, useLiisSpeaking } from './liis/hooks.js';
import { mmss, spanParts } from './text.js';

const hhmm = (t) => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
let seq = 0;
const id = () => { seq += 1; return seq; };

function Doodles() {
  return (
    <svg className="rg-wall" width="100%" height="100%" aria-hidden="true">
      <defs>
        <pattern id="rg-doodles" width="180" height="180" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="#1F5FD1" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" opacity=".15">
            <path d="M14 40 L14 22 L24 14 L34 22 L34 40 Z M21 40 L21 31 L27 31 L27 40" />
            <path d="M70 18 h30 a4 4 0 0 1 4 4 v14 h-38 v-14 a4 4 0 0 1 4-4z M66 30 h38 M74 40 a3 3 0 1 0 .1 0 M96 40 a3 3 0 1 0 .1 0" />
            <path d="M140 10 l4 10 l10 1 l-8 6 l3 10 l-9-6 l-9 6 l3-10 l-8-6 l10-1z" />
            <path d="M20 96 c0-10 16-10 16 0 c0 8-8 8-8 16 M28 120 v1" />
            <path d="M72 90 h28 v20 h-16 l-8 7 v-7 h-4z" />
            <path d="M140 86 v30 M140 86 l18 6 l-18 6" />
            <path d="M14 150 c6-12 18-12 24 0 c-6 12-18 12-24 0z M26 150 a3 3 0 1 0 .1 0" />
            <path d="M80 140 a8 8 0 1 0 .1 0 M68 170 c2-10 22-10 24 0" />
            <path d="M132 146 a14 14 0 1 0 28 0 a14 14 0 1 0 -28 0 M146 138 v8 l6 4" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#rg-doodles)" />
    </svg>
  );
}

function LiisBubble({ m, ru, onPlay }) {
  return (
    <div className="rg-b in">
      <div className="rg-voice">
        <button type="button" className="rg-play" onClick={() => onPlay(m)} aria-label="Kuula Liisi"><Play /></button>
        <div><Wave n={30} seed={m.id + 2} played={m.played ? 30 : 10} /><div className="rg-dur">0:0{Math.min(9, Math.max(2, Math.round(m.et.length / 14)))}</div></div>
      </div>
      <div className="rg-tx">{m.et}{ru ? <span className="ru">{m.ru}</span> : null}</div>
      <div className="rg-meta">{hhmm(m.at)}</div>
    </div>
  );
}

function MyBubble({ m }) {
  return (
    <div className="rg-b out">
      {m.url ? (
        <div className="rg-voice">
          <button type="button" className="rg-play" onClick={() => playUrl(m.url)} aria-label="Kuula oma vastust"><Play color="#1F5FD1" /></button>
          <div><Wave n={26} seed={m.id + 7} /><div className="rg-dur">0:{String(Math.max(1, Math.round(m.seconds || 2))).padStart(2, '0')}</div></div>
        </div>
      ) : null}
      <div className={m.url ? 'rg-tx' : ''}>{m.text}</div>
      <div className="rg-meta">
        {m.ok ? <span className="rg-react"><Check size={13} />Õige</span> : null}
        {hhmm(m.at)} <Ticks />
      </div>
    </div>
  );
}

function FixBubble({ m, onListen, onNotebook, rules = ALL_RULES }) {
  const p = spanParts(m.said, m.corrected, m.span);
  const rule = rules[m.rule];
  return (
    <>
      <div className="rg-b in">
        <div className="rg-quote"><b>Sina</b><span>{p.before ? `${p.before} ` : ''}<s>{p.wrong}</s>{p.after ? ` ${p.after}` : ''}{p.end}</span></div>
        {m.together ? 'Ütleme koos:' : rule?.why || 'Õigesti:'}<br />
        {p.before ? `${p.before} ` : ''}<span className="rg-hl">{p.right}</span>{p.after ? ` ${p.after}` : ''}{p.end}
        {rule ? <div className="rg-rule"><b>{rule.et}</b> · {rule.ru}</div> : null}
        {!m.together ? <div className="rg-rule">Ütle veel kord. · Скажи ещё раз.</div> : null}
        <div className="rg-meta">{hhmm(m.at)}</div>
      </div>
      <div className="rg-kb">
        <button type="button" onClick={() => onListen(m.corrected)}><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M11 5L6 9H3v6h3l5 4z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /></svg>Kuula uuesti</button>
        <button type="button" onClick={onNotebook}>Vihikusse</button>
      </div>
    </>
  );
}

export default function ChatScreen({ provider, finish, topic }) {
  const navigate = useNavigate();
  const { REVIEW_STEPS, FINISH } = topic;
  const RULES = rulesOf(topic.id);
  const talk = useMemo(() => createConversation({ format: 'vestlus', topic: topic.id, stepIds: topic.REVIEW_STEPS, provider }), [provider, topic]);
  const [first] = useState(() => talk.current());
  const [msgs, setMsgs] = useState(() => [{ id: id(), kind: 'liis', et: first.ask.et, ru: first.ask.ru, say: [first.ask.et], at: Date.now() }]);
  const [ru, setRu] = useState(true);
  const [busy, setBusy] = useState(false);
  const [choices, setChoices] = useState(null);
  const [text, setText] = useState('');
  const [clock, setClock] = useState(0);
  const pendingTake = useRef(null);
  const input = useRef(null);
  const end = useRef(null);
  const rec = useRecorder();
  const [reaction, react] = useLiisReaction();
  const speaking = useLiisSpeaking();
  const total = REVIEW_STEPS.length;
  const answered = Math.min(total, talk.state.index + (talk.state.done ? 0 : 1));

  useEffect(() => { sayLines([first.ask.et]); return () => stopSaying(); }, [first]);
  useEffect(() => { end.current?.scrollIntoView?.({ block: 'end' }); }, [msgs, choices, busy]);
  useEffect(() => {
    const t = globalThis.setInterval(() => setClock(Date.now() - talk.state.startedAt), 1000);
    return () => globalThis.clearInterval(t);
  }, [talk]);

  const add = (...list) => setMsgs((m) => [...m, ...list.map((x) => ({ id: id(), at: Date.now(), ...x }))]);
  const play = (m) => { setMsgs((all) => all.map((x) => (x.id === m.id ? { ...x, played: true } : x))); sayLines(m.say || [m.et]); };

  const handle = async (result, mine) => {
    setBusy(false);
    if (!result) return;
    if (result.needsChoice) { setChoices(result.choices); return; }
    setChoices(null);
    const j = result.judgement || {};
    react(j.verdict);
    add({ kind: 'me', text: result.heard, url: mine?.url, seconds: mine?.seconds, ok: j.verdict === 'ok' });
    const next = talk.current();
    if (j.verdict === 'error' || (j.verdict === 'unclear' && result.together)) {
      add({ kind: 'fix', said: j.said, corrected: result.together || j.corrected, span: j.span, rule: j.rule, together: Boolean(result.together) });
    } else if (j.verdict === 'unclear') {
      add({ kind: 'liis', et: result.reply.et, ru: result.reply.ru, say: result.say });
    }
    if (result.advance) {
      const praise = j.verdict === 'ok' ? result.reply : null;
      if (talk.state.done) add({ kind: 'liis', et: `${praise ? `${praise.et} ` : ''}${FINISH.et}`, ru: `${praise ? `${praise.ru} ` : ''}${FINISH.ru}`, say: [...(praise ? result.say || [] : []), FINISH.et] });
      else add({ kind: 'liis', et: `${praise ? `${praise.et} ` : ''}${next.ask.et}`, ru: `${praise ? `${praise.ru} ` : ''}${next.ask.ru}`, say: [...(praise ? result.say || [] : []), next.ask.et] });
    }
    if (result.audioUrl) await playUrl(result.audioUrl, { voice: true });
    else if (result.advance) sayLines([...(j.verdict === 'ok' ? result.say || [] : []), talk.state.done ? FINISH.et : next.ask.et]);
  };

  const send = async () => {
    const t = text.trim();
    if (!t || busy || talk.state.done) return;
    setText(''); setBusy(true);
    const mine = pendingTake.current; pendingTake.current = null;
    await handle(await talk.turn({ text: t }), mine);
  };
  const choose = async (t) => {
    setBusy(true);
    const mine = pendingTake.current; pendingTake.current = null;
    await handle(await talk.turn({ text: t }), mine);
  };
  const press = async () => {
    if (busy || talk.state.done) return;
    if (rec.denied) { input.current?.focus(); return; }
    stopSaying();
    await rec.start();
  };
  const release = async () => {
    if (!rec.recording) return;
    const take = await rec.stop();
    if (!take) return;
    pendingTake.current = take;
    setBusy(true);
    const result = await talk.turn({ blob: take.blob, seconds: take.seconds });
    if (result?.needsChoice) { setBusy(false); setChoices(result.choices); return; }
    pendingTake.current = null;
    await handle(result, take);
  };
  const leave = () => {
    stopSaying();
    if (!talk.state.log.length) { navigate('/raagi'); return; }
    talk.stop();
    finish('vestlus', conversationResult(talk.state), talk.state.startedAt, talk.state.endedAt || Date.now());
  };

  return (
    <main className="rg rg-tg">
      <Doodles />
      <header className="rg-hdr rg-safe-top">
        <div className="row">
          <button type="button" className="rg-back" onClick={leave}><BackChevron />&nbsp;Tagasi</button>
          <div className="rg-ttl"><b>Liis</b><span>{rec.recording ? 'kuulab…' : busy ? 'mõtleb…' : speaking ? 'räägib…' : 'kiire kordus · 2 min'}</span></div>
          <div className={`rg-ava${rec.recording ? ' on' : ''}`}><Liis listening={rec.recording} thinking={busy} reaction={reaction} done={talk.state.done} /></div>
        </div>
      </header>
      <div className="rg-prog" style={{ top: 'calc(46px + max(14px, env(safe-area-inset-top)))' }}>
        <span style={{ fontWeight: 600, color: 'var(--ink)' }}>{answered} / {total}</span>
        <span className="tr"><i style={{ width: `${(talk.state.index / total) * 100}%` }} /></span>
        <span style={{ fontFamily: "'Geist Mono', monospace" }}>{mmss(clock)}</span>
      </div>
      <section className="rg-msgs" aria-live="polite">
        {msgs.map((m) => (m.kind === 'liis' ? <LiisBubble key={m.id} m={m} ru={ru} onPlay={play} />
          : m.kind === 'me' ? <MyBubble key={m.id} m={m} />
            : <FixBubble key={m.id} m={m} rules={RULES} onListen={(s) => sayLines([s])} onNotebook={() => { stopSaying(); navigate('/raagi/vihik'); }} />))}
        {choices ? (
          <div className="rg-chips">
            <span className="lab">Mida sa ütlesid? · Что ты сказал(а)?</span>
            {choices.map((c) => <button key={c} type="button" onClick={() => choose(c)}>{c}</button>)}
          </div>
        ) : null}
        {busy ? <div className="rg-typing" aria-label="Liis mõtleb"><i /><i /><i /></div> : null}
        {talk.state.done ? <div style={{ alignSelf: 'center', marginTop: 8 }}><button type="button" className="rg-next" onClick={leave}><span>Vaata tulemust</span><span>→</span></button></div> : null}
        <div ref={end} />
      </section>
      <form className="rg-inp" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <button type="button" className="ic" onClick={() => input.current?.focus()} aria-label="Kirjuta"><Keyboard /></button>
        <div className="field">
          <input ref={input} value={text} onChange={(e) => setText(e.target.value)} placeholder={rec.recording ? 'Räägi…' : 'Kirjuta või räägi'} aria-label="Sinu vastus" disabled={talk.state.done} enterKeyHint="send" />
          <button type="button" className={`rg-ru${ru ? '' : ' off'}`} onClick={() => setRu(!ru)} aria-pressed={ru} aria-label="Vene keele tõlge">RU</button>
        </div>
        {text.trim() ? (
          <button type="submit" className="m" aria-label="Saada"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7" /></svg></button>
        ) : (
          <button type="button" className={`m${rec.recording ? ' rec' : ''}`} aria-label="Hoia ja räägi"
            onPointerDown={(e) => { e.preventDefault(); press(); }} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}>
            <Mic color="#fff" w={16} h={21} stroke={3.2} />
          </button>
        )}
      </form>
    </main>
  );
}
