import { describe, expect, it } from 'vitest';
import { printFileTitle } from './printTitle.js';

describe('printFileTitle — the PDF file name of a sheet', () => {
  it('lesson id, title and phase', () => {
    expect(printFileTitle({ lessonId: 'a2-003', title: 'Olen, elan, räägin', phase: 'practice', phaseLabel: '2 Harjuta' })).toBe('A2-003 Olen, elan, räägin — 2 Harjuta');
  });
  it('falls back to the phase name and drops characters a file name cannot hold', () => {
    expect(printFileTitle({ lessonId: 'k56-002', title: 'Värvid / 1', phase: 'discover' })).toBe('K56-002 Värvid 1 — Avasta');
  });
  it('a new sheet without an id, and no phase twice', () => {
    expect(printFileTitle({ lessonId: 'new', title: 'Harjuta: lihtminevik', phase: 'practice' })).toBe('Harjuta lihtminevik');
    expect(printFileTitle({})).toBe('');
  });
});
