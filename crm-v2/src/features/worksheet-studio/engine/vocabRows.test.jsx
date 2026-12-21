import { describe, it, expect } from 'vitest';
import { render } from '@testing-library/react';
import { vocab, vocabRows } from './blocks/content.jsx';

const VocabView = vocab.View;
const LIST = 'sõbralik, sõbraliku, sõbralikku – дружелюбный\naus, ausa, ausat – честный\navatud, avatud, avatut – открытый';

describe('vocab rows', () => {
  it('reads forms and translation from each line', () => {
    expect(vocabRows(LIST)[1]).toEqual({ forms: ['aus', 'ausa', 'ausat'], translation: 'честный' });
  });
  it('keeps the old flowing list without a dash', () => {
    expect(vocabRows('hommikul, päeval, õhtul')).toBeNull();
    const { container } = render(<VocabView data={{ title: 'Sõnavara', words: 'hommikul, päeval', columns: '4' }} />);
    expect(container.querySelectorAll('.ws-vocab-cols div')).toHaveLength(2);
  });
  it('draws one table row per word: three forms then the translation', () => {
    const { container } = render(<VocabView data={{ title: 'Sõnavara', words: LIST, columns: '4' }} />);
    const rows = container.querySelectorAll('.ws-vocab-rows tr');
    expect(rows).toHaveLength(3);
    expect([...rows[0].querySelectorAll('td')].map((td) => td.textContent)).toEqual(['sõbralik', 'sõbraliku', 'sõbralikku', 'дружелюбный']);
  });
});
