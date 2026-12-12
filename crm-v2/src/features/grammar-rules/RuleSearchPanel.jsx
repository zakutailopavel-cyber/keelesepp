import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Plus, Search, X } from 'lucide-react';
import { MAX_RULE_TEXT, MAX_RULE_TITLE } from './rules.js';
import { ownRuleRef, ownRules, ownRuleTemplate, searchEverything } from './ruleSearch.js';
import './grammarRules.css';

/**
 * „📘 Reegel” on the Live board (teacher): one search over the grammar catalogue, the verbs of „Mis mõjutab?” and
 * „Minu reeglid”; one click puts the rule on the board next to the task (`onPlace({ rule, gov })`, StudentBoard).
 * `templates` is worksheetTemplatesService (list / create): „Minu reeglid” are the teacher's own „Märka!” block templates.
 * `target`: the task's first words, shown so the teacher knows where the rule goes.
 */
export default function RuleSearchPanel({ user = null, templates = null, target = '', placing = false, onPlace, onClose }) {
  const [query, setQuery] = useState('');
  const [mine, setMine] = useState([]);
  const [form, setForm] = useState(null);
  const [keep, setKeep] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const input = useRef(null);
  useEffect(() => { input.current?.focus?.(); }, []);
  useEffect(() => {
    if (!templates?.list || !user?.uid) return undefined;
    let alive = true;
    templates.list().then((list) => { if (alive) setMine(ownRules(list, user.uid)); }).catch(() => { if (alive) setError('„Minu reeglid” ei avanenud. Kataloogi reeglid töötavad.'); });
    return () => { alive = false; };
  }, [templates, user?.uid]);
  const found = useMemo(() => searchEverything(query, { own: mine }), [query, mine]);
  const nothing = !found.own.length && !found.rules.length && !found.verbs.length;
  const place = (value) => { if (!placing && !busy) onPlace?.(value); };

  const saveOwn = async () => {
    setError('');
    let record;
    try { record = ownRuleTemplate(form); } catch (nextError) { setError(nextError.message); return; }
    const item = { title: record.title, text: record.block.data.lines };
    if (keep && templates?.create) {
      setBusy(true);
      try {
        const created = await templates.create({ title: record.title, block: record.block, user });
        setMine((list) => [{ templateId: created.id, ...item }, ...list]);
      } catch {
        setError('Reegel läheb tahvlile, aga „Minu reeglid” alla seda salvestada ei õnnestunud.');
      } finally { setBusy(false); }
    }
    setForm(null);
    onPlace?.({ rule: ownRuleRef(item), gov: null });
  };

  return <aside className="gr-panel" aria-label="Reegel tahvlile">
    <div className="gr-panel__head">
      <strong><BookOpen size={16} aria-hidden="true" /> Reegel tahvlile</strong>
      <button type="button" className="gr-panel__close" aria-label="Sulge reeglid" onClick={onClose}><X size={18} /></button>
    </div>
    {target ? <p className="gr-panel__target">Läheb ülesande juurde: <b>{target}</b></p> : <p className="gr-panel__target">Läheb tahvli nähtava osa keskele.</p>}
    {form ? <div className="gr-panel__form" role="group" aria-label="Uus oma reegel">
      <input aria-label="Reegli pealkiri" placeholder="Pealkiri, nt Kellaajad" maxLength={MAX_RULE_TITLE} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
      <textarea aria-label="Reegli tekst" placeholder="Reegel lühidalt, näitega…" maxLength={MAX_RULE_TEXT} rows={5} value={form.text} onChange={(event) => setForm({ ...form, text: event.target.value })} />
      <label className="gr-panel__keep"><input type="checkbox" checked={keep} onChange={(event) => setKeep(event.target.checked)} /> Salvesta „Minu reeglid” alla (ka konstruktori mallides)</label>
      <div className="gr-panel__actions">
        <button type="button" className="gr-panel__ghost" onClick={() => { setForm(null); setError(''); }}>Tagasi</button>
        <button type="button" className="gr-panel__primary" disabled={busy || placing} onClick={saveOwn}>{busy ? 'Salvestan…' : 'Lisa tahvlile'}</button>
      </div>
    </div> : <>
      <label className="gr-search"><Search size={14} aria-hidden="true" />
        <input ref={input} type="search" aria-label="Otsi reeglit" placeholder="osastav, -nud, mitmus, külastama…" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>
      <div className="gr-panel__results">
        {found.own.length ? <section aria-label="Minu reeglid">
          <h4>Minu reeglid</h4>
          <ul className="gr-panel__list">{found.own.map((item) => <li key={item.templateId}>
            <button type="button" onClick={() => place({ rule: ownRuleRef(item), gov: null })}>
              <span className="gr-panel__title">{item.title}</span><span className="gr-chip gr-chip--own">Minu</span>
              <span className="gr-panel__text">{item.text.split('\n')[0]}</span>
            </button>
          </li>)}</ul>
        </section> : null}
        {found.verbs.length ? <section aria-label="Mis mõjutab?">
          <h4>Mis mõjutab?</h4>
          <ul className="gr-panel__list">{found.verbs.map((row) => <li key={`${row.verb}-${row.question}-${row.case}`}>
            <button type="button" onClick={() => place({ rule: row.rule, gov: row.gov })}>
              <span className="gr-panel__title"><b>{row.verb}</b> + {row.question} → {row.case}</span>
              <span className="gr-panel__text">{row.example ? `${row.example} · ` : ''}{row.rule.title}</span>
            </button>
          </li>)}</ul>
        </section> : null}
        {found.rules.length ? <section aria-label="Reeglid">
          <h4>{query.trim() ? 'Reeglid' : 'Kõik reeglid'}</h4>
          <ul className="gr-panel__list">{found.rules.map((rule) => <li key={rule.id}>
            <button type="button" onClick={() => place({ rule: { id: rule.id, title: rule.title }, gov: null })}>
              <span className="gr-panel__title">{rule.title}</span>
              <span className="gr-panel__levels">{rule.levels.map((level) => <span key={level} className="gr-chip">{level === 'kool' ? 'Kool' : level}</span>)}</span>
              <span className="gr-panel__text">{String(rule.text || '').split('\n')[0]}</span>
            </button>
          </li>)}</ul>
        </section> : null}
        {nothing ? <p className="gr-panel__empty">Sellist reeglit ei leidnud. Kirjuta oma reegel.</p> : null}
      </div>
      <button type="button" className="gr-panel__add" onClick={() => setForm({ title: query.trim().slice(0, MAX_RULE_TITLE), text: '' })}><Plus size={14} aria-hidden="true" /> Uus oma reegel</button>
    </>}
    {error ? <p className="form-error" role="alert">{error}</p> : null}
  </aside>;
}
