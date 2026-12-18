import { useState } from 'react';
import FixDiff from './FixDiff.jsx';
import HandoverClip from './HandoverClip.jsx';
import { DONT_TEXT, ENOUGH_LABEL, NO_RESULT, RESULT_LABEL, resultText } from './handoverCard.js';
import { HELP_LABEL } from './observationModel.js';
import './handover.css';

// „Üleandmiskaart” as the substitute reads it (mockup 2, owner OK 2026-12-18): what to check, the last attempt, the new
// situation to say, the hints allowed, then one tap. `onResult` absent = a preview („Vaata, nagu asendaja näeb”).
// No level or other goals: the card carries only this one goal (docs/HANDOVER_CARD.md). With `cardId` (a saved card)
// „▶ Kuula viimast katset (20 s)” plays the learner's last ~20 s (HandoverClip.jsx; the server checks the card).
export default function HandoverCardView({ card, onResult = null, onEnough = null, author = '', cardId = '', clipService = undefined }) {
  const [form, setForm] = useState({ noModel: false, newSituation: false, said: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  if (!card) return null;
  const last = card.last || {};
  const done = card.result;
  const send = async (help, reason = '') => {
    if (!onResult) return;
    setBusy(true); setError('');
    try { await onResult({ help, reason, ...form }); } catch { setError('Ei õnnestunud salvestada. Proovi uuesti.'); } finally { setBusy(false); }
  };
  const tap = (key, help, reason, label, sub = '') => {
    const on = done && done.help === help && (done.reason || '') === reason;
    return <button key={key} type="button" className={`hc-mark${on ? ' is-on' : ''}${help === 'na' ? ' is-quiet' : ''}`} aria-pressed={Boolean(on)} disabled={!onResult || busy} onClick={() => send(help, reason)}>
      {on ? '✓ ' : ''}{label}{sub ? <small>{sub}</small> : null}
    </button>;
  };
  return (
    <section className="hc-card" aria-label="Üleandmiskaart">
      <p className="hc-meta">Üleandmiskaart{author ? ` · koostas ${author}` : ''} · üks eesmärk · loe 30 sekundiga</p>
      <div className="hc-step"><span className="hc-step__n">1 · Mida kontrollid</span>
        <p className="hc-goal">{card.goal?.ruleTitle || card.situation?.expect || card.goal?.correct}</p>
        {card.goal?.correct ? <p className="hc-sub">Õige: „{card.goal.correct}”</p> : null}
      </div>
      {last.said || cardId ? <div className="hc-step"><span className="hc-step__n">2 · Viimati{last.date ? ` (${last.date.slice(8, 10)}.${last.date.slice(5, 7)})` : ''}</span>
        {last.said ? <div className="hc-quote"><FixDiff said={last.said} correct={last.correct} /></div> : null}
        {last.said && last.help ? <p className="hc-sub">Tulemus: {RESULT_LABEL[last.help] || HELP_LABEL[last.help]}.</p> : null}
        {cardId ? <HandoverClip cardId={cardId} {...(clipService !== undefined ? { service: clipService } : {})} /> : null}
      </div> : null}
      <div className="hc-step"><span className="hc-step__n">3 · Uus olukord — ütle seda</span>
        <div className="hc-situ"><p className="hc-situ__say">{card.situation?.prompt}</p>
          {card.situation?.expect ? <p className="hc-sub">Ootad: {card.situation.expect}. Ära ütle seda ette.</p> : null}</div>
      </div>
      <div className="hc-step"><span className="hc-step__n">4 · Kui jääb kinni</span>
        <ol className="hc-hints">{(card.hints || []).filter(Boolean).map((h, i) => <li key={i}><b>{i + 1}</b>{h}</li>)}<li className="is-no"><b>✕</b>{DONT_TEXT}</li></ol>
      </div>
      <div className="hc-step"><span className="hc-step__n">5 · Pärast — üks vajutus</span>
        <div className="hc-marks">
          {tap('self', 'self', '', RESULT_LABEL.self, 'ilma vihjeta')}
          {tap('hint', 'hint', '', RESULT_LABEL.hint, 'vihje 1 või 2')}
          {tap('wrong', 'wrong', '', RESULT_LABEL.wrong, 'ka vihjega mitte')}
        </div>
        <div className="hc-marks hc-marks--two">
          {tap('notHeard', 'na', 'notHeard', NO_RESULT.notHeard, 'ülesanne lahendati teisiti')}
          {tap('noChance', 'na', 'noChance', NO_RESULT.noChance)}
        </div>
        {onResult ? <div className="hc-after">
          <label><input type="checkbox" checked={form.noModel} onChange={(e) => setForm({ ...form, noModel: e.target.checked })} /> näidist enne katset ei olnud</label>
          <label><input type="checkbox" checked={form.newSituation} onChange={(e) => setForm({ ...form, newSituation: e.target.checked })} /> olukord oli uus</label>
          <input aria-label="Mida õpilane ütles (valikuline)" placeholder="Mida ta ütles? (valikuline)" value={form.said} maxLength={300} onChange={(e) => setForm({ ...form, said: e.target.value })} />
          <span className="hc-sub">Linnukesed ja lause lähevad kaasa järgmise vajutusega.</span>
        </div> : null}
        {done ? <p className="hc-saved" role="status">Salvestatud: {resultText(done)}{done.byName ? ` · ${done.byName}` : ''}</p> : null}
        {error ? <p className="hc-error" role="alert">{error}</p> : null}
      </div>
      {onEnough ? <div className="hc-enough"><b>Oli kaart piisav?</b>
        <div>{Object.entries(ENOUGH_LABEL).map(([key, label]) => <button key={key} type="button" aria-pressed={card.enough === key} className={`hc-chip${card.enough === key ? ' is-on' : ''}`} onClick={() => onEnough(key)}>{label}</button>)}</div>
      </div> : null}
    </section>
  );
}
