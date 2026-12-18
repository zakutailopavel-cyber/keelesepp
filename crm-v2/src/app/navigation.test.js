import { navigation, navigationFor, settingsNavigation, studentNavigation } from './navigation.js';

describe('application navigation roles', () => {
  it('exposes the learning library only to administrators and teachers', () => {
    expect(navigation.find((item) => item.to === '/library')?.roles).toEqual(['admin', 'teacher']);
    expect(navigation.find((item) => item.to === '/groups')?.roles).toEqual(['admin', 'teacher']);
    expect(navigation.find((item) => item.to === '/parents')?.roles).toEqual(['admin', 'teacher']);
    expect(navigation.find((item) => item.to === '/parent')?.roles).toEqual(['parent']);
    expect(navigation.find((item) => item.to === '/student')?.roles).toEqual(['student']);
    expect(settingsNavigation.roles).toEqual(expect.arrayContaining(['admin', 'teacher', 'student', 'parent', 'finance']));
  });

  it('gives a pure student and a pure parent their own menu and keeps the full one for staff', () => {
    expect(navigationFor(['student']).map((item) => item.label)).toEqual(['Täna', 'Harjuta', 'Ülesanded', 'Kursus', 'Sõnad', 'Suhtlus', 'Tahvel', 'Minu vead', 'Minu areng', 'Lemmik']);
    expect(navigationFor(['student'])).toBe(studentNavigation);
    expect(studentNavigation.map((item) => item.to)).toContain('/board');
    expect(navigationFor(['student', 'parent'])).toBe(navigation);
    expect(navigationFor(['teacher'])).toBe(navigation);
    expect(navigationFor(['parent']).map((item) => item.label)).toEqual(['Minu pere', 'Ülesanded', 'Suhtlus', 'Tahvel']);
    expect(navigationFor(['parent', 'teacher'])).toBe(navigation);
  });
  it('shows „Teated” in the menu to admins only, right after „Suhtlus”', () => {
    const admin = navigationFor(['admin']).map((item) => item.to);
    expect(admin.indexOf('/messages/teated')).toBe(admin.indexOf('/messages') + 1);
    expect(navigation.find((item) => item.to === '/messages/teated')?.roles).toEqual(['admin']);
  });
});

describe('pilot menu (owner 2026-12-18)', () => {
  it('„Piloot” is for admins; „Pimehindamine” for staff behind the rater flag', () => {
    expect(navigation.find((item) => item.to === '/piloot')?.roles).toEqual(['admin']);
    expect(navigation.find((item) => item.to === '/pimehindamine')).toMatchObject({ onlyWith: 'rater' });
  });
});
