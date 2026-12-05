// What the „Miks?” sheet shows after a wrong answer (owner 2026-12-01): the item's own key line first (the course's
// reason for this very sentence), then the rule card of its grammar point with a small scheme and more examples. Pure.
import { fullSentence } from './items.js';
import { grammarLabel } from './grammar.js';
import { RULE_CARDS } from './ruleCards.js';

const PICTURE = new Set(['picture', 'hear']);

export function whyOf(item, lang = 'ru', cards = RULE_CARDS) {
  if (!item) return null;
  const point = item.grammar?.[0] || '';
  const card = point ? cards[point] || null : null;
  const own = item.explain?.et || '';
  return {
    right: PICTURE.has(item.type) ? item.word || item.answers?.[0] || '' : fullSentence(item),
    answer: item.answers?.[0] || '',
    point: point ? { et: grammarLabel(point, 'et'), local: lang !== 'et' ? grammarLabel(point, lang) : '' } : null,
    reason: own || card?.et || '',
    reasonLocal: lang === 'et' ? '' : (own && item.explain?.[lang]) || card?.[lang] || '',
    rule: own && card ? card.et : '',
    chain: card?.chain || [],
    table: card?.table || [],
    example: card?.example || '',
    meaning: PICTURE.has(item.type) ? item.meaning || '' : '',
  };
}
