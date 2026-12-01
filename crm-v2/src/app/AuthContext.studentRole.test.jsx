import { fireEvent, render, screen } from '@testing-library/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, vi } from 'vitest';
import { AuthProvider, useAuth, useStudentRoleNavigation } from './AuthContext.jsx';
import ProtectedRoute from './ProtectedRoute.jsx';
import { studentRoleRequests } from '../services/firebase/studentRoleMode.js';

vi.mock('../services/firebase/client.js', () => ({ isFirebaseConfigured: () => true, requireFirebaseClient: () => ({}) }));

const serviceFor = (user) => ({ subscribe: (next) => { next(user); return () => {}; }, signOut: vi.fn(async () => {}) });

function Home() {
  const roleNavigation = useStudentRoleNavigation();
  return <><p>Ülevaade: {useAuth().user.roles.join(',')}</p><button onClick={roleNavigation.start}>Vaheta roll</button></>;
}
function Cabinet() {
  const auth = useAuth();
  const roleNavigation = useStudentRoleNavigation();
  return <><p>Täna: {auth.user.uid} {auth.user.roles.join(',')} {String(auth.studentRole)}</p><p>päris: {auth.adminUser.roles.join(',')}</p><button onClick={roleNavigation.stop}>Tagasi õpetajaks</button></>;
}
function App({ service }) {
  return <BrowserRouter><AuthProvider service={service}><Routes>
    <Route path="/forbidden" element={<p>Ligipääs puudub</p>} />
    <Route element={<ProtectedRoute roles={['admin', 'teacher']} />}><Route path="/" element={<Home />} /><Route path="/calendar" element={<p>Kalender</p>} /></Route>
    <Route element={<ProtectedRoute roles={['student']} />}><Route path="/student" element={<Cabinet />} /></Route>
  </Routes></AuthProvider></BrowserRouter>;
}

describe('„Vaheta roll”: the same account in the student role', () => {
  beforeEach(() => { window.localStorage.clear(); window.history.pushState({}, '', '/'); });
  afterEach(() => window.localStorage.clear());

  it('a teacher switches to the student side and back without passing /forbidden', async () => {
    render(<App service={serviceFor({ uid: 't1', displayName: 'Kati', roles: ['teacher'] })} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Vaheta roll' }));
    expect(await screen.findByText('Täna: t1 student true')).toBeInTheDocument();
    expect(screen.getByText('päris: teacher')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/student');
    expect(studentRoleRequests()).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Tagasi õpetajaks' }));
    expect(await screen.findByText('Ülevaade: teacher')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/');
    expect(studentRoleRequests()).toBe(false);
    expect(window.localStorage.getItem('keelesepp.vahetaRoll')).toBeNull();
  });

  it('in the student role the staff routes are closed', async () => {
    window.localStorage.setItem('keelesepp.vahetaRoll', 'a1');
    window.history.pushState({}, '', '/calendar');
    render(<App service={serviceFor({ uid: 'a1', displayName: 'Admin', roles: ['admin'] })} />);
    expect(await screen.findByText('Ligipääs puudub')).toBeInTheDocument();
  });

  it('the choice is remembered on this device: a reload on /student opens the cabinet at once', async () => {
    window.localStorage.setItem('keelesepp.vahetaRoll', 't1');
    window.history.pushState({}, '', '/student');
    render(<App service={serviceFor({ uid: 't1', displayName: 'Kati', roles: ['teacher'] })} />);
    expect(await screen.findByText('Täna: t1 student true')).toBeInTheDocument();
    expect(screen.queryByText('Ligipääs puudub')).toBeNull();
  });

  it('another account on the same device does not inherit the choice', async () => {
    window.localStorage.setItem('keelesepp.vahetaRoll', 't1');
    render(<App service={serviceFor({ uid: 't2', displayName: 'Mari', roles: ['teacher'] })} />);
    expect(await screen.findByText('Ülevaade: teacher')).toBeInTheDocument();
  });

  it('a student or a parent cannot switch, and a remembered choice does nothing for them', async () => {
    window.localStorage.setItem('keelesepp.vahetaRoll', 'p1');
    function Probe() {
      const auth = useAuth();
      if (!auth.user) return null;
      let refusal = '';
      try { auth.startStudentRole(); } catch (error) { refusal = error.message; }
      return <p>{auth.user.roles.join(',')} {String(auth.studentRole)} {refusal}</p>;
    }
    render(<BrowserRouter><AuthProvider service={serviceFor({ uid: 'p1', roles: ['parent'] })}><Probe /></AuthProvider></BrowserRouter>);
    expect(await screen.findByText('parent false Rolli saab vahetada ainult õpetaja või administraator.')).toBeInTheDocument();
  });
});
