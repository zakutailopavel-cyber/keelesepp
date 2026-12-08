import { describe, expect, it, vi } from 'vitest';
import { addFixesToErrors, fixLine } from './fixesToErrors.js';

describe('fixLine', () => {
  it('names the rule when there is one', () => {
    expect(fixLine({ said: 'Ma ei loen.', corrected: 'Ma ei loe.' }, 'olema-olevik-eitus')).toBe('„Ma ei loen.” → „Ma ei loe.” (reegel: Olema, olevik ja eitus)');
    expect(fixLine({ said: 'a b', corrected: 'a c' }, '')).toBe('„a b” → „a c”');
  });
});

describe('addFixesToErrors', () => {
  it('adds a „Sinu lause” card per new corrected sentence and skips the ones already there', async () => {
    const words = { listForStudent: vi.fn().mockResolvedValue([{ word: 'Ma ei loe.' }]), add: vi.fn().mockResolvedValue({}) };
    const user = { uid: 't' };
    const count = await addFixesToErrors({ studentId: 's1', user, words, fixes: [
      { said: 'Ma ei loen.', corrected: 'Ma ei loe.' },
      { said: 'Ma hakkan õppida.', corrected: 'Ma hakkan õppima.' },
      { said: 'Ma hakkan õppida.', corrected: 'Ma hakkan õppima.' },
    ] });
    expect(count).toBe(1);
    expect(words.add).toHaveBeenCalledWith({ studentId: 's1', invitationId: '', user, word: 'Ma hakkan õppima.', translation: 'Sinu lause: Ma hakkan õppida.' });
  });
  it('does nothing without a student or a user', async () => {
    const words = { listForStudent: vi.fn(), add: vi.fn() };
    expect(await addFixesToErrors({ studentId: '', user: { uid: 't' }, words, fixes: [{ said: 'a', corrected: 'b' }] })).toBe(0);
    expect(words.add).not.toHaveBeenCalled();
  });
});
