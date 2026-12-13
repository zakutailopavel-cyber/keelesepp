import { createContext, startTransition, useContext, useEffect, useMemo, useState } from 'react';
import { clearAsyncDataCache } from '../hooks/useAsyncData.js';
import { useLocation, useNavigate } from 'react-router-dom';
import { authService } from '../services/firebase/auth.js';
import { isFirebaseConfigured } from '../services/firebase/client.js';
import { clientErrors } from '../features/client-errors/clientErrorReporter.js';
import { setStudentRoleRequests } from '../services/firebase/studentRoleMode.js';
import { asStudentRole, maySwitchToStudent, rememberStudentRole, rememberedStudentRole } from './studentRole.js';

const AuthContext = createContext(null);

// who may open a read-only view of another user: an admin anyone's, a teacher a student card's (the rules still limit
// what the teacher reads to his own students)
export const mayPreview = (roles = [], target = {}) => (roles || []).includes('admin') || ((roles || []).includes('teacher') && Boolean(target?.studentId));

export function AuthProvider({ children, service = authService }) {
  const configured = isFirebaseConfigured();
  const [state, setState] = useState({ loading: configured, user: null, error: null });
  // the read-only view survives a reload (owner 2026-12-04: a phone reloaded the tab on /student and the admin landed on
  // „Ligipääs puudub”): kept for this tab only (sessionStorage) and used only by the account that opened it
  const [preview, setPreviewState] = useState(readStoredPreview);
  const setPreview = (next) => { storePreview(next); setPreviewState(next); };
  // „Vaheta roll”: the uid that chose the student role; undefined = what this device remembers (studentRole.js), read
  // during the first render so a reload on /student does not pass through the staff role and /forbidden
  const [studentRoleUid, setStudentRoleUid] = useState(undefined);
  const realUser = state.user;
  const chosenUid = studentRoleUid === undefined ? (rememberedStudentRole(realUser?.uid) ? realUser?.uid : null) : studentRoleUid;
  const studentRole = Boolean(realUser?.uid) && chosenUid === realUser.uid && maySwitchToStudent(realUser.roles);

  // server calls that differ by role ask for the student side while the student role is on; set during render (a plain
  // module flag, idempotent) so a page's first request after a reload already carries it
  setStudentRoleRequests(studentRole);

  useEffect(() => {
    if (!configured) return undefined;
    return service.subscribe(
      (user) => setState({ loading: false, user, error: null }),
      (error) => setState({ loading: false, user: null, error }),
    );
  }, [configured, service]);

  const activePreview = preview && state.user && preview.ownerUid === state.user.uid && mayPreview(state.user.roles, preview) ? preview : null;
  // pages' remembered data belongs to one person's view: forget it when the account or the preview changes
  useEffect(() => clearAsyncDataCache, [state.user?.uid, activePreview, studentRole]);

  // error reports carry the signed-in person's uid + role (the real account, not a preview); never name or e-mail
  useEffect(() => { clientErrors.setIdentity(state.user ? { uid: state.user.uid, roles: state.user.roles } : null); }, [state.user]);

  const value = useMemo(() => ({
    ...state,
    user: activePreview?.user || (studentRole ? asStudentRole(state.user) : state.user),
    adminUser: state.user,
    preview: activePreview,
    studentRole,
    configured,
    signIn: async (email, password) => {
      setState((current) => ({ ...current, loading: true, error: null }));
      try {
        const user = await service.signIn(email, password);
        setState({ loading: false, user, error: null });
        return user;
      } catch (error) {
        setState({ loading: false, user: null, error });
        throw error;
      }
    },
    signInWithGoogle: async (registration = null) => {
      setState((current) => ({ ...current, loading: true, error: null }));
      try {
        const user = await service.signInWithGoogle(registration);
        setState({ loading: false, user, error: null });
        return user;
      } catch (error) {
        setState({ loading: false, user: null, error });
        throw error;
      }
    },
    register: async (values) => {
      const user = await service.register(values);
      setState({ loading: false, user, error: null });
      return user;
    },
    resetPasswordFor: (email) => service.resetPasswordFor(email),
    refresh: async () => {
      const user = await service.refresh();
      setState((current) => ({ ...current, user, error: null }));
      return user;
    },
    signOut: () => { setPreview(null); setStudentRoleUid(undefined); return service.signOut(); },
    startPreview: (target) => {
      // an admin opens anyone's view; a teacher his own student's (owner 2026-10-27: „учитель видит всё, что и ученик”) —
      // read only, and the teacher's own data rights stay (Firestore rules)
      if (!mayPreview(state.user?.roles, target)) throw new Error('Ainult administraator või õpilase õpetaja saab vaadet avada.');
      if (!target?.user) throw new Error('Vali kasutaja.');
      setPreview({ ...target, readOnly: true, ownerUid: state.user.uid });
    },
    stopPreview: () => setPreview(null),
    // „Vaheta roll”: only staff switch, only to themselves (the card is found by this uid; the AppShell shows the item
    // only when listSelf(uid) finds one)
    startStudentRole: () => {
      if (!maySwitchToStudent(state.user?.roles)) throw new Error('Rolli saab vahetada ainult õpetaja või administraator.');
      setPreview(null);
      rememberStudentRole(state.user.uid, true);
      setStudentRoleUid(state.user.uid);
    },
    stopStudentRole: () => {
      rememberStudentRole(state.user?.uid, false);
      setStudentRoleUid(null);
    },
    updateProfile: async (values) => {
      const user = await service.updateProfile(values);
      setState((current) => ({ ...current, user, error: null }));
      return user;
    },
    sendPasswordReset: () => service.sendPasswordReset(),
  }), [activePreview, configured, service, state, studentRole]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

const PREVIEW_KEY = 'keelesepp.preview';
export function readStoredPreview() {
  try {
    const value = JSON.parse(globalThis.sessionStorage?.getItem(PREVIEW_KEY) || 'null');
    return value?.user && value.ownerUid ? value : null;
  } catch {
    return null;
  }
}
function storePreview(value) {
  try {
    if (value) globalThis.sessionStorage?.setItem(PREVIEW_KEY, JSON.stringify(value));
    else globalThis.sessionStorage?.removeItem(PREVIEW_KEY);
  } catch { /* private mode / full storage: the view simply does not survive a reload */ }
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}

export { AuthContext };

// Opening or closing a preview changes the role AND the address. The router moves in a transition and a plain state
// change does not, so done apart the role changes first: on /students/:id a „student” is refused, on /student an admin
// is, and ProtectedRoute sends the viewer to /forbidden (site walkthrough 2026-11-01). One transition commits both
// together. Closing goes back to the page the preview was opened from.
export function usePreviewNavigation() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();
  return {
    open: (target, path) => startTransition(() => {
      auth.startPreview({ ...target, returnTo: `${location.pathname}${location.search}` });
      navigate(path);
    }),
    close: () => startTransition(() => {
      const back = auth.preview?.returnTo || '/settings';
      auth.stopPreview();
      navigate(back);
    }),
  };
}

// „Vaheta roll” moves between the staff and the student side: role and address change in one transition (as above),
// so neither side's routes refuse the other role on the way. The student side opens on „Täna”, the staff side on „Ülevaade”.
export function useStudentRoleNavigation() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();
  return {
    start: () => startTransition(() => { auth.startStudentRole(); navigate('/student'); }),
    stop: () => startTransition(() => { auth.stopStudentRole(); navigate('/'); }),
  };
}

// the signed-in user when there is an AuthProvider, otherwise null (a page rendered alone, e.g. in a test)
export function useOptionalAuth() {
  return useContext(AuthContext);
}
