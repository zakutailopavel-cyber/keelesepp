"use strict";

// „Link õpilasele” (owner 2026-11-29, docs/SHEET_LINK.md): a teacher in Õppevara makes a shared link to one published
// sheet (Avasta / Harjuta / Kasuta) of a course lesson. Whoever opens crm.epkoolitus.ee/l/<token> writes a name and
// fills the sheet without a login; the teacher sees the works on the lesson and may tie a work to a student card (an
// ordinary worksheetAssignments document, source 'guest_link').
//
// Everything goes through staffOperationsApi with the Admin SDK — no Firestore rule changes. The three collections have
// no client rules, so the browser can never read or write them:
//   sheetLinks/{lessonId}__{phase}  the current link of a (lesson, phase): url, expiry, who made it, counters
//   sheetLinkSheets/{linkId}        the published sheet as it was when the link was made (works keep it after a new link)
//   sheetLinkTokens/{sha256(token)} the lookup by token (the token itself is never stored here)
//   guestSheetWorks/{workId}        one guest's work: name, sha256(work secret), answers, score
// The link's url is kept only in sheetLinks (server-only), so the same link is shown again on a second click — like
// liveLessonInvitations.guestUrl of the Live guest link (functions/live-guest.js).

const crypto = require("crypto");
const { teacherMayInvite } = require("./live-guest");

const TOKEN_BYTES = 24;
const LIFETIME_MS = 30 * 86_400_000;
const PHASES = ["discover", "practice", "transfer"];
const PHASE_LABELS = { discover: "Avasta", practice: "Harjuta", transfer: "Kasuta" };
const MAX_WORKS_PER_LINK = 200;
const MAX_NEW_WORKS_PER_HOUR = 60;
const MAX_SAVES_PER_MINUTE = 60;
const MAX_NAME = 60;
const MAX_ANSWER_KEYS = 2000;
const MAX_ANSWERS_BYTES = 400_000;
const MAX_RECORDING_BYTES = 6 * 1024 * 1024;
const WORK_LIST_LIMIT = 200;

const newToken = () => crypto.randomBytes(TOKEN_BYTES).toString("base64url");
const sha256 = (value) => crypto.createHash("sha256").update(String(value || "")).digest("hex");
const validTokenShape = (token) => /^[A-Za-z0-9_-]{24,64}$/.test(String(token || ""));
const validId = (value) => /^[A-Za-z0-9_-]{1,120}$/.test(String(value || ""));
const linkKey = (lessonId, phase) => `${lessonId}__${phase}`;

const fail = (status, message) => Object.assign(new Error(message), { status });

function cleanText(value, max = 160) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

// the link the teacher copies; only the CRM's own origins
function sheetUrl(origin, token, allowed) {
  const base = allowed(origin) ? String(origin).replace(/\/$/, "") : "https://crm.epkoolitus.ee";
  return `${base}/l/${token}`;
}

const millis = (value) => (value && typeof value.toMillis === "function" ? value.toMillis() : Number(value) || 0);

function linkState(link, nowMs) {
  if (!link) return "none";
  if (link.cancelledAt) return "cancelled";
  if (millis(link.expiresAt) <= nowMs) return "expired";
  return "active";
}

// ---- the guest's answers: the same fields a student may write on worksheetAssignments (firestore.rules: status,
// answers, score, errorLog, completedAt, selfAssessment, updatedAt), each checked here because no rule guards them

function jsonSize(value) {
  try { return Buffer.byteLength(JSON.stringify(value), "utf8"); } catch { return Infinity; }
}

function depthOk(value, depth = 0) {
  if (depth > 6) return false;
  if (Array.isArray(value)) return value.length <= 500 && value.every((item) => depthOk(item, depth + 1));
  if (value && typeof value === "object") return Object.keys(value).length <= 500 && Object.values(value).every((item) => depthOk(item, depth + 1));
  return value === null || ["string", "number", "boolean"].includes(typeof value);
}

// `recordingPrefix`: the only url a `…:audioUrl` answer may hold (this work's own recordings in Storage)
function cleanAnswers(answers, { recordingPrefix = "" } = {}) {
  if (answers == null) return {};
  if (typeof answers !== "object" || Array.isArray(answers)) throw fail(400, "Vastused ei ole õiges vormis.");
  const keys = Object.keys(answers);
  if (keys.length > MAX_ANSWER_KEYS) throw fail(413, "Vastuseid on liiga palju.");
  const out = {};
  for (const key of keys) {
    if (!key || key.length > 200 || key.startsWith("__")) throw fail(400, "Vastuste võti ei ole lubatud.");
    const value = answers[key];
    if (key.endsWith(":error")) continue; // a device-only note of the player, never stored
    if (key.endsWith(":audioUrl")) {
      if (typeof value === "string" && value && recordingPrefix && value.startsWith(recordingPrefix) && value.length <= 1000) out[key] = value;
      continue;
    }
    if (!depthOk(value)) throw fail(400, "Vastused ei ole õiges vormis.");
    if (typeof value === "string" && value.length > 20_000) throw fail(413, "Vastus on liiga pikk.");
    out[key] = value;
  }
  if (jsonSize(out) > MAX_ANSWERS_BYTES) throw fail(413, "Vastused on liiga suured.");
  return out;
}

const count = (value, max) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= 0 && n <= max ? n : null;
};

// the player's automatic check (engine/registry.js checkDocument → score), only its known fields
function cleanScore(score) {
  if (score == null) return null;
  if (typeof score !== "object" || Array.isArray(score)) throw fail(400, "Tulemus ei ole õiges vormis.");
  const total = count(score.total, 5000);
  const correct = count(score.correct, 5000);
  if (total === null || correct === null || correct > total) throw fail(400, "Tulemus ei ole õiges vormis.");
  const out = { correct, total, pct: total ? Math.round((correct / total) * 100) : 0 };
  if (score.perGoal && typeof score.perGoal === "object" && !Array.isArray(score.perGoal)) {
    const perGoal = {};
    Object.entries(score.perGoal).slice(0, 100).forEach(([goal, value]) => {
      const ok = count(value?.ok, 5000);
      const all = count(value?.total, 5000);
      if (goal.length <= 120 && ok !== null && all !== null && ok <= all) perGoal[goal] = { ok, total: all };
    });
    out.perGoal = perGoal;
  }
  if (Array.isArray(score.skippedBlocks)) out.skippedBlocks = score.skippedBlocks.slice(0, 200).map((id) => cleanText(id, 120)).filter(Boolean);
  const unmatched = count(score.unmatched, 5000);
  if (unmatched) out.unmatched = unmatched;
  return out;
}

function cleanErrorLog(errorLog) {
  if (!Array.isArray(errorLog)) return [];
  return errorLog.slice(0, 20).map((entry) => ({ key: cleanText(entry?.key, 200), answer: String(entry?.answer ?? "").slice(0, 1000) })).filter((entry) => entry.key);
}

function cleanSelfAssessment({ difficulty, comment } = {}) {
  const value = Number(difficulty);
  if (!Number.isInteger(value) || value < 1 || value > 5) throw fail(400, "Vali raskusaste.");
  return { difficulty: value, comment: String(comment || "").trim().slice(0, 1000) };
}

function cleanName(name) {
  const value = cleanText(name, MAX_NAME + 1);
  if (!value) throw fail(400, "Kirjuta oma nimi.");
  if (value.length > MAX_NAME) throw fail(400, `Nimi on liiga pikk (kuni ${MAX_NAME} märki).`);
  return value;
}

// ---- staff: make / show / cancel the link of a (lesson, phase)

async function loadPublishedSheet(db, lessonId, phase) {
  const [lessonSnap, sheetSnap] = await Promise.all([
    db.collection("curriculumLessons").doc(lessonId).get(),
    db.collection("curriculumLessons").doc(lessonId).collection("worksheets").doc(phase).get(),
  ]);
  if (!lessonSnap.exists) throw fail(404, "Tundi ei leitud.");
  const doc = sheetSnap.exists ? sheetSnap.data().publishedWorksheetDoc : null;
  if (!doc || !Array.isArray(doc.blocks) || !doc.blocks.length) throw fail(409, `${PHASE_LABELS[phase]} lehte pole veel avaldatud.`);
  return { lesson: lessonSnap.data() || {}, doc, version: Number(sheetSnap.data().publishedWorksheetDocVersion) || 0 };
}

function checkLessonPhase(lessonId, phase) {
  const id = cleanText(lessonId, 200);
  if (!validId(id)) throw fail(400, "Tund puudub.");
  if (!PHASES.includes(phase)) throw fail(400, "Vali leht: Avasta, Harjuta või Kasuta.");
  return id;
}

const publicLink = (link, nowMs) => ({
  phase: link.phase,
  url: link.url,
  expiresAt: millis(link.expiresAt),
  createdByName: link.createdByName || "",
  state: linkState(link, nowMs),
  workCount: Number(link.workCount) || 0,
});

async function createSheetLink({ db, Timestamp, FieldValue, actor, lessonId, phase, origin, originAllowed, nowMs = Date.now() }) {
  const id = checkLessonPhase(lessonId, phase);
  const ref = db.collection("sheetLinks").doc(linkKey(id, phase));
  const current = await ref.get();
  // one active link per (lesson, phase): a second click shows the same link
  if (current.exists && linkState(current.data(), nowMs) === "active") return { ...publicLink(current.data(), nowMs), reused: true };
  const { lesson, doc, version } = await loadPublishedSheet(db, id, phase);
  const token = newToken();
  const linkId = crypto.randomBytes(12).toString("hex");
  const expiresAt = Timestamp.fromMillis(nowMs + LIFETIME_MS);
  const url = sheetUrl(origin, token, originAllowed);
  const link = {
    linkId,
    lessonId: id,
    phase,
    lessonTitle: cleanText(lesson.title, 200) || "Tund",
    subject: cleanText(lesson.subject, 80) || "Eesti keel",
    level: cleanText(lesson.level, 40),
    curriculumId: cleanText(lesson.curriculumId, 200),
    curriculumTitle: cleanText(lesson.curriculumTitle || lesson.curriculum, 200),
    publishedVersion: version,
    tokenHash: sha256(token),
    url,
    createdBy: actor.uid,
    createdByName: cleanText(actor.name) || "Õpetaja",
    createdAt: FieldValue.serverTimestamp(),
    createdAtMs: nowMs,
    expiresAt,
    cancelledAt: null,
    workCount: 0,
    hourStart: 0,
    hourCount: 0,
  };
  const batch = db.batch();
  batch.set(ref, link);
  batch.set(db.collection("sheetLinkSheets").doc(linkId), {
    lessonId: id, phase, lessonTitle: link.lessonTitle, subject: link.subject, level: link.level,
    curriculumId: link.curriculumId, curriculumTitle: link.curriculumTitle, worksheetDoc: doc, publishedVersion: version,
    createdAt: FieldValue.serverTimestamp(),
  });
  batch.set(db.collection("sheetLinkTokens").doc(link.tokenHash), { key: ref.id, linkId, expiresAt, createdAt: FieldValue.serverTimestamp() });
  await batch.commit();
  return { ...publicLink(link, nowMs), reused: false };
}

async function cancelSheetLink({ db, FieldValue, actor, lessonId, phase, nowMs = Date.now() }) {
  const id = checkLessonPhase(lessonId, phase);
  const ref = db.collection("sheetLinks").doc(linkKey(id, phase));
  const snap = await ref.get();
  if (!snap.exists || linkState(snap.data(), nowMs) !== "active") return { cancelled: false };
  const link = snap.data();
  if (!actor.isAdmin && link.createdBy !== actor.uid) throw fail(403, "Linki saab tühistada selle looja või administraator.");
  await ref.update({ cancelledAt: FieldValue.serverTimestamp(), cancelledAtMs: nowMs, cancelledBy: actor.uid });
  await db.collection("sheetLinkTokens").doc(link.tokenHash).delete().catch(() => {});
  return { cancelled: true };
}

const workRow = (id, work) => ({
  id,
  phase: work.phase,
  name: work.name || "",
  status: work.status === "done" ? "done" : "in_progress",
  pct: work.status === "done" && work.score && work.score.total ? Math.round((work.score.correct / work.score.total) * 100) : null,
  score: work.score || null,
  createdAt: Number(work.createdAtMs) || 0,
  completedAt: work.completedAt || "",
  linkedStudentId: work.linkedStudentId || "",
  linkedStudentName: work.linkedStudentName || "",
  linkedAssignmentId: work.linkedAssignmentId || "",
});

// the lesson's links and works for the Õppevara preview (any staff: the course library is shared)
async function sheetLinkStatus({ db, lessonId, nowMs = Date.now() }) {
  const id = cleanText(lessonId, 200);
  if (!validId(id)) throw fail(400, "Tund puudub.");
  const [links, works] = await Promise.all([
    Promise.all(PHASES.map((phase) => db.collection("sheetLinks").doc(linkKey(id, phase)).get())),
    db.collection("guestSheetWorks").where("lessonId", "==", id).limit(WORK_LIST_LIMIT).get(),
  ]);
  return {
    links: links.filter((snap) => snap.exists && linkState(snap.data(), nowMs) === "active").map((snap) => publicLink(snap.data(), nowMs)),
    works: works.docs.map((doc) => workRow(doc.id, doc.data())).sort((a, b) => b.createdAt - a.createdAt),
  };
}

// „Ava töö”: the sheet and the answers, read-only
async function staffWorkView({ db, workId }) {
  if (!validId(workId)) throw fail(400, "Tööd ei leitud.");
  const snap = await db.collection("guestSheetWorks").doc(workId).get();
  if (!snap.exists) throw fail(404, "Tööd ei leitud.");
  const work = snap.data();
  const sheet = await db.collection("sheetLinkSheets").doc(work.linkId).get();
  return { work: { ...workRow(snap.id, work), answers: work.answers || {}, errorLog: work.errorLog || [], selfAssessment: work.selfAssessment || null }, worksheetDoc: sheet.exists ? sheet.data().worksheetDoc : null, lessonTitle: work.lessonTitle || "" };
}

// „Seo õpilasega”: an ordinary worksheetAssignments document for the card, with the work's answers and score. Only a
// new document (create-only); the work is marked as tied, a second tie is refused. A teacher ties to her own students.
async function linkWorkToStudent({ db, FieldValue, actor, workId, studentId, nowMs = Date.now() }) {
  if (!validId(workId)) throw fail(400, "Tööd ei leitud.");
  const sid = cleanText(studentId, 200);
  if (!sid) throw fail(400, "Vali õpilane.");
  const studentSnap = await db.collection("students").doc(sid).get();
  if (!studentSnap.exists) throw fail(404, "Õpilast ei leitud.");
  const student = studentSnap.data();
  if (student.active === false || student.mergedInto) throw fail(409, "Õpilane on arhiveeritud.");
  if (!teacherMayInvite(student, actor)) throw fail(403, "Õpilane ei ole sulle määratud.");
  const workRef = db.collection("guestSheetWorks").doc(workId);
  const assignmentRef = db.collection("worksheetAssignments").doc();
  return db.runTransaction(async (tx) => {
    const workSnap = await tx.get(workRef);
    if (!workSnap.exists) throw fail(404, "Tööd ei leitud.");
    const work = workSnap.data();
    if (work.linkedAssignmentId) throw fail(409, `Töö on juba seotud õpilasega ${work.linkedStudentName || ""}.`.trim());
    const sheetSnap = await tx.get(db.collection("sheetLinkSheets").doc(work.linkId));
    const link = sheetSnap.exists ? sheetSnap.data() : null;
    const worksheetDoc = link?.worksheetDoc;
    if (!worksheetDoc?.blocks?.length) throw fail(409, "Töö leht ei ole enam alles.");
    const nowIso = new Date(nowMs).toISOString();
    const done = work.status === "done";
    const lessonTitle = work.lessonTitle || link?.lessonTitle || "Tund";
    tx.create(assignmentRef, {
      lessonId: work.lessonId,
      lessonTitle,
      phase: work.phase,
      subject: (link && link.subject) || student.subject || "Eesti keel",
      level: (link && link.level) || student.level || "",
      topic: lessonTitle,
      curriculumId: link?.curriculumId || "",
      curriculumTitle: link?.curriculumTitle || "",
      worksheetDoc,
      files: [],
      studentId: sid,
      studentName: cleanText(student.name) || "",
      assignedBy: actor.uid,
      assignedByName: cleanText(actor.name) || "",
      assignedAt: nowIso,
      dueDate: "",
      note: `Tehtud lingi kaudu: ${work.name || "külaline"}`,
      status: done ? "done" : "in_progress",
      score: done ? (work.score || null) : null,
      completedAt: done ? (work.completedAt || nowIso) : null,
      answers: work.answers || {},
      errorLog: work.errorLog || [],
      ...(work.selfAssessment ? { selfAssessment: { ...work.selfAssessment, submittedAt: work.selfAssessment.submittedAt || nowIso } } : {}),
      seenByTeacher: true,
      updatedAt: nowIso,
      source: "guest_link",
      guestWorkId: workRef.id,
      guestName: work.name || "",
    });
    tx.update(workRef, {
      linkedAssignmentId: assignmentRef.id,
      linkedStudentId: sid,
      linkedStudentName: cleanText(student.name) || "",
      linkedBy: actor.uid,
      linkedAt: FieldValue.serverTimestamp(),
    });
    return { assignmentId: assignmentRef.id, studentId: sid, studentName: cleanText(student.name) || "" };
  });
}

// ---- the guest (no account): the token opens the link, the work secret opens one work

async function linkByToken(db, token, nowMs) {
  if (!validTokenShape(token)) throw fail(400, "Link ei ole õige.");
  const tokenSnap = await db.collection("sheetLinkTokens").doc(sha256(token)).get();
  if (!tokenSnap.exists) throw fail(404, "Linki ei leitud. Palu õpetajalt uus link.");
  const { key, linkId } = tokenSnap.data();
  const linkRef = db.collection("sheetLinks").doc(key);
  const linkSnap = await linkRef.get();
  const link = linkSnap.exists ? linkSnap.data() : null;
  if (!link || link.linkId !== linkId) throw fail(410, "Õpetaja tegi uue lingi. Palu õpetajalt uus link.");
  const state = linkState(link, nowMs);
  if (state === "cancelled") throw fail(410, "Õpetaja tühistas selle lingi.");
  if (state === "expired") throw fail(410, "Link on aegunud. Palu õpetajalt uus link.");
  return { linkRef, link };
}

const guestSheet = (link, sheet) => ({
  lessonTitle: link.lessonTitle,
  phase: link.phase,
  phaseLabel: PHASE_LABELS[link.phase] || "",
  subject: link.subject,
  level: link.level,
  worksheetDoc: sheet?.worksheetDoc || null,
  expiresAt: millis(link.expiresAt),
});

const guestWork = (id, work) => ({
  id,
  name: work.name,
  status: work.status === "done" ? "done" : "in_progress",
  answers: work.answers || {},
  score: work.score || null,
  errorLog: work.errorLog || [],
  completedAt: work.completedAt || "",
  selfAssessment: work.selfAssessment || null,
});

async function openWork(db, link, workId, secret) {
  if (!validId(workId) || !secret) throw fail(403, "Töö ei ole selles seadmes.");
  const ref = db.collection("guestSheetWorks").doc(workId);
  const snap = await ref.get();
  const work = snap.exists ? snap.data() : null;
  // a wrong secret and a work of another link look the same: no hint which works exist
  if (!work || work.linkId !== link.linkId || !crypto.timingSafeEqual(Buffer.from(work.secretHash), Buffer.from(sha256(secret)))) throw fail(403, "Töö ei ole selles seadmes.");
  return { ref, work };
}

// the page /l/<token>: the sheet, and the work of this device when it has one
async function openSheetLink({ db, token, workId = "", secret = "", nowMs = Date.now() }) {
  const { link } = await linkByToken(db, token, nowMs);
  const sheetSnap = await db.collection("sheetLinkSheets").doc(link.linkId).get();
  if (!sheetSnap.exists || !sheetSnap.data().worksheetDoc?.blocks?.length) throw fail(410, "Lehte ei leitud. Palu õpetajalt uus link.");
  let work = null;
  if (workId) {
    try { const opened = await openWork(db, link, workId, secret); work = guestWork(workId, opened.work); } catch { work = null; }
  }
  return { sheet: guestSheet(link, sheetSnap.data()), work };
}

// „Alusta”: a new work with the guest's name; the secret goes back once and stays on the device
async function startGuestWork({ db, FieldValue, token, name, nowMs = Date.now() }) {
  const cleanedName = cleanName(name);
  const { linkRef, link } = await linkByToken(db, token, nowMs);
  const workRef = db.collection("guestSheetWorks").doc();
  const secret = crypto.randomBytes(24).toString("base64url");
  await db.runTransaction(async (tx) => {
    const snap = await tx.get(linkRef);
    const current = snap.data();
    if (!current || current.linkId !== link.linkId) throw fail(410, "Õpetaja tegi uue lingi. Palu õpetajalt uus link.");
    if ((Number(current.workCount) || 0) >= MAX_WORKS_PER_LINK) throw fail(429, "Selle lingiga on tehtud juba palju töid. Palu õpetajalt uus link.");
    const sameHour = nowMs - (Number(current.hourStart) || 0) < 3_600_000;
    const hourCount = sameHour ? (Number(current.hourCount) || 0) : 0;
    if (hourCount >= MAX_NEW_WORKS_PER_HOUR) throw fail(429, "Liiga palju uusi töid lühikese aja jooksul. Proovi hiljem uuesti.");
    tx.update(linkRef, { workCount: (Number(current.workCount) || 0) + 1, hourStart: sameHour ? current.hourStart : nowMs, hourCount: hourCount + 1 });
    tx.create(workRef, {
      linkKey: linkRef.id,
      linkId: link.linkId,
      lessonId: link.lessonId,
      lessonTitle: link.lessonTitle,
      phase: link.phase,
      name: cleanedName,
      secretHash: sha256(secret),
      status: "in_progress",
      answers: {},
      score: null,
      errorLog: [],
      completedAt: "",
      selfAssessment: null,
      createdAt: FieldValue.serverTimestamp(),
      createdAtMs: nowMs,
      updatedAtMs: nowMs,
      saveWindowStart: nowMs,
      saveWindowCount: 0,
      linkedAssignmentId: "",
    });
  });
  return { workId: workRef.id, secret, work: guestWork(workRef.id, { name: cleanedName, status: "in_progress", answers: {} }) };
}

function rateLimit(work, nowMs) {
  const sameMinute = nowMs - (Number(work.saveWindowStart) || 0) < 60_000;
  const used = sameMinute ? (Number(work.saveWindowCount) || 0) : 0;
  if (used >= MAX_SAVES_PER_MINUTE) throw fail(429, "Liiga palju salvestusi. Oota hetk.");
  return { saveWindowStart: sameMinute ? work.saveWindowStart : nowMs, saveWindowCount: used + 1 };
}

// autosave / „Salvesta”: like homework.saveWorksheetDraft — a handed-in work is never turned back
async function saveGuestWork({ db, token, workId, secret, answers, recordingPrefix = () => "", nowMs = Date.now() }) {
  const { link } = await linkByToken(db, token, nowMs);
  const { ref } = await openWork(db, link, workId, secret);
  const clean = cleanAnswers(answers, { recordingPrefix: recordingPrefix(workId) });
  return db.runTransaction(async (tx) => {
    const current = (await tx.get(ref)).data();
    if (current.status === "done") return { ...guestWork(workId, current), skipped: true };
    tx.update(ref, { answers: clean, status: "in_progress", updatedAtMs: nowMs, ...rateLimit(current, nowMs) });
    return { status: "in_progress", answers: clean };
  });
}

// „Esita õpetajale”: the player's automatic check is stored with the answers; once only
async function submitGuestWork({ db, token, workId, secret, answers, score, errorLog, recordingPrefix = () => "", nowMs = Date.now() }) {
  const { link } = await linkByToken(db, token, nowMs);
  const { ref } = await openWork(db, link, workId, secret);
  const clean = cleanAnswers(answers, { recordingPrefix: recordingPrefix(workId) });
  const cleanedScore = cleanScore(score);
  const log = cleanErrorLog(errorLog);
  return db.runTransaction(async (tx) => {
    const current = (await tx.get(ref)).data();
    if (current.status === "done") return { ...guestWork(workId, current), alreadyDone: true };
    const completedAt = new Date(nowMs).toISOString();
    const payload = { status: "done", answers: clean, score: cleanedScore, errorLog: log, completedAt, updatedAtMs: nowMs };
    tx.update(ref, { ...payload, ...rateLimit(current, nowMs) });
    return payload;
  });
}

async function assessGuestWork({ db, token, workId, secret, difficulty, comment, nowMs = Date.now() }) {
  const { link } = await linkByToken(db, token, nowMs);
  const { ref, work } = await openWork(db, link, workId, secret);
  if (work.status !== "done") throw fail(409, "Esita tööleht enne tagasisidet.");
  const selfAssessment = { ...cleanSelfAssessment({ difficulty, comment }), submittedAt: new Date(nowMs).toISOString() };
  await ref.update({ selfAssessment, updatedAtMs: nowMs });
  return selfAssessment;
}

// a speaking task's recording: into Storage under the work (no client Storage rule — the url's download token reads it)
async function uploadGuestRecording({ db, bucket, token, workId, secret, blockId, contentType, data, nowMs = Date.now() }) {
  const { link } = await linkByToken(db, token, nowMs);
  const { work } = await openWork(db, link, workId, secret);
  if (work.status === "done") throw fail(409, "Töö on juba esitatud.");
  const type = String(contentType || "").split(";")[0];
  if (!/^audio\/[a-z0-9.+-]+$/.test(type)) throw fail(400, "Salvestus ei ole helifail.");
  const bytes = Buffer.from(String(data || ""), "base64");
  if (!bytes.length) throw fail(400, "Salvestus on tühi.");
  if (bytes.length > MAX_RECORDING_BYTES) throw fail(413, "Salvestus on liiga pikk. Salvesta lühem vastus.");
  const extension = type.includes("mp4") ? "m4a" : type.includes("ogg") ? "ogg" : "webm";
  const safeBlock = String(blockId || "plokk").replace(/[^\w-]+/g, "-").slice(0, 40);
  const path = `guestSheetWorks/${workId}/rec_${safeBlock}_${nowMs}.${extension}`;
  const downloadToken = crypto.randomUUID();
  await bucket.file(path).save(bytes, { resumable: false, metadata: { contentType: type, metadata: { firebaseStorageDownloadTokens: downloadToken } } });
  return { url: `${recordingPrefixOf(bucket.name, workId)}${encodeURIComponent(path.split("/").pop())}?alt=media&token=${downloadToken}` };
}

function recordingPrefixOf(bucketName, workId) {
  return `https://firebasestorage.googleapis.com/v0/b/${bucketName}/o/${encodeURIComponent(`guestSheetWorks/${workId}/`)}`;
}

module.exports = {
  LIFETIME_MS, MAX_NAME, MAX_NEW_WORKS_PER_HOUR, MAX_SAVES_PER_MINUTE, MAX_WORKS_PER_LINK, PHASES,
  assessGuestWork, cancelSheetLink, cleanAnswers, cleanErrorLog, cleanName, cleanScore, createSheetLink, linkKey,
  linkWorkToStudent, newToken, openSheetLink, recordingPrefixOf, saveGuestWork, sha256, sheetLinkStatus, sheetUrl,
  staffWorkView, startGuestWork, submitGuestWork, uploadGuestRecording, validTokenShape,
};
