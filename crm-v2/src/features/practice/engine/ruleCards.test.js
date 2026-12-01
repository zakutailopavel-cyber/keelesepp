import { describe, expect, it } from 'vitest';
import { GRAMMAR_POINTS } from './grammar.js';
import { RULE_CARDS } from './ruleCards.js';

const words = (s) => String(s).trim().split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w));

describe('„Miks?” rule cards', () => {
  it('has a card for every grammar point and no unknown ids', () => {
    const ids = GRAMMAR_POINTS.map((g) => g.id);
    expect(ids.filter((id) => !RULE_CARDS[id])).toEqual([]);
    expect(Object.keys(RULE_CARDS).filter((id) => !ids.includes(id))).toEqual([]);
  });

  for (const [id, card] of Object.entries(RULE_CARDS)) {
    it(`${id}: short rule in three languages, a scheme and an example`, () => {
      for (const lang of ['et', 'ru', 'en']) expect(typeof card[lang] === 'string' && card[lang].length > 0, lang).toBe(true);
      expect(words(card.et).length, card.et).toBeLessThanOrEqual(25);
      expect(Boolean(card.chain || card.table)).toBe(true);
      if (card.chain) {
        expect(card.chain.length).toBeGreaterThanOrEqual(2);
        expect(card.chain.length).toBeLessThanOrEqual(4);
        for (const link of card.chain) expect(words(link).length, link).toBeLessThanOrEqual(6);
      }
      if (card.table) {
        expect(card.table.length).toBeGreaterThanOrEqual(2);
        expect(card.table.length).toBeLessThanOrEqual(5);
        for (const row of card.table) {
          expect(row.length).toBeGreaterThanOrEqual(2);
          for (const cell of row) expect(words(cell).length, cell).toBeLessThanOrEqual(4);
        }
      }
      expect(typeof card.example === 'string' && /[.!?]$/.test(card.example)).toBe(true);
    });
  }
});
