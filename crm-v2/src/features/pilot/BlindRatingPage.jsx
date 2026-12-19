import { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../app/AuthContext.jsx';
import { ratingSetsService } from '../../services/firebase/pilots.js';
import { MARKS, MARK_LABEL } from '../learner/blindRating.js';
import './pilot.css';

// „Pimehindamine” for a rater (mockup 4, left side): one answer at a time — the situation the teacher gave, the goal
// and a short clip; one of four marks. No learner, teacher, date or the other rater's marks: the set carries only
// codes. Marks save on each tap and are fixed once the admin reveals them. Staff only.
const SUB = { self: 'ilma vihjeta', hint: 'kuulsin vihjet', wrong: 'ka vihjega mitte', na: 'heli, leht või žest' };

function Rate({ set, uid, service, onBack }) {
  const items = set.items || [];
  const [at, setAt] = useState(0);
  const [marks, setMarks] = useState(null);
  const [clip, setClip] = useState('');
  const [saved, setSaved] = useState('');
  const open = set.status === 'open';
  useEffect(() => {
    let live = true;
    Promise.resolve().then(() => service.myRating(set.id, uid)).then((r) => { if (live) setMarks(r?.marks || {}); }).catch(() => { if (live) setMarks({}); });
    return () => { live = false; };
  }, [service, set.id, uid]);
  const code = items[at]?.code;
  useEffect(() => {
    if (!code) return undefined;
    let live = true;
    Promise.resolve().then(() => { setClip(''); return service.clip(set.id, code); }).then((audio) => { if (live) setClip(audio); }).catch(() => {});
    return () => { live = false; };
  }, [service, set.id, code]);
  if (!marks) return <p className="pi-muted">Laen…</p>;
  const item = items[at];
  const count = items.filter((i) => marks[i.code]).length;
  const put = async (mark, done = false) => {
    const next = mark ? { ...marks, [item.code]: mark } : marks;
    setMarks(next);
    try { await service.saveRating(set.id, uid, { marks: next, doneAt: done ? new Date().toISOString() : '' }); setSaved(done ? 'Valmis. Aitäh!' : 'Salvestatud.'); } catch { setSaved('Ei õnnestunud salvestada.'); }
  };
  return (
    <section className="pi-rate" aria-label={`Pimehindamine: ${set.title}`}>
      <button type="button" className="pi-link" onClick={onBack}>← Komplektid</button>
      <div className="pi-set__head"><h2>Vastus {at + 1} / {items.length}</h2><span className="pi-chip">kood {item.code}</span></div>
      <div className="pi-prog">{items.map((i, n) => <i key={i.code} className={marks[i.code] ? 'is-done' : n === at ? 'is-now' : ''} />)}</div>
      <p className="pi-eyebrow">Olukord, mille õpetaja andis</p>
      <div className="pi-situ"><p>„{item.situation}”</p><small>Eesmärk: {item.goal}</small></div>
      {clip ? <audio controls src={clip} className="pi-audio" /> : <p className="pi-muted">Laen klippi…</p>}
      <p className="pi-eyebrow">Sinu hinnang</p>
      <div className="pi-marks">{MARKS.map((m) => <button key={m} type="button" disabled={!open} aria-pressed={marks[item.code] === m} className={`pi-mark${marks[item.code] === m ? ' is-on' : ''}${m === 'na' ? ' is-wide' : ''}`} onClick={() => put(m)}>{MARK_LABEL[m]}<small>{SUB[m]}</small></button>)}</div>
      <div className="pi-add">
        <button type="button" className="pi-btn" disabled={at === 0} onClick={() => setAt(at - 1)}>← Eelmine</button>
        {at < items.length - 1 ? <button type="button" className="pi-btn is-main" onClick={() => setAt(at + 1)}>Järgmine →</button>
          : <button type="button" className="pi-btn is-main" disabled={!open || count < items.length} onClick={() => put('', true)}>Valmis ({count} / {items.length})</button>}
      </div>
      {saved ? <p className="pi-muted" role="status">{saved}</p> : null}
      <p className="pi-muted">Sa ei näe õpilast, õpetajat, kuupäeva ega teise hindaja vastust. {open ? '' : 'Hinnangud on avatud — muuta ei saa; arutelu admini juures.'}</p>
    </section>
  );
}

export default function BlindRatingPage({ service = ratingSetsService }) {
  const user = useContext(AuthContext)?.user || null;
  const [sets, setSets] = useState(null);
  const [open, setOpen] = useState('');
  useEffect(() => {
    if (!user?.uid) return undefined;
    let live = true;
    Promise.resolve().then(() => service.list({ raterUid: user.uid })).then((list) => { if (live) setSets(list || []); }).catch(() => { if (live) setSets([]); });
    return () => { live = false; };
  }, [service, user?.uid]);
  if (!sets) return <p className="pi-muted">Laen…</p>;
  const set = sets.find((s) => s.id === open);
  if (set) return <div className="page-content pi-page"><Rate set={set} uid={user.uid} service={service} onBack={() => setOpen('')} /></div>;
  return (
    <section className="page-content pi-page" aria-label="Pimehindamine">
      <h1>Pimehindamine</h1>
      <p className="pi-muted">Kuula lühikest vastust ja otsusta: sai õpilane ise, abiga või veel mitte. Kõik on koodidega.</p>
      {sets.length ? sets.map((s) => <button key={s.id} type="button" className="pi-set-btn" onClick={() => setOpen(s.id)}><b>{s.title}</b><span>{(s.items || []).length} vastust · {s.status === 'open' ? 'hinda' : 'avatud'}</span></button>)
        : <p>Sulle pole hindamiseks komplekti.</p>}
    </section>
  );
}
