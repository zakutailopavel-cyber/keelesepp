import { createRoot } from 'react-dom/client';
import PracticeLesson from '../../features/practice/PracticeLesson.jsx';
import { formsFinder, ownSentenceItems, ownSentencePairs } from '../../features/practice/engine/ownSentences.js';
import { lexemes } from '../../features/worksheet-generator/lexicon/index.js';
import '../../styles/index.css';

// A page outside the app (vite dev only, not in the production build): „Paranda oma lause” (mockup harjuta-own 01) on
// FICTIONAL sentences, no sign-in and no Firebase. For screenshots: /own-lab.html
const stats = [{
  id: 'r1', date: '2026-12-07T15:00:00Z', visibleFrom: '2026-12-08T06:00:00.000Z',
  practice: [
    { said: 'Ma pean minna arsti juurde.', corrected: 'Ma pean minema arsti juurde.', key: 'elab1', topic: 'verb', rule: 'infinitives', startMs: 81000, span: { said: [2, 3], corrected: [2, 3] } },
    { said: 'Laupäeval me sõitsime Tartu.', corrected: 'Laupäeval sõitsime me Tartusse.', key: 'elab4', topic: 'order', rule: 'word-order', startMs: 134000, span: { said: [1, 4], corrected: [1, 4] } },
  ],
}];
const items = ownSentenceItems(ownSentencePairs({ stats, schedule: {}, today: '2026-12-09' }), { seed: 'lab', formsOf: formsFinder(lexemes()) });

createRoot(document.getElementById('root')).render(<div style={{ maxWidth: 560, margin: '0 auto', padding: 16 }}>
  <PracticeLesson items={items} lang="ru" onExit={() => {}} />
</div>);
