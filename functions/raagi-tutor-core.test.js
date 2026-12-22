"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { estimateTurnEur, capReason, validateRequest, handleTurn, dayKey, DEFAULT_LIMITS } = require("./raagi-tutor-core");

const good = { studentId: "s1", sessionId: "s1_1766390000000", format: "kone", step: "elan", attempt: 0, audioSeconds: 4 };

test("estimate: local providers cost 0, rates add up", () => {
  assert.equal(estimateTurnEur({ audioSeconds: 6, inTokens: 800, outTokens: 60, ttsChars: 40 }), 0);
  assert.equal(estimateTurnEur({ audioSeconds: 60, inTokens: 1e6, outTokens: 0, ttsChars: 1e6 }, { sttPerMin: 0.006, llmInPerMTok: 1, ttsPerMChars: 15 }), 16.006);
});

test("caps: each limit stops the turn before a paid call", () => {
  assert.equal(capReason({}, { eur: 0.01, audioSeconds: 5 }), "");
  assert.equal(capReason({ userDay: { turns: DEFAULT_LIMITS.userTurnsPerDay } }, {}), "user-turns-day");
  assert.equal(capReason({ userDay: { seconds: DEFAULT_LIMITS.userSecondsPerDay - 2 } }, { audioSeconds: 5 }), "user-seconds-day");
  assert.equal(capReason({ userDay: { eur: 0.499 } }, { eur: 0.01 }), "user-eur-day");
  assert.equal(capReason({ userMonth: { eur: 4.999 } }, { eur: 0.01 }), "user-eur-month");
  assert.equal(capReason({ schoolDay: { eur: 9.999 } }, { eur: 0.01 }), "school-eur-day");
});

test("request validation", () => {
  assert.equal(validateRequest(good), "");
  assert.equal(validateRequest({ ...good, sessionId: "s2_1766390000000" }), "sessionId");
  assert.equal(validateRequest({ ...good, format: "vihik" }), "format");
  assert.equal(validateRequest({ ...good, attempt: 9 }), "attempt");
  assert.equal(validateRequest({ ...good, audioSeconds: 0, text: "" }), "empty");
  assert.equal(validateRequest({ ...good, audioSeconds: 99 }), "audioSeconds");
  assert.equal(validateRequest({ ...good, text: "x".repeat(301) }), "text");
});

test("handleTurn: auth, pilot, caps, then the provider", async () => {
  const added = [];
  const store = { userDay: { turns: 3, seconds: 20, eur: 0.1 } };
  const usage = { read: async () => store, add: async (keys, delta) => added.push({ keys, delta }) };
  let calls = 0;
  const provider = { id: "fake", rates: { sttPerMin: 0.06 }, estimate: (d) => ({ audioSeconds: d.audioSeconds }), turn: async () => { calls += 1; return { reply: { et: "Tubli!", ru: "Молодец!" }, advance: true }; } };
  const now = Date.parse("2026-12-22T21:30:00.000Z"); // 23:30 in Tallinn = still the 22nd
  assert.equal(dayKey(now), "2026-12-22");
  assert.deepEqual(await handleTurn({ auth: null, data: good, isPilotLearner: async () => true, usage, provider, now }), { error: "unauthenticated" });
  assert.deepEqual(await handleTurn({ auth: { uid: "u" }, data: good, isPilotLearner: async () => false, usage, provider, now }), { error: "permission-denied" });
  const out = await handleTurn({ auth: { uid: "u" }, data: good, isPilotLearner: async () => true, usage, provider, now });
  assert.equal(out.reply.et, "Tubli!");
  assert.equal(out.usage.turns, 4);
  assert.equal(added[0].keys.userDay, "u_2026-12-22");
  assert.equal(added[0].keys.schoolDay, "_school_2026-12-22");
  const capped = await handleTurn({ auth: { uid: "u" }, data: good, isPilotLearner: async () => true, usage, provider, now, limits: { userTurnsPerDay: 3 } });
  assert.equal(capped.capped, "user-turns-day");
  assert.equal(calls, 1, "a capped turn never reaches the provider");
});
