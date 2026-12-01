import { describe, expect, it } from 'vitest';
import { whyOf } from './whyOf.js';

const cards = { partitive: { et: 'Kestev tegevus või osa → osastav (mida?).', ru: 'Процесс или часть → партитив.', chain: ['jooma', 'mida?', 'kohvi'], table: [['Mis?', 'kohv', 'tervik'], ['Mida?', 'kohvi', 'osa']], example: 'Ta sööb leiba.' } };
const form = { id: 'f', type: 'form', before: 'Hommikul ma joon', after: '.', answers: ['kohvi'], grammar: ['partitive'], explain: { et: '' } };

describe('whyOf — the „Miks?” sheet after a wrong answer (owner 2026-12-01)', () => {
  it('the right sentence, the rule card with its scheme and example in the learner language', () => {
    const why = whyOf(form, 'ru', cards);
    expect(why.right).toBe('Hommikul ma joon kohvi.');
    expect(why.reason).toBe('Kestev tegevus või osa → osastav (mida?).');
    expect(why.reasonLocal).toBe('Процесс или часть → партитив.');
    expect(why.chain).toEqual(['jooma', 'mida?', 'kohvi']);
    expect(why.table).toHaveLength(2);
    expect(why.example).toBe('Ta sööb leiba.');
    expect(why.rule).toBe('');
  });

  it('the item\'s own key line first, the card\'s rule under it; without a card the grammar term', () => {
    const own = { ...form, explain: { et: '„jooma” — jood osa kohvist.' } };
    const why = whyOf(own, 'ru', cards);
    expect(why.reason).toBe('„jooma” — jood osa kohvist.');
    expect(why.rule).toBe('Kestev tegevus või osa → osastav (mida?).');
    const bare = whyOf({ ...form, grammar: ['word-order'] }, 'et', cards);
    expect(bare.reason).toBe('');
    expect(bare.point.et).toBe('sõnajärg');
    expect(bare.chain).toEqual([]);
  });
});
