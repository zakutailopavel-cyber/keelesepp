import { createRoot } from 'react-dom/client';
import { AuthContext } from '../../app/AuthContext.jsx';
import '../../styles/index.css';
import AsrReviewPage from '../../features/speech-labels/AsrReviewPage.jsx';

// A page outside the app (vite dev only, not in the production build): „Kõnetuvastuse kuldkogum” on FICTIONAL sentences,
// no sign-in, no Firebase, no audio. For phone screenshots: /asr-review-lab.html
const levels = ['B1', 'B1', 'A2', 'A2', 'A1', 'B2'];
const texts = ['Eile ma käisin poes ja ostsin leiba.', 'Minu vend elab Tartus kaks aastat.', 'Ma tahan minna kino.', 'Täna on ilus ilm.', 'Mina olen kodus.', 'Ma arvan, et see on hea mõte.'];
const items = Array.from({ length: 639 }, (_, i) => ({
  id: `c-lab${i}`, audio: `clips/c-lab${i}.m4a`, level: levels[i % 6], durMs: 2500 + (i % 7) * 700,
  status: i % 5 === 0 ? 'unclear' : i % 3 === 0 ? 'agreed' : 'disputed', text: texts[i % 6],
  alts: { night: texts[i % 6].replace('.', ''), xlsr: texts[i % 6].toLowerCase().replace(/[.,]/g, '') },
}));
const answers = Object.fromEntries(items.slice(0, 600).filter((x) => x.level === 'B1').slice(0, 87).map((x) => [x.id, { status: 'human', verdict: 'ok', text: x.text, at: '1' }]));
const service = {
  items: async () => items,
  answers: async () => answers,
  saveAnswers: async () => new Promise((r) => globalThis.setTimeout(r, 400)),
  audioUrl: async () => { throw new Error('lab: no audio'); },
};

createRoot(document.getElementById('root')).render(
  <AuthContext.Provider value={{ user: { uid: 'lab', roles: ['admin'] } }}>
    <AsrReviewPage service={service} set="eval60" />
  </AuthContext.Provider>,
);
