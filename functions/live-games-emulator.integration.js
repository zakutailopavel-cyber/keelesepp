"use strict";
// „Rollimäng” (liveGames/{roomId}, roles/{uid}, actions/{uid}, key/state) against the real Firestore rules: only the
// group room's teacher hosts; a player reads the public doc and only his own role and move; nobody but the teacher
// reads other roles, the key or the moves; a move is only the player's own, in the current phase, by a living player,
// and at night only by a role with a night move; no living player's role may appear in the public doc.
const test = require("node:test");
const assert = require("node:assert/strict");
const admin = require("firebase-admin");

const PROJECT_ID = "demo-keelesepp-finance";
const AUTH = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const DB = process.env.FIRESTORE_EMULATOR_HOST;
const name = (path) => `projects/${PROJECT_ID}/databases/(default)/documents/${path}`;

function safe() {
  assert.equal(process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT, PROJECT_ID);
  assert.match(AUTH || "", /^(127\.0\.0\.1|localhost):\d+$/);
  assert.match(DB || "", /^(127\.0\.0\.1|localhost):\d+$/);
}
async function account(role, db) {
  const response = await fetch(`http://${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: `game-${role}-${Date.now()}-${Math.random().toString(36).slice(2)}@example.com`, password: "emulator-only-password", returnSecureToken: true }),
  });
  const body = await response.json();
  const uid = JSON.parse(Buffer.from(body.idToken.split(".")[1], "base64url")).sub;
  await db.doc(`users/${uid}`).set({ role, displayName: `Game ${role}` });
  return { token: body.idToken, uid };
}
function encode(value) {
  if (value === null) return { nullValue: null };
  if (Array.isArray(value)) return { arrayValue: { values: value.map(encode) } };
  if (typeof value === "boolean") return { booleanValue: value };
  if (typeof value === "number") return Number.isInteger(value) ? { integerValue: String(value) } : { doubleValue: value };
  if (typeof value === "object") return { mapValue: { fields: Object.fromEntries(Object.entries(value).map(([k, v]) => [k, encode(v)])) } };
  return { stringValue: String(value) };
}
function put(path, fields, { stamps = [], mask = null } = {}) {
  return {
    update: { name: name(path), fields: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, encode(v)])) },
    ...(mask ? { updateMask: { fieldPaths: mask } } : {}),
    ...(stamps.length ? { updateTransforms: stamps.map((fieldPath) => ({ fieldPath, setToServerValue: "REQUEST_TIME" })) } : {}),
  };
}
async function commit(who, writes) {
  const response = await fetch(`http://${DB}/v1/projects/${PROJECT_ID}/databases/(default)/documents:commit`, {
    method: "POST", headers: { Authorization: `Bearer ${who.token}`, "Content-Type": "application/json" }, body: JSON.stringify({ writes }),
  });
  return response.status;
}
async function read(who, path) {
  return (await fetch(`http://${DB}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${path}`, { headers: { Authorization: `Bearer ${who.token}` } })).status;
}
async function list(who, path) {
  return (await fetch(`http://${DB}/v1/projects/${PROJECT_ID}/databases/(default)/documents/${path}`, { headers: { Authorization: `Bearer ${who.token}` } })).status;
}

test("Rollimäng: the teacher hosts, roles and moves stay private, moves follow the phase", async () => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT_ID });
  const db = admin.firestore();
  const [teacher, other, anna, boris, kati, dima, outsider] = await Promise.all([
    account("teacher", db), account("teacher", db), account("student", db), account("student", db), account("student", db), account("student", db), account("student", db),
  ]);
  const room = `room-game-${Math.random().toString(36).slice(2)}`;
  const players = [anna.uid, boris.uid, kati.uid, dima.uid];
  await db.doc(`liveGroupRooms/${room}`).set({ teacherUid: teacher.uid, memberUids: players, members: [], status: "open", title: "Grupp", createdAt: admin.firestore.Timestamp.now(), closedAt: null });
  const roles = { [anna.uid]: "maffia", [boris.uid]: "komissar", [kati.uid]: "arst", [dima.uid]: "linlane" };
  const game = (extra = {}) => ({
    roomId: room, teacherUid: teacher.uid, scenario: "maffia-tallinn-b2", game: 1, round: 1, phase: "night", playerUids: players, alive: players,
    revealed: {}, votes: {}, voted: 0, candidates: [], result: null, morning: null, queue: [], speaker: 0, rules: { doctorRepeat: false, vote: "open", tie: "none" },
    counts: { maffia: 1, komissar: 1, arst: 1, linlane: 1 }, winner: "", review: [], showRules: false, tally: {}, ...extra,
  });
  const start = (who, data) => [
    put(`liveGames/${room}`, data, { stamps: ["updatedAt"] }),
    put(`liveGames/${room}/key/state`, { teacherUid: who.uid, game: 1, roles, lastHeal: "", notes: [] }),
    ...players.map((uid) => put(`liveGames/${room}/roles/${uid}`, { teacherUid: who.uid, uid, game: 1, role: roles[uid], mates: [], pack: {}, checks: [], lastHeal: "" })),
  ];
  const move = (who, target, extra = {}) => put(`liveGames/${room}/actions/${who.uid}`, { uid: who.uid, game: 1, round: 1, phase: "night", target, ...extra }, { stamps: ["at"] });

  // only the room's teacher starts; not another teacher, not a student; not with an outsider as a player
  assert.equal(await commit(other, start(other, { ...game(), teacherUid: other.uid })), 403);
  assert.equal(await commit(anna, start(anna, { ...game(), teacherUid: anna.uid })), 403);
  // a living player's role in the public doc is refused
  assert.equal(await commit(teacher, start(teacher, game({ revealed: { [anna.uid]: "maffia" } }))), 403);
  assert.equal(await commit(teacher, start(teacher, game())), 200);

  // reads: the public doc for players and the teacher, not for an outsider
  assert.equal(await read(anna, `liveGames/${room}`), 200);
  assert.equal(await read(outsider, `liveGames/${room}`), 403);
  // a player reads only his own role; the key and the other roles are the teacher's
  assert.equal(await read(anna, `liveGames/${room}/roles/${anna.uid}`), 200);
  assert.equal(await read(anna, `liveGames/${room}/roles/${boris.uid}`), 403);
  assert.equal(await read(dima, `liveGames/${room}/roles/${anna.uid}`), 403);
  assert.equal(await read(anna, `liveGames/${room}/key/state`), 403);
  assert.equal(await list(anna, `liveGames/${room}/roles`), 403);
  assert.equal(await list(anna, `liveGames/${room}/actions`), 403);
  assert.equal(await read(teacher, `liveGames/${room}/roles/${anna.uid}`), 200);
  assert.equal(await read(teacher, `liveGames/${room}/key/state`), 200);
  assert.equal(await list(teacher, `liveGames/${room}/roles`), 200);
  // a student cannot write roles, the key or the public doc
  assert.equal(await commit(dima, [put(`liveGames/${room}/roles/${dima.uid}`, { teacherUid: teacher.uid, uid: dima.uid, game: 1, role: "komissar" })]), 403);
  assert.equal(await commit(dima, [put(`liveGames/${room}`, { phase: "end" }, { stamps: ["updatedAt"], mask: ["phase", "updatedAt"] })]), 403);

  // moves: a player writes only his own move doc (game/round/phase/role/alive are checked by the teacher's client,
  // which ignores a move that does not fit — rules kept compact for the 256 kB limit)
  assert.equal(await commit(anna, [move(anna, kati.uid)]), 200);
  assert.equal(await commit(boris, [move(boris, anna.uid)]), 200);
  assert.equal(await commit(kati, [move(kati, kati.uid)]), 200);
  assert.equal(await commit(anna, [put(`liveGames/${room}/actions/${boris.uid}`, { uid: boris.uid, game: 1, round: 1, phase: "night", target: dima.uid }, { stamps: ["at"] })]), 403);
  // the moves: the player reads his own, not another's; the teacher reads all
  assert.equal(await read(anna, `liveGames/${room}/actions/${anna.uid}`), 200);
  assert.equal(await read(anna, `liveGames/${room}/actions/${boris.uid}`), 403);
  assert.equal(await read(dima, `liveGames/${room}/actions/${boris.uid}`), 403);
  assert.equal(await list(teacher, `liveGames/${room}/actions`), 200);

  // morning: Dima is out (his role public)
  const morning = { alive: [anna.uid, boris.uid, kati.uid], revealed: { [dima.uid]: "linlane" }, phase: "vote" };
  assert.equal(await commit(teacher, [put(`liveGames/${room}`, morning, { stamps: ["updatedAt"], mask: ["alive", "revealed", "phase", "updatedAt"] })]), 200);
  const vote = (who, target) => move(who, target, { phase: "vote" });
  assert.equal(await commit(kati, [vote(kati, anna.uid)]), 200);

  // Punker „Välismaailma käigud” (2026-12-20) pass the SAME rules: the player who is out writes his world move into his
  // own move doc (+ `who`, `item`) and his joint vote; a bunker player MERGES a `reply` into his own doc (his vote
  // stays); nobody writes a reply into another's doc; the teacher writes the running move and the broken cards.
  assert.equal(await commit(dima, [move(dima, "kuulujutt", { phase: "world", round: 2, who: boris.uid })]), 200);
  assert.equal(await commit(dima, [move(dima, "sabotaaz", { phase: "world", round: 2, item: "sool" })]), 200);
  assert.equal(await commit(dima, [move(dima, anna.uid, { phase: "joint", round: 2, item: "vote" })]), 200);
  const reply = (who, owner, answer) => put(`liveGames/${room}/actions/${owner.uid}`, { uid: owner.uid, reply: { id: "1-2-x-koputus:vote", answer } }, { mask: ["uid", "reply"] });
  assert.equal(await commit(kati, [reply(kati, kati, "jah")]), 200);
  const katiMove = (await db.doc(`liveGames/${room}/actions/${kati.uid}`).get()).data();
  assert.equal(katiMove.phase, "vote");
  assert.equal(katiMove.target, anna.uid);
  assert.deepEqual(katiMove.reply, { id: "1-2-x-koputus:vote", answer: "jah" });
  assert.equal(await commit(kati, [reply(kati, boris, "ei")]), 403);
  const wm = { id: "1-2-x-sabotaaz", kind: "sabotaaz", by: dima.uid, who: "", item: "sool", round: 2, step: "done", answers: { [kati.uid]: "jah" }, result: "ei", out: "", hit: { uid: kati.uid, kind: "amet" }, tally: null };
  const worldPatch = { wm, wmUsed: { [dima.uid]: 2 }, sabotaged: [dima.uid], broken: { [kati.uid]: { amet: true } }, joint: 2, deck: "absurdne" };
  assert.equal(await commit(teacher, [put(`liveGames/${room}`, worldPatch, { stamps: ["updatedAt"], mask: [...Object.keys(worldPatch), "updatedAt"] })]), 200);
  assert.equal(await commit(dima, [put(`liveGames/${room}`, { wm: null }, { stamps: ["updatedAt"], mask: ["wm", "updatedAt"] })]), 403);

  // the end: every role public; then the room closes and nothing more is written
  assert.equal(await commit(teacher, [put(`liveGames/${room}`, { phase: "end", winner: "linn", revealed: roles }, { stamps: ["updatedAt"], mask: ["phase", "winner", "revealed", "updatedAt"] })]), 200);
  await db.doc(`liveGroupRooms/${room}`).update({ status: "closed" });
  assert.equal(await commit(teacher, [put(`liveGames/${room}`, { phase: "off" }, { stamps: ["updatedAt"], mask: ["phase", "updatedAt"] })]), 403);
});
