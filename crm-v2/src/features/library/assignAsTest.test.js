import { describe, expect, it } from 'vitest';
import { looksLikeTest } from './assignAsTest.js';

describe('looksLikeTest: the „Kontrolltöö / eksam” box is ticked by default (owner 2026-12-25)', () => {
  it('a mock exam, a control test, an assessment lesson and an exam sheet', () => {
    expect(looksLikeTest({ title: '9. klassi proovieksam 1 (e-eksami vormis)' })).toBe(true);
    expect(looksLikeTest({ title: 'Kontroll 3 — igapäevaelu' })).toBe(true);
    expect(looksLikeTest({ title: 'Tund', source: { roadmapKind: 'assessment' } })).toBe(true);
    expect(looksLikeTest({ title: 'Tund', source: { lessonTypeLabel: 'Kontrolltöö' } })).toBe(true);
    expect(looksLikeTest({ title: 'Leht', source: { worksheetDoc: { blocks: [{ type: 'exampart' }, { type: 'choice' }] } } })).toBe(true);
  });
  it('an ordinary lesson is not', () => {
    expect(looksLikeTest({ title: 'Minu päev', source: { lessonTypeLabel: 'Harjutused', worksheetDoc: { blocks: [{ type: 'choice' }] } } })).toBe(false);
    expect(looksLikeTest({})).toBe(false);
  });
});
