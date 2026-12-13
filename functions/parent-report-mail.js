"use strict";
// „Saada vanemale” (owner 2026-12-09): the admin's „Kokkuvõte vanemale” goes by e-mail to the parent addresses he
// ticked — only addresses on the card (never the student's), never one that opted out, one e-mail per address (each with
// its own unsubscribe link). A second e-mail of the same month to the same address needs `again: true` (the admin is
// asked first). Afterwards: a log row in parentReports (channel „email”, to) and the speech part in parentSpeech/{id}
// for the family's cabinet. Only staffOperationsApi /parent-report/* calls this, after requireAdminUser. Pure parts:
// parent-report-mail-core.js.
const core = require("./learner-email-core");
const mail = require("./parent-report-mail-core");
const { PREFS } = require("./learner-email-service");

function createParentReportMail({ db, deliver, tokenKey, now = () => new Date(), oneClickBase = process.env.LEARNER_EMAIL_ONE_CLICK_URL || "https://us-central1-keelesepp-5136b.cloudfunctions.net/staffOperationsApi/email-preferences/one-click" }) {
  async function card(studentId) {
    const snap = await db.collection("students").doc(studentId).get();
    if (!snap.exists) throw Object.assign(new Error("Õpilase kaarti ei leitud."), { status: 404 });
    const student = snap.data();
    if (!core.liveCard(student)) throw Object.assign(new Error("Kaart ei ole aktiivne."), { status: 409 });
    const ids = core.parentAccountIds(student);
    const accounts = new Map();
    if (ids.length) {
      const docs = await db.getAll(...ids.map((uid) => db.collection("users").doc(uid)));
      docs.forEach((d) => { if (d.exists) accounts.set(d.id, d.data()); });
    }
    const emails = core.cardRecipients(student, accounts).filter((r) => r.audience === "parent").map((r) => r.email);
    const prefs = new Map();
    if (emails.length) {
      const docs = await db.getAll(...emails.map((email) => db.collection(PREFS).doc(core.emailHash(email))));
      docs.forEach((d, i) => { if (d.exists) prefs.set(emails[i], d.data()); });
    }
    return { student, recipients: mail.parentRecipients(student, accounts, prefs) };
  }

  async function reportsOf(studentId) {
    const snap = await db.collection("parentReports").where("studentId", "==", studentId).get();
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }

  /** the addresses the admin may tick (masked opt-outs stay visible, but cannot be chosen) */
  async function recipients(studentId) {
    const id = String(studentId || "").trim();
    if (!id || id.includes("/")) throw Object.assign(new Error("Õpilane puudub."), { status: 400 });
    const { recipients: list } = await card(id);
    return { recipients: list };
  }

  async function send({ actor, body }) {
    const input = mail.checkInput(body);
    const { student, recipients: list } = await card(input.studentId);
    const allowed = new Map(list.map((r) => [r.email, r]));
    const unknown = input.to.filter((email) => !allowed.has(email));
    if (unknown.length) throw Object.assign(new Error("Aadress ei ole selle õpilase kaardil vanema aadress."), { status: 400 });
    const optedOut = input.to.filter((email) => allowed.get(email).optOut);
    if (optedOut.length) throw Object.assign(new Error("Vanem on nendest kirjadest loobunud."), { status: 409 });
    const earlier = mail.earlierSend(await reportsOf(input.studentId), input);
    if (earlier && !input.again) return { duplicate: true, sentAt: earlier.sentAt, to: earlier.to };
    const key = await tokenKey();
    const sent = [];
    const failed = [];
    for (const email of input.to) {
      const token = core.preferenceToken(email, key);
      const message = mail.composeParentReport({ studentName: student.name, month: input.month, language: input.language, text: input.text, chart: input.chart, chartAlt: input.chartAlt,
        prefsUrl: core.preferencesUrl(token), oneClickUrl: `${oneClickBase}?t=${encodeURIComponent(token)}`, cabinetUrl: core.parentAccountIds(student).length ? `${core.CRM_URL}/parent` : "" });
      try {
        const result = await deliver({ ...message, to: email }, { kind: "parentMonthReport", studentId: input.studentId, month: input.month });
        if (result?.status === "skipped") failed.push(email); else sent.push(email);
      } catch (error) {
        console.warn("parent report e-mail failed", input.studentId, error?.message || error);
        failed.push(email);
      }
    }
    const at = now().toISOString();
    const byName = String(actor?.name || "").slice(0, 160);
    let speech = mail.cleanSpeech(input.speech);
    if (sent.length) {
      await db.collection("parentReports").add({ studentId: input.studentId, month: input.month, language: input.language, text: input.text, channel: "email", to: sent, sentAt: at, byUid: actor.uid, byName });
      if (speech && ["et", "ru"].includes(input.language)) {
        await db.collection("parentSpeech").doc(input.studentId).set({ studentId: input.studentId, month: input.month, language: input.language, speech, changes: input.changes, sentAt: at, byUid: actor.uid, byName });
      } else speech = null;
    }
    return { sent, failed, sentAt: at, cabinet: Boolean(sent.length && speech) };
  }

  return { recipients, send };
}

module.exports = { createParentReportMail };
