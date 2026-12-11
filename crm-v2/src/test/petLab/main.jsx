import { createRoot } from 'react-dom/client';
import { PetArt } from '../../features/pet/PetArtView.jsx';
import PetCondition from '../../features/pet/PetCondition.jsx';
import { SPECIES } from '../../features/pet/petArt.js';
import { CONDITIONS } from '../../features/pet/petCondition.js';
import { roomSvg } from '../../features/pet/petRoom.js';
import '../../styles/index.css';
import '../../features/pet/pet.css';

// A page outside the app (vite dev only, not in the production build): the pet's condition 1–5 (petCondition.js) on
// FICTIONAL data, no sign-in and no Firebase. For screenshots: /pet-lab.html (all 4 × 5) or
// /pet-lab.html?kind=siil&c=4&change=up (one pet page block at 390 / 1200 px).
const params = new globalThis.URLSearchParams(globalThis.location.search);
const NOW = Date.parse('2026-12-11T13:00:00');
const progress = { stage: 2, learnedWords: 14, homework: 6, submissions: 3, goals: 2, streak: 4 };
const kinds = Object.keys(SPECIES);
const DONE = { 1: {}, 2: {}, 3: { words: true }, 4: { harjuta: true, words: true }, 5: { harjuta: true, homework: true, words: true } };
const AHEAD = { 1: 3, 2: 3, 3: 2, 4: 1, 5: 0 };

function Scene({ kind, c, stage = 2 }) {
  return (
    <div className="pet-home__art pet-scene" style={{ width: '100%' }}>
      <div className="pet-scene__room" dangerouslySetInnerHTML={{ __html: roomSvg({ progress, now: NOW, condition: c }) }} />
      <PetArt kind={kind} mood="calm" stage={stage} condition={c} className="pet-scene__pet" />
    </div>
  );
}

function Grid() {
  return (
    <div style={{ padding: 16, display: 'grid', gap: 12 }}>
      <h1 style={{ margin: 0, font: '800 1.2rem Manrope, sans-serif' }}>Lemmiklooma seisund 1–5</h1>
      <div style={{ display: 'grid', gridTemplateColumns: '90px repeat(5, minmax(0, 1fr))', gap: 8, alignItems: 'center' }}>
        <span />
        {[1, 2, 3, 4, 5].map((c) => <b key={c} style={{ textAlign: 'center' }}>{c} · {CONDITIONS[c].et}</b>)}
        {kinds.map((kind) => [
          <b key={kind}>{SPECIES[kind].name}</b>,
          ...[1, 2, 3, 4, 5].map((c) => <Scene key={`${kind}${c}`} kind={kind} c={c} stage={c === 5 ? 3 : 2} />),
        ])}
      </div>
    </div>
  );
}

function One() {
  const kind = params.get('kind') || 'siil';
  const c = Number(params.get('c')) || 3;
  const change = params.get('change') || '';
  return (
    <div className="page-content" style={{ maxWidth: 1100, margin: '0 auto', padding: 16 }}>
      <div className="card pet-card" style={{ padding: 16 }}>
        <div className="pet-page">
          <div className="pet-page__room">
            <Scene kind={kind} c={c} />
            <PetCondition name={SPECIES[kind].name} condition={{ level: c, daysToShine: AHEAD[c], todayActive: c >= 4 }} done={DONE[c]} change={change} />
          </div>
          <div className="pet-home__body"><p style={{ color: 'var(--muted)' }}>(Siin on lemmiku palve ja mängud — muutmata.)</p></div>
        </div>
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')).render(params.has('kind') ? <One /> : <Grid />);
