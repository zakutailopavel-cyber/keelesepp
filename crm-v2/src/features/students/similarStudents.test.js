import { similarStudents } from './similarStudents.js';

const cards = [
  { id: 'a', name: 'Marek Kask', active: true },
  { id: 'b', name: 'Mari Tamm', active: true },
  { id: 'c', name: 'Marek', active: false },
  { id: 'd', name: 'Kask Marek', active: true },
];

it('finds the same child by the same name or the name plus a surname (Oleksiy 2026-10-24)', () => {
  expect(similarStudents('Marek', cards).map((card) => card.id)).toEqual(['a']);
  expect(similarStudents('Marek Kask', cards).map((card) => card.id)).toEqual(['a', 'd']);
  expect(similarStudents('Mari', cards).map((card) => card.id)).toEqual(['b']);
  expect(similarStudents('Maria', cards)).toEqual([]);
  expect(similarStudents('Marek Kask', cards, { excludeId: 'a' }).map((card) => card.id)).toEqual(['d']);
  expect(similarStudents('', cards)).toEqual([]);
});
