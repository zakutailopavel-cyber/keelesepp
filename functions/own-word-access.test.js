"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const rewire = require("rewire");
const { ownWordAccess, liveInvitation, LESSON_WINDOW_MS } = require("./own-word-access");

const NOW = Date.parse("2026-12-12T10:00:00Z");
const ts = (ms) => ({ toMillis: () => ms });

// a tiny in-memory Firestore: doc get, and where(==, array-contains).limit().get()
function fakeDb(initial = {}) {
  const store = new Map(Object.entries(initial));
  const collection = (name) => {
    const filters = [];
    const query = {
      doc: (id) => ({ get: async () => ({ exists: store.has(`${name}/${id}`), data: () => store.get(`${name}/${id}`) }) }),
      where(field, op, value) { filters.push({ field, op, value }); return query; },
      limit() { return query; },
      async get() {
        const docs = [...store.entries()]
          .filter(([path]) => path.startsWith(`${name}/`))
          .filter(([, data]) => filters.every(({ field, op, value }) => (op === "==" ? data[field] === value : (data[field] || []).includes(value))))
          .map(([path, data]) => ({ id: path.split("/")[1], data: () => data }));
        return { docs };
      },
    };
    return query;
  };
  return { store, collection };
}

test("an active account passes with its own quota (as before)", async () => {
  assert.deepEqual(await ownWordAccess({ db: fakeDb(), decoded: { uid: "u1" }, activeProfile: true, nowMs: NOW }), { quotaKey: "u1", via: "account" });
});

test("a link guest with a live grant passes; the quota is per invitation", async () => {
  const db = fakeDb({
    "liveGuestGrants/guest_abcdef1234": { invitationId: "inv1", studentId: "s1", expiresAt: ts(NOW + 3600_000) },
    "liveLessonInvitations/inv1": { status: "accepted", studentUid: "guest_abcdef1234" },
  });
  const access = await ownWordAccess({ db, decoded: { uid: "guest_abcdef1234", liveGuest: true }, activeProfile: false, nowMs: NOW });
  assert.deepEqual(access, { quotaKey: "invite_inv1", via: "guest" });
});

test("a guest is refused without a grant, with an expired grant, or when the lesson is over / taken over", async () => {
  const guest = { uid: "guest_abcdef1234", liveGuest: true };
  assert.equal(await ownWordAccess({ db: fakeDb(), decoded: guest, activeProfile: false, nowMs: NOW }), null);
  const expired = fakeDb({
    "liveGuestGrants/guest_abcdef1234": { invitationId: "inv1", expiresAt: ts(NOW - 1) },
    "liveLessonInvitations/inv1": { status: "accepted", studentUid: "guest_abcdef1234" },
  });
  assert.equal(await ownWordAccess({ db: expired, decoded: guest, activeProfile: false, nowMs: NOW }), null);
  const closed = fakeDb({
    "liveGuestGrants/guest_abcdef1234": { invitationId: "inv1", expiresAt: ts(NOW + 3600_000) },
    "liveLessonInvitations/inv1": { status: "closed", studentUid: "guest_abcdef1234" },
  });
  assert.equal(await ownWordAccess({ db: closed, decoded: guest, activeProfile: false, nowMs: NOW }), null);
  const other = fakeDb({
    "liveGuestGrants/guest_abcdef1234": { invitationId: "inv1", expiresAt: ts(NOW + 3600_000) },
    "liveLessonInvitations/inv1": { status: "accepted", studentUid: "guest_other99999" },
  });
  assert.equal(await ownWordAccess({ db: other, decoded: guest, activeProfile: false, nowMs: NOW }), null);
});

test("a student without an active profile passes only while in a lesson (1:1 or group)", async () => {
  const decoded = { uid: "st1" };
  const inLesson = fakeDb({ "liveLessonInvitations/a": { status: "accepted", studentUid: "st1", createdAtIso: new Date(NOW - 3600_000).toISOString() } });
  assert.deepEqual(await ownWordAccess({ db: inLesson, decoded, activeProfile: false, nowMs: NOW }), { quotaKey: "st1", via: "lesson" });
  const inGroup = fakeDb({ "liveGroupRooms/r": { status: "open", memberUids: ["st1"] } });
  assert.deepEqual(await ownWordAccess({ db: inGroup, decoded, activeProfile: false, nowMs: NOW }), { quotaKey: "st1", via: "group" });
  const old = fakeDb({
    "liveLessonInvitations/a": { status: "accepted", studentUid: "st1", createdAt: ts(NOW - LESSON_WINDOW_MS - 1) },
    "liveLessonInvitations/b": { status: "pending", studentUid: "st1", createdAt: ts(NOW) },
    "liveGroupRooms/r": { status: "closed", memberUids: ["st1"] },
  });
  assert.equal(await ownWordAccess({ db: old, decoded, activeProfile: false, nowMs: NOW }), null);
});

test("liveInvitation: accepted and started within the window", () => {
  assert.equal(liveInvitation({ status: "accepted", createdAt: ts(NOW - 60_000) }, NOW), true);
  assert.equal(liveInvitation({ status: "accepted" }, NOW), false);
  assert.equal(liveInvitation({ status: "cancelled", createdAt: ts(NOW) }, NOW), false);
});

// the bug itself, through languageApi's own guards (index.js)
process.env.FIREBASE_CONFIG = '{"projectId": "test-project"}';
process.env.GCLOUD_PROJECT = "test-project";
const index = rewire("./index.js");

function withServer({ decoded, users = {}, docs = {} }) {
  const db = fakeDb({ ...Object.fromEntries(Object.entries(users).map(([k, v]) => [`users/${k}`, v])), ...docs });
  index.__set__("db", db);
  index.__set__("requireFirebaseUser", async () => decoded);
  return { get: () => "" };
}

test("cause: the old guard (requireActiveUser) refuses a link guest — the card got 403", async () => {
  const req = withServer({ decoded: { uid: "guest_abcdef1234", liveGuest: true } });
  await assert.rejects(index.__get__("requireActiveUser")(req), (error) => error.status === 403);
});

test("fix: /own-word's guard lets the guest in, keeps active accounts, refuses disabled ones and strangers", async () => {
  const guard = index.__get__("requireOwnWordCaller");
  const docs = {
    "liveGuestGrants/guest_abcdef1234": { invitationId: "inv1", expiresAt: ts(Date.now() + 3600_000) },
    "liveLessonInvitations/inv1": { status: "accepted", studentUid: "guest_abcdef1234" },
  };
  let req = withServer({ decoded: { uid: "guest_abcdef1234", liveGuest: true }, docs });
  assert.equal((await guard(req)).quotaKey, "invite_inv1");
  req = withServer({ decoded: { uid: "u1" }, users: { u1: { role: "student" } } });
  assert.equal((await guard(req)).quotaKey, "u1");
  req = withServer({ decoded: { uid: "u2" }, users: { u2: { role: "student", disabled: true } },
    docs: { "liveLessonInvitations/x": { status: "accepted", studentUid: "u2", createdAt: ts(Date.now()) } } });
  await assert.rejects(guard(req), (error) => error.status === 403);
  // registered, not yet approved by the school (isPendingApproval): only while in a lesson
  const pending = { role: "student", approvalStatus: "pending" };
  req = withServer({ decoded: { uid: "u3" }, users: { u3: pending } });
  await assert.rejects(guard(req), (error) => error.status === 403);
  req = withServer({ decoded: { uid: "u3" }, users: { u3: pending },
    docs: { "liveLessonInvitations/y": { status: "accepted", studentUid: "u3", createdAt: ts(Date.now()) } } });
  assert.equal((await guard(req)).quotaKey, "u3");
  req = withServer({ decoded: { uid: "nobody" } });
  await assert.rejects(guard(req), (error) => error.status === 403);
});
