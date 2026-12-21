import { createRoot } from 'react-dom/client';
import PracticeLesson from '../../features/practice/PracticeLesson.jsx';
import SkillPage from '../../features/learner/SkillPage.jsx';
import { loopStats } from '../../features/practice/engine/errorLoop.js';
import { formsFinder, ownSentenceItems, ownSentencePairs } from '../../features/practice/engine/ownSentences.js';
import { lexemes } from '../../features/worksheet-generator/lexicon/index.js';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build): „Vea ring” (practice/engine/errorLoop.js) on
// FICTIONAL sentences, no sign-in and no Firebase. For screenshots: /vea-ring-lab.html (the learner's three cards) and
// /vea-ring-lab.html?vaade=profiil (staff: „Profiil” → Rääkimine).
const loop = (id, said, corrected, at, date = '2026-12-14') => ({ id, studentId: 's-lab', teacherUid: 't-lab', said, corrected, span: { said: [at, at + 1], corrected: [at, at + 1] }, kind: 'vorm', date, visibleFrom: `${date.slice(0, 8)}${String(Number(date.slice(8)) + 1).padStart(2, '0')}T06:00:00.000Z` });
const loops = [
  loop('vlab1', 'Ma lähen poes.', 'Ma lähen poodi.', 2, '2026-12-20'),
  loop('vlab2', 'Ta läheb kool homme.', 'Ta läheb kooli homme.', 2, '2026-11-20'),
  loop('vlab3', 'Me sõidame Tartu bussiga.', 'Me sõidame Tartusse bussiga.', 2, '2026-11-24'),
  loop('vlab4', 'Eile ma olin kinos ja vaatasin film.', 'Eile ma olin kinos ja vaatasin filmi.', 6, '2026-12-10'),
];
const view = new globalThis.URLSearchParams(globalThis.location.search).get('vaade');

if (view === 'profiil') {
  const practice = { own: {
    vlab2: { step: 3, done: true, at: '2026-12-18' },
    vlab3: { step: 3, done: true, at: '2026-12-18' },
    vlab4: { step: 1, next: '2026-12-28', at: '2026-12-21', voice: 'homework/s-lab/vearing_vlab4_1766300000000.webm' },
  } };
  const recordings = [{ id: 'r-lab', startedAt: '2026-12-19T10:00:00Z', title: 'Tund', analysis: { errors: [{ said: 'Homme me sõidame Tartu.', corrected: 'Homme me sõidame Tartusse.', kind: 'vorm', startMs: 1000 }] } }];
  createRoot(document.getElementById('root')).render(<div style={{ maxWidth: 900, margin: '0 auto', padding: 16 }}>
    <SkillPage skill="raakimine" data={{ assignments: [], recordings, words: [], practice, loops }} now={Date.parse('2026-12-21T10:00:00Z')} onBack={() => {}} recordings={recordings} />
  </div>);
} else {
  const sentences = ['Ema läheb hommikul poodi.', 'Pärast kooli lähen ma poodi.', 'See on suur maja.'];
  const items = ownSentenceItems(ownSentencePairs({ stats: loopStats(loops.slice(0, 1)), now: Date.parse('2026-12-21T09:00:00Z') }), { seed: 'lab', formsOf: formsFinder(lexemes()), sentences });
  createRoot(document.getElementById('root')).render(<div style={{ maxWidth: 560, margin: '0 auto', padding: 16 }}>
    <PracticeLesson items={items} lang="ru" onExit={() => {}} onVoice={async () => 'homework/s-lab/vearing_vlab1_1.webm'} />
  </div>);
}
