"use strict";

// Terms acceptances on the server (docs/TERMS_VERSIONS.md). Every acceptance — registration (users doc created with
// termsVersion) and „Nõustun” on a consent announcement — is logged once in termsAcceptances/{uid__version__source}
// (server-only, closing deny rule) and, when the administrator has switched it on (emailSettings/terms
// .confirmationEnabled, no document = OFF), confirmed by e-mail with the accepted text. Staff read it through
// staffOperationsApi /terms/status (administrator only).
const core = require("./terms-core");
const { studentUidsOf, parentUidsOf } = require("./announcements-core");

const SETTINGS = ["emailSettings", "terms"];
const clean = (value, max = 200) => String(value ?? "").trim().slice(0, max);

async function getSettings(db) {
  const snap = await db.collection(SETTINGS[0]).doc(SETTINGS[1]).get();
  return { confirmationEnabled: snap.exists && snap.data().confirmationEnabled === true };
}

async function saveSettings(db, { confirmationEnabled }, actor, { FieldValue }) {
  if (typeof confirmationEnabled !== "boolean") throw Object.assign(new Error("confirmationEnabled must be true or false"), { status: 400 });
  await db.collection(SETTINGS[0]).doc(SETTINGS[1]).set({
    confirmationEnabled, updatedAt: FieldValue.serverTimestamp(), updatedBy: clean(actor.uid, 128), updatedByName: clean(actor.name, 160),
  }, { merge: true });
  return { confirmationEnabled };
}

// logs one acceptance (idempotent) and sends the confirmation when switched on; never throws to the caller's flow
async function recordAcceptance(db, input, { FieldValue, deliverEmail, now = new Date() }) {
  const uid = clean(input.uid, 128);
  const profile = input.profile || {};
  const version = core.versionById(input.version) ? input.version : core.CURRENT;
  const source = clean(input.source, 30) || "registration";
  const acceptedAt = clean(input.acceptedAt, 40) || now.toISOString();
  const ref = db.collection("termsAcceptances").doc(core.acceptanceId(uid, version, source, input.announcementId));
  const created = await db.runTransaction(async (tx) => {
    const current = await tx.get(ref);
    if (current.exists) return false;
    tx.create(ref, {
      uid, version, source, acceptedAt,
      announcementId: clean(input.announcementId, 128),
      announcementTitle: clean(input.announcementTitle, 160),
      sha256: core.versionById(version).sha256,
      email: clean(profile.email, 200),
      emailStatus: "pending",
      createdAt: FieldValue.serverTimestamp(),
    });
    // „Nõustun” moves the account to the new version (registration already wrote it in the browser)
    if (input.updateProfile) tx.set(db.collection("users").doc(uid), { termsVersion: version, termsAcceptedAt: acceptedAt }, { merge: true });
    return true;
  });
  if (!created) return { status: "exists" };
  let emailStatus = "off";
  try {
    const { confirmationEnabled } = await getSettings(db);
    if (confirmationEnabled && profile.email) {
      const result = await deliverEmail(core.composeConfirmationEmail({ name: profile.displayName, email: profile.email, version, acceptedAt }), { kind: "terms-confirmation", uid, termsVersion: version });
      emailStatus = result?.status === "skipped" ? "skipped" : "sent";
    } else if (confirmationEnabled) emailStatus = "no-email";
  } catch (error) {
    console.error("terms confirmation e-mail failed", uid, error.message);
    emailStatus = "failed";
  }
  await ref.update({ emailStatus, emailAt: FieldValue.serverTimestamp() });
  return { status: "recorded", emailStatus };
}

async function sendTest(email, { deliverEmail, now = new Date() }) {
  if (!email) throw Object.assign(new Error("Administraatori e-post puudub."), { status: 400 });
  const message = core.composeConfirmationEmail({ name: "Näidis", email, version: core.CURRENT, acceptedAt: now.toISOString() });
  await deliverEmail({ ...message, subject: `[PROOV] ${message.subject}` }, { kind: "terms-confirmation-test" });
  return { sent: true, email };
}

async function acceptancesOf(db, uids) {
  const out = new Map(uids.map((uid) => [uid, []]));
  for (let index = 0; index < uids.length; index += 30) {
    const snap = await db.collection("termsAcceptances").where("uid", "in", uids.slice(index, index + 30)).get();
    snap.docs.forEach((doc) => out.get(doc.data().uid)?.push(doc.data()));
  }
  return out;
}

// { studentId } → the card's student and parent accounts; { uid } → one account
async function status(db, body = {}) {
  let accounts = [];
  if (body.studentId) {
    const snap = await db.collection("students").doc(clean(body.studentId, 128)).get();
    if (!snap.exists) throw Object.assign(new Error("Õpilast ei leitud."), { status: 404 });
    const card = snap.data();
    accounts = [...[...studentUidsOf(card), snap.id].map((uid) => ({ uid, role: "student" })), ...[...parentUidsOf(card)].map((uid) => ({ uid, role: "parent" }))];
  } else if (body.uid) {
    accounts = [{ uid: clean(body.uid, 128), role: "" }];
  } else throw Object.assign(new Error("studentId or uid required"), { status: 400 });
  const seen = new Set();
  accounts = accounts.filter((item) => item.uid && !seen.has(item.uid) && seen.add(item.uid)).slice(0, 20);
  const users = accounts.length ? await db.getAll(...accounts.map((item) => db.collection("users").doc(item.uid))) : [];
  const existing = accounts.map((item, index) => ({ ...item, snap: users[index] })).filter((item) => item.snap.exists).map(({ snap, ...item }) => ({ ...item, profile: snap.data() }));
  const logs = await acceptancesOf(db, existing.map((item) => item.uid));
  return {
    current: core.CURRENT,
    versions: core.VERSIONS.map(({ id, effectiveFrom, summary }) => ({ id, effectiveFrom, summary })),
    rows: existing.map((item) => core.statusRow({ uid: item.uid, profile: item.profile, role: item.role || item.profile.role || "", acceptances: logs.get(item.uid) || [] })),
  };
}

module.exports = { getSettings, saveSettings, recordAcceptance, sendTest, status };
