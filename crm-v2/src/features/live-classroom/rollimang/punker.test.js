import { describe, expect, it } from 'vitest';
import { ABSURD_DECK, BUNKERS, CARD_KINDS, DECK, EVENTS, KIND_INFO, SABOTAGES, WORLDS, WORLD_MOVES, cardOf } from './punkerData.js';
import {
  applyOpens, autoOpen, breakCard, breakableKinds, bunkerFate, canReply, cardLine, closeKnock, closePunkerVote, closeWorldMove, dealCards,
  fateCount, jointVote, nextPunkerRound, openableKinds, pickSetting, punkerError, punkerView, roundsFor, sabotageLeft, sabotageResult, seatsFor,
  setOf, startPunker, startWorldMove, swapLeader, swapOut, toPunkerVote, toSpeak, wmAnswers, wmCanStart, wmReplyId, wmStep, worldPicks,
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
  it('4 + 4 disasters × 3 + 3 bunkers, 60+ cards (12+ of every kind, a Russian hint each), 10 events', () => {
    expect(WORLDS.filter((item) => setOf(item) === 'tavaline')).toHaveLength(4);
    expect(WORLDS.filter((item) => setOf(item) === 'absurdne')).toHaveLength(4);
    expect(BUNKERS.filter((item) => setOf(item) === 'tavaline')).toHaveLength(3);
    expect(BUNKERS.filter((item) => setOf(item) === 'absurdne')).toHaveLength(3);
    WORLDS.forEach((item) => { expect(item.fake).toMatch(/olevat/); expect(item.radio).toMatch(/olevat/); expect(item.ru).toBeTruthy(); });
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
  it('„Juhuslik” picks a deck, then a disaster and a bunker of its set; a chosen one stays', () => {
    expect(pickSetting({ world: 'viirus', bunker: 'kelder', deck: 'absurdne' })).toEqual({ world: 'viirus', bunker: 'kelder', deck: 'absurdne' });
    expect(pickSetting({}, () => 0.99)).toEqual({ world: 'saasked', bunker: 'kaubamaja', deck: 'absurdne' });
    expect(pickSetting({ deck: 'tavaline' }, () => 0.99)).toEqual({ world: 'torm', bunker: 'kelder', deck: 'tavaline' });
    expect(pickSetting({ deck: 'absurdne' }, () => 0)).toEqual({ world: 'zombid', bunker: 'ikea', deck: 'absurdne' });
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

describe('Punker — the absurd deck (owner 2026-12-20)', () => {
  const TAGS = ['med', 'food', 'power', 'fix', 'water', 'mind', 'build', 'strong', 'sick', 'old', 'young', 'risk'];
  it('~40+ funny cards, 8 of every kind, a Russian hint each, known tags, ids apart from the ordinary deck', () => {
    expect(ABSURD_DECK.length).toBeGreaterThanOrEqual(40);
    CARD_KINDS.forEach((kind) => expect(ABSURD_DECK.filter((item) => item.kind === kind).length).toBeGreaterThanOrEqual(8));
    ABSURD_DECK.forEach((item) => { expect(item.et).toBeTruthy(); expect(item.ru).toBeTruthy(); item.tags.forEach((tag) => expect(TAGS).toContain(tag)); expect(cardOf(item.id)).toBe(item); });
    expect(new Set([...DECK, ...ABSURD_DECK].map((item) => item.id)).size).toBe(DECK.length + ABSURD_DECK.length);
    expect(ABSURD_DECK.map((item) => item.et)).toEqual(expect.arrayContaining(['professionaalne kaisukaru-testija', 'endine kosmonaut (lendas 4 minutit)', 'vanaema-pankur, laenab moosi', 'aevastab iga kord, kui keegi valetab']));
    // every need of every disaster can be met from the absurd deck
    WORLDS.flatMap((item) => item.needs).forEach((need) => expect(ABSURD_DECK.some((item) => item.tags.includes(need))).toBe(true));
  });
  it('8 players get only absurd cards; 12 players: the ordinary deck fills up, still no card twice', () => {
    const eight = Object.values(dealCards(players(8), Math.random, 'absurdne')).flatMap((hand) => Object.values(hand));
    expect(eight.every((id) => id.includes('-x-'))).toBe(true);
    expect(new Set(eight).size).toBe(48);
    const twelve = Object.values(dealCards(players(12), Math.random, 'absurdne')).flatMap((hand) => Object.values(hand));
    expect(new Set(twelve).size).toBe(72);
    expect(twelve.filter((id) => id.includes('-x-'))).toHaveLength(48);
    expect(Object.values(dealCards(players(4))).flatMap((hand) => Object.values(hand)).some((id) => id.includes('-x-'))).toBe(false);
  });
  it('„Punkri saatus” works with absurd cards and the new disasters (zombies need defence)', () => {
    const opened = {
      a: { amet: 'amet-x-hamster', vanus: 'vanus-x-58', tervis: 'tervis-x-hobune', hobi: 'hobi-x-karaoke', pagas: 'pagas-x-kana', fakt: 'fakt-x-raadio' },
      b: { amet: 'amet-x-tempel', vanus: 'vanus-x-23', tervis: 'tervis-x-unes', hobi: 'hobi-x-ilm', pagas: 'pagas-x-kass', fakt: 'fakt-x-presidendid' },
    };
    const game = normalizeGame({ ...startPunker({ roomId: 'r', teacherUid: 't', playerUids: ['a', 'b'], world: 'zombid', bunker: 'ikea', deck: 'absurdne' }), alive: ['a'], phase: 'end', opened });
    const fate = bunkerFate(game, { a: 'Anna', b: 'Boris' });
    expect(game.deck).toBe('absurdne');
    expect(fate.missing).toEqual([]);
    expect(fate.lines.join(' ')).toMatch(/Anna kaitses punkri ust|Anna ravis haigeid/);
    expect(fate.lines.at(-1)).toMatch(/Kõik jäid ellu/);
    expect(fate.inside).toEqual([{ uid: 'a', tag: '+ kaitse' }]);
    // nobody strong inside → the door does not hold
    const weak = bunkerFate(normalizeGame({ ...game, alive: ['b'] }), { a: 'Anna', b: 'Boris' });
    expect(weak.missing[0]).toBe('strong');
    expect(weak.lines.join(' ')).toMatch(/uks ei pidanud/);
    expect(weak.outside).toEqual([{ uid: 'a', wrong: true }]);
  });
});

describe('Punker — „Välismaailma käigud”', () => {
  const uids = ['p1', 'p2', 'p3', 'p4'];
  const cards = {
    p1: { amet: 'amet-kokk', vanus: 'vanus-24', tervis: 'tervis-terve', hobi: 'hobi-male', pagas: 'pagas-kitarr', fakt: 'fakt-rotid' },
    p2: { amet: 'amet-arst', vanus: 'vanus-33', tervis: 'tervis-astma', hobi: 'hobi-kala', pagas: 'pagas-paneel', fakt: 'fakt-liha' },
    p3: { amet: 'amet-jurist', vanus: 'vanus-45', tervis: 'tervis-selg', hobi: 'hobi-mangud', pagas: 'pagas-arvuti', fakt: 'fakt-ujumine' },
    p4: { amet: 'amet-elektrik', vanus: 'vanus-52', tervis: 'tervis-vorm', hobi: 'hobi-aed', pagas: 'pagas-toorist', fakt: 'fakt-keeled' },
  };
  // p1 is out (all his cards open), the others are candidates with their profession open
  const out = (extra = {}) => start(uids, { round: 2, phase: 'talk', alive: ['p2', 'p3', 'p4'], opened: { p1: cards.p1, p2: { amet: cards.p2.amet }, p3: { amet: cards.p3.amet }, p4: { amet: cards.p4.amet } }, ...extra });
  const pick = (game, kind, extra = {}) => move(game, 'p1', 'world', kind, extra);
  const reply = (game, uid, answer) => ({ ...move(game, uid, 'vote', 'p2'), reply: { id: wmReplyId(game.wm), answer } });
  const launch = (game, kind, extra = {}) => apply(game, startWorldMove(game, worldPicks(game, [pick(game, kind, extra)]).p1));

  it('6 moves, 8 sabotages, all with a Russian hint', () => {
    expect(WORLD_MOVES.map((item) => item.id)).toEqual(['kuulujutt', 'koputus', 'sabotaaz', 'altkaemaks', 'valeuudis', 'yhine']);
    WORLD_MOVES.forEach((item) => { expect(item.hintRu).toBeTruthy(); expect(item.taskRu).toBeTruthy(); });
    expect(SABOTAGES.length).toBeGreaterThanOrEqual(4);
    expect(SABOTAGES.map((item) => item.et)).toEqual(expect.arrayContaining(['Lõikasin generaatori juhtme läbi', 'Panin kaevu soola', 'Lasin rotid sisse', 'Peitsin toidu ära']));
  });
  it('a pick counts only from a player who is out, in this round, with a living target and a real sabotage', () => {
    const game = out();
    expect(worldPicks(game, [pick(game, 'kuulujutt', { who: 'p3' })])).toEqual({ p1: { uid: 'p1', kind: 'kuulujutt', who: 'p3', item: '', used: false } });
    expect(worldPicks(game, [move(game, 'p2', 'world', 'koputus')])).toEqual({});
    expect(worldPicks(game, [pick(game, 'kuulujutt', { who: 'p1' })])).toEqual({});
    expect(worldPicks(game, [pick(game, 'kuulujutt')])).toEqual({});
    expect(worldPicks(game, [pick(game, 'koputus', { round: 1 })])).toEqual({});
    expect(worldPicks(game, [pick(game, 'sabotaaz', { item: 'nope' })])).toEqual({});
    expect(worldPicks(game, [pick(game, 'lennuk')])).toEqual({});
    // the pick is in his private actions doc: nothing in the public doc until the teacher starts it
    expect(game.wm).toBeNull();
    expect(wmCanStart(game)).toBe(true);
    expect(wmCanStart(apply(game, { phase: 'vote' }))).toBe(false);
  });
  it('„Kuulujutt”: the teacher starts it → everyone sees who and about whom; used once a round', () => {
    let game = launch(out(), 'kuulujutt', { who: 'p3' });
    expect(game.wm).toMatchObject({ kind: 'kuulujutt', by: 'p1', who: 'p3', step: 'run', round: 2 });
    expect(game.wmUsed).toEqual({ p1: 2 });
    expect(worldPicks(game, [pick(game, 'kuulujutt', { who: 'p3' })]).p1.used).toBe(true);
    game = apply(game, closeWorldMove());
    expect(game.wm).toBeNull();
    expect(apply(game, nextPunkerRound(game)).wm).toBeNull();
  });
  it('„Koputus”: more jah → he is back in and the bunker votes who goes out instead; the seats stay', () => {
    let game = launch(out(), 'koputus');
    expect(game.wm.step).toBe('speak');
    game = apply(game, wmStep(game, 'vote'));
    // only the candidates answer jah/ei; the old vote stays in the same doc
    const answers = wmAnswers(game, [reply(game, 'p2', 'jah'), reply(game, 'p3', 'jah'), reply(game, 'p4', 'ei'), { ...move(game, 'p1', 'world', 'koputus'), reply: { id: wmReplyId(game.wm), answer: 'jah' } }, reply(game, 'p2', 'kaalun')]);
    expect(answers).toEqual({ p2: 'jah', p3: 'jah', p4: 'ei' });
    game = apply(game, { wm: { ...game.wm, answers } });
    expect(wmAnswers(game, [reply(game, 'p2', 'jah'), reply(game, 'p3', 'jah'), reply(game, 'p4', 'ei')])).toBeNull();
    game = apply(game, closeKnock(game));
    expect(game.alive).toEqual(['p2', 'p3', 'p4', 'p1']);
    expect(game.wm).toMatchObject({ step: 'swap', result: 'jah', tally: { jah: 2, ei: 1 } });
    // the swap vote: not himself, not the one who came back
    expect(canReply(game, 'p2', 'p2')).toBe(false);
    expect(canReply(game, 'p2', 'p1')).toBe(false);
    const swap = wmAnswers(game, [reply(game, 'p2', 'p4'), reply(game, 'p3', 'p4'), reply(game, 'p1', 'p4'), reply(game, 'p4', 'p2')]);
    game = apply(game, { wm: { ...game.wm, answers: swap } });
    expect(swapLeader(game)).toBe('p4');
    game = apply(game, swapOut(game, cards, 'p4'));
    expect(game.alive).toEqual(['p2', 'p3', 'p1']);
    expect(game.alive).toHaveLength(3);
    expect(game.opened.p4).toEqual(cards.p4);
    expect(game.wm).toMatchObject({ step: 'done', out: 'p4' });
    // a draw → no leader: the teacher picks
    expect(swapLeader(apply(game, { wm: { ...game.wm, step: 'swap', answers: { p2: 'p3', p3: 'p2' } } }))).toBe('');
  });
  it('„Koputus”: more ei (or a draw) → he stays outside', () => {
    let game = launch(out(), 'koputus');
    game = apply(game, wmStep(game, 'vote'));
    game = apply(game, { wm: { ...game.wm, answers: { p2: 'jah', p3: 'ei' } } });
    game = apply(game, closeKnock(game));
    expect(game.alive).toEqual(['p2', 'p3', 'p4']);
    expect(game.wm).toMatchObject({ step: 'done', result: 'ei', tally: { jah: 1, ei: 1 } });
  });
  it('„Saboteerimine”: once a game; not solved → one open useful card of a candidate is broken and does not count at the end', () => {
    let game = launch(out({ opened: { p1: cards.p1, p2: { amet: cards.p2.amet, pagas: cards.p2.pagas }, p3: { amet: cards.p3.amet }, p4: { amet: cards.p4.amet } } }), 'sabotaaz', { item: 'sool' });
    expect(game.sabotaged).toEqual(['p1']);
    expect(sabotageLeft(game, 'p1')).toBe(false);
    // still listed as started in this round, but not again in the next one
    expect(worldPicks(game, [pick(game, 'sabotaaz', { item: 'sool' })]).p1).toMatchObject({ used: true });
    expect(worldPicks(apply(game, nextPunkerRound(game)), [pick(apply(game, nextPunkerRound(game)), 'sabotaaz', { item: 'juhe' })])).toEqual({});
    expect(sabotageResult(game, true).wm).toMatchObject({ step: 'done', result: 'ok' });
    game = apply(game, sabotageResult(game, false));
    expect(game.wm.step).toBe('break');
    // the jurist has no useful card; the doctor's profession and solar panel are useful
    expect(breakableKinds(game, 'p3')).toEqual([]);
    expect(breakableKinds(game, 'p2')).toEqual(['amet', 'pagas']);
    game = apply(game, breakCard(game, 'p2', 'amet'));
    expect(game.broken).toEqual({ p2: { amet: true } });
    expect(game.wm).toMatchObject({ step: 'done', hit: { uid: 'p2', kind: 'amet' } });
    expect(breakableKinds(game, 'p2')).toEqual(['pagas']);
    expect(cardLine(game, 'p2')).toBe('perearst (katki), päikesepaneel');
    // the end: the doctor inside no longer heals (the bunker in Nõmme has no medicine)
    const end = apply(game, { phase: 'end', alive: ['p2', 'p3'], opened: { ...cards } });
    const fate = bunkerFate(end, { p1: 'A', p2: 'B', p3: 'C', p4: 'D' });
    expect(fate.missing).toContain('med');
    expect(fate.lines.join(' ')).not.toMatch(/B ravis/);
  });
  it('„Altkäemaks”: only the bribed player answers (Nõus / Ei ole nõus)', () => {
    const game = launch(out(), 'altkaemaks', { who: 'p2' });
    expect(game.wm).toMatchObject({ kind: 'altkaemaks', who: 'p2' });
    expect(canReply(game, 'p2', 'jah')).toBe(true);
    expect(canReply(game, 'p3', 'jah')).toBe(false);
    expect(wmAnswers(game, [reply(game, 'p2', 'jah'), reply(game, 'p3', 'ei')])).toEqual({ p2: 'jah' });
  });
  it('„Vale uudis”: the candidates believe or not, then the teacher reveals it', () => {
    let game = launch(out(), 'valeuudis');
    expect(wmAnswers(game, [reply(game, 'p2', 'usume'), reply(game, 'p3', 'ei'), reply(game, 'p4', 'jah')])).toEqual({ p2: 'usume', p3: 'ei' });
    game = apply(game, { wm: { ...game.wm, answers: { p2: 'usume', p3: 'ei' } } });
    game = apply(game, wmStep(game, 'reveal'));
    expect(game.wm.step).toBe('reveal');
    expect(game.wm.answers).toEqual({});
  });
  it('„Ühine hääl”: the players who are out give ONE vote together (the latest press counts)', () => {
    const five = ['p1', 'p2', 'p3', 'p4', 'p5'];
    let game = start(five, { round: 2, phase: 'talk', alive: ['p3', 'p4', 'p5'] });
    game = apply(game, startWorldMove(game, worldPicks(game, [move(game, 'p1', 'world', 'yhine')]).p1));
    expect(game.joint).toBe(2);
    game = apply(game, toPunkerVote());
    const joint = [move(game, 'p1', 'joint', 'p4', { item: 'vote', at: 1 }), move(game, 'p2', 'joint', 'p5', { item: 'vote', at: 2 }), move(game, 'p3', 'joint', 'p4', { item: 'vote', at: 3 })];
    expect(jointVote(game, joint)).toBe('p5');
    expect(jointVote(apply(game, { joint: 1 }), joint)).toBe('');
    // each candidate has one vote → the joint vote decides
    const votes = { p3: move(game, 'p3', 'vote', 'p4'), p4: move(game, 'p4', 'vote', 'p5'), p5: move(game, 'p5', 'vote', 'p3') };
    expect(closePunkerVote(game, {}, votes, '')).toMatchObject({ phase: 'revote' });
    const closed = closePunkerVote(game, {}, votes, 'p5');
    expect(closed).toMatchObject({ result: { outUid: 'p5' }, voted: 4, tally: { p5: 2, p3: 1, p4: 1 } });
  });
  it('the public doc keeps the running move (normalized), and it is gone in the next round', () => {
    const game = launch(out(), 'altkaemaks', { who: 'p2' });
    const again = normalizeGame(JSON.parse(JSON.stringify(game)));
    expect(again.wm).toEqual(game.wm);
    expect(again.wmUsed).toEqual({ p1: 2 });
    expect(normalizeGame({ ...game, wm: { kind: 'x' } }).wm).toBeNull();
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
