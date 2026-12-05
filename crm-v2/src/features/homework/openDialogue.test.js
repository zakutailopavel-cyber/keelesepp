import { describe, expect, it } from 'vitest';
import { calculateWorksheetResult, isOpenBlank, parseFillText, worksheetProgress } from './worksheetPlayer.js';

const talk = { id: 'd', type: 'dialogue', lines: [
  { speaker: 'A', text: 'Kas sa nõustud?' },
  { speaker: 'B', text: '[vastus — väljenda oma nõusolekut ja põhjenda]' },
  { speaker: 'A', text: '[jätka teemat]' },
  { speaker: 'B', text: '[vastus]' },
] };

describe('open dialogue answers (Jaroslav 2026-11-30)', () => {
  it('tells a prompt from a real answer', () => {
    expect(isOpenBlank('vastus — väljenda oma arvamust')).toBe(true);
    expect(isOpenBlank('jätka teemat')).toBe(true);
    expect(isOpenBlank('vastus')).toBe(true);
    expect(isOpenBlank('läksin')).toBe(false);
    expect(isOpenBlank('olen käinud')).toBe(false);
    expect(isOpenBlank('oma')).toBe(false);
    expect(isOpenBlank('sinu')).toBe(false);
    expect(isOpenBlank('tõstata uus aspekt')).toBe(true);
    expect(parseFillText('Eile ma [läksin] kooli.')[1]).toMatchObject({ type: 'blank', answer: 'läksin', open: false });
  });
  it('does not score a talk sheet but still counts it as answered', () => {
    expect(calculateWorksheetResult([talk], { d_1_0: 'Jah, sest…' }).score).toBe(null);
    expect(worksheetProgress([talk], { d_1_0: 'Jah' })).toMatchObject({ total: 3 });
  });
  it('scores „Ma võtan [oma] raamatu.” as before (Dot, 2026-11-30)', () => {
    const fill = { id: 'f', type: 'fill', text: 'Ma võtan [oma] raamatu.' };
    expect(calculateWorksheetResult([fill], { f_0: 'oma' }).score).toEqual({ correct: 1, total: 1, pct: 100 });
  });
  it('still scores real gaps next to open ones', () => {
    const mixed = { id: 'm', type: 'dialogue', lines: [{ speaker: 'A', text: 'Eile ma [läksin] kinno.' }, { speaker: 'B', text: '[vastus]' }] };
    expect(calculateWorksheetResult([mixed], { m_0_0: 'läksin' }).score).toEqual({ correct: 1, total: 1, pct: 100 });
  });
});
