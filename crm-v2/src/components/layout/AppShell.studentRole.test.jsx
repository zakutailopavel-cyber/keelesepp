import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { afterEach, vi } from 'vitest';
import { AuthProvider, useAuth } from '../../app/AuthContext.jsx';
import AppShell from './AppShell.jsx';

// the lesson invitation, the pet and the practice recorder have their own tests
vi.mock('./LessonInvitationOverlay.jsx', () => ({ default: () => null }));
vi.mock('../../features/pet/PetCompanion.jsx', () => ({ default: () => null }));
vi.mock('../../features/practice/PracticeRecorder.jsx', () => ({ default: () => null }));
vi.mock('../../services/firebase/client.js', () => ({ isFirebaseConfigured: () => true, requireFirebaseClient: () => { throw new Error('no firebase in tests'); } }));

function LocationProbe() {
  return <div data-testid="location">{useLocation().pathname}</div>;
}
// the app mounts the shell only for a signed-in user (ProtectedRoute)
function SignedIn(props) {
  return useAuth().user ? <AppShell {...props} /> : null;
}
const serviceFor = (user) => ({ subscribe: (next) => { next(user); return () => {}; }, signOut: vi.fn(async () => {}) });
const quiet = { approvals: {}, messages: {}, unmarked: {}, cashPending: {}, announcements: { listOpen: async () => [] }, missingData: { check: async () => ({ items: [] }) } };
function shell(user, ownCard, path = '/') {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider service={serviceFor(user)}>
        <Routes><Route path="*" element={<SignedIn {...quiet} ownCard={ownCard} />}><Route path="*" element={<LocationProbe />} /></Route></Routes>
      </AuthProvider>
    </MemoryRouter>,
  );
}
const nav = () => screen.getByRole('navigation', { name: 'Põhinavigatsioon' });

describe('„Vaheta roll” in the side menu', () => {
  afterEach(() => window.localStorage.clear());

  it('a teacher with his own student card switches to the student menu and the yellow bar, then back', async () => {
    const ownCard = { hasOwnCard: vi.fn(async () => true) };
    shell({ uid: 't1', displayName: 'Kati Kask', roles: ['teacher'] }, ownCard);
    fireEvent.click(await screen.findByRole('button', { name: /Vaheta roll/ }));
    expect(ownCard.hasOwnCard).toHaveBeenCalledWith('t1');
    expect(await screen.findByText('Sa oled praegu õpilase rollis')).toBeInTheDocument();
    expect(screen.getByTestId('location')).toHaveTextContent('/student');
    expect(nav()).toHaveTextContent('Täna');
    expect(nav()).toHaveTextContent('Harjuta');
    expect(nav()).not.toHaveTextContent('Kalender');
    expect(nav()).not.toHaveTextContent('Õpilased');
    expect(screen.queryByLabelText('Otsi õpilast')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Tagasi õpetajaks' }));
    await waitFor(() => expect(screen.queryByText('Sa oled praegu õpilase rollis')).toBeNull());
    expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/);
    expect(nav()).toHaveTextContent('Kalender');
  });

  it('a teacher without a card sees why the switch is not there; nothing is created', async () => {
    const ownCard = { hasOwnCard: vi.fn(async () => false) };
    shell({ uid: 't2', displayName: 'Mari', roles: ['teacher'] }, ownCard);
    expect(await screen.findByText('Õpilase kaart puudub — admin seob selle „Seo kontoga” kaudu')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Vaheta roll/ })).toBeNull();
  });

  it('a student, a parent and the accountant never see it, and are not even checked', async () => {
    for (const roles of [['student'], ['parent'], ['finance']]) {
      const ownCard = { hasOwnCard: vi.fn(async () => true) };
      const { unmount } = shell({ uid: 'x1', displayName: 'X', roles }, ownCard, '/settings');
      await screen.findByTestId('location');
      expect(screen.queryByText(/Vaheta roll/)).toBeNull();
      expect(ownCard.hasOwnCard).not.toHaveBeenCalled();
      unmount();
    }
  });

  it('a remembered student role whose card was unlinked meanwhile goes back to the staff side', async () => {
    window.localStorage.setItem('keelesepp.vahetaRoll', 't3');
    shell({ uid: 't3', displayName: 'Kati', roles: ['teacher'] }, { hasOwnCard: async () => false }, '/student');
    await waitFor(() => expect(screen.getByTestId('location')).toHaveTextContent(/^\/$/));
    expect(screen.queryByText('Sa oled praegu õpilase rollis')).toBeNull();
  });
});
