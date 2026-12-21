import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import LiveSpeechCard from './LiveSpeechCard.jsx';

// „✓ Vigade hulka” also starts the error's „Vea ring” (practice/engine/errorLoop.js)
describe('LiveSpeechCard → Vea ring', () => {
  const docs = [{ id: '000002', seq: 2, startMs: 72000, text: 'Tere. Ma lähen poes homme.', errors: [{ from: 3, to: 4, fix: 'poodi', kind: 'vorm' }], status: 'done' }];
  const invitation = { id: 'inv-1', studentId: 'st-1', teacherUid: 't1' };
  const user = { uid: 't1' };
  const recording = { id: 'inv-1_1000', t0: 1000 };
  const service = { subscribeLiveLines: (id, onData) => { onData(docs); return () => {}; } };

  it('a confirmed error becomes a set of the learner\'s own sentence, visible from the next morning', async () => {
    const moments = { add: vi.fn(async (r) => r) };
    const loops = { create: vi.fn(async (id, r) => ({ id, ...r })) };
    render(<LiveSpeechCard invitation={invitation} user={user} recording={recording} consent transcriber={{ known: true, online: true, live: true }} service={service} moments={moments} homework={{}} loops={loops} />);
    // Abiline v2: the lines are folded under „Kõik read”
    fireEvent.click(screen.getByRole('button', { name: /Kõik read/ }));
    fireEvent.click(screen.getByText('poes').closest('button'));
    fireEvent.click(screen.getByRole('button', { name: /Vigade hulka/ }));
    await waitFor(() => expect(loops.create).toHaveBeenCalledTimes(1));
    const [id, record] = loops.create.mock.calls[0];
    expect(id).toMatch(/^v[a-z0-9]{19}$/);
    expect(record).toMatchObject({ studentId: 'st-1', teacherUid: 't1', said: 'Ma lähen poes homme.', corrected: 'Ma lähen poodi homme.', span: { said: [2, 3], corrected: [2, 3] }, kind: 'vorm', invitationId: 'inv-1', recordingId: 'inv-1_1000' });
    expect(Date.parse(record.visibleFrom)).toBeGreaterThan(Date.now());
    expect(await screen.findByText(/Homme hommikul Harjutuses/)).toBeTruthy();
  });

  it('the mark stays when the set could not be saved', async () => {
    const moments = { add: vi.fn(async (r) => r) };
    const loops = { create: vi.fn(async () => { throw new Error('offline'); }) };
    render(<LiveSpeechCard invitation={invitation} user={user} recording={recording} consent transcriber={{ known: true, online: true, live: true }} service={service} moments={moments} homework={{}} loops={loops} />);
    // Abiline v2: the lines are folded under „Kõik read”
    fireEvent.click(screen.getByRole('button', { name: /Kõik read/ }));
    fireEvent.click(screen.getByText('poes').closest('button'));
    fireEvent.click(screen.getByRole('button', { name: /Vigade hulka/ }));
    expect(await screen.findByRole('alert')).toHaveProperty('textContent', 'Märge on salvestatud, aga Harjutusse see ei läinud.');
    expect(screen.getByRole('button', { name: /Vigade hulgas/ })).toBeTruthy();
  });
});
