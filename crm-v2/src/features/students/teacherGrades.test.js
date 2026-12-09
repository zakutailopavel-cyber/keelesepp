import { describe, expect, it } from 'vitest';
import { gradePercent, teacherGradesByLamp, withTeacherGrade, TEACHER_LABEL } from './teacherGrades.js';
import { buildBrainSummary, confidenceOf, lampState, LAMP_STATE } from './brainSummary.js';

// SYSTEM_MAP fix 5 (2026-12-10): the teacher's grades are a separate signal in the lamps. Fictional data only.
const now = Date.parse('2026-12-10T12:00:00Z');
const daysAgo = (n) => new Date(now - n * 864e5).toISOString();
const sheet = (types) => ({ blocks: types.map((type, i) => ({ id: `b${i}`, type })) });
const helpers = { lampState, confidenceOf, stateLabels: LAMP_STATE };

describe('teacherGradesByLamp', () => {
  it('gives skill grades to their lamps and an overall grade to the skills the sheet trains', () => {
    const out = teacherGradesByLamp({ now, assignments: [
      { id: 'a', reviewedAt: daysAgo(3), teacherGrade: 2, skillGrades: { Grammatika: 2, Lugemine: 4, Kuulamine: 2 } },
      { id: 'b', reviewedAt: daysAgo(5), teacherGrade: 3, worksheetDoc: sheet(['gaps', 'vocab']) },
      { id: 'c', reviewedAt: daysAgo(200), teacherGrade: 1, worksheetDoc: sheet(['gaps']) }, // too old
      { id: 'd', reviewedAt: daysAgo(1), teacherGrade: 5, worksheetDoc: sheet(['image']) }, // trains no named skill
    ] });
    expect(out.grammar).toMatchObject({ avg: 2.5, count: 2 });
    expect(out.input).toMatchObject({ avg: 3, count: 1 });
    expect(out.vocabulary).toMatchObject({ avg: 3, count: 1, text: '3 / 5 · 1 töö' });
    expect(out.speaking).toBeUndefined();
  });

  it('uses the skill map only where no work was graded, any key case', () => {
    const out = teacherGradesByLamp({ now, assignments: [{ reviewedAt: daysAgo(2), skillGrades: { Grammatika: 4 } }], skillMap: { rääkimine: 70, Rääkimine: 50, Grammatika: 10 } });
    expect(out.speaking).toEqual({ map: 60, text: '60 % oskuste kaardil' });
    expect(out.grammar.avg).toBe(4);
  });

  it('reads a grade average on the skill-grade scale', () => {
    expect(gradePercent(3)).toBe(65);
    expect(gradePercent(3.5)).toBe(73);
    expect(gradePercent(5)).toBe(95);
  });
});

describe('withTeacherGrade', () => {
  const good = { key: 'grammar', state: 'good', stateLabel: 'samas tempos', pct: 40, value: '40 %', confidence: 'kindel', facts: [{ label: 'nr 1 viga', value: 'x' }, { label: 'b', value: 'y' }, { label: 'c', value: 'z' }] };
  it('puts the grade first among the facts and never changes the % or raises a lamp', () => {
    const lamp = withTeacherGrade(good, { avg: 5, count: 4, pct: 95, text: '5 / 5 · 4 tööd' }, helpers);
    expect(lamp.facts[0]).toEqual({ label: TEACHER_LABEL, value: '5 / 5 · 4 tööd' });
    expect(lamp.facts.map((f) => f.label)).toEqual([TEACHER_LABEL, 'nr 1 viga', 'b']);
    const input = withTeacherGrade({ key: 'input', state: 'good', value: '84 % · 62 %', facts: [{ label: 'lugemine', value: '84 %' }, { label: 'kuulamine', value: '62 %' }, { label: 'Kontroll 2', value: '78 % · hinne 4' }] }, { avg: 4, count: 1, pct: 80, text: '4 / 5 · 1 töö' }, helpers);
    expect(input.facts.map((f) => f.label)).toEqual([TEACHER_LABEL, 'kuulamine', 'Kontroll 2']);
    expect(lamp).toMatchObject({ state: 'good', pct: 40, value: '40 %' });
  });
  it('lowers a „korras” lamp to „jälgi” on low grades from two works', () => {
    expect(withTeacherGrade(good, { avg: 2, count: 2, pct: 45, text: '2 / 5' }, helpers)).toMatchObject({ state: 'watch', stateLabel: 'õpetaja hinne madal', teacherLow: true });
    expect(withTeacherGrade(good, { avg: 2, count: 1, pct: 45, text: '2 / 5' }, helpers).state).toBe('good');
  });
  it('fills an empty lamp, esialgne with one work', () => {
    const empty = { key: 'speaking', state: 'none', value: '', facts: [], need: 'andmeid pole' };
    expect(withTeacherGrade(empty, { avg: 4, count: 1, pct: 80, text: '4 / 5 · 1 töö' }, helpers)).toMatchObject({ state: 'watch', stateLabel: 'esialgne', early: true, teacherOnly: true, value: '4 / 5' });
    expect(withTeacherGrade(empty, { avg: 4, count: 3, pct: 80, text: '4 / 5 · 3 tööd' }, helpers)).toMatchObject({ state: 'good', confidence: 'keskmine', source: 'Õpetaja hinne · 3 kontrollitud tööd' });
    expect(withTeacherGrade({ key: 'regularity', state: 'good', facts: [] }, { avg: 1, count: 5, pct: 20, text: '' }, helpers).facts).toEqual([]);
  });
});

describe('buildBrainSummary with teacher grades', () => {
  it('shows the grade in the lamp and leaves the speech level alone', () => {
    const student = { id: 's1', name: 'Jaan Kask', level: 'A2', targetLevel: 'B1', subject: 'Eesti keel', skillMap: {} };
    const assignments = [1, 2].map((n) => ({ id: `w${n}`, status: 'done', completedAt: daysAgo(n), reviewedAt: daysAgo(n), teacherGrade: 4, skillGrades: { Rääkimine: 4 }, score: { correct: 5, total: 10 } }));
    const brain = buildBrainSummary({ summary: { criteria: [] }, student, assignments, now });
    const speaking = brain.lamps.find((l) => l.key === 'speaking');
    expect(speaking.facts[0]).toEqual({ label: TEACHER_LABEL, value: '4 / 5 · 2 tööd' });
    expect(speaking).toMatchObject({ state: 'good', teacherOnly: true });
    expect(speaking.speech).toBeUndefined();
    expect(brain.thin).toBe(true); // teacher grades alone do not make a firm picture
  });
});
