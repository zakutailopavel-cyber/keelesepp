// Ajaarvestus, the learner's side (owner's mockup 2026-12-10): before „Alusta” a short card, then the black clock —
// the current task's time (of its suggested time, when the sheet gives one) and the total. docs/AJAARVESTUS.md
import { Play } from 'lucide-react';
import { formatClock } from './engine/metaKeys.js';
import './timeTracking.css';

export function TimeTrackerStart({ tasks, minutes, onStart }) {
  const writing = tasks.filter((t) => t.writing).length;
  return (
    <section className="tt-start" aria-label="Ajaarvestus">
      <div>
        <strong>Kirjalik töö · ajaarvestus</strong>
        <p>{writing} {writing === 1 ? 'kirjutamisülesanne' : 'kirjutamisülesannet'}{minutes ? ` · soovituslik aeg ${minutes} min` : ''} · aeg hakkab jooksma, kui vajutad „Alusta”</p>
      </div>
      <button type="button" className="tt-btn" onClick={onStart}><Play size={16} aria-hidden="true" /> Alusta</button>
      <p className="tt-rule">Kleepimine on välja lülitatud. Aeg peatub, kui sulged lehe. Kui tuled tagasi, jätkub samast kohast — aga paus jääb õpetajale näha.</p>
    </section>
  );
}

export function TimeTrackerClock({ clock, tasks, minutes, pasteNote = false }) {
  if (!clock) return null;
  const task = tasks.find((t) => t.id === clock.blockId) || null;
  const limit = task?.minutes ? task.minutes * 60 : 0;
  const share = limit ? Math.min(100, Math.round((clock.task / limit) * 100)) : 0;
  return (
    <div className="tt-wrap">
      <div className={`tt-clock ${clock.paused ? 'is-paused' : ''} ${limit && clock.task > limit ? 'is-over' : ''}`} role="timer" aria-live="off">
        <div className="tt-clock__task">
          <span>{task ? `Ülesanne ${task.num} · ${task.title}` : 'Vali ülesanne ja kirjuta'}{clock.paused ? ' · paus' : ''}</span>
          <b>{formatClock(task ? clock.task : 0)}{limit ? <small> / {formatClock(limit)}</small> : null}</b>
          {limit ? <i className="tt-bar" aria-hidden="true"><i style={{ width: `${share}%` }} /></i> : null}
        </div>
        <div className="tt-clock__total">
          <span>Kokku</span>
          <b>{formatClock(clock.total)}</b>
          {minutes ? <small>/ {minutes} min</small> : null}
        </div>
      </div>
      <div className="tt-under">
        <span className="tt-chip">Kleepimine on välja lülitatud</span>
        {pasteNote ? <span className="tt-note" role="alert">Kleepida ei saa — kirjuta tekst ise.</span> : <span className="tt-hint">Aeg peatub, kui lahkud lehelt või 2 minutit midagi ei tee.</span>}
      </div>
    </div>
  );
}
