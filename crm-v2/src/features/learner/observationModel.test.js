import { describe, expect, it } from 'vitest';
import { checkPatch, checkQuestion, goalSheetSource, goalsView, isMastered, newObservation, stepOf } from './observationModel.js';

const NOW = Date.parse('2026-12-16T10:00:00Z');
const DAY = 86400000;
const user = { uid: 't1', displayName: 'Õpetaja' };

describe('observationModel (pedagogy pilot P2–P5, owner 2026-12-16)', () => {
  it('a new goal is due today; texts are trimmed and unknown values fall back', () => {
    const o = newObservation({ studentId: 's1', said: '  Ma tahan ostma  uue telefoni ', correct: 'Ma tahan osta uue telefoni', ruleId: 'tahan-hakkan', skill: 'x', help: 'y', user, now: NOW });
    expect(o).toMatchObject({ studentId: 's1', skill: 'raakimine', help: 'self', said: 'Ma tahan ostma uue telefoni', goal: true, status: 'open', nextCheck: '2026-12-16', createdByUid: 't1', checks: [] });
    expect(newObservation({ studentId: 's1', said: 'x', goal: false, now: NOW }).nextCheck).toBe('');
  });
  it('the next check follows the result: alone 7 days, hint 3, wrong 1, no chance stays due', () => {
    const o = newObservation({ studentId: 's1', said: 'a', now: NOW });
    expect(checkPatch(o, 'self', { user, now: NOW }).nextCheck).toBe('2026-12-23');
    expect(checkPatch(o, 'hint', { now: NOW }).nextCheck).toBe('2026-12-19');
    expect(checkPatch(o, 'wrong', { now: NOW }).nextCheck).toBe('2026-12-17');
    expect(checkPatch(o, 'na', { now: NOW }).nextCheck).toBe('2026-12-16');
  });
  it('mastered only when alone on two days a week apart (a delayed check), then no longer a goal', () => {
    let o = newObservation({ studentId: 's1', said: 'a', now: NOW });
    o = { ...o, ...checkPatch(o, 'self', { now: NOW }) };
    expect(o.status).toBe('open');
    const same = { ...o, ...checkPatch(o, 'self', { now: NOW + 2 * DAY }) };
    expect(same.status).toBe('open');
    o = { ...o, ...checkPatch(o, 'self', { now: NOW + 7 * DAY }) };
    expect(o).toMatchObject({ status: 'mastered', goal: false, nextCheck: '' });
    expect(isMastered([{ at: '2026-12-01', result: 'self' }, { at: '2026-12-02', result: 'self' }])).toBe(false);
    expect(stepOf(o).key).toBe('mastered');
  });
  it('the step: the last real result (no chance is not a result)', () => {
    const o = { help: 'wrong', checks: [{ at: 'x', result: 'hint' }, { at: 'y', result: 'na' }] };
    expect(stepOf(o).key).toBe('hint');
    expect(stepOf({ help: 'self', checks: [] }).key).toBe('self');
  });
  it('goals view: goals first by due date, 2 shown, notes and mastered apart', () => {
    const mk = (id, extra) => ({ id, studentId: 's1', status: 'open', goal: true, createdAt: '2026-12-01', ...extra });
    const v = goalsView([mk('a', { nextCheck: '2026-12-20' }), mk('b', { nextCheck: '2026-12-10' }), mk('c', { nextCheck: '2026-12-16' }),
      mk('d', { goal: false, nextCheck: '2026-12-01' }), mk('e', { status: 'mastered' })], { now: NOW });
    expect(v.goals.map((o) => o.id)).toEqual(['b', 'c']);
    expect(v.moreGoals.map((o) => o.id)).toEqual(['a']);
    expect(v.due.map((o) => o.id)).toEqual(['d', 'b', 'c']);
    expect(v.notes.map((o) => o.id)).toEqual(['d']);
    expect(v.mastered.map((o) => o.id)).toEqual(['e']);
  });
  it('a check question by rule, a practice sheet source from goals with a fix', () => {
    expect(checkQuestion({ ruleId: 'tahan-hakkan' })).toMatch(/tahad/);
    expect(checkQuestion({})).toMatch(/uus küsimus/);
    const src = goalSheetSource([{ id: 'g1', said: 'ma tahan ostma', correct: 'ma tahan osta', ruleId: 'tahan-hakkan' }, { id: 'g2', said: 'ainult märkus' }]);
    expect(src).toEqual({ errors: [{ said: 'ma tahan ostma', corrected: 'ma tahan osta', kind: 'vorm', source: 'gec' }], ruleId: 'tahan-hakkan', ids: ['g1'] });
  });
});
