// fictional learner only (public repo)
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import VocabWheelBlock from './VocabWheelBlock.jsx';

const DOC = {
  today: '2026-12-18', lessons: 5, from: '2026-11-01', to: '2026-12-15', general: 80,
  words: [{ w: 'arst', s: 'TERV', l: 'A2', n: 3, last: '2026-12-15', d: ['2026-11-20', '2026-12-01', '2026-12-15'] }, { w: 'buss', s: 'REIS', l: 'A2', n: 1, last: '2026-11-01', d: ['2026-11-01'] }],
  weeks: [{ week: '2026-W49', start: '2026-11-30', newActive: 1, newBySector: { TERV: 1 } }],
  passive: [{ w: 'praam', s: 'REIS', src: 'harjuta' }],
  intents: [{ s: 'TOIT', ru: 'вкусно', et: 'Maitsev.', date: '2026-12-01', conf: 'high' }],
  unsure: [], coverage: { lemmas: 100, lemmasLeveled: 95, lemmasSectored: 30 },
};

describe('VocabWheelBlock', () => {
  it('shows the next sector with the unmet intent and opens another sector on click', () => {
    render(<VocabWheelBlock doc={DOC} level="B1" />);
    expect(screen.getByText('Järgmine sektor tunniplaani').nextSibling).toHaveTextContent('Söök ja jook');
    expect(screen.getByText('вкусно')).toBeInTheDocument();
    expect(screen.getByText(/Kontrolli: tahtis öelda/)).toBeInTheDocument();
    expect(screen.getByText('teemasõna')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reisimine: 1 sõna' }));
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent('Reisimine');
    expect(screen.getByText('praam')).toBeInTheDocument();
    expect(screen.getByText('buss')).toBeInTheDocument();
  });
  it('switches the time window and shows the growth line', () => {
    render(<VocabWheelBlock doc={DOC} level="B1" />);
    expect(screen.getByText('Viimased 4 nädalat: +1 uut korduvat teemasõna (alates 29.11): Tervis ja keha +1.')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Eelmised 4 nädalat' }));
    expect(screen.getByRole('button', { name: 'Reisimine: 1 sõna' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Tervis ja keha: 1 sõna' })).toBeInTheDocument();
    expect(screen.getByText('Kasvu veel ei näita: vaatluse esimesed 28 päeva (kuni 29.11) lähevad soojenduseks.')).toBeInTheDocument();
  });
  it('renders nothing without a wheel', () => {
    const { container } = render(<VocabWheelBlock doc={null} />);
    expect(container).toBeEmptyDOMElement();
  });
});
