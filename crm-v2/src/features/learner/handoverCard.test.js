import { describe, expect, it } from 'vitest';
import { cardIdFor, cardState, defaultHints, draftCard, expiresFor, handoverCheckPatch, lastAttempt, missing, needsSync, pickGoal, resultOf, resultText, substituteLessons } from './handoverCard.js';

const NOW = Date.parse('2030-01-08T10:00:00Z');
const goal = (over = {}) => ({ id: 'g1', studentId: 's1', said: 'Ma tahan muutma meie kohtumist.', correct: 'Ma tahan meie kohtumist muuta.', ruleId: 'ma-da-tegevusnimi',
  ruleTitle: 'tahan + da', help: 'wrong', goal: true, status: 'open', checks: [], nextCheck: '2030-01-05', createdAt: '2030-01-01T09:00:00Z', ...over });

describe('handover card', () => {
  it('lists only upcoming substitute lessons of one learner', () => {
    const list = substituteLessons([
      { id: 'a', studentId: 's1', occurrenceDate: '2030-01-10', time: '17:00', teacher: 'Õpetaja 2', teacherUid: 't2', substituteFor: { teacher: 'Õpetaja 1' } },
      { id: 'b', studentId: 's1', occurrenceDate: '2030-01-11', teacher: 'Õpetaja 1' },
      { id: 'c', studentId: 's1', occurrenceDate: '2030-01-01', substituteFor: { teacher: 'Õpetaja 1' } },
      { id: 'd', isGroup: true, studentId: 's1', occurrenceDate: '2030-01-12', substituteFor: {} },
    ], { today: '2030-01-08' });
    expect(list).toEqual([{ scheduleId: 'a', date: '2030-01-10', time: '17:00', teacherUid: 't2', teacher: 'Õpetaja 2', ownTeacher: 'Õpetaja 1' }]);
  });

  it('picks the goal that is due first and drafts the card from it', () => {
    const later = goal({ id: 'g2', nextCheck: '2030-01-20' });
    expect(pickGoal([later, goal()]).id).toBe('g1');
    const card = draftCard({ goal: goal(), lesson: { scheduleId: 'a', date: '2030-01-10', teacherUid: 't2', teacher: 'Õpetaja 2' }, user: { uid: 't1', displayName: 'Õpetaja 1' }, now: NOW });
    expect(card).toMatchObject({ studentId: 's1', scheduleId: 'a', date: '2030-01-10', forTeacherUid: 't2', observationId: 'g1', status: 'draft', result: null });
    expect(card.situation.prompt).toMatch(/pead|meeldib/);
    expect(card.hints[1]).toBe('Ütle lause algus: „Ma tahan…”');
    expect(card.expiresAt.toISOString()).toBe('2030-01-12T00:00:00.000Z');
    expect(missing(card)).toBe('');
    expect(missing({ ...card, situation: { prompt: ' ' } })).toMatch(/olukord/);
    expect(missing({ ...card, observationId: '' })).toMatch(/eesmärk/);
  });

  it('takes the newest real mark as the last attempt', () => {
    const g = goal({ checks: [{ at: '2030-01-03T10:00:00Z', result: 'hint' }, { at: '2030-01-05T10:00:00Z', result: 'na' }] });
    expect(lastAttempt(g)).toMatchObject({ date: '2030-01-03', help: 'hint' });
    expect(lastAttempt(goal())).toMatchObject({ date: '2030-01-01', help: 'wrong' });
    expect(defaultHints({ correct: 'Jah.' })[1]).toBe('Ütle lause algus.');
  });

  it('keeps the id to the lesson and its date', () => {
    expect(cardIdFor('abc', '2030-01-10')).toBe('abc_2030-01-10');
    expect(cardIdFor('a/b', '2030-01-10')).toBe('a_b_2030-01-10');
    expect(expiresFor('bad').getTime()).toBe(0);
  });

  it('records the substitute’s answer with its own time and name', () => {
    const r = resultOf({ help: 'na', reason: 'notHeard', noModel: true, user: { uid: 't2', displayName: 'Õpetaja 2' }, now: NOW });
    expect(r).toMatchObject({ help: 'na', reason: 'notHeard', noModel: true, newSituation: false, byUid: 't2', byName: 'Õpetaja 2' });
    expect(resultText(r)).toBe('Vormi ei kõlanud');
    expect(resultOf({ help: 'self', reason: 'notHeard' }).reason).toBe('');
    expect(resultText(resultOf({ help: 'self' }))).toBe('Sai ise');
  });

  it('puts the result on the goal once, keeping a newer mark in charge', () => {
    const card = { id: 'a_2030-01-10', observationId: 'g1', result: resultOf({ help: 'self', user: { displayName: 'Õpetaja 2' }, now: Date.parse('2030-01-10T17:30:00Z') }) };
    expect(needsSync(card)).toBe(true);
    expect(needsSync({ ...card, syncedAt: 'x' })).toBe(false);
    const patch = handoverCheckPatch(goal(), card);
    expect(patch.checks).toHaveLength(1);
    expect(patch.checks[0]).toMatchObject({ result: 'self', byName: 'Õpetaja 2', lesson: 'handover:a_2030-01-10', by: 'substitute' });
    expect(patch.nextCheck).toBe('2030-01-17');
    const again = handoverCheckPatch({ ...goal(), checks: patch.checks }, card);
    expect(again.checks).toHaveLength(1);
    const newer = { at: '2030-01-12T10:00:00Z', result: 'hint', byName: 'Õpetaja 1' };
    const kept = handoverCheckPatch(goal({ checks: [newer], nextCheck: '2030-01-15' }), card);
    expect(kept.checks.map((c) => c.result)).toEqual(['self', 'hint']);
    expect(kept.nextCheck).toBeUndefined();
    expect(handoverCheckPatch(goal(), { id: 'x' })).toBeNull();
  });

  it('says the card’s state', () => {
    expect(cardState(null).key).toBe('none');
    expect(cardState({ status: 'draft' }).key).toBe('draft');
    expect(cardState({ status: 'confirmed' }).key).toBe('confirmed');
    expect(cardState({ status: 'confirmed', result: { help: 'hint' } }).text).toBe('Tulemus: Abiga');
  });
});
