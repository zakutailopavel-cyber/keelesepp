"use strict";

// „Saada link” (owner 2026-12-06): a teacher sends a worksheet from the constructor as a link to children who have no
// login of their own — often no student card yet either. crm.epkoolitus.ee/leht/<token> opens the sheet at once; the
// child writes only a name before „Esita vastused”. One link may go to a whole group: every browser gets its own
// attempt (the server issues the attempt id + secret on the first open, the device keeps them in localStorage).
// A link made for a card also writes an ordinary worksheetAssignments document, so the work lands in that card's
// homework („Kodutööd”, marked viaLink).
//
// Everything goes through staffOperationsApi with the Admin SDK. The collections have no client rules (default deny):
//   worksheetLinks/{sha256(token)}     the sheet snapshot, title, teacher, optional card, expiry, counters, url
//   worksheetLinkAttempts/{attemptId}  one child's work: name, sha256(secret), answers, status, score, times
// The teacher's bell reads the submitted attempts not yet looked at (`unseen`) through /worksheet-link/staff/inbox.

const crypto = require("crypto");
const { cleanAnswers, cleanErrorLog, cleanName, cleanScore, newToken, sha256, validTokenShape } = require("./sheet-link");
const { teacherMayInvite } = require("./live-guest");
const { checkedView, fromLearner, gradeAnswers, learnerCopy, learnerSeed, reviewAllowed, toLearner } = require("./learner-sheet");

const DAY_MS = 86_400_000;
const LIFETIME_DAYS = [1, 3, 7, 14];
const DEFAULT_DAYS = 7;
const MAX_DOC_BYTES = 700_000;
const MAX_ATTEMPTS_PER_LINK = 200;
const MAX_NEW_ATTEMPTS_PER_HOUR = 60;
const MAX_SAVES_PER_MINUTE = 60;
const LIST_LIMIT = 50;
// spoken answers (same limits as the older sheet link, functions/sheet-link.js)
const MAX_RECORDING_BYTES = 6 * 1024 * 1024;
const MAX_RECORDINGS_PER_ATTEMPT = 30;
const MAX_RECORDING_BYTES_PER_ATTEMPT = 60 * 1024 * 1024;
const MAX_UPLOADS_PER_MINUTE = 10;
const INBOX_LIMIT = 50;

const fail = (status, message) => Object.assign(new Error(message), { status });
const millis = (value) => (value && typeof value.toMillis === "function" ? value.toMillis() : Number(value) || 0);
const validId = (value) => /^[A-Za-z0-9_-]{1,120}$/.test(String(value || ""));

function cleanText(value, max = 160) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

const firstName = (name) => cleanText(name, 80).split(" ")[0] || "";

// the link the teacher copies; only the CRM's own origins
function worksheetUrl(origin, token, allowed) {
  const base = allowed(origin) ? String(origin).replace(/\/$/, "") : "https://crm.epkoolitus.ee";
  return `${base}/leht/${token}`;
}

// the last day the link works, as the card's homework due date (Tallinn calendar day)
function tallinnDate(ms) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Tallinn", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(ms));
}

function lifetimeDays(days) {
  const value = Number(days);
  return LIFETIME_DAYS.includes(value) ? value : DEFAULT_DAYS;
}

function cleanWorksheetDoc(doc) {
  if (!doc || typeof doc !== "object" || Array.isArray(doc) || !Array.isArray(doc.blocks) || !doc.blocks.length) throw fail(400, "Tööleht on tühi.");
  let bytes;
  try { bytes = Buffer.byteLength(JSON.stringify(doc), "utf8"); } catch { throw fail(400, "Tööleht ei ole õiges vormis."); }
  if (bytes > MAX_DOC_BYTES) throw fail(413, "Tööleht on lingi jaoks liiga suur.");
  return JSON.parse(JSON.stringify(doc));
}

const linkState = (link, nowMs) => (link.cancelledAt ? "cancelled" : millis(link.expiresAt) <= nowMs ? "expired" : "active");

const staffLink = (id, link, nowMs) => ({
  id,
  url: link.url || "",
  title: link.title || "Tööleht",
  studentId: link.studentId || "",
  studentName: link.studentName || "",
  teacherName: link.teacherName || "",
  note: link.note || "",
  expiresAt: millis(link.expiresAt),
  createdAt: Number(link.createdAtMs) || 0,
  state: linkState(link, nowMs),
  attemptCount: Number(link.attemptCount) || 0,
  submittedCount: Number(link.submittedCount) || 0,
});

// ---- staff

async function createWorksheetLink({ db, Timestamp, FieldValue, actor, worksheetDoc, title, subject, level, lessonId, phase, sheetKey, studentId, days, note, origin, originAllowed, nowMs = Date.now() }) {
  const doc = cleanWorksheetDoc(worksheetDoc);
  const sheetTitle = cleanText(title, 200) || cleanText(doc.meta?.title, 200) || "Tööleht";
  const id = cleanText(studentId, 200);
  let student = null;
  if (id) {
    const snap = await db.collection("students").doc(id).get();
    if (!snap.exists) throw fail(404, "Õpilast ei leitud.");
    student = snap.data();
    if (student.active === false) throw fail(409, "Õpilane on arhiveeritud.");
    if (!teacherMayInvite(student, actor)) throw fail(403, "Õpilane ei ole sulle määratud.");
  }
  const lifetime = lifetimeDays(days);
  const expiresMs = nowMs + lifetime * DAY_MS;
  const expiresAt = Timestamp.fromMillis(expiresMs);
  const token = newToken();
  const linkId = sha256(token);
  const url = worksheetUrl(origin, token, originAllowed);
  const cleanNote = String(note || "").trim().slice(0, 1000);
  const nowIso = new Date(nowMs).toISOString();
  const teacherName = cleanText(actor.name) || "Õpetaja";
  const batch = db.batch();
  let assignmentId = "";
  if (student) {
    const assignmentRef = db.collection("worksheetAssignments").doc();
    assignmentId = assignmentRef.id;
    // the same shape as Õppevara's „Määra õpilastele” (crm-v2 services/firebase/library.js assign)
    batch.set(assignmentRef, {
      lessonId: cleanText(lessonId, 200),
      lessonTitle: sheetTitle,
      ...(cleanText(phase, 40) ? { phase: cleanText(phase, 40) } : {}),
      subject: cleanText(subject, 80) || cleanText(doc.meta?.subject, 80),
      level: cleanText(level, 40) || cleanText(doc.meta?.level, 40),
      topic: cleanText(doc.meta?.topic, 200),
      curriculumId: "",
      curriculumTitle: "",
      worksheetData: { meta: { title: sheetTitle, subject: cleanText(subject, 80), level: cleanText(level, 40), topic: "" }, blocks: [] },
      worksheetDoc: doc,
      files: [],
      studentId: id,
      studentName: cleanText(student.name) || "Õpilane",
      assignedBy: actor.uid,
      assignedByName: teacherName,
      assignedAt: nowIso,
      dueDate: tallinnDate(expiresMs - 1),
      note: cleanNote,
      status: "new",
      score: null,
      completedAt: null,
      answers: {},
      source: "link",
      viaLink: true,
      worksheetLinkId: linkId,
    });
  }
  batch.set(db.collection("worksheetLinks").doc(linkId), {
    url,
    title: sheetTitle,
    subject: cleanText(subject, 80) || cleanText(doc.meta?.subject, 80),
    level: cleanText(level, 40) || cleanText(doc.meta?.level, 40),
    lessonId: cleanText(lessonId, 200),
    phase: cleanText(phase, 40),
    sheetKey: cleanText(sheetKey, 300),
    worksheetDoc: doc,
    note: cleanNote,
    teacherUid: actor.uid,
    teacherName,
    studentId: id,
    studentName: student ? cleanText(student.name) || "Õpilane" : "",
    assignmentId,
    createdAt: FieldValue.serverTimestamp(),
    createdAtMs: nowMs,
    expiresAt,
    cancelledAt: null,
    attemptCount: 0,
    submittedCount: 0,
    hourStart: 0,
    hourCount: 0,
  });
  await batch.commit();
  return { id: linkId, url, expiresAt: expiresMs, assignmentId, title: sheetTitle };
}

const mayManage = (link, actor) => actor.isAdmin || link.teacherUid === actor.uid;

// the constructor's „Saada link”: this sheet's links (the teacher's own; an admin sees everyone's)
async function listWorksheetLinks({ db, actor, sheetKey, nowMs = Date.now() }) {
  const key = cleanText(sheetKey, 300);
  if (!key) return { links: [] };
  const snap = await db.collection("worksheetLinks").where("sheetKey", "==", key).get();
  const links = snap.docs.filter((doc) => mayManage(doc.data(), actor))
    .map((doc) => staffLink(doc.id, doc.data(), nowMs))
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, LIST_LIMIT);
  return { links };
}

async function loadOwnLink(db, linkId, actor) {
  if (!/^[a-f0-9]{64}$/.test(String(linkId || ""))) throw fail(400, "Link puudub.");
  const snap = await db.collection("worksheetLinks").doc(linkId).get();
  if (!snap.exists) throw fail(404, "Linki ei leitud.");
  if (!mayManage(snap.data(), actor)) throw fail(403, "Selle lingi vastuseid näeb lingi teinud õpetaja või administraator.");
  return snap.data();
}

const staffAttempt = (id, attempt) => ({
  id,
  childName: attempt.childName || "",
  status: attempt.status === "done" ? "done" : "in_progress",
  answers: attempt.answers || {},
  score: attempt.score || null,
  startedAt: Number(attempt.startedAtMs) || 0,
  submittedAt: attempt.submittedAt || "",
  selfAssessment: attempt.selfAssessment || null,
  seen: attempt.unseen !== true,
});

// „Vaata vastuseid”: the link with its sheet and every child's answers
async function worksheetLinkAttempts({ db, actor, linkId, nowMs = Date.now() }) {
  const link = await loadOwnLink(db, linkId, actor);
  const snap = await db.collection("worksheetLinkAttempts").where("linkId", "==", linkId).get();
  const attempts = snap.docs.map((doc) => staffAttempt(doc.id, doc.data()))
    .sort((a, b) => (b.submittedAt || "").localeCompare(a.submittedAt || "") || b.startedAt - a.startedAt);
  return { link: { ...staffLink(linkId, link, nowMs), worksheetDoc: link.worksheetDoc, subject: link.subject || "", level: link.level || "" }, attempts };
}

// the teacher opened a child's work: its bell notice goes away
async function markAttemptSeen({ db, actor, attemptId }) {
  if (!validId(attemptId)) throw fail(400, "Töö puudub.");
  const ref = db.collection("worksheetLinkAttempts").doc(attemptId);
  const snap = await ref.get();
  if (!snap.exists) throw fail(404, "Tööd ei leitud.");
  const attempt = snap.data();
  if (!actor.isAdmin && attempt.teacherUid !== actor.uid) throw fail(403, "Töö ei ole sinu lingilt.");
  if (attempt.unseen === true) await ref.update({ unseen: false });
  return { seen: true };
}

// the bell: submitted works on this teacher's links not yet looked at (equality filters only — no composite index)
async function worksheetLinkInbox({ db, actor }) {
  const snap = await db.collection("worksheetLinkAttempts").where("teacherUid", "==", actor.uid).where("unseen", "==", true).limit(INBOX_LIMIT).get();
  return {
    items: snap.docs.map((doc) => {
      const attempt = doc.data();
      return {
        id: doc.id,
        linkId: attempt.linkId,
        title: attempt.title || "Tööleht",
        childName: attempt.childName || "Õpilane",
        score: attempt.score ? { correct: attempt.score.correct, total: attempt.score.total } : null,
        submittedAt: attempt.submittedAt || "",
      };
    }).sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)),
  };
}

// ---- the child (no account): the token opens the link, the attempt secret on the device opens one attempt

async function linkByToken(db, token, nowMs, { allowExpired = false } = {}) {
  if (!validTokenShape(token)) throw fail(400, "Link ei ole õige.");
  const ref = db.collection("worksheetLinks").doc(sha256(token));
  const snap = await ref.get();
  if (!snap.exists) throw fail(404, "Linki ei leitud. Palu õpetajalt uus link.");
  const link = snap.data();
  const state = linkState(link, nowMs);
  if (state === "cancelled") throw fail(410, "Õpetaja tühistas selle lingi.");
  if (state === "expired" && !allowExpired) throw fail(410, "Link on aegunud. Palu õpetajalt uus link.");
  return { ref, link, expired: state === "expired" };
}

async function openAttempt(db, linkId, attemptId, secret) {
  if (!validId(attemptId) || !secret) throw fail(403, "Töö ei ole selles seadmes.");
  const ref = db.collection("worksheetLinkAttempts").doc(attemptId);
  const snap = await ref.get();
  const attempt = snap.exists ? snap.data() : null;
  // a wrong secret and another link's attempt look the same: no hint which attempts exist
  if (!attempt || !attempt.secretHash || attempt.linkId !== linkId || !crypto.timingSafeEqual(Buffer.from(attempt.secretHash), Buffer.from(sha256(secret)))) throw fail(403, "Töö ei ole selles seadmes.");
  return { ref, attempt };
}

// the child gets the learner's copy of the sheet (no answers; learner-sheet.js); her answers are checked here. The seed
// comes from values the child never receives (the link id alone is the hash of her token).
const seedOf = (linkId, link) => learnerSeed(linkId, link.teacherUid, link.createdAtMs);
const childSheet = (linkId, link) => ({
  title: link.title || "Tööleht",
  subject: link.subject || "",
  level: link.level || "",
  note: link.note || "",
  worksheetDoc: learnerCopy(link.worksheetDoc, seedOf(linkId, link)),
  learnerCopy: true,
  expiresAt: millis(link.expiresAt),
  // a link made for a card: the child is greeted by first name and writes no name
  studentFirstName: link.studentId ? firstName(link.studentName) : "",
});

// the attempt as the child's page sees it: her answers in the copy's form (stored in the sheet's own form)
const childAttempt = (id, attempt, linkId, link) => ({
  id,
  childName: attempt.childName || "",
  status: attempt.status === "done" ? "done" : "in_progress",
  answers: toLearner(link?.worksheetDoc, link ? seedOf(linkId, link) : "", attempt.answers),
  score: attempt.score || null,
  submittedAt: attempt.submittedAt || "",
  selfAssessment: attempt.selfAssessment || null,
});

// a handed-in attempt: with the server's marks (and the full sheet, see learner-sheet.js)
const doneAttempt = (id, attempt, linkId, link) => ({
  ...childAttempt(id, attempt, linkId, link),
  ...(attempt.status === "done" ? checkedView(link.worksheetDoc, seedOf(linkId, link), attempt.answers || {}) : {}),
});

// /leht/<token>: the sheet and this device's attempt — a new one on the first open (its secret goes back once).
// A handed-in attempt still opens read-only after the link has expired.
async function openWorksheetLink({ db, FieldValue, token, attemptId = "", secret = "", nowMs = Date.now() }) {
  const { ref: linkRef, link, expired } = await linkByToken(db, token, nowMs, { allowExpired: true });
  const linkId = linkRef.id;
  if (attemptId) {
    try {
      const { attempt } = await openAttempt(db, linkId, attemptId, secret);
      if (!expired || attempt.status === "done") return { sheet: childSheet(linkId, link), attempt: doneAttempt(attemptId, attempt, linkId, link) };
    } catch { /* an attempt of an older link or a cleared one: a new attempt below */ }
  }
  if (expired) throw fail(410, "Link on aegunud. Palu õpetajalt uus link.");
  const attemptRef = db.collection("worksheetLinkAttempts").doc();
  const newSecret = crypto.randomBytes(24).toString("base64url");
  const childName = link.studentId ? cleanText(link.studentName, 60) : "";
  await db.runTransaction(async (tx) => {
    const current = (await tx.get(linkRef)).data();
    if ((Number(current.attemptCount) || 0) >= MAX_ATTEMPTS_PER_LINK) throw fail(429, "Selle lingiga on tehtud juba palju töid. Palu õpetajalt uus link.");
    const sameHour = nowMs - (Number(current.hourStart) || 0) < 3_600_000;
    const hourCount = sameHour ? (Number(current.hourCount) || 0) : 0;
    if (hourCount >= MAX_NEW_ATTEMPTS_PER_HOUR) throw fail(429, "Liiga palju uusi töid lühikese aja jooksul. Proovi hiljem uuesti.");
    tx.update(linkRef, { attemptCount: (Number(current.attemptCount) || 0) + 1, hourStart: sameHour ? current.hourStart : nowMs, hourCount: hourCount + 1 });
    tx.set(attemptRef, {
      linkId,
      teacherUid: link.teacherUid,
      title: link.title || "Tööleht",
      studentId: link.studentId || "",
      assignmentId: "",
      childName,
      secretHash: sha256(newSecret),
      status: "in_progress",
      answers: {},
      score: null,
      errorLog: [],
      selfAssessment: null,
      startedAt: FieldValue.serverTimestamp(),
      startedAtMs: nowMs,
      submittedAt: "",
      updatedAtMs: nowMs,
      saveWindowStart: nowMs,
      saveWindowCount: 0,
    });
  });
  return { sheet: childSheet(linkId, link), attempt: { ...childAttempt(attemptRef.id, { childName, status: "in_progress", answers: {} }), secret: newSecret } };
}

function rateLimit(attempt, nowMs) {
  const sameMinute = nowMs - (Number(attempt.saveWindowStart) || 0) < 60_000;
  const used = sameMinute ? (Number(attempt.saveWindowCount) || 0) : 0;
  if (used >= MAX_SAVES_PER_MINUTE) throw fail(429, "Liiga palju salvestusi. Oota hetk.");
  return { saveWindowStart: sameMinute ? attempt.saveWindowStart : nowMs, saveWindowCount: used + 1 };
}

// a name typed so far may be empty while the child works; it is required only at „Esita vastused”
const optionalName = (name) => (cleanText(name, 61) ? cleanName(name) : "");

// autosave / „Salvesta”: a handed-in attempt is never turned back; a card's homework follows the answers
async function saveWorksheetLinkAttempt({ db, token, attemptId, secret, answers, childName, recordingPrefix = () => "", nowMs = Date.now() }) {
  const { ref: linkRef, link } = await linkByToken(db, token, nowMs);
  const { ref } = await openAttempt(db, linkRef.id, attemptId, secret);
  const clean = fromLearner(link.worksheetDoc, seedOf(linkRef.id, link), cleanAnswers(answers, { recordingPrefix: recordingPrefix(attemptId) }));
  const name = link.studentId ? "" : optionalName(childName);
  const assignmentRef = link.assignmentId ? db.collection("worksheetAssignments").doc(link.assignmentId) : null;
  return db.runTransaction(async (tx) => {
    const current = (await tx.get(ref)).data();
    const assignment = assignmentRef ? await tx.get(assignmentRef) : null;
    if (current.status === "done") return { ...childAttempt(attemptId, current, linkRef.id, link), skipped: true };
    tx.update(ref, { answers: clean, updatedAtMs: nowMs, ...(name ? { childName: name } : {}), ...rateLimit(current, nowMs) });
    if (assignment?.exists && assignment.data().status !== "done") tx.update(assignmentRef, { status: "in_progress", answers: clean, updatedAt: new Date(nowMs).toISOString() });
    return { status: "in_progress", answers: toLearner(link.worksheetDoc, seedOf(linkRef.id, link), clean) };
  });
}

// „Esita vastused”: the answers are checked here against the full sheet (a score sent by the page is not used) and
// stored with the result, once; the marks (and the full sheet, see learner-sheet.js) go back. The teacher's bell shows it
// (`unseen`); on a card's link the first hand-in also submits the card's homework like the student cabinet does
// (crm-v2 homework.js submitWorksheet: status 'done', completedAt, seenByTeacher false).
async function submitWorksheetLinkAttempt({ db, token, attemptId, secret, answers, childName, recordingPrefix = () => "", nowMs = Date.now() }) {
  const { ref: linkRef, link } = await linkByToken(db, token, nowMs);
  const { ref } = await openAttempt(db, linkRef.id, attemptId, secret);
  const name = link.studentId ? cleanText(link.studentName, 60) || "Õpilane" : cleanName(childName);
  const clean = fromLearner(link.worksheetDoc, seedOf(linkRef.id, link), cleanAnswers(answers, { recordingPrefix: recordingPrefix(attemptId) }));
  const grade = gradeAnswers(link.worksheetDoc, clean);
  const cleanedScore = cleanScore(grade.score);
  const log = cleanErrorLog(grade.errorLog);
  const assignmentRef = link.assignmentId ? db.collection("worksheetAssignments").doc(link.assignmentId) : null;
  return db.runTransaction(async (tx) => {
    const current = (await tx.get(ref)).data();
    const assignment = assignmentRef ? await tx.get(assignmentRef) : null;
    const linkNow = (await tx.get(linkRef)).data();
    if (current.status === "done") return { ...doneAttempt(attemptId, current, linkRef.id, link), alreadyDone: true };
    const submittedAt = new Date(nowMs).toISOString();
    const toCard = Boolean(assignment?.exists) && assignment.data().status !== "done";
    tx.update(ref, {
      status: "done", answers: clean, score: cleanedScore, errorLog: log, childName: name, submittedAt, updatedAtMs: nowMs,
      unseen: true, ...(toCard ? { assignmentId: assignmentRef.id } : {}), ...rateLimit(current, nowMs),
    });
    tx.update(linkRef, { submittedCount: (Number(linkNow.submittedCount) || 0) + 1 });
    if (toCard) {
      tx.update(assignmentRef, { status: "done", answers: clean, score: cleanedScore, errorLog: log, completedAt: submittedAt, seenByTeacher: false, updatedAt: submittedAt, submittedViaLink: true });
    }
    return {
      status: "done", score: cleanedScore, completedAt: submittedAt, childName: name,
      ...(reviewAllowed(link.worksheetDoc) ? { errorLog: log } : {}), ...checkedView(link.worksheetDoc, seedOf(linkRef.id, link), clean, grade),
    };
  });
}

async function assessWorksheetLinkAttempt({ db, token, attemptId, secret, difficulty, comment, nowMs = Date.now() }) {
  const { ref: linkRef } = await linkByToken(db, token, nowMs, { allowExpired: true });
  const { ref, attempt } = await openAttempt(db, linkRef.id, attemptId, secret);
  if (attempt.status !== "done") throw fail(409, "Esita vastused enne tagasisidet.");
  const value = Number(difficulty);
  if (!Number.isInteger(value) || value < 1 || value > 5) throw fail(400, "Vali raskusaste.");
  const selfAssessment = { difficulty: value, comment: String(comment || "").trim().slice(0, 1000), submittedAt: new Date(nowMs).toISOString() };
  await ref.update({ selfAssessment, updatedAtMs: nowMs });
  return selfAssessment;
}

// a speaking task's recording: into Storage under the attempt (no client Storage rule — the url's download token
// reads it; the teacher's attempt page and the card's homework play it from the answers)
async function uploadWorksheetLinkRecording({ db, bucket, token, attemptId, secret, blockId, contentType, data, nowMs = Date.now() }) {
  const { ref: linkRef } = await linkByToken(db, token, nowMs);
  const { ref, attempt } = await openAttempt(db, linkRef.id, attemptId, secret);
  if (attempt.status === "done") throw fail(409, "Töö on juba esitatud.");
  const type = String(contentType || "").split(";")[0];
  if (!/^audio\/[a-z0-9.+-]+$/.test(type)) throw fail(400, "Salvestus ei ole helifail.");
  const bytes = Buffer.from(String(data || ""), "base64");
  if (!bytes.length) throw fail(400, "Salvestus on tühi.");
  if (bytes.length > MAX_RECORDING_BYTES) throw fail(413, "Salvestus on liiga pikk. Salvesta lühem vastus.");
  // reserve the quota before storing: count, total size and rate per attempt; over any of them -> 429
  await db.runTransaction(async (tx) => {
    const current = (await tx.get(ref)).data();
    const sameMinute = nowMs - (Number(current.recWindowStart) || 0) < 60_000;
    const inWindow = sameMinute ? (Number(current.recWindowCount) || 0) : 0;
    const count = Number(current.recCount) || 0;
    const total = Number(current.recBytes) || 0;
    if (inWindow >= MAX_UPLOADS_PER_MINUTE || count >= MAX_RECORDINGS_PER_ATTEMPT || total + bytes.length > MAX_RECORDING_BYTES_PER_ATTEMPT) throw fail(429, "Liiga palju salvestusi. Oota hetk.");
    tx.update(ref, { recCount: count + 1, recBytes: total + bytes.length, recWindowStart: sameMinute ? current.recWindowStart : nowMs, recWindowCount: inWindow + 1 });
  });
  const extension = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
  const safeBlock = String(blockId || "plokk").replace(/[^\w-]+/g, "-").slice(0, 40);
  const path = `worksheetLinkAttempts/${attemptId}/rec_${safeBlock}_${nowMs}.${extension}`;
  const downloadToken = crypto.randomUUID();
  await bucket.file(path).save(bytes, { resumable: false, metadata: { contentType: type, metadata: { firebaseStorageDownloadTokens: downloadToken } } });
  return { url: `${recordingPrefixOf(bucket.name, attemptId)}${encodeURIComponent(path.split("/").pop())}?alt=media&token=${downloadToken}` };
}

function recordingPrefixOf(bucketName, attemptId) {
  return `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(`worksheetLinkAttempts/${attemptId}/`)}`;
}

module.exports = {
  DEFAULT_DAYS, LIFETIME_DAYS, MAX_ATTEMPTS_PER_LINK,
  assessWorksheetLinkAttempt, createWorksheetLink, listWorksheetLinks, markAttemptSeen, openWorksheetLink,
  recordingPrefixOf, saveWorksheetLinkAttempt, submitWorksheetLinkAttempt, uploadWorksheetLinkRecording, tallinnDate, worksheetLinkAttempts, worksheetLinkInbox, worksheetUrl,
};
