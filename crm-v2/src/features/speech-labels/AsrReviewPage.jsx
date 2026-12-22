import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Pause, Play } from 'lucide-react';
import { AuthContext } from '../../app/AuthContext.jsx';
import { EmptyState, LoadingState } from '../../components/ui/index.js';
import { asrReviewService } from '../../services/firebase/asrReview.js';
import { DEFAULT_SET, answerEntry, firstOpen, mergeAnswers, orderItems, progress } from './asrReview.js';
import './asrReview.css';

const localKey = (set) => `ks-asr-review:${set}`;
const readLocal = (set) => { try { return JSON.parse(globalThis.localStorage?.getItem(localKey(set)) || '{}'); } catch { return {}; } };
const writeLocal = (set, answers) => { try { globalThis.localStorage?.setItem(localKey(set), JSON.stringify(answers)); } catch { /* full or private mode */ } };
const ALT_NAMES = { taltech: 'TalTech', night: 'öine tekst', xlsr: 'xls-r', turbo: 'Whisper' };

/**
 * „Kõnetuvastuse kuldkogum” (/margistus/asr?set=eval60, admin only, phone first): one clip of a learner at a time — a big
 * ▶, the recogniser's best text already in the box, three big answers „Õige” / „Paranda” / „Ei saa aru” (+ „Pole eesti
 * keel”, „Müra”). The person writes what the learner REALLY said, errors included. Every answer is kept on the phone at
 * once and saved to Storage in the background; the page continues where it stopped.
 */
export default function AsrReviewPage({ service = asrReviewService, set: setProp }) {
  const auth = useContext(AuthContext);
  const user = auth?.user || null;
  const set = useMemo(() => setProp || new globalThis.URLSearchParams(globalThis.location?.search || '').get('set') || DEFAULT_SET, [setProp]);
  const [state, setState] = useState({ loading: true, error: '', queue: [] });
  const [answers, setAnswers] = useState({});
  const [index, setIndex] = useState(0);
  const [draft, setDraft] = useState({ id: null, text: '' });   // the box's text, for one clip
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState('');   // '' | 'saving' | 'saved' | 'error'
  const [playing, setPlaying] = useState(false);
  const [altsId, setAltsId] = useState(null);
  const audioRef = useRef(null);
  const textRef = useRef(null);
  const started = useRef(false);
  const urls = useRef({});
  const latest = useRef({});
  const timer = useRef(null);

  useEffect(() => {
    let alive = true;
    Promise.all([service.items(set), service.answers(set).catch(() => ({}))]).then(([items, remote]) => {
      if (!alive) return;
      const queue = orderItems(items);
      const merged = mergeAnswers(remote, readLocal(set));
      latest.current = merged;
      setAnswers(merged);
      setState({ loading: false, error: '', queue });
      setIndex(firstOpen(queue, merged));
    }, () => { if (alive) setState({ loading: false, error: 'Kogumit ei saanud laadida (kas Mac on klipid üles laadinud?).', queue: [] }); });
    return () => { alive = false; };
  }, [service, set]);

  const item = state.queue[index] || null;
  const text = item && draft.id === item.id ? draft.text : (item ? answers[item.id]?.text || item.text || '' : '');
  const setText = (value) => setDraft({ id: item?.id ?? null, text: value });
  const editing = Boolean(item) && editingId === item.id;
  const setEditing = (on) => setEditingId(on ? item?.id ?? null : null);
  const showAlts = Boolean(item) && altsId === item.id;
  const setShowAlts = (fn) => setAltsId((cur) => (fn(cur === item?.id) ? item?.id ?? null : null));
  const url = useCallback((it) => { if (!it) return null; urls.current[it.id] ||= service.audioUrl(set, it.audio); return urls.current[it.id]; }, [service, set]);

  const play = useCallback(async (it = item) => {
    const el = audioRef.current;
    if (!el || !it) return;
    try {
      const src = await url(it);
      if (el.dataset.id !== it.id) { el.src = src; el.dataset.id = it.id; }
      el.currentTime = 0;
      await el.play();
    } catch { setPlaying(false); }
  }, [item, url]);

  // a new clip plays by itself once the person has started (a tap is the browser's „user gesture”); the next is fetched
  useEffect(() => {
    if (!item) return;
    if (started.current) play(item);
    url(state.queue[index + 1])?.catch?.(() => {});
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [item?.id]);

  const flush = useCallback(() => {
    globalThis.clearTimeout(timer.current);
    timer.current = globalThis.setTimeout(() => {
      setSaving('saving');
      service.saveAnswers(set, latest.current).then(() => setSaving('saved'), () => setSaving('error'));
    }, 600);
  }, [service, set]);

  const answer = useCallback((verdict) => {
    if (!item) return;
    started.current = true;
    const entry = answerEntry({ item, verdict, text, user });
    if (!entry) { setEditingId(item.id); textRef.current?.focus(); return; }
    const next = { ...latest.current, [item.id]: entry };
    latest.current = next;
    setAnswers(next);
    writeLocal(set, next);
    flush();
    setIndex((i) => Math.min(i + 1, state.queue.length));
  }, [flush, item, set, state.queue.length, text, user]);

  const edit = () => { started.current = true; setEditing(true); globalThis.setTimeout(() => { const el = textRef.current; if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } }, 0); };

  const p = progress(state.queue, answers);
  const pct = p.all ? Math.round((100 * p.done) / p.all) : 0;
  return (
    <div className="page-content ar-page">
      <header className="ar-head">
        <div>
          <h1>Kuldkogum</h1>
          <p>Kirjuta, mida õppija <b>päriselt ütles</b> — tema vead jäävad alles.</p>
        </div>
        <div className="ar-count" aria-label="Edenemine"><b>{p.done}</b> / {p.all}</div>
      </header>
      <div className="ar-bar" aria-hidden="true"><i style={{ width: `${pct}%` }} /></div>
      <p className="ar-levels">{Object.entries(p.byLevel).map(([l, x]) => <span key={l}>{l} {x.done}/{x.all}</span>)}{p.all ? <span>≈ {p.minutesLeft} min heli jäänud</span> : null}</p>

      {state.loading ? <LoadingState label="Laen klippe…" /> : null}
      {state.error ? <EmptyState title="Viga" description={state.error} /> : null}
      {!state.loading && !state.error && !item ? <EmptyState title="Kõik kuulatud" description="Aitäh! Vastused on salvestatud; Mac loeb need öösel." /> : null}

      {item ? <section className="ar-card" aria-label="Klipp">
        <div className="ar-meta">
          <span className="ar-chip">{item.level || '?'}</span>
          <span>{((Number(item.durMs) || 0) / 1000).toFixed(1)} s</span>
          {item.status === 'unclear' ? <span className="ar-chip ar-chip--warn">võib olla vene keel / müra</span> : null}
          {answers[item.id] ? <span className="ar-chip ar-chip--done">✓ vastatud</span> : null}
        </div>
        <button type="button" className={`ar-play${playing ? ' is-playing' : ''}`} aria-label={playing ? 'Peata' : 'Kuula'}
          onClick={() => { started.current = true; if (playing) audioRef.current?.pause(); else play(); }}>
          {playing ? <Pause size={40} /> : <Play size={40} />}
        </button>
        <textarea ref={textRef} className={`ar-text${editing ? ' is-editing' : ''}`} value={text} rows={3} readOnly={!editing}
          onClick={() => { if (!editing) edit(); }} onChange={(e) => setText(e.target.value)}
          autoCapitalize="off" autoCorrect="off" spellCheck={false} aria-label="Mida õppija ütles" />
        <div className="ar-actions" role="group" aria-label="Vastus">
          <button type="button" className="ar-btn ar-btn--ok" onClick={() => answer('ok')}>{editing ? 'Salvesta' : 'Õige'}</button>
          <button type="button" className="ar-btn" onClick={edit} disabled={editing}>Paranda</button>
          <button type="button" className="ar-btn ar-btn--quiet" onClick={() => answer('unclear')}>Ei saa aru</button>
        </div>
        <div className="ar-more">
          <button type="button" onClick={() => answer('foreign')}>Pole eesti keel</button>
          <button type="button" onClick={() => answer('noise')}>Müra</button>
          <button type="button" onClick={() => setShowAlts((v) => !v)}>{showAlts ? 'Peida lugemised' : 'Teised lugemised'}</button>
          <button type="button" onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}><ChevronLeft size={14} /> Tagasi</button>
        </div>
        {showAlts ? <dl className="ar-alts">{Object.entries(item.alts || {}).filter(([, v]) => v).map(([k, v]) => <div key={k}><dt>{ALT_NAMES[k] || k}</dt><dd>{v}</dd></div>)}</dl> : null}
        <audio ref={audioRef} preload="auto" hidden onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
      </section> : null}

      <p className={`ar-save ar-save--${saving || 'idle'}`} role="status">
        {saving === 'saving' ? 'Salvestan…' : saving === 'saved' ? 'Salvestatud' : saving === 'error' ? 'Ei salvestunud serverisse — vastused on telefonis alles, proovin järgmisel vastusel uuesti.' : ' '}
      </p>
      <p className="ar-foot">Ainult administraatorile. Heli ja tekst on kooli Firebase'is, mitte avalikud.</p>
    </div>
  );
}
