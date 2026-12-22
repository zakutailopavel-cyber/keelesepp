import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { AuthContext } from '../../app/AuthContext.jsx';
import LessonInvitationOverlay from './LessonInvitationOverlay.jsx';

function LocationProbe() {
  const location = useLocation();
  return <div data-testid="location">{location.pathname}{location.search}</div>;
}

const parent = { uid: 'parent-uid', displayName: 'Ema', roles: ['parent'] };
const invite = (over = {}) => ({ id: 'inv-p', teacherName: 'Õpetaja Anna', studentName: 'Nikita Test', studentId: 'child-1', studentUid: 'parent-uid', title: 'Inglise keel', status: 'pending', viaParent: true, roomKey: 'inv-p', createdAt: new Date(Date.now() - 60_000).toISOString(), expiresAt: new Date(Date.now() + 6 * 3600_000).toISOString(), ...over });

function renderOverlay(service) {
  return render(<AuthContext.Provider value={{ user: parent }}><MemoryRouter><LessonInvitationOverlay service={service} seenService={{ markSeenNow: vi.fn().mockResolvedValue(true) }} /><LocationProbe /></MemoryRouter></AuthContext.Provider>);
}

describe('lesson invitation overlay for a parent (a child without a login, owner 2026-12-22)', () => {
  it('names the child and joins the lesson as the child', async () => {
    const service = { subscribeIncoming: vi.fn((uid, onChange) => { onChange([invite()]); return vi.fn(); }), respond: vi.fn().mockResolvedValue(undefined) };
    renderOverlay(service);
    expect(service.subscribeIncoming).toHaveBeenCalledWith('parent-uid', expect.any(Function), expect.any(Function));
    expect(screen.getByRole('dialog', { name: 'Õpetaja Anna kutsub tundi: Nikita Test' })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Liitu tunniga (Nikita)' }));
    await waitFor(() => expect(service.respond).toHaveBeenCalledWith('inv-p', 'accepted', expect.objectContaining({ uid: 'parent-uid' })));
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent('/live-classroom?invitation=inv-p'));
  });

  it('does not keep an invitation the teacher forgot on the screen all day (30 minutes)', () => {
    const service = { subscribeIncoming: vi.fn((uid, onChange) => { onChange([invite({ createdAt: new Date(Date.now() - 40 * 60_000).toISOString() })]); return vi.fn(); }), respond: vi.fn() };
    renderOverlay(service);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
