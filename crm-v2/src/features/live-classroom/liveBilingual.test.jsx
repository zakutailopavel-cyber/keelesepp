import { describe, expect, it } from 'vitest';
import { filterLabel, liveLines } from './liveSpeech.js';

// Kakskeelne tuvastus (2026-12-21): the Mac writes a Russian line in Cyrillic with lang 'ru' and filter 'foreign'
describe('live lines in two languages', () => {
  it('keeps the Russian line\'s language and labels it „RU”, the rest by their filter', () => {
    const { lines } = liveLines([
      { seq: 1, startMs: 1000, text: 'Подождите, я не понял.', lang: 'ru', langP: 0.99, filter: 'foreign', status: 'done' },
      { seq: 2, startMs: 3000, text: 'Nii zda što', filter: 'foreign', status: 'done' },
      { seq: 3, startMs: 5000, text: 'Ma lähen', filter: 'fragment', status: 'done' },
      { seq: 4, startMs: 7000, text: 'Ma lähen homme kooli.', status: 'done', lang: 'xx' },
    ]);
    expect(lines.map((l) => l.lang)).toEqual(['ru', '', '', '']);
    expect(lines.map(filterLabel)).toEqual(['RU', 'teine keel', 'pooleli', '']);
  });
});
