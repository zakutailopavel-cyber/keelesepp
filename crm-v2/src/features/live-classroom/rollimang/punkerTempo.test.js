import { describe, expect, it } from 'vitest';
import { startPunker, toSpeak } from './punker.js';
import {
  DONE_GRACE_MS, OPEN_MS, REVOTE_MS, SPEAK_FIRST_MS, SPEAK_LATER_MS, TALK_MS, VOTE_MS, WORLD_SPEAK_MS, autoStep, minutes, prepHint,
  punkerSpeakMs, roundLeftMs, roundMs, wmHolds,
} from './punkerTempo.js';

const SIX = ['a', 'b', 'c', 'd', 'e', 'f'];
const fresh = () => startPunker({ roomId: 'r', teacherUid: 't', playerUids: SIX, world: 'uputus', bunker: 'kool' });
const cards = Object.fromEntries(SIX.map((uid) => [uid, { amet: 'amet-ode', vanus: 'vanus-25', tervis: 'tervis-terve', hobi: 'hobi-kokk', pagas: 'pagas-ravimid', fakt: 'fakt-laul' }]));
const speaking = (game) => ({ ...game, ...toSpeak(game, cards) });

describe('Punker tempo — the steps the teacher\'s client takes by itself', () => {
  it('„Ava kaart” closes itself when everyone opened (after a short pause) or when its time is over', () => {
    const game = fresh();
    expect(autoStep(game)).toEqual({ step: '', delay: 0 });
    const five = { ...game, turn: { a: 1, b: 1, c: 1, d: 1, e: 1 } };
    expect(autoStep(five).step).toBe('');
    expect(autoStep(five, { expired: true })).toEqual({ step: 'speak', delay: 0 });
    expect(autoStep({ ...five, turn: { ...five.turn, f: 1 } })).toEqual({ step: 'speak', delay: DONE_GRACE_MS });
  });

  it('the next speaker comes when the time is over; after the last one „Arutelu” begins', () => {
    const game = speaking(fresh());
    expect(autoStep(game).step).toBe('');
    expect(autoStep(game, { expired: true }).step).toBe('next');
    expect(autoStep({ ...game, speaker: 5 }, { expired: true }).step).toBe('talk');
    // everyone has spoken (the teacher clicked through): nothing to do
    expect(autoStep({ ...game, speaker: 6 }, { expired: true }).step).toBe('');
  });

  it('„Arutelu” → „Hääletus” when its time is over; the vote closes when everyone voted or the time is over', () => {
    const game = { ...fresh(), phase: 'talk' };
    expect(autoStep(game, { expired: true }).step).toBe('vote');
    const vote = { ...game, phase: 'vote' };
    expect(autoStep(vote, { voted: 5 }).step).toBe('');
    expect(autoStep(vote, { voted: 6 })).toEqual({ step: 'close', delay: DONE_GRACE_MS });
    expect(autoStep(vote, { voted: 2, expired: true }).step).toBe('close');
    // nobody voted: the time alone does not close it
    expect(autoStep(vote, { expired: true }).step).toBe('');
    // the result is on the screen: the teacher starts the next round himself
    expect(autoStep({ ...vote, result: { outUid: 'a' } }, { voted: 6, expired: true }).step).toBe('');
    // „Ühine hääl” in this round: the outside world agrees aloud — only the time closes it
    expect(autoStep({ ...vote, joint: 1 }, { voted: 6 }).step).toBe('');
    expect(autoStep({ ...vote, joint: 1 }, { voted: 6, expired: true }).step).toBe('close');
  });

  it('a running world move holds the round; its own timer ends it (kuulujutt, altkäemaks, koputus)', () => {
    const game = speaking(fresh());
    const wm = (kind, step = 'run') => ({ ...game, wm: { kind, step, round: 1, answers: {} } });
    expect(wmHolds(wm('kuulujutt'))).toBe(true);
    expect(autoStep(wm('kuulujutt')).step).toBe('');
    expect(autoStep(wm('kuulujutt'), { expired: true }).step).toBe('closeWm');
    expect(autoStep(wm('altkaemaks'), { expired: true }).step).toBe('closeWm');
    expect(autoStep(wm('koputus', 'speak'), { expired: true }).step).toBe('knockVote');
    // the teacher decides: the knock vote, the swap, the sabotage
    expect(autoStep(wm('koputus', 'vote'), { expired: true }).step).toBe('');
    expect(autoStep(wm('sabotaaz'), { expired: true }).step).toBe('');
    // a finished move and „Ühine hääl” do not hold the round
    expect(wmHolds(wm('sabotaaz', 'done'))).toBe(false);
    expect(wmHolds(wm('valeuudis', 'reveal'))).toBe(false);
    expect(wmHolds(wm('yhine'))).toBe(false);
    expect(autoStep(wm('sabotaaz', 'done'), { expired: true }).step).toBe('next');
    // a move of an earlier round is gone
    expect(wmHolds({ ...game, round: 2, wm: { kind: 'kuulujutt', step: 'run', round: 1 } })).toBe(false);
  });
});

describe('Punker tempo — the time of a round (6 players, default timers)', () => {
  it('speeches: 60 s in round 1, 45 s later, the outside world 30 s', () => {
    const game = fresh();
    expect(punkerSpeakMs(game, 'a')).toBe(SPEAK_FIRST_MS);
    expect(punkerSpeakMs({ ...game, round: 2 }, 'a')).toBe(SPEAK_LATER_MS);
    expect(punkerSpeakMs({ ...game, round: 2, alive: ['b', 'c', 'd', 'e', 'f'] }, 'a')).toBe(WORLD_SPEAK_MS);
  });

  it('a round is 11 min in round 1 and under 10 min later (≤ 12 min with world moves)', () => {
    const one = fresh();
    expect(roundMs(one)).toBe(OPEN_MS + 6 * SPEAK_FIRST_MS + TALK_MS + VOTE_MS); // 11 min
    expect(minutes(roundMs(one))).toBe(11);
    const two = { ...one, round: 2, alive: ['b', 'c', 'd', 'e', 'f'] };
    expect(roundMs(two)).toBe(OPEN_MS + 5 * SPEAK_LATER_MS + WORLD_SPEAK_MS + TALK_MS + VOTE_MS); // 9.25 min
    const three = { ...one, round: 3, alive: ['c', 'd', 'e', 'f'] };
    expect(roundMs(three)).toBe(OPEN_MS + 4 * SPEAK_LATER_MS + 2 * WORLD_SPEAK_MS + TALK_MS + VOTE_MS); // 9 min
  });

  it('the time left follows the room timer and the steps still to come', () => {
    const game = speaking(fresh());
    expect(roundLeftMs(game, 20_000)).toBe(20_000 + 5 * SPEAK_FIRST_MS + TALK_MS + VOTE_MS);
    expect(roundLeftMs({ ...game, phase: 'talk' }, 90_000)).toBe(90_000 + VOTE_MS);
    expect(roundLeftMs({ ...game, phase: 'revote' })).toBe(REVOTE_MS);
    expect(roundLeftMs({ ...game, phase: 'vote', result: { outUid: 'a' } })).toBe(0);
  });
});

describe('Punker tempo — the waiting player\'s hint', () => {
  it('tells who speaks before him and gives a ready start from his profession', () => {
    const game = { ...speaking(fresh()), opened: { c: { amet: 'amet-ode' } } };
    const names = { a: 'Anna', b: 'Boris', c: 'Kati' };
    expect(prepHint(game, 'a', names)).toBeNull(); // his turn
    expect(prepHint(game, 'b', names)).toMatchObject({ line: 'Valmistu: sina räägid järgmisena!', soon: true });
    const kati = prepHint(game, 'c', names);
    expect(kati.line).toBe('Valmistu: järgmisena räägib Boris, siis sina.');
    expect(kati.ready).toBe('„Ma olen meditsiiniõde. Kuna ma oskan …, siis …”');
    expect(prepHint(game, 'f', names).line).toMatch(/5 kõneleja pärast/);
    expect(prepHint({ ...game, speaker: 3 }, 'b', names)).toBeNull(); // he has spoken
    expect(prepHint({ ...game, phase: 'talk' }, 'b', names)).toBeNull();
  });

  it('a player who is out prepares the radio news', () => {
    const game = { ...fresh(), round: 2, alive: ['b', 'c', 'd', 'e', 'f'] };
    const live = speaking(game);
    expect(live.queue.at(-1)).toBe('a');
    expect(prepHint({ ...live, speaker: 3 }, 'a', {}).ready).toMatch(/Raadio teatab/);
  });
});
