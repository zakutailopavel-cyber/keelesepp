import { describe, expect, it } from 'vitest';
import { render } from '@testing-library/react';
import FixDiff, { fixRuns } from './FixDiff.jsx';

describe('FixDiff (owner 2026-12-16: strike only the wrong word)', () => {
  it('one changed word: the said word struck, the right one after it, the rest plain', () => {
    expect(fixRuns('Ma tahan ostma uue telefoni.', 'Ma tahan osta uue telefoni.')).toEqual([
      { type: 'same', text: 'Ma' }, { type: 'same', text: 'tahan' }, { type: 'change', del: ['ostma'], ins: ['osta'] },
      { type: 'same', text: 'uue' }, { type: 'same', text: 'telefoni.' },
    ]);
    const { container } = render(<FixDiff said="Ma ei lõpetanud töö." correct="Ma ei lõpetanud tööd." />);
    expect([...container.querySelectorAll('s')].map((n) => n.textContent)).toEqual(['töö.']);
    expect([...container.querySelectorAll('b')].map((n) => n.textContent)).toEqual(['tööd.']);
  });
  it('a missing word is only added; no correction → the line as said', () => {
    expect(fixRuns('Ma koolis.', 'Ma olen koolis.')).toEqual([{ type: 'same', text: 'Ma' }, { type: 'change', del: [], ins: ['olen'] }, { type: 'same', text: 'koolis.' }]);
    const { container } = render(<FixDiff said="Midagi" correct="" />);
    expect(container.querySelector('s')).toBeNull();
  });
});
