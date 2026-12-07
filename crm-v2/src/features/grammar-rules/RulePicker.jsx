import { ImagePlus, Plus, Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CASE_NAMES, MAX_GOV_FIELD, MAX_RULE_TEXT, MAX_RULE_TITLE, OWN_RULE_ID, questionForCase, ruleById, searchRules, suggestVerbs } from './rules.js';
import './grammarRules.css';

/**
 * The bookmark's „Reegel” tab: a searchable list of the grammar rules (title, keywords, endings like „-nud”), one is
 * picked; „Mis mõjutab?” — verb → question → case (a verb from the list fills the question and the case); „+ Oma reegel”
 * — the teacher's own rule (title, text, optional picture), kept on the bookmark itself.
 * Controlled: `rule` ({ id, title } or the own rule), `gov` ({ verb, question, case }), `onChange({ rule, gov })`.
 */
export default function RulePicker({ rule = null, gov = null, onChange, uploadImage = null }) {
  const [query, setQuery] = useState('');
  const [verbOpen, setVerbOpen] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const own = rule?.id === OWN_RULE_ID;
  const list = useMemo(() => searchRules(query), [query]);
  const g = { verb: gov?.verb || '', question: gov?.question || '', case: gov?.case || '' };
  const setRule = (next) => onChange?.({ rule: next, gov });
  const setGov = (patch) => onChange?.({ rule, gov: { ...g, ...patch } });
  const verbs = verbOpen ? suggestVerbs(g.verb) : [];
  const pickImage = async (file) => {
    if (!file || !uploadImage) return;
    setUploading(true); setUploadError('');
    try {
      const uploaded = await uploadImage(file);
      setRule({ ...rule, image: uploaded.url });
    } catch (error) {
      setUploadError(error?.message || 'Pilti ei saanud lisada.');
    } finally { setUploading(false); }
  };

  return <div className="gr-picker">
    {own ? <div className="gr-own" role="group" aria-label="Oma reegel">
      <input aria-label="Reegli pealkiri" placeholder="Reegli pealkiri" maxLength={MAX_RULE_TITLE} value={rule.title || ''} onChange={(event) => setRule({ ...rule, title: event.target.value })} />
      <textarea aria-label="Reegli tekst" placeholder="Reegel lühidalt, näitega…" maxLength={MAX_RULE_TEXT} rows={4} value={rule.text || ''} onChange={(event) => setRule({ ...rule, text: event.target.value })} />
      <div className="gr-own__row">
        {rule.image ? <span className="gr-own__image"><img src={rule.image} alt="" /><button type="button" aria-label="Eemalda pilt" onClick={() => setRule({ ...rule, image: '' })}><X size={12} /></button></span> : null}
        {uploadImage && !rule.image ? <label className="gr-own__upload"><ImagePlus size={14} aria-hidden="true" /> {uploading ? 'Laadin…' : 'Lisa skeem / pilt'}
          <input type="file" accept="image/*" hidden disabled={uploading} onChange={(event) => { pickImage(event.target.files?.[0]); event.target.value = ''; }} /></label> : null}
        <button type="button" className="gr-own__back" onClick={() => setRule(null)}>Vali kataloogist</button>
      </div>
      {uploadError ? <p className="form-error" role="alert">{uploadError}</p> : null}
    </div> : <>
      <label className="gr-search"><Search size={14} aria-hidden="true" />
        <input type="search" aria-label="Otsi reeglit" placeholder="Otsi: mitmuse omastav, -nud, osastav…" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <ul className="gr-list" role="listbox" aria-label="Reeglid">
        {list.map((item) => {
          const active = rule?.id === item.id;
          return <li key={item.id} role="option" aria-selected={active} className={active ? 'is-active' : ''} onClick={() => setRule({ id: item.id, title: item.title })}
            tabIndex={0} onKeyDown={(event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); setRule({ id: item.id, title: item.title }); } }}>
            {item.scheme ? <img className="gr-list__thumb" src={item.scheme} alt="" loading="lazy" /> : <span className="gr-list__thumb gr-list__thumb--none" aria-hidden="true">Aa</span>}
            <span className="gr-list__title">{item.title}</span>
            <span className="gr-list__levels">{item.levels.map((level) => <span key={level} className="gr-chip">{level === 'kool' ? 'Kool' : level}</span>)}</span>
          </li>;
        })}
        {!list.length ? <li className="gr-list__empty" aria-disabled="true">Sellist reeglit ei leidnud. Lisa oma reegel.</li> : null}
      </ul>
      <button type="button" className="gr-own__add" onClick={() => setRule({ id: OWN_RULE_ID, title: query.trim().slice(0, MAX_RULE_TITLE), text: '' })}><Plus size={14} aria-hidden="true" /> Oma reegel</button>
    </>}
    <div className="gr-govrow" role="group" aria-label="Mis mõjutab?">
      <span className="gr-govrow__label">Mis mõjutab?</span>
      <span className="gr-govrow__verb">
        <input aria-label="Tegusõna" placeholder="tegusõna" maxLength={MAX_GOV_FIELD} value={g.verb}
          onFocus={() => setVerbOpen(true)} onBlur={() => globalThis.setTimeout(() => setVerbOpen(false), 150)}
          onChange={(event) => { setVerbOpen(true); setGov({ verb: event.target.value }); }} />
        {verbs.length ? <ul className="gr-verbs" role="listbox" aria-label="Tegusõnad">
          {verbs.map((row) => <li key={`${row.verb}-${row.question}`} role="option" aria-selected="false"
            onPointerDown={(event) => event.preventDefault()} onMouseDown={(event) => event.preventDefault()}
            onClick={() => { setGov({ verb: row.verb, question: row.question, case: row.case }); setVerbOpen(false); }}>
            <b>{row.verb}</b> + {row.question} <small>{row.case}</small>
          </li>)}
        </ul> : null}
      </span>
      <span aria-hidden="true">+</span>
      <input aria-label="Küsimus" placeholder="küsimus" maxLength={MAX_GOV_FIELD} value={g.question} onChange={(event) => setGov({ question: event.target.value })} />
      <span aria-hidden="true">→</span>
      <select aria-label="Kääne" value={g.case} onChange={(event) => setGov({ case: event.target.value, ...(g.question ? {} : { question: questionForCase(event.target.value) }) })}>
        <option value="">kääne</option>
        {CASE_NAMES.map((name) => <option key={name} value={name}>{name}</option>)}
        {g.case && !CASE_NAMES.includes(g.case) ? <option value={g.case}>{g.case}</option> : null}
      </select>
    </div>
    {rule && !own && ruleById(rule.id) ? <p className="gr-picked">Valitud: <b>{rule.title}</b></p> : null}
  </div>;
}
