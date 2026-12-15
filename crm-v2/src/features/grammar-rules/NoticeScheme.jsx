import { Maximize2 } from 'lucide-react';
import { useState } from 'react';
import { SchemeViewer } from './RuleCard.jsx';
import { GRAMMAR_RULES } from './catalogue.js';
import { autoSchemeRule, schemeRuleForNotice } from './sheetScheme.js';

/**
 * The small „Skeem” card of a worksheet's rule box (sheetScheme.js): the thumbnail of the rule's scheme, a tap opens it
 * on the whole screen — the same viewer as the rule card on the board. On paper (`print`) only the small picture and its
 * name. Draws nothing when `rule` is null.
 */
export function NoticeScheme({ rule, print = false }) {
  const [zoom, setZoom] = useState(false);
  if (!rule?.scheme) return null;
  const body = <>
    <span className="ws-scheme__label">Skeem</span>
    <span className="ws-scheme__pic">
      <img src={rule.scheme} alt={`Skeem: ${rule.title}`} loading={print ? 'eager' : 'lazy'} />
      {print ? null : <span className="ws-scheme__zoom" aria-hidden="true"><Maximize2 size={12} /></span>}
    </span>
    <span className="ws-scheme__text">
      <strong>{rule.title}</strong>
      {print ? null : <em>Puuduta — suurem · нажми — крупнее</em>}
    </span>
  </>;
  if (print) return <figure className="ws-scheme is-print" data-scheme={rule.id}>{body}</figure>;
  return <>
    <button type="button" className="ws-scheme" data-scheme={rule.id} aria-label={`Ava skeem suurelt: ${rule.title}`} onClick={() => setZoom(true)}>{body}</button>
    {zoom ? <SchemeViewer src={rule.scheme} title={rule.title} onClose={() => setZoom(false)} /> : null}
  </>;
}

const SCHEME_RULES = GRAMMAR_RULES.filter((rule) => rule.scheme);

/** The editor's „Skeem” field of a „Märka!” block: automatic (default), hidden (`schemeOff`) or a rule chosen by hand (`schemeRule`). */
export function SchemeField({ data, set, level = '' }) {
  const auto = autoSchemeRule(data, { level });
  const value = data.schemeOff ? 'off' : data.schemeRule || '';
  const shown = schemeRuleForNotice(data, { level });
  return <label className="ed-field">
    <span className="ed-label">Skeem (grammatikareegli pilt kasti kõrval)</span>
    <select className="ed-input" aria-label="Skeem" value={value}
      onChange={(event) => { const next = event.target.value; set({ schemeOff: next === 'off', schemeRule: next && next !== 'off' ? next : '' }); }}>
      <option value="">{auto ? `Automaatne: ${auto.title}` : 'Automaatne: sobivat skeemi ei leitud'}</option>
      <option value="off">Ära näita skeemi</option>
      {SCHEME_RULES.map((rule) => <option key={rule.id} value={rule.id}>{rule.title} ({rule.levels.filter((item) => item !== 'kool').join(', ') || 'kool'})</option>)}
    </select>
    {shown ? <img className="ed-scheme-thumb" src={shown.scheme} alt={`Skeem: ${shown.title}`} /> : null}
  </label>;
}
