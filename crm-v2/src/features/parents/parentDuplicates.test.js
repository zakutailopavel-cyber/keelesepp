import { describe, expect, it } from 'vitest';
import { duplicatesByParent, isPlaceholderName, matchesParentSearch, parentDuplicatePairs, parentFacts, parentLabel, reasonLabel } from './parentDuplicates.js';

const row = (parent, children = [], archivedChildren = []) => ({ parent: { active: true, ...parent }, children, archivedChildren });

describe('parentDuplicatePairs', () => {
  it('proposes a nameless card next to the parent of the same child, the nameless one is archived by default', () => {
    const vali = row({ id: 'vali', displayName: 'VALI', email: '' }, [], [{ id: 's1', name: 'Oskar T.' }]);
    const maria = row({ id: 'maria', displayName: 'Maria Tamm', email: 'm.tamm@example.com' }, [{ id: 's2', name: 'Oskar Tamm' }]);
    const liis = row({ id: 'liis', displayName: 'Liis Saar', email: 'liis@example.com' }, [{ id: 's3', name: 'Mia Saar' }]);
    const pairs = parentDuplicatePairs([vali, maria, liis]);
    expect(pairs).toHaveLength(1);
    expect(pairs[0].source.parent.id).toBe('vali');
    expect(pairs[0].keep.parent.id).toBe('maria');
    expect(pairs[0].label).toBe('Sama lapse nimi');
    expect(duplicatesByParent(pairs).get('vali')).toHaveLength(1);
  });

  it('the same name and phone; the card with an e-mail and a child stays', () => {
    const a = row({ id: 'a', displayName: 'Jaan Kask', email: 'jaan@example.com', phone: '+372 5123 4567' }, [{ id: 's1', name: 'Mari Kask' }]);
    const b = row({ id: 'b', displayName: 'Jaan  Kask', email: '', phone: '51234567' });
    const [pair] = parentDuplicatePairs([b, a]);
    expect(pair.keep.parent.id).toBe('a');
    expect(pair.label).toBe('Sama nimi ja telefon');
  });

  it('a mother and a father of the same child are not proposed; a dismissed pair neither', () => {
    const mother = row({ id: 'm', displayName: 'Anna Kask', email: 'anna@example.com', phone: '5111 1111' }, [{ id: 's1', name: 'Mari Kask' }]);
    const father = row({ id: 'f', displayName: 'Peeter Kask', email: 'peeter@example.com', phone: '5222 2222' }, [{ id: 's1', name: 'Mari Kask' }]);
    expect(parentDuplicatePairs([mother, father])).toEqual([]);
    const a = row({ id: 'a', displayName: 'Jaan Kask', email: 'x@example.com', notDuplicateParentIds: ['b'] });
    const b = row({ id: 'b', displayName: 'Jaan Kask', email: 'y@example.com' });
    expect(parentDuplicatePairs([a, b])).toEqual([]);
  });

  it('merged and inactive cards are left out', () => {
    const a = row({ id: 'a', displayName: 'Jaan Kask', email: 'x@example.com' });
    const b = row({ id: 'b', displayName: 'Jaan Kask', email: 'x@example.com', active: false, mergedIntoParentId: 'a' });
    expect(parentDuplicatePairs([a, b])).toEqual([]);
  });
});

describe('labels and search', () => {
  it('names a placeholder card and lists the facts', () => {
    expect(isPlaceholderName({ displayName: 'Vali' })).toBe(true);
    expect(parentLabel({ displayName: 'VALI' })).toBe('„VALI” (nimeta kaart)');
    expect(parentFacts(row({ displayName: 'VALI' }, [], [{ id: 's', name: 'Oskar' }]))).toBe('e-posti pole · 1 arhiveeritud laps');
    expect(parentFacts({ parent: { email: 'a@example.com', childName: 'Mia' } })).toBe('a@example.com · lapsed: Mia');
    expect(reasonLabel(['email', 'phone', 'name'])).toBe('Sama e-post, telefon ja nimi');
  });

  it('finds a parent by a child name or phone digits', () => {
    const r = row({ displayName: 'Liis Saar', phone: '+372 5555 0101' }, [{ id: 's', name: 'Mia Saar' }]);
    expect(matchesParentSearch(r, 'mia')).toBe(true);
    expect(matchesParentSearch(r, '0101')).toBe(true);
    expect(matchesParentSearch(r, 'kask')).toBe(false);
  });
});
