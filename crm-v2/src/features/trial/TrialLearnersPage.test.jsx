import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import TrialLearnersPage from './TrialLearnersPage.jsx';

const NOW = Date.parse('2030-01-20T12:00:00Z');
const ago = (n) => new Date(NOW - n * 86400000).toISOString();
const done = (ids) => Object.fromEntries(ids.map((id) => [id, { at: ago(1), pct: 80 }]));
const service = (over = {}) => ({
  list: async () => [
    { id: 'a', uid: 'a', name: 'Õppija 1', track: 'a2', done: done(['a2-001', 'a2-002', 'a2-003', 'a2-004', 'a2-005']), talksUsed: 3, goal: 'too', lastActiveAt: ago(0) },
    { id: 'c', uid: 'c', name: 'Õppija 3', track: 'a2', done: done(['a2-001']), talksUsed: 0, goal: 'igapaev', lastActiveAt: ago(6) },
  ],
  getFlag: async () => ({ open: false }),
  getTesters: async () => ['tester@example.com'],
  setTesters: vi.fn(async (e) => e),
  setOpen: vi.fn(async () => {}),
  setAdminState: vi.fn(async () => {}),
  ...over,
});
const renderAs = (email, svc) => render(<AuthContext.Provider value={{ user: { uid: 'u', email, roles: ['admin'] } }}><TrialLearnersPage service={svc} now={NOW} /></AuthContext.Provider>);

describe('„Proovijad”', () => {
  it('lists the trial learners with the chips of the mockup and filters them', async () => {
    renderAs('admin@example.com', service());
    const table = await screen.findByRole('table');
    expect(within(table).getByText('5 / 5 ✓')).toBeTruthy();
    expect(within(table).getByText('Pakkumine')).toBeTruthy();
    expect(within(table).getByText('Seisab')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Kõik 2' })).toBeTruthy();
    fireEvent.click(screen.getByRole('button', { name: 'Lõpetanud 1' }));
    expect(within(table).queryByText('Õppija 3')).toBeNull();
    expect(screen.getByText(/Peidus — ainult administraatorid ja testijad/)).toBeTruthy();
    expect(screen.getByText('Avab omanik.')).toBeTruthy(); // an admin who is not the owner cannot open it
    expect(screen.getByDisplayValue('tester@example.com')).toBeTruthy();
    expect(document.body.textContent).not.toMatch(/tasuta|бесплатно/i);
  });

  it('an admin sets a learner\'s state and saves testers', async () => {
    const svc = service();
    renderAs('admin@example.com', svc);
    fireEvent.click(await screen.findByRole('button', { name: 'Seisab' }));
    fireEvent.change(screen.getByLabelText('Olek: Õppija 3'), { target: { value: 'kontakteeritud' } });
    expect(svc.setAdminState).toHaveBeenCalledWith('c', 'kontakteeritud');
    fireEvent.change(screen.getByLabelText(/Testijad/), { target: { value: 'a@example.com, b@example.com' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta testijad' }));
    expect(svc.setTesters).toHaveBeenCalledWith(['a@example.com', 'b@example.com']);
  });
});
