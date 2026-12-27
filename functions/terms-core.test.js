"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const core = require("./terms-core");
const service = require("./terms-service");
const { termsTextFromHtml, sha256 } = require("./terms-text-core");
const { versions } = require("./terms-versions.json");

test("the public page is the current version: text and hash match (a changed page needs tools/terms/snapshot.cjs)", () => {
  const page = termsTextFromHtml(fs.readFileSync(path.join(__dirname, "../tingimused.html"), "utf8"));
  const latest = versions[versions.length - 1];
  assert.equal(latest.id, core.CURRENT);
  assert.equal(page, latest.text);
  assert.equal(sha256(page), latest.sha256);
  assert.match(page, new RegExp(`versioon ${core.CURRENT}`));
  versions.forEach((item) => assert.equal(sha256(item.text), item.sha256, item.id));
});

test("versions are sorted, dated and unique", () => {
  const ids = core.VERSIONS.map((item) => item.id);
  assert.deepEqual(ids, [...ids].sort());
  assert.equal(new Set(ids).size, ids.length);
  core.VERSIONS.forEach((item) => { assert.match(item.id, /^\d{4}-\d{2}-\d{2}$/); assert.ok(item.summary); });
  assert.deepEqual(ids.slice(0, 2), ["2025-08-10", "2026-12-22"]);
});

test("version in force on a day", () => {
  assert.equal(core.versionOn("2026-11-04"), "2025-08-10");
  assert.equal(core.versionOn("2026-12-22"), "2026-12-22");
  assert.equal(core.versionOn("2026-12-24"), "2026-12-22");
  assert.equal(core.versionOn("2026-12-26"), "2026-12-22");
  assert.equal(core.versionOn("2026-12-27"), "2026-12-27");
  assert.equal(core.versionOn("2027-03-01"), core.CURRENT);
  assert.equal(core.versionOn("2020-01-01"), "2025-08-10");
});

test("accepted version: the old constant is read by the acceptance day (Tallinn time)", () => {
  // registered 04.11.2026: the text without the 24-hour rule
  assert.deepEqual(core.acceptedVersion({ termsVersion: "2025-08-10", termsAcceptedAt: "2026-11-04T16:42:00.000Z" }), { id: "2025-08-10", derived: false });
  // registered 23.12.2026 with the stale constant: really the 22.12 text
  assert.deepEqual(core.acceptedVersion({ termsVersion: "2025-08-10", termsAcceptedAt: "2026-12-23T08:00:00.000Z" }), { id: "2026-12-22", derived: true });
  // 21.12 23:30 UTC is already 22.12 in Tallinn
  assert.equal(core.acceptedVersion({ termsVersion: "2025-08-10", termsAcceptedAt: "2026-12-21T23:30:00.000Z" }).id, "2026-12-22");
  assert.deepEqual(core.acceptedVersion({ termsVersion: "2026-12-27", termsAcceptedAt: "2026-12-28T08:00:00.000Z" }), { id: "2026-12-27", derived: false });
  assert.deepEqual(core.acceptedVersion({}), { id: "", derived: false });
});

test("confirmation e-mail: version, Tallinn date and time, both languages, the whole accepted text", () => {
  const mail = core.composeConfirmationEmail({ name: "Näidis <Vanem>", email: "vanem@naide.test", version: "2026-12-22", acceptedAt: "2026-12-27T17:30:00.000Z" });
  assert.equal(mail.to, "vanem@naide.test");
  assert.equal(mail.subject, "KeeleSepp: kinnitus — kasutustingimused (versioon 2026-12-22)");
  assert.match(mail.text, /27\.12\.2026 kell 19:30 nõustusite KeeleSepa kasutustingimustega, versioon 2026-12-22 \(kehtib alates 22\.12\.2026\)/);
  assert.match(mail.text, /27\.12\.2026 в 19:30 вы согласились/);
  assert.ok(mail.text.includes(core.textOf("2026-12-22")));
  assert.match(mail.html, /Näidis &lt;Vanem&gt;/);
  assert.doesNotMatch(mail.html, /<Vanem>/);
  assert.match(mail.html, /max-width:600px/);
});

test("acceptance ids: one per account, version and source", () => {
  assert.equal(core.acceptanceId("u1", "2026-12-27", "registration"), "u1__2026-12-27__registration");
  assert.equal(core.acceptanceId("u1", "2026-12-27", "announcement", "ann.1"), "u1__2026-12-27__a-ann-1");
});

test("staff row: registration from the profile when the log is empty, latest acceptance wins", () => {
  const old = core.statusRow({ uid: "p1", role: "parent", profile: { displayName: "Vanem", email: "v@naide.test", termsVersion: "2025-08-10", termsAcceptedAt: "2026-11-04T16:42:00.000Z" } });
  assert.equal(old.version, "2025-08-10");
  assert.equal(old.current, false);
  assert.equal(old.history.length, 1);
  assert.equal(old.history[0].fromProfile, true);
  const now = core.statusRow({ uid: "p1", role: "parent", profile: { termsVersion: core.CURRENT, termsAcceptedAt: "2027-01-02T10:00:00.000Z" }, acceptances: [
    { version: core.CURRENT, acceptedAt: "2027-01-02T10:00:00.000Z", source: "announcement", announcementTitle: "Tingimused 2027", emailStatus: "sent" },
    { version: "2025-08-10", acceptedAt: "2026-11-04T16:42:00.000Z", source: "registration" },
  ] });
  assert.deepEqual(now.history.map((item) => item.version), ["2025-08-10", core.CURRENT]);
  assert.equal(now.current, true);
});

// --- terms-service with a small in-memory Firestore -------------------------------------------------------------
function fakeDb(seed = {}) {
  const docs = new Map(Object.entries(seed));
  const snap = (key) => ({ id: key.split("/").pop(), exists: docs.has(key), data: () => docs.get(key) });
  const ref = (key) => ({
    key, get: async () => snap(key),
    set: async (value, opts) => { docs.set(key, opts?.merge ? { ...(docs.get(key) || {}), ...value } : value); },
    update: async (value) => { docs.set(key, { ...docs.get(key), ...value }); },
  });
  const collection = (name) => ({
    doc: (id) => ref(`${name}/${id}`),
    where: (field, op, values) => ({ get: async () => ({ docs: [...docs.keys()].filter((key) => key.startsWith(`${name}/`) && values.includes(docs.get(key)[field])).map(snap) }) }),
  });
  return {
    docs, collection,
    getAll: async (...refs) => refs.map((item) => snap(item.key)),
    runTransaction: async (fn) => fn({
      get: async (item) => snap(item.key),
      create: (item, value) => { if (docs.has(item.key)) throw new Error("exists"); docs.set(item.key, value); },
      set: (item, value, opts) => { docs.set(item.key, opts?.merge ? { ...(docs.get(item.key) || {}), ...value } : value); },
    }),
  };
}
const FieldValue = { serverTimestamp: () => "TS" };

test("recordAcceptance: logged once, no e-mail while switched off", async () => {
  const db = fakeDb({ "users/u1": { email: "v@naide.test", displayName: "Vanem" } });
  const sent = [];
  const deliverEmail = async (message) => { sent.push(message); return { status: "queued" }; };
  const first = await service.recordAcceptance(db, { uid: "u1", profile: db.docs.get("users/u1"), version: core.CURRENT, source: "registration", acceptedAt: "2026-12-26T10:00:00.000Z" }, { FieldValue, deliverEmail });
  assert.deepEqual(first, { status: "recorded", emailStatus: "off" });
  assert.equal(sent.length, 0);
  const again = await service.recordAcceptance(db, { uid: "u1", profile: {}, version: core.CURRENT, source: "registration" }, { FieldValue, deliverEmail });
  assert.equal(again.status, "exists");
  const logged = db.docs.get(`termsAcceptances/u1__${core.CURRENT}__registration`);
  assert.equal(logged.emailStatus, "off");
  assert.equal(logged.sha256, core.versionById(core.CURRENT).sha256);
});

test("recordAcceptance: „Nõustun” moves the account and e-mails when switched on", async () => {
  const db = fakeDb({ "users/u1": { email: "v@naide.test", displayName: "Vanem", termsVersion: "2025-08-10" }, "emailSettings/terms": { confirmationEnabled: true } });
  const sent = [];
  const result = await service.recordAcceptance(db, { uid: "u1", profile: db.docs.get("users/u1"), version: core.CURRENT, source: "announcement", announcementId: "a1", announcementTitle: "Tingimused 2027", updateProfile: true, acceptedAt: "2026-12-27T17:30:00.000Z" },
    { FieldValue, deliverEmail: async (message, context) => { sent.push({ message, context }); return { status: "queued" }; } });
  assert.deepEqual(result, { status: "recorded", emailStatus: "sent" });
  assert.equal(db.docs.get("users/u1").termsVersion, core.CURRENT);
  assert.equal(sent[0].message.to, "v@naide.test");
  assert.equal(sent[0].context.kind, "terms-confirmation");
});

test("recordAcceptance: a failed e-mail is logged, never thrown", async () => {
  const db = fakeDb({ "emailSettings/terms": { confirmationEnabled: true } });
  const result = await service.recordAcceptance(db, { uid: "u2", profile: { email: "x@naide.test" }, version: core.CURRENT, source: "registration" }, { FieldValue, deliverEmail: async () => { throw new Error("smtp down"); } });
  assert.equal(result.emailStatus, "failed");
});

test("status: the card's student and parent accounts with their versions", async () => {
  const db = fakeDb({
    "students/s1": { name: "Õpilane", studentUid: "st1", linkedParentIds: ["p1"] },
    "users/st1": { displayName: "Õpilane", termsVersion: core.CURRENT, termsAcceptedAt: "2026-12-26T10:00:00.000Z" },
    "users/p1": { displayName: "Vanem", termsVersion: "2025-08-10", termsAcceptedAt: "2026-11-04T16:42:00.000Z" },
  });
  const result = await service.status(db, { studentId: "s1" });
  assert.equal(result.current, core.CURRENT);
  assert.deepEqual(result.rows.map((row) => [row.uid, row.role, row.version, row.current]), [["st1", "student", core.CURRENT, true], ["p1", "parent", "2025-08-10", false]]);
  await assert.rejects(service.status(db, {}), /required/);
  await assert.rejects(service.status(db, { studentId: "nope" }), /ei leitud/);
});

test("settings: only a boolean is saved", async () => {
  const db = fakeDb();
  assert.deepEqual(await service.getSettings(db), { confirmationEnabled: false });
  await assert.rejects(service.saveSettings(db, { confirmationEnabled: "yes" }, { uid: "a" }, { FieldValue }), /true or false/);
  await service.saveSettings(db, { confirmationEnabled: true }, { uid: "a", name: "Admin" }, { FieldValue });
  assert.deepEqual(await service.getSettings(db), { confirmationEnabled: true });
});
