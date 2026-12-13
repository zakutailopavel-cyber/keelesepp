/* global fetch, IntersectionObserver */
import { Search, X } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { mediaBankService } from '../../services/firebase/mediaBank.js';
import SmartImageSearch from '../media-search/SmartImageSearch.jsx';
import { loadBank, useSmartImageSearch } from '../media-search/useSmartImageSearch.js';
import { MEDIA_MIME, SOURCES, artItems, bankItems, dragPayload } from './mediaSearch.js';

const OWN_PAGE = 40;
const SOURCE_LABEL = { bank: 'Pank', art: 'Õpik' };

// the textbook art list is a big module: only loaded when „Õpiku pildid” is opened
const loadArt = () => import('../worksheet-generator/art/textbookArt.js').then((module) => ({ visuals: module.ALL_VISUALS, srcOf: module.visualSrc }));

/**
 * „Pildid”: search pictures during the lesson and drag one onto the board (or tap it: it goes to the middle of the
 * visible board). Teacher only. `onPlace(item)` puts it on the board; `placing` is the id being added.
 */
export default function MediaSearchPanel({ onPlace, onClose, placing = '', fetcher = fetch, translate = null, bank = mediaBankService, art = loadArt, scorer, stock }) {
  // „Otsing”: the smart search (the bank's pictures for the word, icons, open photos, best-fitting first) — the same as
  // in the sheet builder; „Kooli pank” and „Õpiku pildid” browse our own pictures
  const smart = useSmartImageSearch({ fetcher, translate, bank, stock, ...(scorer !== undefined ? { scorer } : {}) });
  const [source, setSource] = useState('web');
  const [state, setState] = useState({ key: '', words: '', items: [], next: null, own: [] });
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const scroller = useRef(null);
  const sentinel = useRef(null);
  const request = useRef(0);

  const run = useCallback(async (which, text) => {
    const id = ++request.current;
    setError(''); setBusy('search');
    try {
      const own = which === 'bank'
        ? bankItems(await loadBank(bank), text)
        : await art().then(({ visuals, srcOf }) => artItems(visuals, text, srcOf));
      if (id !== request.current) return;
      setState({ key: which, words: text.trim(), items: own.slice(0, OWN_PAGE), next: own.length > OWN_PAGE ? OWN_PAGE : null, own });
      if (!own.length) setError(text.trim() ? 'Selle sõnaga pilte ei leitud.' : 'Siin pole veel pilte.');
      scroller.current?.scrollTo?.({ top: 0 });
    } catch {
      if (id === request.current) setError(which === 'bank' ? 'Kooli pildipanka ei saanud avada.' : 'Õpiku pilte ei saanud avada.');
    } finally {
      if (id === request.current) setBusy('');
    }
  }, [art, bank]);

  const more = useCallback(() => {
    if (state.next == null || state.key !== source) return;
    setState((current) => ({ ...current, items: current.own.slice(0, current.next + OWN_PAGE), next: current.own.length > current.next + OWN_PAGE ? current.next + OWN_PAGE : null }));
  }, [source, state.key, state.next]);

  // our own sources show everything at once, filtered by the same words
  const choose = (which) => { setSource(which); if (which !== 'web') run(which, smart.query); };
  useEffect(() => {
    const node = sentinel.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver((entries) => { if (entries.some((entry) => entry.isIntersecting)) more(); }, { root: scroller.current, rootMargin: '300px' });
    observer.observe(node);
    return () => observer.disconnect();
  }, [more]);

  const items = state.key === source ? state.items : [];
  const drag = (item) => ({
    draggable: true,
    onDragStart: (event) => { event.dataTransfer.setData(MEDIA_MIME, dragPayload(item)); event.dataTransfer.setData('text/uri-list', item.full); event.dataTransfer.effectAllowed = 'copy'; },
  });
  return (
    <aside className="sb-media" aria-label="Pildid">
      <header className="sb-media__head">
        <strong>Pildid</strong>
        <button type="button" className="sb-media__close" aria-label="Sulge pildid" onClick={onClose}><X size={18} /></button>
      </header>
      <div className="sb-media__tabs" role="tablist" aria-label="Allikas">
        {SOURCES.map(([key, label]) => <button type="button" role="tab" key={key} aria-selected={source === key} className={source === key ? 'is-active' : ''} onClick={() => choose(key)}>{label}</button>)}
      </div>
      {source === 'web' ? (
        <div className="sb-media__results">
          <SmartImageSearch search={smart} onChoose={onPlace} busyId={placing} dragProps={drag} searchLabel="Otsi pilte" placeholder="nt kass, кошка, market…"
            tileLabel={(item) => `Lisa tahvlile: ${item.title || 'pilt'}`}
            intro="Kirjuta sõna (eesti, vene või inglise keeles) ja vajuta Enter. Lohista pilt tahvlile või puuduta seda." />
        </div>
      ) : (
        <>
          <form className="sb-media__search" onSubmit={(event) => { event.preventDefault(); run(source, smart.query); }}>
            <input type="search" value={smart.query} onChange={(event) => smart.setQuery(event.target.value)} placeholder="nt kass, hommik…" aria-label="Otsi pilte" />
            <button type="submit" aria-label="Otsi" disabled={busy === 'search'}><Search size={16} /></button>
          </form>
          {error ? <p className="sb-media__hint" role="alert">{error}</p> : null}
          <div ref={scroller} className="sb-media__results">
            {busy === 'search' ? <p className="sb-media__hint">Otsin…</p> : null}
            <div className="sb-media__grid">
              {items.map((item) => (
                <button type="button" key={item.id} className="sb-media__item" {...drag(item)} disabled={placing === item.id}
                  title={[item.title, item.credit].filter(Boolean).join('\n')} aria-label={`Lisa tahvlile: ${item.title || 'pilt'}`}
                  onClick={() => onPlace(item)}>
                  <img src={item.thumb} alt="" loading="lazy" draggable={false} style={item.width && item.height ? { aspectRatio: `${item.width} / ${item.height}` } : undefined}
                    onError={(event) => { event.currentTarget.closest('button').hidden = true; }} />
                  <span className="sb-media__badge">{placing === item.id ? 'Lisan…' : SOURCE_LABEL[item.source]}</span>
                </button>
              ))}
            </div>
            {state.key === source && state.next != null ? <button type="button" ref={sentinel} className="sb-media__more" onClick={more}>Rohkem</button> : null}
          </div>
        </>
      )}
      <p className="sb-media__foot">Vabad litsentsid: autor ja litsents jäävad pildi juurde (ⓘ).</p>
    </aside>
  );
}
