// „Punker” — the second „Rollimäng” scenario (docs/ROLLIMANG.md § Punker). Pure helpers; the same documents as Maffia
// (services/firebase/liveGames.js), so firestore.rules do not change:
//
// Public  liveGames/{roomId}            phase, round, who is still a candidate (`alive`), the seats, the disaster and
//                                       the bunker, the OPEN cards (`opened: { uid: { kind: cardId } }` — never a hidden
//                                       one; `revealed` stays empty: the rules forbid a living player's key there), the
//                                       number of votes (secret vote), the speakers, the teacher's event, the final vote.
// Private liveGames/{roomId}/roles/{uid}   his 6 cards (`cards: { kind: cardId }`) — that player and the teacher.
//         liveGames/{roomId}/actions/{uid} his move: open a card (`phase: 'open' | 'bonus'`, target = kind), his vote
//                                       (target = uid, + an optional sentence `text`) or his final vote (`fate`, jah/ei).
//         liveGames/{roomId}/key/state      everyone's cards, the teacher's notes — the teacher only.
// The teacher's client checks every move and copies it into the public doc (like Maffia's votes).
import { CARD_KINDS, DECK, BUNKERS, EVENTS, PUNKER_ID, WORLDS, cardOf } from './punkerData.js';
import { normalizeRules, resolveVote, shuffle, speakQueue, tallyVotes } from './rollimang.js';

export const PUNKER_PHASES = Object.freeze(['open', 'speak', 'talk', 'vote', 'revote', 'end']);
export const PUNKER_STEPS = Object.freeze([
  { id: 'open', icon: '🃏', label: 'Ava kaart' },
  { id: 'speak', icon: '🎤', label: 'Kõne' },
  { id: 'talk', icon: '💬', label: 'Arutelu' },
  { id: 'vote', icon: '🗳', label: 'Hääletus' },
]);
export const PUNKER_MIN = 3;
export const PUNKER_MAX = 12;
export const TALK_MS = 180_000;
export const PUNKER_RULES = Object.freeze({ doctorRepeat: false, vote: 'secret', tie: 'revote' });

export const isPunker = (game) => game?.scenario === PUNKER_ID;
export const seatsFor = (count) => Math.max(1, Math.floor(count / 2));
// one player leaves per round → the planned number of rounds
export const roundsFor = (count) => Math.max(1, count - seatsFor(count));
export const worldOf = (id) => WORLDS.find((item) => item.id === id) || WORLDS[0];
export const bunkerOf = (id) => BUNKERS.find((item) => item.id === id) || BUNKERS[0];
export const punkerTitle = (game) => `Punker · ${worldOf(game.world).title} · voor ${game.round}/${roundsFor(game.playerUids.length)} · kohti ${game.seats} / ${game.playerUids.length}-st`;
export const eventOf = (id) => EVENTS.find((item) => item.id === id) || null;

export function punkerError(count) {
  if (count < PUNKER_MIN) return `Punkri jaoks on vaja vähemalt ${PUNKER_MIN} õpilast.`;
  if (count > PUNKER_MAX) return `Kõige rohkem ${PUNKER_MAX} mängijat.`;
  return '';
}

// 'random' (or '') → one of the list
export function pickSetting({ world = '', bunker = '' } = {}, random = Math.random) {
  const any = (items, id) => items.find((item) => item.id === id)?.id || items[Math.floor(random() * items.length)].id;
  return { world: any(WORLDS, world), bunker: any(BUNKERS, bunker) };
}

/** uids → { uid: { amet: cardId, … } }: 6 cards each, no card twice in one game. */
export function dealCards(uids, random = Math.random) {
  const piles = Object.fromEntries(CARD_KINDS.map((kind) => [kind, shuffle(DECK.filter((item) => item.kind === kind).map((item) => item.id), random)]));
  return Object.fromEntries(uids.map((uid, index) => [uid, Object.fromEntries(CARD_KINDS.map((kind) => [kind, piles[kind][index % piles[kind].length]]))]));
}

export function startPunker({ roomId, teacherUid, playerUids, world, bunker, gameNo = 1 }) {
  return {
    roomId, teacherUid, scenario: PUNKER_ID, game: gameNo, round: 1, phase: 'open',
    playerUids: [...playerUids], alive: [...playerUids], revealed: {}, votes: {}, voted: 0, candidates: [], result: null,
    morning: null, queue: [], speaker: 0, rules: { ...PUNKER_RULES }, counts: {}, winner: '', review: [], showRules: false, tally: {},
    world: worldOf(world).id, bunker: bunkerOf(bunker).id, seats: seatsFor(playerUids.length), opened: {}, turn: {}, bonus: {}, event: null, fate: { jah: 0, ei: 0 },
  };
}

// the kinds of his cards still hidden (in the deck's order)
export const hiddenKinds = (game, uid) => CARD_KINDS.filter((kind) => !game?.opened?.[uid]?.[kind]);
// the kinds he may open now: round 1 → the profession first
export function openableKinds(game, uid, bonus = false) {
  const hidden = hiddenKinds(game, uid);
  if (!bonus && game?.round === 1 && hidden.includes('amet')) return ['amet'];
  return hidden;
}
// has he opened his card of this round (or used his bonus)?
export const openedThisRound = (game, uid) => game?.turn?.[uid] === game?.round;
export const bonusUsed = (game, uid) => game?.bonus?.[uid] === game?.round;

/**
 * The teacher's client: the players' open moves → a patch of the public doc (or null). A move counts if it is of this
 * game and round, from a candidate, for one of his hidden cards: `open` in the open phase (once a round; round 1 = the
 * profession), `bonus` while speaking or talking (once a round).
 */
export function applyOpens(game, cards = {}, actions = []) {
  if (!game || !isPunker(game)) return null;
  const opened = { ...game.opened };
  const turn = { ...game.turn };
  const bonus = { ...game.bonus };
  let changed = false;
  actions.forEach((item) => {
    if (item.game !== game.game || item.round !== game.round || !game.alive.includes(item.uid) || !cards[item.uid]?.[item.target]) return;
    const view = { ...game, opened };
    if (item.phase === 'open' && game.phase === 'open' && turn[item.uid] !== game.round && openableKinds(view, item.uid).includes(item.target)) {
      opened[item.uid] = { ...opened[item.uid], [item.target]: cards[item.uid][item.target] };
      turn[item.uid] = game.round;
      changed = true;
    } else if (item.phase === 'bonus' && ['speak', 'talk'].includes(game.phase) && bonus[item.uid] !== game.round && hiddenKinds(view, item.uid).includes(item.target)) {
      opened[item.uid] = { ...opened[item.uid], [item.target]: cards[item.uid][item.target] };
      bonus[item.uid] = game.round;
      changed = true;
    }
  });
  return changed ? { opened, turn, bonus } : null;
}

// „Kõne”: a candidate who has not opened his card of this round gets the first hidden one (round 1: the profession)
export function autoOpen(game, cards = {}) {
  const opened = { ...game.opened };
  const turn = { ...game.turn };
  game.alive.filter((uid) => turn[uid] !== game.round).forEach((uid) => {
    const kind = openableKinds({ ...game, opened }, uid)[0];
    if (kind && cards[uid]?.[kind]) opened[uid] = { ...opened[uid], [kind]: cards[uid][kind] };
    turn[uid] = game.round;
  });
  return { opened, turn };
}

export const openAll = (cards = {}, uids = []) => Object.fromEntries(uids.map((uid) => [uid, { ...(cards[uid] || {}) }]));

// --- the teacher's transitions (patches of the public doc) ---

export const toSpeak = (game, cards) => ({ ...autoOpen(game, cards), phase: 'speak', queue: speakQueue(game.playerUids, game.alive, game.round), speaker: 0 });
export const toTalk = () => ({ phase: 'talk' });
export const toPunkerVote = () => ({ phase: 'vote', votes: {}, voted: 0, result: null, candidates: [], tally: {} });

/** The vote closes: the most voted leaves the bunker (all his cards open); a draw → one revote, a second draw → nobody. */
export function closePunkerVote(game, cards, moves) {
  const votes = Object.fromEntries(Object.values(moves).map((item) => [item.uid, item.target]));
  const rows = tallyVotes(votes, game.alive, game.candidates);
  const outcome = resolveVote(rows, normalizeRules(game.rules), game.phase === 'revote');
  if (outcome.candidates.length) return { phase: 'revote', votes: {}, voted: 0, candidates: outcome.candidates, result: null };
  const alive = outcome.outUid ? game.alive.filter((uid) => uid !== outcome.outUid) : game.alive;
  const done = alive.length <= game.seats;
  return {
    alive, votes: {}, voted: Object.keys(votes).length, candidates: [],
    tally: Object.fromEntries(rows.map((row) => [row.uid, row.count])),
    result: { outUid: outcome.outUid, role: '', tie: outcome.tie, revote: false },
    opened: done ? openAll(cards, game.playerUids) : outcome.outUid ? { ...game.opened, [outcome.outUid]: { ...(cards[outcome.outUid] || {}) } } : game.opened,
    phase: done ? 'end' : 'vote',
  };
}

export const nextPunkerRound = (game) => ({ phase: 'open', round: game.round + 1, votes: {}, voted: 0, result: null, candidates: [], queue: [], speaker: 0, tally: {}, event: null });
// the teacher ends the game now (all cards open)
export const endPunker = (game, cards) => ({ phase: 'end', opened: openAll(cards, game.playerUids), votes: {}, candidates: [] });
export const sendEvent = (game, id) => ({ event: { id, round: game.round } });
// a random event that has not been sent in this round
export function randomEvent(current = '', random = Math.random) {
  const pool = EVENTS.filter((item) => item.id !== current);
  return pool[Math.floor(random() * pool.length)]?.id || EVENTS[0].id;
}

// the outside world's final vote „was the bunker's choice right?” (players who are out, jah/ei)
export function fateCount(game, actions = []) {
  const out = { jah: 0, ei: 0 };
  actions.filter((item) => item.game === game?.game && item.phase === 'fate' && game.playerUids.includes(item.uid) && !game.alive.includes(item.uid) && ['jah', 'ei'].includes(item.target))
    .forEach((item) => { out[item.target] += 1; });
  return out;
}

// --- the student's screen ---

export function punkerView(game, uid) {
  if (!game || game.phase === 'off' || game.phase === 'setup') return 'none';
  if (!game.playerUids.includes(uid)) return 'watch';
  if (game.phase === 'end') return 'end';
  if (!game.alive.includes(uid)) return 'world';
  return ['vote', 'revote'].includes(game.phase) ? 'vote' : game.phase;
}

// --- „Punkri saatus”: a short story built from the cards (no AI) ---

const NEED_LABEL = { med: '+ ravib', food: '+ toit', power: '+ elekter', fix: '+ parandab', water: '+ vesi', mind: '+ tuju' };
const GOOD = {
  med: (name, what) => `${name} ravis haigeid (${what}).`,
  food: (name, what) => `${name} hoolitses toidu eest (${what}).`,
  power: (name, what) => `${name} hoidis elektrit töös (${what}).`,
  fix: (name, what) => `${name} parandas kõik, mis katki läks (${what}).`,
  water: (name, what) => `${name} puhastas joogivett (${what}).`,
  mind: (name, what) => `${name} hoidis pikkadel õhtutel tuju üleval (${what}).`,
};
const BAD = {
  med: 'Aga keegi ei osanud ravida — iga haigus oli ohtlik.',
  food: 'Aga keegi ei osanud toitu kasvatada ega püüda — toit sai otsa liiga vara.',
  power: 'Aga elektrit ei olnud — pimedas oli raske elada.',
  fix: 'Aga kui midagi katki läks, ei osanud keegi seda parandada.',
  mind: 'Aga pikkadel kuudel tekkisid tülid — keegi ei hoidnud tuju üleval.',
};

const cardsOf = (opened, uid) => Object.values(opened?.[uid] || {}).map(cardOf).filter(Boolean);
const giverOf = (opened, uids, need) => {
  for (const uid of uids) {
    const found = cardsOf(opened, uid).find((item) => item.tags.includes(need));
    if (found) return { uid, card: found };
  }
  return null;
};

/**
 * The fate of the bunker from the open cards: who is in, what each one gives (`tag`), who outside would have helped
 * (`wrong` = he had what the bunker missed) and 2–3 sentences in Estonian.
 */
export function bunkerFate(game, names = {}) {
  const world = worldOf(game.world);
  const bunker = bunkerOf(game.bunker);
  const inside = game.alive;
  const outside = game.playerUids.filter((uid) => !inside.includes(uid));
  const needs = world.needs;
  const covered = (need) => bunker.has.includes(need) || Boolean(giverOf(game.opened, inside, need));
  const missing = needs.filter((need) => !covered(need));
  const name = (uid) => names[uid] || '…';
  const good = needs.map((need) => ({ need, giver: giverOf(game.opened, inside, need) })).filter((item) => item.giver);
  const sick = inside.map((uid) => ({ uid, card: cardsOf(game.opened, uid).find((item) => item.tags.includes('sick')) })).find((item) => item.card);
  const lines = [];
  const bad = missing.length ? BAD[missing[0]] : '';
  good.slice(0, bad ? 1 : 2).forEach((item) => lines.push(GOOD[item.need](name(item.giver.uid), item.giver.card.et)));
  if (!good.length && bunker.has.length) lines.push(`Punkris oli ${bunker.text.replace(/^[^,]+, /, '').replace(/\.$/, '')} — see aitas.`);
  if (bad) lines.push(bad);
  else if (sick && !covered('med')) lines.push(`${name(sick.uid)} (${sick.card.et}) vajas abi, aga ravimeid ei jätkunud.`);
  lines.push(missing.length === 0 ? 'Kõik jäid ellu ja tulid punkrist välja tugevamana.' : missing.length === 1 ? 'Nad jäid ellu, aga napilt.' : 'Nad pidid välja minema enne, kui oht oli möödas …');
  const tagOf = (uid) => {
    const need = needs.find((item) => cardsOf(game.opened, uid).some((entry) => entry.tags.includes(item)));
    return need ? NEED_LABEL[need] : '';
  };
  return {
    years: world.years,
    lines: lines.slice(0, 3),
    missing,
    inside: inside.map((uid) => ({ uid, tag: tagOf(uid) })),
    outside: outside.map((uid) => ({ uid, wrong: missing.some((need) => cardsOf(game.opened, uid).some((item) => item.tags.includes(need))) })),
  };
}

// a player's open cards as short text: „meditsiiniõde, 52”
export const cardLine = (game, uid, kinds = CARD_KINDS) => kinds.map((kind) => cardOf(game.opened?.[uid]?.[kind])?.et).filter(Boolean).join(', ');
