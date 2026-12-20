// „Rollimäng” — a full game of Maffia in a group room (docs/ROLLIMANG.md). The teacher is the host; his client is the
// only one that moves the game: it deals the roles, reads the players' private moves, resolves the night and the vote
// and writes the public game doc. Pure helpers here; Firestore in services/firebase/liveGames.js.
//
// Public  liveGames/{roomId}            phase, round, who is alive, roles of the players who are out, votes (open
//                                       vote) or only their number (secret vote), the morning story, the speakers.
// Private liveGames/{roomId}/roles/{uid}   that player's role (+ the maffia's mates and their picks, the
//                                       komissar's checks, the doctor's last heal) — that player and the teacher.
//         liveGames/{roomId}/actions/{uid} the player's night move or vote — written by him, read by the teacher.
//         liveGames/{roomId}/key/state      every role, the last heal, the teacher's notes — the teacher only.
import { scenarioOf } from './scenarios.js';

// 'open' / 'speak' / 'talk' are Punker's (punker.js); 'vote', 'revote', 'end' are shared
export const PHASES = Object.freeze(['setup', 'night', 'morning', 'day', 'vote', 'revote', 'end', 'off', 'open', 'speak', 'talk']);
export const STEPS = Object.freeze([
  { id: 'night', icon: '🌙', label: 'Öö' },
  { id: 'morning', icon: '☀️', label: 'Hommik' },
  { id: 'day', icon: '🗣', label: 'Päev' },
  { id: 'vote', icon: '🗳', label: 'Hääletus' },
]);
export const NIGHT_ROLES = Object.freeze(['maffia', 'komissar', 'arst']);
export const SPECIAL_ROLES = Object.freeze(['maffia', 'komissar', 'arst', 'ajakirjanik']);
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const SPEAK_MS = 60_000;
export const JOURNALIST_MS = 120_000;
export const GHOST_MS = 30_000;
export const TIMER_LABEL = 'Rollimäng';
export const DEFAULT_RULES = Object.freeze({ doctorRepeat: false, vote: 'open', tie: 'none' });

const list = (value) => (Array.isArray(value) ? value.map(String).filter(Boolean) : []);
const map = (value) => (value && typeof value === 'object' && !Array.isArray(value) ? value : {});
const int = (value, fallback = 0) => (Number.isInteger(value) ? value : fallback);

export function normalizeRules(raw = {}) {
  const value = map(raw);
  return {
    doctorRepeat: value.doctorRepeat === true,
    vote: value.vote === 'secret' ? 'secret' : 'open',
    tie: value.tie === 'revote' ? 'revote' : 'none',
  };
}

// the stored public doc → a plain value (null = no game in this room)
export function normalizeGame(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const phase = PHASES.includes(raw.phase) ? raw.phase : 'off';
  const result = raw.result && typeof raw.result === 'object' ? {
    outUid: String(raw.result.outUid || ''), role: String(raw.result.role || ''), tie: raw.result.tie === true, revote: raw.result.revote === true,
  } : null;
  const morning = raw.morning && typeof raw.morning === 'object' ? {
    storyId: String(raw.morning.storyId || ''), kind: ['victim', 'saved', 'quiet'].includes(raw.morning.kind) ? raw.morning.kind : 'quiet', nameUid: String(raw.morning.nameUid || ''),
  } : null;
  const votes = Object.fromEntries(Object.entries(map(raw.votes)).map(([voter, target]) => [voter, String(target || '')]).filter(([, target]) => target));
  return {
    roomId: String(raw.roomId || ''),
    teacherUid: String(raw.teacherUid || ''),
    scenario: String(raw.scenario || ''),
    game: int(raw.game, 1),
    round: int(raw.round, 0),
    phase,
    playerUids: list(raw.playerUids),
    alive: list(raw.alive),
    revealed: Object.fromEntries(Object.entries(map(raw.revealed)).map(([uid, role]) => [uid, String(role || '')])),
    votes,
    voted: int(raw.voted, Object.keys(votes).length),
    candidates: list(raw.candidates),
    result,
    morning,
    queue: list(raw.queue),
    speaker: int(raw.speaker, 0),
    rules: normalizeRules(raw.rules),
    counts: Object.fromEntries(Object.entries(map(raw.counts)).map(([role, count]) => [role, int(count, 0)])),
    winner: ['linn', 'maffia'].includes(raw.winner) ? raw.winner : '',
    showRules: raw.showRules === true,
    tally: Object.fromEntries(Object.entries(map(raw.tally)).map(([uid, count]) => [uid, int(count, 0)])),
    review: Array.isArray(raw.review) ? raw.review.map(normalizeNote).filter((note) => note.text) : [],
    // Punker (punker.js): the disaster, the bunker, the seats, the open cards (card ids, never a hidden one), who has
    // opened his card in which round, the teacher's event and the outside world's final vote
    world: String(raw.world || ''),
    bunker: String(raw.bunker || ''),
    seats: int(raw.seats, 0),
    opened: Object.fromEntries(Object.entries(map(raw.opened)).map(([uid, cards]) => [uid, Object.fromEntries(Object.entries(map(cards)).map(([kind, id]) => [kind, String(id || '')]).filter(([, id]) => id))])),
    turn: Object.fromEntries(Object.entries(map(raw.turn)).map(([uid, round]) => [uid, int(round, 0)])),
    bonus: Object.fromEntries(Object.entries(map(raw.bonus)).map(([uid, round]) => [uid, int(round, 0)])),
    event: raw.event && typeof raw.event === 'object' && raw.event.id ? { id: String(raw.event.id), round: int(raw.event.round, 0) } : null,
    fate: { jah: int(map(raw.fate).jah, 0), ei: int(map(raw.fate).ei, 0) },
    // Punker's deck and „Välismaailma käigud” (punker.js): the running move, who used his move in which round, who
    // has used his one sabotage, the broken cards ({ uid: { kind: true } }), the round of the outside world's joint vote
    deck: raw.deck === 'absurdne' ? 'absurdne' : 'tavaline',
    wm: normalizeWm(raw.wm),
    wmUsed: Object.fromEntries(Object.entries(map(raw.wmUsed)).map(([uid, round]) => [uid, int(round, 0)])),
    sabotaged: list(raw.sabotaged),
    broken: Object.fromEntries(Object.entries(map(raw.broken)).map(([uid, kinds]) => [uid, Object.fromEntries(Object.keys(map(kinds)).filter((kind) => map(kinds)[kind] === true).map((kind) => [kind, true]))])),
    joint: int(raw.joint, 0),
  };
}
function normalizeWm(raw) {
  if (!raw || typeof raw !== 'object' || !raw.id || !raw.kind) return null;
  const tally = raw.tally && typeof raw.tally === 'object' ? { jah: int(raw.tally.jah, 0), ei: int(raw.tally.ei, 0) } : null;
  const hit = raw.hit && typeof raw.hit === 'object' && raw.hit.uid ? { uid: String(raw.hit.uid), kind: String(raw.hit.kind || '') } : null;
  return {
    id: String(raw.id), kind: String(raw.kind), by: String(raw.by || ''), who: String(raw.who || ''), item: String(raw.item || ''),
    round: int(raw.round, 0), step: String(raw.step || 'run'), result: String(raw.result || ''), out: String(raw.out || ''),
    answers: Object.fromEntries(Object.entries(map(raw.answers)).map(([uid, answer]) => [uid, String(answer || '')]).filter(([, answer]) => answer)),
    tally, hit,
  };
}

const cardMap = (value) => Object.fromEntries(Object.entries(map(value)).map(([kind, id]) => [kind, String(id || '')]).filter(([, id]) => id));

export function normalizeRole(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    uid: String(raw.uid || ''),
    game: int(raw.game, 0),
    role: String(raw.role || ''),
    mates: list(raw.mates),
    pack: Object.fromEntries(Object.entries(map(raw.pack)).map(([uid, target]) => [uid, String(target || '')])),
    checks: Array.isArray(raw.checks) ? raw.checks.map((item) => ({ uid: String(item?.uid || ''), maffia: item?.maffia === true, round: int(item?.round, 0) })).filter((item) => item.uid) : [],
    lastHeal: String(raw.lastHeal || ''),
    cards: cardMap(raw.cards),
  };
}

export function normalizeAction(id, raw = {}) {
  return {
    uid: String(raw.uid || id || ''),
    game: int(raw.game, 0),
    round: int(raw.round, 0),
    phase: String(raw.phase || ''),
    target: String(raw.target || ''),
    text: String(raw.text || '').slice(0, 200),
    // Punker's world move (`who` = a bunker player, `item` = the sabotage / the vote phase) and a reply to the running one
    who: String(raw.who || ''),
    item: String(raw.item || ''),
    reply: raw.reply && typeof raw.reply === 'object' && raw.reply.id ? { id: String(raw.reply.id), answer: String(raw.reply.answer || '') } : null,
    at: raw.at?.toMillis?.() || (Number.isFinite(raw.at) ? raw.at : 0),
  };
}

export function normalizeNote(raw = {}) {
  return { id: String(raw.id || ''), kind: raw.kind === 'viga' ? 'viga' : 'hea', text: String(raw.text || '').slice(0, 300), round: int(raw.round, 0) };
}

export function normalizeKey(raw) {
  if (!raw || typeof raw !== 'object') return null;
  return {
    game: int(raw.game, 0),
    roles: Object.fromEntries(Object.entries(map(raw.roles)).map(([uid, role]) => [uid, String(role || '')])),
    lastHeal: String(raw.lastHeal || ''),
    checks: Array.isArray(raw.checks) ? raw.checks.map((item) => ({ uid: String(item?.uid || ''), maffia: item?.maffia === true, round: int(item?.round, 0) })).filter((item) => item.uid) : [],
    notes: Array.isArray(raw.notes) ? raw.notes.map(normalizeNote).filter((note) => note.text) : [],
    cards: Object.fromEntries(Object.entries(map(raw.cards)).map(([uid, cards]) => [uid, cardMap(cards)])),
  };
}

// --- the roles ---

// a sensible deck for n players: 1 maffia (2 from 7, 3 from 10), a komissar from 4, a doctor from 3
export function defaultPlan(count) {
  return { maffia: count >= 10 ? 3 : count >= 7 ? 2 : 1, komissar: count >= 4 ? 1 : 0, arst: count >= 3 ? 1 : 0, ajakirjanik: 0 };
}

export function planError(plan, count) {
  const p = { maffia: 0, komissar: 0, arst: 0, ajakirjanik: 0, ...plan };
  if (count < MIN_PLAYERS) return `Mängimiseks on vaja vähemalt ${MIN_PLAYERS} õpilast.`;
  if (count > MAX_PLAYERS) return `Kõige rohkem ${MAX_PLAYERS} mängijat.`;
  if (p.maffia < 1 || p.maffia > 3) return 'Maffiat peab olema 1–3.';
  if (p.komissar > 1 || p.arst > 1 || p.ajakirjanik > 1) return 'Komissar, arst ja ajakirjanik — igaüht kõige rohkem 1.';
  if (p.maffia * 2 >= count) return 'Maffiat on liiga palju: linnas peab olema rohkem inimesi kui maffiat.';
  if (p.maffia + p.komissar + p.arst + p.ajakirjanik > count) return 'Rolle on rohkem kui mängijaid.';
  return '';
}

// the deck as a list of n roles (the rest are linlane)
export function planRoles(plan, count) {
  const p = { maffia: 0, komissar: 0, arst: 0, ajakirjanik: 0, ...plan };
  const deck = [];
  SPECIAL_ROLES.forEach((role) => { for (let i = 0; i < p[role]; i += 1) deck.push(role); });
  while (deck.length < count) deck.push('linlane');
  return deck.slice(0, count);
}

export function shuffle(items, random = Math.random) {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** uids → { uid: role }. `manual` = { uid: role } the teacher fixed by hand; the rest of the deck is shuffled. */
export function dealRoles(uids, plan, { random = Math.random, manual = {} } = {}) {
  const deck = planRoles(plan, uids.length);
  const roles = {};
  Object.entries(manual).forEach(([uid, role]) => {
    const at = deck.indexOf(role);
    if (uids.includes(uid) && at >= 0) { roles[uid] = role; deck.splice(at, 1); }
  });
  const rest = shuffle(deck, random);
  uids.filter((uid) => !roles[uid]).forEach((uid, index) => { roles[uid] = rest[index]; });
  return roles;
}

export const roleCounts = (roles) => Object.values(roles).reduce((acc, role) => ({ ...acc, [role]: (acc[role] || 0) + 1 }), {});
export const maffiaOf = (roles) => Object.keys(roles).filter((uid) => roles[uid] === 'maffia');

// --- the night ---

// the moves of this game/round/phase only, with targets among the living (the latest per player)
export function currentMoves(actions, game, phase) {
  if (!game) return {};
  const out = {};
  actions.filter((item) => item.game === game.game && item.round === game.round && item.phase === phase && game.alive.includes(item.uid) && game.alive.includes(item.target))
    .forEach((item) => { out[item.uid] = item; });
  return out;
}

export const nightActors = (roles, alive) => alive.filter((uid) => NIGHT_ROLES.includes(roles[uid]));

// who a player may choose: maffia → the living who are not maffia; komissar → the others; doctor → anyone alive
// (not the one he healed last night, unless the rule allows); a vote → the living others (or the revote's candidates)
export function allowedTargets({ role, uid, alive, mates = [], lastHeal = '', rules = DEFAULT_RULES, phase = 'night', candidates = [] }) {
  if (!alive.includes(uid)) return [];
  if (isVote(phase)) return (candidates.length ? candidates : alive).filter((item) => item !== uid && alive.includes(item));
  if (role === 'maffia') return alive.filter((item) => item !== uid && !mates.includes(item));
  if (role === 'komissar') return alive.filter((item) => item !== uid);
  if (role === 'arst') return alive.filter((item) => rules.doctorRepeat || item !== lastHeal);
  return [];
}

// the maffia's common choice: the most picked; a draw → the latest pick
export function maffiaChoice(moves, roles) {
  const picks = Object.values(moves).filter((item) => roles[item.uid] === 'maffia');
  if (!picks.length) return '';
  const count = {};
  picks.forEach((item) => { count[item.target] = (count[item.target] || 0) + 1; });
  const top = Math.max(...Object.values(count));
  const leaders = Object.keys(count).filter((target) => count[target] === top);
  if (leaders.length === 1) return leaders[0];
  return [...picks].filter((item) => leaders.includes(item.target)).sort((a, b) => b.at - a.at)[0].target;
}

/** The night so far: who still has to choose and what happens if the morning comes now. */
export function nightState({ game, roles, actions, lastHeal = '', override = '' }) {
  const alive = game?.alive || [];
  const moves = currentMoves(actions, game, 'night');
  const actors = nightActors(roles, alive);
  const waiting = actors.filter((uid) => !moves[uid]);
  const target = override && alive.includes(override) ? override : maffiaChoice(moves, roles);
  const doctor = actors.find((uid) => roles[uid] === 'arst');
  const healRaw = doctor && moves[doctor] ? moves[doctor].target : '';
  const heal = healRaw && (game?.rules?.doctorRepeat || healRaw !== lastHeal) ? healRaw : '';
  const komissar = actors.find((uid) => roles[uid] === 'komissar');
  const checked = komissar && moves[komissar] ? moves[komissar].target : '';
  return {
    moves, actors, waiting, done: actors.length - waiting.length, ready: waiting.length === 0,
    target, heal, checked, checkIsMaffia: checked ? roles[checked] === 'maffia' : false,
    victim: target && target !== heal ? target : '',
    saved: target && target === heal ? target : '',
  };
}

export const storyKind = (night) => (night.victim ? 'victim' : night.saved ? 'saved' : 'quiet');

// the stories that fit what happened (a saved player may also get the quiet story)
export function storiesFor(scenario, kind) {
  const all = scenario.stories || [];
  const fit = all.filter((story) => (kind === 'saved' ? ['saved', 'quiet'].includes(story.kind) : story.kind === kind));
  return fit.length ? fit : all.filter((story) => story.kind === 'quiet');
}

export function pickStory(scenario, kind, chosenId = '', random = Math.random) {
  const fit = storiesFor(scenario, kind);
  return fit.find((story) => story.id === chosenId) || fit[Math.floor(random() * fit.length)] || null;
}

// the story text with the name in it, split into plain / **clue** parts
export function storyParts(text = '', name = '') {
  return String(text).replace(/\{nimi\}/g, name || '…').split(/\*\*(.+?)\*\*/).map((part, index) => ({ text: part, clue: index % 2 === 1 })).filter((part) => part.text);
}

export function storyHeadline(kind, name) {
  if (kind === 'victim') return `${name} on kadunud`;
  if (kind === 'saved') return `${name} on elus!`;
  return 'Vaikne öö';
}

// --- the vote ---

export function tallyVotes(votes, alive, candidates = []) {
  const pool = (candidates.length ? candidates : alive).filter((uid) => alive.includes(uid));
  const rows = pool.map((uid) => ({ uid, count: 0, voters: [] }));
  Object.entries(votes).forEach(([voter, target]) => {
    const row = rows.find((item) => item.uid === target);
    if (row && alive.includes(voter) && voter !== target) { row.count += 1; row.voters.push(voter); }
  });
  return rows.sort((a, b) => b.count - a.count);
}

/** The vote closes: { outUid } or a draw → nobody (rule 'none'), or a revote among the leaders (once). */
export function resolveVote(rows, rules = DEFAULT_RULES, revoting = false) {
  const top = rows[0]?.count || 0;
  if (!top) return { outUid: '', tie: false, candidates: [] };
  const leaders = rows.filter((row) => row.count === top).map((row) => row.uid);
  if (leaders.length === 1) return { outUid: leaders[0], tie: false, candidates: [] };
  if (rules.tie === 'revote' && !revoting) return { outUid: '', tie: true, candidates: leaders };
  return { outUid: '', tie: true, candidates: [] };
}

// the town wins when no maffia is left; the maffia when it is at least as many as the others
export function winnerOf(roles, alive) {
  const maffia = alive.filter((uid) => roles[uid] === 'maffia').length;
  if (!maffia) return 'linn';
  return maffia >= alive.length - maffia ? 'maffia' : '';
}

// the day's speakers: the living (1 min each, starting one further each round), then the ghosts (30 s each) — a
// player who is out keeps playing as „Vaim”: he comments, gives a hint and tells the news (owner 2026-12-20)
export function speakQueue(playerUids, alive, round) {
  const order = playerUids.filter((uid) => alive.includes(uid));
  const ghosts = playerUids.filter((uid) => !alive.includes(uid));
  if (!order.length) return ghosts;
  const shift = Math.max(0, round - 1) % order.length;
  return [...order.slice(shift), ...order.slice(0, shift), ...ghosts];
}
export const speakMs = (game, uid) => (game?.alive?.includes(uid) ? SPEAK_MS : GHOST_MS);

// --- the teacher's transitions: each returns { game: public patch, key?: key patch } ---

export function startGame({ roomId, teacherUid, scenario, playerUids, roles, rules, gameNo = 1 }) {
  return {
    roomId, teacherUid, scenario: scenarioOf(scenario).id, game: gameNo, round: 1, phase: 'night',
    playerUids: [...playerUids], alive: [...playerUids], revealed: {}, votes: {}, voted: 0, candidates: [], result: null,
    morning: null, queue: [], speaker: 0, rules: normalizeRules(rules), counts: roleCounts(roles), winner: '', review: [], showRules: false, tally: {},
  };
}

// „Hommik”: the night's result is applied; the victim is out and his role is shown
export function toMorning(game, roles, night, storyId) {
  const kind = storyKind(night);
  const alive = night.victim ? game.alive.filter((uid) => uid !== night.victim) : game.alive;
  const revealed = night.victim ? { ...game.revealed, [night.victim]: roles[night.victim] } : game.revealed;
  const winner = winnerOf(roles, alive);
  return {
    alive, revealed, morning: { storyId, kind, nameUid: night.victim || night.saved || '' },
    phase: winner ? 'end' : 'morning', winner, votes: {}, voted: 0, result: null, candidates: [],
    ...(winner ? { revealed: { ...roles } } : {}),
  };
}

export const toDay = (game) => ({ phase: 'day', queue: speakQueue(game.playerUids, game.alive, game.round), speaker: 0 });
export const nextSpeaker = (game) => ({ speaker: Math.min(game.speaker + 1, game.queue.length) });
export const toVote = () => ({ phase: 'vote', votes: {}, voted: 0, result: null, candidates: [], tally: {} });

// the teacher's client mirrors the players' votes into the public doc: names (open vote) or only the number (secret)
export function voteMirror(game, moves) {
  const votes = Object.fromEntries(Object.values(moves).filter((item) => item.uid !== item.target).map((item) => [item.uid, item.target]));
  return { votes: game.rules.vote === 'open' ? votes : {}, voted: Object.keys(votes).length };
}

export function closeVote(game, roles, moves) {
  const votes = Object.fromEntries(Object.values(moves).map((item) => [item.uid, item.target]));
  const rows = tallyVotes(votes, game.alive, game.candidates);
  const revoting = game.phase === 'revote';
  const outcome = resolveVote(rows, game.rules, revoting);
  if (outcome.candidates.length) {
    // a revote among the leaders: phase 'revote' (the players' moves of the first vote no longer count)
    return { phase: 'revote', votes: {}, voted: 0, candidates: outcome.candidates, result: null };
  }
  const alive = outcome.outUid ? game.alive.filter((uid) => uid !== outcome.outUid) : game.alive;
  const winner = winnerOf(roles, alive);
  return {
    alive, votes: game.rules.vote === 'open' ? votes : {}, voted: Object.keys(votes).length, candidates: [],
    tally: Object.fromEntries(rows.map((row) => [row.uid, row.count])),
    result: { outUid: outcome.outUid, role: outcome.outUid ? roles[outcome.outUid] : '', tie: outcome.tie, revote: false },
    revealed: winner ? { ...roles } : outcome.outUid ? { ...game.revealed, [outcome.outUid]: roles[outcome.outUid] } : game.revealed,
    winner, phase: winner ? 'end' : 'vote',
  };
}

// „Lõpeta mäng”: back to the board. A finished game revealed every role (also of the living), which the rules forbid
// outside `end`, so closing also clears `revealed` (2026-12-20: closing after „Linn võitis” was refused, students kept
// the end screen).
export const closeGame = () => ({ phase: 'off', showRules: false, revealed: {} });

export const toNight = (game) => ({ phase: 'night', round: game.round + 1, morning: null, votes: {}, voted: 0, result: null, candidates: [], queue: [], speaker: 0, tally: {} });

// the vote is open while no result is out (a revote keeps it open)
export const isVote = (phase) => phase === 'vote' || phase === 'revote';
export const voteOpen = (game) => Boolean(game && isVote(game.phase) && !game.result);

// --- the student's screen ---

// a ghost's task in this phase (Estonian + Russian)
export function ghostTask(phase) {
  if (phase === 'day') return { et: 'Sinu kord (30 s): kommenteeri — kes valetab? Kasuta: „Mulle tundub, et …” / „Ta olevat …”', ru: 'Твой ход (30 с): прокомментируй — кто врёт? Используй «Mulle tundub, et…» / «Ta olevat…».' };
  if (isVote(phase)) return { et: 'Sa ei hääleta, aga anna häälega üks vihje: üks sõna või lause.', ru: 'Ты не голосуешь, но дай голосом одну подсказку: слово или предложение.' };
  if (phase === 'night') return { et: 'Linn magab. Kuula ja märgi üles vigu, mida kuulsid.', ru: 'Город спит. Слушай и записывай ошибки, которые услышал.' };
  return { et: 'Pärast hääletust tee üks uudis kaudses kõneviisis: „Pealtnägijate sõnul olevat …”', ru: 'После голосования — одна новость в косвенном наклонении: «По словам свидетелей, якобы…».' };
}

export function studentView(game, uid) {
  if (!game || game.phase === 'off' || game.phase === 'setup') return 'none';
  if (!game.playerUids.includes(uid)) return 'watch';
  if (game.phase === 'end') return 'end';
  if (!game.alive.includes(uid)) return 'out';
  return isVote(game.phase) ? 'vote' : game.phase;
}

export const NOTE_MAX = 300;
export function addNote(notes, { kind, text, round }, id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, NOTE_MAX);
  if (!clean) return notes;
  return [...notes, { id, kind: kind === 'viga' ? 'viga' : 'hea', text: clean, round }].slice(-60);
}
