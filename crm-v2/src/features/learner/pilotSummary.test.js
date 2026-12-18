import { describe, expect, it } from 'vitest';
import { agreement, buildRatingSet, disagreements, shuffledCodes } from './blindRating.js';
import { checkPatch } from './observationModel.js';
import { goalRow, newPilot, pilotSummary, probeOf } from './pilotSummary.js';

const NOW = Date.parse('2030-01-20T12:00:00Z');
const g = (id, checks = [], created = '2030-01-01T09:00:00Z', extra = {}) => ({ id, studentId: 's1', ruleTitle: id, createdAt: created, goal: true, status: 'open', checks, ...extra });
const mark = (day, result, extra = {}) => ({ at: `2030-01-${day}T10:00:00Z`, result, ...extra });

describe('pilot summary', () => {
  it('takes the first mark of days 6–9 as the probe', () => {
    const p = probeOf(g('a', [mark('03', 'hint'), mark('08', 'self'), mark('09', 'wrong')]));
    expect(p).toMatchObject({ opens: '2030-01-07', closes: '2030-01-10' });
    expect(p.mark.result).toBe('self');
  });

  it('sorts goals into checked, skipped, form not heard, due and waiting', () => {
    const rows = [
      goalRow(g('a', [mark('08', 'self', { noModel: true, newSituation: true })]), { now: NOW }),
      goalRow(g('b', [mark('02', 'self')]), { now: NOW }),
      goalRow(g('c', [mark('08', 'na', { reason: 'notHeard' })]), { now: NOW }),
      goalRow(g('d', [], '2030-01-13T09:00:00Z'), { now: NOW }),
      goalRow(g('e', [], '2030-01-18T09:00:00Z'), { now: NOW }),
    ];
    expect(rows.map((r) => r.state)).toEqual(['checked', 'skipped', 'notHeard', 'due', 'waiting']);
    expect(rows[0].confirmed).toBe(true);
  });

  it('counts shares only with enough probes and splits the substitute', () => {
    const cards = [{ id: 'x_2030-01-08', enough: 'yes', result: { help: 'self' }, status: 'confirmed', date: '2030-01-08' }, { id: 'y', status: 'draft', date: '2030-01-05' }];
    const goals = [
      g('a', [mark('08', 'self', { by: 'substitute', lesson: 'handover:x_2030-01-08' })]),
      g('b', [mark('08', 'hint')]),
      g('c'),
    ];
    const s = pilotSummary(goals, { now: NOW, cards });
    expect(s).toMatchObject({ checked: 2, self: 1, hint: 1, skipped: 1, planned: 3, selfPct: null });
    expect(s.sub).toEqual({ checked: 1, self: 1 });
    expect(s.own).toEqual({ checked: 1, self: 0 });
    expect(s.rows[0].enough).toBe('yes');
    expect(s.cards).toMatchObject({ done: 1, unprepared: 1, yes: 1 });
    const many = Array.from({ length: 10 }, (_, i) => g(`m${i}`, [mark('08', i < 6 ? 'self' : 'wrong')]));
    expect(pilotSummary(many, { now: NOW }).selfPct).toBe(60);
  });

  it('keeps the teacher’s two ticks on the mark only when ticked', () => {
    const p = checkPatch(g('a'), 'self', { now: NOW, conditions: { noModel: true, newSituation: false } });
    expect(p.checks[0].noModel).toBe(true);
    expect('newSituation' in p.checks[0]).toBe(false);
    expect(newPilot({ startDate: '2030-01-01', now: NOW })).toMatchObject({ endDate: '2030-01-29', studentIds: [], goalIds: [], status: 'active' });
  });
});

describe('blind rating', () => {
  it('codes say nothing about the order and the key stays apart', () => {
    let n = 0;
    const random = () => [0.9, 0.1, 0.5][n++ % 3];
    expect(shuffledCodes(3, random).sort()).toEqual(['V-01', 'V-02', 'V-03']);
    const { set, key } = buildRatingSet({ raterUids: ['a', 'b', 'a'], picked: [{ goal: 'g1', situation: 's1', studentId: 's', observationId: 'o1', teacherMark: 'self' }, { goal: 'g2', observationId: 'o2' }], random });
    expect(set.raterUids).toEqual(['a', 'b']);
    expect(JSON.stringify(set)).not.toMatch(/o1|"s"/);
    expect(Object.values(key.items).map((k) => k.observationId).sort()).toEqual(['o1', 'o2']);
  });

  it('agreement leaves „Ei saa hinnata” out and gives κ', () => {
    const codes = ['V-01', 'V-02', 'V-03', 'V-04'];
    const a = { 'V-01': 'self', 'V-02': 'hint', 'V-03': 'wrong', 'V-04': 'na' };
    const b = { 'V-01': 'self', 'V-02': 'self', 'V-03': 'wrong', 'V-04': 'self' };
    const r = agreement(a, b, codes);
    expect(r).toMatchObject({ n: 3, same: 2, pct: 67, unrated: 1 });
    expect(r.kappa).toBeCloseTo(0.5, 2);
    expect(agreement({ 'V-01': 'self' }, { 'V-01': 'self' }, ['V-01']).kappa).toBeNull();
    expect(disagreements(a, b, codes)).toEqual(['V-02', 'V-04']);
  });
});
