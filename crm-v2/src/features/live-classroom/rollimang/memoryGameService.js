// An in-memory stand-in for services/firebase/liveGames.js (tests and the rollimang lab; never used by the app).
// One store can be shared by the teacher's and the students' hooks, like Firestore. Normalizes like the real one.
import { normalizeAction, normalizeGame, normalizeKey, normalizeRole } from './rollimang.js';

export function memoryGameService({ now = () => Date.now() } = {}) {
  const docs = new Map();
  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn());
  const watch = (read, onChange) => { const fn = () => onChange(read()); listeners.add(fn); fn(); return () => listeners.delete(fn); };
  const set = (path, value) => { docs.set(path, value); emit(); };
  const merge = (path, patch) => { if (!docs.has(path)) throw new Error(`missing ${path}`); docs.set(path, { ...docs.get(path), ...patch }); emit(); };
  const base = (roomId) => `liveGames/${roomId}`;
  return {
    docs,
    subscribe: (roomId, onChange) => watch(() => (docs.has(base(roomId)) ? normalizeGame(docs.get(base(roomId))) : null), onChange),
    subscribeMyRole: (roomId, uid, onChange) => watch(() => normalizeRole(docs.get(`${base(roomId)}/roles/${uid}`)), onChange),
    subscribeMyAction: (roomId, uid, onChange) => watch(() => (docs.has(`${base(roomId)}/actions/${uid}`) ? normalizeAction(uid, docs.get(`${base(roomId)}/actions/${uid}`)) : null), onChange),
    subscribeActions: (roomId, onChange) => watch(() => [...docs.entries()].filter(([path]) => path.startsWith(`${base(roomId)}/actions/`)).map(([path, value]) => normalizeAction(path.split('/').pop(), value)), onChange),
    subscribeKey: (roomId, onChange) => watch(() => normalizeKey(docs.get(`${base(roomId)}/key/state`)), onChange),
    async start(roomId, { game, roles, user, cards = null }) {
      docs.set(base(roomId), { ...game });
      docs.set(`${base(roomId)}/key/state`, { teacherUid: user.uid, game: game.game, roles, lastHeal: '', notes: [], checks: [], ...(cards ? { cards } : {}) });
      const maffia = Object.keys(roles).filter((uid) => roles[uid] === 'maffia');
      Object.entries(roles).forEach(([uid, role]) => docs.set(`${base(roomId)}/roles/${uid}`, { uid, game: game.game, role, mates: role === 'maffia' ? maffia.filter((item) => item !== uid) : [], pack: {}, checks: [], lastHeal: '', ...(cards ? { cards: cards[uid] || {} } : {}) }));
      emit();
    },
    async update(roomId, patch) { merge(base(roomId), patch); },
    async updateKey(roomId, patch) { merge(`${base(roomId)}/key/state`, patch); },
    async updateRole(roomId, uid, patch) { merge(`${base(roomId)}/roles/${uid}`, patch); },
    async act(roomId, move) { set(`${base(roomId)}/actions/${move.uid}`, { ...move, at: now() }); },
    async close(roomId) { merge(base(roomId), { phase: 'off', showRules: false }); },
  };
}
