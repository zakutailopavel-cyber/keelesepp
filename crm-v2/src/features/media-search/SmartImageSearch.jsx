import { Search } from 'lucide-react';
import { useState } from 'react';
import { OPENVERSE_KINDS } from './sources.js';
import './smartImage.css';

const SOURCE_LABEL = { openverse: 'Openverse', commons: 'Wikimedia', bank: 'Pank', art: 'Õpik', icons: 'Ikoon', stock: 'Foto', unsplash: 'Unsplash', pexels: 'Pexels' };
const mb = (bytes) => Math.round((Number(bytes) || 0) / 1e6);

function RankStatus({ rank, ranked }) {
  if (rank.phase === 'loading') {
    const pct = rank.total ? Math.min(100, Math.round((rank.loaded / rank.total) * 100)) : 0;
    return (
      <div className="msr-rank" role="status">
        <span>Pildikontroll laeb (ainult esimesel korral{rank.total ? `, ${mb(rank.loaded)}/${mb(rank.total)} MB` : ''})…</span>
        <span className="msr-rank__bar"><span style={{ width: `${pct}%` }} /></span>
      </div>
    );
  }
  if (rank.phase === 'ranking') return <div className="msr-rank" role="status">Kontrollin, millised pildid sobivad…</div>;
  if (ranked) return <div className="msr-rank is-done" role="status" data-load-ms={rank.loadMs ?? ''} data-rank-ms={rank.rankMs ?? ''}>Sobivamad pildid on eespool.</div>;
  return null;
}

/**
 * The search box + results of `useSmartImageSearch`, the same on the sheet builder and the live board.
 * `onChoose(item)` adds the picture; `tileLabel(item)` names the tile button; `dragProps(item)` (board) makes it draggable.
 */
export default function SmartImageSearch({ search, onChoose, busyId = '', tileLabel = (item) => `Vali pilt: ${item.title || 'pilt'}`, dragProps = null, searchLabel = 'Pildiotsing', placeholder = 'nt kass, кошка, hommik…', intro = '' }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const { good, weak } = search;
  const submit = (event) => { event.preventDefault(); search.run({ text: search.query }); };
  const tile = (item, dim) => (
    <div key={item.id} className={`msr-tile${dim ? ' is-weak' : ''}${item.vector ? ' is-icon' : ''}`}>
      <button type="button" className="msr-tile__pick" disabled={Boolean(busyId)} title={[item.title, item.credit].filter(Boolean).join('\n')} aria-label={tileLabel(item)}
        onClick={() => onChoose(item)} {...(dragProps ? dragProps(item) : {})}>
        <img src={item.thumb} alt="" loading="lazy" draggable={false} style={!item.vector && item.width && item.height ? { aspectRatio: `${item.width} / ${item.height}` } : undefined}
          onError={(event) => { event.currentTarget.closest('.msr-tile').hidden = true; }} />
        <span className="msr-badge">{busyId === item.id ? 'Lisan…' : SOURCE_LABEL[item.source] || ''}</span>
      </button>
      {!item.own ? <button type="button" className="msr-tile__hide" aria-label={`Ei sobi: ${item.title || 'pilt'}`} title="Ei sobi — ära näita enam" onClick={() => search.hide(item.id)}>Ei sobi</button> : null}
    </div>
  );
  return (
    <div className="msr">
      <form className="msr-search" onSubmit={submit}>
        <input type="search" value={search.query} onChange={(event) => search.setQuery(event.target.value)} placeholder={placeholder} aria-label={searchLabel} />
        <button type="submit" aria-label="Otsi" disabled={search.busy === 'search'}><Search size={16} /></button>
      </form>
      <div className="msr-kinds" role="group" aria-label="Pildi liik">
        {OPENVERSE_KINDS.map(([key, label]) => <button type="button" key={key || 'all'} aria-pressed={search.kind === key} className={search.kind === key ? 'is-active' : ''} onClick={() => search.setKind(key)}>{label}</button>)}
      </div>
      {search.english && !editing ? (
        <p className="msr-english">
          Otsin inglise keeles: <b>„{search.english}”</b>
          <button type="button" className="msr-link" onClick={() => { setDraft(search.english); setEditing(true); }}>Paranda</button>
        </p>
      ) : null}
      {editing ? (
        <form className="msr-search msr-search--en" onSubmit={(event) => { event.preventDefault(); setEditing(false); search.run({ text: search.query, englishOverride: draft }); }}>
          <input value={draft} onChange={(event) => setDraft(event.target.value)} aria-label="Otsing inglise keeles" autoFocus />
          <button type="submit" aria-label="Otsi inglise keeles"><Search size={16} /></button>
        </form>
      ) : null}
      {search.error ? <p className="msr-hint" role="alert">{search.error}</p> : null}
      {search.busy === 'search' ? <p className="msr-hint">Otsin…</p> : null}
      {!good.length && !weak.length && !search.busy && !search.error && intro ? <p className="msr-hint">{intro}</p> : null}
      <RankStatus rank={search.rank} ranked={search.ranked} />
      {good.length ? <div className="msr-grid">{good.map((item) => tile(item, false))}</div> : null}
      {weak.length ? (
        <>
          <div className="msr-divider" role="separator"><span>Vähem sobivad</span></div>
          <div className="msr-grid">{weak.map((item) => tile(item, true))}</div>
        </>
      ) : null}
      {search.hasMore ? <button type="button" className="msr-more" disabled={Boolean(search.busy)} onClick={search.more}>{search.busy === 'more' ? 'Laen…' : 'Rohkem'}</button> : null}
    </div>
  );
}
