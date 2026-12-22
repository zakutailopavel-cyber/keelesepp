import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { AuthContext } from '../../app/AuthContext.jsx';
import ParentDashboardPage from './ParentDashboardPage.jsx';

// „Liitu tunniga (laps)” (owner 2026-12-22): a child without a login joins the Live Classroom through the parent's account
function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}{location.search}</div>;
}

const user = { uid: 'parent-1', displayName: 'Ema', roles: ['parent'] };
const empty = { listByStudentIds: vi.fn().mockResolvedValue([]), listByStudent: vi.fn().mockResolvedValue([]) };
const children = [
  { id: 'child-1', name: 'Nikita Test', subject: 'Inglise keel', parentUid: 'parent-1' },
  { id: 'child-2', name: 'Mari Test', subject: 'Eesti keel', parentUid: 'parent-1', studentUid: 'mari-own-login' },
];

function renderPage(props) {
  return render(<MemoryRouter initialEntries={['/parent']}><AuthContext.Provider value={{ user }}>
    <ParentDashboardPage studentRepository={{ listOwned: vi.fn().mockResolvedValue(children) }} homeworkRepository={empty} scheduleRepository={empty} invoiceRepository={empty} lessonRepository={empty} {...props} />
    <LocationProbe />
  </AuthContext.Provider></MemoryRouter>);
}

describe('parent joins the lesson of a child without a login', () => {
  it('the teacher\u2019s invitation: „Liitu tunniga (Nikita)” accepts it and opens the room as the child', async () => {
    const invitation = { id: 'inv-1', teacherName: 'Õpetaja Anna', studentName: 'Nikita Test', studentId: 'child-1', studentUid: 'parent-1', title: 'Inglise keel', status: 'pending', roomKey: 'inv-1', viaParent: true, createdAt: new Date(Date.now() - 60_000).toISOString(), expiresAt: new Date(Date.now() + 3600_000).toISOString() };
    const invitationService = { subscribeIncoming: vi.fn((uid, onChange) => { onChange([invitation]); return vi.fn(); }), respond: vi.fn().mockResolvedValue(undefined) };
    const guestService = { joinAsParent: vi.fn() };
    renderPage({ invitationService, guestService });
    const button = await screen.findByRole('button', { name: /Liitu tunniga \(Nikita\)/ });
    expect(screen.getByRole('heading', { name: 'Õpetaja Anna kutsub tundi: Nikita' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Liitu tunniga \(Mari\)/ })).not.toBeInTheDocument();
    fireEvent.click(button);
    await waitFor(() => expect(invitationService.respond).toHaveBeenCalledWith('inv-1', 'accepted', expect.objectContaining({ uid: 'parent-1' })));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/live-classroom?invitation=inv-1'));
    expect(guestService.joinAsParent).not.toHaveBeenCalled();
  });

  it('a lesson going on now without an invitation on this account (the other parent, the guest link): the server gives it', async () => {
    const now = new Date();
    const local = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Tallinn', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(now.getTime() - 5 * 60_000));
    const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Tallinn' }).format(now);
    const scheduleRepository = { listByStudent: vi.fn(async (id) => (id === 'child-1' ? [{ id: 's1', studentId: 'child-1', studentName: 'Nikita Test', teacher: 'Õpetaja Anna', subject: 'Inglise keel', date, time: local, duration: 60, status: 'Planeeritud' }] : [])) };
    const invitationService = { subscribeIncoming: vi.fn((uid, onChange) => { onChange([]); return vi.fn(); }), respond: vi.fn() };
    const guestService = { joinAsParent: vi.fn().mockResolvedValue({ invitationId: 'inv-9' }) };
    renderPage({ invitationService, guestService, scheduleRepository });
    fireEvent.click(await screen.findByRole('button', { name: /Liitu tunniga \(Nikita\)/ }));
    await waitFor(() => expect(guestService.joinAsParent).toHaveBeenCalledWith({ studentId: 'child-1', invitationId: '' }));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/live-classroom?invitation=inv-9'));
  });

  it('the teacher has not started yet: the server\u2019s answer is shown, nothing opens', async () => {
    const now = new Date();
    const local = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Tallinn', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(now.getTime() + 5 * 60_000));
    const date = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Tallinn' }).format(now);
    const scheduleRepository = { listByStudent: vi.fn(async (id) => (id === 'child-1' ? [{ id: 's1', studentId: 'child-1', date, time: local, duration: 60 }] : [])) };
    const guestService = { joinAsParent: vi.fn().mockRejectedValue(new Error('Õpetaja ei ole tundi veel alustanud. Proovi mõne minuti pärast uuesti.')) };
    renderPage({ invitationService: { subscribeIncoming: vi.fn((uid, onChange) => { onChange([]); return vi.fn(); }) }, guestService, scheduleRepository });
    fireEvent.click(await screen.findByRole('button', { name: /Liitu tunniga \(Nikita\)/ }));
    expect(await screen.findByRole('alert')).toHaveTextContent('ei ole tundi veel alustanud');
    expect(screen.getByTestId('location')).toHaveTextContent('/parent');
  });

  it('no lesson now and no invitation: no join box', async () => {
    renderPage({ invitationService: { subscribeIncoming: vi.fn((uid, onChange) => { onChange([]); return vi.fn(); }) } });
    expect(await screen.findByRole('heading', { name: 'Tere, Ema!' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Liitu tunniga/ })).not.toBeInTheDocument();
  });
});
