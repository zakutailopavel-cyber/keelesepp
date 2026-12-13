import { Fragment, useState } from 'react';
import { SpellCheck } from 'lucide-react';
import { Button } from '../../components/ui/index.js';
import { wordDiff } from '../lesson-recording/lessonTimeline.js';
import { useMacRequest } from '../worksheet-studio/editor/useMacRequest.js';
import LevelBars from '../worksheet-studio/editor/LevelBars.jsx';
import FixRule from '../grammar-rules/FixRule.jsx';
import { ruleForFix } from '../grammar-rules/ruleForFix.js';
import { fixLine } from './fixesToErrors.js';
import '../worksheet-studio/worksheetStudio.css';

// the learner's words first (crossed out), then the correction, in every changed stretch
export function fixParts(said, corrected) {
  const out = [];
  let del = [];
  let ins = [];
  const flush = () => { if (del.length) out.push({ type: 'del', text: del.join(' ') }); if (ins.length) out.push({ type: 'ins', text: ins.join(' ') }); del = []; ins = []; };
  for (const w of wordDiff(said, corrected)) {
    if (w.type === 'del') del.push(w.text);
    else if (w.type === 'ins') ins.push(w.text);
    else { flush(); out.push(w); }
  }
  flush();
  return out;
}

const words = (t) => String(t || '').split(/\s+/).filter(Boolean).length;

// The learner's written answers of a worksheet (writing, letters): structured sheets (blocks) and older sheets
// (writing fields, annotations.js). Only texts of at least 5 words.
export function learnerTexts({ worksheetDoc = null, answers = {}, fields = [] } = {}) {
  const out = [];
  for (const b of worksheetDoc?.blocks || []) {
    if (b.type !== 'writing' && b.type !== 'guidedletter') continue;
    const text = String(answers[`${b.id}:text`] || '').trim();
    if (words(text) >= 5) out.push({ id: b.id, label: b.data?.title || 'Kirjalik vastus', text });
  }
  for (const f of fields) if (words(f.text) >= 5 && !out.some((x) => x.id === f.blockId)) out.push({ id: f.blockId, label: f.label, text: f.text });
  return out;
}


// One answer: TartuNLP's corrections per sentence and EKI's levels of the words and forms the learner used — what to
// fix, and what he can already produce. Each correction gets the grammar rule that explains it (ruleForFix.js, the
// teacher may pick another or none). The teacher copies the corrections with their rules into the feedback and, if
// ticked, into the learner's „Minu vead” (`onErrors`), where the same rule card opens under each sentence.
function OneText({ item, level, onFeedback, onErrors }) {
  const { state, run } = useMacRequest('learnerText');
  const r = state.result;
  const [picked, setPicked] = useState({});
  const [toErrors, setToErrors] = useState(true);
  const fixes = (r?.corrections || []).map((c, i) => ({ said: c.said, corrected: c.corrected, ruleId: i in picked ? picked[i] : (ruleForFix(c.said, c.corrected)?.id || '') }));
  const lines = fixes.map((fix) => fixLine(fix, fix.ruleId));
  return (
    <div className="learner-text">
      <div className="learner-text__head"><b>{item.label}</b><small>{words(item.text)} sõna</small>
        <Button variant="secondary" loading={state.phase === 'waiting'} onClick={() => run(item.text, level)}><SpellCheck size={15} aria-hidden="true" /> Analüüsi teksti</Button></div>
      {state.phase === 'waiting' && state.slow ? <p className="form-hint" role="status">Kooli Mac ei vasta veel. Kas see on sees?</p> : null}
      {state.error ? <p className="form-error" role="alert">{state.error}</p> : null}
      {r ? <div className="learner-text__result">
        <p className="form-hint">{r.sentences} lauset · {r.corrections.length ? `${r.corrections.length} parandust (Tartu mudel)` : 'vigu ei leitud (Tartu mudel)'}</p>
        {r.corrections.length ? <ol className="learner-text__fixes">{r.corrections.map((c, i) => (
          <li key={i}>{fixParts(c.said, c.corrected).map((w, k) => <Fragment key={k}>{k ? ' ' : ''}{w.type === 'del' ? <s>{w.text}</s> : w.type === 'ins' ? <ins>{w.text}</ins> : w.text}</Fragment>)}
            <FixRule ruleId={fixes[i].ruleId} onPick={(id) => setPicked((value) => ({ ...value, [i]: id }))} /></li>
        ))}</ol> : null}
        {r.evaluation ? <div className="ws-studio learner-text__eki">
          <LevelBars rows={[['Sõnad', r.evaluation.wordLevels], ['Vormid', r.evaluation.formLevels]]} />
          {r.evaluation.topForms?.some((f) => f.form) ? <p className="form-hint">Kasutab juba: {r.evaluation.topForms.filter((f) => f.form).slice(0, 5).map((f) => `${f.text} — ${f.form} (${f.level})`).join('; ')}</p> : null}
          {r.evaluation.aboveWords?.length ? <p className="form-hint">Sõnad üle taseme {level}: {r.evaluation.aboveWords.map((w) => `${w.text} (${w.level})`).join(', ')}</p> : null}
        </div> : <p className="form-hint">EKI tasemehinnang ei olnud praegu kättesaadav.</p>}
        {lines.length && onFeedback ? <div className="learner-text__send">
          <Button variant="secondary" onClick={() => { onFeedback(lines); if (toErrors && onErrors) onErrors(fixes); }}>Lisa parandused + reeglid tagasisidesse</Button>
          {onErrors ? <label className="learner-text__check"><input type="checkbox" checked={toErrors} onChange={(event) => setToErrors(event.target.checked)} /> ka õpilase „Minu vigadesse”</label> : null}
        </div> : null}
        <p className="form-hint">Kontrolli üle: Tartu mudel ja EKI hinnang on abiks, mitte lõplik otsus.</p>
      </div> : null}
    </div>
  );
}

export default function LearnerTextAnalysis({ texts = [], level = 'A2', onFeedback, onErrors }) {
  if (!texts.length) return null;
  return (
    <section className="learner-texts">
      <h3>Kirjutatud tekstid · Tartu mudel + EKI</h3>
      {texts.map((item) => <OneText key={item.id} item={item} level={level} onFeedback={onFeedback} onErrors={onErrors} />)}
    </section>
  );
}
