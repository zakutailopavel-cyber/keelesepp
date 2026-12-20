import { describe, expect, it } from 'vitest';
import { BUNKERS, CARD_KINDS, DECK, EVENTS, KIND_INFO, WORLDS } from './punkerData.js';
import {
  applyOpens, autoOpen, bunkerFate, closePunkerVote, dealCards, fateCount, nextPunkerRound, openableKinds, pickSetting, punkerError, punkerView,
  roundsFor, seatsFor, startPunker, toPunkerVote, toSpeak,
} from './punker.js';
import { normalizeGame } from './rollimang.js';
import { SCENARIOS } from './scenarios.js';

const players = (n) => Array.from({ length: n }, (_, index) => `p${index + 1}`);
const start = (uids, extra = {}) => normalizeGame({ ...startPunker({ roomId: 'r', teacherUid: 't', playerUids: uids, world: 'meri', bunker: 'nomme' }), ...extra });
const move = (game, uid, phase, target, extra = {}) => ({ uid, game: game.game, round: game.round, phase, target, text: '', at: 1, ...extra });
const apply = (game, patch) => normalizeGame({ ...game, ...patch });

// a whole game: every round each candidate opens a card, all speak, then the first candidate is voted out by all others
function playWhole(n) {
  const uids = players(n);
  const cards = dealCards(uids, () => 0.42);
  let game = start(uids);
  const log = [];
  let guard = 0;
  while (game.phase !== 'end' && guard < 20) {
    guard += 1;
    expect(game.phase).toBe('open');
    const opens = game.alive.map((uid) => move(game, uid, 'open', openableKinds(game, uid).at(-1)));
    game = apply(game, applyOpens(game, cards, opens));
    game = apply(game, toSpeak(game, cards));
    expect(game.queue.slice(0, game.alive.length)).toEqual(expect.arrayContaining(game.alive));
    game = apply(game, { phase: 'talk' });
    game = apply(game, toPunkerVote());
    const target = game.alive[0];
    const votes = Object.fromEntries(game.alive.filter((uid) => uid !== target).map((uid) => [uid, move(game, uid, 'vote', target)]));
    votes[target] = move(game, target, 'vote', game.alive[1]);
    game = apply(game, closePunkerVote(game, cards, votes));
    log.push(game.result.outUid);
    if (game.phase !== 'end') game = apply(game, nextPunkerRound(game));
  }
  return { game, cards, log, uids };
}

describe('Punker — the content', () => {
  it('4 disasters × 3 bunkers, 60+ cards (12+ of every kind, a Russian hint each), 10 events', () => {
    expect(WORLDS).toHaveLength(4);
    expect(BUNKERS).toHaveLength(3);
    expect(DECK.length).toBeGreaterThanOrEqual(60);
    CARD_KINDS.forEach((kind) => expect(DECK.filter((item) => item.kind === kind).length).toBeGreaterThanOrEqual(12));
    DECK.forEach((item) => { expect(item.et).toBeTruthy(); expect(item.ru).toBeTruthy(); expect(KIND_INFO[item.kind]).toBeTruthy(); });
    expect(new Set(DECK.map((item) => item.id)).size).toBe(DECK.length);
    expect(EVENTS).toHaveLength(10);
    EVENTS.forEach((item) => expect(item.ru).toBeTruthy());
    expect(SCENARIOS['punker-b2'].rules.every((rule) => rule.et && rule.ru)).toBe(true);
  });
});

describe('Punker — the model', () => {
  it('seats = half the players (down, at least 1); rounds = one out per round', () => {
    expect([3, 4, 5, 6, 12].map(seatsFor)).toEqual([1, 2, 2, 3, 6]);
    expect(seatsFor(1)).toBe(1);
    expect(roundsFor(4)).toBe(2);
    expect(punkerError(2)).toMatch(/vähemalt 3/);
    expect(punkerError(13)).toMatch(/12/);
    expect(punkerError(6)).toBe('');
  });
  it('„Juhuslik” picks a disaster and a bunker; a chosen one stays', () => {
    expect(pickSetting({ world: 'viirus', bunker: 'kelder' })).toEqual({ world: 'viirus', bunker: 'kelder' });
    const random = pickSetting({}, () => 0.99);
    expect(random).toEqual({ world: WORLDS.at(-1).id, bunker: BUNKERS.at(-1).id });
  });
  it('deals 6 cards each, no card twice (12 players)', () => {
    const cards = dealCards(players(12));
    const all = Object.values(cards).flatMap((hand) => Object.values(hand));
    expect(all).toHaveLength(72);
    expect(new Set(all).size).toBe(72);
    Object.values(cards).forEach((hand) => expect(Object.keys(hand).sort()).toEqual([...CARD_KINDS].sort()));
  });
  it('the public doc carries no hidden card and an empty `revealed`', () => {
    const uids = players(4);
    const cards = dealCards(uids);
    const game = start(uids);
    expect(game.revealed).toEqual({});
    expect(JSON.stringify(startPunker({ roomId: 'r', teacherUid: 't', playerUids: uids, world: 'meri', bunker: 'nomme' }))).not.toContain(cards.p1.fakt);
  });
  it('round 1 opens only the profession; once a round; a bonus while speaking; foreign or old moves do not count', () => {
    const uids = players(4);
    const cards = dealCards(uids);
    let game = start(uids);
    expect(openableKinds(game, 'p1')).toEqual(['amet']);
    expect(applyOpens(game, cards, [move(game, 'p1', 'open', 'fakt')])).toBeNull();
    expect(applyOpens(game, cards, [move(game, 'p1', 'open', 'amet', { round: 0 })])).toBeNull();
    expect(applyOpens(game, cards, [move(game, 'p1', 'bonus', 'fakt')])).toBeNull();
    game = apply(game, applyOpens(game, cards, [move(game, 'p1', 'open', 'amet')]));
    expect(game.opened.p1).toEqual({ amet: cards.p1.amet });
    expect(applyOpens(game, cards, [move(game, 'p1', 'open', 'amet')])).toBeNull();
    // „Kõne”: the others get their profession opened by the teacher's client
    game = apply(game, toSpeak(game, cards));
    expect(Object.keys(game.opened).sort()).toEqual(uids);
    uids.forEach((uid) => expect(Object.keys(game.opened[uid])).toEqual(['amet']));
    game = apply(game, applyOpens(game, cards, [move(game, 'p2', 'bonus', 'hobi')]));
    expect(game.opened.p2).toEqual({ amet: cards.p2.amet, hobi: cards.p2.hobi });
    expect(applyOpens(game, cards, [move(game, 'p2', 'bonus', 'pagas')])).toBeNull();
    // round 2: any hidden card
    game = apply(game, nextPunkerRound(game));
    expect(openableKinds(game, 'p2')).toEqual(['vanus', 'tervis', 'pagas', 'fakt']);
  });
  it('the speakers: the candidates (1 min), then the outside world (30 s)', () => {
    const uids = players(4);
    const cards = dealCards(uids);
    const game = start(uids, { alive: ['p1', 'p2', 'p3'], round: 2 });
    expect(toSpeak(game, cards).queue).toEqual(['p2', 'p3', 'p1', 'p4']);
    expect(autoOpen(game, cards).opened.p4).toBeUndefined();
  });
  it('a secret vote: a draw → one revote among the leaders, a second draw → nobody leaves', () => {
    const uids = players(4);
    const cards = dealCards(uids);
    let game = apply(start(uids), toPunkerVote());
    const votes = { p1: move(game, 'p1', 'vote', 'p2'), p2: move(game, 'p2', 'vote', 'p1'), p3: move(game, 'p3', 'vote', 'p1'), p4: move(game, 'p4', 'vote', 'p2') };
    game = apply(game, closePunkerVote(game, cards, votes));
    expect(game).toMatchObject({ phase: 'revote', candidates: ['p1', 'p2'] });
    const again = Object.fromEntries(Object.entries(votes).map(([uid, item]) => [uid, { ...item, phase: 'revote' }]));
    game = apply(game, closePunkerVote(game, cards, again));
    expect(game.result).toMatchObject({ outUid: '', tie: true });
    expect(game.alive).toHaveLength(4);
    expect(game.votes).toEqual({});
  });
  it('a whole game with 4 players: 2 rounds, 2 seats, everyone out sees all his cards open, then all open at the end', () => {
    const { game, cards, log, uids } = playWhole(4);
    expect(log).toEqual(['p1', 'p2']);
    expect(game.phase).toBe('end');
    expect(game.alive).toEqual(['p3', 'p4']);
    expect(game.round).toBe(2);
    uids.forEach((uid) => expect(game.opened[uid]).toEqual(cards[uid]));
    expect(punkerView(game, 'p1')).toBe('end');
  });
  it('a whole game with 6 players: 3 seats, 3 rounds; the outside world plays on', () => {
    const uids = players(6);
    const cards = dealCards(uids, () => 0.1);
    let game = start(uids);
    expect(game.seats).toBe(3);
    const { game: end, log } = playWhole(6);
    expect(log).toHaveLength(3);
    expect(end.alive).toHaveLength(3);
    // the middle of a game: who is out sees the outside world
    game = apply(game, { alive: ['p2', 'p3', 'p4', 'p5', 'p6'], phase: 'speak' });
    expect(punkerView(game, 'p1')).toBe('world');
    expect(punkerView(game, 'p2')).toBe('speak');
    expect(punkerView(apply(game, { phase: 'revote' }), 'p2')).toBe('vote');
    expect(punkerView(game, 'x')).toBe('watch');
    expect(dealCards(uids, () => 0.1)).toEqual(cards);
  });
  it('the outside world\'s final vote counts only players who are out', () => {
    const game = start(players(4), { phase: 'end', alive: ['p3', 'p4'] });
    const actions = [move(game, 'p1', 'fate', 'jah'), move(game, 'p2', 'fate', 'ei'), move(game, 'p3', 'fate', 'jah'), move(game, 'p1', 'fate', 'jah', { game: 9 })];
    expect(fateCount(game, actions)).toEqual({ jah: 1, ei: 1 });
  });
});

describe('Punkri saatus', () => {
  const card = (kind, id) => `${kind}-${id}`;
  const opened = {
    a: { amet: card('amet', 'ode'), vanus: card('vanus', '52'), tervis: card('tervis', 'terve'), hobi: card('hobi', 'male'), pagas: card('pagas', 'kass'), fakt: card('fakt', 'rotid') },
    b: { amet: card('amet', 'it'), vanus: card('vanus', '29'), tervis: card('tervis', 'astma'), hobi: card('hobi', 'kitarr'), pagas: card('pagas', 'paneel'), fakt: card('fakt', 'pimedus') },
    c: { amet: card('amet', 'jurist'), vanus: card('vanus', '33'), tervis: card('tervis', 'unetus'), hobi: card('hobi', 'kala'), pagas: card('pagas', 'seemned'), fakt: card('fakt', 'liha') },
    d: { amet: card('amet', 'naitleja'), vanus: card('vanus', '24'), tervis: card('tervis', 'selg'), hobi: card('hobi', 'mangud'), pagas: card('pagas', 'arvuti'), fakt: card('fakt', 'ujumine') },
  };
  const names = { a: 'Anna', b: 'Boris', c: 'Kati', d: 'Dima' };
  it('a nurse and a solar panel inside, nobody for food → the food runs out; Kati outside was a wrong choice', () => {
    const game = normalizeGame({ ...startPunker({ roomId: 'r', teacherUid: 't', playerUids: ['a', 'b', 'c', 'd'], world: 'meri', bunker: 'nomme' }), alive: ['a', 'b'], phase: 'end', opened });
    const fate = bunkerFate(game, names);
    expect(fate.missing).toEqual(['food', 'fix']);
    expect(fate.lines.length).toBeGreaterThanOrEqual(2);
    expect(fate.lines.length).toBeLessThanOrEqual(3);
    expect(fate.lines.join(' ')).toMatch(/Anna ravis haigeid/);
    expect(fate.lines.join(' ')).toMatch(/toit sai otsa/);
    expect(fate.inside).toEqual([{ uid: 'a', tag: '+ ravib' }, { uid: 'b', tag: '+ elekter' }]);
    expect(fate.outside).toEqual([{ uid: 'c', wrong: true }, { uid: 'd', wrong: false }]);
  });
  it('everything covered → everyone survives', () => {
    const game = normalizeGame({ ...startPunker({ roomId: 'r', teacherUid: 't', playerUids: ['a', 'b', 'c', 'd'], world: 'meri', bunker: 'nomme' }), alive: ['a', 'b', 'c'], phase: 'end', opened: { ...opened, a: { ...opened.a, pagas: card('pagas', 'toorist') } } });
    const fate = bunkerFate(game, names);
    expect(fate.missing).toEqual([]);
    expect(fate.lines.at(-1)).toMatch(/Kõik jäid ellu/);
  });
});
