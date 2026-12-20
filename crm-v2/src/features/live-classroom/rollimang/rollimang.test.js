import { describe, expect, it } from 'vitest';
import {
  allowedTargets, closeVote, currentMoves, dealRoles, defaultPlan, ghostTask, maffiaChoice, nightState, normalizeGame, pickStory, planError,
  planRoles, resolveVote, speakQueue, startGame, storiesFor, storyParts, studentView, tallyVotes, toDay, toMorning, toNight, toVote, voteMirror, winnerOf,
} from './rollimang.js';
import { SCENARIOS, scenarioOf } from './scenarios.js';

const P = ['a', 'b', 'c', 'd'];
const ROLES = { a: 'maffia', b: 'komissar', c: 'arst', d: 'linlane' };
const base = (extra = {}) => normalizeGame({ ...startGame({ roomId: 'r', teacherUid: 't', scenario: 'maffia-tallinn-b2', playerUids: P, roles: ROLES, rules: {} }), ...extra });
const act = (uid, target, extra = {}) => ({ uid, target, game: 1, round: 1, phase: 'night', at: 1, ...extra });

describe('roles', () => {
  it('a default deck per group size', () => {
    expect(defaultPlan(4)).toEqual({ maffia: 1, komissar: 1, arst: 1, ajakirjanik: 0 });
    expect(defaultPlan(3)).toMatchObject({ maffia: 1, komissar: 0, arst: 1 });
    expect(defaultPlan(7).maffia).toBe(2);
    expect(defaultPlan(10).maffia).toBe(3);
    expect(planRoles(defaultPlan(5), 5)).toEqual(['maffia', 'komissar', 'arst', 'linlane', 'linlane']);
  });
  it('refuses impossible decks', () => {
    expect(planError(defaultPlan(2), 2)).toMatch(/vähemalt 3/);
    expect(planError({ maffia: 2, komissar: 1, arst: 1 }, 4)).toMatch(/liiga palju/);
    expect(planError({ maffia: 0 }, 4)).toMatch(/1–3/);
    expect(planError(defaultPlan(13), 13)).toMatch(/12/);
    expect(planError(defaultPlan(4), 4)).toBe('');
  });
  it('deals every role once, keeps the hand-picked ones', () => {
    const roles = dealRoles(P, defaultPlan(4), { random: () => 0.3 });
    expect(Object.values(roles).sort()).toEqual(['arst', 'komissar', 'linlane', 'maffia']);
    const manual = dealRoles(P, defaultPlan(4), { manual: { d: 'maffia' } });
    expect(manual.d).toBe('maffia');
    expect(Object.values(manual).filter((role) => role === 'maffia')).toHaveLength(1);
  });
});

describe('night', () => {
  it('waits for the maffia, the komissar and the doctor; a linlane has no move', () => {
    const game = base();
    const state = nightState({ game, roles: ROLES, actions: [act('a', 'c')] });
    expect(state.actors).toEqual(['a', 'b', 'c']);
    expect(state.waiting).toEqual(['b', 'c']);
    expect(state.ready).toBe(false);
  });
  it('the doctor saves the target: nobody is out', () => {
    const state = nightState({ game: base(), roles: ROLES, actions: [act('a', 'c'), act('c', 'c'), act('b', 'a')] });
    expect(state).toMatchObject({ ready: true, target: 'c', saved: 'c', victim: '', checked: 'a', checkIsMaffia: true });
  });
  it('the doctor may not heal the same player two nights in a row (unless the rule allows)', () => {
    const night = nightState({ game: base({ round: 2 }), roles: ROLES, lastHeal: 'c', actions: [act('a', 'c', { round: 2 }), act('c', 'c', { round: 2 })] });
    expect(night).toMatchObject({ heal: '', victim: 'c' });
    const allowed = nightState({ game: base({ round: 2, rules: { doctorRepeat: true } }), roles: ROLES, lastHeal: 'c', actions: [act('a', 'c', { round: 2 }), act('c', 'c', { round: 2 })] });
    expect(allowed.saved).toBe('c');
    expect(allowedTargets({ role: 'arst', uid: 'c', alive: P, lastHeal: 'c', rules: { doctorRepeat: false } })).toEqual(['a', 'b', 'd']);
  });
  it('old moves, moves of the dead and other phases do not count', () => {
    const game = base({ alive: ['a', 'b', 'c'] });
    const moves = currentMoves([act('a', 'b', { round: 0 }), act('d', 'b'), act('b', 'd'), act('c', 'a', { phase: 'vote' })], game, 'night');
    expect(moves).toEqual({});
  });
  it('several maffia: the majority, a draw → the latest pick; the teacher can override', () => {
    const roles = { a: 'maffia', b: 'maffia', c: 'linlane', d: 'linlane', e: 'linlane', f: 'linlane', g: 'arst' };
    expect(maffiaChoice({ a: act('a', 'c', { at: 1 }), b: act('b', 'd', { at: 2 }) }, roles)).toBe('d');
    expect(maffiaChoice({ a: act('a', 'c'), b: act('b', 'c') }, roles)).toBe('c');
    const game = normalizeGame({ ...base(), playerUids: Object.keys(roles), alive: Object.keys(roles) });
    expect(nightState({ game, roles, actions: [act('a', 'c', { at: 1 }), act('b', 'd', { at: 2 })], override: 'c' }).target).toBe('c');
    expect(allowedTargets({ role: 'maffia', uid: 'a', alive: Object.keys(roles), mates: ['b'] })).toEqual(['c', 'd', 'e', 'f', 'g']);
  });
  it('the morning applies the night: the victim is out and his role is shown', () => {
    const game = base();
    const night = nightState({ game, roles: ROLES, actions: [act('a', 'd'), act('c', 'c'), act('b', 'a')] });
    const patch = toMorning(game, ROLES, night, 'raekoja');
    expect(patch).toMatchObject({ alive: ['a', 'b', 'c'], revealed: { d: 'linlane' }, phase: 'morning', morning: { kind: 'victim', nameUid: 'd' } });
  });
  it('the maffia wins at night when it is as many as the rest', () => {
    const game = base({ alive: ['a', 'b', 'd'], revealed: { c: 'arst' } });
    const night = nightState({ game, roles: ROLES, actions: [act('a', 'd'), act('b', 'a')] });
    const patch = toMorning(game, ROLES, night, '');
    expect(patch).toMatchObject({ phase: 'end', winner: 'maffia', revealed: ROLES });
  });
});

describe('stories', () => {
  const scenario = scenarioOf('maffia-tallinn-b2');
  it('six stories; each outcome gets fitting ones', () => {
    expect(scenario.stories).toHaveLength(6);
    expect(storiesFor(scenario, 'victim').every((story) => story.kind === 'victim')).toBe(true);
    expect(storiesFor(scenario, 'saved').map((story) => story.id)).toEqual(['balti', 'vaikne']);
    expect(storiesFor(scenario, 'quiet').map((story) => story.id)).toEqual(['vaikne']);
    expect(pickStory(scenario, 'victim', 'balti', () => 0).kind).toBe('victim');
    expect(pickStory(scenario, 'saved', 'balti').id).toBe('balti');
  });
  it('the name goes into the text, a clue is marked', () => {
    const parts = storyParts('A **pilet** — {nimi} on elus!', 'Kati');
    expect(parts).toEqual([{ text: 'A ', clue: false }, { text: 'pilet', clue: true }, { text: ' — Kati on elus!', clue: false }]);
  });
  it('every scenario has roles with a Russian hint and rules', () => {
    Object.values(SCENARIOS).forEach((item) => {
      Object.values(item.roles).forEach((role) => expect(role.ru).toBeTruthy());
      expect(item.rules.length).toBeGreaterThan(3);
    });
  });
});

describe('day and vote', () => {
  it('the speakers: the living rotate each round, the ghosts speak last', () => {
    expect(speakQueue(P, P, 1)).toEqual(['a', 'b', 'c', 'd']);
    expect(speakQueue(P, P, 2)).toEqual(['b', 'c', 'd', 'a']);
    expect(speakQueue(P, ['a', 'c', 'd'], 1)).toEqual(['a', 'c', 'd', 'b']);
    expect(toDay(base())).toMatchObject({ phase: 'day', speaker: 0 });
  });
  it('counts votes of the living, never for oneself', () => {
    const rows = tallyVotes({ a: 'b', b: 'a', c: 'a', d: 'a' }, ['a', 'b', 'c']);
    expect(rows[0]).toEqual({ uid: 'a', count: 2, voters: ['b', 'c'] });
    expect(tallyVotes({ a: 'a' }, P).every((row) => row.count === 0)).toBe(true);
  });
  it('a draw: nobody leaves, or one revote among the leaders', () => {
    const rows = tallyVotes({ a: 'b', b: 'a' }, P);
    expect(resolveVote(rows, { tie: 'none' })).toEqual({ outUid: '', tie: true, candidates: [] });
    expect(resolveVote(rows, { tie: 'revote' }).candidates.sort()).toEqual(['a', 'b']);
    expect(resolveVote(rows, { tie: 'revote' }, true).candidates).toEqual([]);
  });
  it('closing the vote: the most voted is out, his role is shown; the town wins when the maffia is out', () => {
    const game = normalizeGame({ ...base(), ...toVote() , phase: 'vote' });
    const moves = { b: act('b', 'a', { phase: 'vote' }), c: act('c', 'a', { phase: 'vote' }), d: act('d', 'b', { phase: 'vote' }) };
    const patch = closeVote(game, ROLES, moves);
    expect(patch).toMatchObject({ alive: ['b', 'c', 'd'], result: { outUid: 'a', role: 'maffia' }, winner: 'linn', phase: 'end', revealed: ROLES, tally: { a: 2, b: 1 } });
  });
  it('a revote is its own phase; a secret vote shows only the number', () => {
    const game = normalizeGame({ ...base(), phase: 'vote', rules: { tie: 'revote', vote: 'secret' } });
    const moves = { a: act('a', 'b', { phase: 'vote' }), b: act('b', 'a', { phase: 'vote' }) };
    expect(closeVote(game, ROLES, moves)).toMatchObject({ phase: 'revote', candidates: ['a', 'b'] });
    expect(voteMirror(game, moves)).toEqual({ votes: {}, voted: 2 });
    expect(voteMirror(normalizeGame({ ...base(), phase: 'vote' }), moves)).toEqual({ votes: { a: 'b', b: 'a' }, voted: 2 });
    expect(allowedTargets({ uid: 'c', alive: P, phase: 'revote', candidates: ['a', 'b'] })).toEqual(['a', 'b']);
  });
  it('the winner', () => {
    expect(winnerOf(ROLES, ['b', 'c'])).toBe('linn');
    expect(winnerOf(ROLES, ['a', 'b'])).toBe('maffia');
    expect(winnerOf(ROLES, ['a', 'b', 'c'])).toBe('');
  });
  it('the next night: a new round, nothing of the old day left', () => {
    expect(toNight(base({ round: 2, phase: 'vote' }))).toMatchObject({ phase: 'night', round: 3, morning: null, result: null, votes: {} });
  });
});

describe('the student', () => {
  it('his view: the phase, out = a ghost, outside = watch', () => {
    expect(studentView(null, 'a')).toBe('none');
    expect(studentView(base(), 'a')).toBe('night');
    expect(studentView(base({ alive: ['a', 'b', 'c'] }), 'd')).toBe('out');
    expect(studentView(base({ phase: 'revote' }), 'a')).toBe('vote');
    expect(studentView(base(), 'x')).toBe('watch');
    expect(studentView(base({ phase: 'end' }), 'd')).toBe('end');
    expect(ghostTask('day').et).toMatch(/30 s/);
  });
  it('the public doc never carries a living player\'s role', () => {
    const game = base();
    const night = nightState({ game, roles: ROLES, actions: [act('a', 'd'), act('b', 'c'), act('c', 'b')] });
    const morning = toMorning(game, ROLES, night, '');
    expect(Object.keys(morning.revealed).filter((uid) => morning.alive.includes(uid))).toEqual([]);
    expect(JSON.stringify(startGame({ roomId: 'r', teacherUid: 't', playerUids: P, roles: ROLES }))).not.toMatch(/"a":"maffia"/);
  });
});
