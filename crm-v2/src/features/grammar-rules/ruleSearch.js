// „📘 Reegel” on the Live board (owner 2026-12-12, mock-up C): one search over everything a teacher may want to show —
// the grammar catalogue (catalogue.js: every grammarIndex.js topic A2–C1 + school grammar), the verbs of „Mis mõjutab?”
// (REKTSIOON: külastama + mida? → osastav) and the teacher's own saved rules („Minu reeglid”).
//
// „Minu reeglid” live in the existing worksheet block templates (`worksheetBlockTemplates`, firestore.rules unchanged):
// a rule is saved as a „Märka!” (`notice`) block marked `ownRule: true` — so the same rule is also a ready block in the
// worksheet constructor's „Mallid”. Templates are shared with all staff; „Minu reeglid” lists only one's own.
import { MAX_RULE_TEXT, MAX_RULE_TITLE, OWN_RULE_ID, searchRules, suggestVerbs } from './rules.js';

const fold = (value) => String(value || '').toLowerCase().normalize('NFC').trim();
const line = (value, size) => String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, size);
const textOf = (value) => String(value ?? '').replace(/\r\n/g, '\n').trim().slice(0, MAX_RULE_TEXT);

/** The block template a teacher's own rule is saved as (worksheetTemplatesService.create({ title, block })). */
export function ownRuleTemplate({ title = '', text = '' } = {}) {
  const name = line(title, MAX_RULE_TITLE);
  const body = textOf(text);
  if (!name) throw new Error('Anna reeglile pealkiri.');
  if (!body) throw new Error('Kirjuta reegel lühidalt lahti.');
  return { title: name, block: { type: 'notice', data: { title: name, lines: body, ownRule: true } } };
}

/** The teacher's own rules among the block templates, newest first (as the service lists them). */
export function ownRules(templates = [], uid = '') {
  return (Array.isArray(templates) ? templates : [])
    .filter((item) => item?.ownerUid && item.ownerUid === uid && item.block?.type === 'notice' && item.block?.data?.ownRule === true)
    .map((item) => ({ templateId: item.id, title: line(item.block.data.title || item.title, MAX_RULE_TITLE) || 'Reegel', text: textOf(item.block.data.lines) }))
    .filter((item) => item.text);
}

/** A rule of „Minu reeglid” as the bookmark's `rule` ref (the text travels with the bookmark, as a „+ Oma reegel”). */
export const ownRuleRef = (item) => ({ id: OWN_RULE_ID, title: item.title, text: item.text });

// a case's catalogue rule (the verb row „külastama + mida? → osastav” opens the rule of the partitive)
const ruleForCase = (kase) => {
  const name = fold(kase).split(/[\s+]/)[0];
  return name ? searchRules(name).find((rule) => rule.keywords.some((key) => fold(key) === name) || fold(rule.title).includes(name)) || null : null;
};

/**
 * One search: `{ own, rules, verbs }`. Each list is best first; `verbs` rows carry the rule they open (`rule`) and the
 * „Mis mõjutab?” fields (`gov`). An empty query lists the teacher's rules and the whole catalogue, no verbs.
 */
export function searchEverything(query = '', { own = [], limit = 40, verbLimit = 4 } = {}) {
  const q = fold(query);
  const words = q.split(/\s+/).filter(Boolean);
  const mine = words.length
    ? own.filter((item) => { const hay = fold(`${item.title}\n${item.text}`); return words.every((word) => hay.includes(word)); })
    : own;
  const rules = searchRules(query).slice(0, limit);
  const verbs = q.length >= 3
    ? suggestVerbs(q, verbLimit).map((row) => {
      const rule = ruleForCase(row.case);
      return rule ? { ...row, rule: { id: rule.id, title: rule.title }, gov: { verb: row.verb, question: row.question, case: row.case } } : null;
    }).filter(Boolean)
    : [];
  return { own: mine, rules, verbs };
}
