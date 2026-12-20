import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import PracticeLesson from './PracticeLesson.jsx';
import ErrorLoopBox from '../learner/ErrorLoopBox.jsx';
import { loopStats } from './engine/errorLoop.js';
import { ownSentenceItems, ownSentencePairs } from './engine/ownSentences.js';

const LOOP = {
  id: 'vabc123', studentId: 's1', teacherUid: 't1', said: 'Ma lähen poes.', corrected: 'Ma lähen poodi.',
  span: { said: [2, 3], corrected: [2, 3] }, date: '2026-12-21', visibleFrom: '2026-12-22T06:00:00.000Z',
};
const items = ownSentenceItems(ownSentencePairs({ stats: loopStats([LOOP]), now: Date.parse('2026-12-22T09:00:00Z') }),
  { formsOf: () => ['poe', 'poodi', 'poes'], sentences: ['Ema läheb poodi.'] });

describe('Harjuta: the three cards of a confirmed error', () => {
  it('choose → say aloud (or skip) → the new sentence; the schedule gets one result per card', () => {
    const onFinish = vi.fn();
    render(<PracticeLesson items={items} lang="ru" onFinish={onFinish} onExit={() => {}} />);
    expect(screen.getByText('Paranda oma lause')).toBeTruthy();
    expect(screen.getByText(/1 \/ 3/)).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: /poodi/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Kontrolli' }));
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));

    expect(screen.getByText('Ütle valjusti')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Alusta salvestamist' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Saada' }).disabled).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: /Ei saa praegu rääkida/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));

    expect(screen.getByText('Uus lause · sama vorm')).toBeTruthy();
    fireEvent.click(screen.getByRole('radio', { name: /poodi/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Kontrolli' }));
    fireEvent.click(screen.getByRole('button', { name: 'Edasi' }));
    const results = onFinish.mock.calls[0][1];
    expect(results.map((r) => [r.item.loopStep, r.verdict])).toEqual([['vali', 'correct'], ['ütle', 'skipped'], ['uus', 'correct']]);
  });
});

describe('Profiil: Vea ring (staff)', () => {
  it('shows fixed, recurring and practising errors with the take to listen to', () => {
    const loops = [LOOP, { ...LOOP, id: 'vdef456', said: 'Ta läheb kool.', corrected: 'Ta läheb kooli.' }, { ...LOOP, id: 'vghi789', said: 'Me läheme kino.', corrected: 'Me läheme kinno.' }];
    const practice = { own: {
      vabc123: { step: 3, done: true, at: '2027-01-12' },
      vdef456: { step: 3, done: true, at: '2027-01-12' },
      vghi789: { step: 1, next: '2026-12-29', at: '2026-12-22', voice: 'homework/s1/vearing_vghi789_1.webm' },
    } };
    const recordings = [{ startedAt: '2027-01-05T10:00:00Z', analysis: { errors: [{ said: 'Ta läheb kool homme.', corrected: 'Ta läheb kooli homme.' }] } }];
    render(<ErrorLoopBox loops={loops} practice={practice} recordings={recordings} service={{ voiceUrl: vi.fn() }} />);
    const box = screen.getByLabelText('Vea ring');
    expect(within(box).getByRole('heading').textContent).toBe('Vea ring · 1 parandatud ✓ · 1 kordub · 1 harjutab');
    expect(within(box).getByText('Parandatud ✓')).toBeTruthy();
    expect(within(box).getByText('Kordub')).toBeTruthy();
    expect(within(box).getByText(/Harjutab · 1\/3/)).toBeTruthy();
    expect(within(box).getByRole('button', { name: /Kuula õpilase salvestust/ })).toBeTruthy();
  });
});
