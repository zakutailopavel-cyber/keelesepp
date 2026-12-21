import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import * as Icons from 'lucide-react';
import { analyzeText } from '../didactics/wordLevels.js';
import { useLevelLexicon } from './useLevelLexicon.js';
import { sheetFreeWords } from '../didactics/didacticCheck.js';
import { addLessonWords, allowWords, findWordRange, replaceWord, selectionSize } from './wordLevelEdit.js';
import { loadSynonyms, simplerSynonyms } from '../didactics/synonyms.js';
import './wordLevel.css';

// „Sõnade tase” in the constructor (docs/WORKSHEET_STUDIO_V1.md, owner mockup 2026-12-21): a right click on selected
// text of the sheet opens the constructor's own menu (Täpsemalt: sõnade tase · Lisa „Tunni sõnadesse” · Tõlgi · Loe ette
// · Kopeeri) instead of the browser's; „Täpsemalt” opens a panel with the EKI etLex level of every word and multi-word
// verb of the selection, the words above the course level, the course's target words and the text's difficulty.
// A sign for the teacher, never a block. Edit mode only; inside an open text field the browser's own menu stays.

const LEVEL_ORDER = ['A1', 'A2', 'B1', 'B2', 'C1'];

// the simpler synonyms (didactics/synonyms.js, Eesti Wordnet, ≈ 90 kB gz), loaded once when the panel first lists a
// word above the level: null while loading, false when it could not be loaded
function useSynonyms(need) {
  const [data, setData] = useState(null);
  useEffect(() => {
    if (!need || data !== null) return undefined;
    let alive = true;
    loadSynonyms().then((value) => { if (alive) setData(value || false); });
    return () => { alive = false; };
  }, [need, data]);
  return data;
}

// the selection inside the canvas (not in a field): { text, blockId } or null
function canvasSelection(root) {
  const sel = globalThis.getSelection?.();
  if (!sel || sel.isCollapsed || !sel.rangeCount) return null;
  const text = sel.toString().replace(/\s+/g, ' ').trim();
  if (!text || !/\p{L}/u.test(text)) return null;
  const node = sel.getRangeAt(0).commonAncestorContainer;
  const el = node.nodeType === 1 ? node : node.parentElement;
  if (!el || !root.contains(el) || el.closest('input, textarea, select, [contenteditable="true"]')) return null;
  return { text, blockId: el.closest('[data-block]')?.dataset?.block || '' };
}

export default function WordLevelTools({ canvasRef, active, doc, onChange, speech = null, notify = () => {}, panel, setPanel }) {
  const [menu, setMenu] = useState(null);
  const [said, setSaid] = useState('');
  const menuRef = useRef(null);
  const lex = useLevelLexicon(Boolean(panel || menu));

  useEffect(() => {
    const root = canvasRef.current;
    if (!active || !root) return undefined;
    const onContext = (event) => {
      const picked = canvasSelection(root);
      if (!picked) return;
      event.preventDefault();
      const width = 300;
      const x = Math.min(event.clientX, (globalThis.innerWidth || 1200) - width - 8);
      const y = Math.min(event.clientY, (globalThis.innerHeight || 800) - 330);
      setSaid('');
      setMenu({ ...picked, x: Math.max(8, x), y: Math.max(8, y) });
    };
    root.addEventListener('contextmenu', onContext);
    return () => root.removeEventListener('contextmenu', onContext);
  }, [active, canvasRef]);

  useEffect(() => {
    if (!menu) return undefined;
    const close = (event) => { if (!menuRef.current?.contains(event.target)) setMenu(null); };
    const esc = (event) => { if (event.key === 'Escape') setMenu(null); };
    globalThis.addEventListener('pointerdown', close, true);
    globalThis.addEventListener('keydown', esc);
    globalThis.addEventListener('scroll', close, true);
    return () => { globalThis.removeEventListener('pointerdown', close, true); globalThis.removeEventListener('keydown', esc); globalThis.removeEventListener('scroll', close, true); };
  }, [menu]);
  useEffect(() => { if (menu) menuRef.current?.querySelector('button')?.focus(); }, [menu]);

  const analyze = (text) => (lex ? analyzeText(text, lex, { level: doc?.meta?.level, free: sheetFreeWords(doc) }) : null);

  const addWords = (words) => {
    const next = addLessonWords(doc, words);
    if (next === doc) { notify('Need sõnad on juba „Tunni sõnades”.'); return; }
    onChange(next);
    notify(`„Tunni sõnadesse” lisati: ${words.join(', ')}.`);
  };
  const menuAdd = () => {
    const picked = menu;
    setMenu(null);
    const a = analyze(picked.text);
    // one word or unit → that word; a longer piece → its words above the course level (or unknown to the lists)
    const words = a ? (a.items.length === 1 ? [a.items[0].base] : [...a.above, ...a.unknown].map((x) => x.base)) : [picked.text];
    if (!words.length) { notify('Valitud tekstis pole sõnu üle kursuse taseme.'); return; }
    addWords(words);
  };
  const translate = async () => {
    setSaid('Tõlgin…');
    try { setSaid(await speech.translate({ text: menu.text, src: 'et', tgt: 'ru' }) || '—'); } catch (error) { setSaid(error.message || 'Tõlge ei õnnestunud.'); }
  };
  const readAloud = async () => {
    const text = menu.text;
    setMenu(null);
    try {
      const blob = await speech.speak({ text: text.slice(0, 600) });
      const url = URL.createObjectURL(blob);
      const audio = new globalThis.Audio(url);
      audio.onended = () => URL.revokeObjectURL(url);
      await audio.play();
    } catch (error) { notify(error.message || 'Ettelugemine ei õnnestunud.'); }
  };
  const copy = async () => {
    const text = menu.text;
    setMenu(null);
    try { await globalThis.navigator.clipboard.writeText(text); notify('Kopeeritud.'); } catch { notify('Kopeerimine ei õnnestunud.'); }
  };

  // after a replacement whose form could not be made: select the inserted word on the sheet so the teacher fixes the form
  const selectWord = (blockId, word) => {
    globalThis.setTimeout(() => {
      const root = canvasRef.current;
      if (!root) return;
      const block = blockId ? [...root.querySelectorAll('[data-block]')].find((el) => el.dataset.block === blockId) : null;
      const range = findWordRange(block || root, word);
      if (!range) return;
      const sel = globalThis.getSelection?.();
      sel?.removeAllRanges();
      sel?.addRange(range);
      range.startContainer.parentElement?.scrollIntoView?.({ block: 'center', behavior: 'smooth' });
    }, 120);
  };

  const size = menu ? selectionSize(menu.text) : null;
  return (
    <>
      {menu ? createPortal(
        <div ref={menuRef} className="wl-menu" role="menu" aria-label="Valitud tekst" style={{ left: menu.x, top: menu.y }} onContextMenu={(e) => e.preventDefault()}>
          <div className="wl-menu-hdr">Valitud: {size.words} {size.words === 1 ? 'sõna' : 'sõna'}, {size.sentences} {size.sentences === 1 ? 'lause' : 'lauset'}</div>
          <button type="button" role="menuitem" className="is-main" onClick={() => { setPanel({ text: menu.text, blockId: menu.blockId, scope: 'selection' }); setMenu(null); }}><Icons.Info size={15} aria-hidden="true" /> Täpsemalt: sõnade tase</button>
          <button type="button" role="menuitem" onClick={menuAdd}><Icons.Plus size={15} aria-hidden="true" /> Lisa „Tunni sõnadesse”</button>
          {speech?.translate || speech?.speak ? <div className="wl-menu-sep" /> : null}
          {speech?.translate ? <button type="button" role="menuitem" onClick={translate}><Icons.Languages size={15} aria-hidden="true" /> Tõlgi (vene k.)</button> : null}
          {said ? <p className="wl-menu-result" role="status" lang="ru">{said}</p> : null}
          {speech?.speak ? <button type="button" role="menuitem" onClick={readAloud}><Icons.Volume2 size={15} aria-hidden="true" /> Loe ette (Neurokõne)</button> : null}
          <div className="wl-menu-sep" />
          <button type="button" role="menuitem" onClick={copy}><Icons.Copy size={15} aria-hidden="true" /> Kopeeri <span className="wl-key">⌘C</span></button>
        </div>, globalThis.document.body) : null}
      {panel ? <WordLevelPanel panel={panel} lex={lex} doc={doc} onChange={onChange} notify={notify} onAddWords={addWords} onSelectWord={selectWord} onClose={() => setPanel(null)} /> : null}
    </>
  );
}

const pct = (n, total) => (total ? `${(100 * n) / total}%` : '0');

export function WordLevelPanel({ panel, lex, doc, onChange, notify, onAddWords, onSelectWord = () => {}, onClose }) {
  const analysis = useMemo(() => (lex ? analyzeText(panel.text, lex, { level: doc?.meta?.level, free: sheetFreeWords(doc) }) : null), [lex, panel.text, doc]);
  const synonyms = useSynonyms(Boolean(analysis && analysis.above.length));
  // base form → the word put in its place in this panel session („✓ asendatud”)
  const [replaced, setReplaced] = useState({});
  const focusRef = useRef(null);
  useEffect(() => { focusRef.current?.scrollIntoView?.({ block: 'nearest' }); }, [analysis, panel.focus]);
  const allow = (word) => { onChange(allowWords(doc, [word])); notify(`„${word}” on sellel lehel lubatud.`); };
  const replace = (item) => {
    const { doc: next, count } = replaceWord(doc, panel.blockId, item.text, item.simpler);
    if (!count) { notify('Seda sõna ei leitud ploki tekstist — muuda see topeltklõpsuga.'); return; }
    onChange(next);
    notify(`„${item.text}” → „${item.simpler}” (${count}×).`);
  };
  // „Asenda lihtsamaga” with a synonym: only on the teacher's click, in the form of the word in the text when it is known;
  // otherwise the base form goes in and is selected on the sheet so the teacher sets the form
  const replaceWith = (item, syn) => {
    const { doc: next, count } = replaceWord(doc, panel.blockId, item.text, syn.form);
    if (!count) { notify('Seda sõna ei leitud ploki tekstist — muuda see topeltklõpsuga.'); return; }
    onChange(next);
    setReplaced((all) => ({ ...all, [item.base]: { form: syn.form, sure: syn.sure } }));
    if (syn.sure) notify(`„${item.text}” → „${syn.form}” (${count}×).`);
    else {
      notify(`„${item.text}” → „${syn.form}” (${count}×). Vormi ei leitud — sõna on lehel valitud, muuda vorm topeltklõpsuga.`);
      onSelectWord(panel.blockId, syn.form);
    }
  };
  const p = analysis?.policy;
  const s = analysis?.sentences;
  const total = analysis ? analysis.items.length : 0;
  const hard = analysis ? [...analysis.above, ...analysis.unknown] : [];
  return (
    <aside className="wl-panel" aria-label="Täpsemalt: sõnade tase">
      <div className="wl-head">
        <h2>Täpsemalt</h2>
        <span className="wl-chip">{panel.scope === 'sheet' ? 'kogu leht' : panel.scope === 'block' ? 'see plokk' : 'valitud lõik'}{analysis ? ` · ${analysis.sentences.words} sõna` : ''}</span>
        <button type="button" className="wl-x" onClick={onClose} aria-label="Sulge"><Icons.X size={16} aria-hidden="true" /></button>
      </div>
      {lex === null ? <p className="wl-muted" role="status">Laen EKI sõnaloendeid…</p> : null}
      {lex === false ? <p className="wl-muted" role="alert">Sõnaloendeid ei saanud laadida.</p> : null}
      {analysis ? (
        <>
          <p className="wl-muted">Tase {p.label} · lubatud sõnavara <b>{p.allowed[0]}–{p.allowed[p.allowed.length - 1]}</b>{p.advice ? ` · ${p.advice} nõuanne` : ''}</p>
          <section className="wl-card">
            <h3>Sõnade tase</h3>
            <div className="wl-bar" role="img" aria-label={LEVEL_ORDER.map((l) => `${l} ${analysis.counts[l]}`).join(', ')}>
              {LEVEL_ORDER.map((l) => <span key={l} className={`lv-${l.toLowerCase()}`} style={{ width: pct(analysis.counts[l], total) }} />)}
              <span className="lv-unk" style={{ width: pct(analysis.counts.unknown, total) }} />
            </div>
            <div className="wl-legend">
              {LEVEL_ORDER.map((l) => <span key={l}><i className={`lv-${l.toLowerCase()}`} />{l} {analysis.counts[l]}</span>)}
              <span><i className="lv-unk" />loendis pole {analysis.counts.unknown}</span>
            </div>
          </section>
          <section className="wl-card">
            <h3>{hard.length ? `Üle kursuse taseme · ${hard.length}` : 'Üle kursuse taseme · 0'}<small>asenda või selgita</small></h3>
            {!hard.length ? <p className="wl-ok">✓ Kõik sõnad on lubatud tasemel.</p> : null}
            {hard.map((item) => {
              const exact = item.simpler && item.text.toLocaleLowerCase('et') === item.base.toLocaleLowerCase('et');
              const isFocus = panel.focus && panel.focus === item.base;
              const syns = item.simpler ? [] : simplerSynonyms(item, synonyms || null, p);
              const done = replaced[item.base];
              return (
                <div key={item.base} className={`wl-row ${isFocus ? 'is-focus' : ''}`} ref={isFocus ? focusRef : null}>
                  <div className="wl-w">{item.text}{item.base !== item.text.toLocaleLowerCase('et') ? <small>{item.base}</small> : null}{item.kind === 'unit' ? <small className="wl-tag">ühendverb</small> : null}</div>
                  <span className={`wl-lv lv-${(item.level || 'unk').toLowerCase()}`} title={item.level ? `EKI etLex: ${item.level}` : 'EKI etLex loendis pole'}>{item.level || 'loendis pole'}</span>
                  {item.meaning ? <div className="wl-mean">{item.meaning}{item.ru ? <span lang="ru"> · {item.ru}</span> : null}</div> : null}
                  <div className="wl-sugg">
                    {done ? <span className="wl-done" role="status">✓ Asendatud: <b>{done.form}</b>{done.sure ? '' : ' — kontrolli vormi'}</span> : null}
                    {!done && item.simpler ? <><Icons.ArrowRight size={14} aria-hidden="true" /> <b>{item.simpler}</b></> : null}
                    {!done && item.simpler ? <button type="button" className="wl-btn" disabled={!exact} onClick={() => replace(item)} title={exact ? 'Asenda selle ploki tekstis' : 'Sõna on käändes/pöördes — muuda see topeltklõpsuga, et vorm jääks õige'}>Asenda lihtsamaga</button> : null}
                    {!done && !item.simpler && syns.length ? (
                      <div className="wl-cands" role="group" aria-label={`Asenda lihtsamaga: ${item.text}`}>
                        <span className="wl-cands-lbl">Asenda lihtsamaga:</span>
                        {syns.map((syn) => (
                          <button key={syn.word} type="button" className="wl-cand" onClick={() => replaceWith(item, syn)}
                            aria-label={`Asenda: ${syn.form} (${syn.level}${syn.near ? ', lähedane tähendus' : ''})`}
                            title={`${syn.near ? 'Lähedane tähendus (Eesti Wordnet „similar”)' : 'Sünonüüm (Eesti Wordnet)'} · ${syn.word}, EKI etLex ${syn.level}${syn.sure ? '' : ' · vorm tuleb muuta ise'}`}>
                            {syn.form}{syn.sure ? null : <sup aria-hidden="true">*</sup>}
                            <span className={`wl-lv lv-${syn.level.toLowerCase()}`}>{syn.level}</span>
                            {syn.near ? <small>lähedane</small> : null}
                          </button>
                        ))}
                      </div>
                    ) : null}
                    {!done && !item.simpler && !syns.length ? <><span className="wl-muted">{synonyms === null && item.kind === 'word' && item.level ? 'otsin sünonüüme…' : 'sünonüüme pole'}</span>
                      <button type="button" className="wl-btn" disabled title={item.level ? 'Eesti Wordnetis pole selle sõna jaoks lihtsamat sünonüümi sellel tasemel' : 'Sõna pole EKI loendis — taset ega sünonüüme ei tea'}>Asenda lihtsamaga</button></> : null}
                  </div>
                  {!done && syns.some((syn) => !syn.sure) ? <p className="wl-hint">* Vormi ei leitud: sõna läheb teksti algvormis ja jääb lehel valituks — muuda vorm ise.</p> : null}
                  <div className="wl-acts">
                    <button type="button" className="wl-link" onClick={() => onAddWords([item.base])}>Lisa „Tunni sõnadesse”</button>
                    <button type="button" className="wl-link" onClick={() => allow(item.base)}>Jäta lubatuks</button>
                  </div>
                </div>
              );
            })}
          </section>
          {analysis.advice.length ? (
            <section className="wl-card">
              <h3>{p.advice} — nõuanne · {analysis.advice.length}</h3>
              <div className="wl-chips">{analysis.advice.map((x) => <span key={x.base} className="wl-wchip">{x.text}{x.base !== x.text.toLocaleLowerCase('et') ? <small>{x.base}</small> : null}</span>)}</div>
              <p className="wl-muted">Kursuse sihttase, aga sellel lehel veel vara. Kontrolli, kas need on selle tunni sõnad.</p>
            </section>
          ) : null}
          {analysis.target.length ? (
            <section className="wl-card">
              <h3>{p.top} — kursuse sihttase · {analysis.target.length}</h3>
              <div className="wl-chips">{analysis.target.map((x) => <span key={x.base} className="wl-wchip">{x.text}{x.base !== x.text.toLocaleLowerCase('et') ? <small>{x.base}</small> : null}</span>)}</div>
              <p className="wl-muted">Lubatud. Kontrolli, kas need on selle tunni või varasemate tundide sõnavaras.</p>
            </section>
          ) : null}
          {analysis.free.length ? (
            <section className="wl-card">
              <h3>Tunni sõnad / lubatud · {analysis.free.length}</h3>
              <div className="wl-chips">{analysis.free.map((x) => <span key={x.base} className="wl-wchip">{x.text}</span>)}</div>
            </section>
          ) : null}
          <section className="wl-card">
            <h3>Teksti raskus</h3>
            <dl className="wl-stats">
              <dt>Lauseid</dt><dd>{s.count}</dd>
              <dt>Keskmine lause</dt><dd>{String(s.avg).replace('.', ',')} sõna</dd>
              <dt>Pikim lause</dt><dd>{s.max} sõna</dd>
              <dt>Pikad sõnad (7+ tähte)</dt><dd>{s.longShare} %</dd>
              <dt>LIX</dt><dd>{s.lix} · {s.lixBand}</dd>
            </dl>
            {analysis.verdict.sentences ? <p className={analysis.verdict.sentencesFit ? 'wl-good' : 'wl-bad'}>{analysis.verdict.sentencesFit ? '✓' : '×'} {analysis.verdict.sentences}</p> : null}
            <p className={analysis.verdict.vocabularyFits ? 'wl-good' : 'wl-bad'}>{analysis.verdict.vocabularyFits ? '✓' : '×'} {analysis.verdict.vocabulary}</p>
            {analysis.verdict.unknown ? <p className="wl-muted">{analysis.verdict.unknown}</p> : null}
          </section>
          <p className="wl-source">Allikas: Eesti Keele Instituut, etLex keeleõppija sõnavara A1–C1 (CC BY); ühendverbid etLex + KeeleSepa loend. Tasemed kontrollitakse brauseris, internetti ei saadeta midagi. See on märk, mitte keeld — otsustab õpetaja.</p>
          <p className="wl-source">Sünonüümid — allikas: Eesti Wordnet 2.7, Tartu Ülikool (CC BY-SA 4.0). Midagi ei asendata ise, ainult õpetaja klõpsuga.</p>
        </>
      ) : null}
    </aside>
  );
}
