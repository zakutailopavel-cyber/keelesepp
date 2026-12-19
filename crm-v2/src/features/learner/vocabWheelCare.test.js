// fictional learner only (public repo)
import { describe, expect, it } from 'vitest';
import { goalsView } from './observationModel.js';
import { intentAction, intentState, intentStates, needTask, recommendations, stateWeight, taskAction, taskLast } from './vocabWheelCare.js';
import { vocabWheelView } from './vocabWheel.js';

const IT = { id: 'a1', s: 'TERV', ru: 'есть ли места у врача', et: 'Kas perearsti nimistus on vabu kohti?', date: '2026-12-06' };
const rec = (o) => ({ id: 'o1', studentId: 's1', ruleId: 'vw-i:a1', goal: true, status: 'open', correct: IT.et, createdAt: '2026-12-08T10:00:00Z', checks: [], ...o });

describe('intent states', () => {
  it('check → confirmed (a later topic word is only a hint) → closed when the goal is mastered', () => {
    expect(intentState(IT, [], []).state).toBe('check');
    expect(intentState(IT, [rec()], []).state).toBe('confirmed');
    const words = [{ w: 'nimistu', s: 'TERV', d: ['2026-12-12'] }];
    expect(intentState(IT, [rec()], words)).toMatchObject({ state: 'confirmed', heard: { w: 'nimistu', date: '2026-12-12' } });
    // a word he already used before the intent is no hint
    expect(intentState(IT, [rec()], [{ w: 'perearst', d: ['2026-11-01', '2026-12-12'] }]).heard).toBeNull();
    expect(intentState(IT, [rec({ goal: false })], words).state).toBe('dismissed');
    expect(intentState(IT, [rec({ status: 'mastered', goal: false })], []).state).toBe('closed');
  });
  it('the ready task asks for the very sentence he could not say (or checks understanding)', () => {
    expect(needTask(IT, { record: rec({ correct: 'Kas teil on vabu kohti?' }) }).text).toContain('„Kas teil on vabu kohti?”');
    expect(needTask(IT, { record: rec({ skill: 'kuulamine' }) }).format).toBe('Kuulamine');
  });
  it('weights: a guess 0, confirmed 3, set aside or closed 0; set-aside ones leave the wheel', () => {
    expect([undefined, { state: 'check' }, { state: 'confirmed' }, { state: 'dismissed' }, { state: 'closed' }].map(stateWeight)).toEqual([0, 0, 3, 0, 0]);
    const doc = { today: '2026-12-18', words: [], intents: [IT] };
    const states = intentStates(doc, [rec({ goal: false })]);
    expect(vocabWheelView(doc, undefined, 'all', { states }).sectors.find((s) => s.key === 'TERV').intents).toEqual([]);
  });
});

describe('teacher actions', () => {
  it('confirm, edit and dismiss write one learnerObservations record per intent', () => {
    const add = intentAction({ studentId: 's1', intent: IT, sectorName: 'Tervis ja keha', kind: 'understand', user: { uid: 't' }, now: Date.parse('2026-12-18') }).add;
    expect(add).toMatchObject({ ruleId: 'vw-i:a1', goal: true, skill: 'kuulamine', said: '', correct: IT.et, ruleTitle: 'Tervis ja keha' });
    expect(add.context).toBe('Ei saanud aru: есть ли места у врача (06.12)');
    const upd = intentAction({ studentId: 's1', intent: IT, action: 'dismiss', observations: [rec()] }).update;
    expect(upd[0]).toBe('o1');
    expect(upd[1].goal).toBe(false);
    expect(intentAction({ studentId: 's1', intent: IT, action: 'edit', correct: 'Kas teil on vabu kohti?', observations: [rec()] }).update[1].correct).toBe('Kas teil on vabu kohti?');
  });
  it('a task mark is a check on one record per topic', () => {
    const now = Date.parse('2026-12-18T10:00:00Z');
    const { add } = taskAction({ studentId: 's1', sector: { key: 'TERV', name: 'Tervis ja keha' }, result: 'hint', user: { uid: 't' }, now });
    expect(add).toMatchObject({ ruleId: 'vw-t:TERV', goal: false, help: 'hint' });
    expect(taskLast([{ ...add, id: 'k' }], 'TERV')).toEqual({ result: 'hint', at: '2026-12-18' });
    const upd = taskAction({ studentId: 's1', sector: { key: 'TERV' }, result: 'self', observations: [{ ...add, id: 'k' }], now: now + 1000 }).update;
    expect(upd[1].checks).toHaveLength(1);   // the same day replaces
    expect(upd[1].checks[0].result).toBe('self');
  });
  it('the goals block leaves out task marks and set-aside intents, keeps confirmed ones as goals', () => {
    const v = goalsView([rec(), rec({ id: 'o2', ruleId: 'vw-i:b', goal: false }), { id: 'o3', studentId: 's1', ruleId: 'vw-t:TERV', goal: false, status: 'open' }]);
    expect(v.goals.map((o) => o.id)).toEqual(['o1']);
    expect(v.notes).toEqual([]);
  });
});

describe('recommendations', () => {
  it('1) the topic with the heaviest open need, 2) the thinnest other topic', () => {
    const doc = { today: '2026-12-18', words: [{ w: 'buss', s: 'REIS', l: 'A2', n: 3, last: '2026-12-10', d: ['2026-12-01', '2026-12-05', '2026-12-10'] }], intents: [IT] };
    const states = intentStates(doc, [rec()]);
    const r = recommendations(vocabWheelView(doc, undefined, 'all', { states }), states);
    expect(r.map((x) => [x.label, x.sector.key])).toEqual([['Kinnista', 'TERV'], ['Uuri', 'ISIK']]);
    expect(r[0].why).toBe('1× ei leidnud sõna (kinnitatud)');
    expect(r[0].need.id).toBe('a1');
    const und = intentStates(doc, [rec({ skill: 'kuulamine' })]);
    expect(recommendations(vocabWheelView(doc, undefined, 'all', { states: und }), und)[0].why).toBe('1× ei saanud aru (kinnitatud)');
  });
  it('four guesses in one topic do not outweigh one confirmed need in another (Astra 2026-12-18)', () => {
    const guesses = [1, 2, 3, 4].map((i) => ({ ...IT, id: `g${i}`, s: 'REIS' }));
    const doc = { today: '2026-12-18', words: [], intents: [IT, ...guesses] };
    const states = intentStates(doc, [rec()]);
    const view = vocabWheelView(doc, undefined, 'all', { states });
    expect(view.next.key).toBe('TERV');
    const r = recommendations(view, states);
    expect(r[0].sector.key).toBe('TERV');
    expect(r[0].need.id).toBe('a1');
    // guesses only: „Kinnista” falls back to the words (the thinnest topic), no guess becomes its need
    const none = intentStates(doc, []);
    const r2 = recommendations(vocabWheelView(doc, undefined, 'all', { states: none }), none);
    expect(r2[0].sector.key).toBe('ISIK');
    expect(r2[0].need).toBeNull();
  });
});
