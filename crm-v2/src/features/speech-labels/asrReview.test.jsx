import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import AsrReviewPage from './AsrReviewPage.jsx';
import { answerEntry, firstOpen, mergeAnswers, orderItems, progress } from './asrReview.js';

// invented sentences only (public repo): no real learners or recordings
const items = [
  { id: 'c-b2', audio: 'clips/c-b2.m4a', level: 'B2', durMs: 3000, status: 'agreed', text: 'Ma töötan kontoris.' },
  { id: 'c-a2a', audio: 'clips/c-a2a.m4a', level: 'A2', durMs: 2500, status: 'agreed', text: 'Ma läheb koju.' },
  { id: 'c-b1', audio: 'clips/c-b1.m4a', level: 'B1', durMs: 4000, status: 'disputed', text: 'Eile ma käisin poes.', alts: { xlsr: 'eile ma käisin pois' } },
  { id: 'c-a2b', audio: 'clips/c-a2b.m4a', level: 'A2', durMs: 2000, status: 'unclear', text: 'Et saab kogu aeg.' },
  { id: 'bad' },
];

describe('asr review: logic', () => {
  it('B1 and A2 first, disagreements first inside a level, broken rows left out', () => {
    expect(orderItems(items).map((x) => x.id)).toEqual(['c-b1', 'c-a2b', 'c-a2a', 'c-b2']);
  });

  it('„Õige” with a changed text is „Parandatud”; an empty text cannot be „Õige”; exclusions carry why', () => {
    const item = items[1];
    expect(answerEntry({ item, verdict: 'ok', text: ' Ma läheb  koju. ', user: { uid: 'u' }, at: 't' })).toEqual({ status: 'human', verdict: 'ok', text: 'Ma läheb koju.', at: 't', by: 'u' });
    expect(answerEntry({ item, verdict: 'ok', text: 'Ma lähen koju.', at: 't' })).toMatchObject({ status: 'human', verdict: 'fixed', text: 'Ma lähen koju.' });
    expect(answerEntry({ item, verdict: 'ok', text: '  ' })).toBeNull();
    expect(answerEntry({ item, verdict: 'foreign', text: 'x', at: 't' })).toEqual({ status: 'excluded', verdict: 'foreign', text: '', why: 'foreign', at: 't', by: '' });
  });

  it('the newer answer wins when phone and server differ; progress and where to continue', () => {
    const merged = mergeAnswers({ a: { at: '2', text: 'server' }, b: { at: '1' } }, { a: { at: '1', text: 'old' }, b: { at: '3', text: 'phone' } });
    expect(merged).toEqual({ a: { at: '2', text: 'server' }, b: { at: '3', text: 'phone' } });
    const queue = orderItems(items);
    const answers = { 'c-b1': { verdict: 'ok' } };
    expect(firstOpen(queue, answers)).toBe(1);
    expect(progress(queue, answers)).toMatchObject({ done: 1, all: 4, by: { ok: 1 }, byLevel: { B1: { done: 1, all: 1 }, A2: { done: 0, all: 2 } } });
  });
});

describe('asr review: page', () => {
  beforeEach(() => { globalThis.localStorage?.clear?.(); });
  const renderPage = (service) => render(<AuthContext.Provider value={{ user: { uid: 'owner', roles: ['admin'] } }}>
    <AsrReviewPage service={service} set="evaltest" />
  </AuthContext.Provider>);

  it('shows x / N, the best text pre-filled, saves answers to Storage and continues where it stopped', async () => {
    const saveAnswers = vi.fn(async () => {});
    const service = { items: async () => items, answers: async () => ({ 'c-b1': { status: 'human', verdict: 'ok', text: 'Eile ma käisin poes.', at: '1' } }), saveAnswers, audioUrl: async () => 'blob:x' };
    renderPage(service);
    expect(await screen.findByLabelText('Edenemine')).toHaveTextContent('1 / 4');
    await waitFor(() => expect(screen.getByLabelText('Mida õppija ütles')).toHaveValue('Et saab kogu aeg.')); // continues at the first open clip (A2, unclear first)
    expect(screen.getByText('võib olla vene keel / müra')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Pole eesti keel' }));
    expect(await screen.findByLabelText('Edenemine')).toHaveTextContent('2 / 4');
    // „Paranda”: the box opens; „Salvesta” keeps the learner's own words as written
    fireEvent.click(screen.getByRole('button', { name: 'Paranda' }));
    fireEvent.change(screen.getByLabelText('Mida õppija ütles'), { target: { value: 'Ma läheb kodu.' } });
    fireEvent.click(screen.getByRole('button', { name: 'Salvesta' }));
    await waitFor(() => expect(saveAnswers).toHaveBeenCalled(), { timeout: 2000 });
    const [set, saved] = saveAnswers.mock.calls.at(-1);
    expect(set).toBe('evaltest');
    expect(saved['c-a2b']).toMatchObject({ status: 'excluded', why: 'foreign' });
    expect(saved['c-a2a']).toMatchObject({ status: 'human', verdict: 'fixed', text: 'Ma läheb kodu.', by: 'owner' });
    expect(saved['c-b1'].verdict).toBe('ok');
    expect(JSON.parse(globalThis.localStorage.getItem('ks-asr-review:evaltest'))['c-a2a'].text).toBe('Ma läheb kodu.');
  });

  it('says so when the Mac has not uploaded the set', async () => {
    renderPage({ items: async () => { throw new Error('storage/object-not-found'); }, answers: async () => ({}), saveAnswers: vi.fn(), audioUrl: vi.fn() });
    expect(await screen.findByText(/Kogumit ei saanud laadida/)).toBeInTheDocument();
  });
});
