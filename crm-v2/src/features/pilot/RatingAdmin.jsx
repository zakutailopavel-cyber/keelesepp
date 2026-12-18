import { useEffect, useState } from 'react';
import { MARK_LABEL, MAX_CLIP_CHARS, MAX_ITEMS, agreement, buildRatingSet, disagreements } from '../learner/blindRating.js';
import { removeClips } from './ratingClips.js';
import { checkQuestion } from '../learner/observationModel.js';

// „Pimehindamine” for the admin (mockup 4, right side): make a set of ≤ 10 probed answers with a short clip each
// (the admin cuts ≤ 30 s — the question and the answer — and uploads it here; it stays in Firestore, no Storage),
// pick two raters, wait for both, reveal, then talk about the differences. The key (learner, goal, the lesson
// teacher's own mark) never leaves the admin. After the pilot the clips are deleted (owner 2026-12-18): „Kustuta klipid”
// here or „Lõpeta piloot” on the page; the ratings and the summary stay. Nothing is sent to anyone: the admin tells the raters the page /pimehindamine.
const readFile = (file) => new Promise((resolve, reject) => { const r = new globalThis.FileReader(); r.onload = () => resolve(String(r.result || '')); r.onerror = reject; r.readAsDataURL(file); });

function SetResult({ set, service }) {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState(set.status);
  useEffect(() => {
    let live = true;
    Promise.all([service.ratings(set.id), service.key(set.id)]).then(([ratings, key]) => { if (live) setData({ ratings, key }); }).catch(() => { if (live) setData({ ratings: [], key: null }); });
    return () => { live = false; };
  }, [service, set.id]);
  if (!data) return <p className="pi-muted">Laen hinnanguid…</p>;
  const [a, b] = (set.raterUids || []).map((uid) => data.ratings.find((r) => r.id === uid) || null);
  const done = [a, b].filter((r) => r?.doneAt).length;
  const codes = (set.items || []).map((i) => i.code);
  const teacher = Object.fromEntries(codes.map((c) => [c, data.key?.items?.[c]?.teacherMark || '']));
  const ab = agreement(a?.marks, b?.marks, codes);
  const ta = agreement(teacher, a?.marks, codes);
  const tb = agreement(teacher, b?.marks, codes);
  const diff = disagreements(a?.marks, b?.marks, codes);
  const fmt = (x) => (x.n ? `${x.same} / ${x.n}${x.kappa != null ? ` · κ ${x.kappa}` : ''}` : '—');
  return (
    <div className="pi-set">
      <div className="pi-set__head"><b>{set.title}</b><span className="pi-muted">valmis {done} / 2 hindajat · {status === 'revealed' ? 'avatud' : 'pime'}</span>
        {status === 'open' && done === 2 ? <button type="button" className="pi-btn" onClick={async () => { await service.reveal(set.id); setStatus('revealed'); }}>Ava hinnangud</button> : null}
        {status === 'revealed' ? <button type="button" className="pi-link" onClick={() => removeClips(service, set.id)}>Kustuta klipid</button> : null}</div>
      <div className="pi-tiles is-three">
        <div className="pi-tile is-blue"><span>Hindaja A = B</span><b>{fmt(ab)}</b><small>„Ei saa hinnata” välja: {ab.unrated}</small></div>
        <div className="pi-tile"><span>Tunni õpetaja = A</span><b>{fmt(ta)}</b></div>
        <div className="pi-tile"><span>Tunni õpetaja = B</span><b>{fmt(tb)}</b></div>
      </div>
      {diff.length ? <table className="pi-table"><thead><tr><th>Kood</th><th>Hindaja A</th><th>Hindaja B</th><th>Tunni õpetaja</th></tr></thead>
        <tbody>{diff.map((c) => <tr key={c}><td>{c}</td><td>{MARK_LABEL[a.marks[c]]}</td><td>{MARK_LABEL[b.marks[c]]}</td><td>{MARK_LABEL[teacher[c]] || '—'}</td></tr>)}</tbody></table> : null}
    </div>
  );
}

export default function RatingAdmin({ rows = [], goals = [], cards = [], name = () => '', teachersService, service }) {
  const [sets, setSets] = useState(null);
  const [teachers, setTeachers] = useState([]);
  const [form, setForm] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    Promise.resolve().then(() => service.list()).then((list) => { if (live) setSets(list || []); }).catch(() => { if (live) setSets([]); });
    Promise.resolve().then(() => teachersService.list()).then((list) => { if (live) setTeachers(list || []); }).catch(() => {});
    return () => { live = false; };
  }, [service, teachersService]);
  const situationOf = (row) => {
    const card = cards.find((c) => c.observationId === row.id && c.result);
    return card?.situation?.prompt || checkQuestion(goals.find((g) => g.id === row.id) || {});
  };
  const create = async () => {
    setError('');
    const picked = rows.filter((r) => form.files[r.id]).slice(0, MAX_ITEMS);
    if (picked.length < 2 || !form.a || !form.b || form.a === form.b) { setError('Vali kaks eri hindajat ja vähemalt 2 vastust koos heliklipiga.'); return; }
    try {
      const audio = await Promise.all(picked.map((r) => readFile(form.files[r.id])));
      if (audio.some((x) => x.length > MAX_CLIP_CHARS)) { setError('Mõni klipp on liiga suur (≤ ~30 s).'); return; }
      const built = buildRatingSet({ title: `Komplekt ${(sets || []).length + 1}`, raterUids: [form.a, form.b],
        picked: picked.map((r) => ({ goal: r.title, situation: situationOf(r), studentId: r.studentId, observationId: r.id, teacherMark: r.result })) });
      const clips = Object.fromEntries(Object.entries(built.key.items).map(([code, k]) => [code, audio[picked.findIndex((r) => r.id === k.observationId)]]));
      const id = await service.create({ ...built, clips });
      setSets((list) => [...(list || []), { ...built.set, id }]);
      setForm(null);
    } catch { setError('Komplekti ei saanud salvestada.'); }
  };
  return (
    <div className="pi-card" aria-label="Pimehindamine">
      <div className="pi-set__head"><h2>Pimehindamine</h2><span className="pi-muted">kaks õpetajat hindavad samu vastuseid koodi järgi · hindajad avavad lehe /pimehindamine</span>
        {!form ? <button type="button" className="pi-btn" onClick={() => setForm({ a: '', b: '', files: {} })}>Uus komplekt</button> : null}</div>
      {form ? <div className="pi-form">
        <div className="pi-add">
          {['a', 'b'].map((k) => <select key={k} aria-label={`Hindaja ${k.toUpperCase()}`} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}>
            <option value="">— hindaja {k.toUpperCase()} —</option>{teachers.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>)}
        </div>
        <p className="pi-muted">Kontrollitud vastused (kuni {MAX_ITEMS}): lisa igale klipp — õpetaja küsimus ja õpilase vastus, ilma nimeta.</p>
        {rows.length ? rows.map((r) => <label key={r.id} className="pi-goal">{name(r.studentId)} · {r.title}
          <input type="file" accept="audio/*" aria-label={`Klipp: ${r.title}`} onChange={(e) => setForm({ ...form, files: { ...form.files, [r.id]: e.target.files?.[0] || null } })} /></label>)
          : <p className="pi-muted">Kontrollitud vastuseid veel pole.</p>}
        {error ? <p className="pi-error" role="alert">{error}</p> : null}
        <div className="pi-add"><button type="button" className="pi-btn is-main" onClick={create}>Salvesta komplekt</button><button type="button" className="pi-link" onClick={() => setForm(null)}>Loobu</button></div>
      </div> : null}
      {sets === null ? <p className="pi-muted">Laen…</p> : sets.map((set) => <SetResult key={set.id} set={set} service={service} />)}
    </div>
  );
}
