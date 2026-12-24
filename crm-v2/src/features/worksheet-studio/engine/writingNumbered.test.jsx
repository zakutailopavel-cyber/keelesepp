import { render } from '@testing-library/react';
import { writing } from './blocks/productive.jsx';

const ctx = { interactive: true, review: false, get: () => '', set: () => {}, state: () => '' };

describe('„Kirjuta”: numbered lines', () => {
  it('shows 1 … N left of the lines when „Nummerda read” is on', () => {
    const { container } = render(<writing.View data={{ ...writing.create(), lines: 6, numbered: 'yes' }} ctx={ctx} id="w" />);
    expect([...container.querySelectorAll('.ws-ruled-nums li')].map((li) => li.textContent)).toEqual(['1.', '2.', '3.', '4.', '5.', '6.']);
    expect(container.querySelector('textarea')).toBeInTheDocument();
  });
  it('has no numbers by default', () => {
    const { container } = render(<writing.View data={writing.create()} ctx={ctx} id="w" />);
    expect(container.querySelector('.ws-ruled-nums')).toBeNull();
  });
});
