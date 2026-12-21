import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { AuthContext } from '../../app/AuthContext.jsx';
import { Card, EmptyState, LoadingState, PageHeader } from '../../components/ui/index.js';
import { speechLabelsService } from '../../services/firebase/speechLabels.js';
import { useClipPlayer } from '../lesson-recording/recordingAudio.js';
import { LABELS, buildQueue, highlight, labelDoc, labelStats, labelText, percent } from './speechLabels.js';
import './speechLabels.css';

const LIVE_DAYS = 14; // live lines are read only for the newest lessons (one Storage read each)
const when = (iso) => { const d = new Date(iso || ''); return Number.isNaN(d.getTime()) ? '' : d.toLocaleDateString('et-EE', { day: 'numeric', month: 'numeric' }); };
const clock = (ms) => { const s = Math.max(0, Math.floor((Number(ms) || 0) / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

function Stats({ labels }) {
  const s = labelStats(labels);
  const row = (name, x) => <span key={name}><b>{name}</b> {percent(x.precision)} <small>({x.correct}/{x.decided})</small></span>;
  return <div className="sl-stats" aria-label="Märgistuse kokkuvõte">
    <div className="sl-stat"><b>{s.n}</b><span>märgitud</span></div>
    <div className="sl-stat"><b>{percent(s.precision)}</b><span>täpsus: ✓ / (✓ + parandus vale + valesti kuuldud)</span></div>
    <div className="sl-split">
      <span className="sl-split__title">Heli kontrolli järgi</span>
      {row('kinnitatud', s.by.kinnitatud)}{row('kontrolli', s.by.kontrolli)}{row('kontrollimata', s.by.none)}
    </div>
    <div className="sl-counts">✓ {s.correct} · parandus vale {s.wrongFix} · valesti kuuldud {s.misheard} · pole selge {s.unclear}</div>
  </div>;
}

/**
 * „Kõnevigade märgistus” (/margistus, 2026-12-21): one flagged learner error at a time — ▶ the clip, the heard sentence
 * with the error marked, the proposed fix, four answers (keys 1–4, Space = listen again). Saved in the background, the
 * next item is already on screen. An admin labels the newest lessons of the school, a teacher the own ones. Staff only.
 */
export default function SpeechLabelsPage({ service = speechLabelsService, now = () => Date.now() }) {
  const auth = useContext(AuthContext);
  const user = auth?.user || null;
  const isAdmin = Boolean(user?.roles?.includes?.('admin'));
  const [state, setState] = useState({ loading: true, error: '', queue: [], labels: [] });
  const [index, setIndex] = useState(0);
  const [fixing, setFixing] = useState(false);
  const [fixText, setFixText] = useState('');
  const [note, setNote] = useState('');
  const started = useRef(false);

  // audio URLs once per file, shared by playing and prefetching the next item
  const urls = useRef({});
  const audio = useMemo(() => ({ audioUrl: (path) => { urls.current[path] ||= service.audioUrl(path); return urls.current[path]; } }), [service]);
  const { audioRef, playingId, failure, play, stop } = useClipPlayer(audio);

  useEffect(() => {
    if (!user?.uid) return undefined;
    let alive = true;
    (async () => {
      const [recordings, labels] = await Promise.all([service.recentRecordings({ user, isAdmin }), service.list({ user, isAdmin })]);
      const fresh = recordings.filter((r) => now() - Date.parse(r.startedAt || 0) < LIVE_DAYS * 864e5);
      const live = Object.fromEntries(await Promise.all(fresh.map(async (r) => [r.id, await service.liveLines(r.id)])));
      const byId = Object.fromEntries(labels.map((l) => [l.id, l]));
      return { queue: buildQueue(recordings, live, byId), labels };
    })().then((value) => { if (alive) setState({ loading: false, error: '', ...value }); },
      () => { if (alive) setState({ loading: false, error: 'Vigu ei saanud laadida.', queue: [], labels: [] }); });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, isAdmin, service]);

  const item = state.queue[index] || null;
  const next = state.queue[index + 1] || null;
  const playItem = useCallback((it) => {
    if (!it?.clip) return;
    play(it.clip.segments, it.clip.ms, { id: it.id, track: 'student', lead: it.clip.lead, length: it.clip.length });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // a new item plays by itself once the labeller has started (a key or click is the browser's „user gesture”);
  // the next item's file URL is asked already now
  useEffect(() => {
    if (item && started.current) playItem(item);
    const path = next?.clip?.segments?.[0]?.path;
    if (path) audio.audioUrl(path).catch(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id]);

  const answer = useCallback((label, text = '') => {
    if (!item) return;
    if (label === 'wrongFix' && !fixing && text === '') { setFixing(true); return; }
    started.current = true;
    const done = item;
    const entry = labelDoc({ item: done, label, fixText: text, user });
    setFixing(false); setFixText(''); setNote('');
    setIndex((i) => i + 1);
    if (!entry) return;
    setState((s) => ({ ...s, labels: [...s.labels.filter((l) => l.id !== done.id), { id: done.id, ...entry }] }));
    service.save({ item: done, label, fixText: text, user }).catch((error) => {
      setNote(`„${labelText(label)}” jäi salvestamata (${error?.message || 'viga'}). Vaata see uuesti üle.`);
      setState((s) => ({ ...s, labels: s.labels.filter((l) => l.id !== done.id), queue: [...s.queue.slice(0, index + 1), done, ...s.queue.slice(index + 1)] }));
    });
  }, [fixing, index, item, service, user]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.target?.closest?.('input, textarea') || event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key === ' ') { event.preventDefault(); started.current = true; if (playingId) stop(); else playItem(item); return; }
      const pick = LABELS.find((l) => l.key === event.key);
      if (pick) { event.preventDefault(); answer(pick.value); }
    };
    globalThis.addEventListener('keydown', onKey);
    return () => globalThis.removeEventListener('keydown', onKey);
  }, [answer, item, playItem, playingId, stop]);

  const left = Math.max(0, state.queue.length - index);
  return (
    <div className="page-content sl-page">
      <PageHeader compact title="Kõnevigade märgistus" description={isAdmin
        ? 'Kuula, kas masina leitud viga on päris. Kõigi õpetajate viimased tunnid. Ainult töötajatele.'
        : 'Kuula, kas masina leitud viga on päris. Sinu viimased tunnid. Ainult töötajatele.'} />
      <Stats labels={state.labels} />
      {state.loading ? <LoadingState label="Laen vigu…" /> : null}
      {state.error ? <EmptyState title="Viga" description={state.error} /> : null}
      {!state.loading && !state.error && !item ? <EmptyState title="Kõik märgitud" description="Uued vead tulevad pärast järgmist tunni analüüsi." /> : null}
      {item ? <Card className="sl-card" aria-label="Märgitav viga">
        <div className="sl-meta">
          <span>{when(item.startedAt)}{isAdmin && item.teacherName ? ` · ${item.teacherName}` : ''} · {clock(item.atMs)}</span>
          <span className={`sl-chip sl-chip--${item.src}`}>{item.src === 'live' ? 'otse' : 'analüüs'}</span>
          {item.audioCheck ? <span className={`sl-chip sl-chip--${item.audioCheck}`}>heli: {item.audioCheck}</span> : null}
          {item.unsure ? <span className="sl-chip">kontrolli salvestisest</span> : null}
          <span className="sl-left">{left} jäänud</span>
        </div>
        <div className="sl-body">
          <button type="button" className="sl-play" disabled={!item.clip} aria-label={playingId === item.id ? 'Peata' : 'Kuula (tühik)'} title={item.clip ? 'Kuula (tühik)' : 'Heli pole (kustutatud või puudub)'}
            onClick={() => { started.current = true; if (playingId === item.id) stop(); else playItem(item); }}>
            {playingId === item.id ? <Pause size={22} /> : <Play size={22} />}
          </button>
          <div>
            <p className="sl-heard" aria-label="Masin kuulis">{highlight(item).map((w, i) => <span key={i}>{w.mark ? <mark>{w.text}</mark> : w.text} </span>)}</p>
            <p className="sl-fix"><span>Parandus:</span> <b>{item.fix || '(jäta ära)'}</b></p>
          </div>
        </div>
        {failure ? <p className="sl-note">{failure}</p> : null}
        {fixing ? <form className="sl-fixform" onSubmit={(e) => { e.preventDefault(); answer('wrongFix', fixText.trim() || ' '); }}>
          <label>Õige parandus (võib jätta tühjaks)
            <input autoFocus value={fixText} maxLength={600} onChange={(e) => setFixText(e.target.value)} placeholder="Kuidas oleks õige?" />
          </label>
          <button type="submit" className="sl-btn">Salvesta</button>
          <button type="button" className="sl-btn is-quiet" onClick={() => setFixing(false)}>Tühista</button>
        </form> : <div className="sl-actions" role="group" aria-label="Vastus">
          {LABELS.map((l) => <button key={l.value} type="button" className={`sl-btn sl-btn--${l.value}`} title={l.hint} onClick={() => answer(l.value)}>
            <kbd>{l.key}</kbd> {l.text}
          </button>)}
        </div>}
        {note ? <p className="sl-note" role="alert">{note}</p> : null}
        <audio ref={audioRef} preload="auto" hidden />
      </Card> : null}
      <p className="sl-foot">Klahvid: 1 õige viga · 2 parandus vale · 3 valesti kuuldud · 4 pole selge · tühik kuula uuesti. Märgised näevad ainult töötajad (admin ja tunni õpetaja); õpilased ja vanemad mitte.</p>
    </div>
  );
}
