import { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../../app/AuthContext.jsx';
import { handoverCardsService } from '../../services/firebase/handoverCards.js';
import { learnerObservationsService } from '../../services/firebase/learnerObservations.js';
import HandoverCardView from './HandoverCardView.jsx';
import { cardIdFor, cardState, draftCard, handoverCheckPatch, lastAttempt, missing, needsSync, pickGoal, resultText, substituteLessons } from './handoverCard.js';
import { checkQuestion, goalsView } from './observationModel.js';
import './handover.css';

// „Üleandmiskaart” on „Profiil” (mockup 1, owner OK 2026-12-18): for every upcoming substitute lesson of the learner
// the system drafts a card from the goal that is due first; the admin or the card's teacher edits one field and
// confirms — only then the substitute sees it. A result the substitute tapped goes back to the goal as a check
// (handoverCheckPatch) the next time this block opens. Staff only; the learner and the family never see it.
const short = (date) => (date ? `${date.slice(8, 10)}.${date.slice(5, 7)}` : '');

function Editor({ draft, goals, onSave, onCancel }) {
  const [card, setCard] = useState(draft);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const set = (patch) => setCard((c) => ({ ...c, ...patch }));
  const pick = (id) => {
    const goal = goals.find((g) => g.id === id);
    if (!goal) return;
    const fresh = draftCard({ goal, lesson: { scheduleId: card.scheduleId, date: card.date, teacherUid: card.forTeacherUid, teacher: card.forTeacherName }, studentId: card.studentId });
    set({ observationId: goal.id, goal: fresh.goal, last: lastAttempt(goal), hints: fresh.hints, situation: { prompt: checkQuestion(goal), expect: fresh.situation.expect } });
  };
  const save = async (status) => {
    const problem = status === 'confirmed' ? missing(card) : '';
    if (problem) { setError(problem); return; }
    setBusy(status); setError('');
    try { await onSave({ ...card, status }); } catch { setError('Ei õnnestunud salvestada.'); } finally { setBusy(''); }
  };
  return (
    <div className="hc-editor">
      <label>Eesmärk
        <select value={card.observationId} onChange={(e) => pick(e.target.value)}>
          {!card.observationId ? <option value="">— vali —</option> : null}
          {goals.map((g) => <option key={g.id} value={g.id}>{g.ruleTitle || g.correct || g.said}</option>)}
        </select>
      </label>
      {card.last?.said ? <p className="hc-sub">Viimane katse {short(card.last.date)}: „{card.last.said}” → „{card.last.correct}”</p> : null}
      <label>Vihje 1<input value={card.hints?.[0] || ''} maxLength={300} onChange={(e) => set({ hints: [e.target.value, card.hints?.[1] || ''] })} /></label>
      <label>Vihje 2<input value={card.hints?.[1] || ''} maxLength={300} onChange={(e) => set({ hints: [card.hints?.[0] || '', e.target.value] })} /></label>
      <label>Uus olukord — mida asendaja ütleb (teine teema kui tunnis)
        <textarea rows={2} value={card.situation?.prompt || ''} maxLength={300} onChange={(e) => set({ situation: { ...card.situation, prompt: e.target.value } })} /></label>
      <label>Mida ootame
        <input value={card.situation?.expect || ''} maxLength={300} onChange={(e) => set({ situation: { ...card.situation, expect: e.target.value } })} /></label>
      <p className="hc-sub">Kirjuta ainult ülesanne. Asendaja ei näe taset, salvestisi ega teisi eesmärke.</p>
      {error ? <p className="hc-error" role="alert">{error}</p> : null}
      <div className="hc-actions">
        <button type="button" className="hc-btn" onClick={() => setPreview((v) => !v)}>{preview ? 'Peida eelvaade' : 'Vaata, nagu asendaja näeb'}</button>
        <button type="button" className="hc-btn" disabled={Boolean(busy)} onClick={() => save('draft')}>Salvesta mustand</button>
        <button type="button" className="hc-btn is-main" disabled={Boolean(busy)} onClick={() => save('confirmed')}>Kinnita kaart</button>
        <button type="button" className="hc-btn is-quiet" onClick={onCancel}>Loobu</button>
      </div>
      {preview ? <HandoverCardView card={card} cardId={card.id || ''} /> : null}
    </div>
  );
}

export default function HandoverBlock({ studentId, occurrences = [], service = handoverCardsService, observationsService = learnerObservationsService, now: nowProp }) {
  const user = useContext(AuthContext)?.user || null;
  const [mountedAt] = useState(() => Date.now());
  const now = nowProp ?? mountedAt;
  const today = new Date(now).toISOString().slice(0, 10);
  const lessons = useMemo(() => substituteLessons(occurrences, { today }), [occurrences, today]);
  const [cards, setCards] = useState(null);
  const [obs, setObs] = useState(null);
  const [open, setOpen] = useState('');
  useEffect(() => {
    if (!studentId || !service) return undefined;
    let live = true;
    Promise.resolve().then(() => service.listForStudent(studentId)).then((list) => { if (live) setCards(list || []); }).catch(() => { if (live) setCards([]); });
    return () => { live = false; };
  }, [service, studentId]);
  useEffect(() => {
    if (!studentId || !observationsService) return undefined;
    try { return observationsService.subscribeForStudent(studentId, setObs, () => setObs([])); } catch { return undefined; }
  }, [observationsService, studentId]);
  // the substitute's result → the goal (once; the check keeps the substitute's own time and name)
  useEffect(() => {
    if (!cards || !obs) return;
    cards.filter(needsSync).forEach(async (card) => {
      const goal = obs.find((o) => o.id === card.observationId);
      const patch = goal ? handoverCheckPatch(goal, card) : null;
      try {
        if (patch) await observationsService.update(goal.id, patch);
        const syncedAt = new Date().toISOString();
        await service.update(card.id, { syncedAt });
        setCards((list) => list.map((c) => (c.id === card.id ? { ...c, syncedAt } : c)));
      } catch { /* the next open tries again */ }
    });
  }, [cards, obs, observationsService, service]);

  const goals = useMemo(() => { const v = goalsView(obs || []); return [...v.goals, ...v.moreGoals]; }, [obs]);
  const byId = new Map((cards || []).map((c) => [c.id, c]));
  const done = (cards || []).filter((c) => c.result && c.date >= new Date(now - 14 * 86400000).toISOString().slice(0, 10) && !lessons.some((l) => cardIdFor(l.scheduleId, l.date) === c.id));
  if (!studentId || (!lessons.length && !done.length)) return null;

  const save = async (card) => {
    const id = cardIdFor(card.scheduleId, card.date);
    const value = { ...card, updatedAt: new Date().toISOString() };
    await service.save(id, value);
    setCards((list) => [...(list || []).filter((c) => c.id !== id), { ...value, id }]);
    setOpen('');
  };
  return (
    <section className="hc-block" aria-label="Üleandmiskaart">
      <div className="hc-block__head"><h2>Üleandmiskaart</h2><span className="hc-sub">asendustunniks: üks eesmärk, vihjed ja uus olukord · asendaja näeb ainult kinnitatud kaarti</span></div>
      {lessons.map((lesson) => {
        const id = cardIdFor(lesson.scheduleId, lesson.date);
        const card = byId.get(id) || null;
        const state = cardState(card);
        return (
          <div key={id} className="hc-row">
            <div className="hc-row__line">
              <span>Asendus {short(lesson.date)}{lesson.time ? ` kell ${lesson.time}` : ''} · {lesson.teacher || 'õpetaja määramata'}</span>
              <span className={`hc-state is-${state.key}`}>{state.text}</span>
              {cards ? <button type="button" className="hc-btn" onClick={() => setOpen(open === id ? '' : id)}>{card ? 'Muuda' : 'Koosta'}</button> : null}
            </div>
            {open === id ? <Editor goals={goals} onCancel={() => setOpen('')} onSave={save}
              draft={card || draftCard({ goal: pickGoal(obs || []), lesson, studentId, user: user || {}, now })} /> : null}
            {open === id && !goals.length ? <p className="hc-sub">Avatud eesmärke pole: lisa enne eesmärk („＋ Tähelepanek” või osaoskuse lehelt).</p> : null}
          </div>
        );
      })}
      {done.map((c) => <p key={c.id} className="hc-sub hc-done">Asendus {short(c.date)} · {c.forTeacherName}: <b>{resultText(c.result)}</b>{c.enough ? ` · kaart: ${c.enough === 'yes' ? 'piisas' : c.enough === 'asked' ? 'küsis kolleegilt' : 'jäi segaseks'}` : ''}</p>)}
    </section>
  );
}
