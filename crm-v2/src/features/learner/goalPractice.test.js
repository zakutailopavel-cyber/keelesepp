import { describe, expect, it, vi } from 'vitest';
import { addGoal, goalCard, practiceOf } from './goalPractice.js';

const goal = { studentId: 's1', goal: true, said: 'Ma tahan ostma uue telefoni.', correct: 'Ma tahan osta uue telefoni.', ruleId: 'tahan-hakkan', context: 'õpetaja märkus' };

describe('goal → Harjuta (review 2026-12-17, step 3)', () => {
  it('the card carries only the learner’s sentence and the right one — no teacher note or rule', () => {
    expect(goalCard(goal)).toEqual({ word: 'Ma tahan osta uue telefoni.', translation: 'Sinu lause: Ma tahan ostma uue telefoni.' });
    expect(goalCard({ ...goal, goal: false })).toBeNull();
    expect(goalCard({ ...goal, correct: '' })).toBeNull();
    expect(goalCard({ ...goal, correct: goal.said })).toBeNull();
  });
  it('addGoal saves the goal, then the card; a failing card does not fail the goal', async () => {
    const service = { add: vi.fn(async () => 'g1') };
    const words = { addSheetErrors: vi.fn(async () => 1) };
    expect(await addGoal(service, goal, { wordsService: words })).toBe('g1');
    expect(words.addSheetErrors).toHaveBeenCalledWith({ studentId: 's1', cards: [goalCard(goal)], user: {} });
    const broken = { addSheetErrors: vi.fn(async () => { throw new Error('no'); }) };
    expect(await addGoal(service, goal, { wordsService: broken })).toBe('g1');
    const note = { addSheetErrors: vi.fn() };
    await addGoal(service, { ...goal, goal: false }, { wordsService: note });
    expect(note.addSheetErrors).not.toHaveBeenCalled();
  });
  it('practiceOf finds the learner’s practice of that sentence', () => {
    const words = [{ word: 'ma tahan osta uue telefoni.', translation: 'Sinu lause: Ma tahan ostma uue telefoni.', reviews: 3, reviewedAt: '2026-12-15T10:00:00Z', box: 2 },
      { word: 'Ma tahan osta uue telefoni.', translation: 'telefon' }];
    expect(practiceOf(goal, words)).toEqual({ reviews: 3, reviewedAt: '2026-12-15T10:00:00Z', box: 2 });
    expect(practiceOf(goal, [])).toBeNull();
  });
});

describe('the goal card reaches Harjuta through the existing own-sentence path', () => {
  it('ownSentencePairs picks it up as „Sinu lause”', async () => {
    const { ownSentencePairs } = await import('../practice/engine/ownSentences.js');
    const card = goalCard(goal);
    const pairs = ownSentencePairs({ words: [{ id: 'w1', ...card, dueAt: '2026-12-01T00:00:00Z' }], now: Date.parse('2026-12-17T10:00:00Z') });
    expect(pairs[0]).toMatchObject({ said: goal.said, corrected: goal.correct, source: 'words' });
  });
});
