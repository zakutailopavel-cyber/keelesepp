import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Liis from './Liis.jsx';

function mockReduced(reduced) {
  globalThis.matchMedia = vi.fn().mockImplementation((q) => ({ matches: reduced && q.includes('reduce'), media: q, addEventListener() {}, removeEventListener() {} }));
}
const el = (c) => c.querySelector('.liis');

afterEach(() => { delete globalThis.matchMedia; });

describe('<Liis>', () => {
  it('writes the state as data-attributes (CSS does the motion)', () => {
    mockReduced(false);
    const { container, rerender } = render(<Liis />);
    expect(el(container).dataset).toMatchObject({ state: 'idle', face: 'rest', motion: 'live', gesture: 'none' });
    rerender(<Liis listening />);
    expect(el(container).dataset).toMatchObject({ state: 'listening', face: 'listen', gesture: 'nod-slow' });
    rerender(<Liis thinking />);
    expect(el(container).dataset).toMatchObject({ state: 'thinking', face: 'think' });
    rerender(<Liis reaction="correct" />);
    expect(el(container).dataset).toMatchObject({ state: 'correct', face: 'smile', gesture: 'nod' });
    rerender(<Liis done />);
    expect(el(container).dataset).toMatchObject({ state: 'goodbye', gesture: 'wave' });
  });

  it('prefers-reduced-motion → still drawing, no gestures, no blink timer', () => {
    mockReduced(true);
    vi.useFakeTimers();
    const { container } = render(<Liis done />);
    expect(el(container).dataset).toMatchObject({ state: 'goodbye', motion: 'still', gesture: 'none' });
    act(() => { vi.advanceTimersByTime(10000); });
    expect(el(container).dataset.blink).toBe('0');
    vi.useRealTimers();
  });

  it('blinks on its own now and then when motion is allowed', () => {
    mockReduced(false);
    vi.useFakeTimers();
    const { container } = render(<Liis />);
    let seen = false;
    for (let i = 0; i < 700 && !seen; i += 1) { act(() => { vi.advanceTimersByTime(10); }); seen = el(container).dataset.blink === '1'; }
    expect(seen).toBe(true);
    vi.useRealTimers();
  });

  it('has a name only where it is the main picture', () => {
    mockReduced(false);
    const { container } = render(<><Liis label="Liis" /><Liis /></>);
    const [a, b] = container.querySelectorAll('.liis');
    expect(a.getAttribute('role')).toBe('img');
    expect(a.getAttribute('aria-label')).toBe('Liis');
    expect(b.getAttribute('aria-hidden')).toBe('true');
  });
});
