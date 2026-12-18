import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import HandoverClip, { CLIP_BUTTON, NO_CLIP } from './HandoverClip.jsx';
import HandoverCardView from './HandoverCardView.jsx';

const card = { goal: { correct: 'Ma tahan muuta.' }, last: { date: '2030-01-03', said: 'Ma tahan muutma.', correct: 'Ma tahan muuta.', help: 'hint' },
  hints: ['da?'], situation: { prompt: 'Helista registratuuri.' } };

describe('HandoverClip', () => {
  it('loads the clip only on the tap and plays it with the lesson date', async () => {
    const service = { fetch: vi.fn(async () => ({ url: 'blob:clip-1', date: '2030-01-03', ms: 19000 })), release: vi.fn() };
    const { container, unmount } = render(<HandoverClip cardId="a_2030-01-10" service={service} />);
    expect(service.fetch).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: CLIP_BUTTON }));
    expect(await screen.findByText(/Tund 03.01 · ainult õpilase hääl/)).toBeTruthy();
    expect(service.fetch).toHaveBeenCalledWith('a_2030-01-10');
    expect(container.querySelector('audio').getAttribute('src')).toBe('blob:clip-1');
    unmount();
    expect(service.release).toHaveBeenCalledWith('blob:clip-1');
  });

  it('says „Salvestust pole” when there is no clip', async () => {
    const service = { fetch: vi.fn(async () => ({ none: true })), release: vi.fn() };
    render(<HandoverClip cardId="a_2030-01-10" service={service} />);
    fireEvent.click(screen.getByRole('button', { name: CLIP_BUTTON }));
    expect((await screen.findByRole('status')).textContent).toBe(NO_CLIP);
  });

  it('shows the server’s refusal', async () => {
    const service = { fetch: vi.fn(async () => { throw new Error('Kaart pole enam sinu.'); }) };
    render(<HandoverClip cardId="a_2030-01-10" service={service} />);
    fireEvent.click(screen.getByRole('button', { name: CLIP_BUTTON }));
    expect((await screen.findByRole('alert')).textContent).toBe('Kaart pole enam sinu.');
  });

  it('is not on an unsaved card', () => {
    render(<HandoverCardView card={card} />);
    expect(screen.queryByRole('button', { name: CLIP_BUTTON })).toBeNull();
    render(<HandoverCardView card={card} cardId="a_2030-01-10" clipService={{ fetch: vi.fn() }} />);
    expect(screen.getByRole('button', { name: CLIP_BUTTON })).toBeTruthy();
  });
});
