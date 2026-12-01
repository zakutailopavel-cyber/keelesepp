import { BellRing, Check, Flame, Sparkles, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Button } from '../../components/ui/index.js';
import { petSvg } from '../pet/petArt.js';
import { seasonalWear } from '../pet/petLife.js';
import { dailyReminderIcs, downloadIcs, REMINDER_FILE, rememberReminderTime, savedReminderTime } from '../vocabulary/dailyReminder.js';
import WeekDots from './WeekDots.jsx';

// The day's practice on the whole screen (owner 2026-11-28, mockups 3 and 4): the session's shell with one top bar
// (pause, the day's progress, today's XP) and the end of the day. Layout and look only — PracticeFlow.jsx decides.

export function PetFace({ pet, stage = 1, mood = 'happy', className = '' }) {
  if (!pet?.kind || pet.optedOut) return <span className={`pf-pet pf-pet--none ${className}`} aria-hidden="true"><Sparkles size={30} /></span>;
  const { bg: _bg, ...worn } = pet.wearing || {};
  return <span className={`pf-pet ${className}`} aria-hidden="true" dangerouslySetInnerHTML={{ __html: petSvg(pet.kind, mood, stage, seasonalWear(worn)) }} />;
}

// over the whole window, above the app's menu; the page behind does not scroll; Esc = pause
function Overlay({ label, className = '', onEscape, children }) {
  const box = useRef(null);
  useEffect(() => {
    const body = globalThis.document?.body;
    const before = body?.style.overflow;
    if (body) body.style.overflow = 'hidden';
    box.current?.focus({ preventScroll: true });
    return () => { if (body) body.style.overflow = before || ''; };
  }, []);
  useEffect(() => {
    if (!onEscape) return undefined;
    const onKey = (event) => { if (event.key === 'Escape') onEscape(); };
    globalThis.addEventListener('keydown', onKey);
    return () => globalThis.removeEventListener('keydown', onKey);
  }, [onEscape]);
  const node = <div ref={box} className={`hs ${className}`} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1}>{children}</div>;
  return globalThis.document?.body ? createPortal(node, globalThis.document.body) : node;
}

/**
 * progress 0–1 of the whole day's practice; xp = today's practice XP so far; run = right answers in a row (shown from 2).
 * onClose pauses (back to the list; what is answered stays answered).
 * On a wide screen (owner 2026-12-01, mockup „Harjuta: сейчас и предложение”) the step stands in the middle as one card,
 * the pet on its left, the day's steps (`steps` [{ key, label, state }], `current` = the open one) on its right; a phone
 * shows the card alone.
 */
export function SessionShell({ label, progress = 0, xp = 0, run = 0, onClose, pet = null, petStage = 1, steps = null, current = '', children }) {
  const pct = Math.max(0, Math.min(100, Math.round(progress * 100)));
  return <Overlay label={label} onEscape={onClose}>
    <header className="hs__top">
      <button type="button" className="hs__close" onClick={onClose} aria-label="Paus"><X size={24} aria-hidden="true" /></button>
      <div className="hs__bar" role="progressbar" aria-label="Tänane harjutus" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}><i style={{ width: `${pct}%` }} /></div>
      <span className="hs__xp" aria-label={`Täna ${xp} XP`}><Sparkles size={18} aria-hidden="true" /> {xp}</span>
    </header>
    <div className="hs__body">
      <div className={`hs__stage${steps ? ' has-rails' : ''}`}>
        {steps ? <SideRails pet={pet} petStage={petStage} steps={steps} current={current} /> : null}
        <div className="hs__main">
          {run >= 2 ? <p className="hs__run" role="status"><Flame size={16} aria-hidden="true" /> {run} õiget järjest</p> : null}
          {children}
        </div>
      </div>
    </div>
  </Overlay>;
}

// the two side columns of a wide screen: the pet with how many steps are left, and the day's plan
function SideRails({ pet, petStage, steps, current }) {
  const left = steps.filter((item) => item.state !== 'done').length;
  return <>
    <aside className="hs__rail hs__rail--pet" aria-hidden="true">
      <PetFace pet={pet} stage={petStage} mood="happy" />
      <p className="hs__left">{left ? `Tubli! Veel ${left} ${left === 1 ? 'samm' : 'sammu'}.` : 'Tubli!'}</p>
    </aside>
    <aside className="hs__rail hs__rail--plan" aria-label="Täna">
      <span className="eyebrow">Täna</span>
      <ul>{steps.map((item) => {
        const done = item.state === 'done';
        return <li key={item.key} className={done ? 'is-done' : item.key === current ? 'is-now' : ''}>
          <span aria-hidden="true">{done ? <Check size={15} strokeWidth={3} /> : item.key === current ? '●' : '○'}</span>{item.label}
        </li>;
      })}</ul>
    </aside>
  </>;
}

const days = (n) => `${n} ${n === 1 ? 'päev' : 'päeva'}`;

/**
 * „Täna on tehtud!” (mockup 4): the fed pet, three numbers, the week with today's new tick, what comes back tomorrow,
 * and the daily reminder (the calendar file of vocabulary/dailyReminder.js — nothing is sent from the CRM).
 *   stats    { xp, streak, accuracy (0–100 or null when nothing was answered in this visit), words, sentences }
 *   week     weekOf() with today counted; thanks { text, hint, lang }; reward { text, pct, ready } | null; tomorrow = cards due
 */
export function DayFinale({ pet, petStage = 1, stats, week, thanks, reward = null, tomorrow = 0, readOnly = false, onDone, download = downloadIcs }) {
  const [time] = useState(() => savedReminderTime() || '19:00');
  const [added, setAdded] = useState(false);
  const remind = () => {
    download(REMINDER_FILE, dailyReminderIcs({ time, url: `${globalThis.location?.origin || ''}/student` }));
    rememberReminderTime(time);
    setAdded(true);
  };
  const did = [stats.words ? `${stats.words} sõna` : '', stats.sentences ? `${stats.sentences} ${stats.sentences === 1 ? 'lause' : 'lauset'}` : ''].filter(Boolean).join(' ja ');
  const hasPet = Boolean(pet?.kind && !pet.optedOut);
  return <Overlay label="Täna on tehtud" className="hs--finale">
    <div className="hf">
      <PetFace pet={pet} stage={petStage} mood="proud" className="hf__pet" />
      <div className="hf__title">
        <h2>Täna on tehtud!</h2>
        <p lang="ru">Сегодня всё сделано</p>
        {did ? <p className="hf__did">{did}</p> : null}
      </div>
      <dl className="hf__stats">
        <div className="is-xp"><dd>+{stats.xp}</dd><dt>XP</dt></div>
        <div className="is-streak"><dd>{Math.max(1, stats.streak)}</dd><dt>{Math.max(1, stats.streak) === 1 ? 'päev järjest' : 'päeva järjest'}</dt></div>
        {stats.accuracy === null ? <div className="is-ok"><dd><Check size={26} strokeWidth={3} aria-label="tehtud" /></dd><dt>tehtud</dt></div>
          : <div className="is-ok"><dd>{stats.accuracy} %</dd><dt>õigesti</dt></div>}
      </dl>
      <section className="hf__card" aria-label="See nädal">
        <WeekDots week={week} fresh />
        <p>{week.reached ? `Nädala eesmärk ${week.goal} / ${week.goal} päeva on täis!` : `Nädala eesmärk: ${week.done} / ${week.goal} päeva · veel ${days(week.left)}`}</p>
      </section>
      {hasPet ? <section className="hf__card hf__care" aria-label={pet.name}>
        <div className="pet-bubble pf-bubble" lang={thanks.lang}><p>{thanks.text}</p><small lang="ru">{thanks.hint}</small></div>
        <div className="hf__meter is-full"><span>Kõht</span><div role="meter" aria-label="Kõht" aria-valuemin={0} aria-valuemax={100} aria-valuenow={100}><i style={{ width: '100%' }} /></div><b>100 %</b></div>
        {reward ? <div className="hf__meter"><span>{reward.name}</span><div role="meter" aria-label={`Järgmise auhinnani: ${reward.name}`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={reward.pct}><i style={{ width: `${reward.pct}%` }} /></div><b>{reward.ready ? 'valmis!' : `${reward.pct} %`}</b></div> : null}
      </section> : null}
      <p className="hf__card hf__tomorrow"><b>Homme: </b>{tomorrow ? <>{tomorrow} sõna tuleb kordamisele <span lang="ru">· завтра вернутся слова: {tomorrow}</span></> : <>uus lühike harjutus ootab <span lang="ru">· завтра ждёт новая короткая тренировка</span></>}</p>
      <div className="hf__actions">
        <Button className="hf__done" onClick={onDone}>Valmis</Button>
        {readOnly ? null : added ? <p className="hf__added" role="status"><BellRing size={18} aria-hidden="true" /> Meeldetuletus on alla laaditud: ava fail ja lisa see kalendrisse.</p>
          : <Button variant="secondary" className="hf__remind" onClick={remind}><BellRing size={18} aria-hidden="true" /> Tuleta meelde iga päev kell {time}</Button>}
      </div>
    </div>
  </Overlay>;
}
