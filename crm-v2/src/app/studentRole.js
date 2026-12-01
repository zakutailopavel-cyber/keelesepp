// „Vaheta roll” (owner 2026-11-30, mockup OK 2026-12-01): a teacher or admin who has his own student card switches the
// same account to the student role — the student's menu, routes and cabinet, with a student's writing rights on his own
// card (Firestore rules ownsStudent / studentAccountOwns). Not the read-only „Vaata õpilase silmadega” preview. While
// in the student role the staff menu and routes are hidden until „Tagasi õpetajaks”. The choice is remembered on this
// device only.
const STORAGE_KEY = 'keelesepp.vahetaRoll';
export const SWITCHING_ROLES = Object.freeze(['admin', 'teacher']);

export const maySwitchToStudent = (roles = []) => (roles || []).some((role) => SWITCHING_ROLES.includes(role));

// the account as the student pages see it: the same uid (listSelf finds his card), the student role only
export function asStudentRole(user) {
  if (!user) return user;
  return { ...user, roles: ['student'], staffRoles: user.roles, studentRole: true };
}

export function rememberedStudentRole(uid) {
  if (!uid) return false;
  try { return globalThis.localStorage?.getItem(STORAGE_KEY) === uid; } catch { return false; }
}

export function rememberStudentRole(uid, on) {
  try {
    if (on && uid) globalThis.localStorage?.setItem(STORAGE_KEY, uid);
    else globalThis.localStorage?.removeItem(STORAGE_KEY);
  } catch { /* private window or blocked storage: the switch still works for this tab */ }
}
