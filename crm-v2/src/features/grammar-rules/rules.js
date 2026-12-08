// Look-ups over the grammar rule catalogue (catalogue.js): search for the bookmark's „Reegel” tab, a stored
// `rule: { id, title, text?, image? }` back to what the card shows, and the „Mis mõjutab?” verb suggestions.
import { CASES, GRAMMAR_RULES, GRAMMAR_TOPIC_RULES, REKTSIOON } from './catalogue.js';

export const OWN_RULE_ID = 'oma'; // a teacher's own rule, kept on the bookmark itself (title, text, optional image)
export const MAX_RULE_TITLE = 120;
export const MAX_RULE_TEXT = 600;
export const MAX_GOV_FIELD = 60;

const byId = new Map(GRAMMAR_RULES.map((rule) => [rule.id, rule]));
export const ruleById = (id) => byId.get(String(id || '')) || null;

// the rule of a grammarIndex.js topic
export const ruleForTopic = (level, topic) => ruleById(GRAMMAR_TOPIC_RULES[`${level}:${topic}`]);

const fold = (value) => String(value || '').toLowerCase().normalize('NFC').trim();
// „-nud”, „nud” and „ -nud ” are the same search
const bare = (value) => fold(value).replace(/^-+/, '');

/** Rules matching `query` (title, keywords incl. endings like „-nud”, level, then text), best first. Empty → all. */
export function searchRules(query = '', rules = GRAMMAR_RULES) {
  const q = bare(query);
  if (!q) return [...rules];
  const words = q.split(/\s+/).filter(Boolean);
  const scored = [];
  rules.forEach((rule, index) => {
    const title = fold(rule.title);
    const keys = rule.keywords.map(bare);
    const levels = rule.levels.map(fold);
    const text = fold(rule.text);
    let score = 0;
    for (const word of words) {
      let best = 0;
      if (title.startsWith(word)) best = 6;
      else if (title.includes(word)) best = 5;
      if (keys.includes(word)) best = Math.max(best, 5);
      else if (keys.some((key) => key.startsWith(word))) best = Math.max(best, 4);
      else if (keys.some((key) => key.includes(word))) best = Math.max(best, 3);
      if (levels.includes(word)) best = Math.max(best, 2);
      if (!best && text.includes(word)) best = 1;
      if (!best) return; // every word must match somewhere
      score += best;
    }
    scored.push({ rule, score, index });
  });
  return scored.sort((a, b) => b.score - a.score || a.index - b.index).map((entry) => entry.rule);
}

/**
 * What the card shows for a stored `rule` ref: a catalogue rule by id (its current title / text / scheme), a teacher's
 * own rule from the ref, or — a rule since removed from the catalogue — the stored title only. null without a rule.
 */
export function resolveRule(ref) {
  if (!ref || typeof ref !== 'object' || !ref.id) return null;
  if (ref.id === OWN_RULE_ID) {
    return { id: OWN_RULE_ID, title: String(ref.title || 'Reegel'), levels: [], text: String(ref.text || ''), scheme: ref.image || null, own: true };
  }
  const rule = ruleById(ref.id);
  if (rule) return rule;
  return { id: String(ref.id), title: String(ref.title || 'Reegel'), levels: [], text: '', scheme: null };
}

/** „Mis mõjutab?” verb suggestions for what was typed (the start of the verb first), at most `limit`. */
export function suggestVerbs(typed = '', limit = 8) {
  const q = fold(typed);
  if (!q) return [];
  const starts = REKTSIOON.filter((row) => row.verb.startsWith(q));
  const inside = REKTSIOON.filter((row) => !row.verb.startsWith(q) && row.verb.includes(q));
  return [...starts, ...inside].slice(0, limit);
}

export const CASE_NAMES = CASES.map((entry) => entry.case);
// the usual question of a case (for an empty question field when a case is chosen)
export const questionForCase = (kase) => CASES.find((entry) => entry.case === kase)?.questions.join(' ') || '';
