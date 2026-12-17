// fictional learner only (public repo)
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import VocabWheelBlock from './VocabWheelBlock.jsx';

const DOC = {
  today: '2026-12-18', lessons: 5, from: '2026-11-01', to: '2026-12-15', general: 80,
  words: [{ w: 'arst', s: 'TERV', l: 'A2', n: 3, last: '2026-12-15' }, { w: 'buss', s: 'REIS', l: 'A2', n: 1, last: '2026-11-01' }],
  passive: [{ w: 'praam', s: 'REIS', src: 'harjuta' }],
  intents: [{ s: 'TOIT', ru: 'вкусно', et: 'Maitsev.', date: '2026-12-01', conf: 'high' }],
  unsure: [], coverage: { lemmas: 100, lemmasLeveled: 95, lemmasSectored: 30 },
};

describe('VocabWheelBlock', () => {
  it('shows the next sector with the unmet intent and opens another sector on click', () => {
    render(<VocabWheelBlock doc={DOC} level="B1" />);
    expect(screen.getByText('Järgmine sektor tunniplaani').nextSibling).toHaveTextContent('Söök ja jook');
    expect(screen.getByText('вкусно')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reisimine: 1 sõna' }));
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Reisimine');
    expect(screen.getByText('praam')).toBeInTheDocument();
    expect(screen.getByText('buss')).toBeInTheDocument();
  });
  it('renders nothing without a wheel', () => {
    const { container } = render(<VocabWheelBlock doc={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});
