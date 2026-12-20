import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { liveGamesService } from '../../../services/firebase/liveGames.js';
import {
  DEFAULT_RULES, JOURNALIST_MS, TIMER_LABEL, addNote, closeVote, currentMoves, dealRoles, defaultPlan, isVote, maffiaOf, nightState,
  nextSpeaker, pickStory, planError, speakMs, startGame, toDay, toMorning, toNight, toVote, voteMirror, voteOpen,
} from './rollimang.js';
import { DEFAULT_SCENARIO, scenarioOf } from './scenarios.js';
import { PUNKER_ID, worldMoveOf } from './punkerData.js';
import {
  applyOpens, breakCard, closeKnock, closePunkerVote, closeWorldMove, dealCards, endPunker, fateCount, isPunker, jointVote,
  nextPunkerRound, pickSetting, punkerError, sabotageResult, sendEvent, startPunker, startWorldMove, swapOut, toPunkerVote, toSpeak, toTalk,
  wmAnswers, wmCanStart, wmReplyId, wmStep, worldPicks,
} from './punker.js';
import { AUTO_KEY, EXTRA_MS, OPEN_MS, REVOTE_MS, TALK_MS, VOTE_MS, autoStep, punkerSpeakMs, wmHolds } from './punkerTempo.js';

// one step of the game (phase, round, speaker): a paused phase timer comes back only to the same step
const phaseMark = (game) => `${game?.round}:${game?.phase}:${game?.speaker}`;
const quietly = (start) => { try { return start(); } catch { return () => {}; } };
const readAuto = () => { try { return globalThis.localStorage?.getItem(AUTO_KEY) !== '0'; } catch { return true; } };
const saveAuto = (on) => { try { globalThis.localStorage?.setItem(AUTO_KEY, on ? '1' : '0'); } catch { /* private mode */ } };

/**
 * The room's „Rollimäng” (rollimang.js). Everyone follows the public game doc; a student also only his own role and
 * his own move. The teacher's client is the host: it reads the key and every move, writes the komissar's check and
 * the maffia's common picks into their own role docs, mirrors the votes and moves the phases.
 */
export function useRollimang({ roomId = '', user, teacher = false, enabled = true, playerUids = [], timer = null, service = liveGamesService }) {
  const uid = user?.uid || '';
  const on = Boolean(enabled && roomId && uid && service?.subscribe);
  const [game, setGame] = useState(null);
  const [key, setKey] = useState(null);
  const [actions, setActions] = useState([]);
  const [myRole, setMyRole] = useState(null);
  const [myAction, setMyAction] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [override, setOverride] = useState('');
  // Punker „⚡ Automaatne” (the teacher's client moves the round on when a timer ends or everyone is done)
  const [auto, setAutoState] = useState(readAuto);

  useEffect(() => (on ? quietly(() => service.subscribe(roomId, setGame, () => setGame(null))) : undefined), [on, roomId, service]);
  useEffect(() => (on && teacher && game ? quietly(() => service.subscribeKey(roomId, setKey, () => setKey(null))) : undefined), [on, teacher, roomId, service, Boolean(game)]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => (on && teacher && game ? quietly(() => service.subscribeActions(roomId, setActions, () => setActions([]))) : undefined), [on, teacher, roomId, service, Boolean(game)]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => (on && !teacher ? quietly(() => service.subscribeMyRole(roomId, uid, setMyRole, () => setMyRole(null))) : undefined), [on, teacher, roomId, uid, service]);
  useEffect(() => (on && !teacher ? quietly(() => service.subscribeMyAction(roomId, uid, setMyAction, () => setMyAction(null))) : undefined), [on, teacher, roomId, uid, service]);

  const run = useCallback(async (work, fallback) => {
    setBusy(true);
    setError('');
    try { await work(); return true; } catch (nextError) { setError(nextError?.message || fallback); return false; } finally { setBusy(false); }
  }, []);

  const scenario = scenarioOf(game?.scenario || DEFAULT_SCENARIO);
  const roles = useMemo(() => (key && game && key.game === game.game ? key.roles : {}), [key, game]);
  const night = useMemo(() => (teacher && game?.phase === 'night' ? nightState({ game, roles, actions, lastHeal: key?.lastHeal || '', override }) : null), [teacher, game, roles, actions, key, override]);
  const votes = useMemo(() => (teacher && game && isVote(game.phase) ? currentMoves(actions, game, game.phase) : {}), [teacher, game, actions]);

  // --- the host's side effects (teacher) ---
  const written = useRef({});
  const latest = useRef(null); // the newest actions (for the timed automatic step)
  const paused = useRef(null); // { mark, ms }: the phase's time left while a world move runs
  // the komissar's check: as soon as he chooses, the answer appears on his own card
  useEffect(() => {
    if (!teacher || !night?.checked || !game || !key) return;
    const komissar = night.actors.find((item) => roles[item] === 'komissar');
    const mark = `${game.game}:${game.round}:${night.checked}`;
    if (!komissar || written.current.check === mark) return;
    written.current.check = mark;
    const checks = [...key.checks.filter((item) => item.round !== game.round), { uid: night.checked, maffia: night.checkIsMaffia, round: game.round }];
    service.updateRole(roomId, komissar, { checks }).catch(() => { written.current.check = ''; });
    service.updateKey(roomId, { checks }).catch(() => {});
  }, [teacher, night, game, key, roles, roomId, service]);
  // several maffia: each sees the others' picks
  useEffect(() => {
    if (!teacher || !night || !game) return;
    const maffia = maffiaOf(roles).filter((item) => game.alive.includes(item));
    if (maffia.length < 2) return;
    const pack = Object.fromEntries(maffia.filter((item) => night.moves[item]).map((item) => [item, night.moves[item].target]));
    const mark = `${game.game}:${game.round}:${JSON.stringify(pack)}`;
    if (written.current.pack === mark) return;
    written.current.pack = mark;
    maffia.forEach((item) => service.updateRole(roomId, item, { pack }).catch(() => {}));
  }, [teacher, night, game, roles, roomId, service]);
  // the votes into the public doc (open: who voted for whom; secret: only how many)
  useEffect(() => {
    if (!teacher || !game || !voteOpen(game)) return;
    const mirror = voteMirror(game, votes);
    if (mirror.voted === game.voted && JSON.stringify(mirror.votes) === JSON.stringify(game.votes)) return;
    service.update(roomId, mirror).catch(() => {});
  }, [teacher, game, votes, roomId, service]);

  // Punker: the players' open cards into the public doc; at the end the outside world's vote
  const punker = isPunker(game);
  const cards = useMemo(() => (key && game && key.game === game.game ? key.cards : {}), [key, game]);
  useEffect(() => {
    if (!teacher || !punker || !game) return;
    const patch = applyOpens(game, cards, actions);
    if (!patch) return;
    const mark = `${game.game}:${game.round}:${JSON.stringify(patch)}`;
    if (written.current.open === mark) return;
    written.current.open = mark;
    service.update(roomId, patch).catch(() => { written.current.open = ''; });
  }, [teacher, punker, game, cards, actions, roomId, service]);
  // „Välismaailma käigud”: the bunker's answers to the running move into the public doc
  useEffect(() => {
    if (!teacher || !punker || !game?.wm) return;
    const answers = wmAnswers(game, actions);
    if (!answers) return;
    const mark = `${wmReplyId(game.wm)}:${JSON.stringify(answers)}`;
    if (written.current.wm === mark) return;
    written.current.wm = mark;
    service.update(roomId, { wm: { ...game.wm, answers } }).catch(() => { written.current.wm = ''; });
  }, [teacher, punker, game, actions, roomId, service]);
  const picks = useMemo(() => (teacher && punker ? worldPicks(game, actions) : {}), [teacher, punker, game, actions]);
  const joint = useMemo(() => (teacher && punker ? jointVote(game, actions) : ''), [teacher, punker, game, actions]);
  useEffect(() => {
    if (!teacher || !punker || game?.phase !== 'end') return;
    const fate = fateCount(game, actions);
    if (fate.jah === game.fate.jah && fate.ei === game.fate.ei) return;
    service.update(roomId, { fate }).catch(() => {});
  }, [teacher, punker, game, actions, roomId, service]);

  const startTimer = (ms) => timer?.actions?.start?.(ms, TIMER_LABEL);
  const stopTimer = () => { if (timer?.active && timer.countdown?.label === TIMER_LABEL) timer.actions?.stop?.(); };
  // Punker: the speech of `who` (60 s in round 1, 45 s later, the outside world 30 s; Maffia: rollimang.js)
  const speechMs = (who) => (punker ? punkerSpeakMs(game, who) : speakMs(game, who));
  // the room timer of this game: its end is used for ONE automatic step (`used` = its updatedAt), and a click that moves
  // the game on uses it up too — so a late snapshot of an old, ended timer never moves the game twice
  const ours = timer?.countdown?.label === TIMER_LABEL ? timer.countdown : null;
  const [spent, setSpent] = useState(0);
  const spendTimer = () => { if (ours) setSpent(ours.updatedAt); };
  const expired = Boolean(ours && timer?.expired && ours.updatedAt !== spent);

  const uids = playerUids.join('|');
  const actionsApi = {
    // deal the roles and begin with the first night
    start: ({ plan, rules = DEFAULT_RULES, manual = {}, scenarioId = DEFAULT_SCENARIO, world = '', bunker = '', deck: cardDeck = 'tavaline' } = {}) => {
      const players = uids.split('|').filter(Boolean);
      if (scenarioId === PUNKER_ID) {
        const problem = punkerError(players.length);
        if (problem) { setError(problem); return Promise.resolve(false); }
        const setting = pickSetting({ world, bunker, deck: cardDeck });
        const dealt = dealCards(players, Math.random, setting.deck);
        const next = startPunker({ roomId, teacherUid: uid, playerUids: players, ...setting, gameNo: (game?.game || 0) + 1 });
        written.current = {};
        return run(async () => {
          await service.start(roomId, { game: next, roles: Object.fromEntries(players.map((item) => [item, 'punker'])), cards: dealt, user });
          startTimer(OPEN_MS);
        }, 'Mängu ei saanud alustada.');
      }
      const deck = plan || defaultPlan(players.length);
      const problem = planError(deck, players.length);
      if (problem) { setError(problem); return Promise.resolve(false); }
      const dealt = dealRoles(players, deck, { manual });
      const next = startGame({ roomId, teacherUid: uid, scenario: scenarioId, playerUids: players, roles: dealt, rules, gameNo: (game?.game || 0) + 1 });
      setOverride('');
      written.current = {};
      return run(() => service.start(roomId, { game: next, roles: dealt, user }), 'Mängu ei saanud alustada.');
    },
    morning: (storyId = '') => run(async () => {
      const story = pickStory(scenario, night.victim ? 'victim' : night.saved ? 'saved' : 'quiet', storyId);
      const patch = toMorning(game, roles, night, story?.id || '');
      await service.update(roomId, patch);
      await service.updateKey(roomId, { lastHeal: night.heal });
      const doctor = night.actors.find((item) => roles[item] === 'arst');
      if (doctor) await service.updateRole(roomId, doctor, { lastHeal: night.heal });
      setOverride('');
      stopTimer();
    }, 'Hommikut ei saanud alustada.'),
    day: () => run(async () => {
      const patch = toDay(game);
      await service.update(roomId, patch);
      if (patch.queue.length) startTimer(speakMs(game, patch.queue[0]));
    }, 'Päeva ei saanud alustada.'),
    next: () => run(async () => {
      spendTimer();
      const patch = nextSpeaker(game);
      await service.update(roomId, patch);
      const who = game.queue[patch.speaker];
      if (who) startTimer(speechMs(who)); else stopTimer();
    }, 'Järgmist kõnelejat ei saanud valida.'),
    vote: () => run(async () => { await service.update(roomId, toVote()); stopTimer(); }, 'Hääletust ei saanud alustada.'),
    closeVote: () => run(async () => {
      spendTimer();
      const patch = punker ? closePunkerVote(game, cards, votes, joint) : closeVote(game, roles, votes);
      await service.update(roomId, patch);
      if (!punker) return;
      if (patch.phase === 'revote') startTimer(REVOTE_MS); else stopTimer();
    }, 'Hääletust ei saanud lõpetada.'),
    // Punker
    speak: () => run(async () => {
      spendTimer();
      const patch = toSpeak(game, cards);
      await service.update(roomId, patch);
      if (patch.queue.length) startTimer(speechMs(patch.queue[0]));
    }, 'Kõnet ei saanud alustada.'),
    talk: () => run(async () => { spendTimer(); await service.update(roomId, toTalk()); startTimer(TALK_MS); }, 'Arutelu ei saanud alustada.'),
    punkerVote: () => run(async () => { spendTimer(); await service.update(roomId, toPunkerVote()); startTimer(VOTE_MS); }, 'Hääletust ei saanud alustada.'),
    nextRound: () => run(async () => { await service.update(roomId, nextPunkerRound(game)); startTimer(OPEN_MS); }, 'Uut vooru ei saanud alustada.'),
    // „+30 s” for the running step (the speaker, „Arutelu”, „Ava kaart”, the vote, a world move)
    more: () => (ours ? startTimer((timer.remainingMs || 0) + EXTRA_MS) : startTimer(EXTRA_MS)),
    setAuto: (on) => { saveAuto(on); setAutoState(Boolean(on)); },
    endPunker: () => run(async () => { await service.update(roomId, endPunker(game, cards)); stopTimer(); }, 'Mängu ei saanud lõpetada.'),
    event: (id) => run(() => service.update(roomId, sendEvent(game, id)), 'Sündmust ei saanud saata.'),
    news: () => startTimer(JOURNALIST_MS),
    // „Välismaailma käigud” (teacher): start a pick on everyone's screen, its steps, close it
    worldMove: (pick) => run(async () => {
      // the phase's time left waits while the move runs, and comes back when it is over (see the effect below)
      if (!paused.current) paused.current = { mark: phaseMark(game), ms: ours && !wmHolds(game) ? Math.max(15_000, timer.remainingMs || 0) : 0 };
      spendTimer();
      await service.update(roomId, startWorldMove(game, pick));
      const ms = worldMoveOf(pick.kind)?.ms;
      if (ms) startTimer(ms);
    }, 'Käiku ei saanud käivitada.'),
    knockVote: () => run(async () => { spendTimer(); await service.update(roomId, wmStep(game, 'vote')); stopTimer(); }, 'Hääletust ei saanud alustada.'),
    closeKnock: () => run(() => { spendTimer(); return service.update(roomId, closeKnock(game)); }, 'Hääletust ei saanud lõpetada.'),
    swapOut: (outUid) => run(() => { spendTimer(); return service.update(roomId, swapOut(game, cards, outUid)); }, 'Vahetust ei saanud teha.'),
    sabotage: (solved) => run(async () => { spendTimer(); await service.update(roomId, sabotageResult(game, solved)); stopTimer(); }, 'Tulemust ei saanud salvestada.'),
    breakCard: (uid, kind) => run(() => { spendTimer(); return service.update(roomId, breakCard(game, uid, kind)); }, 'Kaarti ei saanud märkida.'),
    revealFake: () => run(() => { spendTimer(); return service.update(roomId, wmStep(game, 'reveal')); }, 'Ei saanud avada.'),
    closeWorldMove: () => run(async () => { spendTimer(); await service.update(roomId, closeWorldMove()); }, 'Käiku ei saanud lõpetada.'),
    night: () => run(async () => { await service.update(roomId, toNight(game)); stopTimer(); }, 'Ööd ei saanud alustada.'),
    showRules: (show) => run(() => service.update(roomId, { showRules: Boolean(show) }), 'Reegleid ei saanud näidata.'),
    note: (kind, text) => run(() => service.updateKey(roomId, { notes: addNote(key?.notes || [], { kind, text, round: game?.round || 0 }) }), 'Märget ei saanud salvestada.'),
    shareReview: () => run(() => service.update(roomId, { review: key?.notes || [] }), 'Märkmeid ei saanud näidata.'),
    close: () => run(async () => { await service.close(roomId); stopTimer(); }, 'Mängu ei saanud sulgeda.'),
    setOverride,
    // a player's move (night or vote)
    act: (target, text = '') => run(() => service.act(roomId, { uid, game: game.game, round: game.round, phase: game.phase, target, ...(text ? { text } : {}) }), 'Valikut ei saanud saata.'),
    // Punker: open a card (in „Ava kaart”, or the bonus while speaking/talking) and the outside world's final vote
    open: (kind) => run(() => service.act(roomId, { uid, game: game.game, round: game.round, phase: game.phase === 'open' ? 'open' : 'bonus', target: kind }), 'Kaarti ei saanud avada.'),
    // Punker, a player who is out: his world move of this round; „Ühine hääl” in the vote
    worldPick: ({ kind, who = '', item = '' }) => run(() => service.act(roomId, { uid, game: game.game, round: game.round, phase: 'world', target: kind, who, item }), 'Käiku ei saanud saata.'),
    joint: (target) => run(() => service.act(roomId, { uid, game: game.game, round: game.round, phase: 'joint', target, item: game.phase }), 'Häält ei saanud saata.'),
    // a bunker player's answer to the running world move
    reply: (answer) => run(() => service.reply(roomId, { uid, id: wmReplyId(game.wm), answer }), 'Vastust ei saanud saata.'),
    fate: (answer) => run(() => service.act(roomId, { uid, game: game.game, round: game.round, phase: 'fate', target: answer }), 'Häält ei saanud saata.'),
  };

  // --- Punker „⚡ Automaatne” (teacher; punkerTempo.js autoStep): the next speaker, „Arutelu”, „Hääletus”, the close ---
  useEffect(() => { latest.current = actionsApi; });
  const voted = teacher && punker && game && voteOpen(game) ? Object.keys(votes).length : 0;
  const plan = teacher && punker && auto && !busy ? autoStep(game, { expired, voted }) : { step: '', delay: 0 };
  const planMark = plan.step && game ? `${game.game}:${phaseMark(game)}:${wmReplyId(game.wm)}:${plan.step}:${expired ? ours.updatedAt : voted}` : '';
  useEffect(() => {
    if (!planMark || written.current.auto === planMark) return undefined;
    const go = () => {
      if (written.current.auto === planMark) return;
      written.current.auto = planMark;
      const act = latest.current;
      ({ speak: act.speak, next: act.next, talk: act.talk, vote: act.punkerVote, close: act.closeVote, closeWm: act.closeWorldMove, knockVote: act.knockVote })[plan.step]?.();
    };
    if (!plan.delay) { go(); return undefined; }
    const id = globalThis.setTimeout(go, plan.delay);
    return () => globalThis.clearTimeout(id);
  }, [planMark]); // eslint-disable-line react-hooks/exhaustive-deps
  // a world move is over (closed or finished): the phase's paused time comes back (the same phase and speaker), or the
  // move's own timer stops — its end must not move the round on
  useEffect(() => {
    const saved = paused.current;
    if (!teacher || !punker || !saved || !game || wmHolds(game) || busy) return;
    paused.current = null;
    if (saved.mark !== phaseMark(game)) return;
    spendTimer();
    if (saved.ms && wmCanStart(game)) startTimer(saved.ms); else stopTimer();
  });

  const mine = myRole && game && myRole.game === game.game ? myRole : null;
  const myMove = myAction && game && myAction.game === game.game && myAction.round === game.round && myAction.phase === game.phase ? myAction.target : '';
  const myText = myMove ? myAction.text : '';
  const myFate = myAction && game && myAction.game === game.game && myAction.phase === 'fate' ? myAction.target : '';
  const thisRound = myAction && game && myAction.game === game.game && myAction.round === game.round;
  const myPick = thisRound && myAction.phase === 'world' ? { kind: myAction.target, who: myAction.who, item: myAction.item } : null;
  const myJoint = thisRound && myAction.phase === 'joint' && myAction.item === game.phase ? myAction.target : '';
  const myReply = myAction?.reply && game?.wm && myAction.reply.id === wmReplyId(game.wm) ? myAction.reply.answer : '';
  return {
    game, scenario, roles, cards, auto, autoPlan: plan.step, myCards: mine?.cards || {}, myText, myFate, myPick, myJoint, myReply, picks, joint, night, votes, notes: key?.notes || [], checks: key?.checks || [], myRole: mine, myMove, override,
    error, busy, actions: actionsApi, clearError: () => setError(''),
  };
}
