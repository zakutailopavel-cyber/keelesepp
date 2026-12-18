import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import BlindRatingPage from './BlindRatingPage.jsx';
import PilotPage from './PilotPage.jsx';

const day = (n) => new Date(Date.now() - n * 86400000).toISOString();
const goal = (id, createdDays, checks = []) => ({ id, studentId: 's1', ruleTitle: `reegel ${id}`, goal: true, status: 'open', createdAt: day(createdDays), checks, nextCheck: '' });
const services = (over = {}) => ({
  pilots: { list: async () => [{ id: 'p1', status: 'active', startDate: '2030-01-01', endDate: '2030-01-29', studentIds: ['s1'], goalIds: ['g1', 'g2'] }], update: vi.fn(async () => {}), create: vi.fn() },
  students: { list: async () => ({ items: [{ id: 's1', name: 'Õpilane A' }, { id: 's2', name: 'Õpilane B' }] }) },
  observations: { subscribeForStudent: (_id, onData) => { onData([goal('g1', 12, [{ at: day(5), result: 'self', noModel: true, newSituation: true }]), goal('g2', 12), goal('g3', 1)]); return () => {}; } },
  cards: { listForStudent: async () => [] },
  teachers: { list: async () => [{ id: 't1', name: 'Õpetaja 1' }, { id: 't2', name: 'Õpetaja 2' }] },
  ratings: { list: async () => [], create: vi.fn(async () => 'set1'), ratings: async () => [], key: async () => null, reveal: vi.fn() },
  ...over,
});

describe('PilotPage', () => {
  it('shows the probe counts, the rows and the goal picker', async () => {
    render(<PilotPage services={services()} />);
    expect(await screen.findByText(/Piloot: kas õpilane saab ise hakkama/)).toBeTruthy();
    await screen.findByText('reegel g1', { selector: 'td' });
    const tiles = document.querySelectorAll('.pi-tile b');
    expect(tiles[0].textContent).toBe('1 / 1');
    expect(tiles[2].textContent).toBe('1 / 2');
    expect(screen.getByText('vahele jäi')).toBeTruthy();
    expect(screen.getByText(/Protsendid alles alates 10/)).toBeTruthy();
  });

  it('allows at most two goals per learner', async () => {
    const s = services();
    render(<PilotPage services={s} />);
    const third = await screen.findByRole('checkbox', { name: /reegel g3/ });
    fireEvent.click(third);
    expect(s.pilots.update).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('checkbox', { name: /reegel g2/ }));
    await waitFor(() => expect(s.pilots.update).toHaveBeenCalledWith('p1', expect.objectContaining({ goalIds: ['g1'] })));
  });

  it('offers to start a pilot when there is none', async () => {
    const s = services({ pilots: { list: async () => [], create: vi.fn(async () => 'p2'), update: vi.fn() } });
    render(<PilotPage services={s} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Alusta pilooti' }));
    await waitFor(() => expect(s.pilots.create).toHaveBeenCalled());
  });
});

describe('BlindRatingPage', () => {
  it('a rater sees codes only, taps a mark and it is saved', async () => {
    const service = {
      list: vi.fn(async () => [{ id: 'set1', title: 'Komplekt 1', status: 'open', items: [{ code: 'V-01', goal: 'tahan + da', situation: 'Helista registratuuri.' }, { code: 'V-02', goal: 'x', situation: 'y' }] }]),
      myRating: async () => null, clip: async () => 'data:audio/webm;base64,AAAA', saveRating: vi.fn(async () => {}),
    };
    render(<AuthContext.Provider value={{ user: { uid: 'r1' } }}><BlindRatingPage service={service} /></AuthContext.Provider>);
    fireEvent.click(await screen.findByRole('button', { name: /Komplekt 1/ }));
    expect(await screen.findByText('„Helista registratuuri.”')).toBeTruthy();
    expect(service.list).toHaveBeenCalledWith({ raterUid: 'r1' });
    fireEvent.click(within(document.querySelector('.pi-marks')).getByRole('button', { name: /Abiga/ }));
    await waitFor(() => expect(service.saveRating).toHaveBeenCalledWith('set1', 'r1', { marks: { 'V-01': 'hint' }, doneAt: '' }));
  });
});

describe('clips go after the pilot (owner 2026-12-18)', () => {
  it('„Lõpeta piloot” asks with the number and deletes every set’s clips; ratings stay', async () => {
    const ratings = { list: async () => [{ id: 's1', items: [] }, { id: 's2', items: [] }], clipCodes: async (id) => (id === 's1' ? ['V-01', 'V-02'] : ['V-01']),
      removeClips: vi.fn(async () => {}), ratings: async () => [], key: async () => null };
    const s = services({ ratings });
    const confirm = vi.fn(async () => true);
    render(<PilotPage services={s} confirm={confirm} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Lõpeta piloot' }));
    await waitFor(() => expect(ratings.removeClips).toHaveBeenCalledTimes(2));
    expect(confirm.mock.calls[0][0]).toMatch(/Kustutan 3 klippi jäädavalt/);
    expect(s.pilots.update).toHaveBeenCalledWith('p1', expect.objectContaining({ status: 'done' }));
  });

  it('nothing is deleted when the admin cancels', async () => {
    const service = { clipCodes: async () => ['V-01'], removeClips: vi.fn() };
    const { removeClips } = await import('./ratingClips.js');
    expect(await removeClips(service, 's1', async () => false)).toBe(0);
    expect(service.removeClips).not.toHaveBeenCalled();
    expect(await removeClips(service, 's1', async (text) => text === 'Kustutan 1 klipi jäädavalt. Hinnangud ja kokkuvõte jäävad alles.')).toBe(1);
  });
});
