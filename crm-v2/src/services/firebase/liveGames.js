import { collection, doc, onSnapshot, serverTimestamp, setDoc, updateDoc, writeBatch } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { closeGame, normalizeAction, normalizeGame, normalizeKey, normalizeRole } from '../../features/live-classroom/rollimang/rollimang.js';

// „Rollimäng” (Maffia) of a group room — docs/ROLLIMANG.md, features/live-classroom/rollimang/rollimang.js.
// `liveGames/{roomId}` public (the room's teacher + the players read it, only the teacher writes); roles/{uid} (that
// player + the teacher), actions/{uid} (the player writes his move, the teacher reads), key/state (teacher only).
// A student's client never subscribes to a collection here: only the public doc, his own role and his own move.
const gameRef = (db, roomId) => doc(db, 'liveGames', roomId);
const off = () => {};

export const liveGamesService = {
  subscribe(roomId, onChange, onError) {
    if (!roomId) { onChange(null); return off; }
    const { db } = requireFirebaseClient();
    return onSnapshot(gameRef(db, roomId), (snap) => onChange(snap.exists() ? normalizeGame(snap.data()) : null), onError);
  },
  subscribeMyRole(roomId, uid, onChange, onError) {
    const { db } = requireFirebaseClient();
    return onSnapshot(doc(gameRef(db, roomId), 'roles', uid), (snap) => onChange(snap.exists() ? normalizeRole(snap.data()) : null), onError);
  },
  subscribeMyAction(roomId, uid, onChange, onError) {
    const { db } = requireFirebaseClient();
    return onSnapshot(doc(gameRef(db, roomId), 'actions', uid), (snap) => onChange(snap.exists() ? normalizeAction(snap.id, snap.data()) : null), onError);
  },
  // the teacher only (rules: the game's teacherUid)
  subscribeActions(roomId, onChange, onError) {
    const { db } = requireFirebaseClient();
    return onSnapshot(collection(gameRef(db, roomId), 'actions'), (snap) => onChange(snap.docs.map((item) => normalizeAction(item.id, item.data()))), onError);
  },
  subscribeKey(roomId, onChange, onError) {
    const { db } = requireFirebaseClient();
    return onSnapshot(doc(gameRef(db, roomId), 'key', 'state'), (snap) => onChange(snap.exists() ? normalizeKey(snap.data()) : null), onError);
  },

  // a new game: the public doc, the teacher's key and every player's role in one batch
  async start(roomId, { game, roles, user, cards = null }) {
    const { db } = requireFirebaseClient();
    const reference = gameRef(db, roomId);
    const batch = writeBatch(db);
    batch.set(reference, { ...game, updatedAt: serverTimestamp() });
    batch.set(doc(reference, 'key', 'state'), { teacherUid: user.uid, game: game.game, roles, lastHeal: '', notes: [], ...(cards ? { cards } : {}) });
    const maffia = Object.keys(roles).filter((uid) => roles[uid] === 'maffia');
    Object.entries(roles).forEach(([uid, role]) => {
      batch.set(doc(reference, 'roles', uid), {
        teacherUid: user.uid, uid, game: game.game, role, mates: role === 'maffia' ? maffia.filter((item) => item !== uid) : [], pack: {}, checks: [], lastHeal: '', ...(cards ? { cards: cards[uid] || {} } : {}),
      });
    });
    await batch.commit();
  },
  // the teacher moves the game (a patch of the public doc)
  async update(roomId, patch) {
    const { db } = requireFirebaseClient();
    await updateDoc(gameRef(db, roomId), { ...patch, updatedAt: serverTimestamp() });
  },
  async updateKey(roomId, patch) {
    const { db } = requireFirebaseClient();
    await updateDoc(doc(gameRef(db, roomId), 'key', 'state'), patch);
  },
  async updateRole(roomId, uid, patch) {
    const { db } = requireFirebaseClient();
    await updateDoc(doc(gameRef(db, roomId), 'roles', uid), patch);
  },
  // a player's move: Maffia's night move or vote; Punker's open card, vote (+ an optional sentence) or final vote
  // (+ Punker's world move: `who` = a bunker player, `item` = the sabotage / the joint vote's phase)
  async act(roomId, { uid, game, round, phase, target, text = '', who = '', item = '' }) {
    const { db } = requireFirebaseClient();
    await setDoc(doc(gameRef(db, roomId), 'actions', uid), {
      uid, game, round, phase, target, ...(text ? { text: String(text).slice(0, 200) } : {}), ...(who ? { who } : {}), ...(item ? { item } : {}), at: serverTimestamp(),
    });
  },
  // Punker: a bunker player's answer to the running world move, MERGED into his own move doc (his vote stays)
  async reply(roomId, { uid, id, answer }) {
    const { db } = requireFirebaseClient();
    await setDoc(doc(gameRef(db, roomId), 'actions', uid), { uid, reply: { id, answer } }, { merge: true });
  },
  async close(roomId) {
    const { db } = requireFirebaseClient();
    await updateDoc(gameRef(db, roomId), { ...closeGame(), updatedAt: serverTimestamp() });
  },
};
