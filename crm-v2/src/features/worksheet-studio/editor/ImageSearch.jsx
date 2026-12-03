/* global fetch */
import { useState } from 'react';
import SmartImageSearch from '../../media-search/SmartImageSearch.jsx';
import { contextQuery } from '../../media-search/searchQuery.js';
import { creditOf, fileOf, searchTags } from '../../media-search/pick.js';
import { useSmartImageSearch } from '../../media-search/useSmartImageSearch.js';

/**
 * „Otsi pilti” in the sheet builder (owner 2026-12-04): starts from the block's word / caption and the sheet topic,
 * searches the school bank, colour icons and open photos, and puts the best-fitting ones first.
 * `onPick({ file, img, credit, tags })`: `file` for an internet picture (to upload), `img` for our own bank picture.
 */
export default function ImageSearch({ onPick, context = {}, autoRun = false, fetcher = fetch, translate = null, bank, scorer, compact = false }) {
  const initial = contextQuery(context);
  const search = useSmartImageSearch({ initial, autoRun, fetcher, translate, ...(bank !== undefined ? { bank } : {}), ...(scorer !== undefined ? { scorer } : {}) });
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const choose = async (item) => {
    setBusyId(item.id); setError('');
    try {
      const tags = searchTags(search.estonian, search.english);
      if (item.own) await onPick({ img: { src: item.full, storagePath: item.storagePath || '', width: item.width || 0, height: item.height || 0, focus: { x: 50, y: 50 } }, credit: creditOf(item), tags, item });
      else await onPick({ file: await fileOf(item, { fetcher }), credit: creditOf(item), tags, item });
    } catch (pickError) {
      setError(pickError?.message || 'Pilti ei saanud lisada.');
    } finally {
      setBusyId('');
    }
  };
  return (
    <div className={`ed-section st-imgsearch${compact ? ' is-compact' : ''}`}>
      {!compact ? <span className="ed-label">Otsi pilti (kooli pank, ikoonid, vabad fotod)</span> : null}
      <SmartImageSearch search={search} onChoose={choose} busyId={busyId}
        intro={initial ? 'Vajuta otsi: alustan ploki sõnast.' : 'Kirjuta sõna (eesti, vene või inglise keeles).'} />
      {error ? <span className="ed-hint" role="alert">{error}</span> : null}
      <span className="ed-hint">Autor ja litsents jäävad pildi juurde. Pilt läheb ka kooli pildipanka selle sõnaga.</span>
    </div>
  );
}
