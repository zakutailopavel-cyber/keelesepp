// Format 1 „Vihik” (mockup 2-vihik-selgitus.png): the rule in a notebook with Liis' blue pen, then a short check.
// Two pages (Kus? ja Kust? · Töö ja pere). The learner writes the ending or the word in pencil; „Kontrolli” ticks it in
// blue or strikes it and writes the right one.
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { judgeGap } from '../engine/match.js';
import { notebookResult } from '../engine/session.js';
import { sayLines, stopSaying } from './media.js';
import { Check, LIIS, Speaker } from './parts.jsx';

function Printed({ text, ends }) {
  // underline the endings: 'Tallinna|s' → Tallinna + s underlined
  let parts = [text];
  ends.forEach((e) => {
    const [stem, end] = e.split('|');
    parts = parts.flatMap((p) => {
      if (typeof p !== 'string') return [p];
      const i = p.indexOf(stem + end);
      if (i < 0) return [p];
      return [p.slice(0, i + stem.length), <span key={e} className="rg-us">{end}</span>, p.slice(i + stem.length + end.length)];
    });
  });
  return <>{parts}</>;
}

function Gap({ check, value, onChange, verdict, index }) {
  const word = Boolean(check.word);
  return (
    <span className="rg-gap">
      {check.before}
      {verdict === 'ok' ? (
        <><span className="pencil">{word ? ' ' : ''}{value}</span><Check className="rg-check" /></>
      ) : verdict === 'error' ? (
        <>{word ? ' ' : ''}<span className="wrong">{value}</span><span className="right">{check.answer[0]}!</span></>
      ) : (
        <>{word ? ' ' : ''}<input className={word ? 'word' : ''} value={value} onChange={(e) => onChange(e.target.value)} aria-label={`Lünk ${index + 1}${check.hint ? ` (${check.hint})` : ''}`} placeholder={check.hint ? `(${check.hint})` : '…'} autoCapitalize="none" autoCorrect="off" spellCheck={false} /></>
      )}
      {check.after ? <> {check.after}</> : null}
    </span>
  );
}

export default function NotebookScreen({ finish, topic }) {
  const navigate = useNavigate();
  const NOTEBOOK = topic.NOTEBOOK;
  const [startedAt] = useState(() => Date.now());
  const [page, setPage] = useState(0);
  const [values, setValues] = useState(() => NOTEBOOK.map((p) => p.checks.map(() => '')));
  const [answers, setAnswers] = useState(() => NOTEBOOK.map(() => null));
  const [speaking, setSpeaking] = useState(-1);
  const sheet = NOTEBOOK[page];
  const checked = answers[page];
  const right = checked ? checked.filter((a) => a.verdict === 'ok').length : 0;

  const check = () => {
    const out = sheet.checks.map((c, i) => { const r = judgeGap(c, values[page][i]); return { value: values[page][i], ...(r.verdict === 'empty' ? { verdict: 'error', right: c.answer[0] } : r) }; });
    setAnswers((a) => a.map((x, i) => (i === page ? out : x)));
  };
  const listen = async () => {
    stopSaying();
    for (let i = 0; i < sheet.lines.length; i += 1) {
      setSpeaking(i);
      await sayLines([sheet.lines[i].text]);
      await new Promise((r) => globalThis.setTimeout(r, 450));
    }
    setSpeaking(-1);
  };
  const next = () => {
    stopSaying();
    if (page < NOTEBOOK.length - 1) { setPage(page + 1); globalThis.scrollTo?.(0, 0); return; }
    finish('vihik', notebookResult(answers.filter(Boolean), topic.id), startedAt, Date.now(), '/raagi/kone');
  };

  return (
    <main className="rg rg-paper">
      <header className="rg-rh rg-safe-top">
        <button type="button" className="l" onClick={() => { stopSaying(); navigate('/raagi'); }} aria-label="Tagasi avalehele">← {topic.TOPIC.title} — Vihik</button>
        <span className="rg-mono">{checked ? 'Kontroll' : 'Selgitus'} · {page + 1}/{NOTEBOOK.length}</span>
      </header>
      <section className="rg-vt" aria-label={sheet.title}>
        <div className="rg-line title">{sheet.title}</div>
        <div className="rg-line" />
        {sheet.lines.map((l, i) => (
          <div key={l.text}>
            <div className={`rg-line${speaking === i ? ' hl' : ''}`}><span className="rg-sp">{l.side}</span><Printed text={l.text} ends={l.ends} /></div>
            <div className="rg-line hd">{l.hand.rule} <span className="rg-circ">{l.hand.mark}</span> &nbsp; {l.hand.ru}</div>
          </div>
        ))}
        <div className="rg-line" />
        <div className="rg-line" style={{ fontSize: 22 }}><span className="rg-mono rg-ink" style={{ fontSize: 11, marginRight: 10 }}>Kontroll</span><span style={{ fontStyle: 'italic', color: 'var(--mut)' }}>lõpeta lause</span></div>
        {sheet.checks.map((c, i) => (
          <div className="rg-line" key={c.full}>
            <span className="rg-sp">{i + 1}</span>
            <Gap check={c} index={i} value={values[page][i]} verdict={checked?.[i]?.verdict}
              onChange={(v) => setValues((all) => all.map((p, pi) => (pi === page ? p.map((x, xi) => (xi === i ? v : x)) : p)))} />
          </div>
        ))}
      </section>
      <section className="rg-remember">
        <div className="hand">{sheet.remember[0]}<br />{sheet.marks ? sheet.marks.map(([word, mark], i) => <span key={i}>{i ? <>&nbsp; </> : null}{word} <span className="rg-circ">{mark}</span></span>) : sheet.remember[1]}<br />{sheet.remember[2]}</div>
        <div className="liis" aria-hidden="true"><img src={LIIS} alt="" /></div>
      </section>
      <footer className="rg-bar">
        <div className="left">
          <button type="button" className="rg-link" onClick={listen}><Speaker /><u>Kuula näiteid</u></button>
          <span className="rg-mono" style={{ letterSpacing: '.06em' }}>{checked ? `${right} / ${sheet.checks.length} õige` : `${sheet.checks.length} lünka`}</span>
        </div>
        {checked ? (
          <button type="button" className="rg-next" onClick={next} style={{ width: 186 }}><span>{page < NOTEBOOK.length - 1 ? 'Edasi' : 'Edasi: Kõne'}</span><span>→</span></button>
        ) : (
          <button type="button" className="rg-next" onClick={check} disabled={values[page].every((v) => !v.trim())} style={{ width: 186 }}><span>Kontrolli</span><span>✓</span></button>
        )}
      </footer>
    </main>
  );
}
