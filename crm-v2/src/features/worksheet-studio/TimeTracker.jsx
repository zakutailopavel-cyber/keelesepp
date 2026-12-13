// Ajaarvestus, the learner's side (owner's mockup 2026-12-10): before „Alusta” a short card, then the black clock —
// the current task's time (of its suggested time, when the sheet gives one) and the total. docs/AJAARVESTUS.md
import { Lock, Play } from 'lucide-react';
import { formatClock } from './engine/metaKeys.js';
import { clockPlace } from './engine/timeLog.js';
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

// variant B „Ajakiri” (owner 2026-12-10): a black bar, one segment per written task — written ones white, the current
// one blue (filled by its share of the suggested time), the rest dim. done: ids of the tasks that already hold text.
export function TimeTrackerClock({ clock, tasks, minutes, pasteNote = false, done = new Set() }) {
  if (!clock) return null;
  const task = tasks.find((t) => t.id === clock.blockId) || null;
  const limit = task?.minutes ? task.minutes * 60 : 0;
  const share = limit ? Math.min(100, Math.round((clock.task / limit) * 100)) : 100;
  const writing = tasks.filter((t) => t.writing);
  const place = clockPlace(clock, tasks);
  return (
    <div className="tt-wrap">
      <div className={`tt-clock ${clock.paused ? 'is-paused' : ''} ${limit && clock.task > limit ? 'is-over' : ''}`} role="timer" aria-live="off">
        <div className="tt-clock__row">
          <div className="tt-clock__task">
            <span title={task?.title || ''}>{task ? `Ülesanne ${place ? `${place.n} / ${place.of}` : task.num}` : 'Vali ülesanne ja kirjuta'}{clock.paused ? ' · paus' : ''}</span>
            <b>{formatClock(task ? clock.task : 0)}{limit ? <small> / {formatClock(limit)}</small> : null}</b>
          </div>
          <div className="tt-clock__total">
            <span>Kokku</span>
            <b>{formatClock(clock.total)}{minutes ? <small> / {minutes} min</small> : null}</b>
          </div>
        </div>
        {writing.length ? (
          <div className="tt-seg" aria-hidden="true">
            {writing.map((t) => (
              <i key={t.id} className={t.id === task?.id ? 'is-current' : done.has(t.id) ? 'is-done' : ''}>{t.id === task?.id ? <i style={{ width: `${share}%` }} /> : null}</i>
            ))}
          </div>
        ) : null}
      </div>
      {pasteNote ? <p className="tt-note" role="alert">Kleepida ei saa — kirjuta tekst ise.</p> : null}
    </div>
  );
}

// one grey line under the sheet: paste is off
export function TimeTrackerLock() {
  return <p className="tt-lock"><Lock size={13} aria-hidden="true" /> Kleepimine on välja lülitatud — kirjuta ise</p>;
}
