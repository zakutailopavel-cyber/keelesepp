import { describe, expect, it } from 'vitest';
import { mayPreview } from './AuthContext.jsx';

describe('read-only view of a student (owner 2026-10-27)', () => {
  it('an admin opens any view, a teacher only a student card, others none', () => {
    expect(mayPreview(['admin'], { user: { uid: 'p1' } })).toBe(true);
    expect(mayPreview(['teacher'], { user: { uid: 's1' }, studentId: 's1' })).toBe(true);
    expect(mayPreview(['teacher'], { user: { uid: 'p1' } })).toBe(false);
    expect(mayPreview(['student'], { studentId: 's1' })).toBe(false);
    expect(mayPreview(undefined, { studentId: 's1' })).toBe(false);
  });
});

describe('the read-only view survives a reload (owner 2026-12-04: „Ligipääs puudub” after the phone reloaded /student)', () => {
  it('reads back only a stored view with its owner; broken or empty storage gives none', async () => {
    const { readStoredPreview } = await import('./AuthContext.jsx');
    globalThis.sessionStorage.clear();
    expect(readStoredPreview()).toBeNull();
    globalThis.sessionStorage.setItem('keelesepp.preview', JSON.stringify({ user: { uid: 's1', roles: ['student'] }, studentId: 's1', ownerUid: 'a1' }));
    expect(readStoredPreview()).toMatchObject({ studentId: 's1', ownerUid: 'a1' });
    globalThis.sessionStorage.setItem('keelesepp.preview', JSON.stringify({ user: { uid: 's1' } }));
    expect(readStoredPreview()).toBeNull();
    globalThis.sessionStorage.setItem('keelesepp.preview', '{broken');
    expect(readStoredPreview()).toBeNull();
    globalThis.sessionStorage.clear();
  });
});
