import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { liveGamesService } from '../../../services/firebase/liveGames.js';
import {
  DEFAULT_RULES, JOURNALIST_MS, TIMER_LABEL, addNote, closeVote, currentMoves, dealRoles, defaultPlan, isVote, maffiaOf, nightState,
  nextSpeaker, pickStory, planError, speakMs, startGame, toDay, toMorning, toNight, toVote, voteMirror, voteOpen,
} from './rollimang.js';
import { DEFAULT_SCENARIO, scenarioOf } from './scenarios.js';

const quietly = (start) => { try { return start(); } catch { return () => {}; } };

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

  const startTimer = (ms) => timer?.actions?.start?.(ms, TIMER_LABEL);
  const stopTimer = () => { if (timer?.active && timer.countdown?.label === TIMER_LABEL) timer.actions?.stop?.(); };

  const uids = playerUids.join('|');
  const actionsApi = {
    // deal the roles and begin with the first night
    start: ({ plan, rules = DEFAULT_RULES, manual = {}, scenarioId = DEFAULT_SCENARIO } = {}) => {
      const players = uids.split('|').filter(Boolean);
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
      const patch = nextSpeaker(game);
      await service.update(roomId, patch);
      const who = game.queue[patch.speaker];
      if (who) startTimer(speakMs(game, who)); else stopTimer();
    }, 'Järgmist kõnelejat ei saanud valida.'),
    vote: () => run(async () => { await service.update(roomId, toVote()); stopTimer(); }, 'Hääletust ei saanud alustada.'),
    closeVote: () => run(() => service.update(roomId, closeVote(game, roles, votes)), 'Hääletust ei saanud lõpetada.'),
    news: () => startTimer(JOURNALIST_MS),
    night: () => run(async () => { await service.update(roomId, toNight(game)); stopTimer(); }, 'Ööd ei saanud alustada.'),
    showRules: (show) => run(() => service.update(roomId, { showRules: Boolean(show) }), 'Reegleid ei saanud näidata.'),
    note: (kind, text) => run(() => service.updateKey(roomId, { notes: addNote(key?.notes || [], { kind, text, round: game?.round || 0 }) }), 'Märget ei saanud salvestada.'),
    shareReview: () => run(() => service.update(roomId, { review: key?.notes || [] }), 'Märkmeid ei saanud näidata.'),
    close: () => run(async () => { await service.close(roomId); stopTimer(); }, 'Mängu ei saanud sulgeda.'),
    setOverride,
    // a player's move (night or vote)
    act: (target) => run(() => service.act(roomId, { uid, game: game.game, round: game.round, phase: game.phase, target }), 'Valikut ei saanud saata.'),
  };

  const mine = myRole && game && myRole.game === game.game ? myRole : null;
  const myMove = myAction && game && myAction.game === game.game && myAction.round === game.round && myAction.phase === game.phase ? myAction.target : '';
  return {
    game, scenario, roles, night, votes, notes: key?.notes || [], checks: key?.checks || [], myRole: mine, myMove, override,
    error, busy, actions: actionsApi, clearError: () => setError(''),
  };
}
