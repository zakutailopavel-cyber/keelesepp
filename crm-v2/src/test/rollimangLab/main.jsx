/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import Rollimang from '../../features/live-classroom/rollimang/Rollimang.jsx';
import { useRollimang } from '../../features/live-classroom/rollimang/useRollimang.js';
import { memoryGameService } from '../../features/live-classroom/rollimang/memoryGameService.js';
import { startGame } from '../../features/live-classroom/rollimang/rollimang.js';
import { startPunker } from '../../features/live-classroom/rollimang/punker.js';
import '../../styles/index.css';

// „Rollimäng” outside the app (vite dev only): a FAKE in-memory game, no sign-in, no Firebase. For screenshots:
//   /rollimang-lab.html?view=setup | night | morning | day | vote | end      the teacher's screen
//   /rollimang-lab.html?view=card | snight | sday | svote | ghost | send      a student's screen (open on a phone)
//   Punker: ?view=psetup | popen | pspeak | pvote | pend (teacher) · pcards | psvote | pworld | psend (student)
//   „Välismaailma käigud” (6 players, Dima and Mart out): ?view=pwpick | pwsab | pwknock (teacher) · pwphone | pwacc | pwbribe (student)
const view = new URLSearchParams(globalThis.location.search).get('view') || 'night';
const six = view.startsWith('pw');
const MEMBERS = [['u1', 'Anna'], ['u2', 'Boris'], ['u3', 'Kati'], ['u4', 'Dima'], ...(six ? [['u5', 'Eva'], ['u6', 'Mart']] : [])].map(([studentUid, studentName]) => ({ studentUid, studentName, studentId: studentUid }));
const room = { title: 'TNMT', members: MEMBERS, memberUids: MEMBERS.map((member) => member.studentUid) };
const ROLES = { u1: 'maffia', u2: 'komissar', u3: 'arst', u4: 'linlane' };
const service = memoryGameService();
const R = 'lab';
const P = room.memberUids;
const notes = [
  { id: 'n1', kind: 'hea', text: '„Pole välistatud, et Anna…”', round: 2 },
  { id: 'n2', kind: 'viga', text: '„ta olevad” → olevat', round: 2 },
  { id: 'n3', kind: 'viga', text: '„käisin Tartu” → Tartus', round: 2 },
];
const timer = { actions: { start() {}, stop() {} }, active: true, remainingMs: 42_000, countdown: { label: 'Rollimäng' } };

// the mockup's cards: Anna nurse 52, Boris IT astma …, Kati fishing seeds, Dima actor
const PK_CARDS = {
  u1: { amet: 'amet-ode', vanus: 'vanus-52', tervis: 'tervis-terve', hobi: 'hobi-male', pagas: 'pagas-kass', fakt: 'fakt-rotid' },
  u2: { amet: 'amet-it', vanus: 'vanus-29', tervis: 'tervis-astma', hobi: 'hobi-kitarr', pagas: 'pagas-paneel', fakt: 'fakt-pimedus' },
  u3: { amet: 'amet-jurist', vanus: 'vanus-33', tervis: 'tervis-unetus', hobi: 'hobi-kala', pagas: 'pagas-seemned', fakt: 'fakt-liha' },
  u4: { amet: 'amet-naitleja', vanus: 'vanus-24', tervis: 'tervis-selg', hobi: 'hobi-mangud', pagas: 'pagas-arvuti', fakt: 'fakt-ujumine' },
  u5: { amet: 'amet-elektrik', vanus: 'vanus-38', tervis: 'tervis-vorm', hobi: 'hobi-aed', pagas: 'pagas-toorist', fakt: 'fakt-keeled' },
  u6: { amet: 'amet-blogija', vanus: 'vanus-19', tervis: 'tervis-nohu', hobi: 'hobi-jooga', pagas: 'pagas-kaardid', fakt: 'fakt-valetab' },
};
function seedWorld() {
  const game = startPunker({ roomId: R, teacherUid: 't', playerUids: P, world: 'meri', bunker: 'nomme' });
  service.start(R, { game, roles: Object.fromEntries(P.map((uid) => [uid, 'punker'])), cards: PK_CARDS, user: { uid: 't' } });
  const opened = { u1: { amet: 'amet-ode', vanus: 'vanus-52' }, u2: { amet: 'amet-it', pagas: 'pagas-paneel' }, u3: { amet: 'amet-jurist', hobi: 'hobi-kala' }, u5: { amet: 'amet-elektrik', tervis: 'tervis-vorm' }, u4: PK_CARDS.u4, u6: PK_CARDS.u6 };
  service.update(R, { round: 2, phase: 'talk', alive: ['u1', 'u2', 'u3', 'u5'], opened, turn: { u1: 2, u2: 2, u3: 2, u5: 2 }, queue: ['u2', 'u3', 'u5', 'u1', 'u4', 'u6'], speaker: 6 });
  const id = (kind, by) => `1-2-${by}-${kind}`;
  if (view === 'pwpick' || view === 'pwphone') {
    service.act(R, { uid: 'u4', game: 1, round: 2, phase: 'world', target: 'kuulujutt', who: 'u2' });
    if (view === 'pwpick') service.act(R, { uid: 'u6', game: 1, round: 2, phase: 'world', target: 'sabotaaz', item: 'sool' });
  }
  if (view === 'pwsab') service.update(R, { wm: { id: id('sabotaaz', 'u6'), kind: 'sabotaaz', by: 'u6', item: 'sool', round: 2, step: 'run', answers: {} }, wmUsed: { u6: 2 }, sabotaged: ['u6'], broken: { u5: { amet: true } } });
  if (view === 'pwknock') {
    service.update(R, { wm: { id: id('koputus', 'u4'), kind: 'koputus', by: 'u4', round: 2, step: 'vote', answers: { u1: 'jah', u2: 'ei', u3: 'jah' } }, wmUsed: { u4: 2 } });
    service.act(R, { uid: 'u6', game: 1, round: 2, phase: 'world', target: 'valeuudis' });
  }
  if (view === 'pwacc') service.update(R, { wm: { id: id('kuulujutt', 'u4'), kind: 'kuulujutt', by: 'u4', who: 'u2', round: 2, step: 'run', answers: {} }, wmUsed: { u4: 2 } });
  if (view === 'pwbribe') service.update(R, { wm: { id: id('altkaemaks', 'u6'), kind: 'altkaemaks', by: 'u6', who: 'u2', round: 2, step: 'run', answers: {} }, wmUsed: { u6: 2 } });
}
function seedPunker() {
  const game = startPunker({ roomId: R, teacherUid: 't', playerUids: P, world: 'meri', bunker: 'nomme' });
  service.start(R, { game, roles: Object.fromEntries(P.map((uid) => [uid, 'punker'])), cards: PK_CARDS, user: { uid: 't' } });
  const opened = { u1: { amet: 'amet-ode', vanus: 'vanus-52' }, u2: { amet: 'amet-it', tervis: 'tervis-astma' }, u3: { hobi: 'hobi-kala', pagas: 'pagas-seemned' }, u4: PK_CARDS.u4 };
  const mid = { round: 2, alive: ['u1', 'u2', 'u3'], opened, turn: { u1: 2, u2: 2, u3: 2 }, queue: ['u2', 'u3', 'u1', 'u4'], speaker: 0 };
  if (view === 'popen') service.update(R, { ...mid, phase: 'open', turn: { u1: 2 }, opened: { ...opened, u2: { amet: 'amet-it' }, u3: { hobi: 'hobi-kala' } } });
  if (['pspeak', 'pcards', 'pworld'].includes(view)) service.update(R, { ...mid, phase: 'speak', event: { id: 'generaator', round: 2 } });
  if (['pvote', 'psvote'].includes(view)) {
    service.update(R, { ...mid, phase: 'vote', voted: 2 });
    service.act(R, { uid: 'u2', game: 1, round: 2, phase: 'vote', target: 'u3', text: 'Ma hääletan Kati vastu, sest ta ei oska ravida.' });
    service.act(R, { uid: 'u1', game: 1, round: 2, phase: 'vote', target: 'u3' });
  }
  if (['pend', 'psend'].includes(view)) service.update(R, { ...mid, alive: ['u1', 'u2'], phase: 'end', opened: PK_CARDS, fate: { jah: 1, ei: 1 } });
  service.updateKey(R, { notes: [{ id: 'p1', kind: 'hea', text: '„Kuna ma oskan …, siis …”', round: 2 }, { id: 'p2', kind: 'viga', text: '∗ma olen kasulik punkris → punkrile', round: 2 }] });
}

function seed() {
  if (view === 'setup' || view === 'psetup') return;
  if (six) { seedWorld(); return; }
  if (view.startsWith('p')) { seedPunker(); return; }
  const game = startGame({ roomId: R, teacherUid: 't', playerUids: P, roles: ROLES, rules: {} });
  service.start(R, { game, roles: ROLES, user: { uid: 't' } });
  const out = { round: 2, alive: ['u1', 'u2', 'u3'], revealed: { u4: 'linlane' } };
  const move = (uid, target, phase = 'night', round = 2) => service.act(R, { uid, game: 1, round, phase, target });
  if (['night', 'card', 'snight', 'ghost'].includes(view)) {
    service.update(R, { ...out, phase: 'night' });
    move('u1', 'u3'); move('u3', 'u3'); move('u2', 'u1');
    service.updateRole(R, 'u2', { checks: [{ uid: 'u1', maffia: true, round: 2 }] });
    if (view === 'card') { service.update(R, { round: 1, alive: P, revealed: {} }); service.docs.delete(`liveGames/${R}/actions/u1`); }
  }
  if (['morning', 'day', 'sday'].includes(view)) {
    service.update(R, { ...out, phase: view === 'morning' ? 'morning' : 'day', morning: { storyId: 'balti', kind: 'saved', nameUid: 'u3' }, queue: ['u2', 'u3', 'u1', 'u4'], speaker: 0 });
    service.updateKey(R, { notes });
  }
  if (['vote', 'svote'].includes(view)) {
    service.update(R, { ...out, phase: 'vote', votes: { u2: 'u1', u3: 'u1', u1: 'u3' }, voted: 3, tally: { u1: 2, u3: 1, u2: 0 }, result: { outUid: 'u1', role: 'maffia', tie: false, revote: false } });
    move('u2', 'u1', 'vote'); move('u3', 'u1', 'vote'); move('u1', 'u3', 'vote');
    service.updateKey(R, { notes });
  }
  if (['end', 'send'].includes(view)) {
    service.update(R, { ...out, alive: ['u2', 'u3'], phase: 'end', winner: 'linn', revealed: ROLES, review: view === 'send' ? notes : [] });
    service.updateKey(R, { notes });
  }
}
seed();

const studentUid = { card: 'u1', snight: 'u1', sday: 'u2', svote: 'u2', ghost: 'u4', send: 'u3', pcards: 'u2', psvote: 'u2', pworld: 'u4', psend: 'u3', pwphone: 'u4', pwacc: 'u2', pwbribe: 'u2' }[view];
function Lab() {
  const uid = studentUid || 't';
  const user = { uid, displayName: uid };
  const rm = useRollimang({ roomId: R, user, teacher: !studentUid, playerUids: P, timer, service });
  return <div style={{ position: 'relative', height: '100vh' }}><Rollimang rm={rm} teacher={!studentUid} user={user} room={room} timer={timer} onHide={() => {}} /></div>;
}
createRoot(document.getElementById('root')).render(<Lab />);
