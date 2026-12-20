// „Punker” — the tempo of a round (owner 2026-12-20: „игра должна быть динамичной”, docs/ROLLIMANG.md § Dünaamika).
// Pure helpers: the default timers, what the teacher's client does by itself when a timer ends or everyone is done
// (autoStep), the time left in the round (roundLeftMs) and the waiting player's hint (prepHint). The teacher's client
// (useRollimang.js) runs the steps; the teacher can switch „⚡ Automaatne” off or add „+30 s”.
import { CARD_KINDS, cardOf } from './punkerData.js';

export const OPEN_MS = 60_000; // „Ava kaart”: everyone opens one card on the phone
export const SPEAK_FIRST_MS = 60_000; // a candidate's speech in round 1 (the profession, the first impression)
export const SPEAK_LATER_MS = 45_000; // … from round 2 on (one new card to talk about)
export const WORLD_SPEAK_MS = 30_000; // the outside world's radio news + a hard question
export const TALK_MS = 180_000; // „Arutelu”
export const VOTE_MS = 60_000; // the secret vote
export const REVOTE_MS = 45_000; // the revote between the leaders
export const EXTRA_MS = 30_000; // „+30 s”
export const DONE_GRACE_MS = 3_000; // everyone opened / voted → the next step after a short pause
export const AUTO_KEY = 'rollimang-punker-auto';

const liveWm = (game) => (game?.wm && game.wm.round === game.round ? game.wm : null);
/** A world move that holds the round (its own timer or the teacher's decision): the auto steps wait for it. */
export function wmHolds(game) {
  const wm = liveWm(game);
  if (!wm || wm.kind === 'yhine') return false;
  return !['done', 'reveal'].includes(wm.step);
}

/** A speech: a candidate 60 s in round 1 and 45 s later, a player who is out 30 s. */
export const punkerSpeakMs = (game, uid) => (game?.alive?.includes(uid) ? (game.round > 1 ? SPEAK_LATER_MS : SPEAK_FIRST_MS) : WORLD_SPEAK_MS);

/** Is he done in „Ava kaart”? (his card of this round is open — or he has no hidden card left, e.g. after „Koputus”) */
export const openDone = (game, uid) => game?.turn?.[uid] === game?.round || CARD_KINDS.every((kind) => game?.opened?.[uid]?.[kind]);

/**
 * What the teacher's client does by itself now (or ''):
 *  - `closeWm` / `knockVote` — the running world move's timer ended (kuulujutt, altkäemaks → close; koputus → its vote);
 *  - `speak` — everyone has opened a card (after DONE_GRACE_MS) or the „Ava kaart” time is over;
 *  - `next` / `talk` — the speaker's time is over (after the last speaker → „Arutelu”);
 *  - `vote` — the „Arutelu” time is over;
 *  - `close` — everyone has voted (after DONE_GRACE_MS; not in a round of „Ühine hääl”, the outside world needs the
 *    time to agree) or the vote's time is over (with at least one vote).
 * `expired` = the room's „Rollimäng” timer has run out (and was not used for a step yet). → { step, delay }
 */
export function autoStep(game, { expired = false, voted = 0 } = {}) {
  const none = { step: '', delay: 0 };
  if (!game || !['open', 'speak', 'talk', 'vote', 'revote'].includes(game.phase)) return none;
  const wm = liveWm(game);
  if (wmHolds(game)) {
    if (!expired) return none;
    if (['kuulujutt', 'altkaemaks'].includes(wm.kind)) return { step: 'closeWm', delay: 0 };
    if (wm.kind === 'koputus' && wm.step === 'speak') return { step: 'knockVote', delay: 0 };
    return none;
  }
  if (game.phase === 'open') {
    if (expired) return { step: 'speak', delay: 0 };
    return game.alive.length && game.alive.every((uid) => openDone(game, uid)) ? { step: 'speak', delay: DONE_GRACE_MS } : none;
  }
  if (game.phase === 'speak') {
    if (!game.queue[game.speaker]) return none;
    if (!expired) return none;
    return { step: game.speaker + 1 >= game.queue.length ? 'talk' : 'next', delay: 0 };
  }
  if (game.phase === 'talk') return expired ? { step: 'vote', delay: 0 } : none;
  // the vote is open until the teacher (or this) closes it; after it `result` is set
  if (game.result) return none;
  if (expired && voted > 0) return { step: 'close', delay: 0 };
  if (game.joint !== game.round && voted > 0 && voted >= game.alive.length) return { step: 'close', delay: DONE_GRACE_MS };
  return none;
}

const VOTE_LEFT_MS = (game) => (game.phase === 'revote' ? REVOTE_MS : VOTE_MS);
/**
 * The time left in this round (ms) with the default timers: the current step's `leftMs` (the room timer, or its
 * full length) + the steps still to come. Only an estimate: world moves and the teacher's pauses add to it.
 */
export function roundLeftMs(game, leftMs = 0) {
  if (!game) return 0;
  const speeches = (from) => game.queue.length
    ? game.queue.slice(from).reduce((sum, uid) => sum + punkerSpeakMs(game, uid), 0)
    : game.playerUids.reduce((sum, uid) => sum + punkerSpeakMs(game, uid), 0);
  const now = (full) => (leftMs > 0 ? leftMs : full);
  if (game.phase === 'open') return now(OPEN_MS) + speeches(0) + TALK_MS + VOTE_MS;
  if (game.phase === 'speak') {
    const who = game.queue[game.speaker];
    return (who ? now(punkerSpeakMs(game, who)) + speeches(game.speaker + 1) : 0) + TALK_MS + VOTE_MS;
  }
  if (game.phase === 'talk') return now(TALK_MS) + VOTE_MS;
  if (['vote', 'revote'].includes(game.phase)) return game.result ? 0 : now(VOTE_LEFT_MS(game));
  return 0;
}
/** A whole round with the default timers (for the docs and the teacher's „~N min”). */
export const roundMs = (game) => roundLeftMs({ ...game, phase: 'open', queue: [], speaker: 0 });
export const minutes = (ms) => Math.max(1, Math.round(ms / 60_000));

/**
 * The waiting candidate's hint while the others speak: where he is in the queue and a ready start of his speech from
 * his own open profession card. → { line, ru, ready } or null (it is his turn, or he has spoken).
 */
export function prepHint(game, uid, names = {}) {
  if (!game || game.phase !== 'speak') return null;
  const at = game.queue.indexOf(uid);
  const now = game.speaker;
  if (at < 0 || at <= now) return null;
  const name = (item) => names[item] || '…';
  const before = at - now - 1; // speakers still before him (after the current one)
  const amet = cardOf(game.opened?.[uid]?.amet)?.et || '…';
  const ready = game.alive.includes(uid)
    ? `„Ma olen ${amet}. Kuna ma oskan …, siis …”`
    : '„Raadio teatab, et väljas olevat …” + „Mida te teeksite, kui …?”';
  if (before === 0) return { line: 'Valmistu: sina räägid järgmisena!', ru: 'Готовься: ты говоришь следующим!', ready, soon: true };
  if (before === 1) return { line: `Valmistu: järgmisena räägib ${name(game.queue[now + 1])}, siis sina.`, ru: `Готовься: следующим говорит ${name(game.queue[now + 1])}, потом ты.`, ready, soon: true };
  return { line: `Sinu kord tuleb ${before + 1} kõneleja pärast. Mõtle, mida sa ütled.`, ru: `Твоя очередь через ${before + 1} выступающих. Подумай, что скажешь.`, ready, soon: false };
}
