import { describe, expect, it } from 'vitest';
import { assignmentCopy, hasRoleCards, normalRoles, roleBlockIds, selfStudyDoc, staffView, withRole } from './roleCards.js';
import { learnerAnswers } from './learnerSheet.js';

const FULL = { id: 'ws', meta: { title: 'Paaristöö' }, blocks: [
  { id: 'gap', type: 'infogap', data: { title: 'Küsi', roleA: 'Küsi hinda.', roleB: 'Hind on 500 €.', foundPrompt: 'Mida said teada?' } },
  { id: 'ch', type: 'choice', data: { questions: [{ q: 'Kus?', options: '*Tallinnas\nTartus\nPärnus' }] } },
] };
const cardsOf = (doc) => JSON.stringify(doc.blocks.find((b) => b.id === 'gap').data);

describe('V7 role cards: each learner gets her own card only', () => {
  it('finds the pair tasks', () => {
    expect(roleBlockIds(FULL)).toEqual(['gap']);
    expect(hasRoleCards(FULL)).toBe(true);
    expect(hasRoleCards({ blocks: [{ id: 'x', type: 'gaps', data: {} }] })).toBe(false);
    expect(normalRoles(FULL, { gap: 'Q', other: 'B' })).toEqual({ gap: 'A' });
  });
  it('a new copy: card A, the full sheet and a fresh seed in the key', () => {
    const { copy, key } = assignmentCopy(FULL);
    expect(cardsOf(copy)).not.toContain('500');
    expect(key.worksheetDoc).toBe(FULL);
    expect(key.roles).toEqual({ gap: 'A' });
    expect(key.seed).toMatch(/^[0-9a-f]{24}$/);
    expect(assignmentCopy(FULL).key.seed).not.toBe(key.seed);
    // no answers of other tasks either (learnerSheet): the right option is not marked
    expect(JSON.stringify(copy)).not.toContain('*Tallinnas');
  });
  it('role change: B, then both, from the same key; answer fields stay', () => {
    const { key } = assignmentCopy(FULL, { seed: 'seed1' });
    const b = withRole(key, 'gap', 'B');
    expect(b.roles).toEqual({ gap: 'B' });
    expect(cardsOf(b.copy)).toContain('500');
    expect(cardsOf(b.copy)).not.toContain('Küsi hinda');
    const both = withRole({ ...key, roles: b.roles }, 'gap', 'both');
    expect(cardsOf(both.copy)).toContain('500');
    expect(cardsOf(both.copy)).toContain('Küsi hinda');
    expect(() => withRole(key, 'nope', 'B')).toThrow();
    expect(() => withRole(key, 'gap', 'C')).toThrow();
    // the option order of the copy does not change with the role (same seed): saved answers still mean the same
    expect(JSON.stringify(b.copy.blocks[1])).toBe(JSON.stringify(both.copy.blocks[1]));
  });
  it('staff see the full sheet and the answers in its own form (re-entry of an open work)', () => {
    const { copy, key } = assignmentCopy(FULL, { seed: 'seed2' });
    const shownRight = copy.blocks[1].data.questions[0].options.split('\n').indexOf('Tallinnas');
    const view = staffView({ answers: { 'ch:0': shownRight, 'gap:found': '500 €' } }, key);
    expect(view.doc).toBe(FULL);
    expect(view.answers).toEqual({ 'ch:0': 0, 'gap:found': '500 €' });
    expect(learnerAnswers(FULL, { seed: 'seed2' }).toLearner(view.answers)['ch:0']).toBe(shownRight);
    // a handed-in work that came back with the full sheet is already in its form
    expect(staffView({ answers: { 'ch:0': 0 }, reviewDoc: FULL }, key).answers).toEqual({ 'ch:0': 0 });
    expect(staffView({}, null)).toBeNull();
  });
  it('self-study: card A first, both once her own answer is there', () => {
    const before = selfStudyDoc(FULL, {});
    expect(cardsOf(before)).not.toContain('500');
    expect(before.blocks[0].data.selfStudy).toBe(true);
    const after = selfStudyDoc(FULL, { 'gap:found': 'hind 500' });
    expect(cardsOf(after)).toContain('500');
    expect(after.blocks[0].data.myRole).toBe('both');
    expect(selfStudyDoc({ blocks: [] }, {})).toEqual({ blocks: [] });
  });
});
