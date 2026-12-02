import { afterEach, vi } from 'vitest';
import { asStudentRole, maySwitchToStudent, rememberStudentRole, rememberedStudentRole } from './studentRole.js';

describe('„Vaheta roll” helpers', () => {
  afterEach(() => { vi.restoreAllMocks(); window.localStorage.clear(); });

  it('only a teacher or an admin may switch', () => {
    expect(maySwitchToStudent(['teacher'])).toBe(true);
    expect(maySwitchToStudent(['admin'])).toBe(true);
    expect(maySwitchToStudent(['student'])).toBe(false);
    expect(maySwitchToStudent(['parent'])).toBe(false);
    expect(maySwitchToStudent(['finance'])).toBe(false);
    expect(maySwitchToStudent(undefined)).toBe(false);
  });

  it('the student side keeps the uid and carries the student role only', () => {
    const user = { uid: 't1', displayName: 'Kati', roles: ['teacher', 'admin'] };
    expect(asStudentRole(user)).toEqual({ uid: 't1', displayName: 'Kati', roles: ['student'], staffRoles: ['teacher', 'admin'], studentRole: true });
    expect(user.roles).toEqual(['teacher', 'admin']);
  });

  it('remembers the choice for this account on this device, and survives blocked storage', () => {
    rememberStudentRole('t1', true);
    expect(rememberedStudentRole('t1')).toBe(true);
    expect(rememberedStudentRole('t2')).toBe(false);
    rememberStudentRole('t1', false);
    expect(rememberedStudentRole('t1')).toBe(false);
    const blocked = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); }, removeItem: () => { throw new Error('blocked'); } };
    vi.spyOn(globalThis, 'localStorage', 'get').mockReturnValue(blocked);
    expect(() => rememberStudentRole('t1', true)).not.toThrow();
    expect(rememberedStudentRole('t1')).toBe(false);
  });
});
