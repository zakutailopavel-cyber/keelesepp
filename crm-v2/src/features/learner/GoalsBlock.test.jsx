import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { AuthContext } from '../../app/AuthContext.jsx';
import GoalsBlock from './GoalsBlock.jsx';

const NOW = Date.parse('2026-12-16T10:00:00Z');
function fakeService(initial = []) {
  let list = initial; let push = () => {};
  return {
    subscribeForStudent: vi.fn((id, onData) => { push = onData; onData(list); return () => {}; }),
    add: vi.fn(async (record) => { list = [...list, { id: `o${list.length + 1}`, ...record }]; push(list); return 'new'; }),
    update: vi.fn(async (id, patch) => { list = list.map((o) => (o.id === id ? { ...o, ...patch } : o)); push(list); }),
    remove: vi.fn(async () => {}),
  };
}
const renderIt = (service) => render(<AuthContext.Provider value={{ user: { uid: 't1', displayName: 'Õpetaja' } }}>
  <GoalsBlock studentId="s1" studentName="Mari" service={service} now={NOW} /></AuthContext.Provider>);

describe('GoalsBlock (pilot P2–P5)', () => {
  it('adds an observation without a recording: the rule is found from the fix', async () => {
    const service = fakeService();
    renderIt(service);
    expect(screen.getByText(/Eesmärki pole/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: '＋ Tähelepanek' }));
    fireEvent.change(screen.getByLabelText('Õpilane ütles / kirjutas'), { target: { value: 'Ma tahan ostma uue telefoni.' } });
    fireEvent.change(screen.getByLabelText('Õige'), { target: { value: 'Ma tahan osta uue telefoni.' } });
    fireEvent.click(screen.getByLabelText('Vihjega'));
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(service.add).toHaveBeenCalled());
    expect(service.add.mock.calls[0][0]).toMatchObject({ studentId: 's1', ruleId: 'tahan-hakkan', help: 'hint', goal: true, createdByUid: 't1', nextCheck: '2026-12-16' });
    expect(await screen.findByText('Täna kontrolli')).toBeInTheDocument();
    expect(screen.getByText(/Mida sa tahad nädalavahetusel teha/)).toBeInTheDocument();
  });
  it('after the lesson one tap writes the result and the next check date', async () => {
    const service = fakeService([{ id: 'g1', studentId: 's1', said: 'Ma tahan ostma', correct: 'Ma tahan osta', ruleId: 'tahan-hakkan', goal: true, status: 'open', help: 'wrong', checks: [], nextCheck: '2026-12-16', createdAt: '2026-12-15' }]);
    renderIt(service);
    fireEvent.click(within(screen.getByRole('group', { name: /Tunni tulemus/ })).getByRole('button', { name: 'Ise' }));
    await waitFor(() => expect(service.update).toHaveBeenCalledWith('g1', expect.objectContaining({ nextCheck: '2026-12-23', status: 'open' })));
    expect(await screen.findByText('Kontroll 23.12')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Koosta tööleht eesmärkidest' })).toBeInTheDocument();
  });
  it('renders nothing when the observations cannot be read', () => {
    const { container } = renderIt({ subscribeForStudent: () => { throw new Error('no'); } });
    return waitFor(() => expect(container.querySelector('.pf-goals')).toBeNull());
  });
});

describe('GoalsBlock — Harjuta practice of a goal (step 3)', () => {
  it('shows how often the learner practised the goal’s sentence, and that the oral check decides', async () => {
    const { render: r, screen: sc } = await import('@testing-library/react');
    const { default: Block } = await import('./GoalsBlock.jsx');
    const service = { subscribeForStudent: (_i, onData) => { onData([{ id: 'g1', studentId: 's1', said: 'Ma tahan ostma', correct: 'Ma tahan osta', goal: true, status: 'open', checks: [], nextCheck: '2026-12-20', createdAt: '2026-12-15' }]); return () => {}; } };
    r(<Block studentId="s1" service={service} words={[{ word: 'Ma tahan osta', translation: 'Sinu lause: Ma tahan ostma', reviews: 4, reviewedAt: '2026-12-16T08:00:00Z' }]} now={Date.parse('2026-12-17T10:00:00Z')} />);
    expect(sc.getByText(/Harjutas: 4 korda, viimati 16.12 · suuline kontroll otsustab/)).toBeTruthy();
  });
});
