/* global URLSearchParams */
import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../../styles/index.css';
import '../../features/board/board.css';
import '../../features/worksheet-studio/worksheetStudio.css';
import ImageSearch from '../../features/worksheet-studio/editor/ImageSearch.jsx';
import MediaSearchPanel from '../../features/board/MediaSearchPanel.jsx';

// img-search-lab.html: the smart picture search with real Openverse / Wikimedia / Iconify calls and the real in-browser
// CLIP check, without Firebase (the school bank is a small fake list). ?word=<Estonian word> starts the sheet search
// from a block word (as „Otsi pilti” next to a picture row does); the board panel is on the right.
const params = new URLSearchParams(globalThis.location.search);
const word = params.get('word') || 'rattaga sõitma';
const bank = { list: async () => [] };
globalThis.__imgSearchLab = { picks: [] };

function Lab() {
  const [picked, setPicked] = useState(null);
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '400px 380px', gap: 24, padding: 20, alignItems: 'start' }}>
      <section className="ws-studio" style={{ height: 'auto', minHeight: 0, padding: 14 }}>
        <h3 style={{ margin: '0 0 8px' }}>Tööleht: „Sõnad ja pildid”, sõna „{word}”</h3>
        <ImageSearch compact autoRun bank={bank} context={{ word, topic: 'Hobid ja vaba aeg' }}
          onPick={async (choice) => { globalThis.__imgSearchLab.picks.push(choice); setPicked(choice); }} />
        {picked ? <p data-testid="picked">Valitud: {picked.item?.id} — {picked.credit?.caption}</p> : null}
      </section>
      <section style={{ position: 'relative', height: 760 }}>
        <MediaSearchPanel bank={bank} onPlace={(item) => setPicked({ item, credit: { caption: item.credit } })} onClose={() => {}} />
      </section>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<Lab />);
