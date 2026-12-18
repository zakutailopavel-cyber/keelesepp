// fictional learner only (public repo)
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import VocabWheelBlock from './VocabWheelBlock.jsx';

const DOC = {
  today: '2026-12-18', lessons: 5, from: '2026-11-01', to: '2026-12-15', general: 80,
  lessonDates: ['2026-11-01', '2026-11-10', '2026-11-20', '2026-12-01', '2026-12-15'],
  words: [{ w: 'arst', s: 'TERV', l: 'A2', n: 3, last: '2026-12-15', d: ['2026-11-20', '2026-12-01', '2026-12-15'] }, { w: 'buss', s: 'REIS', l: 'A2', n: 1, last: '2026-11-01', d: ['2026-11-01'] }],
  weeks: [{ week: '2026-W49', start: '2026-11-30', newActive: 1, newBySector: { TERV: 1 } }],
  passive: [{ w: 'praam', s: 'REIS', src: 'harjuta' }],
  intents: [{ id: 'i1', s: 'TOIT', ru: 'вкусно', et: 'See on väga maitsev.', word: 'Maitsev.', date: '2026-12-01', conf: 'high' }],
  unsure: [], coverage: { lemmas: 100, lemmasLeveled: 95, lemmasSectored: 30 },
};

describe('VocabWheelBlock', () => {
  it('an unconfirmed difficulty stays in „Kontrolli”, „Kinnista” follows the words; opens another topic on click', () => {
    render(<VocabWheelBlock doc={DOC} level="B1" />);
    expect(screen.getByText('Kinnista').nextSibling).toHaveTextContent('Mina ja isikuandmed');
    expect(screen.getByText('Uuri')).toBeInTheDocument();
    expect(screen.getAllByText('вкусно').length).toBeGreaterThan(0);
    expect(screen.getByText(/Raskused — kinnita või jäta kõrvale/)).toBeInTheDocument();
    expect(screen.queryByText(/Oled restoranis/)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Reisimine: 1 sõna' }));
    expect(screen.getByRole('heading', { level: 3, name: 'Reisimine' })).toBeInTheDocument();
    expect(screen.getByText('praam')).toBeInTheDocument();
    expect(screen.getByText('buss')).toBeInTheDocument();
  });
  it('the teacher confirms a difficulty and marks the task (learnerObservations)', async () => {
    const added = [];
    const api = { subscribeForStudent: (id, on) => { on([]); return () => {}; }, add: async (r) => { added.push(r); return 'x'; }, update: async () => {} };
    render(<VocabWheelBlock doc={DOC} level="B1" observationsApi={api} studentId="s1" user={{ uid: 't1', displayName: 'Õ' }} />);
    fireEvent.click(screen.getAllByRole('button', { name: 'Õige' })[0]);
    await waitFor(() => expect(added).toHaveLength(1));
    expect(added[0]).toMatchObject({ studentId: 's1', ruleId: 'vw-i:i1', goal: true, correct: 'See on väga maitsev.', skill: 'raakimine', createdByUid: 't1' });
    fireEvent.click(screen.getAllByRole('button', { name: 'Abiga' })[0]);
    await waitFor(() => expect(added).toHaveLength(2));
    expect(added[1]).toMatchObject({ ruleId: 'vw-t:ISIK', goal: false, help: 'hint' });
    expect(added[1].checks[0].result).toBe('hint');
  });
  it('switches the time window and shows the growth line', () => {
    render(<VocabWheelBlock doc={DOC} level="B1" />);
    expect(screen.getByText('Viimased 4 nädalat: +1 uut korduvat teemasõna (alates 29.11): Tervis ja keha +1.')).toBeInTheDocument();
    expect(screen.getByText('Arvestatud: viimased 4 näd. 2 tundi, 20 päeva · eelmised 4 näd. soojendus.')).toBeInTheDocument();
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
