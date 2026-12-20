/* global URLSearchParams */
import { createRoot } from 'react-dom/client';
import Rollimang from '../../features/live-classroom/rollimang/Rollimang.jsx';
import { useRollimang } from '../../features/live-classroom/rollimang/useRollimang.js';
import { memoryGameService } from '../../features/live-classroom/rollimang/memoryGameService.js';
import { startGame } from '../../features/live-classroom/rollimang/rollimang.js';
import '../../styles/index.css';

// „Rollimäng” outside the app (vite dev only): a FAKE in-memory game, no sign-in, no Firebase. For screenshots:
//   /rollimang-lab.html?view=setup | night | morning | day | vote | end      the teacher's screen
//   /rollimang-lab.html?view=card | snight | sday | svote | ghost | send      a student's screen (open on a phone)
const view = new URLSearchParams(globalThis.location.search).get('view') || 'night';
const MEMBERS = [['u1', 'Anna'], ['u2', 'Boris'], ['u3', 'Kati'], ['u4', 'Dima']].map(([studentUid, studentName]) => ({ studentUid, studentName, studentId: studentUid }));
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

function seed() {
  if (view === 'setup') return;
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

const studentUid = { card: 'u1', snight: 'u1', sday: 'u2', svote: 'u2', ghost: 'u4', send: 'u3' }[view];
function Lab() {
  const uid = studentUid || 't';
  const user = { uid, displayName: uid };
  const rm = useRollimang({ roomId: R, user, teacher: !studentUid, playerUids: P, timer, service });
  return <div style={{ position: 'relative', height: '100vh' }}><Rollimang rm={rm} teacher={!studentUid} user={user} room={room} timer={timer} onHide={() => {}} /></div>;
}
createRoot(document.getElementById('root')).render(<Lab />);
