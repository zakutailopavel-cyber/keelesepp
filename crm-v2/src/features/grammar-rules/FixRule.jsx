import { BookOpen, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import RuleCard, { SchemeViewer } from './RuleCard.jsx';
import { GRAMMAR_RULES } from './catalogue.js';
import { ruleById } from './rules.js';
import './grammarRules.css';

// The rule of one correction (ruleForFix.js), owner 2026-12-07.
// Teacher (`onPick`): the scheme's thumbnail (tap → full screen), the rule's title and „vali teine” — any catalogue
// rule or none. Learner (no `onPick`): a button with the rule's title that opens the whole rule card under the fix.
export default function FixRule({ ruleId = '', onPick = null }) {
  const rule = ruleById(ruleId);
  const [open, setOpen] = useState(false);
  const [big, setBig] = useState(false);
  if (onPick) {
    return <div className="fix-rule">
      {rule?.scheme ? <button type="button" className="fix-rule__thumb" aria-label={`Skeem suuremaks: ${rule.title}`} onClick={() => setBig(true)}><img src={rule.scheme} alt="" /></button> : null}
      <select className="fix-rule__pick" aria-label="Reegel" value={rule ? rule.id : ''} onChange={(event) => onPick(event.target.value)}>
        <option value="">— reeglit pole —</option>
        {GRAMMAR_RULES.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
      </select>
      {big && rule?.scheme ? <SchemeViewer src={rule.scheme} title={rule.title} onClose={() => setBig(false)} /> : null}
    </div>;
  }
  if (!rule) return null;
  return <div className="fix-rule fix-rule--learner">
    <button type="button" className="fix-rule__open" aria-expanded={open} onClick={() => setOpen((value) => !value)}>
      <BookOpen size={14} aria-hidden="true" /> Reegel: {rule.title} <ChevronDown size={14} aria-hidden="true" className={open ? 'is-open' : ''} />
    </button>
    {open ? <RuleCard rule={rule} inline /> : null}
  </div>;
}
