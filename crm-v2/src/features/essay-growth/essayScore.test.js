import { describe, expect, it } from 'vitest';
import { essayRecord, essayScores, essayTotal, marksOf, nativeGrade, spellingPoints } from './essayScore.js';

describe('spellingPoints (Harno 9. klass)', () => {
  it.each([[0, 10], [2, 10], [3, 8], [4, 8], [5, 6], [8, 6], [9, 3], [11, 3], [12, 1], [40, 1], [-3, 10], ['7', 6]])('%s errors → %s p', (errors, points) => {
    expect(spellingPoints(errors)).toBe(points);
  });
});

describe('essay scores and total', () => {
  it('9. klass: spelling derived, other marks snapped to Harno values', () => {
    const scores = essayScores({ grade: '9', errors: 11, marks: { sisu: 12, sonavara: 3, ulesehitus: 9 } });
    expect(scores).toEqual({ sisu: 10, oigekiri: 3, sonavara: 3, ulesehitus: 5 });
    expect(essayTotal({ grade: '9', words: 214, scores })).toBe(21);
  });
  it('9. klass: under 150 words = 0, 150 counts', () => {
    const scores = { sisu: 10, oigekiri: 3, sonavara: 3, ulesehitus: 2 };
    expect(essayTotal({ grade: '9', words: 149, scores })).toBe(0);
    expect(essayTotal({ grade: '9', words: 150, scores })).toBe(18);
  });
  it('12. klass: 0–5 × weights 5/4/2/1, max 60, under 250 words = 0', () => {
    const scores = essayScores({ grade: '12', marks: { sisu: 4, oigsus: 3, stiil: 5, vorm: 9 } });
    expect(scores).toEqual({ sisu: 20, oigsus: 12, stiil: 10, vorm: 5 });
    expect(essayTotal({ grade: '12', words: 410, scores })).toBe(47);
    expect(essayTotal({ grade: '12', words: 249, scores })).toBe(0);
    expect(marksOf({ grade: '12', scores })).toEqual({ sisu: 4, oigsus: 3, stiil: 5, vorm: 5 });
  });
  it('essayRecord has exactly the fields the rules allow', () => {
    const r = essayRecord({ studentId: 's1', lessonId: 'l1', date: '2026-12-16', title: '  Minu  lemmikkoht ', words: '214', errors: 11, marks: { sisu: 10, sonavara: 3, ulesehitus: 2 }, note: 'Hea.', grade: 9, user: { uid: 'u1' }, now: Date.parse('2026-12-16T10:00:00Z') });
    expect(Object.keys(r).sort()).toEqual(['createdAt', 'createdByUid', 'date', 'errors', 'grade', 'lessonId', 'note', 'released', 'scores', 'studentId', 'title', 'total', 'updatedAt', 'words']);
    expect(r).toMatchObject({ title: 'Minu lemmikkoht', words: 214, grade: '9', total: 18, released: false, createdByUid: 'u1' });
  });
});

describe('nativeGrade', () => {
  it.each([
    [{ subject: 'Emakeel', level: '9. klass' }, '9'],
    [{ subject: 'Eesti keel', level: '12. klass' }, '12'],
    [{ subject: 'Eesti keel', level: '12. klass emakeel' }, '12'],
    [{ subject: 'Eesti keel', level: 'EK9' }, '9'],
    [{ subject: 'Matemaatika', level: '9. klass' }, ''],
    [{ subject: 'Eesti keel', level: 'B1' }, ''],
    [{ subject: 'Emakeel', level: '7. klass' }, ''],
    [{ subject: 'Matemaatika', level: '9. klass', enrollments: [{ subject: 'Emakeel', level: '9. klass', active: true }] }, '9'],
    [{ enrollments: [{ subject: 'Emakeel', level: '12. klass', active: false }] }, ''],
    [{ course: 'ek12' }, '12'],
  ])('%j → %s', (student, grade) => expect(nativeGrade(student)).toBe(grade));
});
