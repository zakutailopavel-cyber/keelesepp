// „KeeleSepp · Räägi” — the AI tutor app, pilot (docs/RAAGI_APP.md). Its own page /raagi (raagi.html, own manifest:
// installable on the phone), the CRM's accounts and Firestore. Hidden: only admins and learners whose card is in the
// pilot (raagiPilot) get past the gate; everyone else sees a neutral „not open” page and no link leads here.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../../../services/firebase/auth.js';
import { isFirebaseConfigured } from '../../../services/firebase/client.js';
import { tutorSessionsService } from '../../../services/firebase/tutorSessions.js';
import { tutorTurnsService } from '../../../services/firebase/tutorTurns.js';
import { createScriptedProvider } from '../engine/scriptedProvider.js';
import { createMacProvider } from '../engine/macProvider.js';
import { sessionId, sessionRecord } from '../engine/session.js';
import { loadProfile, rememberLocal } from './profile.js';
import HomeScreen from './HomeScreen.jsx';
import NotebookScreen from './NotebookScreen.jsx';
import CallScreen from './CallScreen.jsx';
import ChatScreen from './ChatScreen.jsx';
import ResultScreen from './ResultScreen.jsx';
import { ClosedScreen, LoginScreen } from './GateScreens.jsx';

function chooseProvider(profile) {
  const wanted = new globalThis.URLSearchParams(globalThis.location?.search || '').get('pakkuja');
  if (profile.studentId && wanted !== 'skript' && (profile.mac || wanted === 'mac')) {
    return createMacProvider({ studentId: profile.studentId, studentUid: profile.uid, api: tutorTurnsService });
  }
  return createScriptedProvider();
}

function Shell({ user, onSignOut }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { pathname } = useLocation();
  useEffect(() => { globalThis.scrollTo?.(0, 0); }, [pathname]);
  useEffect(() => {
    let live = true;
    loadProfile(user).then((p) => { if (live) setProfile(p); }).catch((e) => { if (live) setError(e.message || 'Viga'); });
    return () => { live = false; };
  }, [user]);
  const provider = useMemo(() => (profile?.allowed ? chooseProvider(profile) : null), [profile]);

  // a finished session: saved for the learner's teacher (pilot card) and kept for today's result page
  const finish = useCallback(async (format, result, startedAt, endedAt, then = '/raagi/tulemus') => {
    const record = sessionRecord({ studentId: profile.studentId || 'demo', studentUid: profile.uid, format, provider: provider?.id === 'mac' ? 'mac' : 'scripted', startedAt, endedAt, result });
    let saved = false;
    if (record && !profile.demo) {
      try { await tutorSessionsService.create(sessionId(profile.studentId, startedAt), record); saved = true; } catch { saved = false; }
    }
    if (record) {
      rememberLocal(profile.uid, record);
      setProfile((p) => ({ ...p, today: [...p.today.filter((r) => r.startedAt !== record.startedAt), record] }));
    }
    navigate(then, { state: { saved, format } });
  }, [navigate, profile, provider]);

  if (error) return <div className="rg rg-gate"><h1>Midagi läks valesti</h1><p>{error}</p></div>;
  if (!profile) return <div className="rg rg-loading">Liis tuleb…</div>;
  if (!profile.allowed) return <ClosedScreen onSignOut={onSignOut} />;
  const ctx = { profile, provider, finish, onSignOut };
  return (
    <Routes>
      <Route path="/raagi" element={<HomeScreen {...ctx} />} />
      <Route path="/raagi/vihik" element={<NotebookScreen {...ctx} />} />
      <Route path="/raagi/kone" element={<CallScreen {...ctx} />} />
      <Route path="/raagi/vestlus" element={<ChatScreen {...ctx} />} />
      <Route path="/raagi/tulemus" element={<ResultScreen {...ctx} />} />
      <Route path="*" element={<Navigate to="/raagi" replace />} />
    </Routes>
  );
}

export default function RaagiApp({ service = authService }) {
  const [session, setSession] = useState({ loading: isFirebaseConfigured(), user: null });
  useEffect(() => {
    if (!isFirebaseConfigured()) return undefined;
    return service.subscribe((user) => setSession({ loading: false, user }), () => setSession({ loading: false, user: null }));
  }, [service]);
  if (session.loading) return <div className="rg rg-loading">Liis tuleb…</div>;
  if (!session.user) return <LoginScreen onSignIn={async (email, password) => setSession({ loading: false, user: await service.signIn(email, password) })} />;
  return <Shell user={session.user} onSignOut={async () => { await service.signOut(); setSession({ loading: false, user: null }); }} />;
}
