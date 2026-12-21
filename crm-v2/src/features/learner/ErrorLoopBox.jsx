import { useMemo, useState } from 'react';
import { Volume2 } from 'lucide-react';
import FixDiff from './FixDiff.jsx';
import { loopStatus } from '../practice/engine/errorLoop.js';
import { practiceErrorsService } from '../../services/firebase/practiceErrors.js';

// „Vea ring” on the „Profiil” skill page Rääkimine (2026-12-21, practice/engine/errorLoop.js): every error a teacher
// confirmed in a lesson, its practice step and the proof — „Parandatud ✓” (the day-21 review passed and no later lesson
// has it again) or „Kordub” (a later analysed lesson has it again). STAFF ONLY: the caller is the staff-only „Profiil”
// tab; the learner sees only his cards in Harjuta, families see nothing of it (owner 2026-12-10).
const DATE = (iso) => (iso ? `${String(iso).slice(8, 10)}.${String(iso).slice(5, 7)}` : '');
const ORDER = { recurs: 0, practising: 1, waiting: 2, fixed: 3 };

export default function ErrorLoopBox({ loops = [], practice = null, recordings = [], service = practiceErrorsService }) {
  const rows = useMemo(() => (Array.isArray(loops) ? loops : [])
    .map((loop) => ({ loop, status: loopStatus(loop, practice?.own || {}, recordings) }))
    .sort((a, b) => ORDER[a.status.state] - ORDER[b.status.state] || String(b.loop.date).localeCompare(String(a.loop.date))), [loops, practice, recordings]);
  const [failed, setFailed] = useState('');
  if (!rows.length) return null;
  const count = (state) => rows.filter((r) => r.status.state === state).length;
  const parts = [[count('fixed'), 'parandatud ✓'], [count('recurs'), 'kordub'], [count('practising') + count('waiting'), 'harjutab']].filter(([n]) => n);
  const play = async (path) => {
    setFailed('');
    try {
      const url = await service.voiceUrl(path);
      const audio = new globalThis.Audio(url);
      await audio.play();
    } catch { setFailed('Salvestust ei saanud mängida.'); }
  };
  return (
    <div className="pf-box pf-loop" aria-label="Vea ring">
      <h3>Vea ring · {parts.map(([n, text]) => `${n} ${text}`).join(' · ')}</h3>
      <p className="skd-note">Õpetaja kinnitatud vead → Harjutus (vali · ütle valjusti · uus lause) 1, 7 ja 21 päeva pärast. Parandatud = 21. päeva kordus õige ja järgmistes tundides seda viga enam pole.</p>
      <ul className="pf-loop__list">
        {rows.map(({ loop, status }) => (
          <li key={loop.id} className={`pf-loop__row is-${status.state}`}>
            <FixDiff said={loop.said} correct={loop.corrected} />
            <span className="pf-chip">{DATE(loop.date)}</span>
            <span className={`pf-loop__badge is-${status.state}`}>{status.label}</span>
            {status.again ? <small className="pf-loop__why">uuesti {DATE(status.again.date)}: „{status.again.said}”</small> : null}
            {status.state === 'practising' && status.next ? <small className="pf-loop__why">järgmine kordus {DATE(status.next)}</small> : null}
            {status.voice ? <button type="button" className="pf-loop__voice" onClick={() => play(status.voice)} aria-label={`Kuula õpilase salvestust: ${loop.corrected}`}><Volume2 size={14} aria-hidden="true" /> salvestus · õpetaja/Mac kontrollib</button> : null}
          </li>
        ))}
      </ul>
      {failed ? <p className="form-error" role="alert">{failed}</p> : null}
    </div>
  );
}
