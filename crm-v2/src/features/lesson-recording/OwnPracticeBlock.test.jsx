import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { AuthContext } from '../../app/AuthContext.jsx';
import OwnPracticeBlock from './OwnPracticeBlock.jsx';
import { practiceRows, whenVisible } from './ownPracticeRows.js';

// made-up learner and sentences only (public repo)
const stats = (extra = {}) => ({
  id: 'rec1', teacherUid: 't1', visibleFrom: '2026-12-10T06:00:00.000Z', date: '2026-12-09T15:00:00Z',
  practice: [
    { said: 'Ma pean minna arsti juurde.', corrected: 'Ma pean minema arsti juurde.', key: 'ek1', topic: 'verb', rule: '', startMs: 81000, span: { said: [2, 3], corrected: [2, 3] } },
    { said: 'Laupäeval me sõitsime Tartu.', corrected: 'Laupäeval sõitsime me Tartusse.', key: 'ek3', topic: 'order', rule: 'word-order', startMs: 134000, span: { said: [1, 4], corrected: [1, 4] } },
  ],
  ...extra,
});
const recording = { id: 'rec1', analysis: { errors: [{ said: 'Ma tahan broneerida aega.', corrected: 'Ma tahaksin aega broneerida.', kind: 'vorm', unsure: true, startMs: 220000 }], dismissedErrors: [{ said: 'Ma käisin apteegis eile.', corrected: 'Ma käisin eile apteegis.', key: 'ek9', kind: 'sõnajärg', startMs: 170000 }] } };
const NOW = Date.parse('2026-12-09T17:00:00Z');
const show = (service, user = { uid: 't1' }, props = {}) => render(<AuthContext.Provider value={{ user }}><OwnPracticeBlock recording={recording} studentName="Mari Tamm" service={service} now={NOW} {...props} /></AuthContext.Provider>);

describe('„Harjutusse lähevad” (mockup 02)', () => {
  it('lists the sentences with the task, the switched-off ones with their reason and when the learner gets them', async () => {
    const service = { lessonPractice: vi.fn(async () => stats()), setPracticeHidden: vi.fn(async () => []) };
    show(service);
    expect(await screen.findByText('Harjutusse lähevad · 2 lauset')).toBeInTheDocument();
    expect(service.lessonPractice).toHaveBeenCalledWith('rec1');
    expect(screen.getByText(/homme 10\. dets kell 8:00/)).toBeInTheDocument();
    expect(screen.getByText('vali vorm')).toBeInTheDocument();
    expect(screen.getByText('pane sõnad järjekorda')).toBeInTheDocument();
    expect(screen.getByText('Kahtlane parandus (mudel ei ole kindel)')).toBeInTheDocument();
    expect(screen.getByText('Märgitud „Pole viga”')).toBeInTheDocument();
    expect(screen.getAllByRole('switch')).toHaveLength(2);
  });

  it('a switch writes hidden.<key>; „Lülita kõik välja” turns every one off; turning on deletes the key', async () => {
    const service = { lessonPractice: vi.fn(async () => stats()), setPracticeHidden: vi.fn(async () => []) };
    show(service);
    const first = await screen.findByRole('switch', { name: /Lülita välja: Ma pean minema/ });
    fireEvent.click(first);
    await waitFor(() => expect(service.setPracticeHidden).toHaveBeenCalledWith(expect.objectContaining({ id: 'rec1', keys: ['ek1'], hidden: true })));
    expect(await screen.findByText('Harjutusse lähevad · 1 lause')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('switch', { name: /Lülita sisse: Ma pean minema/ }));
    await waitFor(() => expect(service.setPracticeHidden).toHaveBeenLastCalledWith(expect.objectContaining({ keys: ['ek1'], hidden: false })));
    await screen.findByText('Harjutusse lähevad · 2 lauset');
    fireEvent.click(screen.getByRole('button', { name: 'Lülita kõik välja' }));
    await waitFor(() => expect(service.setPracticeHidden).toHaveBeenLastCalledWith(expect.objectContaining({ keys: ['ek1', 'ek3'], hidden: true })));
    expect(await screen.findByText('Harjutusse lähevad · 0 lauset')).toBeInTheDocument();
  });

  it('a failed write goes back; another teacher sees the list but no switch works', async () => {
    const service = { lessonPractice: vi.fn(async () => stats()), setPracticeHidden: vi.fn(async () => { throw new Error('denied'); }) };
    show(service);
    fireEvent.click(await screen.findByRole('switch', { name: /Lülita välja: Ma pean minema/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Ei saanud salvestada');
    expect(screen.getByText('Harjutusse lähevad · 2 lauset')).toBeInTheDocument();

    const other = { lessonPractice: vi.fn(async () => stats()), setPracticeHidden: vi.fn() };
    const { container } = show(other, { uid: 't2' });
    await waitFor(() => expect(container.querySelector('.own-practice')).not.toBeNull());
    within(container).getAllByRole('switch').forEach((s) => expect(s).toBeDisabled());
    expect(within(container).queryByRole('button', { name: 'Lülita kõik välja' })).toBeNull();
    // an admin may
    const boss = show({ lessonPractice: vi.fn(async () => stats()), setPracticeHidden: vi.fn() }, { uid: 'a1' }, { isAdmin: true });
    await waitFor(() => expect(within(boss.container).getAllByRole('switch')[0]).not.toBeDisabled());
  });

  it('nothing when the lesson has no sentences; an old lesson (no keys) shows them without switches', async () => {
    const { container } = show({ lessonPractice: vi.fn(async () => null) });
    await waitFor(() => expect(container.querySelector('.own-practice')).toBeNull());
    const rows = practiceRows({ practice: [{ said: 'Ma lähen pood täna.', corrected: 'Ma lähen poodi täna.' }] }, null);
    expect(rows).toEqual([expect.objectContaining({ on: true, switchable: false, key: '' })]);
  });

  it('when the learner sees them', () => {
    expect(whenVisible('2026-12-10T06:00:00.000Z', NOW)).toEqual({ open: false, text: 'homme 10. dets kell 8:00.' });
    expect(whenVisible('2026-12-10T06:00:00.000Z', Date.parse('2026-12-08T10:00:00Z')).text).toBe('10. dets kell 8:00.');
    expect(whenVisible('2026-12-10T06:00:00.000Z', Date.parse('2026-12-11T10:00:00Z'))).toEqual({ open: true, text: 'Õpilane näeb neid alates 10. dets.' });
    expect(whenVisible('', NOW).open).toBe(true);
  });
});
