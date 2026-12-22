// Format 2 „Kõne” (mockup 3-kone.png): a full-screen call with Liis and captions. Hold the button and speak; Liis
// answers, corrects („Peaaegu! … Ütle veel kord.”) and goes on. „Suur ekraan” shows the same call big for a class.
import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ALL_RULES, rulesOf } from '../content/topics.js';
import { createConversation } from '../engine/conversation.js';
import { conversationResult } from '../engine/session.js';
import { playUrl, sayLines, stopSaying, useRecorder } from './media.js';
import { Cast, Check, Close, Mic, Slower } from './parts.jsx';
import Liis from './liis/Liis.jsx';
import { useLiisReaction } from './liis/hooks.js';
import { ERROR_BEAT_MS } from './liis/liisState.js';
import { mmss, spanParts } from './text.js';


function Caption({ dim, text, word }) {
  const i = word ? text.indexOf(word) : -1;
  return (
    <div className="rg-cap" aria-live="polite">
      {dim ? <span className="dim">{dim} </span> : null}
      {i >= 0 ? <>{text.slice(0, i)}<u>{word}</u>{text.slice(i + word.length)}</> : text}
    </div>
  );
}

export function SaidLine({ entry, rules = ALL_RULES }) {
  const RULES = rules;
  if (!entry) return null;
  if (entry.verdict === 'error') {
    const p = spanParts(entry.said, entry.corrected, entry.span);
    const rule = RULES[entry.rule];
    return (
      <>
        <span className="txt">{p.before ? `${p.before} ` : ''}<s>{p.wrong}</s> <em>{p.right}</em>{p.after ? ` ${p.after}` : ''}{p.end}</span>
        {rule ? <span className="note">{rule.et} &nbsp;·&nbsp; {rule.ru}</span> : null}
      </>
    );
  }
  if (entry.verdict === 'unclear') return <><span className="txt">{entry.said}</span>{RULES[entry.rule] ? <span className="note">{RULES[entry.rule].et} · {RULES[entry.rule].ru}</span> : null}</>;
  return <span className="txt" style={{ color: '#fff' }}>{entry.said} <Check size={16} color="#7fa6ef" /></span>;
}

export default function CallScreen({ provider, finish, topic }) {
  const navigate = useNavigate();
  const { STEPS, FINISH } = topic;
  const RULES = rulesOf(topic.id);
  const PHASES = [...new Set(STEPS.map((s) => s.phase))];
  const talk = useMemo(() => createConversation({ format: 'kone', topic: topic.id, provider }), [provider, topic.id]);
  const [, force] = useState(0);
  const [caption, setCaption] = useState(() => ({ dim: '', et: talk.current().ask.et, ru: talk.current().ask.ru, say: [talk.current().ask.et] }));
  const [mode, setMode] = useState('listen'); // listen | recording | thinking | choose
  const [choices, setChoices] = useState([]);
  const [typed, setTyped] = useState('');
  const [ru, setRu] = useState(true);
  const [speaking, setSpeaking] = useState(false);
  const [big, setBig] = useState(false);
  const [clock, setClock] = useState(0);
  const pending = useRef(null);
  const rec = useRecorder();
  const [reaction, react] = useLiisReaction();
  const step = talk.current();
  const last = talk.state.log[talk.state.log.length - 1] || null;

  useEffect(() => talk.subscribe(() => force((n) => n + 1)), [talk]);
  useEffect(() => {
    const id = globalThis.setInterval(() => setClock(Date.now() - talk.state.startedAt), 1000);
    return () => globalThis.clearInterval(id);
  }, [talk]);
  const say = (lines, rate = 1) => sayLines(lines, { rate, onStart: () => setSpeaking(true), onEnd: () => setSpeaking(false) });
  useEffect(() => { say([talk.current().ask.et]); return () => stopSaying(); }, [talk]);

  const apply = async (result) => {
    if (!result) { setMode('listen'); return; }
    if (result.needsChoice) { setChoices(result.choices); setMode('choose'); return; }
    setChoices([]); setTyped(''); setMode('listen');
    const next = talk.current();
    if (talk.state.done) {
      setCaption({ dim: result.reply.et, et: FINISH.et, ru: `${result.reply.ru} ${FINISH.ru}`, say: [...(result.say || []), FINISH.et] });
    } else if (result.advance) {
      setCaption({ dim: result.reply.et, et: next.ask.et, ru: `${result.reply.ru} ${next.ask.ru}`, say: [...(result.say || [result.reply.et]), next.ask.et] });
    } else {
      const [d, ...rest] = result.reply.et.split('! ');
      setCaption({ dim: rest.length ? `${d}!` : '', et: rest.length ? rest.join('! ') : result.reply.et, ru: result.reply.ru, say: result.say || [result.reply.et] });
    }
    // Liis reacts first: ✓ + smile, or a friendly „hmm” and a short beat before she says the fix
    if (react(result.judgement?.verdict) === 'error') await new Promise((r) => { globalThis.setTimeout(r, ERROR_BEAT_MS); });
    if (result.audioUrl) { setSpeaking(true); await playUrl(result.audioUrl, { voice: true }); setSpeaking(false); } else await say(result.say || [result.reply.et]);
    if (!talk.state.done && result.advance) await say([next.ask.et]);
  };

  const press = async () => {
    if (mode !== 'listen') return;
    stopSaying(); setSpeaking(false);
    // no microphone (refused, or none): the learner writes or picks the answer instead
    if (rec.denied) { setChoices(step.examples); setMode('choose'); return; }
    setMode('recording');
    await rec.start();
  };
  const release = async () => {
    if (mode !== 'recording') return;
    const take = await rec.stop();
    if (!take) { setMode('listen'); return; }
    pending.current = take;
    setMode('thinking');
    await apply(await talk.turn({ blob: take.blob, seconds: take.seconds }));
  };
  const choose = async (text) => { setMode('thinking'); await apply(await talk.turn({ text })); };
  const end = () => {
    stopSaying();
    if (!talk.state.log.length) { navigate('/raagi'); return; }
    talk.stop();
    finish('kone', conversationResult(talk.state), talk.state.startedAt, talk.state.endedAt || Date.now());
  };
  const toggleBig = async () => {
    const next = !big;
    setBig(next);
    try { if (next) await document.documentElement.requestFullscreen?.(); else if (document.fullscreenElement) await document.exitFullscreen?.(); } catch { /* not allowed: the overlay still covers the page */ }
  };

  const phaseIndex = step ? PHASES.indexOf(step.phase) : PHASES.length - 1;
  const stepsInPhase = STEPS.filter((s) => s.phase === PHASES[phaseIndex]);
  const part = step ? Math.round(((stepsInPhase.indexOf(step) + 0.5) / stepsInPhase.length) * 100) : 100;
  const prevLabel = PHASES[phaseIndex - 1];
  const nextLabel = PHASES.slice(phaseIndex + 1).join(' · ');

  return (
    <main className={`rg rg-call${speaking ? ' speaking' : ''}`}>
      <div className="glow" /><div className="ring r2" /><div className="ring" />
      <Liis className="portrait" label="Liis" listening={mode === 'recording'} thinking={mode === 'thinking'} reaction={reaction} done={talk.state.done} />
      <header className="rg-ctop rg-safe-top">
        <div>
          <b>Liis</b>
          <span className="st"><i className="rg-live" />{speaking ? 'räägib' : mode === 'recording' ? 'kuulab' : mode === 'thinking' ? 'mõtleb' : 'ootab'} · <span style={{ fontFamily: "'Geist Mono', monospace" }}>{mmss(clock)}</span> · {topic.TOPIC.title}</span>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="rg-rb" onClick={toggleBig} aria-label="Näita suurel ekraanil (klass)"><Cast /></button>
          <button type="button" className="rg-rb" onClick={end} aria-label="Lõpeta kõne"><Close /></button>
        </div>
      </header>
      <section className="rg-sheet">
        <div className="rg-phase" aria-label={`Teema osa: ${PHASES[phaseIndex]}`}>
          {prevLabel ? <><span>{prevLabel}</span><i className="seg" /></> : null}
          <b>{PHASES[phaseIndex]}</b>
          <i className="seg part" style={{ '--p': `${part}%` }} />
          {nextLabel ? <span>{nextLabel}</span> : null}
        </div>
        <Caption dim={caption.dim} text={caption.et} word={step?.key} />
        {ru ? <div className="rg-cru">{caption.ru}</div> : null}
        {last || mode === 'choose' || mode === 'thinking' ? (
          <div className="rg-said">
            <span className="lab">Sina</span>
            {mode === 'thinking' ? <span className="txt">…</span> : mode === 'choose' ? <span className="txt">Mida sa ütlesid? · Что ты сказал(а)?</span> : <SaidLine entry={last} rules={RULES} />}
            {mode === 'choose' ? (
              <>
                <div className="rg-choices">{choices.map((c) => <button key={c} type="button" onClick={() => choose(c)}>{c}</button>)}</div>
                <form className="rg-type" onSubmit={(e) => { e.preventDefault(); if (typed.trim()) choose(typed); }}>
                  <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="…või kirjuta" aria-label="Kirjuta, mida ütlesid" />
                  <button type="submit" className="rg-choices" style={{ margin: 0 }}><span style={{ border: '1px solid #3a3f47', borderRadius: 18, padding: '7px 12px' }}>OK</span></button>
                </form>
              </>
            ) : null}
          </div>
        ) : null}
        {talk.state.done ? (
          <div className="rg-endcall"><button type="button" className="rg-next" onClick={end}><span>Vaata tulemust</span><span>→</span></button></div>
        ) : null}
      </section>
      {!talk.state.done ? (
        <div className="rg-ctrl">
          <button type="button" className="rg-side" onClick={() => say(caption.say, 0.75)}><span className="c"><Slower /></span>Aeglasemalt</button>
          <button type="button" className={`rg-ptt${mode === 'recording' ? ' rec' : ''}`} disabled={mode === 'thinking' || mode === 'choose'}
            onPointerDown={(e) => { e.preventDefault(); press(); }} onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
            onKeyDown={(e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } }}
            onKeyUp={(e) => { if (e.key === ' ' || e.key === 'Enter') release(); }}
            aria-label="Hoia ja räägi">
            <Mic />
            <span className="rg-ptt-l">{rec.denied ? 'Mikrofon on kinni — kirjuta' : mode === 'recording' ? 'Räägi…' : 'Hoia ja räägi'}</span>
          </button>
          <button type="button" className={`rg-side${ru ? ' on' : ''}`} onClick={() => setRu(!ru)} aria-pressed={ru}><span className="c" style={{ font: '600 14px Geist', color: '#fff' }}>RU</span>Tõlgi</button>
        </div>
      ) : null}
      {big ? (
        <div className="rg-class" role="dialog" aria-label="Suur ekraan">
          <Liis listening={mode === 'recording'} thinking={mode === 'thinking'} reaction={reaction} done={talk.state.done} />
          <div className="txt">
            <div className="q">{caption.dim ? <span style={{ opacity: 0.6 }}>{caption.dim} </span> : null}{caption.et}</div>
            {ru ? <div className="ru">{caption.ru}</div> : null}
            {last ? <div className="said"><SaidLine entry={last} rules={RULES} /></div> : null}
          </div>
          <div className="bar">
            <button type="button" className="rg-rb" onClick={toggleBig} aria-label="Tagasi telefoni vaatesse"><Close /></button>
          </div>
        </div>
      ) : null}
    </main>
  );
}
