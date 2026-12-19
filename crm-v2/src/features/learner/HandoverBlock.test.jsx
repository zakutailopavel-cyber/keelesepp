import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import HandoverBlock from './HandoverBlock.jsx';
import HandoverLessonBox from './HandoverLessonBox.jsx';

const NOW = Date.parse('2030-01-08T10:00:00Z');
const goal = { id: 'g1', studentId: 's1', said: 'Ma tahan muutma.', correct: 'Ma tahan muuta.', ruleId: 'ma-da-tegevusnimi', ruleTitle: 'tahan + da', help: 'wrong',
  goal: true, status: 'open', checks: [], nextCheck: '2030-01-05', createdAt: '2030-01-01T09:00:00Z' };
const lesson = { id: 'a', studentId: 's1', occurrenceDate: '2030-01-10', time: '17:00', teacher: 'Õpetaja 2', teacherUid: 't2', substituteFor: { teacher: 'Õpetaja 1' } };
const observations = (list) => ({ subscribeForStudent: (_id, onData) => { onData(list); return () => {}; }, update: vi.fn(async () => {}) });

describe('HandoverBlock', () => {
  it('shows nothing without substitute lessons', () => {
    const { container } = render(<HandoverBlock studentId="s1" occurrences={[]} service={{ listForStudent: async () => [] }} observationsService={observations([goal])} now={NOW} />);
    expect(container.innerHTML).toBe('');
  });

  it('drafts the card from the due goal and confirms it', async () => {
    const service = { listForStudent: vi.fn(async () => []), save: vi.fn(async () => {}), update: vi.fn() };
    render(<HandoverBlock studentId="s1" occurrences={[lesson]} service={service} observationsService={observations([goal])} now={NOW} />);
    expect(screen.getByText(/Asendus 10.01 kell 17:00 · Õpetaja 2/)).toBeTruthy();
    fireEvent.click(await screen.findByRole('button', { name: 'Koosta' }));
    expect(screen.getByDisplayValue('Ütle lause algus: „Ma tahan…”')).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Kinnita kaart' }));
    await waitFor(() => expect(service.save).toHaveBeenCalled());
    const [id, card] = service.save.mock.calls[0];
    expect(id).toBe('a_2030-01-10');
    expect(card).toMatchObject({ status: 'confirmed', observationId: 'g1', forTeacherUid: 't2' });
    expect(await screen.findByText('Kinnitatud')).toBeTruthy();
  });

  it('puts a substitute’s result on the goal once', async () => {
    const card = { id: 'a_2030-01-09', studentId: 's1', scheduleId: 'a', date: '2030-01-09', forTeacherName: 'Õpetaja 2', observationId: 'g1', status: 'confirmed',
      result: { help: 'self', at: '2030-01-09T17:30:00Z', byName: 'Õpetaja 2' }, syncedAt: '' };
    const service = { listForStudent: async () => [card], update: vi.fn(async () => {}) };
    const obs = observations([goal]);
    render(<HandoverBlock studentId="s1" occurrences={[]} service={service} observationsService={obs} now={NOW} />);
    expect(await screen.findByText('Sai ise')).toBeTruthy();
    await waitFor(() => expect(service.update).toHaveBeenCalledWith('a_2030-01-09', expect.objectContaining({ syncedAt: expect.any(String) })));
    expect(obs.update).toHaveBeenCalledTimes(1);
    expect(obs.update.mock.calls[0][1].checks[0]).toMatchObject({ result: 'self', byName: 'Õpetaja 2', lesson: 'handover:a_2030-01-09' });
  });
});

describe('HandoverLessonBox', () => {
  const card = { id: 'a_2030-01-10', studentId: 's1', forTeacherUid: 't2', status: 'confirmed', createdByName: 'Õpetaja 1',
    goal: { correct: 'Ma tahan muuta.', ruleTitle: 'tahan + da' }, last: { date: '2030-01-03', said: 'Ma tahan muutma.', correct: 'Ma tahan muuta.', help: 'hint' },
    hints: ['da?', 'Ma tahan…'], situation: { prompt: 'Helista registratuuri.', expect: 'tahan + da' }, result: null };

  it('lets the substitute read the card and tap the result', async () => {
    const service = { get: vi.fn(async () => card), update: vi.fn(async () => {}) };
    const clipService = { fetch: vi.fn(async () => ({ none: true })), release: vi.fn() };
    render(<HandoverLessonBox scheduleId="a" date="2030-01-10" service={service} viewer={{ uid: 't2', displayName: 'Õpetaja 2' }} isSubstitute clipService={clipService} />);
    expect(await screen.findByText('Helista registratuuri.')).toBeTruthy();
    expect(service.get).toHaveBeenCalledWith('a_2030-01-10');
    // the clip is not loaded until the tap
    expect(screen.getByRole('button', { name: '▶ Kuula viimast katset (20 s)' })).toBeTruthy();
    expect(clipService.fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: /Sai ise/ }));
    await waitFor(() => expect(service.update).toHaveBeenCalled());
    expect(service.update.mock.calls[0][1].result).toMatchObject({ help: 'self', byUid: 't2', byName: 'Õpetaja 2' });
    expect(await screen.findByRole('status')).toBeTruthy();
  });

  it('shows the admin only the state and a link to Profiil', async () => {
    const service = { get: async () => null };
    render(<MemoryRouter><HandoverLessonBox scheduleId="a" date="2030-01-10" studentId="s1" service={service} viewer={{ uid: 'boss' }} canManage /></MemoryRouter>);
    expect(await screen.findByText('Kaarti pole')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Koosta Profiilis' }).getAttribute('href')).toBe('/students/s1?tab=summary');
  });

  it('shows another teacher nothing', async () => {
    const service = { get: vi.fn(async () => { throw new Error('permission-denied'); }) };
    const { container } = render(<HandoverLessonBox scheduleId="a" date="2030-01-10" service={service} viewer={{ uid: 'x' }} />);
    await waitFor(() => expect(service.get).toHaveBeenCalled());
    expect(container.innerHTML).toBe('');
  });
});
