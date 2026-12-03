import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { InviteWaitPill, InviteWaitSteps, useInviteWait } from './InviteWait.jsx';
import { inviteWaitState, joinLink, seenLabel, waitClock } from './inviteWait.js';

const at = (iso) => Date.parse(iso);
const invitation = { id: 'inv1', studentUid: 'stu', studentName: 'Laps A', createdAtIso: '2031-05-06T10:00:00.000Z' };

describe('inviteWait (owner 2026-12-03)', () => {
  it('counts the wait and offers the link only when the student is away after 45 s', () => {
    const away = inviteWaitState(invitation, { toMillis: () => at('2031-05-05T15:40:00.000Z') }, at('2031-05-06T10:00:30.000Z'));
    expect(away).toMatchObject({ seen: false, step: 1, showLink: false });
    expect(waitClock(away.waited)).toBe('0:30');
    expect(away.line).toMatch(/^õpilane pole saidil \(viimati eile /);
    expect(inviteWaitState(invitation, null, at('2031-05-06T10:01:20.000Z'))).toMatchObject({ showLink: true, line: 'õpilane pole saidil (pole veel saidil käinud)' });
  });

  it('the student’s app showed the invitation: step 2, no link', () => {
    const seen = inviteWaitState(invitation, { toMillis: () => at('2031-05-06T10:00:03.000Z') }, at('2031-05-06T10:02:00.000Z'));
    expect(seen).toMatchObject({ seen: true, step: 2, showLink: false });
  });

  it('labels and the direct link', () => {
    const now = at('2031-05-06T12:00:00');
    expect(seenLabel(at('2031-05-03T12:00:00'), now)).toBe('viimati 3 päeva tagasi');
    expect(joinLink('a b', 'https://crm.example')).toBe('https://crm.example/live-classroom?invitation=a%20b');
  });

  it('the bar shows the steps and copies the link', async () => {
    const writeText = vi.fn(async () => {});
    Object.defineProperty(globalThis.navigator, 'clipboard', { value: { writeText }, configurable: true });
    const wait = inviteWaitState(invitation, null, at('2031-05-06T10:01:00.000Z'));
    render(<><InviteWaitPill wait={wait} /><InviteWaitSteps invitation={invitation} wait={wait} /></>);
    expect(screen.getByRole('status')).toHaveTextContent('Ootan 1:00 · õpilane pole saidil');
    expect(screen.getByText('Kutse saadetud').closest('li')).toHaveClass('is-done');
    expect(screen.getByText('Õpilane nägi kutset').closest('li')).toHaveClass('is-now');
    await act(async () => { fireEvent.click(screen.getByRole('button', { name: /Kopeeri link/ })); });
    expect(writeText).toHaveBeenCalledWith(expect.stringMatching(/\/live-classroom\?invitation=inv1$/));
  });

  it('the hook follows the student’s last visit', () => {
    let push;
    const seenService = { watchSeen: vi.fn((uid, onChange) => { push = onChange; return () => {}; }) };
    function Probe() { const wait = useInviteWait({ ...invitation, createdAtIso: new Date(Date.now() - 10_000).toISOString() }, seenService); return <p>{wait.seen ? 'seen' : 'away'}</p>; }
    render(<Probe />);
    expect(seenService.watchSeen).toHaveBeenCalledWith('stu', expect.any(Function), expect.any(Function));
    expect(screen.getByText('away')).toBeInTheDocument();
    act(() => push({ toMillis: () => Date.now() }));
    expect(screen.getByText('seen')).toBeInTheDocument();
  });
});
