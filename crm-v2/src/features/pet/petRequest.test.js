import { describe, expect, it } from 'vitest';
import { HUNGRY_MAX, petRequest } from './petRequest.js';

const now = Date.parse('2026-11-28T12:00:00');
const ago = (days) => new Date(now - days * 86400000).toISOString();
const due = ['koer', 'kass'].map((id) => ({ id, word: id, translation: `t-${id}`, box: 1, reviews: 2, dueAt: ago(1), reviewedAt: ago(4) }));
const own = { id: 'own', word: 'Ma lähen koju', translation: 'Sinu lause: Ma lähen kodus', box: 0, reviews: 1, dueAt: ago(1) };
const plan = (...steps) => ({ steps: steps.map(([key, state]) => ({ key, state })) });

// owner 2026-11-28: the pet asks for ONE thing a day, and it is always the day's practice (never its own task)
describe('petRequest', () => {
  it('words waiting: asks to repeat N words (words, not cards; own sentences are not words)', () => {
    const ask = petRequest({ plan: plan(['words', 'todo'], ['sentences', 'todo']), words: [...due, own], now, today: '2026-11-28', needs: { food: 90 } });
    expect(ask).toMatchObject({ key: 'words', count: 2, done: false, text: 'Mul on kõht tühi. Korda minuga 2 sõna!' });
    expect(ask.hint).toMatch(/Повтори/);
    // never full before the day is done
    expect(ask.belly).toBe(HUNGRY_MAX);
  });

  it('only sentences left, in English for an English learner; a low belly stays as it is', () => {
    const ask = petRequest({ plan: plan(['words', 'done'], ['sentences', 'todo']), lang: 'en', needs: { food: 20 } });
    expect(ask).toMatchObject({ key: 'sentences', lang: 'en', belly: 20 });
    expect(ask.text).toMatch(/sentences/);
  });

  it('all done: thanks and a full belly; nothing to practise: a calm line', () => {
    expect(petRequest({ plan: plan(['words', 'done'], ['sentences', 'empty']), needs: { food: 10 } })).toMatchObject({ key: 'done', belly: 100, done: true });
    expect(petRequest({ plan: plan(['words', 'empty']) })).toMatchObject({ key: 'none', belly: 100 });
  });
});
