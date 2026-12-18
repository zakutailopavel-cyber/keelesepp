import { useContext, useEffect, useMemo, useState } from 'react';
import { AuthContext } from '../../app/AuthContext.jsx';
import ErrorHomework from '../lesson-recording/ErrorHomework.jsx';
import FixRule from '../grammar-rules/FixRule.jsx';
import FixDiff from './FixDiff.jsx';
import { addGoal, practiceOf } from './goalPractice.js';
import { ruleForFix } from '../grammar-rules/ruleForFix.js';
import { ruleById } from '../grammar-rules/rules.js';
import { HELP, HELP_LABEL, SKILLS, checkPatch, checkQuestion, dayLesson, goalSheetSource, goalsView, newObservation, stepOf } from './observationModel.js';

// „Eesmärgid” (pedagogy pilot P2–P5, owner 2026-12-16): the teacher's observations and the 1–2 goals for the next
// lessons on top of „Profiil”. Before the lesson: what to check and how (a question in a new situation). After it:
// one tap — alone / with a hint / still wrong / no chance — and the next check date follows (observationModel.js).
// „＋ Tähelepanek” works without a recording. „Koosta tööleht eesmärkidest” = the learner's own sentence + the rule's
// practice (the error-homework sheet); its result shows back here. Staff only; nothing reaches the family.
const SKILL_LABEL = { raakimine: 'Rääkimine', kirjutamine: 'Kirjutamine', lugemine: 'Lugemine', kuulamine: 'Kuulamine', grammatika: 'Grammatika', sonavara: 'Sõnavara' };
const DATE = (v) => { const [, m, d] = String(v || '').slice(0, 10).split('-'); return d ? `${d}.${m}` : ''; };

export function AddForm({ onSave, onCancel }) {
  const [form, setForm] = useState({ skill: 'raakimine', said: '', correct: '', context: '', help: 'self', goal: true, ruleId: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const guessed = useMemo(() => (form.said && form.correct ? ruleForFix(form.said, form.correct)?.id || '' : ''), [form.said, form.correct]);
  const ruleId = form.ruleId === '-' ? '' : form.ruleId || guessed;
  const set = (key) => (event) => setForm((f) => ({ ...f, [key]: event.target.type === 'checkbox' ? event.target.checked : event.target.value }));
  const save = async (event) => {
    event.preventDefault();
    if (!form.said.trim()) { setError('Kirjuta, mida õpilane ütles või kirjutas.'); return; }
    setBusy(true); setError('');
    try { await onSave({ ...form, ruleId, ruleTitle: ruleById(ruleId)?.title || '' }); } catch (err) { setError(err?.message || 'Ei õnnestunud salvestada.'); setBusy(false); }
  };
  return (
    <form className="pf-obs-form" onSubmit={save} aria-label="Uus tähelepanek">
      <label>Osaoskus<select value={form.skill} onChange={set('skill')}>{SKILLS.map((s) => <option key={s} value={s}>{SKILL_LABEL[s]}</option>)}</select></label>
      <label>Õpilane ütles / kirjutas<input value={form.said} maxLength={300} onChange={set('said')} placeholder="Ma tahan ostma uue telefoni." /></label>
      <label>Õige<input value={form.correct} maxLength={300} onChange={set('correct')} placeholder="Ma tahan osta uue telefoni." /></label>
      <div className="pf-obs-form__rule"><span>Reegel</span><FixRule ruleId={ruleId} onPick={(id) => setForm((f) => ({ ...f, ruleId: id || '-' }))} /></div>
      <label>Olukord (valikuline)<input value={form.context} maxLength={300} onChange={set('context')} placeholder="Vaba kõne ostlemisest" /></label>
      <fieldset><legend>Kuidas läks</legend>{HELP.filter((h) => h !== 'na').map((h) => (
        <label key={h} className="pf-obs-radio"><input type="radio" name="obs-help" value={h} checked={form.help === h} onChange={set('help')} />{HELP_LABEL[h]}</label>
      ))}</fieldset>
      <label className="pf-obs-radio"><input type="checkbox" checked={form.goal} onChange={set('goal')} />Eesmärk järgmisteks tundideks</label>
      {error ? <p className="pf-obs-error" role="alert">{error}</p> : null}
      <div className="pf-obs-actions"><button type="submit" className="pf-obs-btn is-main" disabled={busy}>Salvesta</button><button type="button" className="pf-obs-btn" onClick={onCancel}>Loobu</button></div>
    </form>
  );
}

// the pilot's two conditions of a delayed check, ticked by the teacher after the attempt (Astra 2026-12-18)
export function ConditionTicks({ value, onChange }) {
  return (
    <div className="pf-goal__ticks">
      <label><input type="checkbox" checked={value.noModel} onChange={(e) => onChange({ ...value, noModel: e.target.checked })} /> näidist enne katset ei olnud</label>
      <label><input type="checkbox" checked={value.newSituation} onChange={(e) => onChange({ ...value, newSituation: e.target.checked })} /> olukord oli uus</label>
    </div>
  );
}

function Goal({ o, due, sheets, words = [], onCheck, onDrop, onRemove }) {
  const [busy, setBusy] = useState('');
  const [cond, setCond] = useState({ noModel: false, newSituation: false });
  const step = stepOf(o);
  const practice = o.goal ? practiceOf(o, words) : null;
  const run = async (key, action) => { setBusy(key); try { await action(); } finally { setBusy(''); } };
  const results = sheets.filter((a) => (o.sheetIds || []).includes(a.id));
  return (
    <li className={`pf-goal${due ? ' is-due' : ''}`}>
      <div className="pf-goal__head">
        <span className="pf-chip">{SKILL_LABEL[o.skill] || 'Rääkimine'}</span>
        {due ? <span className="pf-chip is-due">Täna kontrolli</span> : o.nextCheck ? <span className="pf-chip">Kontroll {DATE(o.nextCheck)}</span> : null}
        <span className={`pf-step is-${step.key}`}>{step.text}</span>
      </div>
      <div className="pf-ex"><FixDiff said={o.said} correct={o.correct} /></div>
      {o.ruleId ? <FixRule ruleId={o.ruleId} /> : null}
      {o.context ? <p className="pf-goal__ctx">{o.context}</p> : null}
      <p className="pf-goal__q"><b>Kontrolli uues olukorras:</b> {checkQuestion(o)}</p>
      {results.map((a) => <p key={a.id} className="pf-goal__ctx">Tööleht: {a.status === 'done' ? `${Number.isFinite(a.score?.pct) ? `${a.score.pct} %` : 'tehtud'}` : 'ootab'}</p>)}
      {practice ? <p className="pf-goal__ctx">Harjutas: {practice.reviews ? `${practice.reviews} korda${practice.reviewedAt ? `, viimati ${DATE(practice.reviewedAt)}` : ''}` : 'lause on Harjutas, veel tegemata'} · suuline kontroll otsustab</p> : null}
      {(o.checks || []).length ? <p className="pf-goal__ctx">Varem: {o.checks.slice(-4).map((c) => `${DATE(c.at)} ${HELP_LABEL[c.result] || ''}`).join(' · ')}</p> : null}
      <div className="pf-goal__checks" role="group" aria-label={`Tunni tulemus: ${o.said}`}>
        <span>Pärast tundi:</span>
        {HELP.map((h) => <button key={h} type="button" className={`pf-obs-btn is-${h}`} disabled={Boolean(busy)} onClick={() => run(h, () => onCheck(o, h, cond))}>{HELP_LABEL[h]}</button>)}
      </div>
      {due ? <ConditionTicks value={cond} onChange={setCond} /> : null}
      <div className="pf-goal__more">
        {o.goal ? <button type="button" className="pf-link" onClick={() => run('drop', () => onDrop(o))}>Pole enam eesmärk</button> : null}
        <button type="button" className="pf-link" onClick={() => run('rm', () => onRemove(o))}>Kustuta</button>
      </div>
    </li>
  );
}

export default function GoalsBlock({ studentId, studentName = '', service, assignments = [], words = [], wordsService = null, now: nowProp }) {
  const user = useContext(AuthContext)?.user || null;
  const [mountedAt] = useState(() => Date.now());
  const now = nowProp ?? mountedAt;
  const [list, setList] = useState([]);
  const [failed, setFailed] = useState(false);
  const [adding, setAdding] = useState(false);
  const [showAll, setShowAll] = useState(false);
  useEffect(() => {
    if (!studentId || !service) return undefined;
    try { return service.subscribeForStudent(studentId, setList, () => setFailed(true)); } catch { Promise.resolve().then(() => setFailed(true)); return undefined; }
  }, [service, studentId]);
  const view = useMemo(() => goalsView(list, { now }), [list, now]);
  const source = useMemo(() => {
    const goals = [...view.goals, ...view.moreGoals];
    const g = goalSheetSource(goals);
    return g.errors.length ? { ...g, recording: { id: `goals_${studentId}_${new Date(now).toISOString().slice(0, 10)}`, studentId, studentName, language: 'et', startedAt: new Date(now).toISOString() } } : null;
  }, [view, studentId, studentName, now]);
  if (!service || failed) return null;

  const add = async (form) => { await addGoal(service, newObservation({ ...form, studentId, user: user || {}, now }), { user: user || {}, ...(wordsService ? { wordsService } : {}) }); setAdding(false); };
  const check = (o, result, conditions = null) => { const at = nowProp ?? Date.now(); return service.update(o.id, checkPatch(o, result, { user: user || {}, now: at, lesson: dayLesson(at), conditions })); };
  const drop = (o) => service.update(o.id, { goal: false, updatedAt: new Date(now).toISOString() });
  const remove = (o) => (window.confirm?.('Kustutan selle tähelepaneku?') === false ? null : service.remove(o.id));
  const sent = (result) => Promise.all((source?.ids || []).map((id) => {
    const o = list.find((x) => x.id === id);
    return o ? service.update(id, { sheetIds: [...(o.sheetIds || []), result.assignmentId].slice(-20), updatedAt: new Date().toISOString() }) : null;
  }));
  const goals = showAll ? [...view.goals, ...view.moreGoals] : view.goals;
  const dueOther = view.due.filter((o) => !o.goal);

  return (
    <section className="pf-goals" aria-label="Eesmärgid">
      <div className="pf-goals__head">
        <h3>Eesmärgid järgmiseks tunniks</h3>
        <button type="button" className="pf-obs-btn is-main" onClick={() => setAdding((v) => !v)}>＋ Tähelepanek</button>
      </div>
      {adding ? <AddForm onSave={add} onCancel={() => setAdding(false)} /> : null}
      {goals.length ? <ul className="pf-goal-list">{goals.map((o) => <Goal key={o.id} o={o} due={view.isDue(o)} sheets={assignments} words={words} onCheck={check} onDrop={drop} onRemove={remove} />)}</ul>
        : !adding ? <p className="pf-goals__empty">Eesmärki pole. Vali osaoskuse lehelt viga („＋ Eesmärgiks”) või lisa tähelepanek tunnist.</p> : null}
      {view.moreGoals.length ? <button type="button" className="pf-link" onClick={() => setShowAll((v) => !v)}>{showAll ? 'Näita vähem' : `Veel ${view.moreGoals.length} eesmärki`}</button> : null}
      {dueOther.length ? <p className="pf-goals__empty">Kontrollida ka: {dueOther.map((o) => o.correct || o.said).slice(0, 3).join(' · ')}</p> : null}
      {source ? <div className="pf-compose"><ErrorHomework analysis={{ errors: source.errors }} recording={source.recording} label="Koosta tööleht eesmärkidest" onSent={sent} /></div> : null}
      {view.mastered.length ? <details className="pf-fold"><summary>Omandatud ({view.mastered.length})</summary>
        <ul className="pf-goal-list">{view.mastered.map((o) => <li key={o.id} className="pf-goal is-done"><div className="pf-ex"><b>{o.correct || o.said}</b></div>{o.ruleTitle ? <p className="pf-goal__ctx">{o.ruleTitle}</p> : null}</li>)}</ul>
      </details> : null}
      {view.notes.length ? <details className="pf-fold"><summary>Muud tähelepanekud ({view.notes.length})</summary>
        <ul className="pf-goal-list">{view.notes.map((o) => <Goal key={o.id} o={o} due={view.isDue(o)} sheets={assignments} words={words} onCheck={check} onDrop={drop} onRemove={remove} />)}</ul>
      </details> : null}
    </section>
  );
}
