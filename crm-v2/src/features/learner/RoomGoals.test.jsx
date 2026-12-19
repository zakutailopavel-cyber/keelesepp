import { AuthContext } from '../../app/AuthContext.jsx';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import RoomGoals from './RoomGoals.jsx';
import { checkPatch, lessonMark } from './observationModel.js';

const goal = { id: 'o1', studentId: 's1', skill: 'raakimine', said: 'Ma tahan ostma uue telefoni.', correct: 'Ma tahan osta uue telefoni.', ruleId: 'tahan-hakkan', goal: true, status: 'open', checks: [], nextCheck: '2000-01-01', createdAt: '2026-12-01' };

describe('checkPatch with a lesson: one mark per lesson (review 2026-12-17)', () => {
  it('a second tap in the same lesson replaces the mark; another lesson adds one', () => {
    const first = checkPatch(goal, 'hint', { lesson: 'inv1', now: Date.parse('2026-12-17T10:00:00Z') });
    const again = checkPatch({ ...goal, ...first }, 'self', { lesson: 'inv1', now: Date.parse('2026-12-17T10:01:00Z') });
    expect(again.checks).toHaveLength(1);
    expect(lessonMark({ ...goal, ...again }, 'inv1').result).toBe('self');
    const next = checkPatch({ ...goal, ...again }, 'self', { lesson: 'inv2', now: Date.parse('2026-12-24T10:00:00Z') });
    expect(next.checks).toHaveLength(2);
    expect(next.status).toBe('mastered');
  });
});

describe('RoomGoals', () => {
  const service = (list) => {
    const api = { subscribeForStudent: (_id, onData) => { onData(list); return () => {}; }, update: vi.fn(async () => {}), add: vi.fn(async () => 'x') };
    return api;
  };
  it('shows the goal with only the wrong word struck, the question, and marks it for this lesson', async () => {
    const api = service([goal]);
    render(<RoomGoals studentId="s1" lesson="inv1" service={api} />);
    expect(screen.getByText('Täna kontrolli')).toBeTruthy();
    expect(screen.getByText('ostma').tagName).toBe('S');
    expect(screen.getByText(/Mida sa tahad nädalavahetusel teha/)).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Vihjega' }));
    await waitFor(() => expect(api.update).toHaveBeenCalled());
    const [id, patch] = api.update.mock.calls[0];
    expect(id).toBe('o1');
    expect(patch.checks.at(-1)).toMatchObject({ result: 'hint', lesson: 'inv1' });
  });
  it('this lesson’s mark is shown as chosen', () => {
    render(<RoomGoals studentId="s1" lesson="inv1" service={service([{ ...goal, checks: [{ at: '2026-12-17T10:00:00Z', result: 'self', lesson: 'inv1' }] }])} />);
    expect(screen.getByRole('button', { name: '✓ Ise' }).getAttribute('aria-pressed')).toBe('true');
  });
  it('no read access → a short note, no crash', () => {
    render(<RoomGoals studentId="s1" lesson="inv1" service={{ subscribeForStudent: (_i, _d, onError) => { onError(new Error('denied')); return () => {}; } }} />);
    expect(screen.getByText(/näevad kaardi õpetaja ja administraator/)).toBeTruthy();
  });

  it('a substitute without read access gets the lesson’s handover card', async () => {
    const card = { id: 'a_2030-01-10', forTeacherUid: 't2', status: 'confirmed', goal: { ruleTitle: 'tahan + da' }, hints: [], situation: { prompt: 'Helista registratuuri.' } };
    const handover = { get: async () => card, update: async () => {} };
    render(<AuthContext.Provider value={{ user: { uid: 't2' } }}><RoomGoals studentId="s1" lesson="inv1" scheduleId="a" date="2030-01-10" handoverService={handover}
      service={{ subscribeForStudent: (_i, _d, onError) => { onError(new Error('denied')); return () => {}; } }} /></AuthContext.Provider>);
    expect(await screen.findByText('Helista registratuuri.')).toBeTruthy();
  });
});
