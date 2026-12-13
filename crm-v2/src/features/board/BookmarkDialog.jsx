import { BookOpen, Bookmark, Eraser, PenLine, Type, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BOOKMARK_COLORS, INK_BOX, INK_COLORS, MAX_INK, bookmarkEmpty, cleanInk, inkPath } from './bookmarkModel.js';
import { anchorLabel, quoteParts } from './bookmarkAnchor.js';
import RulePicker from '../grammar-rules/RulePicker.jsx';

// „Sõna: …” / „Lause: …” — what the bookmark is attached to (a word also shows its sentence, the word in bold)
export function AnchorQuote({ anchor, className = 'sb-bookmark__quote' }) {
  if (!anchor?.quote) return null;
  const parts = anchor.kind === 'word' ? quoteParts(anchor) : [{ text: anchor.quote, quote: true }];
  return <p className={className}>
    <span className="sb-bookmark__quote-label">{anchorLabel(anchor)}:</span>{' '}
    {anchor.kind === 'word' ? <><b>„{anchor.quote}”</b>{parts.length > 1 ? <span className="sb-bookmark__sentence"> — {parts.map((part, index) => (part.quote ? <b key={index}>{part.text}</b> : <span key={index}>{part.text}</span>))}</span> : null}</>
      : <b>„{anchor.quote}”</b>}
  </p>;
}

/**
 * „Järjehoidja / Kleebis”: a small sheet to write on by hand (pen, finger, stylus) or type, or (`allowRule`, the teacher)
 * „Reegel” — a grammar rule of the catalogue with „Mis mõjutab?” (2026-12-06). „Salvesta” hands { text, ink, color }
 * (and in „Reegel” also { rule, gov }) to `onSave`; a rule bookmark stays a rule bookmark when changed; the board stores it as a sticky sheet and as a note in the student's „Minu vead”.
 * `anchor` (bookmarkAnchor.js): the word / sentence of the page it belongs to, shown at the top. `readOnly`: someone
 * else's bookmark (a teacher's for the student) is only read.
 */
export default function BookmarkDialog({ initial = null, onSave, onCancel, forStudent = '', saving = false, anchor = null, readOnly = false, allowRule = false, uploadImage = null, startMode = '' }) {
  const [text, setText] = useState(initial?.text || '');
  const [ink, setInk] = useState(() => cleanInk(initial?.ink));
  const [color, setColor] = useState(initial?.color || BOOKMARK_COLORS[0]);
  const [pen, setPen] = useState(INK_COLORS[0]);
  const ruleOnly = Boolean(initial?.rule?.id);
  // `startMode` 'rule': the teacher's block menu „Lisa reegel selle juurde” opens straight in „Reegel”
  const [mode, setMode] = useState(ruleOnly || (allowRule && !initial && startMode === 'rule') ? 'rule' : initial?.text && !initial?.ink?.length ? 'type' : 'pen');
  const [picked, setPicked] = useState(() => ({ rule: initial?.rule || null, gov: initial?.gov || null }));
  const [live, setLive] = useState(null);
  const pad = useRef(null);
  const typed = useRef(null);
  // „Trüki”: the caret goes straight into the sheet
  useEffect(() => { if (mode === 'type' && !readOnly) typed.current?.focus(); }, [mode, readOnly]);
  const stroke = useRef(null);
  const at = (event) => {
    const rect = pad.current.getBoundingClientRect();
    return { x: ((event.clientX - rect.left) / (rect.width || 1)) * INK_BOX.w, y: ((event.clientY - rect.top) / (rect.height || 1)) * INK_BOX.h };
  };
  const down = (event) => {
    if (readOnly || mode !== 'pen' || ink.length >= MAX_INK) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture?.(event.pointerId);
    stroke.current = [at(event)];
    setLive(inkPath(stroke.current));
  };
  const move = (event) => {
    if (!stroke.current) return;
    event.preventDefault();
    const point = at(event);
    const last = stroke.current[stroke.current.length - 1];
    if (Math.hypot(point.x - last.x, point.y - last.y) < 1.2 || stroke.current.length >= 500) return;
    stroke.current.push(point);
    setLive(inkPath(stroke.current));
  };
  const up = () => {
    if (!stroke.current) return;
    const d = inkPath(stroke.current);
    stroke.current = null;
    setLive(null);
    if (d) setInk((current) => cleanInk([...current, { d, c: pen, w: 3 }]));
  };
  const ruleMode = mode === 'rule';
  const empty = ruleMode ? bookmarkEmpty({ rule: picked.rule }) : bookmarkEmpty({ text, ink });
  const payload = () => (ruleMode ? { text, ink, color, rule: picked.rule, gov: picked.gov } : { text, ink, color });
  // `data-letters-box`: the „õ ä ö ü” bar (LetterBar) goes beside the whole sheet, never over its paper colours
  return <div className={`sb-bookmark ${readOnly ? 'is-readonly' : ''}`} role="dialog" aria-label="Järjehoidja" data-letters-box="" onPointerDown={(event) => event.stopPropagation()} onWheel={(event) => event.stopPropagation()}>
    <header>
      <Bookmark size={16} aria-hidden="true" />
      <strong>Järjehoidja</strong>
      {forStudent && !readOnly ? <small>läheb ka „Minu vead” alla</small> : null}
      <button type="button" className="sb-bookmark__close" aria-label="Sulge" onClick={onCancel}><X size={16} /></button>
    </header>
    <AnchorQuote anchor={anchor} />
    {readOnly ? null : <div className="sb-bookmark__modes" role="group" aria-label="Kirjutamise viis">
      {ruleOnly ? null : <>
      <button type="button" className={mode === 'pen' ? 'is-active' : ''} aria-pressed={mode === 'pen'} onClick={() => setMode('pen')}><PenLine size={14} /> Käega</button>
      <button type="button" className={mode === 'type' ? 'is-active' : ''} aria-pressed={mode === 'type'} onClick={() => setMode('type')}><Type size={14} /> Trüki</button>
      </>}
      {allowRule || ruleOnly ? <button type="button" className={ruleMode ? 'is-active' : ''} aria-pressed={ruleMode} onClick={() => setMode('rule')}><BookOpen size={14} /> Reegel</button> : null}
      {mode === 'pen' ? <span className="sb-bookmark__inks">{INK_COLORS.map((value) => <button type="button" key={value} className={`sb-color ${pen === value ? 'is-active' : ''}`} style={{ background: value }} aria-label={`Pliiats ${value}`} aria-pressed={pen === value} onClick={() => setPen(value)} />)}</span> : null}
    </div>}
    {ruleMode && !readOnly ? <RulePicker rule={picked.rule} gov={picked.gov} uploadImage={uploadImage} onChange={setPicked} /> : null}
    <div className="sb-bookmark__sheet" style={{ background: color }} hidden={ruleMode && !readOnly}>
      <svg ref={pad} data-testid="bookmark-pad" className={mode === 'pen' ? 'is-pen' : ''} viewBox={`0 0 ${INK_BOX.w} ${INK_BOX.h}`} preserveAspectRatio="none"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
        {ink.map((item, index) => <path key={index} d={item.d} stroke={item.c} strokeWidth={item.w} fill="none" strokeLinecap="round" strokeLinejoin="round" />)}
        {live ? <path d={live} stroke={pen} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" /> : null}
      </svg>
      <textarea ref={typed} aria-label="Järjehoidja tekst" placeholder={mode === 'type' ? 'Kirjuta siia…' : ''} value={text} maxLength={2000}
        className={mode === 'type' && !readOnly ? 'is-typing' : ''} readOnly={readOnly || mode !== 'type'} tabIndex={mode === 'type' && !readOnly ? 0 : -1}
        onChange={(event) => setText(event.target.value)}
        onKeyDown={(event) => { if (event.key === 'Escape') onCancel?.(); if (event.key === 'Enter' && (event.metaKey || event.ctrlKey) && !empty && !readOnly) onSave?.(payload()); }} />
    </div>
    {readOnly ? <footer><button type="button" className="sb-bookmark__cancel" onClick={onCancel}>Sulge</button></footer> : <>
    {ruleMode ? null : <div className="sb-bookmark__colors" role="group" aria-label="Paberi värv">
      {BOOKMARK_COLORS.map((value) => <button type="button" key={value} className={`sb-color ${color === value ? 'is-active' : ''}`} style={{ background: value }} aria-label={`Paber ${value}`} aria-pressed={color === value} onClick={() => setColor(value)} />)}
      <button type="button" className="sb-bookmark__clear" disabled={!ink.length} onClick={() => setInk((current) => current.slice(0, -1))}><Eraser size={14} /> Võta joon tagasi</button>
    </div>}
    <footer>
      <button type="button" className="sb-bookmark__cancel" onClick={onCancel}>Loobu</button>
      <button type="button" className="sb-bookmark__save" disabled={empty || saving} onClick={() => onSave?.(payload())}>{saving ? 'Salvestan…' : 'Salvesta'}</button>
    </footer>
    </>}
  </div>;
}
