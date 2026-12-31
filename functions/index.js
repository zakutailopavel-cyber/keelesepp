/**
 * KeeleSepp — Firebase Cloud Functions
 * Google Calendar OAuth2 Integration
 *
 * Endpoints:
 *  GET  /api/gcal/auth-url          → returns OAuth URL for teacher to connect
 *  GET  /api/gcal/callback           → handles OAuth callback, saves tokens
 *  POST /api/gcal/sync               → syncs calendar events to Firestore
 *  POST /api/gcal/disconnect         → removes tokens for a teacher
 *  GET  /api/gcal/status             → returns connection status for a user
 *
 * Scheduled:
 *  syncAllCalendars                  → runs every hour, syncs all connected teachers
 */

const functions = require("firebase-functions/v1");
const { appToday } = require("./local-date-core");
const admin = require("firebase-admin");
const { FieldValue } = require("firebase-admin/firestore");
// googleapis is heavy (~0.5 s to load locally, several seconds on a small function instance) and only the calendar
// code uses it: it loads on first use, so the cold start of every other function (finance, lessons…) is shorter
let googleModule = null;
const googleApis = () => (googleModule ||= require("googleapis").google);
const nodemailer = require("nodemailer");
const { runInvoiceReminderBatch } = require("./invoice-reminder-batch-core");
const { hasSubjectBilling, planForSubjectBilling } = require("./subject-billing-core");
const { mainSubject } = require("./student-enrollments-core");
const { lessonTakesToken, lessonTokenCost, creditBlocker, tokenPackageId, tokenPackageRecord, tokenInvoiceParts, isCombinedTokenInvoice, isTokenInvoice, packageForOwedLesson, tokenBacklogLessonIds, tokenSubjectKey, lessonSubject, owedWithoutPackage, firstPackageValidFrom, tokenBacklogRequestId } = require("./lesson-tokens-core");
const { lessonFormat, packageTiersForFormat } = require("./direction-format-core");
const crypto = require("crypto");
const {
  buildCreditNotePdf,
  composeCreditNoteEmail,
  creditNoteFileName,
} = require("./credit-note-document");
const {
  buildInvoicePdf,
  invoiceFileName,
} = require("./invoice-document");
const dueDayCore = require("./due-day-core");
const linkpay = require("./linkpay-core");
const issuerCore = require("./invoice-issuer-core");
const invoiceReminderEmail = require("./invoice-reminder-email-core");
const invoiceIssuer = require("./invoice-issuer");
const liveTurnCore = require("./live-turn-core");
const { invoiceNumberingPlan } = require("./invoice-numbering-core");
const { expenseDocumentRecord, expenseRecord } = require("./expenses-core");
const { DEFAULT_ACCOUNTS } = require("./accounting-chart");
const accountingCore = require("./accounting-core");
const purchasesCore = require("./purchases-core");
const accountingPartnersCore = require("./accounting-partners-core");
const invoiceCorrectionCore = require("./invoice-correction-core");
const studentLeaveCore = require("./student-leave-core");
const inf3Core = require("./inf3-core");
const {
  classifyAccountIntegrity,
  classifyLessonDataQuality,
  classifyStudentOwnedRecords,
  normalizedIdentity,
} = require("./data-quality-core");
const {
  accountantExportArchive,
  billingFingerprint,
  periodCloseProjection,
} = require("./period-close-core");
const { financialAnalyticsSnapshot } = require("./financial-analytics-core");
const {
  buildLessonInvoiceLines,
  centsToAmount,
  creditAfterApplication,
  creditAfterRefund,
  creditAfterRestoration,
  financialPeriodReviewSnapshot,
  invoiceAfterLessonCredit,
  creditedInvoicePaymentError,
  invoiceFinancialPatch,
  invoiceIsFullyCredited,
  invoiceOriginalAmountCents,
  lessonBillingDispositionPatch,
  lessonIsBillable,
  normalizeAllocations,
  normalizeBankDistribution,
  packageBalanceAfterEntry,
  packageBalanceAfterLessonMovement,
  paymentDocumentRecord,
  paymentLineAllocationPlan,
  paymentNetAmountCents,
  planInvoiceOverpaymentTransfer,
  positiveInteger,
  selectBillableLessons,
  selectStudentPackageForLesson,
  tariffAssignmentPlan,
  toCents,
  validIsoDate,
  validIsoMonth,
} = require("./finance-core");
const paymentGuards = require("./payment-guards-core");
const {
  GOOGLE_SCOPE_EVENTS_OWNED,
  hasCalendarWriteScope,
  normalizeCalendarName,
  extractCalendarStudentName,
  scheduleToGoogleEvent,
  scheduleSyncFingerprint,
  managedGoogleScheduleId,
  isKeeleSeppManagedGoogleEvent,
  isGoogleGoneError,
  isGoogleRejectedError,
  googleRecurrenceExcludedDates,
  googleOriginalOccurrenceDate,
  managedGoogleOccurrenceExceptionId,
  googleOccurrenceExceptionSchedule,
  googleNativeExclusionState,
  explicitlyDeletedGoogleEventIds,
  shouldApplyExplicitGoogleDeletion,
  preserveLessonResultDuringGoogleImport,
  eligibleGroupLessons,
  groupLessonLinkId,
  groupLessonToGoogleEvent,
  groupLessonSyncFingerprint,
  isKeeleSeppGroupGoogleEvent,
  safeCalendarReturnUrl,
  calendarReturnUrlWithStatus,
  importedLessonGoogleAction,
} = require("./calendar-sync-core");
const {
  buildOperationalAlerts,
  heartbeatDeltaSeconds,
  hourlyRateCents,
  payAmountCents,
  workDurationMinutes,
} = require("./staff-operations-core");
const { collectTrustedRoles, isDisabledProfile, hasActiveProfile } = require("./auth-core");
const { originAllowed } = require("./cors-origin-core");
const {
  accountCardTeacher,
  decidedReviewChildNames,
  reviewAlreadyDecided,
  normalizeEmail: normalizeAccountEmail,
  normalizeName: normalizeAccountName,
  planParentChildBootstrap,
  planStudentAccountBootstrap,
  publicBootstrapResult,
  possibleExistingNotice,
  reviewClosedByBootstrap,
} = require("./account-bootstrap-core");
const {
  lessonCompletionCounterDelta,
  lessonMutationSignature,
  normalizedLessonStatus,
  scheduleStatusForLesson,
  isRecurringSchedule,
  lessonRemovalPlan,
  stableLessonDocumentId,
} = require("./lesson-record-core");
const { planTeacherScopeBackfill } = require("./teacher-scope-core");
const { planTeacherFutureScheduleClear, teacherOwnsRecord } = require("./schedule-clear-core");
const {
  findStudentDuplicateGroups,
  mergeStudentProfileData,
  mergeGroupStudentReferences,
  normalizedStudentMergeInput,
  parentAccountIds,
  studentAccountIds,
  studentMergeOwnership,
  uniqueIds,
} = require("./student-merge-core");
const { planPricePrivacy, lessonPriceFor } = require("./price-privacy-core");
const invoicePayer = require("./invoice-payer-core");
const {
  metaSendRequest,
  replyInput: normalizeMetaReply,
  replyMatchesConversation,
  verifyMetaSignature,
  webhookMessages,
  webhookSummary,
} = require("./meta-messaging-core");

admin.initializeApp();
const db = admin.firestore();
const APP_TIME_ZONE = process.env.APP_TIME_ZONE || "Europe/Tallinn";
const STAFF_ROLES = new Set(["teacher", "admin"]);
const SUPER_ADMIN_EMAILS = new Set(
  (process.env.SUPER_ADMIN_EMAILS || "zakutailo.pavel@gmail.com")
    .split(",")
    .map(v => v.trim().toLowerCase())
    .filter(Boolean),
);
const DEFAULT_ALLOWED_ORIGINS = [
  "https://keelesepp.vercel.app",
  "https://keelesepp-crm-v2.vercel.app",
  "https://epkoolitus.ee",
  "https://www.epkoolitus.ee",
  "https://crm.epkoolitus.ee",
  "http://localhost:3000",
  "http://localhost:5173",
  "http://localhost:8080",
  "http://127.0.0.1:8765",
  "http://127.0.0.1:8766",
];
// Company details on invoices and e-mails (layout and data of the first KeeleSepp version; school e-mail and phone
// instead of the owner's personal address — owner 2026-10-07).
const PAYMENT_DETAILS = {
  company: "E&P Koolitus OÜ",
  regCode: "17270880",
  address: "Harju maakond, Saue vald, Laagri alevik, Nõlvaku põik 3b, 76401",
  email: "info@epkoolitus.ee",
  phone: "+372 5434 4155",
  iban: "EE917700771011885682",
  bank: "LHV Pank AS",
  swift: "LHVBEE22",
  // legacy day (invoices due before 2027-01); new due dates follow due-day-core.js (the 10th; owner 2026-12-23)
  paymentDueDay: 10,
  lateFeePerDay: "0,0%",
  issuer: "Pavel Zakutailo",
};
const MAIL_FROM = process.env.MAIL_FROM || `KeeleSepp <${PAYMENT_DETAILS.email}>`;
const MAIL_REPLY_TO = process.env.MAIL_REPLY_TO || "info@epkoolitus.ee";
const SMTP_DEFAULTS = {
  host: "smtp.zone.eu",
  port: "465",
  secure: "true",
  user: "info@epkoolitus.ee",
  from: "KeeleSepp <info@epkoolitus.ee>",
};
const APP_BASE_URL = process.env.APP_BASE_URL || "https://crm.epkoolitus.ee/";
const CRM_ORIGIN = process.env.CRM_ORIGIN || "https://crm.epkoolitus.ee";
const INVOICE_REMINDER_INTERVAL_DAYS = Number(process.env.INVOICE_REMINDER_INTERVAL_DAYS || 3);

// ── CONFIG ────────────────────────────────────────────────────
const getConfig = () => ({
  clientId:     process.env.GCAL_CLIENT_ID,
  clientSecret: process.env.GCAL_CLIENT_SECRET,
  redirectUri:  process.env.GCAL_REDIRECT_URI ||
                "https://us-central1-keelesepp-5136b.cloudfunctions.net/gcalApi/gcal/callback",
});

// ── OAUTH CLIENT ──────────────────────────────────────────────
function getOAuthClient() {
  const cfg = getConfig();
  return new (googleApis().auth.OAuth2)(cfg.clientId, cfg.clientSecret, cfg.redirectUri);
}

const calendarConnectionRef = uid => db.collection("calendarConnections").doc(uid);
// The OAuth callback returns to the CRM page the teacher started from (v2 settings or v1), else v1.
const calendarReturnUrl = (status, returnTo = "") => calendarReturnUrlWithStatus(
  safeCalendarReturnUrl(returnTo, allowedCorsOrigins(), APP_BASE_URL),
  status,
);

function publicCalendarMetadata(connection = {}) {
  const writeEnabled = Boolean(
    connection.writeEnabled || hasCalendarWriteScope(connection.grantedScopes),
  );
  return {
    connected: Boolean(connection.connected),
    provider: "google",
    direction: writeEnabled ? "two_way" : "google_to_keelesepp",
    writeEnabled,
    requiresWriteConsent: Boolean(connection.connected) && !writeEnabled,
    connectedAt: connection.connectedAt || null,
    lastSyncAt: connection.lastSyncAt || null,
    lastSyncCount: Number(connection.lastSyncCount || 0),
    lastSyncSkipped: Number(connection.lastSyncSkipped || 0),
    lastSyncRemoved: Number(connection.lastSyncRemoved || 0),
    lastSyncCancelled: Number(connection.lastSyncCancelled || 0),
    lastSyncExceptions: Number(connection.lastSyncExceptions || 0),
    lastSyncError: connection.lastSyncError || "",
    lastPushAt: connection.lastPushAt || null,
    lastPushError: connection.lastPushError || "",
    syncGroups: connection.syncGroups !== false,
    lastGroupPushAt: connection.lastGroupPushAt || null,
    lastGroupPushError: connection.lastGroupPushError || "",
  };
}

// users/{uid} is readable by every teacher: the old OAuth tokens kept there before the move to calendarConnections are
// removed whenever the public metadata is written (a merge alone kept them, owner 2026-10-21)
const LEGACY_TOKEN_FIELDS_DELETE = () => Object.fromEntries(["accessToken", "refreshToken", "expiryDate", "access_token", "refresh_token", "expiry_date", "id_token", "scope", "token_type"].map(key => [key, FieldValue.delete()]));

async function loadCalendarConnection(uid, { migrateLegacy = true } = {}) {
  const privateRef = calendarConnectionRef(uid);
  const userRef = db.collection("users").doc(uid);
  const privateSnap = await privateRef.get();
  if (privateSnap.exists && privateSnap.data()?.refreshToken) {
    const connection = privateSnap.data();
    if (migrateLegacy) {
      await userRef.set({ gcal: { ...publicCalendarMetadata(connection), ...LEGACY_TOKEN_FIELDS_DELETE() } }, { merge: true });
    }
    return connection;
  }

  const userSnap = await userRef.get();
  const legacy = userSnap.data()?.gcal || {};
  if (!legacy.refreshToken) return null;

  const migrated = {
    connected: legacy.connected !== false,
    provider: "google",
    accessToken: legacy.accessToken || legacy.access_token || "",
    refreshToken: legacy.refreshToken || legacy.refresh_token || "",
    expiryDate: legacy.expiryDate || legacy.expiry_date || null,
    connectedAt: legacy.connectedAt || new Date().toISOString(),
    lastSyncAt: legacy.lastSyncAt || null,
    lastSyncCount: Number(legacy.lastSyncCount || 0),
    lastSyncSkipped: Number(legacy.lastSyncSkipped || 0),
    lastSyncRemoved: Number(legacy.lastSyncRemoved || 0),
    lastSyncCancelled: Number(legacy.lastSyncCancelled || 0),
    lastSyncExceptions: Number(legacy.lastSyncExceptions || 0),
    lastSyncError: legacy.lastSyncError || "",
    grantedScopes: "",
    writeEnabled: false,
    lastPushAt: null,
    lastPushError: "",
    migratedAt: new Date().toISOString(),
  };
  if (migrateLegacy) {
    await privateRef.set(migrated, { merge: true });
    await userRef.set({ gcal: { ...publicCalendarMetadata(migrated), ...LEGACY_TOKEN_FIELDS_DELETE() } }, { merge: true });
  }
  return migrated;
}

async function saveCalendarConnection(uid, connection, { merge = true } = {}) {
  let existing = {};
  if (merge) {
    const existingSnap = await calendarConnectionRef(uid).get();
    existing = existingSnap.exists ? existingSnap.data() : {};
  }
  const grantedScopes = connection.grantedScopes || existing.grantedScopes || "";
  const next = {
    ...existing,
    ...connection,
    connected: connection.connected !== false,
    provider: "google",
    grantedScopes,
    writeEnabled: Boolean(
      connection.writeEnabled
      || existing.writeEnabled
      || hasCalendarWriteScope(grantedScopes),
    ),
    updatedAt: new Date().toISOString(),
  };
  await calendarConnectionRef(uid).set(next, { merge });
  await db.collection("users").doc(uid).set({
    gcal: { ...publicCalendarMetadata(next), ...LEGACY_TOKEN_FIELDS_DELETE() },
  }, { merge: true });
  return next;
}

async function authorizedGoogleCalendar(uid, connection) {
  const oauth2 = getOAuthClient();
  oauth2.setCredentials({
    access_token: connection.accessToken || connection.access_token,
    refresh_token: connection.refreshToken || connection.refresh_token,
    expiry_date: connection.expiryDate || connection.expiry_date,
  });
  const refreshed = await oauth2.getAccessToken();
  if (refreshed.res?.data?.access_token) {
    await calendarConnectionRef(uid).set({
      accessToken: refreshed.res.data.access_token,
      expiryDate: refreshed.res.data.expiry_date || connection.expiryDate || null,
      updatedAt: new Date().toISOString(),
    }, { merge: true });
  }
  return googleApis().calendar({ version: "v3", auth: oauth2 });
}

// ── HELPERS ───────────────────────────────────────────────────
function allowedCorsOrigins() {
  return [
    ...DEFAULT_ALLOWED_ORIGINS,
    ...(process.env.ALLOWED_ORIGINS || "").split(",").map(v => v.trim()).filter(Boolean),
  ];
}

function applyCors(req, res) {
  const origin = req.get("Origin");
  if (origin && originAllowed(origin, allowedCorsOrigins())) {
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Vary", "Origin");
  }
  res.set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.set("X-Content-Type-Options", "nosniff");
}

function httpError(status, message) {
  const err = new Error(message);
  err.status = status;
  return err;
}

function sendError(res, err) {
  const status = err.status || 500;
  if (status >= 500) console.error("Unhandled request error:", err);
  const payload = { error: status >= 500 ? "Internal error" : err.message };
  if (status < 500 && err.details) payload.details = err.details;
  res.status(status).json(payload);
}

async function requireFirebaseUser(req) {
  const header = req.get("Authorization") || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match) throw httpError(401, "Firebase ID token required");
  try {
    return await admin.auth().verifyIdToken(match[1], true);
  } catch (e) {
    throw httpError(401, "Invalid Firebase ID token");
  }
}

function isSuperAdmin(decoded) {
  return SUPER_ADMIN_EMAILS.has(String(decoded.email || "").toLowerCase());
}

// „Arve väljastaja” (owner 2026-11-09, docs/ACCOUNTING.md „FIE arved”): FIE invoices are the owner's own. Anyone else —
// other administrators and the bookkeeper — gets the same 404 as for a missing invoice.
function actorIsOwner(actor) {
  return Boolean(actor?.decoded && isSuperAdmin(actor.decoded));
}

function assertInvoiceVisible(actor, invoice) {
  if (issuerCore.isFieInvoice(invoice) && !actorIsOwner(actor)) throw httpError(404, "Invoice not found");
}

// company money (bank lines, advances, the cash box, card payments, credit notes) never touches an FIE invoice
function assertCompanyInvoice(actor, invoice, message = "FIE arvega seda toimingut ei tehta (ettevõtte raha ja dokumendid).") {
  assertInvoiceVisible(actor, invoice);
  if (issuerCore.isFieInvoice(invoice)) throw httpError(409, message);
}

function decideIssuerOrThrow(args) {
  try {
    return issuerCore.decideIssuer(args);
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
}

async function requireCalendarOwner(req, uid, { staffOnly = true } = {}) {
  const decoded = await requireFirebaseUser(req);
  if (decoded.uid !== uid && !isSuperAdmin(decoded)) throw httpError(403, "Forbidden");
  const snap = await db.collection("users").doc(uid).get();
  const profile = snap.exists ? snap.data() : {};
  if (isDisabledProfile(profile)) throw httpError(403, "Account disabled");
  const role = profile.role || decoded.role || "";
  if (staffOnly && !STAFF_ROLES.has(role) && !isSuperAdmin(decoded)) {
    throw httpError(403, "Teacher or admin access required");
  }
  return { decoded, profile, role };
}

function configValue(...values) {
  return values.find(value => value !== undefined && value !== null && String(value).trim() !== "");
}

function configBool(value, fallback = false) {
  if (value === undefined || value === null || String(value).trim() === "") return fallback;
  return ["1", "true", "yes", "y", "on"].includes(String(value).trim().toLowerCase());
}

// any approved, active school account (student, parent, staff); the super-admin always passes
async function requireActiveUser(req) {
  const decoded = await requireFirebaseUser(req);
  if (isSuperAdmin(decoded)) return decoded;
  const snap = await db.collection("users").doc(decoded.uid).get();
  if (!hasActiveProfile(snap.exists, snap.exists ? snap.data() : {})) throw httpError(403, "Account not active");
  return decoded;
}

// /own-word: an active account as requireActiveUser, or a student / link guest in a lesson now (own-word-access.js);
// an account switched off by hand (`disabled: true`) or rejected never passes; one still pending approval passes only in a lesson.
// → { decoded, quotaKey }
async function requireOwnWordCaller(req) {
  const decoded = await requireFirebaseUser(req);
  if (isSuperAdmin(decoded)) return { decoded, quotaKey: decoded.uid };
  const snap = await db.collection("users").doc(decoded.uid).get();
  const profile = snap.exists ? snap.data() : {};
  if (profile.disabled === true || profile.approvalStatus === "rejected") throw httpError(403, "Account disabled");
  const { ownWordAccess } = require("./own-word-access");
  const access = await ownWordAccess({ db, decoded, activeProfile: hasActiveProfile(snap.exists, profile) });
  if (!access) throw httpError(403, "Account not active");
  return { decoded, quotaKey: access.quotaKey };
}

async function requireStaffUser(req) {
  const decoded = await requireFirebaseUser(req);
  const snap = await db.collection("users").doc(decoded.uid).get();
  const profile = snap.exists ? snap.data() : {};
  if (isDisabledProfile(profile)) throw httpError(403, "Account disabled");
  const roles = collectTrustedRoles(profile, decoded);
  if (!isSuperAdmin(decoded) && ![...roles].some(role => STAFF_ROLES.has(role))) {
    throw httpError(403, "Teacher or admin access required");
  }
  return { decoded, profile, roles };
}

async function requireAdminUser(req) {
  const actor = await requireStaffUser(req);
  if (!isSuperAdmin(actor.decoded) && !actor.roles.has("admin")) {
    throw httpError(403, "Administrator access required");
  }
  return actor;
}

// „Ava arve PDF” (owner 2026-11-09): the administrator, or whoever reads the invoice in Firestore as its owner (rule
// ownsInvoice). Anyone else — teachers included — gets the same 404 as a missing invoice.
async function requireInvoiceDocumentReader(req, invoiceId) {
  const decoded = await requireFirebaseUser(req);
  const snap = await db.collection("users").doc(decoded.uid).get();
  const profile = snap.exists ? snap.data() : {};
  if (isDisabledProfile(profile)) throw httpError(403, "Account disabled");
  const roles = collectTrustedRoles(profile, decoded);
  if (isSuperAdmin(decoded)) return;
  if (!invoiceId) throw httpError(400, "invoiceId required");
  const invoiceSnap = await db.collection("invoices").doc(String(invoiceId)).get();
  const invoice = invoiceSnap.exists ? invoiceSnap.data() : null;
  // another administrator reads every company invoice, never an FIE one (the owner's own)
  if (roles.has("admin") && !(invoice && issuerCore.isFieInvoice(invoice))) return;
  const student = invoice?.studentId ? await loadInvoiceStudent(invoice) : null;
  const owner = invoice && linkpay.ownsInvoiceDocument(invoice, student, {
    uid: decoded.uid, email: decoded.email, emailVerified: decoded.email_verified === true,
    linkedStudentIds: Array.isArray(profile.linkedStudentIds) ? profile.linkedStudentIds : [],
  });
  if (!owner) throw httpError(404, "Arvet ei leitud.");
}

// the administrator or the bookkeeper (role finance is not a staff role, so requireStaffUser would refuse it)
async function requireAccountingUser(req) {
  const decoded = await requireFirebaseUser(req);
  const snap = await db.collection("users").doc(decoded.uid).get();
  const profile = snap.exists ? snap.data() : {};
  if (isDisabledProfile(profile)) throw httpError(403, "Account disabled");
  const roles = collectTrustedRoles(profile, decoded);
  if (!isSuperAdmin(decoded) && !roles.has("admin") && !roles.has("finance")) {
    throw httpError(403, "Administrator or bookkeeper access required");
  }
  return { decoded, profile, roles };
}

function actorSnapshot(actor) {
  return {
    uid: actor.decoded.uid,
    email: String(actor.decoded.email || "").toLowerCase(),
    name: actor.profile.displayName || actor.decoded.name || actor.decoded.email || "",
    role: isSuperAdmin(actor.decoded) ? "admin" : [...actor.roles].sort().join(","),
  };
}

function cleanRequestId(value) {
  const id = String(value || "").trim();
  if (!/^[A-Za-z0-9_-]{12,120}$/.test(id)) {
    throw httpError(400, "Valid requestId required");
  }
  return id;
}

function cleanText(value, maxLength = 500) {
  return String(value || "").trim().slice(0, maxLength);
}

async function assertFinancialDateOpen(transaction, value) {
  const date = validIsoDate(String(value || "").slice(0, 10), "financial date");
  const lockSnap = await transaction.get(db.collection("financialLockedDates").doc(date));
  if (lockSnap.exists) throw httpError(409, `Financial period ${date.slice(0, 7)} is closed`);
  return date;
}

async function createTariffVersion({
  actor,
  name,
  unitPrice,
  effectiveFrom,
  requestId,
}) {
  const mutationId = cleanRequestId(requestId);
  const cleanName = cleanText(name, 120);
  if (!cleanName) throw httpError(400, "Tariff name required");
  const unitPriceCents = toCents(unitPrice, "tariff unit price");
  const cleanEffectiveFrom = validIsoDate(effectiveFrom, "effectiveFrom");
  const signature = crypto.createHash("sha256").update(JSON.stringify({
    name: cleanName,
    unitPriceCents,
    effectiveFrom: cleanEffectiveFrom,
    billingModel: "per_lesson",
    currency: "EUR",
  })).digest("hex");
  const tariffRef = db.collection("tariffs").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existing = await transaction.get(tariffRef);
    if (existing.exists) {
      if (existing.data().creationSignature !== signature) {
        throw httpError(409, "requestId already used for a different tariff");
      }
      return { tariff: { id: existing.id, ...existing.data() }, idempotent: true };
    }
    const tariff = {
      name: cleanName,
      billingModel: "per_lesson",
      unitPriceCents,
      unitPrice: centsToAmount(unitPriceCents),
      currency: "EUR",
      effectiveFrom: cleanEffectiveFrom,
      status: "active",
      creationSignature: signature,
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
    };
    transaction.create(tariffRef, tariff);
    transaction.create(auditRef, {
      entityType: "tariff",
      entityId: tariffRef.id,
      action: "tariff.version_created",
      tariffId: tariffRef.id,
      tariffName: cleanName,
      unitPriceCents,
      unitPrice: tariff.unitPrice,
      effectiveFrom: cleanEffectiveFrom,
      actor: actorData,
      reason: "Versioned tariff created",
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { tariff: { id: tariffRef.id, ...tariff }, idempotent: false };
  });
}

async function assignStudentTariff({
  actor,
  studentId,
  tariffId,
  effectiveFrom,
  requestId,
}) {
  const mutationId = cleanRequestId(requestId);
  const cleanStudentId = String(studentId || "").trim();
  const cleanTariffId = String(tariffId || "").trim();
  if (!cleanStudentId) throw httpError(400, "studentId required");
  if (!cleanTariffId) throw httpError(400, "tariffId required");
  const cleanEffectiveFrom = validIsoDate(effectiveFrom, "effectiveFrom");
  const signature = crypto.createHash("sha256").update(JSON.stringify({
    studentId: cleanStudentId,
    tariffId: cleanTariffId,
    effectiveFrom: cleanEffectiveFrom,
  })).digest("hex");
  const assignmentRef = db.collection("studentTariffAssignments").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const studentRef = db.collection("students").doc(cleanStudentId);
  const tariffRef = db.collection("tariffs").doc(cleanTariffId);
  const assignmentsQuery = db.collection("studentTariffAssignments")
    .where("studentId", "==", cleanStudentId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existing = await transaction.get(assignmentRef);
    if (existing.exists) {
      if (existing.data().creationSignature !== signature) {
        throw httpError(409, "requestId already used for a different tariff assignment");
      }
      return {
        assignment: { id: existing.id, ...existing.data() },
        idempotent: true,
      };
    }
    const [studentSnap, tariffSnap, assignmentsSnap] = await Promise.all([
      transaction.get(studentRef),
      transaction.get(tariffRef),
      transaction.get(assignmentsQuery),
    ]);
    if (!studentSnap.exists) throw httpError(404, "Student not found");
    if (!tariffSnap.exists) throw httpError(404, "Tariff not found");
    const tariff = tariffSnap.data();
    if (tariff.status !== "active" || tariff.billingModel !== "per_lesson") {
      throw httpError(409, "Tariff is not active for per-lesson billing");
    }
    if (cleanEffectiveFrom < tariff.effectiveFrom) {
      throw httpError(409, "Assignment cannot start before the tariff version");
    }
    const existingAssignments = assignmentsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    let plan;
    try {
      plan = tariffAssignmentPlan(existingAssignments, cleanEffectiveFrom);
    } catch (error) {
      throw httpError(error.status || 409, error.message);
    }
    const student = studentSnap.data();
    const assignment = {
      studentId: cleanStudentId,
      studentName: student.name || "—",
      tariffId: cleanTariffId,
      tariffName: tariff.name || "—",
      billingModel: "per_lesson",
      unitPriceCents: tariff.unitPriceCents,
      unitPrice: tariff.unitPrice,
      currency: tariff.currency || "EUR",
      effectiveFrom: cleanEffectiveFrom,
      effectiveUntil: "",
      status: "active",
      creationSignature: signature,
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
    };
    if (plan.previousAssignmentId) {
      transaction.set(
        db.collection("studentTariffAssignments").doc(plan.previousAssignmentId),
        {
          effectiveUntil: plan.previousEffectiveUntil,
          status: "superseded",
          supersededBy: assignmentRef.id,
          updatedAt: nowIso,
          updatedBy: actorData,
        },
        { merge: true },
      );
    }
    transaction.set(studentRef, {
      latestTariffAssignmentId: assignmentRef.id,
      latestTariffId: cleanTariffId,
      latestTariffName: assignment.tariffName,
      latestTariffUnitPriceCents: assignment.unitPriceCents,
      latestTariffUnitPrice: assignment.unitPrice,
      latestTariffEffectiveFrom: cleanEffectiveFrom,
      tariffUpdatedAt: nowIso,
    }, { merge: true });
    transaction.create(assignmentRef, assignment);
    transaction.create(auditRef, {
      entityType: "student_tariff_assignment",
      entityId: assignmentRef.id,
      action: "student.tariff_assigned",
      studentId: cleanStudentId,
      studentName: assignment.studentName,
      tariffId: cleanTariffId,
      tariffName: assignment.tariffName,
      unitPriceCents: assignment.unitPriceCents,
      unitPrice: assignment.unitPrice,
      effectiveFrom: cleanEffectiveFrom,
      previousAssignmentId: plan.previousAssignmentId,
      previousEffectiveUntil: plan.previousEffectiveUntil,
      actor: actorData,
      reason: "Versioned tariff assigned to student",
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      assignment: { id: assignmentRef.id, ...assignment },
      idempotent: false,
    };
  });
}

async function createPackageProduct({
  actor,
  name,
  lessonCredits,
  totalPrice,
  effectiveFrom,
  requestId,
}) {
  const mutationId = cleanRequestId(requestId);
  const cleanName = cleanText(name, 120);
  if (!cleanName) throw httpError(400, "Package product name required");
  const credits = positiveInteger(lessonCredits, "lesson credits", 500);
  const priceCents = toCents(totalPrice, "package total price");
  const cleanEffectiveFrom = validIsoDate(effectiveFrom, "effectiveFrom");
  const signature = crypto.createHash("sha256").update(JSON.stringify({
    name: cleanName,
    lessonCredits: credits,
    priceCents,
    effectiveFrom: cleanEffectiveFrom,
    productType: "lesson_package",
    currency: "EUR",
  })).digest("hex");
  const productRef = db.collection("packageProducts").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existing = await transaction.get(productRef);
    if (existing.exists) {
      if (existing.data().creationSignature !== signature) {
        throw httpError(409, "requestId already used for a different package product");
      }
      return { packageProduct: { id: existing.id, ...existing.data() }, idempotent: true };
    }
    const packageProduct = {
      name: cleanName,
      productType: "lesson_package",
      billingModel: "package",
      lessonCredits: credits,
      priceCents,
      price: centsToAmount(priceCents),
      currency: "EUR",
      effectiveFrom: cleanEffectiveFrom,
      status: "active",
      creationSignature: signature,
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
    };
    transaction.create(productRef, packageProduct);
    transaction.create(auditRef, {
      entityType: "package_product",
      entityId: productRef.id,
      action: "package.product_created",
      packageProductId: productRef.id,
      packageProductName: cleanName,
      lessonCredits: credits,
      priceCents,
      price: packageProduct.price,
      effectiveFrom: cleanEffectiveFrom,
      actor: actorData,
      reason: "Immutable lesson package product created",
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      packageProduct: { id: productRef.id, ...packageProduct },
      idempotent: false,
    };
  });
}

async function issueStudentPackage({
  actor,
  studentId,
  packageProductId,
  issuedAt,
  requestId,
}) {
  const mutationId = cleanRequestId(requestId);
  const cleanStudentId = String(studentId || "").trim();
  const cleanProductId = String(packageProductId || "").trim();
  if (!cleanStudentId) throw httpError(400, "studentId required");
  if (!cleanProductId) throw httpError(400, "packageProductId required");
  const cleanIssuedAt = validIsoDate(issuedAt, "issuedAt");
  const signature = crypto.createHash("sha256").update(JSON.stringify({
    studentId: cleanStudentId,
    packageProductId: cleanProductId,
    issuedAt: cleanIssuedAt,
  })).digest("hex");
  const packageRef = db.collection("studentPackages").doc(mutationId);
  const ledgerRef = db.collection("packageLedger").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const studentRef = db.collection("students").doc(cleanStudentId);
  const productRef = db.collection("packageProducts").doc(cleanProductId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existing = await transaction.get(packageRef);
    if (existing.exists) {
      if (existing.data().creationSignature !== signature) {
        throw httpError(409, "requestId already used for a different student package");
      }
      return { studentPackage: { id: existing.id, ...existing.data() }, idempotent: true };
    }
    const [studentSnap, productSnap] = await Promise.all([
      transaction.get(studentRef),
      transaction.get(productRef),
    ]);
    if (!studentSnap.exists) throw httpError(404, "Student not found");
    if (!productSnap.exists) throw httpError(404, "Package product not found");
    const product = productSnap.data();
    if (product.status !== "active" || product.productType !== "lesson_package") {
      throw httpError(409, "Package product is not active");
    }
    if (cleanIssuedAt < product.effectiveFrom) {
      throw httpError(409, "Package cannot be issued before the product effective date");
    }
    const student = studentSnap.data();
    const studentPackage = {
      studentId: cleanStudentId,
      studentName: student.name || "—",
      packageProductId: cleanProductId,
      packageProductName: product.name || "—",
      productType: "lesson_package",
      lessonCredits: product.lessonCredits,
      grantedCredits: product.lessonCredits,
      balanceCredits: product.lessonCredits,
      consumedCredits: 0,
      adjustmentCreditCredits: 0,
      adjustmentDebitCredits: 0,
      ledgerEntryCount: 1,
      priceCents: product.priceCents,
      price: product.price,
      currency: product.currency || "EUR",
      productEffectiveFrom: product.effectiveFrom,
      issuedAt: cleanIssuedAt,
      status: "active",
      creationSignature: signature,
      createdAt: nowIso,
      createdBy: actorData,
      updatedAt: nowIso,
      requestId: mutationId,
    };
    const ledgerEntry = {
      studentPackageId: packageRef.id,
      studentId: cleanStudentId,
      studentName: studentPackage.studentName,
      packageProductId: cleanProductId,
      packageProductName: studentPackage.packageProductName,
      entryType: "grant",
      sourceType: "package_issue",
      creditsDelta: product.lessonCredits,
      balanceBefore: 0,
      balanceAfter: product.lessonCredits,
      reason: "Lesson package issued",
      actor: actorData,
      createdAt: nowIso,
      requestId: mutationId,
      creationSignature: signature,
    };
    transaction.create(packageRef, studentPackage);
    transaction.create(ledgerRef, ledgerEntry);
    transaction.create(auditRef, {
      entityType: "student_package",
      entityId: packageRef.id,
      action: "student.package_issued",
      studentPackageId: packageRef.id,
      studentId: cleanStudentId,
      studentName: studentPackage.studentName,
      packageProductId: cleanProductId,
      packageProductName: studentPackage.packageProductName,
      creditsDelta: product.lessonCredits,
      balanceBefore: 0,
      balanceAfter: product.lessonCredits,
      actor: actorData,
      reason: "Lesson package issued from immutable product version",
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      studentPackage: { id: packageRef.id, ...studentPackage },
      idempotent: false,
    };
  });
}

async function adjustStudentPackage({
  actor,
  studentPackageId,
  creditsDelta,
  reason,
  requestId,
}) {
  const mutationId = cleanRequestId(requestId);
  const cleanPackageId = String(studentPackageId || "").trim();
  if (!cleanPackageId) throw httpError(400, "studentPackageId required");
  const delta = Number(creditsDelta);
  if (!Number.isInteger(delta) || delta === 0 || Math.abs(delta) > 500) {
    throw httpError(400, "creditsDelta must be a non-zero integer between -500 and 500");
  }
  const cleanReason = cleanText(reason, 500);
  if (!cleanReason) throw httpError(400, "Adjustment reason required");
  const signature = crypto.createHash("sha256").update(JSON.stringify({
    studentPackageId: cleanPackageId,
    creditsDelta: delta,
    reason: cleanReason,
  })).digest("hex");
  const packageRef = db.collection("studentPackages").doc(cleanPackageId);
  const ledgerRef = db.collection("packageLedger").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const [existingEntry, packageSnap] = await Promise.all([
      transaction.get(ledgerRef),
      transaction.get(packageRef),
    ]);
    if (existingEntry.exists) {
      if (existingEntry.data().creationSignature !== signature) {
        throw httpError(409, "requestId already used for a different package movement");
      }
      return {
        ledgerEntry: { id: existingEntry.id, ...existingEntry.data() },
        studentPackage: packageSnap.exists
          ? { id: packageSnap.id, ...packageSnap.data() }
          : null,
        idempotent: true,
      };
    }
    if (!packageSnap.exists) throw httpError(404, "Student package not found");
    const studentPackage = packageSnap.data();
    let movement;
    try {
      movement = packageBalanceAfterEntry(studentPackage, delta, nowIso);
    } catch (error) {
      throw httpError(error.status || 409, error.message);
    }
    const ledgerEntry = {
      studentPackageId: cleanPackageId,
      studentId: studentPackage.studentId || "",
      studentName: studentPackage.studentName || "—",
      packageProductId: studentPackage.packageProductId || "",
      packageProductName: studentPackage.packageProductName || "—",
      entryType: delta > 0 ? "manual_credit" : "manual_debit",
      sourceType: "admin_adjustment",
      creditsDelta: delta,
      balanceBefore: movement.balanceBefore,
      balanceAfter: movement.balanceAfter,
      reason: cleanReason,
      actor: actorData,
      createdAt: nowIso,
      requestId: mutationId,
      creationSignature: signature,
    };
    transaction.set(packageRef, {
      ...movement.accountPatch,
      latestLedgerEntryId: ledgerRef.id,
      latestMovementAt: nowIso,
      latestMovementBy: actorData,
    }, { merge: true });
    transaction.create(ledgerRef, ledgerEntry);
    transaction.create(auditRef, {
      entityType: "student_package",
      entityId: cleanPackageId,
      action: delta > 0 ? "student.package_adjusted_credit" : "student.package_adjusted_debit",
      studentPackageId: cleanPackageId,
      studentId: ledgerEntry.studentId,
      studentName: ledgerEntry.studentName,
      packageProductId: ledgerEntry.packageProductId,
      packageProductName: ledgerEntry.packageProductName,
      creditsDelta: delta,
      balanceBefore: movement.balanceBefore,
      balanceAfter: movement.balanceAfter,
      actor: actorData,
      reason: cleanReason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      ledgerEntry: { id: ledgerRef.id, ...ledgerEntry },
      studentPackage: {
        id: packageRef.id,
        ...studentPackage,
        ...movement.accountPatch,
        latestLedgerEntryId: ledgerRef.id,
        latestMovementAt: nowIso,
        latestMovementBy: actorData,
      },
      idempotent: false,
    };
  });
}

function lessonPackageLedgerEntryId(lessonId, cycle, movement) {
  const hash = crypto.createHash("sha256")
    .update(`${lessonId}:${cycle}:${movement}`)
    .digest("hex")
    .slice(0, 48);
  return `lesson_${hash}`;
}

// Lesson tokens (functions/lesson-tokens-core.js): the administrator confirms a paid lesson package invoice and the card
// gets its credits — one package per invoice (id from the invoice, so a second click changes nothing), a grant entry in
// the package ledger, the invoice marked credited, an audit record.
// A combined package invoice („Ühine tunnipakett”, owner 2026-11-04: one invoice for a family) gives every line its own
// package on its own card and subject (tokens_<invoiceId>_<lineIndex>), each with its own grant, audit and backlog —
// all in one transaction, so either every line is credited or none.
async function creditInvoiceTokens({ actor, invoiceId }) {
  const cleanInvoiceId = cleanText(invoiceId, 180);
  if (!cleanInvoiceId) throw httpError(400, "invoiceId required");
  const invoiceRef = db.collection("invoices").doc(cleanInvoiceId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const result = await db.runTransaction(async transaction => {
    const invoiceSnap = await transaction.get(invoiceRef);
    const invoice = invoiceSnap.exists ? invoiceSnap.data() : null;
    if (invoice) assertInvoiceVisible(actor, invoice);
    const combined = isCombinedTokenInvoice(invoice || {});
    const parts = tokenInvoiceParts(cleanInvoiceId, invoice || {});
    const packageSnaps = await Promise.all(parts.map(part => transaction.get(db.collection("studentPackages").doc(part.packageId))));
    if (packageSnaps.every(snap => snap.exists)) {
      const studentPackages = packageSnaps.map(snap => ({ id: snap.id, ...snap.data() }));
      return { studentPackage: studentPackages[0], ...(combined ? { studentPackages } : {}), idempotent: true };
    }
    if (packageSnaps.some(snap => snap.exists)) throw httpError(409, "Osa tunde on juba lisatud, kuid mitte kõik — kontrolli auditit.");
    const blocker = creditBlocker(invoice);
    if (blocker) throw httpError(invoice ? 409 : 404, blocker);
    if (invoice.tokenStatus === "credited") throw httpError(409, "Tunnid on juba lisatud, kuid paketti ei leitud — kontrolli auditit.");
    const studentIds = [...new Set(parts.map(part => String(part.studentId || "")))];
    if (studentIds.some(id => !id)) throw httpError(404, "Student not found");
    const studentSnaps = await Promise.all(studentIds.map(id => transaction.get(db.collection("students").doc(id))));
    if (studentSnaps.some(snap => !snap.exists)) throw httpError(404, "Student not found");
    const cards = new Map(studentSnaps.map(snap => [snap.id, snap.data()]));
    // valid from the invoice date: lessons held while the payment was on its way are covered too (a first package: from
    // the first day of that month, firstPackageValidFrom)
    const issuedAt = String(invoice.date || appToday(nowIso)).slice(0, 10);
    // the first package of a card also covers the lessons of the invoice's month held before the invoice (2026-12-31)
    const history = new Map(await Promise.all(studentIds.map(async id => {
      const [packagesSnap, invoicesSnap, sharedSnap] = await Promise.all([
        transaction.get(db.collection("studentPackages").where("studentId", "==", id)),
        transaction.get(db.collection("invoices").where("studentId", "==", id)),
        transaction.get(db.collection("invoices").where("studentIds", "array-contains", id)),
      ]);
      return [id, {
        packages: packagesSnap.docs.map(doc => doc.data()),
        invoices: [...invoicesSnap.docs, ...sharedSnap.docs].filter(doc => doc.id !== cleanInvoiceId).map(doc => doc.data()),
      }];
    })));
    const studentPackages = parts.map(part => {
      const packageId = part.packageId;
      const validFrom = firstPackageValidFrom({ issuedAt, subject: part.subject, format: part.format, ...history.get(String(part.studentId)) });
      const studentPackage = tokenPackageRecord({ invoice, invoiceId: cleanInvoiceId, student: cards.get(String(part.studentId)), issuedAt: validFrom, nowIso, actor: actorData, ...(combined ? { part } : {}) });
      const credits = studentPackage.grantedCredits;
      transaction.create(db.collection("studentPackages").doc(packageId), studentPackage);
      transaction.create(db.collection("packageLedger").doc(packageId), {
        studentPackageId: packageId, studentId: studentPackage.studentId, studentName: studentPackage.studentName,
        packageProductId: "", packageProductName: studentPackage.packageProductName,
        entryType: "grant", sourceType: "invoice_payment", sourceInvoiceId: cleanInvoiceId, sourceInvoiceNum: invoice.num || "",
        ...(combined ? { sourceInvoiceLine: part.index } : {}),
        creditsDelta: credits, balanceBefore: 0, balanceAfter: credits,
        ...(studentPackage.tokenSubject ? { tokenSubject: studentPackage.tokenSubject } : {}),
        ...(studentPackage.tokenFormat ? { tokenFormat: studentPackage.tokenFormat } : {}),
        reason: `Paid lesson package invoice ${invoice.num || cleanInvoiceId}${combined ? ` line ${part.index + 1}` : ""}`, actor: actorData, createdAt: nowIso, requestId: packageId,
      });
      transaction.create(db.collection(issuerCore.collectionFor("financialAudit", issuerCore.invoiceIssuer(invoice))).doc(`credit_${packageId}`.slice(0, 150)), {
        entityType: "student_package", entityId: packageId, action: "student.package_credited_from_invoice",
        studentPackageId: packageId, studentId: studentPackage.studentId, studentName: studentPackage.studentName,
        invoiceId: cleanInvoiceId, invoiceNum: invoice.num || "", creditsDelta: credits, balanceBefore: 0, balanceAfter: credits,
        ...(combined ? { sourceInvoiceLine: part.index } : {}),
        ...(studentPackage.tokenSubject ? { tokenSubject: studentPackage.tokenSubject } : {}),
        ...(studentPackage.tokenFormat ? { tokenFormat: studentPackage.tokenFormat } : {}),
        actor: actorData, reason: "Lesson package credited after payment", createdAt: nowIso, requestId: packageId,
      });
      return { id: packageId, ...studentPackage };
    });
    transaction.set(invoiceRef, {
      tokenStatus: "credited",
      ...(combined ? { tokenPackageIds: studentPackages.map(item => item.id) } : { tokenPackageId: studentPackages[0].id }),
      tokensCreditedAt: nowIso, tokensCreditedBy: actorData, updatedAt: nowIso,
    }, { merge: true });
    return { studentPackage: studentPackages[0], ...(combined ? { studentPackages } : {}), idempotent: false };
  });
  if (!result.idempotent) {
    // every package takes its own card's (and subject's) lessons since the invoice date and the card's owed lessons
    const packages = result.studentPackages || [result.studentPackage];
    const backlogs = [];
    for (const studentPackage of packages) backlogs.push({ studentPackageId: studentPackage.id, studentId: studentPackage.studentId, ...(await consumeTokenBacklog(studentPackage)) });
    result.backlog = { consumed: backlogs.reduce((sum, item) => sum + item.consumed, 0), ...(result.studentPackages ? { packages: backlogs } : {}) };
  }
  return result;
}

// lessons marked since the invoice date, before the package existed (the trigger skips a card without a package):
// they take their credits now, oldest first
// and lessons owed from before (held when no package had credits, lesson-tokens-core OWED_LESSONS_TAKE_NEXT_PACKAGE)
// A package of one subject (tokenSubject) takes only that subject's lessons.
async function consumeTokenBacklog(studentPackage) {
  const subjectKey = tokenSubjectKey(studentPackage.tokenSubject);
  const [lessonsSnap, statesSnap, studentSnap] = await Promise.all([
    db.collection("lessons").where("studentId", "==", studentPackage.studentId).get(),
    db.collection("lessonPackageStates").where("studentId", "==", studentPackage.studentId).get(),
    subjectKey ? db.collection("students").doc(String(studentPackage.studentId)).get() : null,
  ]);
  const card = studentSnap?.exists ? studentSnap.data() : {};
  const states = new Map(statesSnap.docs.map(doc => [doc.id, doc.data()]));
  const owedLessonIds = statesSnap.docs.filter(doc => doc.data().status === "needs_attention").map(doc => doc.id);
  // a group direction's package (tokenFormat 'group', 2026-11-18) takes only group lessons
  const lessons = lessonsSnap.docs.map(doc => ({ id: doc.id, date: doc.data().date, format: lessonFormat(doc.data()), ...(subjectKey ? { subjectKey: tokenSubjectKey(lessonSubject(doc.data(), card)) } : {}) }));
  const lessonIds = tokenBacklogLessonIds({ lessons, issuedAt: studentPackage.issuedAt, owedLessonIds, subjectKey, format: studentPackage.tokenFormat || "" });
  let consumed = 0;
  for (const lessonId of lessonIds) {
    if (states.get(lessonId)?.status === "consumed") continue;
    try {
      const outcome = await syncLessonPackageConsumption({ actor: LESSON_TOKENS_ACTOR, lessonId, requestId: tokenBacklogRequestId(studentPackage.id, lessonId) });
      if (outcome.status === "consumed" && outcome.changed) consumed += 1;
    } catch (error) {
      console.error(`Lesson tokens backlog failed for ${lessonId}:`, error.message);
    }
  }
  return { consumed };
}

// the lesson trigger acts as this actor (it may write every lesson's package fields)
const LESSON_TOKENS_ACTOR = { decoded: { uid: "system-lesson-tokens", email: "", name: "Tunnipakett (automaatne)" }, profile: { displayName: "Tunnipakett (automaatne)" }, roles: new Set(["admin"]) };

async function syncLessonPackageConsumption({
  actor,
  lessonId,
  requestId,
  // deleteLessonJournal has already checked that this actor may remove the lesson (the deleted lesson's state may not
  // carry the teacher, so the check below could refuse the teacher who just removed it)
  actorAlreadyAuthorized = false,
}) {
  const mutationId = cleanRequestId(requestId);
  const cleanLessonId = String(lessonId || "").trim();
  if (!cleanLessonId) throw httpError(400, "lessonId required");
  const signature = crypto.createHash("sha256").update(JSON.stringify({
    lessonId: cleanLessonId,
    command: "sync_lesson_package_v1",
  })).digest("hex");
  const requestRef = db.collection("lessonPackageSyncRequests").doc(mutationId);
  const lessonRef = db.collection("lessons").doc(cleanLessonId);
  const stateRef = db.collection("lessonPackageStates").doc(cleanLessonId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const [existingRequest, lessonSnap, stateSnap] = await Promise.all([
      transaction.get(requestRef),
      transaction.get(lessonRef),
      transaction.get(stateRef),
    ]);
    // a removed mark deletes the lesson (crm-v2 lessons.removeMark): a credit it took comes back, nothing is recreated
    const lessonDeleted = !lessonSnap.exists;
    const priorState = stateSnap.exists ? stateSnap.data() : {};
    if (existingRequest.exists) {
      if (existingRequest.data().creationSignature !== signature) {
        throw httpError(409, "requestId already used for a different lesson package sync");
      }
      return { ...(existingRequest.data().result || {}), idempotent: true };
    }
    // an owed lesson that is removed is no longer owed (its state is cleared below)
    if (lessonDeleted && !["consumed", "needs_attention"].includes(priorState.status)) throw httpError(404, "Lesson not found");
    const lesson = lessonDeleted
      ? { studentId: priorState.studentId || "", date: priorState.lessonDate || "", status: "deleted", teacherUid: priorState.teacherUid || "" }
      : lessonSnap.data();
    // a removed owed lesson: nothing moves, it is simply no longer owed (no financial date check — no money moves)
    if (lessonDeleted && priorState.status === "needs_attention") {
      const result = { changed: false, status: "cleared", lessonId: cleanLessonId };
      transaction.set(stateRef, { status: "cleared", lastError: "", updatedAt: nowIso, updatedBy: actorData }, { merge: true });
      transaction.create(requestRef, { lessonId: cleanLessonId, creationSignature: signature, result, actor: actorData, createdAt: nowIso, requestId: mutationId });
      return { ...result, idempotent: false };
    }
    // the card's plan decides whether a no-show without notice is charged (lesson tokens, functions/lesson-tokens-core.js)
    const planSnap = lesson.studentId ? await transaction.get(db.collection("studentRevenuePlans").doc(String(lesson.studentId))) : null;
    const cardPlan = planSnap?.exists ? planSnap.data() : {};
    // billing per subject (owner 2026-11-06, subject-billing-core.js): with subjectBilling in the plan the lesson's own
    // subject decides the no-show rule, and a subject billed by monthly invoice takes no package credit. A plan without
    // it reads exactly as before (no extra read).
    let plan = cardPlan;
    let billedMonthly = false;
    if (!lessonDeleted && hasSubjectBilling(cardPlan)) {
      const cardSnap = await transaction.get(db.collection("students").doc(String(lesson.studentId)));
      const card = cardSnap.exists ? cardSnap.data() : {};
      plan = planForSubjectBilling(cardPlan, lessonSubject(lesson, card), mainSubject(card));
      billedMonthly = plan.billingMode !== "package";
    }
    if (!actorAlreadyAuthorized && !lessonActorCanWrite(actor, { lesson })) {
      throw httpError(403, "Lesson belongs to another teacher");
    }
    const state = stateSnap.exists ? stateSnap.data() : {};
    // credits this lesson takes (a 120-min lesson takes 2, one when the card's paid lesson is 120 min); a consumed
    // lesson gives back what it took
    const lessonCredits = lessonTokenCost(lesson, cardPlan);
    // a held lesson whose length changed after it took its credits (60 → 120 min): this call gives the old number back,
    // the next call (syncLessonTokens calls again after a restore) takes the new number
    const recharge = state.status === "consumed" && (Number(state.credits) || 1) !== lessonCredits;
    const completed = !lessonDeleted && !recharge && lessonTakesToken(lesson, plan);
    // a lesson that was owed (no credits when it was held) and now takes none is no longer owed
    const clearOwed = () => {
      if (state.status === "needs_attention") transaction.set(stateRef, { status: "cleared", lastError: "", updatedAt: nowIso, updatedBy: actorData }, { merge: true });
    };
    const lessonDate = validIsoDate(lesson.date, "lesson date");
    await assertFinancialDateOpen(transaction, lessonDate);
    const requestRecord = result => ({
      lessonId: cleanLessonId,
      creationSignature: signature,
      result,
      actor: actorData,
      createdAt: nowIso,
      requestId: mutationId,
    });

    if (completed && state.status === "consumed") {
      const result = {
        changed: false,
        status: "consumed",
        lessonId: cleanLessonId,
        studentPackageId: state.studentPackageId || "",
        ledgerEntryId: state.consumptionEntryId || "",
        cycle: Number(state.cycle) || 1,
      };
      transaction.create(requestRef, requestRecord(result));
      return { ...result, idempotent: false };
    }

    if (
      completed
      && (
        String(lesson.invoiceId || "").trim()
        || ["invoiced", "free", "written_off", "school_covered"].includes(lesson.billingStatus)
      )
    ) {
      const result = {
        changed: false,
        status: "not_applicable",
        lessonId: cleanLessonId,
        reason: "Lesson is already invoiced or excluded from billing",
      };
      clearOwed();
      transaction.create(requestRef, requestRecord(result));
      return { ...result, idempotent: false };
    }

    if (completed && billedMonthly) {
      const result = {
        changed: false,
        status: "not_applicable",
        lessonId: cleanLessonId,
        reason: "The lesson's subject is billed by monthly invoice, not by lesson packages",
      };
      clearOwed();
      transaction.create(requestRef, requestRecord(result));
      return { ...result, idempotent: false };
    }

    if (completed) {
      const cleanStudentId = String(lesson.studentId || "").trim();
      if (!cleanStudentId || cleanStudentId === "ext") {
        const result = {
          changed: false,
          status: "not_applicable",
          lessonId: cleanLessonId,
          reason: "Lesson has no registered student",
        };
        transaction.create(requestRef, requestRecord(result));
        return { ...result, idempotent: false };
      }
      const packagesQuery = db.collection("studentPackages")
        .where("studentId", "==", cleanStudentId);
      const packagesSnap = await transaction.get(packagesQuery);
      const packages = packagesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      // packages of one subject (lesson-tokens-core packageTiersForLesson): the lesson's own subject's packages first,
      // then the shared pool. A card whose packages carry no subject has one tier and takes exactly as before.
      const subjectScoped = packages.some(item => String(item.tokenSubject || "").trim());
      const studentSnap = subjectScoped ? await transaction.get(db.collection("students").doc(cleanStudentId)) : null;
      const subject = subjectScoped ? lessonSubject(lesson, studentSnap?.exists ? studentSnap.data() : {}) : "";
      // individual / group (2026-11-18, direction-format-core packageTiersForFormat): with a group package on the card a
      // group lesson takes its subject's group packages and an individual lesson never does; a card without group
      // packages takes exactly as before. formatFallback: a group lesson paid from an individual package (no group one).
      const { tiers: ownTiers, fallback: formatFallback } = packageTiersForFormat(packages, tokenSubjectKey(subject), lessonFormat(lesson));
      // a subject billed by packages that has none yet owes its lessons (owedWithoutPackage), it does not skip them
      const tiers = ownTiers || (owedWithoutPackage(lesson, plan.billingMode) ? [] : null);
      if (!tiers) {
        // the card's packages are all for other subjects: this subject is not on packages (nothing taken, nothing owed)
        const result = {
          changed: false,
          status: "not_applicable",
          lessonId: cleanLessonId,
          reason: `The card has no lesson package for ${subject || "this subject"}`,
        };
        clearOwed();
        transaction.create(requestRef, requestRecord(result));
        return { ...result, idempotent: false };
      }
      let selectedPackage = null;
      let selectionError = "";
      const requestedPackageId = lesson.requestedStudentPackageId || "";
      try {
        if (requestedPackageId) {
          selectedPackage = selectStudentPackageForLesson(tiers.flat(), { lessonDate, requestedPackageId, credits: lessonCredits });
        } else {
          for (const tier of tiers) {
            selectedPackage = selectStudentPackageForLesson(tier, {
              lessonDate,
              preferredPackageId: state.studentPackageId || "",
              credits: lessonCredits,
            })
              // owed: no package dated on or before the lesson has credits → the next paid token package pays it
              || packageForOwedLesson(tier, { credits: lessonCredits });
            if (selectedPackage) break;
          }
        }
      } catch (error) {
        selectionError = error.message;
      }
      if (!selectedPackage) {
        const reason = selectionError
          || (packages.length
            ? "No eligible lesson credits remain"
            : "No student package is registered");
        const lessonFields = {
          packageAccountingSource: "package_ledger_v1",
          packageConsumptionStatus: "needs_attention",
          packageSyncError: reason,
          packageSyncedAt: nowIso,
        };
        const result = {
          changed: false,
          status: "needs_attention",
          lessonId: cleanLessonId,
          reason,
          lessonFields,
        };
        transaction.set(lessonRef, lessonFields, { merge: true });
        transaction.set(stateRef, {
          lessonId: cleanLessonId,
          studentId: cleanStudentId,
          status: "needs_attention",
          lessonDate,
          credits: lessonCredits,
          // the subject the owed lesson belongs to (only on a card with packages of one subject)
          ...(subject ? { subject } : {}),
          cycle: Number(state.cycle) || 0,
          lastError: reason,
          updatedAt: nowIso,
          updatedBy: actorData,
        }, { merge: true });
        transaction.create(requestRef, requestRecord(result));
        return { ...result, idempotent: false };
      }

      const cycle = (Number(state.cycle) || 0) + 1;
      let movement;
      try {
        movement = packageBalanceAfterLessonMovement(selectedPackage, "consume", nowIso, lessonCredits);
      } catch (error) {
        throw httpError(error.status || 409, error.message);
      }
      const ledgerEntryId = lessonPackageLedgerEntryId(cleanLessonId, cycle, "consume");
      const ledgerRef = db.collection("packageLedger").doc(ledgerEntryId);
      const packageRef = db.collection("studentPackages").doc(selectedPackage.id);
      const ledgerSignature = crypto.createHash("sha256").update(JSON.stringify({
        lessonId: cleanLessonId,
        studentPackageId: selectedPackage.id,
        cycle,
        movement: "consume",
      })).digest("hex");
      const ledgerEntry = {
        studentPackageId: selectedPackage.id,
        studentId: cleanStudentId,
        studentName: lesson.studentName || selectedPackage.studentName || "—",
        packageProductId: selectedPackage.packageProductId || "",
        packageProductName: selectedPackage.packageProductName || "—",
        lessonId: cleanLessonId,
        lessonDate,
        lessonTopic: cleanText(lesson.topic, 200),
        cycle,
        entryType: "lesson_consumption",
        sourceType: "lesson_status",
        creditsDelta: movement.creditsDelta,
        balanceBefore: movement.balanceBefore,
        balanceAfter: movement.balanceAfter,
        reason: lessonCredits === 1 ? "Completed lesson consumed one package credit" : `Completed lesson consumed ${lessonCredits} package credits`,
        // a group lesson paid from an individual package: the card has no group package of that subject (2026-11-18)
        ...(formatFallback ? { formatFallback: true } : {}),
        actor: actorData,
        createdAt: nowIso,
        requestId: mutationId,
        creationSignature: ledgerSignature,
      };
      const lessonFields = {
        packageAccountingSource: "package_ledger_v1",
        packageConsumptionStatus: "consumed",
        packageStudentPackageId: selectedPackage.id,
        packageProductName: selectedPackage.packageProductName || "—",
        packageConsumptionEntryId: ledgerEntryId,
        packageRestorationEntryId: "",
        packageConsumptionCycle: cycle,
        packageCredits: lessonCredits,
        packageSyncError: FieldValue.delete(),
        packageSyncedAt: nowIso,
      };
      transaction.set(packageRef, {
        ...movement.accountPatch,
        latestLedgerEntryId: ledgerEntryId,
        latestMovementAt: nowIso,
        latestMovementBy: actorData,
      }, { merge: true });
      transaction.create(ledgerRef, ledgerEntry);
      transaction.set(stateRef, {
        lessonId: cleanLessonId,
        studentId: cleanStudentId,
        studentPackageId: selectedPackage.id,
        packageProductId: selectedPackage.packageProductId || "",
        packageProductName: selectedPackage.packageProductName || "—",
        status: "consumed",
        lessonDate,
        credits: lessonCredits,
        teacherUid: String(lesson.teacherUid || ""),
        cycle,
        consumptionEntryId: ledgerEntryId,
        restorationEntryId: "",
        consumedAt: nowIso,
        restoredAt: "",
        lastError: "",
        updatedAt: nowIso,
        updatedBy: actorData,
      }, { merge: true });
      transaction.set(lessonRef, lessonFields, { merge: true });
      transaction.create(auditRef, {
        entityType: "lesson_package_consumption",
        entityId: ledgerEntryId,
        action: "lesson.package_credit_consumed",
        lessonId: cleanLessonId,
        lessonDate,
        studentId: cleanStudentId,
        studentName: ledgerEntry.studentName,
        studentPackageId: selectedPackage.id,
        packageProductId: ledgerEntry.packageProductId,
        packageProductName: ledgerEntry.packageProductName,
        creditsDelta: movement.creditsDelta,
        balanceBefore: movement.balanceBefore,
        balanceAfter: movement.balanceAfter,
        cycle,
        actor: actorData,
        reason: ledgerEntry.reason,
        createdAt: nowIso,
        requestId: mutationId,
      });
      const result = {
        changed: true,
        status: "consumed",
        lessonId: cleanLessonId,
        studentPackageId: selectedPackage.id,
        ledgerEntryId,
        cycle,
        balanceAfter: movement.balanceAfter,
        lessonFields: {
          ...lessonFields,
          packageSyncError: "",
        },
      };
      transaction.create(requestRef, requestRecord(result));
      return { ...result, idempotent: false };
    }

    if (state.status !== "consumed") {
      const lessonFields = {
        packageAccountingSource: lesson.packageAccountingSource || "",
        packageConsumptionStatus: state.status === "restored" ? "restored" : "not_applicable",
        packageSyncError: FieldValue.delete(),
        packageSyncedAt: nowIso,
      };
      const result = {
        changed: false,
        status: lessonFields.packageConsumptionStatus,
        lessonId: cleanLessonId,
        lessonFields: {
          ...lessonFields,
          packageSyncError: "",
        },
      };
      if (!lessonDeleted) transaction.set(lessonRef, lessonFields, { merge: true });
      clearOwed();
      transaction.create(requestRef, requestRecord(result));
      return { ...result, idempotent: false };
    }

    const cleanPackageId = String(state.studentPackageId || "").trim();
    if (!cleanPackageId) throw httpError(409, "Lesson package state has no package reference");
    const packageRef = db.collection("studentPackages").doc(cleanPackageId);
    const packageSnap = await transaction.get(packageRef);
    if (!packageSnap.exists) throw httpError(409, "Consumed lesson package no longer exists");
    const studentPackage = { id: packageSnap.id, ...packageSnap.data() };
    let movement;
    try {
      // the same number of credits the lesson took (states written before 2026-10-29 took one)
      movement = packageBalanceAfterLessonMovement(studentPackage, "restore", nowIso, Number(state.credits) || 1);
    } catch (error) {
      throw httpError(error.status || 409, error.message);
    }
    const cycle = Number(state.cycle) || 1;
    const ledgerEntryId = lessonPackageLedgerEntryId(cleanLessonId, cycle, "restore");
    const ledgerRef = db.collection("packageLedger").doc(ledgerEntryId);
    const ledgerSignature = crypto.createHash("sha256").update(JSON.stringify({
      lessonId: cleanLessonId,
      studentPackageId: cleanPackageId,
      cycle,
      movement: "restore",
    })).digest("hex");
    const ledgerEntry = {
      studentPackageId: cleanPackageId,
      studentId: studentPackage.studentId || lesson.studentId || "",
      studentName: lesson.studentName || studentPackage.studentName || "—",
      packageProductId: studentPackage.packageProductId || "",
      packageProductName: studentPackage.packageProductName || "—",
      lessonId: cleanLessonId,
      lessonDate,
      lessonTopic: cleanText(lesson.topic, 200),
      cycle,
      entryType: "lesson_restoration",
      sourceType: "lesson_status",
      creditsDelta: movement.creditsDelta,
      balanceBefore: movement.balanceBefore,
      balanceAfter: movement.balanceAfter,
      restoresLedgerEntryId: state.consumptionEntryId || "",
      reason: movement.creditsDelta === 1 ? "Lesson completion reversal restored one package credit" : `Lesson completion reversal restored ${movement.creditsDelta} package credits`,
      actor: actorData,
      createdAt: nowIso,
      requestId: mutationId,
      creationSignature: ledgerSignature,
    };
    const lessonFields = {
      packageAccountingSource: "package_ledger_v1",
      packageConsumptionStatus: "restored",
      packageStudentPackageId: cleanPackageId,
      packageProductName: studentPackage.packageProductName || "—",
      packageRestorationEntryId: ledgerEntryId,
      packageConsumptionCycle: cycle,
      packageSyncError: FieldValue.delete(),
      packageSyncedAt: nowIso,
    };
    transaction.set(packageRef, {
      ...movement.accountPatch,
      latestLedgerEntryId: ledgerEntryId,
      latestMovementAt: nowIso,
      latestMovementBy: actorData,
    }, { merge: true });
    transaction.create(ledgerRef, ledgerEntry);
    transaction.set(stateRef, {
      status: "restored",
      restorationEntryId: ledgerEntryId,
      restoredAt: nowIso,
      lastError: "",
      updatedAt: nowIso,
      updatedBy: actorData,
    }, { merge: true });
    if (!lessonDeleted) transaction.set(lessonRef, lessonFields, { merge: true });
    transaction.create(auditRef, {
      entityType: "lesson_package_restoration",
      entityId: ledgerEntryId,
      action: "lesson.package_credit_restored",
      lessonId: cleanLessonId,
      lessonDate,
      studentId: ledgerEntry.studentId,
      studentName: ledgerEntry.studentName,
      studentPackageId: cleanPackageId,
      packageProductId: ledgerEntry.packageProductId,
      packageProductName: ledgerEntry.packageProductName,
      creditsDelta: movement.creditsDelta,
      balanceBefore: movement.balanceBefore,
      balanceAfter: movement.balanceAfter,
      cycle,
      restoresLedgerEntryId: state.consumptionEntryId || "",
      actor: actorData,
      reason: ledgerEntry.reason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    const result = {
      changed: true,
      status: "restored",
      lessonId: cleanLessonId,
      studentPackageId: cleanPackageId,
      ledgerEntryId,
      cycle,
      balanceAfter: movement.balanceAfter,
      lessonFields: {
        ...lessonFields,
        packageSyncError: "",
      },
    };
    transaction.create(requestRef, requestRecord(result));
    return { ...result, idempotent: false };
  });
}

function lessonActorCanWrite(actor, { lesson = {}, schedule = {}, student = {} } = {}) {
  if (isSuperAdmin(actor.decoded) || actor.roles.has("admin")) return true;
  const actorUid = String(actor.decoded.uid || "");
  const assignedUids = [lesson.teacherUid, schedule.teacherUid, student.teacherUid]
    .map(value => String(value || "").trim())
    .filter(Boolean);
  // by uid only (security audit 2026-12-01): the display name is self-editable, so it never grants ownership
  return Boolean(actorUid) && assignedUids.includes(actorUid);
}

function cleanLessonJournalInput(values = {}) {
  const date = validIsoDate(values.date, "lesson date");
  const status = normalizedLessonStatus(values.status);
  const duration = Math.round(Number(values.duration) || 0);
  if (duration < 15 || duration > 480) throw httpError(400, "Lesson duration must be between 15 and 480 minutes");
  const studentId = String(values.studentId || "").trim();
  if (!studentId || studentId === "ext" || values.isGroup) {
    throw httpError(409, "Individual lesson must reference a registered student");
  }
  const attachments = (Array.isArray(values.attachments) ? values.attachments : [])
    .slice(0, 20)
    .map(item => ({
      url: cleanText(item?.url, 2000000),
      name: cleanText(item?.name, 180),
      type: cleanText(item?.type, 160),
      size: Math.max(0, Number(item?.size) || 0),
      uploadedAt: cleanText(item?.uploadedAt, 60),
      ...(item?.inline ? { inline: true } : {}),
    }))
    .filter(item => item.url || item.name);
  const inlinePayloadSize = attachments
    .filter(item => item.inline || String(item.url || "").startsWith("data:"))
    .reduce((sum, item) => sum + String(item.url || "").length, 0);
  if (inlinePayloadSize > 800000) throw httpError(413, "Inline lesson attachments are too large");
  const primary = attachments[0] || {};
  const curriculumLanguageId = cleanText(values.curriculumLanguageId, 10);
  const curriculumSubject = cleanText(values.curriculumSubject, 80);
  const curriculumLevel = cleanText(values.curriculumLevel, 20).toUpperCase();
  const curriculumTopicId = cleanText(values.curriculumTopicId, 180);
  const curriculumTopicName = cleanText(values.curriculumTopicName, 300);
  const curriculumLessonIndex = Math.max(0, Math.min(20, Math.round(Number(values.curriculumLessonIndex) || 0)));
  const curriculumLessonGoal = cleanText(values.curriculumLessonGoal, 1200);
  if (curriculumTopicId) {
    if (!['est', 'eng'].includes(curriculumLanguageId)) throw httpError(400, "Invalid curriculum language");
    if (!['Eesti keel', 'Inglise keel'].includes(curriculumSubject)) throw httpError(400, "Invalid curriculum subject");
    if (!/^[ABC][12]$/.test(curriculumLevel)) throw httpError(400, "Invalid curriculum level");
    if (!curriculumTopicName || !curriculumLessonGoal) throw httpError(400, "Incomplete curriculum lesson link");
    if ((curriculumLanguageId === 'est' && curriculumSubject !== 'Eesti keel')
      || (curriculumLanguageId === 'eng' && curriculumSubject !== 'Inglise keel')) {
      throw httpError(400, "Curriculum language and subject do not match");
    }
  }
  return {
    studentId,
    studentName: cleanText(values.studentName, 180),
    groupId: cleanText(values.groupId, 180),
    groupName: cleanText(values.groupName, 180),
    sourceKey: cleanText(values.sourceKey, 500),
    scheduleId: cleanText(values.scheduleId, 500),
    scheduleTime: cleanText(values.scheduleTime, 20),
    date,
    topic: cleanText(values.topic, 300),
    grade: status === "Toimunud" ? Math.max(0, Math.min(5, Number(values.grade) || 0)) : 0,
    duration,
    status,
    comment: cleanText(values.comment, 4000),
    newWords: cleanText(values.newWords, 4000),
    grammar: cleanText(values.grammar, 4000),
    covered: cleanText(values.covered, 4000),
    nextNotes: cleanText(values.nextNotes, 4000),
    curriculumLanguageId,
    curriculumSubject,
    curriculumLevel,
    curriculumTopicId,
    curriculumTopicName,
    curriculumLessonIndex,
    curriculumLessonGoal,
    teacher: cleanText(values.teacher, 180),
    teacherUid: cleanText(values.teacherUid, 180),
    requestedStudentPackageId: cleanText(values.requestedStudentPackageId, 180),
    fileUrl: cleanText(primary.url || values.fileUrl, 2000000),
    fileName: cleanText(primary.name || values.fileName, 180),
    attachmentUrl: cleanText(primary.url || values.attachmentUrl, 2000000),
    attachmentName: cleanText(primary.name || values.attachmentName, 180),
    attachmentType: cleanText(primary.type || values.attachmentType, 160),
    attachmentSize: Math.max(0, Number(primary.size || values.attachmentSize) || 0),
    attachment: primary.url || primary.name ? primary : null,
    attachments,
  };
}

function cleanLessonCompletionInput(value) {
  if (!value || typeof value !== "object") return null;
  const attendanceStatus = String(value.attendanceStatus || "coming").trim();
  if (!["coming", "warned", "absent"].includes(attendanceStatus)) throw httpError(400, "Invalid attendance status");
  const homeworkTask = cleanText(value.homeworkTask, 2000);
  const homeworkDue = String(value.homeworkDue || "").trim();
  if (homeworkDue && !/^\d{4}-\d{2}-\d{2}$/.test(homeworkDue)) throw httpError(400, "Invalid homework due date");
  const rawPlan = value.nextCurriculumPlan && typeof value.nextCurriculumPlan === "object" ? value.nextCurriculumPlan : null;
  const nextPlan = rawPlan ? {languageId:cleanText(rawPlan.languageId,10),subject:cleanText(rawPlan.subject,80),level:cleanText(rawPlan.level,20).toUpperCase(),topicId:cleanText(rawPlan.topicId,180),topicName:cleanText(rawPlan.topicName,300),lessonIndex:Math.max(0,Math.min(20,Math.round(Number(rawPlan.lessonIndex)||0))),lessonGoal:cleanText(rawPlan.lessonGoal,1200)} : null;
  return {attendanceStatus,homeworkTask,homeworkDue,nextPlan:nextPlan?.topicId?nextPlan:null,followUpTitle:cleanText(value.followUpTitle,300)};
}

async function saveLessonJournal({ actor, lessonId, scheduleId, sourceKey, values, completion, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const input = cleanLessonJournalInput({ ...values, scheduleId: scheduleId || values?.scheduleId });
  const completionInput = cleanLessonCompletionInput(completion);
  if (completionInput) {
    const expectedStatus=completionInput.attendanceStatus==="coming"?"Toimunud":completionInput.attendanceStatus==="warned"?"Puudus_p":"Puudus_eta";
    if(input.status!==expectedStatus) throw httpError(400,"Attendance and lesson status do not match");
    if(completionInput.attendanceStatus!=="coming") completionInput.nextPlan=null;
  }
  const cleanScheduleId = String(scheduleId || input.scheduleId || "").trim();
  const cleanSourceKey = String(sourceKey || input.sourceKey || "").trim();
  const requestedLessonId = String(lessonId || "").trim();
  const resolvedLessonId = requestedLessonId || (
    cleanScheduleId || cleanSourceKey
      ? stableLessonDocumentId({ scheduleId: cleanScheduleId || cleanSourceKey, occurrenceDate: input.date, studentId: input.studentId })
      : `journal_${mutationId}`
  );
  if (resolvedLessonId.includes("/")) throw httpError(400, "Invalid lessonId");
  const signature = lessonMutationSignature({
    lessonId: resolvedLessonId,
    scheduleId: cleanScheduleId || cleanSourceKey,
    lesson: input,
    completion: completionInput,
  });
  const requestRef = db.collection("lessonJournalRequests").doc(mutationId);
  const lessonRef = db.collection("lessons").doc(resolvedLessonId);
  const studentRef = db.collection("students").doc(input.studentId);
  const scheduleRef = cleanScheduleId ? db.collection("schedule").doc(cleanScheduleId) : null;
  const homeworkRef = completionInput?.homeworkTask ? db.collection("homework").doc(`lesson-completion-${resolvedLessonId}`) : null;
  const followUpRef = completionInput?.followUpTitle ? db.collection("tasks").doc(`lesson-follow-up-${resolvedLessonId}`) : null;
  const packagesQuery = db.collection("studentPackages").where("studentId", "==", input.studentId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  const saved = await db.runTransaction(async transaction => {
    const [requestSnap, lessonSnap, studentSnap, scheduleSnap, packagesSnap] = await Promise.all([
      transaction.get(requestRef),
      transaction.get(lessonRef),
      transaction.get(studentRef),
      scheduleRef ? transaction.get(scheduleRef) : Promise.resolve(null),
      transaction.get(packagesQuery),
    ]);
    if (requestSnap.exists) {
      if (requestSnap.data().creationSignature !== signature) {
        throw httpError(409, "requestId already used for another lesson update");
      }
      return { ...(requestSnap.data().result || {}), idempotent: true };
    }
    if (!studentSnap.exists) throw httpError(404, "Student not found");
    const previous = lessonSnap.exists ? lessonSnap.data() : {};
    const student = studentSnap.data();
    const schedule = scheduleSnap?.exists ? scheduleSnap.data() : {};
    if (requestedLessonId && !lessonSnap.exists) throw httpError(404, "Lesson not found");
    if (cleanScheduleId && !scheduleSnap?.exists) throw httpError(404, "Schedule entry not found");
    if (schedule.studentId && schedule.studentId !== input.studentId) {
      throw httpError(409, "Schedule entry belongs to another student");
    }
    if (!lessonActorCanWrite(actor, { lesson: previous, schedule, student })) {
      throw httpError(403, "Lesson belongs to another teacher");
    }
    const protectedBilling = String(previous.invoiceId || "").trim()
      || ["invoiced", "paid_directly", "free", "written_off", "credited"].includes(previous.billingStatus);
    if (protectedBilling && (
      previous.studentId !== input.studentId
      || previous.date !== input.date
      || previous.status !== input.status
    )) {
      throw httpError(409, "Billed lesson basis cannot be changed");
    }
    await assertFinancialDateOpen(transaction, input.date);
    if (previous.date && previous.date !== input.date) await assertFinancialDateOpen(transaction, previous.date);

    const ledgerManaged = !packagesSnap.empty
      || previous.packageAccountingSource === "package_ledger_v1";
    const counterDelta = ledgerManaged
      ? 0
      : lessonCompletionCounterDelta(previous.status, input.status);
    const nextBillingStatus = protectedBilling
      ? previous.billingStatus || ""
      : input.status === "Toimunud" ? "unbilled" : "";
    const lesson = {
      ...input,
      scheduleId: cleanScheduleId,
      sourceKey: cleanSourceKey,
      teacher: input.teacher || schedule.teacher || student.teacher || actorData.name,
      teacherUid: input.teacherUid || schedule.teacherUid || student.teacherUid || actor.decoded.uid,
      billingStatus: nextBillingStatus,
      accountingSource: "lesson_journal_v2",
      submittedAt: nowIso,
      submittedAtIso: nowIso,
      updatedAt: nowIso,
      updatedBy: actorData,
      ...(lessonSnap.exists ? {} : { createdAt: nowIso, createdBy: actorData }),
      ...(ledgerManaged ? {
        packageAccountingSource: "package_ledger_v1",
        packageConsumptionStatus: "pending",
        packageSyncError: "",
      } : {}),
      ...(completionInput ? {completionWorkflow:{attendanceStatus:completionInput.attendanceStatus,homeworkId:homeworkRef?.id||"",nextCurriculumPlan:completionInput.nextPlan||null,followUpTaskId:followUpRef?.id||"",completedAt:nowIso,completedBy:actorData}} : {}),
    };
    transaction.set(lessonRef, lesson, { merge: true });
    if (scheduleRef) {
      const scheduleStatus = scheduleStatusForLesson(input.status);
      const attendanceKey = `${input.studentId}_${input.date}`;
      const attendancePatch = completionInput ? {attendance:{...(schedule.attendance||{}),[attendanceKey]:{status:completionInput.attendanceStatus,by:actor.decoded.uid,byName:actorData.name,byRole:actorData.role,updatedAt:nowIso}}} : {};
      const schedulePatch = isRecurringSchedule(schedule)
        ? {
            status: "Planeeritud",
            occurrenceStatuses: {
              ...(schedule.occurrenceStatuses || {}),
              [input.date]: {
                status: scheduleStatus,
                lessonEntryId: resolvedLessonId,
                updatedAt: nowIso,
              },
            },
            lessonUpdatedAt: nowIso,
            ...attendancePatch,
          }
        : {
            status: scheduleStatus,
            lessonEntryId: resolvedLessonId,
            lessonOccurrenceDate: input.date,
            lessonUpdatedAt: nowIso,
            ...attendancePatch,
          };
      transaction.set(scheduleRef, schedulePatch, { merge: true });
    }
    if (counterDelta !== 0 || completionInput?.nextPlan) {
      transaction.set(studentRef, {
        ...(completionInput?.nextPlan?{curriculumPlan:{...completionInput.nextPlan,updatedAt:nowIso,updatedByUid:actor.decoded.uid}}:{}),
        packageUsed: Math.max(0, (Number(student.packageUsed) || 0) + counterDelta),
        lessonsSinceInvoice: Math.max(0, (Number(student.lessonsSinceInvoice) || 0) + counterDelta),
        lessonAccountingUpdatedAt: nowIso,
      }, { merge: true });
    }
    if(homeworkRef) transaction.set(homeworkRef,{studentId:input.studentId,studentName:input.studentName,task:completionInput.homeworkTask,due:completionInput.homeworkDue,status:"Ootel",source:"lesson_completion",lessonId:resolvedLessonId,scheduleId:cleanScheduleId,teacher:lesson.teacher,teacherUid:lesson.teacherUid,createdAt:nowIso,createdByUid:actor.decoded.uid,createdByName:actorData.name},{merge:true});
    if(followUpRef) transaction.set(followUpRef,{title:completionInput.followUpTitle,assignedTo:lesson.teacher,status:"open",priority:"normal",category:"lesson",dueDate:completionInput.homeworkDue||input.date,studentId:input.studentId,studentName:input.studentName,lessonId:resolvedLessonId,createdAt:nowIso,createdByUid:actor.decoded.uid,createdByName:actorData.name},{merge:true});
    const result = {
      lesson: { id: resolvedLessonId, ...previous, ...lesson },
      lessonId: resolvedLessonId,
      scheduleId: cleanScheduleId,
      scheduleStatus: scheduleStatusForLesson(input.status),
      counterDelta,
      ledgerManaged,
      completion:completionInput?{homeworkId:homeworkRef?.id||"",followUpTaskId:followUpRef?.id||"",nextCurriculumPlan:completionInput.nextPlan||null}:null,
    };
    const requestResult = {
      lessonId: resolvedLessonId,
      scheduleId: cleanScheduleId,
      scheduleStatus: result.scheduleStatus,
      counterDelta,
      ledgerManaged,
    };
    transaction.create(requestRef, {
      creationSignature: signature,
      requestId: mutationId,
      actor: actorData,
      createdAt: nowIso,
      result: requestResult,
    });
    return { ...result, idempotent: false };
  });

  if (!saved.lesson) {
    const lessonSnap = await lessonRef.get();
    if (!lessonSnap.exists) throw httpError(409, "Saved lesson no longer exists");
    saved.lesson = { id: lessonSnap.id, ...lessonSnap.data() };
  }
  if (saved.ledgerManaged) {
    try {
      let packageResult = await syncLessonPackageConsumption({
        actor,
        lessonId: saved.lessonId,
        requestId: `${mutationId}_package`,
      });
      // the length changed after the lesson took its credits: the old number came back, take the new one
      if (packageResult.status === "restored" && packageResult.changed) {
        packageResult = await syncLessonPackageConsumption({ actor, lessonId: saved.lessonId, requestId: `${String(mutationId).slice(0, 100)}_package_again` });
      }
      const lessonFields = packageResult.lessonFields || {};
      return {
        ...saved,
        lesson: { ...saved.lesson, ...lessonFields },
        packageSync: packageResult,
      };
    } catch (error) {
      const message = cleanText(error.message || "Package sync failed", 500);
      await lessonRef.set({
        packageAccountingSource: "package_ledger_v1",
        packageConsumptionStatus: "needs_attention",
        packageSyncError: message,
        packageSyncedAt: nowIso,
      }, { merge: true });
      return {
        ...saved,
        lesson: {
          ...saved.lesson,
          packageAccountingSource: "package_ledger_v1",
          packageConsumptionStatus: "needs_attention",
          packageSyncError: message,
        },
        packageSync: { status: "needs_attention", reason: message },
      };
    }
  }
  return saved;
}

// Removes a lesson mark (the lesson is planned again). A lesson that took a package credit (or is owed one) is removed
// too (Fable review T2, 2026-11-12): the credit comes back through the package ledger right after
// (syncLessonPackageConsumption on the deleted lesson: a `lesson_restoration` entry, or the owed state cleared).
async function deleteLessonJournal({ actor, lessonId, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const result = await deleteLessonJournalEntry({ actor, lessonId, requestId: mutationId });
  if (!result.packageMovement) return result;
  try {
    const packageSync = await syncLessonPackageConsumption({
      actor,
      lessonId: result.lessonId,
      requestId: `${mutationId.slice(0, 110)}_package`,
      actorAlreadyAuthorized: true,
    });
    return { ...result, packageSync: { status: packageSync.status, changed: Boolean(packageSync.changed), balanceAfter: packageSync.balanceAfter ?? null } };
  } catch (error) {
    // 404: the lesson tokens trigger (syncLessonTokens, CRM v2 marks) already gave the credit back
    if (error.status === 404) return { ...result, packageSync: { status: "already_settled", changed: false, balanceAfter: null } };
    // the mark is removed; the credit is still out — syncLessonTokens / an admin sync gives it back (logged, shown)
    console.error(`Lesson ${result.lessonId} removed but its package credit was not restored:`, error.message);
    return { ...result, packageSync: { status: "needs_attention", changed: false, reason: error.message } };
  }
}

async function deleteLessonJournalEntry({ actor, lessonId, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanLessonId = String(lessonId || "").trim();
  if (!cleanLessonId || cleanLessonId.includes("/")) throw httpError(400, "Valid lessonId required");
  const signature = crypto.createHash("sha256")
    .update(JSON.stringify({ action: "lesson.delete", lessonId: cleanLessonId }))
    .digest("hex");
  const lessonRef = db.collection("lessons").doc(cleanLessonId);
  const requestRef = db.collection("lessonJournalRequests").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const [requestSnap, lessonSnap] = await Promise.all([
      transaction.get(requestRef),
      transaction.get(lessonRef),
    ]);
    if (requestSnap.exists) {
      if (requestSnap.data().creationSignature !== signature) {
        throw httpError(409, "requestId already used for another lesson operation");
      }
      return { ...(requestSnap.data().result || {}), idempotent: true };
    }
    if (!lessonSnap.exists) throw httpError(404, "Lesson not found");
    const lesson = lessonSnap.data();
    const packageStateRef = db.collection("lessonPackageStates").doc(cleanLessonId);
    const packageStateSnap = await transaction.get(packageStateRef);
    const packageState = packageStateSnap.exists ? packageStateSnap.data() : {};
    const studentRef = lesson.studentId && lesson.studentId !== "ext"
      ? db.collection("students").doc(lesson.studentId)
      : null;
    const scheduleRef = lesson.scheduleId
      ? db.collection("schedule").doc(lesson.scheduleId)
      : null;
    const [studentSnap, scheduleSnap] = await Promise.all([
      studentRef ? transaction.get(studentRef) : Promise.resolve(null),
      scheduleRef ? transaction.get(scheduleRef) : Promise.resolve(null),
    ]);
    const student = studentSnap?.exists ? studentSnap.data() : {};
    const schedule = scheduleSnap?.exists ? scheduleSnap.data() : {};
    if (!lessonActorCanWrite(actor, { lesson, schedule, student })) {
      throw httpError(403, "Lesson belongs to another teacher");
    }
    // invoiced / paid in cash: refused; a package credit taken (or owed) goes back through the ledger after this
    // transaction (deleteLessonJournal); CRM v2 marks never moved the card's legacy counters (lesson-record-core)
    const plan = lessonRemovalPlan(lesson, packageState, scheduleSnap?.exists ? schedule : null);
    if (plan.refusal) throw httpError(plan.refusal.status, plan.refusal.message);
    await assertFinancialDateOpen(transaction, lesson.date);
    const { packageMovement, counterDelta } = plan;
    if (studentRef && studentSnap?.exists && counterDelta) {
      transaction.set(studentRef, {
        packageUsed: Math.max(0, (Number(student.packageUsed) || 0) + counterDelta),
        lessonsSinceInvoice: Math.max(0, (Number(student.lessonsSinceInvoice) || 0) + counterDelta),
        lessonAccountingUpdatedAt: nowIso,
      }, { merge: true });
    }
    if (scheduleRef && plan.touchSchedule) {
      if (isRecurringSchedule(schedule) && lesson.date) {
        const occurrenceStatuses = { ...(schedule.occurrenceStatuses || {}) };
        delete occurrenceStatuses[lesson.date];
        transaction.update(scheduleRef, { occurrenceStatuses, status: "Planeeritud", ...(schedule.lessonEntryId === cleanLessonId ? { lessonEntryId: "", lessonOccurrenceDate: "" } : {}), lessonUpdatedAt: nowIso });
      } else if (!schedule.lessonEntryId || schedule.lessonEntryId === cleanLessonId) {
        transaction.set(scheduleRef, {
          status: "Planeeritud",
          lessonEntryId: "",
          lessonOccurrenceDate: "",
          lessonUpdatedAt: nowIso,
        }, { merge: true });
      }
    }
    transaction.delete(lessonRef);
    const result = {
      deleted: true,
      lessonId: cleanLessonId,
      scheduleId: lesson.scheduleId || "",
      counterDelta,
      packageMovement,
    };
    transaction.create(auditRef, {
      entityType: "lesson",
      entityId: cleanLessonId,
      action: "lesson.deleted",
      studentId: lesson.studentId || "",
      studentName: lesson.studentName || "",
      lessonDate: lesson.date || "",
      lessonStatus: lesson.status || "",
      scheduleId: lesson.scheduleId || "",
      actor: actorData,
      reason: packageMovement ? "Unbilled diary entry deleted; its package credit movement is reversed through the ledger" : "Unbilled diary entry deleted",
      createdAt: nowIso,
      requestId: mutationId,
    });
    // the same activity line as a mark removed in the calendar (crm-v2 lessons.removeMark)
    if (lesson.accountingSource === "crm_v2") {
      transaction.set(db.collection("activityLog").doc(), {
        type: "lesson.mark_removed",
        label: `${lesson.studentName || "Õpilane"} tunni märge eemaldatud`,
        studentId: lesson.studentId || "",
        studentName: lesson.studentName || "",
        byUid: actorData.uid || "",
        byName: actorData.name || "",
        byRole: actorData.role || "",
        createdAt: nowIso,
        date: lesson.date || "",
        meta: { lessonId: cleanLessonId, scheduleId: lesson.scheduleId || "", from: lesson.status || "", packageMovement },
      });
    }
    transaction.create(requestRef, {
      creationSignature: signature,
      requestId: mutationId,
      actor: actorData,
      createdAt: nowIso,
      result,
    });
    return { ...result, idempotent: false };
  });
}

async function createLessonInvoice({
  actor,
  studentId,
  lessonIds,
  due,
  description,
  paymentReference,
  requestId,
  issuer: requestedIssuer = "",
}) {
  const mutationId = cleanRequestId(requestId);
  const cleanStudentId = String(studentId || "").trim();
  if (!cleanStudentId) throw httpError(400, "studentId required");
  if (!Array.isArray(lessonIds) || lessonIds.length === 0 || lessonIds.length > 100) {
    throw httpError(400, "Between 1 and 100 lessonIds required");
  }
  const uniqueLessonIds = [...new Set(lessonIds.map(id => String(id || "").trim()).filter(Boolean))].sort();
  if (uniqueLessonIds.length !== lessonIds.length) {
    throw httpError(400, "lessonIds must be non-empty and unique");
  }
  const cleanDue = String(due || "").trim();
  const parsedDue = new Date(`${cleanDue}T12:00:00.000Z`);
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(cleanDue)
    || Number.isNaN(parsedDue.getTime())
    || parsedDue.toISOString().slice(0, 10) !== cleanDue
  ) {
    throw httpError(400, "Valid due date required");
  }
  const cleanDescription = cleanText(description, 300);
  const cleanReference = cleanText(paymentReference, 160);
  const signature = crypto.createHash("sha256").update(JSON.stringify({
    studentId: cleanStudentId,
    lessonIds: uniqueLessonIds,
    due: cleanDue,
    description: cleanDescription,
    paymentReference: cleanReference,
  })).digest("hex");
  const invoiceRef = db.collection("invoices").doc(mutationId);
  const studentRef = db.collection("students").doc(cleanStudentId);
  const lessonRefs = uniqueLessonIds.map(id => db.collection("lessons").doc(id));
  const studentLessonsQuery = db.collection("lessons").where("studentId", "==", cleanStudentId);
  const tariffAssignmentsQuery = db.collection("studentTariffAssignments")
    .where("studentId", "==", cleanStudentId);
  const nowIso = new Date().toISOString();
  const todayIso = appToday(nowIso);
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existingInvoice = await transaction.get(invoiceRef);
    if (existingInvoice.exists) {
      if (existingInvoice.data().creationSignature !== signature) {
        throw httpError(409, "requestId already used for a different invoice");
      }
      return { invoice: { id: existingInvoice.id, ...existingInvoice.data() }, idempotent: true };
    }
    const [studentSnap, issuerContext, studentLessonsSnap, tariffAssignmentsSnap, revenuePlanSnap] = await Promise.all([
      transaction.get(studentRef),
      invoiceIssuer.readIssuerContext(transaction, db, [cleanStudentId]),
      transaction.get(studentLessonsQuery),
      transaction.get(tariffAssignmentsQuery),
      transaction.get(db.collection("studentRevenuePlans").doc(cleanStudentId)),
    ]);
    if (!studentSnap.exists) throw httpError(404, "Student not found");

    const student = studentSnap.data();
    const studentLessons = studentLessonsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    const hasLegacyCounter = Object.prototype.hasOwnProperty.call(student, "lessonsSinceInvoice");
    const eligibleLessons = selectBillableLessons(
      studentLessons,
      hasLegacyCounter ? student.lessonsSinceInvoice : undefined,
    );
    const eligibleById = new Map(eligibleLessons.map(lesson => [lesson.id, lesson]));
    const selectedLessons = uniqueLessonIds.map(id => {
      const lesson = eligibleById.get(id);
      if (!lesson) throw httpError(409, `Lesson ${id} is not currently billable`);
      return lesson;
    });
    // one calendar occurrence must not be billed twice: two journal records of the same schedule slot (client and
    // server ids, two open windows) are refused here instead of reaching the invoice
    const occurrenceKey = lesson => (lesson.scheduleId && lesson.date ? `${lesson.scheduleId}|${lesson.date}` : "");
    const counted = studentLessons.filter(lesson => occurrenceKey(lesson)
      && (lessonIsBillable(lesson) || String(lesson.invoiceId || "").trim()));
    for (const lesson of selectedLessons) {
      const key = occurrenceKey(lesson);
      if (key && counted.some(other => other.id !== lesson.id && occurrenceKey(other) === key)) {
        throw httpError(409, `Lesson ${lesson.id} duplicates another record of the same calendar lesson (${lesson.date}); remove the duplicate first`);
      }
    }
    for (const date of [...new Set([todayIso, ...selectedLessons.map(lesson => lesson.date)])]) {
      await assertFinancialDateOpen(transaction, date);
    }
    // Hinnakiri 2027: a plan that starts later („Kehtib alates”) does not price today's invoice yet
    const lessonPrice = lessonPriceFor(student, revenuePlanSnap.exists ? priceListCore.planAt(revenuePlanSnap.data(), todayIso) : null);
    const tariffAssignments = tariffAssignmentsSnap.docs
      .map(doc => ({ id: doc.id, ...doc.data() }));
    const lessonData = buildLessonInvoiceLines(
      selectedLessons,
      lessonPrice,
      tariffAssignments,
    );
    // „Arve väljastaja”: FIE only for the owner's own lessons of a card set to FIE (or the owner's explicit choice)
    const issuerChoice = decideIssuerOrThrow({
      lines: selectedLessons.map(lesson => invoiceIssuer.lessonLine(issuerContext, lesson, cleanStudentId)),
      requested: requestedIssuer,
      isOwner: isSuperAdmin(actor.decoded),
      ready: issuerContext.ready,
    });
    const issued = await invoiceIssuer.nextIssuerNumber(transaction, db, { issuer: issuerChoice, todayIso });
    const invoiceNum = issued.invoiceNum;
    const auditRef = db.collection(issuerCore.collectionFor("financialAudit", issuerChoice)).doc(mutationId);
    // the same payer snapshot as every other new invoice and the same address the e-mail goes to (invoice-payer-core)
    let linkedAccountEmail = "";
    if (!invoicePayer.cardPayerEmail(student)) {
      for (const id of invoicePayer.linkedParentIds(student)) {
        const userSnap = await transaction.get(db.collection("users").doc(id));
        linkedAccountEmail = userSnap.exists ? firstEmail(userSnap.data().email) : "";
        if (linkedAccountEmail) break;
      }
    }
    const payer = invoicePayer.invoicePayerSnapshot(student, { linkedAccountEmail });
    const invoice = {
      num: invoiceNum,
      status: "Ootel",
      date: todayIso,
      due: cleanDue,
      paymentDueRule: dueDayCore.dueRuleFor(cleanDue),
      paymentReference: cleanReference || invoiceNum,
      invoiceTargetType: "student",
      studentId: cleanStudentId,
      studentName: payer.studentName,
      parentUid: payer.parentUid,
      linkedParentId: payer.linkedParentId,
      guardianUid: payer.guardianUid,
      parentName: payer.parentName,
      parentEmail: payer.parentEmail,
      parentEmailLower: payer.parentEmailLower,
      payerName: payer.payerName,
      payerEmail: payer.payerEmail,
      payerEmailLower: payer.payerEmailLower,
      amountCents: lessonData.amountCents,
      amount: lessonData.amount,
      paidAmountCents: 0,
      paidAmount: 0,
      balanceDueCents: lessonData.amountCents,
      balanceDue: lessonData.amount,
      overpaidAmountCents: 0,
      overpaidAmount: 0,
      paymentStatus: "unpaid",
      paymentCount: 0,
      parentPaymentStatus: "pending",
      parentPaymentMethod: "",
      parentPaymentSubmittedAt: "",
      emailStatus: "",
      emailRecipient: "",
      emailSentAt: "",
      emailLastType: "",
      lastReminderSentAt: "",
      reminderCount: 0,
      due10ReminderMonth: "",
      desc: cleanDescription || (
        lessonData.lessonPrice > 0
          ? `${lessonData.lessonCount} keeletundi x ${lessonData.lessonPrice}€`
          : `${lessonData.lessonCount} keeletundi tariifide järgi`
      ),
      lessonCount: lessonData.lessonCount,
      lessonPrice: lessonData.lessonPrice,
      lessonPriceCents: lessonData.lessonPriceCents,
      lessonIds: lessonData.lessonIds,
      lines: lessonData.lines,
      lineVersion: lessonData.tariffAssignmentIds.length ? 2 : 1,
      billingMode: "lesson_lines_v1",
      pricingMode: lessonData.pricingMode,
      tariffIds: lessonData.tariffIds,
      tariffAssignmentIds: lessonData.tariffAssignmentIds,
      autoGenerated: true,
      creationSignature: signature,
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
      ...issuerCore.issuerFields(issuerChoice, issuerContext.settings),
    };

    transaction.create(invoiceRef, invoice);
    issued.commit(transaction, nowIso);
    const lineByLessonId = new Map(
      lessonData.lines.map((line, index) => [line.lessonId, { line, index }]),
    );
    lessonRefs.forEach(ref => {
      const pricedLine = lineByLessonId.get(ref.id);
      transaction.set(ref, {
        billingStatus: "invoiced",
        invoiceId: invoiceRef.id,
        invoiceNum,
        invoiceLineIndex: pricedLine.index,
        billedAmountCents: pricedLine.line.amountCents,
        billedAmount: pricedLine.line.amount,
        pricingSource: pricedLine.line.pricingSource,
        ...(pricedLine.line.tariffId ? { billedTariffId: pricedLine.line.tariffId } : {}),
        ...(pricedLine.line.tariffName
          ? { billedTariffName: pricedLine.line.tariffName }
          : {}),
        ...(pricedLine.line.tariffAssignmentId
          ? { billedTariffAssignmentId: pricedLine.line.tariffAssignmentId }
          : {}),
        invoicedAt: nowIso,
        billingUpdatedAt: nowIso,
      }, { merge: true });
    });
    transaction.set(studentRef, {
      lessonsSinceInvoice: Math.max(
        0,
        (Number(student.lessonsSinceInvoice) || 0) - lessonData.lessonCount,
      ),
      lastInvoiceAt: todayIso,
    }, { merge: true });
    transaction.create(auditRef, {
      entityType: "invoice",
      entityId: invoiceRef.id,
      action: "invoice.created_from_lessons",
      invoiceId: invoiceRef.id,
      invoiceNum,
      studentId: cleanStudentId,
      studentName: invoice.studentName,
      lessonIds: lessonData.lessonIds,
      pricingMode: lessonData.pricingMode,
      tariffIds: lessonData.tariffIds,
      tariffAssignmentIds: lessonData.tariffAssignmentIds,
      amountCents: lessonData.amountCents,
      amount: lessonData.amount,
      actor: actorData,
      reason: "Completed lessons invoiced",
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { invoice: { id: invoiceRef.id, ...invoice }, idempotent: false };
  });
}

async function setLessonBillingDisposition({
  actor,
  lessonId,
  billingStatus,
  reason,
  requestId,
}) {
  const mutationId = cleanRequestId(requestId);
  const cleanLessonId = String(lessonId || "").trim();
  if (!cleanLessonId) throw httpError(400, "lessonId required");
  const cleanReason = cleanText(reason);
  if (!cleanReason) throw httpError(400, "Reason required");
  const cleanBillingStatus = String(billingStatus || "").trim();
  const lessonRef = db.collection("lessons").doc(cleanLessonId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existingAudit = await transaction.get(auditRef);
    if (existingAudit.exists) {
      const existing = existingAudit.data();
      if (
        existing.action !== "lesson.billing_disposition_changed"
        || existing.lessonId !== cleanLessonId
        || existing.afterBillingStatus !== cleanBillingStatus
      ) {
        throw httpError(409, "requestId already used for a different financial mutation");
      }
      return { lessonId: cleanLessonId, billingStatus: cleanBillingStatus, idempotent: true };
    }
    const lessonSnap = await transaction.get(lessonRef);
    if (!lessonSnap.exists) throw httpError(404, "Lesson not found");
    const lesson = lessonSnap.data();
    const disposition = lessonBillingDispositionPatch(
      lesson,
      cleanBillingStatus,
      nowIso,
    );
    const studentId = String(lesson.studentId || "").trim();
    const studentRef = studentId && studentId !== "ext"
      ? db.collection("students").doc(studentId)
      : null;
    const studentSnap = studentRef ? await transaction.get(studentRef) : null;
    if (studentRef && !studentSnap.exists) throw httpError(409, "Lesson student not found");
    await assertFinancialDateOpen(transaction, lesson.date);

    const lessonPatch = {
      billingDispositionReason: cleanReason,
      billingUpdatedAt: nowIso,
      billingUpdatedBy: actorData,
    };
    if (disposition.billingStatus === null) {
      lessonPatch.billingStatus = FieldValue.delete();
      lessonPatch.billingDispositionReason = FieldValue.delete();
    } else {
      lessonPatch.billingStatus = disposition.billingStatus;
    }
    transaction.set(lessonRef, lessonPatch, { merge: true });
    if (studentRef && disposition.counterDelta !== 0) {
      const student = studentSnap.data();
      transaction.set(studentRef, {
        lessonsSinceInvoice: Math.max(
          0,
          (Number(student.lessonsSinceInvoice) || 0) + disposition.counterDelta,
        ),
        billingUpdatedAt: nowIso,
      }, { merge: true });
    }
    transaction.create(auditRef, {
      entityType: "lesson",
      entityId: cleanLessonId,
      action: "lesson.billing_disposition_changed",
      lessonId: cleanLessonId,
      studentId,
      studentName: lesson.studentName || "",
      lessonDate: lesson.date || "",
      beforeBillingStatus: lesson.billingStatus
        || (lesson.status === "Toimunud" ? "unbilled_legacy" : "unset"),
      afterBillingStatus: cleanBillingStatus,
      counterDelta: disposition.counterDelta,
      actor: actorData,
      reason: cleanReason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      lesson: {
        id: cleanLessonId,
        ...lesson,
        billingStatus: disposition.billingStatus || "",
        billingDispositionReason: disposition.billingStatus === null ? "" : cleanReason,
        billingUpdatedAt: nowIso,
        billingUpdatedBy: actorData,
      },
      counterDelta: disposition.counterDelta,
      idempotent: false,
    };
  });
}

async function activeInvoicePayments(transaction, invoiceId, issuer = "company") {
  const snap = await transaction.get(
    db.collection(issuerCore.collectionFor("payments", issuer)).where("invoiceId", "==", invoiceId),
  );
  return snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
}

function bankAllocationStatus(allocatedAmountCents, unappliedAmountCents) {
  if (allocatedAmountCents <= 0) return "unapplied";
  return unappliedAmountCents > 0 ? "partially_allocated" : "allocated";
}

async function transferInvoiceOverpayment({ actor, invoiceId, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanInvoiceId = String(invoiceId || "").trim();
  const cleanReason = cleanText(reason);
  if (!cleanInvoiceId) throw httpError(400, "invoiceId required");
  if (!cleanReason) throw httpError(400, "Reason required");
  const signature = crypto.createHash("sha256").update(JSON.stringify({
    invoiceId: cleanInvoiceId,
    reason: cleanReason,
  })).digest("hex");
  const invoiceRef = db.collection("invoices").doc(cleanInvoiceId);
  const resolutionRef = db.collection("overpaymentResolutions").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existingResolution = await transaction.get(resolutionRef);
    if (existingResolution.exists) {
      if (existingResolution.data().signature !== signature) {
        throw httpError(409, "requestId already used for a different overpayment resolution");
      }
      return {
        resolution: { id: existingResolution.id, ...existingResolution.data() },
        idempotent: true,
      };
    }
    const invoiceSnap = await transaction.get(invoiceRef);
    if (!invoiceSnap.exists) throw httpError(404, "Invoice not found");
    const invoice = invoiceSnap.data();
    assertCompanyInvoice(actor, invoice, "FIE arve ülemakset ei tehta ettevõtte ettemaksuks.");
    const payments = await activeInvoicePayments(transaction, cleanInvoiceId);
    const plan = planInvoiceOverpaymentTransfer(invoice, payments);
    const paymentsById = new Map(payments.map(payment => [payment.id, payment]));
    const bankIds = [...new Set(plan.allocations
      .map(allocation => paymentsById.get(allocation.paymentId)?.bankTransactionId)
      .filter(Boolean))];
    const bankRefs = bankIds.map(id => db.collection("bankTransactions").doc(String(id)));
    const bankSnaps = await Promise.all(bankRefs.map(ref => transaction.get(ref)));
    bankSnaps.forEach((snap, index) => {
      if (!snap.exists) throw httpError(409, `Source bank transaction ${bankIds[index]} not found`);
    });
    const bankById = new Map(bankSnaps.map((snap, index) => [
      bankIds[index],
      { ref: bankRefs[index], data: snap.data(), resolvedAmountCents: 0 },
    ]));

    const creditIds = [];
    const creditSummaries = [];
    const resolvedPayments = payments.map(payment => ({ ...payment }));
    plan.allocations.forEach((allocation, index) => {
      const payment = paymentsById.get(allocation.paymentId);
      if (!payment) throw httpError(409, "Overpayment source payment not found");
      const previousResolvedAmountCents = Number(payment.resolvedAmountCents)
        || Math.round((Number(payment.resolvedAmount) || 0) * 100);
      const resolvedAmountCents = previousResolvedAmountCents + allocation.amountCents;
      const netAmountCents = paymentNetAmountCents({
        ...payment,
        resolvedAmountCents,
      });
      const paymentRef = db.collection("payments").doc(payment.id);
      transaction.set(paymentRef, {
        resolvedAmountCents,
        resolvedAmount: centsToAmount(resolvedAmountCents),
        netAmountCents,
        netAmount: centsToAmount(netAmountCents),
        resolutionIds: FieldValue.arrayUnion(mutationId),
        lastResolvedAt: nowIso,
        updatedAt: nowIso,
      }, { merge: true });
      const resolvedIndex = resolvedPayments.findIndex(item => item.id === payment.id);
      resolvedPayments[resolvedIndex] = {
        ...resolvedPayments[resolvedIndex],
        resolvedAmountCents,
      };

      const creditId = `${mutationId}_c${index + 1}`;
      const creditRef = db.collection("payerCredits").doc(creditId);
      const payerName = payment.payerName
        || invoice.payerName
        || invoice.parentName
        || invoice.studentName
        || "";
      const payerCredit = {
        payerKey: payerKey(payerName),
        payerName,
        studentId: invoice.studentId || "",
        studentName: invoice.studentName || "",
        bankTransactionId: payment.bankTransactionId || "",
        sourcePaymentId: payment.id,
        sourceInvoiceId: cleanInvoiceId,
        sourceInvoiceNum: invoice.num || "",
        overpaymentResolutionId: mutationId,
        originalAmountCents: allocation.amountCents,
        originalAmount: centsToAmount(allocation.amountCents),
        availableAmountCents: allocation.amountCents,
        availableAmount: centsToAmount(allocation.amountCents),
        appliedAmountCents: 0,
        appliedAmount: 0,
        refundedAmountCents: 0,
        refundedAmount: 0,
        status: "open",
        createdAt: nowIso,
        createdBy: actorData,
      };
      transaction.create(creditRef, payerCredit);
      creditIds.push(creditId);
      creditSummaries.push({
        creditId,
        paymentId: payment.id,
        bankTransactionId: payment.bankTransactionId || "",
        amountCents: allocation.amountCents,
        amount: centsToAmount(allocation.amountCents),
      });
      if (payment.bankTransactionId) {
        bankById.get(payment.bankTransactionId).resolvedAmountCents += allocation.amountCents;
      }
    });

    bankById.forEach(({ ref, data, resolvedAmountCents }) => {
      const allocatedAmountCents = Math.max(
        0,
        (Number(data.allocatedAmountCents) || 0) - resolvedAmountCents,
      );
      const unappliedAmountCents = Math.max(
        0,
        (Number(data.unappliedAmountCents) || 0) + resolvedAmountCents,
      );
      transaction.set(ref, {
        allocatedAmountCents,
        allocatedAmount: centsToAmount(allocatedAmountCents),
        unappliedAmountCents,
        unappliedAmount: centsToAmount(unappliedAmountCents),
        status: bankAllocationStatus(allocatedAmountCents, unappliedAmountCents),
        overpaymentResolutionIds: FieldValue.arrayUnion(mutationId),
        updatedAt: nowIso,
      }, { merge: true });
    });

    const invoicePatch = invoiceFinancialPatch(invoice, resolvedPayments, nowIso);
    if (invoicePatch.overpaidAmountCents !== 0 || invoicePatch.balanceDueCents !== 0) {
      throw httpError(409, "Overpayment resolution did not balance the invoice");
    }
    const isFullyCredited = invoice.correctionStatus === "fully_credited"
      || Number(invoice.effectiveAmountCents) === 0;
    const balancedInvoicePatch = isFullyCredited
      ? { ...invoicePatch, status: "Krediteeritud", paymentStatus: "credited" }
      : invoicePatch;
    transaction.set(invoiceRef, {
      ...balancedInvoicePatch,
      overpaymentResolutionIds: FieldValue.arrayUnion(mutationId),
      lastOverpaymentResolvedAt: nowIso,
    }, { merge: true });
    const resolution = {
      invoiceId: cleanInvoiceId,
      invoiceNum: invoice.num || "",
      payerName: invoice.payerName || invoice.parentName || invoice.studentName || "",
      amountCents: plan.overpaidAmountCents,
      amount: centsToAmount(plan.overpaidAmountCents),
      type: "payer_credit",
      credits: creditSummaries,
      creditIds,
      sourcePaymentIds: plan.allocations.map(allocation => allocation.paymentId),
      signature,
      reason: cleanReason,
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
    };
    transaction.create(resolutionRef, resolution);
    transaction.create(auditRef, {
      entityType: "overpaymentResolution",
      entityId: mutationId,
      action: "invoice.overpayment_transferred_to_credit",
      invoiceId: cleanInvoiceId,
      invoiceNum: invoice.num || "",
      amountCents: plan.overpaidAmountCents,
      amount: centsToAmount(plan.overpaidAmountCents),
      credits: creditSummaries,
      before: {
        paidAmount: Number(invoice.paidAmount) || 0,
        overpaidAmount: Number(invoice.overpaidAmount) || centsToAmount(plan.overpaidAmountCents),
      },
      after: {
        paidAmount: balancedInvoicePatch.paidAmount,
        overpaidAmount: balancedInvoicePatch.overpaidAmount,
        balanceDue: balancedInvoicePatch.balanceDue,
      },
      actor: actorData,
      reason: cleanReason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      resolution: { id: mutationId, ...resolution },
      invoice: { id: cleanInvoiceId, ...invoice, ...balancedInvoicePatch },
      payerCredits: creditSummaries,
      idempotent: false,
    };
  });
}

async function refundPayerCredit({
  actor,
  creditId,
  amount,
  refundedAt,
  method,
  reference,
  reason,
  requestId,
}) {
  const mutationId = cleanRequestId(requestId);
  const cleanCreditId = String(creditId || "").trim();
  if (!cleanCreditId) throw httpError(400, "creditId required");
  const amountCents = toCents(amount, "refund amount");
  const cleanReason = cleanText(reason);
  if (!cleanReason) throw httpError(400, "Reason required");
  const nowIso = new Date().toISOString();
  const rawRefundDate = String(refundedAt || "");
  const parsedRefundDate = new Date(`${rawRefundDate}T12:00:00.000Z`);
  const refundDate = /^\d{4}-\d{2}-\d{2}$/.test(rawRefundDate)
    && !Number.isNaN(parsedRefundDate.getTime())
    && parsedRefundDate.toISOString().slice(0, 10) === rawRefundDate
    ? rawRefundDate
    : appToday(nowIso);
  const cleanMethod = cleanText(method, 40) || "bank";
  const cleanReference = cleanText(reference, 160);
  const signature = crypto.createHash("sha256").update(JSON.stringify({
    creditId: cleanCreditId,
    amountCents,
    refundedAt: refundDate,
    method: cleanMethod,
    reference: cleanReference,
    reason: cleanReason,
  })).digest("hex");
  const creditRef = db.collection("payerCredits").doc(cleanCreditId);
  const refundRef = db.collection("refunds").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existingRefund = await transaction.get(refundRef);
    if (existingRefund.exists) {
      if (existingRefund.data().signature !== signature) {
        throw httpError(409, "requestId already used for a different refund");
      }
      return { refund: { id: existingRefund.id, ...existingRefund.data() }, idempotent: true };
    }
    const creditSnap = await transaction.get(creditRef);
    if (!creditSnap.exists) throw httpError(404, "Payer credit not found");
    const credit = creditSnap.data();
    const creditPatch = creditAfterRefund(credit, amountCents, nowIso);
    await assertFinancialDateOpen(transaction, refundDate);
    const refund = {
      creditId: cleanCreditId,
      payerKey: credit.payerKey || "",
      payerName: credit.payerName || "",
      bankTransactionId: credit.bankTransactionId || "",
      sourcePaymentId: credit.sourcePaymentId || "",
      sourceInvoiceId: credit.sourceInvoiceId || "",
      amountCents,
      amount: centsToAmount(amountCents),
      refundedAt: refundDate,
      method: cleanMethod,
      reference: cleanReference,
      reason: cleanReason,
      status: "recorded",
      signature,
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
    };
    transaction.set(creditRef, {
      ...creditPatch,
      refundIds: FieldValue.arrayUnion(mutationId),
    }, { merge: true });
    transaction.create(refundRef, refund);
    transaction.create(auditRef, {
      entityType: "refund",
      entityId: mutationId,
      action: "payer_credit.refunded",
      refundId: mutationId,
      creditId: cleanCreditId,
      payerName: credit.payerName || "",
      amountCents,
      amount: centsToAmount(amountCents),
      beforeAvailableAmount: Number(credit.availableAmount) || 0,
      afterAvailableAmount: creditPatch.availableAmount,
      actor: actorData,
      reason: cleanReason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      refund: { id: mutationId, ...refund },
      payerCredit: { id: cleanCreditId, ...credit, ...creditPatch },
      idempotent: false,
    };
  });
}

// „Lõpeta õpe” (docs/ACCOUNTING.md „Õppe lõpetamine”, functions/student-leave-core.js): one item of a family's
// settlement in one transaction — a credit note for the unused lessons' amount (may leave the invoice overpaid: that
// money becomes the payer's advance right after, transferInvoiceOverpayment) and/or the lessons left taken off the
// package (packageLedger leave_settlement). Idempotent by the item's request id (its financialAudit document).
async function applyLeaveItem({ actor, item, lastDay, reason, requestId }) {
  const auditRef = db.collection("financialAudit").doc(requestId);
  const creditNoteRef = db.collection("creditNotes").doc(requestId);
  const ledgerRef = db.collection("packageLedger").doc(requestId);
  const counterRef = db.collection("meta").doc("creditNoteCounter");
  const invoiceRef = item.amountCents ? db.collection("invoices").doc(item.invoiceId) : null;
  const packageRef = item.credits ? db.collection("studentPackages").doc(item.studentPackageId) : null;
  const nowIso = new Date().toISOString();
  const todayIso = appToday(nowIso);
  const actorData = actorSnapshot(actor);
  const signature = crypto.createHash("sha256").update(JSON.stringify({ ...item, lastDay, reason })).digest("hex");

  return db.runTransaction(async transaction => {
    const existing = await transaction.get(auditRef);
    if (existing.exists) {
      if (existing.data().signature !== signature) throw httpError(409, "requestId already used for a different settlement");
      return { ...existing.data().result, idempotent: true };
    }
    const [invoiceSnap, counterSnap, payments, packageSnap] = await Promise.all([
      invoiceRef ? transaction.get(invoiceRef) : null,
      invoiceRef ? transaction.get(counterRef) : null,
      invoiceRef ? activeInvoicePayments(transaction, item.invoiceId) : [],
      packageRef ? transaction.get(packageRef) : null,
    ]);
    const result = { index: item.index, invoiceId: item.invoiceId || "", creditNoteId: "", creditNoteNum: "", studentPackageId: item.studentPackageId || "", credits: 0 };
    let invoiceWrite = null;
    let creditNote = null;
    let nextSequence = 0;
    if (invoiceRef) {
      const invoice = invoiceSnap.exists ? invoiceSnap.data() : null;
      if (invoice) assertCompanyInvoice(actor, invoice, `FIE arvet ${invoice.num || ""} siin ei krediteerita: tagasta FIE kaudu.`);
      const blocked = studentLeaveCore.leaveCreditError(invoice, item.amountCents);
      if (blocked) throw httpError(409, blocked);
      if (invoice.studentId !== item.studentId && !(invoice.studentIds || []).includes(item.studentId)) {
        throw httpError(409, `Arve ${invoice.num || ""} ei ole selle õpilase arve.`);
      }
      await assertFinancialDateOpen(transaction, todayIso);
      const creditPatch = studentLeaveCore.invoiceAfterLeaveCredit(invoice, item.amountCents);
      const financialPatch = invoiceFinancialPatch({ ...invoice, ...creditPatch }, payments, nowIso);
      nextSequence = (Number(counterSnap.data()?.seq) || 0) + 1;
      const creditNoteNum = `KN-${todayIso.slice(0, 4)}-${String(nextSequence).padStart(3, "0")}`;
      creditNote = studentLeaveCore.leaveCreditNoteRecord({
        invoice, invoiceId: item.invoiceId, item, creditNoteNum, todayIso, nowIso, lastDay, reason,
        actor: actorData, requestId, signature, issuer: correctionIssuer(),
      });
      const isFullyCredited = creditPatch.effectiveAmountCents === 0;
      invoiceWrite = {
        amountCents: invoiceOriginalAmountCents(invoice),
        ...creditPatch,
        ...financialPatch,
        status: isFullyCredited ? "Krediteeritud" : financialPatch.status,
        paymentStatus: isFullyCredited ? "credited" : financialPatch.paymentStatus,
        correctionStatus: isFullyCredited ? "fully_credited" : "partially_credited",
        creditNoteIds: FieldValue.arrayUnion(requestId),
        // the lessons the credit gave back (a monthly invoice: the card's „Tunde alles” counts them as no longer paid)
        leaveCredits: FieldValue.arrayUnion({ creditNoteId: requestId, studentId: item.studentId, subject: item.subject || "", lessons: item.studentPackageId ? 0 : (item.lessons || 0), amountCents: item.amountCents }),
        corrections: FieldValue.arrayUnion({ creditNoteId: requestId, creditNoteNum, type: "leave_credit", amountCents: item.amountCents, amount: centsToAmount(item.amountCents), reason, createdAt: nowIso }),
        ...(financialPatch.paidAt ? {} : { paidAt: FieldValue.delete() }),
      };
      result.creditNoteId = requestId;
      result.creditNoteNum = creditNoteNum;
      result.invoiceNum = invoice.num || "";
      result.overpaid = financialPatch.overpaidAmountCents > 0;
    }
    let ledgerEntry = null;
    let packageWrite = null;
    if (packageRef) {
      if (!packageSnap.exists) throw httpError(404, "Paketti ei leitud.");
      const studentPackage = packageSnap.data();
      if (studentPackage.studentId !== item.studentId) throw httpError(409, "Pakett ei ole selle õpilase pakett.");
      const take = Math.min(item.credits, Math.max(0, Number(studentPackage.balanceCredits) || 0));
      if (take > 0) {
        let movement;
        try { movement = packageBalanceAfterEntry(studentPackage, -take, nowIso); } catch (error) { throw httpError(error.status || 409, error.message); }
        ledgerEntry = {
          studentPackageId: item.studentPackageId,
          studentId: studentPackage.studentId || "",
          studentName: studentPackage.studentName || "—",
          packageProductId: studentPackage.packageProductId || "",
          packageProductName: studentPackage.packageProductName || "—",
          entryType: "manual_debit",
          sourceType: "leave_settlement",
          creditsDelta: -take,
          balanceBefore: movement.balanceBefore,
          balanceAfter: movement.balanceAfter,
          creditNoteId: result.creditNoteId,
          reason,
          actor: actorData,
          createdAt: nowIso,
          requestId,
          creationSignature: signature,
        };
        packageWrite = { ...movement.accountPatch, latestLedgerEntryId: requestId, latestMovementAt: nowIso, latestMovementBy: actorData, leftStudiesAt: nowIso };
        result.credits = take;
      }
    }
    if (creditNote) {
      transaction.create(creditNoteRef, creditNote);
      transaction.set(counterRef, { seq: nextSequence, updatedAt: nowIso }, { merge: true });
      transaction.set(invoiceRef, invoiceWrite, { merge: true });
    }
    if (ledgerEntry) {
      transaction.create(ledgerRef, ledgerEntry);
      transaction.set(packageRef, packageWrite, { merge: true });
    }
    transaction.create(auditRef, {
      entityType: "studentLeave",
      entityId: requestId,
      action: "student.leave_item_settled",
      studentId: item.studentId,
      subject: item.subject || "",
      invoiceId: item.invoiceId || "",
      creditNoteId: result.creditNoteId,
      creditNoteNum: result.creditNoteNum,
      amountCents: item.amountCents,
      amount: centsToAmount(item.amountCents),
      studentPackageId: item.studentPackageId || "",
      creditsTaken: result.credits,
      lastDay,
      actor: actorData,
      reason,
      signature,
      result,
      createdAt: nowIso,
      requestId,
    });
    return { ...result, idempotent: false };
  });
}

// financeApi /students/leave/settle: every item (applyLeaveItem), then each credited invoice's overpayment becomes the
// payer's advance (transferInvoiceOverpayment, idempotent by its own derived id), then one activityLog record and the
// cards get `studiesEnded`. The refund itself is recorded afterwards with /payer-credits/refund (or later from the bank).
async function settleStudentLeave({ actor, values, requestId }) {
  const mutationId = cleanRequestId(requestId);
  let input;
  try { input = studentLeaveCore.leaveSettlementInput(values); } catch (error) { throw httpError(error.status || 400, error.message); }
  const signature = studentLeaveCore.leaveSignature(input);
  const logRef = db.collection("activityLog").doc(`leave-settlement-${mutationId}`);
  const logged = await logRef.get();
  if (logged.exists && logged.data().signature !== signature) throw httpError(409, "requestId already used for a different settlement");
  // before anything is written: every invoice must be creditable (an FIE or cancelled invoice in the middle would
  // otherwise leave the first items done) and no card may already be settled by another settlement (a second open of
  // the wizard would credit the same lessons twice) — `again: true` allows a deliberate second settlement
  if (!logged.exists) {
    const invoiceIds = [...new Set(input.items.filter(item => item.amountCents).map(item => item.invoiceId))];
    const [invoiceSnaps, studentSnaps] = await Promise.all([
      Promise.all(invoiceIds.map(id => db.collection("invoices").doc(id).get())),
      Promise.all(input.studentIds.map(id => db.collection("students").doc(id).get())),
    ]);
    const asked = new Map();
    input.items.forEach(item => { if (item.amountCents) asked.set(item.invoiceId, (asked.get(item.invoiceId) || 0) + item.amountCents); });
    invoiceSnaps.forEach((snap, index) => {
      const invoice = snap.exists ? snap.data() : null;
      if (invoice) assertCompanyInvoice(actor, invoice, `FIE arvet ${invoice.num || ""} siin ei krediteerita: tagasta FIE kaudu.`);
      const blocked = studentLeaveCore.leaveCreditError(invoice, asked.get(invoiceIds[index]));
      if (blocked) throw httpError(409, blocked);
    });
    const settled = studentSnaps.filter(snap => snap.exists && snap.data().studiesEnded?.settlementId && snap.data().studiesEnded.settlementId !== mutationId);
    if (settled.length && values?.again !== true) {
      throw httpError(409, `Õpe on juba lõpetatud (${settled.map(snap => snap.data().name || snap.id).join(", ")}, ${settled[0].data().studiesEnded.lastDay}). Uus tasaarveldus ainult teadlikult („Tasaarvelda uuesti”).`);
    }
  }
  const items = [];
  for (const item of input.items) {
    items.push(await applyLeaveItem({ actor, item, lastDay: input.lastDay, reason: input.reason, requestId: studentLeaveCore.leaveItemRequestId(mutationId, item.index) }));
  }
  const invoiceIds = [...new Set(items.filter(item => item.creditNoteId).map(item => item.invoiceId))];
  const credits = [];
  for (const invoiceId of invoiceIds) {
    try {
      const result = await transferInvoiceOverpayment({ actor, invoiceId, reason: `Õppe lõpetamine: ${input.reason}`.slice(0, 500), requestId: studentLeaveCore.leaveOverpaymentRequestId(mutationId, invoiceId) });
      (result.resolution?.credits || []).forEach(credit => credits.push({ ...credit, invoiceId, invoiceNum: result.resolution?.invoiceNum || "" }));
    } catch (error) {
      // an unpaid (or partly paid) invoice: the credit note only lowered what is due, nothing to refund
      if (error.status !== 409 || !/no overpayment/.test(String(error.message))) throw error;
    }
  }
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const totalCents = items.reduce((sum, item) => sum + (item.creditNoteId ? input.items[item.index].amountCents : 0), 0);
  const advanceCents = credits.reduce((sum, credit) => sum + (Number(credit.amountCents) || 0), 0);
  if (!logged.exists) {
    await logRef.create({
      type: "finance.student_leave_settled",
      label: `Õppe lõpetamine ${input.lastDay.split("-").reverse().join(".")}: ${input.studentIds.length} ${input.studentIds.length === 1 ? "kaart" : "kaarti"}, krediit ${centsToAmount(totalCents).toFixed(2)} €`,
      byUid: actorData.uid || "",
      byName: actorData.name || "",
      byRole: "admin",
      createdAt: nowIso,
      date: nowIso.slice(0, 10),
      studentIds: input.studentIds,
      lastDay: input.lastDay,
      reason: input.reason,
      items: items.map(({ idempotent: _idempotent, ...item }) => item),
      creditIds: credits.map(credit => credit.creditId),
      totalCents,
      advanceCents,
      signature,
      requestId: mutationId,
      meta: { studentIds: input.studentIds },
    });
    const batch = db.batch();
    input.studentIds.forEach(studentId => batch.set(db.collection("students").doc(studentId), {
      studiesEnded: { lastDay: input.lastDay, settlementId: mutationId, at: nowIso, by: actorData.name || actorData.uid || "" },
      updatedAt: nowIso.slice(0, 10),
    }, { merge: true }));
    await batch.commit();
  }
  return { settlementId: mutationId, items, credits, totalCents, advanceCents, idempotent: logged.exists };
}

async function createInvoiceLessonCreditNote({
  actor,
  invoiceId,
  lessonId,
  reason,
  requestId,
}) {
  const mutationId = cleanRequestId(requestId);
  const cleanInvoiceId = String(invoiceId || "").trim();
  const cleanLessonId = String(lessonId || "").trim();
  const cleanReason = cleanText(reason);
  if (!cleanInvoiceId) throw httpError(400, "invoiceId required");
  if (!cleanLessonId) throw httpError(400, "lessonId required");
  if (!cleanReason) throw httpError(400, "Reason required");

  const signature = crypto.createHash("sha256").update(JSON.stringify({
    invoiceId: cleanInvoiceId,
    lessonId: cleanLessonId,
    reason: cleanReason,
  })).digest("hex");
  const invoiceRef = db.collection("invoices").doc(cleanInvoiceId);
  const lessonRef = db.collection("lessons").doc(cleanLessonId);
  const creditNoteRef = db.collection("creditNotes").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const counterRef = db.collection("meta").doc("creditNoteCounter");
  const nowIso = new Date().toISOString();
  const todayIso = appToday(nowIso);
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existingCreditNote = await transaction.get(creditNoteRef);
    if (existingCreditNote.exists) {
      if (existingCreditNote.data().signature !== signature) {
        throw httpError(409, "requestId already used for a different credit note");
      }
      return {
        creditNote: { id: existingCreditNote.id, ...existingCreditNote.data() },
        idempotent: true,
      };
    }

    const [invoiceSnap, lessonSnap, counterSnap, payments] = await Promise.all([
      transaction.get(invoiceRef),
      transaction.get(lessonRef),
      transaction.get(counterRef),
      activeInvoicePayments(transaction, cleanInvoiceId),
    ]);
    if (!invoiceSnap.exists) throw httpError(404, "Invoice not found");
    if (!lessonSnap.exists) throw httpError(404, "Lesson not found");

    const invoice = invoiceSnap.data();
    assertCompanyInvoice(actor, invoice, "FIE arvet ei krediteerita: tühista see (kui maksmata) ja koosta uus.");
    const lesson = lessonSnap.data();
    const line = (Array.isArray(invoice.lines) ? invoice.lines : [])
      .find(item => item && item.lessonId === cleanLessonId);
    if (!line) throw httpError(409, "Invoice does not contain this lesson line");
    if (lesson.invoiceId !== cleanInvoiceId || lesson.billingStatus !== "invoiced") {
      throw httpError(409, "Lesson is not actively invoiced by this invoice");
    }
    const hasLegacyPaidFlag = invoice.status === "Makstud"
      && invoice.paidAmount === undefined
      && invoice.paidAmountCents === undefined
      && payments.every(payment => payment.status === "voided");
    if (hasLegacyPaidFlag) {
      throw httpError(
        409,
        "Legacy paid invoice must have its paid flag reset before a lesson line can be credited",
      );
    }

    const creditPatch = invoiceAfterLessonCredit(invoice, line);
    const originalInvoiceAmountCents = invoiceOriginalAmountCents(invoice);
    const updatedInvoice = { ...invoice, ...creditPatch };
    const financialPatch = invoiceFinancialPatch(updatedInvoice, payments, nowIso);
    if (financialPatch.overpaidAmountCents > 0) {
      throw httpError(
        409,
        "Credit would create an overpayment; void or refund the excess payment first",
      );
    }
    await assertFinancialDateOpen(transaction, line.date || lesson.date);
    await assertFinancialDateOpen(transaction, todayIso);

    const nextSequence = (Number(counterSnap.data()?.seq) || 0) + 1;
    const creditNoteNum = `KN-${todayIso.slice(0, 4)}-${String(nextSequence).padStart(3, "0")}`;
    const lineAmountCents = Number(line.amountCents)
      || Math.round((Number(line.amount) || 0) * 100);
    const isFullyCredited = creditPatch.effectiveAmountCents === 0;
    const correction = {
      creditNoteId: mutationId,
      creditNoteNum,
      lessonId: cleanLessonId,
      lessonDate: line.date || lesson.date || "",
      amountCents: lineAmountCents,
      amount: centsToAmount(lineAmountCents),
      reason: cleanReason,
      createdAt: nowIso,
    };
    const creditNote = {
      num: creditNoteNum,
      status: "issued",
      date: todayIso,
      invoiceId: cleanInvoiceId,
      invoiceNum: invoice.num || "",
      studentId: invoice.studentId || lesson.studentId || "",
      studentName: invoice.studentName || lesson.studentName || "",
      payerName: invoice.payerName || invoice.parentName || invoice.studentName || "",
      payerEmail: invoice.payerEmail || invoice.parentEmail || "",
      payerRegCode: invoice.payerRegCode || "",
      payerAddress: invoice.payerAddress || invoice.parentAddress || "",
      issuer: {
        company: PAYMENT_DETAILS.company,
        regCode: PAYMENT_DETAILS.regCode,
        email: PAYMENT_DETAILS.email,
      },
      lessonId: cleanLessonId,
      lessonDate: correction.lessonDate,
      amountCents: lineAmountCents,
      amount: centsToAmount(lineAmountCents),
      lines: [{
        ...line,
        type: "lesson_credit",
        amountCents: -lineAmountCents,
        amount: -centsToAmount(lineAmountCents),
      }],
      originalInvoiceAmountCents,
      originalInvoiceAmount: Number(invoice.amount) || 0,
      effectiveInvoiceAmountCents: creditPatch.effectiveAmountCents,
      effectiveInvoiceAmount: creditPatch.effectiveAmount,
      reason: cleanReason,
      signature,
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
    };

    transaction.create(creditNoteRef, creditNote);
    transaction.set(counterRef, { seq: nextSequence, updatedAt: nowIso }, { merge: true });
    transaction.set(invoiceRef, {
      amountCents: originalInvoiceAmountCents,
      ...creditPatch,
      ...financialPatch,
      status: isFullyCredited ? "Krediteeritud" : financialPatch.status,
      paymentStatus: isFullyCredited ? "credited" : financialPatch.paymentStatus,
      correctionStatus: isFullyCredited ? "fully_credited" : "partially_credited",
      creditNoteIds: FieldValue.arrayUnion(mutationId),
      corrections: FieldValue.arrayUnion(correction),
      ...(financialPatch.paidAt ? {} : { paidAt: FieldValue.delete() }),
    }, { merge: true });
    transaction.set(lessonRef, {
      billingStatus: "credited",
      creditNoteId: mutationId,
      creditNoteNum,
      creditedAt: nowIso,
      creditReason: cleanReason,
      billingUpdatedAt: nowIso,
      billingUpdatedBy: actorData,
    }, { merge: true });
    transaction.create(auditRef, {
      entityType: "creditNote",
      entityId: mutationId,
      action: "invoice.lesson_line_credited",
      creditNoteId: mutationId,
      creditNoteNum,
      invoiceId: cleanInvoiceId,
      invoiceNum: invoice.num || "",
      lessonId: cleanLessonId,
      amountCents: lineAmountCents,
      amount: centsToAmount(lineAmountCents),
      before: {
        originalAmount: Number(invoice.amount) || 0,
        effectiveAmount: Number(invoice.effectiveAmount ?? invoice.amount) || 0,
        balanceDue: Number(invoice.balanceDue ?? invoice.amount) || 0,
      },
      after: {
        originalAmount: Number(invoice.amount) || 0,
        effectiveAmount: creditPatch.effectiveAmount,
        balanceDue: financialPatch.balanceDue,
        status: isFullyCredited ? "Krediteeritud" : financialPatch.status,
      },
      actor: actorData,
      reason: cleanReason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      creditNote: { id: mutationId, ...creditNote },
      invoice: {
        id: cleanInvoiceId,
        ...invoice,
        amountCents: originalInvoiceAmountCents,
        ...creditPatch,
        ...financialPatch,
        status: isFullyCredited ? "Krediteeritud" : financialPatch.status,
        paymentStatus: isFullyCredited ? "credited" : financialPatch.paymentStatus,
      },
      idempotent: false,
    };
  });
}

// „Krediteeri kogu arve” and „Paranda summa või maksja” (owner decisions 2026-10-23, functions/invoice-correction-core.js):
// the issued invoice is never overwritten; one credit note for the whole open amount, and for a correction a new
// invoice with the corrected amount and/or payer. Both are idempotent by requestId.
const invoiceCorrectionSignature = (payload) => crypto.createHash("sha256").update(JSON.stringify(payload)).digest("hex");

function correctionIssuer() {
  return { company: PAYMENT_DETAILS.company, regCode: PAYMENT_DETAILS.regCode, email: PAYMENT_DETAILS.email };
}

// reads the invoice, its payments and its still invoiced lessons; refuses what cannot be credited in full
async function readInvoiceForFullCredit(transaction, invoiceId, actor) {
  const invoiceRef = db.collection("invoices").doc(invoiceId);
  const [invoiceSnap, payments] = await Promise.all([
    transaction.get(invoiceRef),
    activeInvoicePayments(transaction, invoiceId),
  ]);
  if (!invoiceSnap.exists) throw httpError(404, "Arvet ei leitud.");
  const invoice = invoiceSnap.data();
  assertCompanyInvoice(actor, invoice, "FIE arvet ei krediteerita ega parandata: tühista see (kui maksmata) ja koosta uus.");
  const blocked = invoiceCorrectionCore.fullCreditError(invoice, payments);
  if (blocked) throw httpError(409, blocked);
  const lessonIds = invoiceCorrectionCore.activeLessonIds(invoice);
  const lessonSnaps = await Promise.all(lessonIds.map(id => transaction.get(db.collection("lessons").doc(id))));
  // only lessons that this invoice still bills move (a lesson re-billed elsewhere or already credited is left alone;
  // an old lesson may have no billingStatus)
  const lessons = lessonSnaps.filter(snap => snap.exists && snap.data().invoiceId === invoiceId && ["invoiced", ""].includes(String(snap.data().billingStatus || "")));
  return { invoiceRef, invoice, lessons };
}

async function creditInvoiceInFull({ actor, invoiceId, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanInvoiceId = cleanText(invoiceId, 160);
  if (!cleanInvoiceId) throw httpError(400, "invoiceId required");
  let cleanReasonText;
  try { cleanReasonText = invoiceCorrectionCore.cleanReason(reason); } catch (error) { throw httpError(error.status || 400, error.message); }
  const signature = invoiceCorrectionSignature({ kind: "full_credit", invoiceId: cleanInvoiceId, reason: cleanReasonText });
  const creditNoteRef = db.collection("creditNotes").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const counterRef = db.collection("meta").doc("creditNoteCounter");
  const nowIso = new Date().toISOString();
  const todayIso = appToday(nowIso);
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existing = await transaction.get(creditNoteRef);
    if (existing.exists) {
      if (existing.data().signature !== signature) throw httpError(409, "requestId already used for a different credit note");
      return { creditNote: { id: existing.id, ...existing.data() }, idempotent: true };
    }
    const counterSnap = await transaction.get(counterRef);
    const { invoiceRef, invoice, lessons } = await readInvoiceForFullCredit(transaction, cleanInvoiceId, actor);
    // the credit note is dated today: a closed earlier month stays untouched (old debts of closed months can be credited)
    await assertFinancialDateOpen(transaction, todayIso);

    const nextSequence = (Number(counterSnap.data()?.seq) || 0) + 1;
    const creditNoteNum = `KN-${todayIso.slice(0, 4)}-${String(nextSequence).padStart(3, "0")}`;
    const creditNote = invoiceCorrectionCore.fullCreditNoteRecord({
      invoice, invoiceId: cleanInvoiceId, creditNoteNum, todayIso, nowIso, reason: cleanReasonText,
      actor: actorData, requestId: mutationId, signature, issuer: correctionIssuer(),
    });
    const invoicePatch = invoiceCorrectionCore.invoiceAfterFullCredit(invoice, { creditNoteId: mutationId, creditNoteNum, amountCents: creditNote.amountCents, reason: cleanReasonText, nowIso });
    const { correction, ...patch } = invoicePatch;
    transaction.create(creditNoteRef, creditNote);
    transaction.set(counterRef, { seq: nextSequence, updatedAt: nowIso }, { merge: true });
    transaction.set(invoiceRef, {
      ...patch,
      creditNoteIds: FieldValue.arrayUnion(mutationId),
      corrections: FieldValue.arrayUnion(correction),
      paidAt: FieldValue.delete(),
    }, { merge: true });
    lessons.forEach(snap => transaction.set(snap.ref, {
      billingStatus: "credited",
      creditNoteId: mutationId,
      creditNoteNum,
      creditedAt: nowIso,
      creditReason: cleanReasonText,
      billingUpdatedAt: nowIso,
      billingUpdatedBy: actorData,
    }, { merge: true }));
    transaction.create(auditRef, {
      entityType: "creditNote",
      entityId: mutationId,
      action: "invoice.fully_credited",
      creditNoteId: mutationId,
      creditNoteNum,
      invoiceId: cleanInvoiceId,
      invoiceNum: invoice.num || "",
      amountCents: creditNote.amountCents,
      amount: creditNote.amount,
      lessonIds: lessons.map(snap => snap.id),
      before: { status: invoice.status || "", effectiveAmountCents: invoiceCorrectionCore.openCreditCents(invoice), tokenStatus: invoice.tokenStatus || "" },
      after: { status: patch.status, effectiveAmountCents: 0, tokenStatus: patch.tokenStatus || invoice.tokenStatus || "" },
      actor: actorData,
      reason: cleanReasonText,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { creditNote: { id: mutationId, ...creditNote }, invoice: { id: cleanInvoiceId, ...invoice, ...patch }, idempotent: false };
  });
}

async function correctIssuedInvoice({ actor, invoiceId, amount, amountCents, payer, due, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  if (mutationId.length > 100) throw httpError(400, "Valid requestId required");
  const cleanInvoiceId = cleanText(invoiceId, 160);
  if (!cleanInvoiceId) throw httpError(400, "invoiceId required");
  const rawPayer = payer && typeof payer === "object" ? payer : {};
  const signature = invoiceCorrectionSignature({
    kind: "correction", invoiceId: cleanInvoiceId, amount: amount ?? null, amountCents: amountCents ?? null,
    payer: Object.fromEntries(["payerName", "payerEmail", "payerRegCode", "payerAddress"].map(field => [field, rawPayer[field] ?? null])),
    due: due || "", reason: String(reason || "").replace(/\s+/g, " ").trim(),
  });
  const newInvoiceId = `correction_${mutationId}`;
  const creditNoteRef = db.collection("creditNotes").doc(mutationId);
  const newInvoiceRef = db.collection("invoices").doc(newInvoiceId);
  const creditAuditRef = db.collection("financialAudit").doc(mutationId);
  const invoiceAuditRef = db.collection("financialAudit").doc(newInvoiceId);
  const creditCounterRef = db.collection("meta").doc("creditNoteCounter");
  const invoiceCounterRef = db.collection("meta").doc("invoiceCounter");
  const nowIso = new Date().toISOString();
  const todayIso = appToday(nowIso);
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const [existingCredit, existingInvoice] = await Promise.all([transaction.get(creditNoteRef), transaction.get(newInvoiceRef)]);
    if (existingCredit.exists) {
      if (existingCredit.data().signature !== signature) throw httpError(409, "requestId already used for a different correction");
      return {
        creditNote: { id: existingCredit.id, ...existingCredit.data() },
        invoice: existingInvoice.exists ? { id: existingInvoice.id, ...existingInvoice.data() } : null,
        idempotent: true,
      };
    }
    const [creditCounterSnap, invoiceCounterSnap] = await Promise.all([transaction.get(creditCounterRef), transaction.get(invoiceCounterRef)]);
    const { invoiceRef, invoice, lessons } = await readInvoiceForFullCredit(transaction, cleanInvoiceId, actor);
    let input;
    try {
      input = invoiceCorrectionCore.correctionInput(invoice, { amount, amountCents, payer, due, reason });
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    if (input.due && input.due < todayIso) throw httpError(400, "Uus maksetähtaeg ei saa olla minevikus.");
    await assertFinancialDateOpen(transaction, todayIso);

    // the next free KS number (the same numbering as every other invoice)
    let nextInvoiceSequence = (Number(invoiceCounterSnap.data()?.seq) || 0) + 1;
    let invoiceNum = "";
    for (let attempt = 0; attempt < 50; attempt += 1) {
      const candidate = `KS-${todayIso.slice(0, 4)}-${String(nextInvoiceSequence).padStart(3, "0")}`;
      const collision = await transaction.get(db.collection("invoices").where("num", "==", candidate).limit(1));
      if (collision.empty) {
        invoiceNum = candidate;
        break;
      }
      nextInvoiceSequence += 1;
    }
    if (!invoiceNum) throw httpError(409, "Invoice counter requires numbering repair");

    const nextCreditSequence = (Number(creditCounterSnap.data()?.seq) || 0) + 1;
    const creditNoteNum = `KN-${todayIso.slice(0, 4)}-${String(nextCreditSequence).padStart(3, "0")}`;
    const creditNote = {
      ...invoiceCorrectionCore.fullCreditNoteRecord({
        invoice, invoiceId: cleanInvoiceId, creditNoteNum, todayIso, nowIso, reason: input.reason,
        actor: actorData, requestId: mutationId, signature, issuer: correctionIssuer(), kind: "correction",
      }),
      replacementInvoiceId: newInvoiceId,
      replacementInvoiceNum: invoiceNum,
    };
    const newInvoice = invoiceCorrectionCore.correctedInvoiceRecord({
      invoice, invoiceId: cleanInvoiceId, input, invoiceNum, todayIso, nowIso,
      creditNoteId: mutationId, creditNoteNum, actor: actorData, requestId: newInvoiceId, signature,
    });
    const { correction, ...patch } = invoiceCorrectionCore.invoiceAfterFullCredit(invoice, { creditNoteId: mutationId, creditNoteNum, amountCents: creditNote.amountCents, reason: input.reason, nowIso });
    const correctedBy = { invoiceId: newInvoiceId, invoiceNum, creditNoteId: mutationId, creditNoteNum, reason: input.reason, createdAt: nowIso, createdBy: actorData };

    transaction.create(creditNoteRef, creditNote);
    // an FIE invoice is never corrected here (readInvoiceForFullCredit), so the new one is the company's
    transaction.create(newInvoiceRef, { ...newInvoice, issuer: "company" });
    transaction.set(creditCounterRef, { seq: nextCreditSequence, updatedAt: nowIso }, { merge: true });
    transaction.set(invoiceCounterRef, { seq: nextInvoiceSequence, updatedAt: nowIso }, { merge: true });
    transaction.set(invoiceRef, {
      ...patch,
      correctionStatus: "corrected",
      correctedBy,
      creditNoteIds: FieldValue.arrayUnion(mutationId),
      corrections: FieldValue.arrayUnion({ ...correction, kind: "correction", replacementInvoiceId: newInvoiceId, replacementInvoiceNum: invoiceNum }),
      paidAt: FieldValue.delete(),
    }, { merge: true });
    // the lessons stay billed — now by the new invoice
    lessons.forEach(snap => transaction.set(snap.ref, {
      invoiceId: newInvoiceId,
      invoiceNum,
      previousInvoiceIds: FieldValue.arrayUnion(cleanInvoiceId),
      billingUpdatedAt: nowIso,
      billingUpdatedBy: actorData,
    }, { merge: true }));
    transaction.create(creditAuditRef, {
      entityType: "creditNote",
      entityId: mutationId,
      action: "invoice.corrected_credit",
      creditNoteId: mutationId,
      creditNoteNum,
      invoiceId: cleanInvoiceId,
      invoiceNum: invoice.num || "",
      replacementInvoiceId: newInvoiceId,
      replacementInvoiceNum: invoiceNum,
      amountCents: creditNote.amountCents,
      amount: creditNote.amount,
      actor: actorData,
      reason: input.reason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    transaction.create(invoiceAuditRef, {
      entityType: "invoice",
      entityId: newInvoiceId,
      action: "invoice.created_correction",
      invoiceId: newInvoiceId,
      invoiceNum,
      correctionOfInvoiceId: cleanInvoiceId,
      correctionOfInvoiceNum: invoice.num || "",
      creditNoteId: mutationId,
      studentId: invoice.studentId || "",
      before: { amountCents: invoiceCorrectionCore.openCreditCents(invoice), payerName: invoice.payerName || "", payerEmail: invoice.payerEmail || "" },
      after: { amountCents: input.amountCents, payerName: input.payer.payerName, payerEmail: input.payer.payerEmail },
      amountCents: input.amountCents,
      amount: newInvoice.amount,
      actor: actorData,
      reason: input.reason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      creditNote: { id: mutationId, ...creditNote },
      invoice: { id: newInvoiceId, ...newInvoice },
      correctedInvoice: { id: cleanInvoiceId, ...invoice, ...patch, correctionStatus: "corrected", correctedBy },
      idempotent: false,
    };
  });
}

// entryGuards (a payment typed in by a person, /payments): refuse a duplicate and an unconfirmed overpayment
// (payment-guards-core.js). LinkPay and the cash box allocation pass entryGuards: false — their money is already real.
async function recordInvoicePayment({ actor, invoiceId, amount, paidAt, method, reference, note, requestId, cash = null, receivedByUid = "", entryGuards = true, allowOverpayment = false }) {
  const mutationId = cleanRequestId(requestId);
  const amountCents = toCents(amount);
  const invoiceRef = db.collection("invoices").doc(String(invoiceId || ""));
  const nowIso = new Date().toISOString();
  const paymentDate = /^\d{4}-\d{2}-\d{2}$/.test(String(paidAt || ""))
    ? String(paidAt)
    : appToday(nowIso);
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    // „Arve väljastaja”: an FIE invoice's payments and audit are the owner's own (fiePayments, fieAudit); the company's
    // cash box never takes FIE money
    const issuerSnap = await transaction.get(invoiceRef);
    const fie = issuerSnap.exists && issuerCore.isFieInvoice(issuerSnap.data());
    if (fie) assertInvoiceVisible(actor, issuerSnap.data());
    if (fie && cash?.receiptId) throw httpError(409, "Kassa raha ei saa siduda FIE arvega.");
    const paymentRef = db.collection(issuerCore.collectionFor("payments", fie ? "fie" : "company")).doc(mutationId);
    const auditRef = db.collection(issuerCore.collectionFor("financialAudit", fie ? "fie" : "company")).doc(mutationId);
    const existing = await transaction.get(paymentRef);
    if (existing.exists) {
      const data = existing.data();
      if (data.invoiceId !== invoiceRef.id || data.amountCents !== amountCents) {
        throw httpError(409, "requestId already used for a different payment");
      }
      const invoiceSnap = await transaction.get(invoiceRef);
      return { payment: { id: existing.id, ...data }, invoice: { id: invoiceSnap.id, ...invoiceSnap.data() }, idempotent: true };
    }

    const invoiceSnap = await transaction.get(invoiceRef);
    if (!invoiceSnap.exists) throw httpError(404, "Invoice not found");
    const invoice = invoiceSnap.data();
    if (invoice.status === "Tühistatud") throw httpError(409, "Cancelled invoice cannot receive payments");
    // a fully credited invoice owes nothing: a payment would put it back to „Ootel” and into the reminders (Д6)
    if (invoiceIsFullyCredited(invoice)) throw httpError(409, creditedInvoicePaymentError(invoice));
    const payments = await activeInvoicePayments(transaction, invoiceRef.id, fie ? "fie" : "company");
    const guard = !entryGuards ? null : paymentGuards.assertPaymentAllowed({
      invoice, payments, amountCents, paidAt: paymentDate, method: cleanText(method, 40) || "bank", nowIso, allowOverpayment,
    });
    await assertFinancialDateOpen(transaction, paymentDate);
    // cash (owner 2026-10-18): the payment names who took the money; a cash payment typed in here (not from a cash
    // receipt) also puts the money into that person's cash box, so the box and the invoices agree
    const isCash = cleanText(method, 40) === "cash";
    let cashHolder = null;
    let cashReceiptRef = null;
    if (isCash && fie) {
      cashHolder = { uid: actorData.uid, name: actorData.name };
    } else if (isCash && cash?.receiptId) {
      cashHolder = { uid: String(cash.holderUid || ""), name: cleanText(cash.holderName, 120) };
    } else if (isCash) {
      const holderUid = String(receivedByUid || actor.decoded.uid);
      const holderSnap = await transaction.get(db.collection("users").doc(holderUid));
      if (!holderSnap.exists) throw httpError(404, "Raha saaja kontot ei leitud");
      cashHolder = { uid: holderUid, name: cleanText(holderSnap.data().displayName || holderSnap.data().email, 120) };
      cashReceiptRef = db.collection("cashLedger").doc(`cashpay_${mutationId}`);
    }
    const payment = {
      invoiceId: invoiceRef.id,
      invoiceNum: invoice.num || "",
      studentId: invoice.studentId || "",
      studentName: invoice.studentName || "",
      payerName: invoice.payerName || invoice.parentName || invoice.studentName || "",
      amountCents,
      amount: centsToAmount(amountCents),
      paidAt: paymentDate,
      method: cleanText(method, 40) || "bank",
      reference: cleanText(reference, 160) || invoice.paymentReference || invoice.num || "",
      note: cleanText(note),
      status: "active",
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
      ...(cashHolder && !fie ? { receivedBy: cashHolder, cashReceiptId: cash?.receiptId || cashReceiptRef.id } : {}),
      ...(cashHolder && fie ? { receivedBy: cashHolder } : {}),
      ...(fie ? { issuer: "fie" } : {}),
      // the person confirmed „Arve on juba makstud. Kas registreerida ülemakse ettemaksuna?”
      ...(guard && amountCents > guard.balanceCents ? { overpaymentConfirmed: true } : {}),
    };
    const patch = invoiceFinancialPatch(invoice, [...payments, payment], nowIso);

    transaction.create(paymentRef, payment);
    if (cashReceiptRef) {
      transaction.create(cashReceiptRef, {
        type: "receipt", holderUid: cashHolder.uid, holderName: cashHolder.name, amountCents, receivedAt: paymentDate,
        studentId: payment.studentId, studentName: payment.studentName, payerName: payment.payerName, note: payment.note,
        status: "allocated", invoiceId: invoiceRef.id, paymentId: paymentRef.id, createdAt: nowIso,
        createdBy: { uid: actorData.uid, name: actorData.name },
      });
    }
    transaction.set(invoiceRef, patch, { merge: true });
    transaction.create(auditRef, {
      entityType: "payment",
      entityId: mutationId,
      invoiceId: invoiceRef.id,
      invoiceNum: invoice.num || "",
      action: "payment.created",
      before: {
        status: invoice.status || "Ootel",
        paidAmount: Number(invoice.paidAmount) || 0,
        balanceDue: invoice.balanceDue ?? (Number(invoice.amount) || 0),
      },
      after: {
        status: patch.status,
        paidAmount: patch.paidAmount,
        balanceDue: patch.balanceDue,
        overpaidAmount: patch.overpaidAmount,
      },
      amountCents,
      amount: centsToAmount(amountCents),
      actor: actorData,
      reason: cleanText(note) || "Payment recorded",
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { payment: { id: mutationId, ...payment }, invoice: { id: invoiceRef.id, ...invoice, ...patch }, idempotent: false };
  });
}

async function attachPaymentDocument({
  actor,
  paymentId,
  storagePath,
  fileName,
  contentType,
  size,
  requestId,
}) {
  const mutationId = cleanRequestId(requestId);
  const cleanPaymentId = String(paymentId || "").trim();
  const paymentRef = db.collection("payments").doc(cleanPaymentId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const document = {
    ...paymentDocumentRecord({
      paymentId: cleanPaymentId,
      documentId: mutationId,
      storagePath,
      fileName,
      contentType,
      size,
      uploadedAt: nowIso,
    }),
    uploadedBy: actorData,
  };

  return db.runTransaction(async transaction => {
    const auditSnap = await transaction.get(auditRef);
    const paymentSnap = await transaction.get(paymentRef);
    if (!paymentSnap.exists) throw httpError(404, "Payment not found");
    const payment = paymentSnap.data();
    if (auditSnap.exists) {
      const audit = auditSnap.data();
      if (
        audit.action !== "payment.document_attached"
        || audit.paymentId !== cleanPaymentId
        || audit.documentId !== mutationId
        || audit.storagePath !== document.storagePath
      ) {
        throw httpError(409, "requestId already used for a different financial mutation");
      }
      return {
        payment: { id: paymentSnap.id, ...payment },
        document,
        idempotent: true,
      };
    }
    if (payment.status === "voided") {
      throw httpError(409, "Cannot attach a document to a voided payment");
    }
    await assertFinancialDateOpen(
      transaction,
      String(payment.paidAt || payment.createdAt || nowIso).slice(0, 10),
    );

    const documents = Array.isArray(payment.documents) ? payment.documents : [];
    if (documents.length >= 20) {
      throw httpError(409, "A payment can have at most 20 accounting documents");
    }
    if (documents.some(item => item?.id === mutationId || item?.storagePath === document.storagePath)) {
      throw httpError(409, "Payment document already attached");
    }
    const nextDocuments = [...documents, document];
    transaction.update(paymentRef, {
      documents: nextDocuments,
      documentCount: nextDocuments.length,
      documentsUpdatedAt: nowIso,
    });
    transaction.create(auditRef, {
      entityType: "payment",
      entityId: cleanPaymentId,
      invoiceId: payment.invoiceId || "",
      invoiceNum: payment.invoiceNum || "",
      paymentId: cleanPaymentId,
      documentId: mutationId,
      storagePath: document.storagePath,
      fileName: document.fileName,
      contentType: document.contentType,
      size: document.size,
      action: "payment.document_attached",
      beforeDocumentCount: documents.length,
      afterDocumentCount: nextDocuments.length,
      actor: actorData,
      reason: "Payment order attached for accounting",
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      payment: {
        id: paymentSnap.id,
        ...payment,
        documents: nextDocuments,
        documentCount: nextDocuments.length,
        documentsUpdatedAt: nowIso,
      },
      document,
      idempotent: false,
    };
  });
}

async function savePaymentLineAllocation({
  actor,
  paymentId,
  allocations,
  effectiveDate,
  reason,
  requestId,
}) {
  const mutationId = cleanRequestId(requestId);
  const cleanPaymentId = String(paymentId || "").trim();
  if (!cleanPaymentId) throw httpError(400, "paymentId required");
  const allocationInput = (Array.isArray(allocations) ? allocations : []).map(item => ({
    lessonId: String(item?.lessonId || "").trim(),
    amount: Number(item?.amount),
  }));
  const cleanEffectiveDate = validIsoDate(effectiveDate, "effectiveDate");
  const cleanReason = cleanText(reason);
  const requestSignature = crypto.createHash("sha256").update(JSON.stringify({
    paymentId: cleanPaymentId,
    allocations: allocationInput,
    effectiveDate: cleanEffectiveDate,
    reason: cleanReason,
  })).digest("hex");
  const allocationRef = db.collection("paymentLineAllocations").doc(mutationId);
  const paymentRef = db.collection("payments").doc(cleanPaymentId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existing = await transaction.get(allocationRef);
    if (existing.exists) {
      const data = existing.data();
      if (data.requestSignature !== requestSignature) {
        throw httpError(409, "requestId already used for a different payment allocation");
      }
      return { allocation: { id: existing.id, ...data }, idempotent: true };
    }
    const paymentSnap = await transaction.get(paymentRef);
    if (!paymentSnap.exists) throw httpError(404, "Payment not found");
    const payment = { id: paymentSnap.id, ...paymentSnap.data() };
    const invoiceRef = db.collection("invoices").doc(String(payment.invoiceId || ""));
    const invoiceSnap = await transaction.get(invoiceRef);
    if (!invoiceSnap.exists) throw httpError(404, "Invoice not found");
    const invoice = { id: invoiceSnap.id, ...invoiceSnap.data() };
    const invoicePayments = await activeInvoicePayments(transaction, invoice.id);
    const allocationIds = [...new Set(invoicePayments
      .filter(item => item.status !== "voided" && item.lineAllocationId)
      .map(item => String(item.lineAllocationId)))];
    const allocationSnaps = await Promise.all(allocationIds.map(id =>
      transaction.get(db.collection("paymentLineAllocations").doc(id)),
    ));
    const currentAllocationById = new Map(
      allocationSnaps.filter(snap => snap.exists).map(snap => [
        snap.id,
        { id: snap.id, ...snap.data() },
      ]),
    );
    const previousAllocation = payment.lineAllocationId
      ? currentAllocationById.get(String(payment.lineAllocationId)) || null
      : null;
    if (payment.lineAllocationId && !previousAllocation) {
      throw httpError(409, "Current payment allocation version is missing");
    }
    if (
      previousAllocation
      && (
        String(previousAllocation.paymentId || "") !== payment.id
        || String(previousAllocation.invoiceId || "") !== invoice.id
        || Number(previousAllocation.version || 0) !== Number(payment.lineAllocationVersion || 0)
      )
    ) {
      throw httpError(409, "Current payment allocation pointer is invalid");
    }
    const allocatedByLesson = {};
    invoicePayments
      .filter(item =>
        item.id !== payment.id
        && item.status !== "voided"
        && paymentNetAmountCents(item) > 0
        && item.lineAllocationId,
      )
      .forEach(item => {
        const current = currentAllocationById.get(String(item.lineAllocationId));
        if (
          !current
          || String(current.paymentId || "") !== String(item.id)
          || String(current.invoiceId || "") !== invoice.id
          || Number(current.version || 0) !== Number(item.lineAllocationVersion || 0)
        ) {
          throw httpError(409, "Another payment has an invalid allocation pointer");
        }
        (Array.isArray(current.lines) ? current.lines : []).forEach(line => {
          const lessonId = String(line?.lessonId || "");
          allocatedByLesson[lessonId] = (allocatedByLesson[lessonId] || 0)
            + Math.max(0, Number(line?.allocatedAmountCents) || 0);
        });
      });
    const plan = paymentLineAllocationPlan({
      payment,
      invoice,
      allocations: allocationInput,
      allocatedByLesson,
      effectiveDate: cleanEffectiveDate,
      reason: cleanReason,
      previousAllocation,
    });
    await assertFinancialDateOpen(transaction, cleanEffectiveDate);
    const allocation = {
      paymentId: payment.id,
      invoiceId: invoice.id,
      invoiceNum: invoice.num || "",
      studentId: invoice.studentId || payment.studentId || "",
      studentName: invoice.studentName || payment.studentName || "",
      allocationMethod: "explicit_invoice_lines_v1",
      version: plan.version,
      supersedesAllocationId: plan.supersedesAllocationId,
      effectiveDate: plan.effectiveDate,
      reason: plan.reason,
      paymentAmountCents: plan.paymentAmountCents,
      paymentAmount: centsToAmount(plan.paymentAmountCents),
      allocatedAmountCents: plan.allocatedAmountCents,
      allocatedAmount: centsToAmount(plan.allocatedAmountCents),
      unallocatedAmountCents: plan.unallocatedAmountCents,
      unallocatedAmount: centsToAmount(plan.unallocatedAmountCents),
      lines: plan.lines,
      requestSignature,
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
    };
    transaction.create(allocationRef, allocation);
    transaction.update(paymentRef, {
      lineAllocationId: mutationId,
      lineAllocationVersion: plan.version,
      lineAllocatedAmountCents: plan.allocatedAmountCents,
      lineAllocatedAmount: centsToAmount(plan.allocatedAmountCents),
      lineUnallocatedAmountCents: plan.unallocatedAmountCents,
      lineUnallocatedAmount: centsToAmount(plan.unallocatedAmountCents),
      allocationMethod: "explicit_invoice_lines_v1",
      lineAllocationUpdatedAt: nowIso,
    });
    transaction.create(auditRef, {
      entityType: "payment_line_allocation",
      entityId: mutationId,
      paymentId: payment.id,
      invoiceId: invoice.id,
      invoiceNum: invoice.num || "",
      action: previousAllocation
        ? "payment.line_allocation_corrected"
        : "payment.line_allocation_created",
      version: plan.version,
      supersedesAllocationId: plan.supersedesAllocationId,
      effectiveDate: plan.effectiveDate,
      before: previousAllocation ? {
        allocationId: previousAllocation.id,
        version: previousAllocation.version,
        allocatedAmountCents: previousAllocation.allocatedAmountCents,
        unallocatedAmountCents: previousAllocation.unallocatedAmountCents,
        lines: previousAllocation.lines,
      } : null,
      after: {
        allocationId: mutationId,
        version: plan.version,
        allocatedAmountCents: plan.allocatedAmountCents,
        unallocatedAmountCents: plan.unallocatedAmountCents,
        lines: plan.lines,
      },
      actor: actorData,
      reason: plan.reason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      allocation: { id: mutationId, ...allocation },
      payment: {
        ...payment,
        lineAllocationId: mutationId,
        lineAllocationVersion: plan.version,
        lineAllocatedAmountCents: plan.allocatedAmountCents,
        lineUnallocatedAmountCents: plan.unallocatedAmountCents,
        allocationMethod: "explicit_invoice_lines_v1",
      },
      idempotent: false,
    };
  });
}

// „Arve väljastaja”: the company's period close, analytics and numbering see only company invoices and the lessons
// those bill; FIE invoices and the lessons on them are the owner's own (docs/ACCOUNTING.md „FIE arved”)
function withoutFie({ invoices = [], lessons = [] }) {
  const fieIds = new Set(invoices.filter(issuerCore.isFieInvoice).map(invoice => String(invoice.id)));
  return {
    invoices: issuerCore.companyOnly(invoices),
    lessons: lessons.filter(lesson => !fieIds.has(String(lesson.invoiceId || ""))),
  };
}

async function previewFinancialPeriod({ month }) {
  const reviewMonth = validIsoMonth(month);
  const [invoiceSnap, paymentSnap, bankSnap, creditSnap, lessonSnap, lineAllocationSnap,
    periodSnap, workSessionSnap, expenseSnap, creditApplicationSnap, refundSnap,
    correctionSnap, exportSnap] =
    await Promise.all([
      db.collection("invoices").get(),
      db.collection("payments").get(),
      db.collection("bankTransactions").get(),
      db.collection("payerCredits").get(),
      db.collection("lessons").get(),
      db.collection("paymentLineAllocations").get(),
      db.collection("financialPeriods").doc(reviewMonth).get(),
      db.collection("workSessions").get(),
      db.collection("expenses").get(),
      db.collection("creditApplications").get(),
      db.collection("refunds").get(),
      db.collection("financialPeriodCorrections").get(),
      db.collection("financialPeriodExports").where("month", "==", reviewMonth).get(),
    ]);
  const withIds = snapshot => snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  const companyData = withoutFie({ invoices: withIds(invoiceSnap), lessons: withIds(lessonSnap) });
  const data = {
    invoices: companyData.invoices,
    payments: withIds(paymentSnap),
    bankTransactions: withIds(bankSnap),
    payerCredits: withIds(creditSnap),
    lessons: companyData.lessons,
    paymentLineAllocations: withIds(lineAllocationSnap),
    workSessions: withIds(workSessionSnap),
    expenses: withIds(expenseSnap),
    creditApplications: withIds(creditApplicationSnap),
    refunds: withIds(refundSnap),
    corrections: withIds(correctionSnap),
  };
  const exports = withIds(exportSnap).sort((a, b) => String(b.generatedAt || "").localeCompare(String(a.generatedAt || "")));
  const latestExport = exports[0] || null;
  const closeSnapshot = periodCloseProjection({
    month: reviewMonth,
    period: periodSnap.exists ? periodSnap.data() : {},
    ...data,
    latestExport,
  });
  const { evidence: _billingEvidence, ...billingSnapshot } = closeSnapshot.billing;
  return {
    snapshot: billingSnapshot,
    closeSnapshot: {
      ...closeSnapshot,
      billing: billingSnapshot,
      evidence: undefined,
    },
    latestExport,
  };
}

async function previewFinancialAnalytics({ month }) {
  const snapshots = await Promise.all([
    db.collection("invoices").get(),
    db.collection("payments").get(),
    db.collection("bankTransactions").get(),
    db.collection("refunds").get(),
    db.collection("expenses").get(),
    db.collection("workSessions").get(),
    db.collection("studentRevenuePlans").get(),
    db.collection("financialPeriodCorrections").get(),
    db.collection("lessons").get(),
    db.collection("studentInvoiceIssuers").where("issuer", "==", "fie").get(),
  ]);
  const records = snapshot => snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  const [allInvoices, payments, bankTransactions, refunds, expenses, workSessions,
    allPlans, corrections, allLessons, fieCards] = snapshots.map(records);
  const { invoices, lessons } = withoutFie({ invoices: allInvoices, lessons: allLessons });
  // the forecast leaves out the cards the owner invoices through the FIE
  const fieCardIds = new Set(fieCards.map(item => String(item.id)));
  const revenuePlans = allPlans.filter(plan => !fieCardIds.has(String(plan.id)));
  try {
    return {
      snapshot: financialAnalyticsSnapshot({
        month,
        invoices,
        payments,
        bankTransactions,
        refunds,
        expenses,
        workSessions,
        revenuePlans,
        corrections,
        lessons,
      }),
    };
  } catch (error) {
    throw httpError(400, error.message);
  }
}

async function previewInvoiceNumbering() {
  const [invoiceSnap, counterSnap] = await Promise.all([
    db.collection("invoices").get(),
    db.collection("meta").doc("invoiceCounter").get(),
  ]);
  return {
    // the KS series only: an FIE number is never renumbered into the company's series
    plan: invoiceNumberingPlan(
      issuerCore.companyOnly(invoiceSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }))),
      { counterSeq: Number(counterSnap.data()?.seq) || 0 },
    ),
  };
}

async function repairInvoiceNumbering({ actor, reason, expectedFingerprint, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanReason = cleanText(reason, 500);
  if (!cleanReason) throw httpError(400, "Reason required");
  const fingerprint = String(expectedFingerprint || "").trim();
  if (!/^[a-f0-9]{64}$/.test(fingerprint)) throw httpError(400, "Valid numbering fingerprint required");
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const repairRef = db.collection("invoiceNumberRepairs").doc(mutationId);
  const counterRef = db.collection("meta").doc("invoiceCounter");
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const [auditSnap, repairSnap, invoiceSnap, counterSnap] = await Promise.all([
      transaction.get(auditRef),
      transaction.get(repairRef),
      transaction.get(db.collection("invoices")),
      transaction.get(counterRef),
    ]);
    if (auditSnap.exists || repairSnap.exists) {
      const repair = repairSnap.data();
      if (!repairSnap.exists || repair.fingerprint !== fingerprint || repair.reason !== cleanReason) {
        throw httpError(409, "requestId already used for a different financial mutation");
      }
      return { repair: { id: repairSnap.id, ...repair }, idempotent: true };
    }

    const invoices = issuerCore.companyOnly(invoiceSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    const invoiceById = new Map(invoices.map(invoice => [invoice.id, invoice]));
    const plan = invoiceNumberingPlan(invoices, {
      counterSeq: Number(counterSnap.data()?.seq) || 0,
    });
    if (plan.fingerprint !== fingerprint) {
      throw httpError(409, "Invoice data changed; run numbering preview again");
    }
    if (!plan.replacementCount) throw httpError(409, "No duplicate invoice numbers require repair");
    if (plan.replacementCount > 100) throw httpError(409, "Too many duplicate invoices for one repair");

    for (const date of [...new Set(plan.replacements
      .map(replacement => invoiceById.get(replacement.invoiceId)?.date)
      .filter(value => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))))]) {
      await assertFinancialDateOpen(transaction, date);
    }

    plan.replacements.forEach(replacement => {
      const invoice = invoiceById.get(replacement.invoiceId);
      const invoiceRef = db.collection("invoices").doc(replacement.invoiceId);
      const previousNumbers = [...new Set([
        ...(Array.isArray(invoice.previousInvoiceNumbers) ? invoice.previousInvoiceNumbers : []),
        replacement.oldNumber,
      ].filter(Boolean))].slice(-20);
      const history = [
        ...(Array.isArray(invoice.renumberingHistory) ? invoice.renumberingHistory : []),
        {
          from: replacement.oldNumber,
          to: replacement.newNumber,
          reason: cleanReason,
          correctedAt: nowIso,
          correctedBy: actorData,
          requestId: mutationId,
        },
      ].slice(-20);
      transaction.update(invoiceRef, {
        num: replacement.newNumber,
        paymentReference: !invoice.paymentReference || invoice.paymentReference === replacement.oldNumber
          ? replacement.newNumber
          : invoice.paymentReference,
        previousInvoiceNumbers: previousNumbers,
        renumberingHistory: history,
        numberingStatus: "corrected",
        numberingCorrectedAt: nowIso,
        numberingCorrectedBy: actorData,
        numberingCorrectionReason: cleanReason,
        numberingRepairId: mutationId,
        correctedInvoiceDeliveryRequired: replacement.requiresResend,
        correctedInvoiceDeliveredAt: replacement.requiresResend ? "" : (invoice.correctedInvoiceDeliveredAt || ""),
        updatedAt: nowIso,
      });
    });

    const counterAfter = Math.max(Number(counterSnap.data()?.seq) || 0, plan.counterAfter);
    transaction.set(counterRef, {
      seq: counterAfter,
      numberingRepairedAt: nowIso,
      numberingRepairId: mutationId,
      updatedAt: nowIso,
    }, { merge: true });
    const repair = {
      status: "completed",
      fingerprint,
      reason: cleanReason,
      replacementCount: plan.replacementCount,
      duplicateGroupCount: plan.duplicateGroupCount,
      requiresResendCount: plan.requiresResendCount,
      riskyReplacementCount: plan.riskyReplacementCount,
      counterBefore: plan.counterBefore,
      counterAfter,
      replacements: plan.replacements,
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
    };
    transaction.create(repairRef, repair);
    transaction.create(auditRef, {
      entityType: "invoice_numbering",
      entityId: mutationId,
      action: "invoice.numbering_repaired",
      fingerprint,
      replacementCount: plan.replacementCount,
      duplicateGroupCount: plan.duplicateGroupCount,
      requiresResendCount: plan.requiresResendCount,
      riskyReplacementCount: plan.riskyReplacementCount,
      counterBefore: plan.counterBefore,
      counterAfter,
      replacements: plan.replacements,
      actor: actorData,
      reason: cleanReason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { repair: { id: mutationId, ...repair }, plan, idempotent: false };
  });
}

async function reviewFinancialPeriod({ actor, month, requestId }) {
  const reviewMonth = validIsoMonth(month);
  const mutationId = cleanRequestId(requestId);
  const periodRef = db.collection("financialPeriods").doc(reviewMonth);
  const reviewRef = db.collection("financialPeriodReviews").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const reviewSnap = await transaction.get(reviewRef);
    if (reviewSnap.exists) {
      const review = reviewSnap.data();
      if (review.month !== reviewMonth || review.requestId !== mutationId) {
        throw httpError(409, "requestId already used for a different financial mutation");
      }
      return { review: { id: reviewSnap.id, ...review }, idempotent: true };
    }
    const [
      periodSnap,
      invoiceSnap,
      paymentSnap,
      bankSnap,
      creditSnap,
      lessonSnap,
      lineAllocationSnap,
    ] = await Promise.all([
      transaction.get(periodRef),
      transaction.get(db.collection("invoices")),
      transaction.get(db.collection("payments")),
      transaction.get(db.collection("bankTransactions")),
      transaction.get(db.collection("payerCredits")),
      transaction.get(db.collection("lessons")),
      transaction.get(db.collection("paymentLineAllocations")),
    ]);
    const withIds = snapshot => snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    const companyData = withoutFie({ invoices: withIds(invoiceSnap), lessons: withIds(lessonSnap) });
    const snapshot = financialPeriodReviewSnapshot({
      month: reviewMonth,
      invoices: companyData.invoices,
      payments: withIds(paymentSnap),
      bankTransactions: withIds(bankSnap),
      payerCredits: withIds(creditSnap),
      lessons: companyData.lessons,
      paymentLineAllocations: withIds(lineAllocationSnap),
    });
    if (!snapshot.canReview) {
      throw httpError(
        409,
        `Period has ${snapshot.summary.blockingIssueCount} blocking financial issue(s)`,
      );
    }
    const previous = periodSnap.exists ? periodSnap.data() : {};
    const reviewVersion = Math.max(0, Number(previous.reviewVersion) || 0) + 1;
    const fingerprint = billingFingerprint(snapshot);
    const review = {
      month: reviewMonth,
      status: "reviewed",
      scope: snapshot.scope,
      dataVersion: snapshot.dataVersion,
      reviewVersion,
      summary: snapshot.summary,
      warnings: snapshot.issues.filter(issue => issue.severity === "warning").slice(0, 100),
      fingerprint,
      reviewedAt: nowIso,
      reviewedBy: actorData,
      requestId: mutationId,
    };
    transaction.create(reviewRef, review);
    transaction.set(periodRef, {
      month: reviewMonth,
      status: "reviewed",
      scope: snapshot.scope,
      dataVersion: snapshot.dataVersion,
      reviewVersion,
      lastReviewId: mutationId,
      lastReviewFingerprint: fingerprint,
      lastReviewedAt: nowIso,
      lastReviewedBy: actorData,
      lastReviewSummary: snapshot.summary,
      updatedAt: nowIso,
    }, { merge: true });
    transaction.create(auditRef, {
      entityType: "financial_period",
      entityId: reviewMonth,
      action: "financial_period.reviewed",
      month: reviewMonth,
      reviewId: mutationId,
      reviewVersion,
      scope: snapshot.scope,
      fingerprint,
      summary: snapshot.summary,
      warningCount: snapshot.summary.warningCount,
      actor: actorData,
      reason: "Monthly billing control reviewed",
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { review: { id: mutationId, ...review }, idempotent: false };
  });
}

async function periodCloseData(transaction, month) {
  const reads = [
    transaction.get(db.collection("financialPeriods").doc(month)),
    transaction.get(db.collection("invoices")),
    transaction.get(db.collection("payments")),
    transaction.get(db.collection("bankTransactions")),
    transaction.get(db.collection("payerCredits")),
    transaction.get(db.collection("lessons")),
    transaction.get(db.collection("paymentLineAllocations")),
    transaction.get(db.collection("workSessions")),
    transaction.get(db.collection("expenses")),
    transaction.get(db.collection("creditApplications")),
    transaction.get(db.collection("refunds")),
    transaction.get(db.collection("financialPeriodCorrections")),
    transaction.get(db.collection("financialPeriodExports").where("month", "==", month)),
  ];
  const [periodSnap, invoiceSnap, paymentSnap, bankSnap, creditSnap, lessonSnap,
    allocationSnap, workSessionSnap, expenseSnap, applicationSnap, refundSnap,
    correctionSnap, exportSnap] = await Promise.all(reads);
  const withIds = snapshot => snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  const exports = withIds(exportSnap).sort((a, b) => String(b.generatedAt || "").localeCompare(String(a.generatedAt || "")));
  // the accountant's export and the month close: company documents only
  const companyData = withoutFie({ invoices: withIds(invoiceSnap), lessons: withIds(lessonSnap) });
  return {
    period: periodSnap.exists ? periodSnap.data() : {},
    data: {
      invoices: companyData.invoices,
      payments: withIds(paymentSnap),
      bankTransactions: withIds(bankSnap),
      payerCredits: withIds(creditSnap),
      lessons: companyData.lessons,
      paymentLineAllocations: withIds(allocationSnap),
      workSessions: withIds(workSessionSnap),
      expenses: withIds(expenseSnap),
      creditApplications: withIds(applicationSnap),
      refunds: withIds(refundSnap),
      corrections: withIds(correctionSnap),
    },
    latestExport: exports[0] || null,
  };
}

async function generateFinancialPeriodExport({ actor, month, requestId }) {
  const exportMonth = validIsoMonth(month);
  const mutationId = cleanRequestId(requestId);
  const exportRef = db.collection("financialPeriodExports").doc(mutationId);
  const periodRef = db.collection("financialPeriods").doc(exportMonth);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const actorData = actorSnapshot(actor);
  const nowIso = new Date().toISOString();

  return db.runTransaction(async transaction => {
    const existing = await transaction.get(exportRef);
    if (existing.exists) {
      if (existing.data().month !== exportMonth) throw httpError(409, "requestId already used for another export");
      return { export: { id: existing.id, ...existing.data() }, idempotent: true };
    }
    const loaded = await periodCloseData(transaction, exportMonth);
    const projection = periodCloseProjection({ month: exportMonth, period: loaded.period, ...loaded.data, latestExport: loaded.latestExport, nowIso });
    if (!projection.canGenerateExport) {
      throw httpError(409, "Period review, payroll, expenses, or supporting documents are not ready");
    }
    let archive;
    try {
      archive = accountantExportArchive({ projection, data: loaded.data, requestId: mutationId, actor: actorData, nowIso });
    } catch (error) {
      throw httpError(409, error.message);
    }
    transaction.create(exportRef, archive);
    transaction.set(periodRef, {
      month: exportMonth,
      latestExportId: mutationId,
      latestExportFingerprint: archive.evidenceFingerprint,
      latestExportAt: nowIso,
      latestExportBy: actorData,
      updatedAt: nowIso,
    }, { merge: true });
    transaction.create(auditRef, {
      entityType: "financial_period_export",
      entityId: mutationId,
      action: "financial_period.export_archived",
      month: exportMonth,
      exportId: mutationId,
      evidenceFingerprint: archive.evidenceFingerprint,
      rowCount: archive.rowCount,
      actor: actorData,
      reason: "Accountant export generated and archived",
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { export: { id: mutationId, ...archive }, idempotent: false };
  });
}

function periodDates(month) {
  const [year, number] = validIsoMonth(month).split("-").map(Number);
  const count = new Date(Date.UTC(year, number, 0)).getUTCDate();
  return Array.from({ length: count }, (_, index) => `${month}-${String(index + 1).padStart(2, "0")}`);
}

async function closeFinancialPeriod({ actor, month, reason, requestId, unmarkedCheck }) {
  const closeMonth = validIsoMonth(month);
  const mutationId = cleanRequestId(requestId);
  const cleanReason = cleanText(reason, 500);
  if (!cleanReason) throw httpError(400, "Close reason required");
  // „Märkimata tunnid: N” of the close dialog (2026-12-25, functions/period-close-unmarked.js): kept with the closure and
  // in the audit; unmarked lessons need the admin's override reason
  const unmarked = require("./period-close-unmarked").cleanUnmarkedCheck(unmarkedCheck);
  if (unmarked.error) throw httpError(400, unmarked.error);
  const closureRef = db.collection("financialPeriodClosures").doc(mutationId);
  const periodRef = db.collection("financialPeriods").doc(closeMonth);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const actorData = actorSnapshot(actor);
  const nowIso = new Date().toISOString();

  return db.runTransaction(async transaction => {
    const existing = await transaction.get(closureRef);
    if (existing.exists) {
      if (existing.data().month !== closeMonth || existing.data().reason !== cleanReason) {
        throw httpError(409, "requestId already used for another period close");
      }
      return { closure: { id: existing.id, ...existing.data() }, idempotent: true };
    }
    const loaded = await periodCloseData(transaction, closeMonth);
    if (loaded.period.status === "closed") throw httpError(409, "Financial period is already closed");
    const projection = periodCloseProjection({ month: closeMonth, period: loaded.period, ...loaded.data, latestExport: loaded.latestExport, nowIso });
    if (!projection.canClose) {
      throw httpError(409, "Period cannot close until review, payroll, expenses, documents, and archived export all match");
    }
    const closure = {
      month: closeMonth,
      status: "closed",
      reason: cleanReason,
      reviewId: loaded.period.lastReviewId || "",
      reviewFingerprint: projection.billingFingerprint,
      exportId: loaded.latestExport.id,
      exportFingerprint: loaded.latestExport.evidenceFingerprint,
      evidenceFingerprint: projection.evidenceFingerprint,
      summary: projection.summary,
      openingBalances: projection.evidence.openingBalances,
      closingBalances: projection.evidence.closingBalances,
      closedAt: nowIso,
      closedBy: actorData,
      requestId: mutationId,
      unmarkedCheck: unmarked.check,
    };
    transaction.create(closureRef, closure);
    transaction.set(periodRef, {
      month: closeMonth,
      status: "closed",
      closureId: mutationId,
      closedAt: nowIso,
      closedBy: actorData,
      closeReason: cleanReason,
      closingEvidenceFingerprint: projection.evidenceFingerprint,
      closingExportId: loaded.latestExport.id,
      openingBalances: closure.openingBalances,
      closingBalances: closure.closingBalances,
      closeSummary: projection.summary,
      closeUnmarkedCheck: unmarked.check,
      updatedAt: nowIso,
    }, { merge: true });
    periodDates(closeMonth).forEach(date => transaction.create(db.collection("financialLockedDates").doc(date), {
      date,
      month: closeMonth,
      closureId: mutationId,
      lockedAt: nowIso,
      lockedBy: actorData,
    }));
    transaction.create(auditRef, {
      entityType: "financial_period",
      entityId: closeMonth,
      action: "financial_period.closed",
      month: closeMonth,
      closureId: mutationId,
      reviewId: closure.reviewId,
      exportId: closure.exportId,
      evidenceFingerprint: closure.evidenceFingerprint,
      openingBalances: closure.openingBalances,
      closingBalances: closure.closingBalances,
      summary: closure.summary,
      unmarkedCheck: unmarked.check,
      unmarkedOverride: Boolean(unmarked.check?.override),
      actor: actorData,
      reason: cleanReason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { closure: { id: mutationId, ...closure }, idempotent: false };
  });
}

function signedMoneyCents(value, label, { allowZero = true } = {}) {
  const normalized = String(value ?? "").trim().replace(",", ".");
  if (!/^-?\d+(?:\.\d{1,2})?$/.test(normalized)) throw httpError(400, `Valid ${label} required`);
  const result = Math.round(Number(normalized) * 100);
  if ((!allowZero && result === 0) || Math.abs(result) > 100000000) throw httpError(400, `${label} is outside the allowed range`);
  return result;
}

async function createFinancialPeriodCorrection({ actor, sourceMonth, effectiveDate, type, description, amountDelta, vatDelta, sourceEntityId, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanSourceMonth = validIsoMonth(sourceMonth);
  const cleanEffectiveDate = validIsoDate(effectiveDate, "effectiveDate");
  if (cleanEffectiveDate.slice(0, 7) <= cleanSourceMonth) throw httpError(400, "Correction date must be after the closed source month");
  const cleanType = String(type || "").trim();
  if (!["expense", "invoice", "payment", "payroll", "other"].includes(cleanType)) throw httpError(400, "Valid correction type required");
  const cleanDescription = cleanText(description, 500);
  const cleanReason = cleanText(reason, 500);
  if (!cleanDescription || !cleanReason) throw httpError(400, "Correction description and reason required");
  const amountDeltaCents = signedMoneyCents(amountDelta || 0, "correction amount");
  const vatDeltaCents = signedMoneyCents(vatDelta || 0, "correction VAT");
  if (amountDeltaCents === 0 && vatDeltaCents === 0) throw httpError(400, "Correction must change an amount or VAT");
  const correctionRef = db.collection("financialPeriodCorrections").doc(mutationId);
  const sourcePeriodRef = db.collection("financialPeriods").doc(cleanSourceMonth);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const actorData = actorSnapshot(actor);
  const nowIso = new Date().toISOString();
  const signature = crypto.createHash("sha256").update(JSON.stringify({ cleanSourceMonth, cleanEffectiveDate, cleanType, cleanDescription, amountDeltaCents, vatDeltaCents, sourceEntityId: cleanText(sourceEntityId, 160), cleanReason })).digest("hex");

  return db.runTransaction(async transaction => {
    const [existing, sourcePeriodSnap] = await Promise.all([
      transaction.get(correctionRef),
      transaction.get(sourcePeriodRef),
    ]);
    if (existing.exists) {
      if (existing.data().signature !== signature) throw httpError(409, "requestId already used for another correction");
      return { correction: { id: existing.id, ...existing.data() }, idempotent: true };
    }
    if (!sourcePeriodSnap.exists || sourcePeriodSnap.data().status !== "closed") throw httpError(409, "Source financial period is not closed");
    await assertFinancialDateOpen(transaction, cleanEffectiveDate);
    const correction = {
      sourceMonth: cleanSourceMonth,
      sourceClosureId: sourcePeriodSnap.data().closureId || "",
      effectiveDate: cleanEffectiveDate,
      type: cleanType,
      description: cleanDescription,
      amountDeltaCents,
      amountDelta: amountDeltaCents / 100,
      vatDeltaCents,
      vatDelta: vatDeltaCents / 100,
      sourceEntityId: cleanText(sourceEntityId, 160),
      reason: cleanReason,
      status: "active",
      signature,
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
    };
    transaction.create(correctionRef, correction);
    transaction.create(auditRef, {
      entityType: "financial_period_correction",
      entityId: mutationId,
      action: "financial_period.correction_created",
      sourceMonth: cleanSourceMonth,
      effectiveDate: cleanEffectiveDate,
      type: cleanType,
      amountDeltaCents,
      vatDeltaCents,
      sourceEntityId: correction.sourceEntityId,
      actor: actorData,
      reason: cleanReason,
      signature,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { correction: { id: mutationId, ...correction }, idempotent: false };
  });
}

async function resetInvoicePayments({ actor, invoiceId, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const invoiceRef = db.collection("invoices").doc(String(invoiceId || ""));
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const cleanReason = cleanText(reason);
  if (!cleanReason) throw httpError(400, "Reason required");

  return db.runTransaction(async transaction => {
    const existingAudit = await transaction.get(auditRef);
    if (existingAudit.exists) return { idempotent: true };
    const invoiceSnap = await transaction.get(invoiceRef);
    if (!invoiceSnap.exists) throw httpError(404, "Invoice not found");
    const invoice = invoiceSnap.data();
    assertCompanyInvoice(actor, invoice, "FIE arve makseid tühistatakse ükshaaval.");
    const payments = await activeInvoicePayments(transaction, invoiceRef.id);
    const activePayments = payments.filter(payment => payment.status !== "voided");
    if (activePayments.some(payment => payment.bankTransactionId || payment.sourceCreditId)) {
      throw httpError(
        409,
        "Source-linked payments must be voided individually so the bank transaction or payer credit can be restored",
      );
    }
    const affectedDates = [...new Set([
      invoice.date,
      ...activePayments.map(payment => String(payment.paidAt || payment.createdAt || "").slice(0, 10)),
    ].filter(value => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""))))];
    for (const date of affectedDates) await assertFinancialDateOpen(transaction, date);

    activePayments.forEach(payment => {
      transaction.set(db.collection("payments").doc(payment.id), {
        status: "voided",
        voidedAt: nowIso,
        voidedBy: actorData,
        voidReason: cleanReason,
        voidRequestId: mutationId,
      }, { merge: true });
    });
    const patch = invoiceFinancialPatch(invoice, [], nowIso);
    transaction.set(invoiceRef, {
      ...patch,
      paidAt: FieldValue.delete(),
      parentPaymentSubmittedAt: "",
      parentPaymentMethod: "",
    }, { merge: true });
    transaction.create(auditRef, {
      entityType: "invoice",
      entityId: invoiceRef.id,
      invoiceId: invoiceRef.id,
      invoiceNum: invoice.num || "",
      action: activePayments.length ? "payments.voided" : "invoice.legacy_payment_reset",
      before: {
        status: invoice.status || "Ootel",
        paidAmount: invoice.paidAmount ?? (invoice.status === "Makstud" ? Number(invoice.amount) || 0 : 0),
      },
      after: {
        status: patch.status,
        paidAmount: 0,
        balanceDue: Number(invoice.effectiveAmount ?? invoice.amount) || 0,
      },
      paymentIds: activePayments.map(payment => payment.id),
      actor: actorData,
      reason: cleanReason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { invoiceId: invoiceRef.id, voidedPaymentCount: activePayments.length, idempotent: false };
  });
}

function payerKey(value) {
  const normalized = String(value || "").trim().toLowerCase().replace(/\s+/g, " ");
  return normalized
    ? crypto.createHash("sha256").update(normalized).digest("hex").slice(0, 24)
    : "unknown";
}

async function allocateBankTransaction({
  actor,
  requestId,
  externalId,
  paidAt,
  payerName,
  payerAccount,
  creditStudentId,
  reference,
  amount,
  allocations,
  lessonAllocations,
  note,
}) {
  const mutationId = cleanRequestId(requestId);
  // the payer's bank account (IBAN) from the statement: the next payment from it is matched to the same child
  // (owner 2026-10-21, bank matching). Kept as the bank wrote it, without spaces.
  const cleanPayerAccount = String(payerAccount || "").replace(/\s+/g, "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 34);
  const cleanExternalId = cleanText(externalId, 160);
  const normalized = normalizeBankDistribution(amount, allocations, lessonAllocations);
  const sortedAllocations = [...normalized.invoiceAllocations]
    .sort((a, b) => a.invoiceId.localeCompare(b.invoiceId));
  const sortedLessonAllocations = [...normalized.lessonAllocations]
    .sort((a, b) => a.lessonId.localeCompare(b.lessonId));
  const signature = crypto.createHash("sha256").update(JSON.stringify({
    amountCents: normalized.transactionAmountCents,
    allocations: sortedAllocations,
    lessonAllocations: sortedLessonAllocations,
    externalId: cleanExternalId,
    paidAt: String(paidAt || ""),
    payerName: cleanText(payerName, 200),
    creditStudentId: cleanText(creditStudentId, 160),
    reference: cleanText(reference, 300),
    note: cleanText(note),
  })).digest("hex");
  const bankRef = db.collection("bankTransactions").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const creditRef = db.collection("payerCredits").doc(mutationId);
  const nowIso = new Date().toISOString();
  const rawTransactionDate = String(paidAt || "");
  const parsedTransactionDate = new Date(`${rawTransactionDate}T12:00:00.000Z`);
  const transactionDate = /^\d{4}-\d{2}-\d{2}$/.test(rawTransactionDate)
    && !Number.isNaN(parsedTransactionDate.getTime())
    && parsedTransactionDate.toISOString().slice(0, 10) === rawTransactionDate
    ? rawTransactionDate
    : appToday(nowIso);
  const cleanPayerName = cleanText(payerName, 200);
  const cleanCreditStudentId = cleanText(creditStudentId, 160);
  const cleanReference = cleanText(reference, 300);
  const cleanNote = cleanText(note);
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existing = await transaction.get(bankRef);
    if (existing.exists) {
      if (existing.data().signature !== signature) {
        throw httpError(409, "requestId already used for a different bank transaction");
      }
      return { bankTransaction: { id: existing.id, ...existing.data() }, idempotent: true };
    }
    if (cleanExternalId) {
      const duplicateExternal = await transaction.get(
        db.collection("bankTransactions").where("externalId", "==", cleanExternalId).limit(1),
      );
      if (!duplicateExternal.empty) {
        const duplicate = duplicateExternal.docs[0];
        if (duplicate.data().signature !== signature) {
          throw httpError(409, "Bank transaction externalId was already imported with different data");
        }
        return {
          bankTransaction: { id: duplicate.id, ...duplicate.data() },
          idempotent: true,
        };
      }
    }

    const invoiceRefs = sortedAllocations.map(allocation => db.collection("invoices").doc(allocation.invoiceId));
    const invoiceSnaps = await Promise.all(invoiceRefs.map(ref => transaction.get(ref)));
    invoiceSnaps.forEach((snap, index) => {
      if (!snap.exists) throw httpError(404, `Invoice ${sortedAllocations[index].invoiceId} not found`);
      // the company's bank money and advances never pay an FIE invoice (owner 2026-11-09)
      assertCompanyInvoice(actor, snap.data(), "Ettevõtte raha ei saa siduda FIE arvega — FIE arve makstakse FIE kontole.");
      if (snap.data().status === "Tühistatud") throw httpError(409, `Invoice ${sortedAllocations[index].invoiceId} is cancelled`);
      if (invoiceIsFullyCredited(snap.data())) throw httpError(409, creditedInvoicePaymentError(snap.data()));
    });
    const lessonRefs = sortedLessonAllocations.map(allocation =>
      db.collection("lessons").doc(allocation.lessonId),
    );
    const lessonSnaps = await Promise.all(lessonRefs.map(ref => transaction.get(ref)));
    lessonSnaps.forEach((snap, index) => {
      if (!snap.exists) {
        throw httpError(404, `Lesson ${sortedLessonAllocations[index].lessonId} not found`);
      }
      const lesson = snap.data();
      if (!lessonIsBillable(lesson) || lesson.directPaymentId || lesson.billingStatus === "paid_directly") {
        throw httpError(409, `Lesson ${sortedLessonAllocations[index].lessonId} is not available for direct payment`);
      }
    });
    const requestedCreditStudentRef = cleanCreditStudentId
      ? db.collection("students").doc(cleanCreditStudentId)
      : null;
    const requestedCreditStudentSnap = requestedCreditStudentRef
      ? await transaction.get(requestedCreditStudentRef)
      : null;
    if (requestedCreditStudentSnap && !requestedCreditStudentSnap.exists) {
      throw httpError(404, "Advance student not found");
    }
    const allocationStudentIds = [...new Set(
      [...invoiceSnaps, ...lessonSnaps]
        .map(snap => String(snap.data()?.studentId || ""))
        .filter(Boolean),
    )];
    const derivedCreditStudentId = cleanCreditStudentId
      || (allocationStudentIds.length === 1 ? allocationStudentIds[0] : "");
    if (sortedLessonAllocations.length && !derivedCreditStudentId) {
      throw httpError(400, "Student required for direct lesson payment");
    }
    if (normalized.unappliedAmountCents > 0 && !derivedCreditStudentId) {
      throw httpError(400, "Student required for advance payment");
    }
    lessonSnaps.forEach((snap, index) => {
      if (String(snap.data()?.studentId || "") !== derivedCreditStudentId) {
        throw httpError(
          409,
          `Direct lesson payment belongs to another student than lesson ${sortedLessonAllocations[index].lessonId}`,
        );
      }
    });
    const derivedInvoiceStudent = derivedCreditStudentId
      ? invoiceSnaps.map(snap => snap.data()).find(invoice =>
        String(invoice?.studentId || "") === derivedCreditStudentId,
      )
      : null;
    const creditStudentName = requestedCreditStudentSnap?.data()?.name
      || derivedInvoiceStudent?.studentName
      || lessonSnaps.map(snap => snap.data()).find(lesson =>
        String(lesson?.studentId || "") === derivedCreditStudentId,
      )?.studentName
      || "";
    const paymentSnaps = await Promise.all(sortedAllocations.map(allocation =>
      activeInvoicePayments(transaction, allocation.invoiceId),
    ));
    const legacyExternalId = cleanText(externalId, 160).replace(/[^A-Za-z0-9_-]/g, "_");
    const legacyPaymentSnaps = legacyExternalId
      ? await Promise.all(sortedAllocations.map(allocation =>
        transaction.get(db.collection("payments").doc(`bank_${legacyExternalId}_${allocation.invoiceId}`)),
      ))
      : [];
    if (legacyPaymentSnaps.some(snap => snap.exists)) {
      throw httpError(409, "Bank row was already recorded by the previous reconciliation flow");
    }
    await assertFinancialDateOpen(transaction, transactionDate);
    for (const date of [...new Set(lessonSnaps.map(snap => snap.data()?.date))]) {
      await assertFinancialDateOpen(transaction, date);
    }

    const bankTransaction = {
      externalId: cleanExternalId,
      paidAt: transactionDate,
      payerName: cleanPayerName,
      payerKey: payerKey(cleanPayerName),
      ...(cleanPayerAccount ? { payerAccount: cleanPayerAccount } : {}),
      // whose invoices this payment paid: the memory for the next statement
      paidStudentIds: [...new Set(invoiceSnaps.map(snap => String(snap.data()?.studentId || "")).filter(Boolean))].slice(0, 20),
      creditStudentId: normalized.unappliedAmountCents > 0 ? derivedCreditStudentId : "",
      creditStudentName: normalized.unappliedAmountCents > 0 ? creditStudentName : "",
      reference: cleanReference,
      amountCents: normalized.transactionAmountCents,
      amount: centsToAmount(normalized.transactionAmountCents),
      allocatedAmountCents: normalized.allocatedAmountCents,
      allocatedAmount: centsToAmount(normalized.allocatedAmountCents),
      invoiceAllocatedAmountCents: normalized.invoiceAllocatedAmountCents,
      invoiceAllocatedAmount: centsToAmount(normalized.invoiceAllocatedAmountCents),
      lessonAllocatedAmountCents: normalized.lessonAllocatedAmountCents,
      lessonAllocatedAmount: centsToAmount(normalized.lessonAllocatedAmountCents),
      unappliedAmountCents: normalized.unappliedAmountCents,
      unappliedAmount: centsToAmount(normalized.unappliedAmountCents),
      allocationCount: sortedAllocations.length + sortedLessonAllocations.length,
      invoiceAllocationCount: sortedAllocations.length,
      lessonAllocationCount: sortedLessonAllocations.length,
      activeAllocationCount: sortedAllocations.length + sortedLessonAllocations.length,
      activeLessonAllocationCount: sortedLessonAllocations.length,
      status: normalized.allocatedAmountCents === 0
        ? "unapplied"
        : normalized.unappliedAmountCents > 0
          ? "partially_allocated"
          : "allocated",
      signature,
      note: cleanNote,
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
    };
    const auditInvoices = [];
    const auditLessons = [];
    const paymentIds = [];

    sortedAllocations.forEach((allocation, index) => {
      const invoice = invoiceSnaps[index].data();
      const paymentId = `${mutationId}_a${index + 1}`;
      const paymentRef = db.collection("payments").doc(paymentId);
      const payment = {
        invoiceId: allocation.invoiceId,
        invoiceNum: invoice.num || "",
        studentId: invoice.studentId || "",
        studentName: invoice.studentName || "",
        payerName: cleanPayerName || invoice.payerName || invoice.parentName || invoice.studentName || "",
        amountCents: allocation.amountCents,
        amount: centsToAmount(allocation.amountCents),
        paidAt: transactionDate,
        method: "bank",
        reference: cleanReference || invoice.paymentReference || invoice.num || "",
        note: cleanNote || "Allocated bank transaction",
        status: "active",
        bankTransactionId: mutationId,
        bankExternalId: cleanExternalId,
        allocationIndex: index,
        createdAt: nowIso,
        createdBy: actorData,
        requestId: paymentId,
      };
      const patch = invoiceFinancialPatch(invoice, [...paymentSnaps[index], payment], nowIso);
      transaction.create(paymentRef, payment);
      transaction.set(invoiceRefs[index], patch, { merge: true });
      paymentIds.push(paymentId);
      auditInvoices.push({
        invoiceId: allocation.invoiceId,
        invoiceNum: invoice.num || "",
        amount: payment.amount,
        beforePaidAmount: Number(invoice.paidAmount) || 0,
        afterPaidAmount: patch.paidAmount,
        afterBalanceDue: patch.balanceDue,
        afterOverpaidAmount: patch.overpaidAmount,
      });
    });

    sortedLessonAllocations.forEach((allocation, index) => {
      const lesson = lessonSnaps[index].data();
      const paymentId = `${mutationId}_l${index + 1}`;
      const paymentRef = db.collection("payments").doc(paymentId);
      const paidAmount = centsToAmount(allocation.amountCents);
      const payment = {
        kind: "direct_lesson",
        invoiceId: "",
        invoiceNum: "",
        lessonId: allocation.lessonId,
        studentId: lesson.studentId || derivedCreditStudentId,
        studentName: lesson.studentName || creditStudentName,
        payerName: cleanPayerName || lesson.studentName || "",
        amountCents: allocation.amountCents,
        amount: paidAmount,
        paidAt: transactionDate,
        method: "bank",
        reference: cleanReference,
        note: cleanNote || "Direct lesson payment without invoice",
        status: "active",
        bankTransactionId: mutationId,
        bankExternalId: cleanExternalId,
        allocationIndex: sortedAllocations.length + index,
        allocationMethod: "direct_lesson_v1",
        createdAt: nowIso,
        createdBy: actorData,
        requestId: paymentId,
      };
      transaction.create(paymentRef, payment);
      transaction.set(lessonRefs[index], {
        billingStatus: "paid_directly",
        directPaymentId: paymentId,
        directPaymentAmountCents: allocation.amountCents,
        directPaymentAmount: paidAmount,
        directPaidAt: transactionDate,
        bankTransactionId: mutationId,
        financialUpdatedAt: nowIso,
      }, { merge: true });
      paymentIds.push(paymentId);
      auditLessons.push({
        lessonId: allocation.lessonId,
        studentId: payment.studentId,
        studentName: payment.studentName,
        date: lesson.date || "",
        amount: paidAmount,
        paymentId,
      });
    });

    transaction.create(bankRef, bankTransaction);
    if (normalized.unappliedAmountCents > 0) {
      transaction.create(creditRef, {
        payerKey: bankTransaction.payerKey,
        payerName: cleanPayerName,
        studentId: derivedCreditStudentId,
        studentName: creditStudentName,
        bankTransactionId: mutationId,
        originalAmountCents: normalized.unappliedAmountCents,
        originalAmount: centsToAmount(normalized.unappliedAmountCents),
        availableAmountCents: normalized.unappliedAmountCents,
        availableAmount: centsToAmount(normalized.unappliedAmountCents),
        status: "open",
        createdAt: nowIso,
        createdBy: actorData,
      });
    }
    transaction.create(auditRef, {
      entityType: "bankTransaction",
      entityId: mutationId,
      action: sortedAllocations.length || sortedLessonAllocations.length
        ? "bank_transaction.allocated"
        : "bank_transaction.saved_as_advance",
      bankTransactionId: mutationId,
      paymentIds,
      invoices: auditInvoices,
      lessons: auditLessons,
      transactionAmount: bankTransaction.amount,
      allocatedAmount: bankTransaction.allocatedAmount,
      unappliedAmount: bankTransaction.unappliedAmount,
      payerKey: bankTransaction.payerKey,
      payerName: cleanPayerName,
      studentId: derivedCreditStudentId,
      studentName: creditStudentName,
      actor: actorData,
      reason: cleanNote || "Bank transaction allocated",
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      bankTransaction: { id: mutationId, ...bankTransaction },
      paymentIds,
      directLessons: auditLessons,
      payerCredit: normalized.unappliedAmountCents > 0
        ? { id: mutationId, amount: centsToAmount(normalized.unappliedAmountCents) }
        : null,
      idempotent: false,
    };
  });
}

async function applyPayerCredit({ actor, creditId, allocations, lessonAllocations, note, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanCreditId = String(creditId || "").trim();
  if (!cleanCreditId) throw httpError(400, "creditId required");
  if (
    (!Array.isArray(allocations) || allocations.length === 0)
    && (!Array.isArray(lessonAllocations) || lessonAllocations.length === 0)
  ) {
    throw httpError(400, "At least one credit allocation required");
  }
  const requestedAmount = [
    ...(Array.isArray(allocations) ? allocations : []),
    ...(Array.isArray(lessonAllocations) ? lessonAllocations : []),
  ].reduce((sum, allocation) => sum + (Number(allocation?.amount) || 0), 0);
  const normalized = normalizeBankDistribution(requestedAmount, allocations, lessonAllocations);
  const sortedAllocations = [...normalized.invoiceAllocations]
    .sort((a, b) => a.invoiceId.localeCompare(b.invoiceId));
  const sortedLessonAllocations = [...normalized.lessonAllocations]
    .sort((a, b) => a.lessonId.localeCompare(b.lessonId));
  const cleanNote = cleanText(note);
  const signature = crypto.createHash("sha256").update(JSON.stringify({
    creditId: cleanCreditId,
    allocations: sortedAllocations,
    lessonAllocations: sortedLessonAllocations,
    note: cleanNote,
  })).digest("hex");
  const creditRef = db.collection("payerCredits").doc(cleanCreditId);
  const applicationRef = db.collection("creditApplications").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existingApplication = await transaction.get(applicationRef);
    if (existingApplication.exists) {
      if (existingApplication.data().signature !== signature) {
        throw httpError(409, "requestId already used for a different credit application");
      }
      return { creditApplication: { id: existingApplication.id, ...existingApplication.data() }, idempotent: true };
    }
    const creditSnap = await transaction.get(creditRef);
    if (!creditSnap.exists) throw httpError(404, "Payer credit not found");
    const credit = creditSnap.data();
    if (credit.status !== "open" || (Number(credit.availableAmountCents) || 0) <= 0) {
      throw httpError(409, "Payer credit is not available");
    }
    const invoiceRefs = sortedAllocations.map(allocation => db.collection("invoices").doc(allocation.invoiceId));
    const invoiceSnaps = await Promise.all(invoiceRefs.map(ref => transaction.get(ref)));
    invoiceSnaps.forEach((snap, index) => {
      if (!snap.exists) throw httpError(404, `Invoice ${sortedAllocations[index].invoiceId} not found`);
      // the company's bank money and advances never pay an FIE invoice (owner 2026-11-09)
      assertCompanyInvoice(actor, snap.data(), "Ettevõtte raha ei saa siduda FIE arvega — FIE arve makstakse FIE kontole.");
      if (snap.data().status === "Tühistatud") throw httpError(409, `Invoice ${sortedAllocations[index].invoiceId} is cancelled`);
      if (invoiceIsFullyCredited(snap.data())) throw httpError(409, creditedInvoicePaymentError(snap.data()));
    });
    if (credit.studentId) {
      invoiceSnaps.forEach((snap, index) => {
        if (String(snap.data()?.studentId || "") !== String(credit.studentId)) {
          throw httpError(
            409,
            `Payer credit belongs to another student than invoice ${sortedAllocations[index].invoiceId}`,
          );
        }
      });
    }
    const lessonRefs = sortedLessonAllocations.map(allocation =>
      db.collection("lessons").doc(allocation.lessonId),
    );
    const lessonSnaps = await Promise.all(lessonRefs.map(ref => transaction.get(ref)));
    lessonSnaps.forEach((snap, index) => {
      if (!snap.exists) {
        throw httpError(404, `Lesson ${sortedLessonAllocations[index].lessonId} not found`);
      }
      const lesson = snap.data();
      if (!credit.studentId) {
        throw httpError(409, "Assign the advance to a student before applying it to lessons");
      }
      if (String(lesson.studentId || "") !== String(credit.studentId)) {
        throw httpError(
          409,
          `Payer credit belongs to another student than lesson ${sortedLessonAllocations[index].lessonId}`,
        );
      }
      if (!lessonIsBillable(lesson) || lesson.directPaymentId || lesson.billingStatus === "paid_directly") {
        throw httpError(409, `Lesson ${sortedLessonAllocations[index].lessonId} is not available for direct payment`);
      }
    });
    const paymentSnaps = await Promise.all(sortedAllocations.map(allocation =>
      activeInvoicePayments(transaction, allocation.invoiceId),
    ));
    sortedAllocations.forEach((allocation, index) => {
      const preview = invoiceFinancialPatch(invoiceSnaps[index].data(), paymentSnaps[index], nowIso);
      if (allocation.amountCents > preview.balanceDueCents) {
        throw httpError(409, `Credit allocation exceeds invoice ${allocation.invoiceId} balance`);
      }
    });
    const creditPatch = creditAfterApplication(credit, normalized.allocatedAmountCents, nowIso);
    const paymentIds = [];
    const auditInvoices = [];
    const auditLessons = [];

    sortedAllocations.forEach((allocation, index) => {
      const invoice = invoiceSnaps[index].data();
      const paymentId = `${mutationId}_a${index + 1}`;
      const payment = {
        invoiceId: allocation.invoiceId,
        invoiceNum: invoice.num || "",
        studentId: invoice.studentId || "",
        studentName: invoice.studentName || "",
        payerName: credit.payerName || invoice.payerName || invoice.parentName || invoice.studentName || "",
        amountCents: allocation.amountCents,
        amount: centsToAmount(allocation.amountCents),
        paidAt: appToday(nowIso),
        method: "credit",
        reference: `Avanss ${creditRef.id}`,
        note: cleanNote || "Payer credit applied",
        status: "active",
        sourceCreditId: creditRef.id,
        creditApplicationId: mutationId,
        createdAt: nowIso,
        createdBy: actorData,
        requestId: paymentId,
      };
      const patch = invoiceFinancialPatch(invoice, [...paymentSnaps[index], payment], nowIso);
      transaction.create(db.collection("payments").doc(paymentId), payment);
      transaction.set(invoiceRefs[index], patch, { merge: true });
      paymentIds.push(paymentId);
      auditInvoices.push({
        invoiceId: allocation.invoiceId,
        invoiceNum: invoice.num || "",
        amount: payment.amount,
        beforePaidAmount: Number(invoice.paidAmount) || 0,
        afterPaidAmount: patch.paidAmount,
        afterBalanceDue: patch.balanceDue,
      });
    });

    sortedLessonAllocations.forEach((allocation, index) => {
      const lesson = lessonSnaps[index].data();
      const paymentId = `${mutationId}_l${index + 1}`;
      const paidAmount = centsToAmount(allocation.amountCents);
      const payment = {
        kind: "direct_lesson",
        invoiceId: "",
        invoiceNum: "",
        lessonId: allocation.lessonId,
        studentId: lesson.studentId || credit.studentId || "",
        studentName: lesson.studentName || credit.studentName || "",
        payerName: credit.payerName || lesson.studentName || "",
        amountCents: allocation.amountCents,
        amount: paidAmount,
        paidAt: appToday(nowIso),
        method: "credit",
        reference: `Avanss ${creditRef.id}`,
        note: cleanNote || "Payer credit applied directly to lesson",
        status: "active",
        sourceCreditId: creditRef.id,
        creditApplicationId: mutationId,
        allocationIndex: sortedAllocations.length + index,
        allocationMethod: "direct_lesson_v1",
        createdAt: nowIso,
        createdBy: actorData,
        requestId: paymentId,
      };
      transaction.create(db.collection("payments").doc(paymentId), payment);
      transaction.set(lessonRefs[index], {
        billingStatus: "paid_directly",
        directPaymentId: paymentId,
        directPaymentAmountCents: allocation.amountCents,
        directPaymentAmount: paidAmount,
        directPaidAt: appToday(nowIso),
        sourceCreditId: creditRef.id,
        financialUpdatedAt: nowIso,
      }, { merge: true });
      paymentIds.push(paymentId);
      auditLessons.push({
        lessonId: allocation.lessonId,
        studentId: payment.studentId,
        studentName: payment.studentName,
        date: lesson.date || "",
        amount: paidAmount,
        paymentId,
      });
    });

    const application = {
      creditId: creditRef.id,
      payerKey: credit.payerKey || "",
      payerName: credit.payerName || "",
      studentId: credit.studentId || "",
      studentName: credit.studentName || "",
      amountCents: normalized.allocatedAmountCents,
      amount: centsToAmount(normalized.allocatedAmountCents),
      originalAmountCents: normalized.allocatedAmountCents,
      originalAmount: centsToAmount(normalized.allocatedAmountCents),
      allocations: auditInvoices,
      lessonAllocations: auditLessons,
      paymentIds,
      activePaymentCount: paymentIds.length,
      status: "active",
      signature,
      note: cleanNote,
      createdAt: nowIso,
      createdBy: actorData,
      requestId: mutationId,
    };
    transaction.set(creditRef, creditPatch, { merge: true });
    transaction.create(applicationRef, application);
    transaction.create(auditRef, {
      entityType: "payerCredit",
      entityId: creditRef.id,
      action: "payer_credit.applied",
      creditId: creditRef.id,
      creditApplicationId: mutationId,
      paymentIds,
      invoices: auditInvoices,
      lessons: auditLessons,
      amount: application.amount,
      beforeAvailableAmount: Number(credit.availableAmount) || 0,
      afterAvailableAmount: creditPatch.availableAmount,
      studentId: credit.studentId || "",
      studentName: credit.studentName || "",
      actor: actorData,
      reason: cleanNote || "Payer credit applied",
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      creditApplication: { id: mutationId, ...application },
      payerCredit: { id: creditRef.id, ...credit, ...creditPatch },
      idempotent: false,
    };
  });
}

// Cash box (owner 2026-10-18; functions/cash-core.js): any staff member records cash they took and hands it over;
// an administrator links a receipt to an invoice (an ordinary payment with method „cash”) or voids an entry.
const cashCore = require("./cash-core");
const priceListCore = require("./price-list-core");
const { invoiceEmailSendLocked } = require("./invoice-email-lock-core");

function cashActor(actor) {
  return {
    uid: actor.decoded.uid,
    name: actor.profile.displayName || actor.decoded.name || actor.decoded.email || "",
    isAdmin: isSuperAdmin(actor.decoded) || actor.roles.has("admin"),
    // owner 2026-11-11: Kassa is for the admin and the accountant (finance role, read only); teachers never see it
    canSeeAll: isSuperAdmin(actor.decoded) || actor.roles.has("admin") || actor.roles.has("finance"),
  };
}

// every staff account, also those who left (a teacher who left keeps their cash on the admin's list): { uid, name, active, isAdmin }
async function cashPeopleAll() {
  const snap = await db.collection("users").get();
  return snap.docs
    .map(doc => ({ uid: doc.id, profile: doc.data() }))
    .map(({ uid, profile }) => ({ uid, profile, roles: [...collectTrustedRoles(profile, { roles: profile.roles })] }))
    .filter(({ roles }) => roles.some(role => STAFF_ROLES.has(role)))
    .map(({ uid, profile, roles }) => ({ uid, name: profile.displayName || profile.email || uid, active: !isDisabledProfile(profile), isAdmin: roles.includes("admin") }));
}

// „Kassa vastuvõtjad” (owner 2026-11-11): cashSettings/receivers, else the defaults (cash-core DEFAULT_CASH_RECEIVERS)
async function cashReceiverList(people = null) {
  const [settingsSnap, everyone] = await Promise.all([db.collection("cashSettings").doc("receivers").get(), people ? Promise.resolve(people) : cashPeopleAll()]);
  return cashCore.cashReceivers({ settings: settingsSnap.exists ? settingsSnap.data() : null, people: everyone });
}

// one person's own cash entries (they hold, give or get money) — three single-field queries, in a transaction when given
async function readOwnCash(uid, transaction = null) {
  const read = (query) => (transaction ? transaction.get(query) : query.get());
  const ledger = db.collection("cashLedger");
  const snaps = await Promise.all([read(ledger.where("holderUid", "==", uid)), read(ledger.where("fromUid", "==", uid)), read(ledger.where("toUid", "==", uid))]);
  const byId = new Map();
  snaps.forEach(snap => snap.docs.forEach(doc => byId.set(doc.id, { id: doc.id, ...doc.data() })));
  return [...byId.values()];
}

async function cashSummary({ actor }) {
  const who = cashActor(actor);
  if (!who.canSeeAll) throw httpError(403, "Kassa on ainult administraatorile ja raamatupidajale.");
  const [snap, everyone] = await Promise.all([db.collection("cashLedger").get(), cashPeopleAll()]);
  const all = snap.docs.map(doc => cashCore.withOffBooks({ id: doc.id, ...doc.data() }));
  const balances = cashCore.cashBalances(all);
  const entries = all.sort((left, right) => String(right.createdAt || "").localeCompare(String(left.createdAt || "")));
  const byUid = new Map(everyone.map(person => [person.uid, person]));
  return {
    isAdmin: who.isAdmin,
    entries,
    // „Minu kassa” (owner 2026-11-11): a pending hand-over is still the giver's; a teacher who left stays on the list
    balances: Object.values(balances).filter(row => row.cents !== 0).map(row => ({
      ...row,
      pendingOutCents: cashCore.cashPosition(all, row.uid).pendingOutCents,
      inactive: !byUid.get(row.uid)?.active,
    })),
    people: everyone.filter(person => person.active).map(({ uid, name }) => ({ uid, name })).sort((left, right) => left.name.localeCompare(right.name, "et")),
    receivers: await cashReceiverList(everyone),
    // „Maksin välja” (owner 2026-12-14): cash paid out by the month it left the box, and cash salaries by the month
    // they are for — the Kassa tile now; „Kuu võrdlus” / „Firma kuu” read the same two fields
    payoutMonths: cashCore.payoutTotalsByMonth(all),
    payoutSalaryMonths: cashCore.payoutSalariesByForMonth(all),
  };
}

// „Minu kassa” (owner 2026-11-11): any staff member's own cash — what they hold, what waits for a receiver, their
// hand-overs, hand-overs waiting for their „Sain kätte”, and the receivers they can give to. Nobody else's data.
async function myCash({ actor }) {
  const who = cashActor(actor);
  const [own, receivers] = await Promise.all([readOwnCash(who.uid), cashReceiverList()]);
  return {
    ...cashCore.myCashView(own, who.uid),
    receivers: receivers.filter(receiver => receiver.uid !== who.uid).map(({ uid, name }) => ({ uid, name })),
    isReceiver: receivers.some(receiver => receiver.uid === who.uid),
  };
}

async function requestCashHandover({ actor, values = {}, requestId }) {
  const id = cleanRequestId(requestId);
  const who = cashActor(actor);
  const ref = db.collection("cashLedger").doc(id);
  const nowIso = new Date().toISOString();
  const receivers = await cashReceiverList();
  return db.runTransaction(async transaction => {
    const existing = await transaction.get(ref);
    if (existing.exists) return { entry: { id, ...existing.data() }, idempotent: true };
    const toUid = String(values.toUid || "");
    const [own, toSnap] = await Promise.all([readOwnCash(who.uid, transaction), toUid ? transaction.get(db.collection("users").doc(toUid)) : null]);
    if (!toSnap?.exists) throw httpError(400, "Vali, kellele raha andsid.");
    let entry;
    try {
      entry = cashCore.handoverRequestEntry({
        actor: who, from: { uid: who.uid, name: who.name }, to: { uid: toUid, name: toSnap.data().displayName || toSnap.data().email || "" },
        receivers, position: cashCore.cashPosition(own, who.uid), itemIds: values.itemIds, values, nowIso,
      });
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    transaction.create(ref, { ...entry, requestId: id });
    transaction.create(db.collection("financialAudit").doc(`cashbox_${id}`), {
      entityType: "cash", entityId: id, action: "cash.handover_requested", amountCents: entry.amountCents, amount: centsToAmount(entry.amountCents),
      fromUid: entry.fromUid, toUid: entry.toUid, actor: actorSnapshot(actor), reason: entry.note || "Andsin raha üle (ootab kinnitust)", createdAt: nowIso, requestId: id,
    });
    return { entry: { id, ...entry }, idempotent: false };
  });
}

async function answerCashHandover({ actor, values = {} }) {
  const who = cashActor(actor);
  const ref = db.collection("cashLedger").doc(String(values.entryId || "x"));
  const nowIso = new Date().toISOString();
  return db.runTransaction(async transaction => {
    const snap = await transaction.get(ref);
    let patch;
    try {
      patch = cashCore.handoverAnswerPatch({ actor: who, entry: snap.exists ? snap.data() : null, decision: String(values.decision || ""), note: values.note, nowIso });
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    if (!patch) return { entryId: ref.id, status: snap.data().status, idempotent: true };
    const entry = snap.data();
    transaction.set(ref, patch, { merge: true });
    transaction.create(db.collection("financialAudit").doc(`cashbox_answer_${ref.id}`.slice(0, 150)), {
      entityType: "cash", entityId: ref.id, action: patch.status === "active" ? "cash.handover_confirmed" : "cash.handover_rejected",
      amountCents: entry.amountCents, amount: centsToAmount(entry.amountCents), fromUid: entry.fromUid, toUid: entry.toUid,
      actor: actorSnapshot(actor), reason: patch.rejectNote || "Sain kätte", createdAt: nowIso,
    });
    return { entryId: ref.id, status: patch.status, idempotent: false };
  });
}

async function cancelCashHandover({ actor, values = {} }) {
  const who = cashActor(actor);
  const ref = db.collection("cashLedger").doc(String(values.entryId || "x"));
  const nowIso = new Date().toISOString();
  return db.runTransaction(async transaction => {
    const snap = await transaction.get(ref);
    const entry = snap.exists ? snap.data() : null;
    if (entry && entry.status === "void" && entry.fromUid === who.uid) return { entryId: ref.id, idempotent: true };
    const refusal = cashCore.handoverCancelRefusal({ actor: who, entry });
    if (refusal) throw httpError(!entry ? 404 : entry.fromUid !== who.uid ? 403 : 409, refusal);
    transaction.set(ref, { status: "void", voidedAt: nowIso, voidedBy: actorSnapshot(actor), voidReason: "Andja võttis üleandmise tagasi" }, { merge: true });
    transaction.create(db.collection("financialAudit").doc(`cashbox_void_${ref.id}`.slice(0, 150)), {
      entityType: "cash", entityId: ref.id, action: "cash.handover_cancelled", amountCents: entry.amountCents, amount: centsToAmount(entry.amountCents),
      fromUid: entry.fromUid, toUid: entry.toUid, actor: actorSnapshot(actor), reason: "Andja võttis üleandmise tagasi", createdAt: nowIso,
    });
    return { entryId: ref.id, idempotent: false };
  });
}

// Kassa → „Kassa vastuvõtjad” (admin): read or save who can receive teachers' cash
// „Hinnakiri” (owner 2026-12-13, price-list-core.js): the school's hourly rates and the multi-course discount, one
// document accountingSettings/priceList. Read by the administrator and the bookkeeper; saved only by an administrator
// (`save`: { validFrom, rates, multiCourse }) with a financialAudit line. A new start date keeps the list it replaces
// in `history`. No stored document = the owner's decided values (DEFAULT_PRICE_LIST).
async function priceListSettings({ actor, save = null }) {
  const ref = db.collection(priceListCore.PRICE_LIST_COLLECTION).doc(priceListCore.PRICE_LIST_ID);
  if (save) {
    const checked = priceListCore.validatePriceList(save);
    if (!checked.valid) throw httpError(400, Object.values(checked.errors)[0]);
    const nowIso = new Date().toISOString();
    await db.runTransaction(async (transaction) => {
      const before = await transaction.get(ref);
      const next = priceListCore.nextPriceListDoc(before.exists ? before.data() : null, checked.list);
      transaction.set(ref, { ...next, updatedAt: nowIso, updatedBy: actorSnapshot(actor) });
      transaction.create(db.collection("financialAudit").doc(), {
        entityType: "priceList", entityId: priceListCore.PRICE_LIST_ID, action: "price_list.updated",
        next: checked.list, previous: before.exists ? { validFrom: before.data().validFrom || "", rates: before.data().rates || null, multiCourse: before.data().multiCourse || null } : null,
        actor: actorSnapshot(actor), reason: "Hinnakiri muudetud", createdAt: nowIso,
      });
    });
  }
  const snap = await ref.get();
  const data = snap.exists ? snap.data() : null;
  return { priceList: priceListCore.normalizePriceList(data), saved: snap.exists, updatedAt: data ? data.updatedAt || "" : "", updatedByName: data && data.updatedBy ? data.updatedBy.name || "" : "" };
}

async function cashReceiverSettings({ actor, save = null }) {
  const ref = db.collection("cashSettings").doc("receivers");
  const everyone = await cashPeopleAll();
  if (save) {
    let uids;
    try {
      uids = cashCore.cleanReceiverUids(save.uids, everyone);
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    const nowIso = new Date().toISOString();
    const before = await ref.get();
    await ref.set({ uids, updatedAt: nowIso, updatedBy: actorSnapshot(actor) });
    await db.collection("financialAudit").add({
      entityType: "cash", entityId: "receivers", action: "cash.receivers_updated", uids, previousUids: before.exists ? before.data().uids || [] : null,
      actor: actorSnapshot(actor), reason: "Kassa vastuvõtjad muudetud", createdAt: nowIso,
    });
  }
  const snap = await ref.get();
  return {
    receivers: cashCore.cashReceivers({ settings: snap.exists ? snap.data() : null, people: everyone }),
    saved: snap.exists,
    people: everyone.filter(person => person.active).map(({ uid, name, isAdmin }) => ({ uid, name, isAdmin })).sort((left, right) => left.name.localeCompare(right.name, "et")),
  };
}

async function recordCashReceipt({ actor, values = {}, requestId }) {
  const id = cleanRequestId(requestId);
  const who = cashActor(actor);
  // owner 2026-11-11: Kassa is the admin's; a teacher's cash comes only from „Toimus · makstud sularahas” on a lesson
  if (!who.isAdmin) throw httpError(403, "Kassasse kirjutab ainult administraator.");
  const ref = db.collection("cashLedger").doc(id);
  const nowIso = new Date().toISOString();
  return db.runTransaction(async transaction => {
    const existing = await transaction.get(ref);
    if (existing.exists) return { entry: { id, ...existing.data() }, idempotent: true };
    const studentId = String(values.studentId || "").trim();
    if (!studentId) throw httpError(400, "Vali õpilane.");
    const studentSnap = await transaction.get(db.collection("students").doc(studentId));
    const holderUid = who.isAdmin && values.holderUid ? String(values.holderUid) : who.uid;
    const holderSnap = await transaction.get(db.collection("users").doc(holderUid));
    if (!holderSnap.exists) throw httpError(404, "Raha saaja kontot ei leitud.");
    const holder = { uid: holderUid, name: holderSnap.data().displayName || holderSnap.data().email || "" };
    const entry = cashCore.receiptEntry({ actor: who, isAdmin: who.isAdmin, values, studentId, student: studentSnap.exists ? studentSnap.data() : null, holder, nowIso });
    transaction.create(ref, { ...entry, requestId: id });
    transaction.create(db.collection("financialAudit").doc(`cashbox_${id}`), {
      entityType: "cash", entityId: id, action: "cash.receipt", amountCents: entry.amountCents, amount: centsToAmount(entry.amountCents),
      studentId, holderUid: holder.uid, actor: actorSnapshot(actor), reason: entry.note || "Sularaha vastu võetud", createdAt: nowIso, requestId: id,
    });
    return { entry: { id, ...entry }, idempotent: false };
  });
}

// „Sain sularaha” in „Minu kassa” (owner 2026-11-26; cash-core.js teacherReceiptEntry): any staff member records cash
// they got from their own student (an admin: any student) or another payer — create, edit or cancel (void). The entry
// is off the books (never linked to an invoice) and does not touch the lesson balance or the next invoice.
//   create: { action: "create", requestId, studentId | payerName, amount, receivedAt, purpose, lessons, note }
//   edit:   { action: "edit", entryId, ...the fields that change }      void: { action: "void", entryId, reason }
async function teacherCashReceipt({ actor, values = {} }) {
  const who = cashActor(actor);
  const action = String(values.action || "create");
  const nowIso = new Date().toISOString();
  const studentIdOf = (value) => String(value || "").trim() || null;
  if (action === "create") {
    const id = cleanRequestId(values.requestId);
    const ref = db.collection("cashLedger").doc(id);
    return db.runTransaction(async transaction => {
      const existing = await transaction.get(ref);
      if (existing.exists) {
        if (existing.data().createdBy?.uid !== who.uid) throw httpError(409, "Kirje on juba olemas.");
        return { entry: cashCore.withOffBooks({ id, ...existing.data() }), idempotent: true };
      }
      const studentId = studentIdOf(values.studentId);
      const studentSnap = studentId ? await transaction.get(db.collection("students").doc(studentId)) : null;
      const entry = cashCore.teacherReceiptEntry({ actor: who, isAdmin: who.isAdmin, values, studentId, student: studentSnap?.exists ? studentSnap.data() : null, nowIso });
      transaction.create(ref, { ...entry, requestId: id });
      transaction.create(db.collection("financialAudit").doc(`cashbox_${id}`), {
        entityType: "cash", entityId: id, action: "cash.teacher_receipt", amountCents: entry.amountCents, amount: centsToAmount(entry.amountCents),
        studentId: entry.studentId, payerName: entry.payerName, holderUid: entry.holderUid, purpose: entry.purpose, lessons: entry.lessons,
        actor: actorSnapshot(actor), reason: entry.note || "Sularaha vastu võetud (Minu kassa)", createdAt: nowIso, requestId: id,
      });
      return { entry: cashCore.withOffBooks({ id, ...entry }), idempotent: false };
    });
  }
  if (action !== "edit" && action !== "void") throw httpError(400, "Tundmatu toiming.");
  const ref = db.collection("cashLedger").doc(String(values.entryId || "x"));
  return db.runTransaction(async transaction => {
    const snap = await transaction.get(ref);
    if (!snap.exists) throw httpError(404, "Kirjet ei leitud.");
    const entry = snap.data();
    if (action === "void" && entry.status === "void" && entry.source === "teacher") return { entryId: ref.id, idempotent: true };
    // how much of it is still with the holder (pending and confirmed hand-overs take it), and a pending hand-over naming it
    const own = entry.holderUid ? await readOwnCash(String(entry.holderUid), transaction) : [];
    const position = cashCore.cashPosition(own, String(entry.holderUid || ""));
    const inPendingHandover = own.some(item => item.type === "handover" && item.status === "pending" && (item.items || []).some(line => line && line.id === ref.id));
    const refusal = cashCore.teacherReceiptChangeRefusal({ actor: who, isAdmin: who.isAdmin, entry, remainingCents: position.remaining[ref.id], inPendingHandover });
    if (refusal) throw httpError(refusal === "Kirjet ei leitud." ? 404 : refusal === "See ei ole sinu kirje." ? 403 : 409, refusal);
    if (action === "void") {
      const reason = cleanText(values.reason) || "Kirje tühistatud";
      transaction.set(ref, { status: "void", voidedAt: nowIso, voidedBy: actorSnapshot(actor), voidReason: reason }, { merge: true });
      const round = Number(entry.revision) > 1 ? `_r${Number(entry.revision)}` : "";
      transaction.create(db.collection("financialAudit").doc(`cashbox_void_${ref.id}${round}`.slice(0, 150)), {
        entityType: "cash", entityId: ref.id, action: "cash.voided", amountCents: entry.amountCents, amount: centsToAmount(entry.amountCents),
        source: "teacher", previous: { status: entry.status }, actor: actorSnapshot(actor), reason, createdAt: nowIso,
      });
      return { entryId: ref.id, idempotent: false };
    }
    const hasStudent = Object.prototype.hasOwnProperty.call(values, "studentId");
    const studentId = hasStudent ? studentIdOf(values.studentId) : undefined;
    const studentSnap = studentId && studentId !== (entry.studentId || null) ? await transaction.get(db.collection("students").doc(studentId)) : null;
    const change = cashCore.teacherReceiptEditPatch({ actor: who, isAdmin: who.isAdmin, entry, values, studentId, student: studentSnap?.exists ? studentSnap.data() : null, nowIso });
    if (!change) return { entry: cashCore.withOffBooks({ id: ref.id, ...entry }), idempotent: true };
    transaction.set(ref, change.patch, { merge: true });
    // the old values stay in the audit trail (financialAudit is append-only)
    transaction.create(db.collection("financialAudit").doc(), {
      entityType: "cash", entityId: ref.id, action: "cash.teacher_receipt_edited", amountCents: change.patch.amountCents ?? entry.amountCents,
      amount: centsToAmount(change.patch.amountCents ?? entry.amountCents), previous: change.previous,
      next: Object.fromEntries(Object.keys(change.previous).map(field => [field, change.patch[field]])), revision: change.patch.revision,
      actor: actorSnapshot(actor), reason: cleanText(values.reason) || "Kirje parandatud", createdAt: nowIso,
    });
    return { entry: cashCore.withOffBooks({ id: ref.id, ...entry, ...change.patch }), idempotent: false };
  });
}

async function recordCashHandover({ actor, values = {}, requestId }) {
  const id = cleanRequestId(requestId);
  const who = cashActor(actor);
  // owner 2026-11-11: the admin records hand-overs („Sain kätte” in Kassa); teachers do not see Kassa
  if (!who.isAdmin) throw httpError(403, "Kassasse kirjutab ainult administraator.");
  const ref = db.collection("cashLedger").doc(id);
  const nowIso = new Date().toISOString();
  return db.runTransaction(async transaction => {
    const existing = await transaction.get(ref);
    if (existing.exists) return { entry: { id, ...existing.data() }, idempotent: true };
    const fromUid = who.isAdmin && values.fromUid ? String(values.fromUid) : who.uid;
    const toUid = String(values.toUid || "");
    if (!toUid) throw httpError(400, "Vali, kellele raha anned.");
    const [ledgerSnap, fromSnap, toSnap] = await Promise.all([
      transaction.get(db.collection("cashLedger")),
      transaction.get(db.collection("users").doc(fromUid)),
      transaction.get(db.collection("users").doc(toUid)),
    ]);
    if (!fromSnap.exists || !toSnap.exists) throw httpError(404, "Kontot ei leitud.");
    const toProfile = toSnap.data();
    if (isDisabledProfile(toProfile) || ![...collectTrustedRoles(toProfile, { roles: toProfile.roles })].some(role => STAFF_ROLES.has(role))) {
      throw httpError(409, "Raha saab anda ainult koolitöötajale.");
    }
    // what the person can still give: their cash minus hand-overs waiting for a receiver („Minu kassa”, 2026-11-11)
    const position = cashCore.cashPosition(ledgerSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })), fromUid);
    const entry = cashCore.handoverEntry({
      actor: who, isAdmin: who.isAdmin, values, nowIso,
      from: { uid: fromUid, name: fromSnap.data().displayName || fromSnap.data().email || "" },
      to: { uid: toUid, name: toProfile.displayName || toProfile.email || "" },
      balanceCents: position.availableCents,
    });
    transaction.create(ref, { ...entry, requestId: id });
    transaction.create(db.collection("financialAudit").doc(`cashbox_${id}`), {
      entityType: "cash", entityId: id, action: "cash.handover", amountCents: entry.amountCents, amount: centsToAmount(entry.amountCents),
      fromUid, toUid, actor: actorSnapshot(actor), reason: entry.note || "Sularaha üle antud", createdAt: nowIso, requestId: id,
    });
    return { entry: { id, ...entry }, idempotent: false };
  });
}

// „Maksin välja” (owner 2026-12-14; cash-core.js payoutEntry): cash that left the box for good — a salary, a
// purchase, rent, other. An admin only; the payer (default: the actor) cannot pay out more than they can still give.
// Voided like any entry (/cash/void → status "void"). No invoice, lesson or student is touched.
async function recordCashPayout({ actor, values = {}, requestId }) {
  const id = cleanRequestId(requestId);
  const who = cashActor(actor);
  if (!who.isAdmin) throw httpError(403, "Väljamakse märgib ainult administraator.");
  const ref = db.collection("cashLedger").doc(id);
  const nowIso = new Date().toISOString();
  return db.runTransaction(async transaction => {
    const existing = await transaction.get(ref);
    if (existing.exists) {
      if (existing.data().type !== "payout") throw httpError(409, "Kirje on juba olemas.");
      return { entry: cashCore.withOffBooks({ id, ...existing.data() }), idempotent: true };
    }
    const fromUid = values.fromUid ? String(values.fromUid) : who.uid;
    const toUid = String(values.toUid || "").trim();
    const [own, fromSnap, toSnap] = await Promise.all([
      readOwnCash(fromUid, transaction),
      transaction.get(db.collection("users").doc(fromUid)),
      toUid ? transaction.get(db.collection("users").doc(toUid)) : null,
    ]);
    if (!fromSnap.exists) throw httpError(404, "Maksja kontot ei leitud.");
    if (toUid && !toSnap.exists) throw httpError(404, "Saaja kontot ei leitud.");
    let entry;
    try {
      entry = cashCore.payoutEntry({
        actor: who, isAdmin: who.isAdmin, values, nowIso,
        from: { uid: fromUid, name: fromSnap.data().displayName || fromSnap.data().email || "" },
        to: toUid ? { uid: toUid, name: toSnap.data().displayName || toSnap.data().email || "" } : null,
        availableCents: cashCore.cashPosition(own, fromUid).availableCents,
      });
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    transaction.create(ref, { ...entry, requestId: id });
    transaction.create(db.collection("financialAudit").doc(`cashbox_${id}`), {
      entityType: "cash", entityId: id, action: "cash.payout", amountCents: entry.amountCents, amount: centsToAmount(entry.amountCents),
      fromUid: entry.fromUid, toUid: entry.toUid, toName: entry.toName, category: entry.category, forMonth: entry.forMonth,
      actor: actorSnapshot(actor), reason: entry.note || "Sularaha välja makstud", createdAt: nowIso, requestId: id,
    });
    return { entry: cashCore.withOffBooks({ id, ...entry }), idempotent: false };
  });
}

async function allocateCashReceipt({ actor, receiptId, invoiceId }) {
  const ref = db.collection("cashLedger").doc(String(receiptId || ""));
  const snap = await ref.get();
  if (!snap.exists || snap.data().type !== "receipt") throw httpError(404, "Sularaha kirjet ei leitud.");
  const receipt = snap.data();
  if (receipt.status === "void") throw httpError(409, "Kirje on tühistatud.");
  // owner 2026-11-10: cash a teacher took for a lesson does not go to the accountant — it never becomes an invoice payment
  // owner 2026-11-26: the same for cash a teacher recorded in „Minu kassa” — cash-core OFF_BOOKS_SOURCES is the one list
  if (cashCore.isOffBooks(receipt)) throw httpError(409, "Õpetaja saadud sularaha ei seota arvega (see ei lähe raamatupidamisse).");
  if (receipt.status === "allocated" && receipt.invoiceId !== String(invoiceId || "")) throw httpError(409, "Raha on juba teise arvega seotud.");
  const result = await recordInvoicePayment({
    actor, invoiceId, amount: centsToAmount(receipt.amountCents), paidAt: receipt.receivedAt, method: "cash", reference: "Sularaha",
    note: `Sularaha: ${receipt.holderName || ""}${receipt.note ? ` · ${receipt.note}` : ""}`, requestId: `cashalloc_${ref.id}`.slice(0, 120),
    cash: { receiptId: ref.id, holderUid: receipt.holderUid, holderName: receipt.holderName }, entryGuards: false,
  });
  await ref.set({ status: "allocated", invoiceId: String(invoiceId), paymentId: result.payment.id, allocatedAt: new Date().toISOString(), allocatedBy: actorSnapshot(actor) }, { merge: true });
  return { ...result, receiptId: ref.id };
}

async function voidCashEntry({ actor, entryId, reason }) {
  const cleanReason = cleanText(reason);
  if (!cleanReason) throw httpError(400, "Kirjuta põhjus.");
  const ref = db.collection("cashLedger").doc(String(entryId || ""));
  const nowIso = new Date().toISOString();
  return db.runTransaction(async transaction => {
    const snap = await transaction.get(ref);
    if (!snap.exists) throw httpError(404, "Kirjet ei leitud.");
    const entry = snap.data();
    if (entry.status === "void") return { entryId: ref.id, idempotent: true };
    if (entry.type === "receipt" && entry.status === "allocated") throw httpError(409, "Raha on arvega seotud: tühista kõigepealt makse.");
    // „Minu kassa”: a receipt inside a hand-over that waits for „Sain kätte” — that hand-over is voided first
    const pendingSnap = entry.type === "receipt" && entry.holderUid
      ? await transaction.get(db.collection("cashLedger").where("fromUid", "==", entry.holderUid).where("status", "==", "pending"))
      : null;
    if (pendingSnap && pendingSnap.docs.some(doc => (doc.data().items || []).some(item => item && item.id === ref.id))) {
      throw httpError(409, "See raha on üleandmises, mis ootab kinnitust. Tühista enne see üleandmine.");
    }
    // a lesson's cash mark voided by the admin: the lesson is billable again
    const lessonSnap = entry.source === "lesson" && entry.lessonId ? await transaction.get(db.collection("lessons").doc(String(entry.lessonId))) : null;
    transaction.set(ref, { status: "void", voidedAt: nowIso, voidedBy: actorSnapshot(actor), voidReason: cleanReason }, { merge: true });
    if (lessonSnap?.exists && lessonSnap.data().cashPaid?.receiptId === ref.id) transaction.update(lessonSnap.ref, { cashPaid: FieldValue.delete() });
    // a lesson's cash mark keeps its id when it is marked again after a void: each round has its own audit line
    const round = Number(entry.revision) > 1 ? `_r${Number(entry.revision)}` : "";
    transaction.create(db.collection("financialAudit").doc(`cashbox_void_${ref.id}${round}`.slice(0, 150)), {
      entityType: "cash", entityId: ref.id, action: "cash.voided", amountCents: entry.amountCents, amount: centsToAmount(entry.amountCents),
      actor: actorSnapshot(actor), reason: cleanReason, createdAt: nowIso,
    });
    return { entryId: ref.id, idempotent: false };
  });
}

// ---- „Makstud sularahas” on a lesson (owner 2026-11-10; cash-core.js lessonCashEntry, docs/ACCOUNTING.md „Sularaha”) ----
// The teacher's lesson marking offers „Makstud sularahas”: one cash-box receipt per lesson, held by the teacher until
// the admin presses „Sain kätte” (a handover). It is never linked to an invoice, so the accountant never sees it.
const liveAutoMarkCore = require("./live-auto-mark-core");

function lessonCashKey(values = {}) {
  const scheduleId = String(values.scheduleId || "").trim();
  const studentId = String(values.studentId || "").trim();
  const occurrenceDate = String(values.occurrenceDate || "").trim();
  if (!scheduleId || !studentId || !/^\d{4}-\d{2}-\d{2}$/.test(occurrenceDate) || scheduleId.includes("/") || studentId.includes("/")) throw httpError(400, "Tunni seos on vigane.");
  const lessonId = liveAutoMarkCore.lessonDocumentId(scheduleId, occurrenceDate, studentId);
  return { scheduleId, studentId, occurrenceDate, lessonId, receiptId: cashCore.lessonCashId(lessonId) };
}

// everything the checks need, read inside a transaction (all reads first)
async function readLessonCashContext(transaction, key) {
  const [entrySnap, lessonSnap, studentSnap, receiptSnap, issuerSnap, fieSnap, planSnap] = await Promise.all([
    transaction.get(db.collection("schedule").doc(key.scheduleId)),
    transaction.get(db.collection("lessons").doc(key.lessonId)),
    transaction.get(db.collection("students").doc(key.studentId)),
    transaction.get(db.collection("cashLedger").doc(key.receiptId)),
    transaction.get(db.collection("studentInvoiceIssuers").doc(key.studentId)),
    transaction.get(db.collection("invoiceIssuers").doc(issuerCore.FIE_SETTINGS_ID)),
    transaction.get(db.collection("studentRevenuePlans").doc(key.studentId)),
  ]);
  const entry = entrySnap.exists ? entrySnap.data() : null;
  const lesson = lessonSnap.exists ? lessonSnap.data() : null;
  const student = studentSnap.exists ? studentSnap.data() : null;
  // Hinnakiri 2027: the cash price of a lesson is the plan in force on the lesson's own day („Kehtib alates”)
  const plan = planSnap.exists ? priceListCore.planAt(planSnap.data(), String(key.occurrenceDate || (lesson && lesson.date) || "").slice(0, 10)) : null;
  const teacherUid = cashCore.lessonTeacherUid({ entry: entry || {}, lesson });
  // FIE only when the card bills through the owner's FIE and the owner taught this lesson (invoice-issuer.js lessonLine)
  const fieOwner = fieSnap.exists ? String(fieSnap.data().ownerUid || "") : "";
  const issuer = issuerSnap.exists && issuerSnap.data().issuer === "fie" && fieOwner && teacherUid === fieOwner ? "fie" : "company";
  // the lesson's subject as the card bills it, and its price for the lesson's length (the cash amount, owner 2026-11-11)
  const subject = entry ? lessonSubject({ subject: (lesson && lesson.subject) || entry.subject, teacherUid, teacher: (lesson && lesson.teacher) || entry.teacher }, student || {}) : "";
  const minutes = Number((lesson && lesson.duration) || (entry && entry.duration)) || 0;
  return {
    entry, lesson, teacherUid, issuer, student, plan, subject,
    // a group lesson (groupId on the lesson record) at the subject's group price (2026-11-18, direction-format-core)
    priceCents: cashCore.lessonCashPriceCents(plan, subject, minutes, lessonFormat(lesson || entry || {})),
    priceFallback: cashCore.directionCashPrice(plan || {}, subject, lessonFormat(lesson || entry || {})).fallback,
    occurs: entry ? liveAutoMarkCore.occursOn(entry, key.occurrenceDate) : false,
    receipt: receiptSnap.exists ? { id: receiptSnap.id, ...receiptSnap.data() } : null,
  };
}

// „Makstud sularahas” dialog: the default amount (the card's lesson price for the lesson's subject, scaled to the
// lesson's length) and the current mark. Only the lesson's own teacher (or an admin) gets the price.
async function lessonCashInfo({ actor, values = {} }) {
  const who = cashActor(actor);
  const key = lessonCashKey(values);
  const context = await db.runTransaction(transaction => readLessonCashContext(transaction, key));
  if (!context.entry) throw httpError(404, "Tundi ei leitud.");
  if (!who.isAdmin && context.teacherUid !== who.uid) throw httpError(403, "See ei ole sinu tund.");
  const receipt = context.receipt && context.receipt.status !== "void" ? context.receipt : null;
  return {
    lessonId: key.lessonId,
    priceCents: context.priceCents,
    // a group lesson without a group price is priced at the individual price: the admin is told (2026-11-18)
    ...(who.isAdmin && context.priceFallback ? { groupPriceMissing: true } : {}),
    subject: context.subject,
    paysCash: cashCore.paysCashFor(context.plan || {}, context.subject),
    fie: context.issuer === "fie",
    mark: receipt ? { id: receipt.id, amountCents: receipt.amountCents, status: receipt.status, receivedAt: receipt.receivedAt, note: receipt.note || "", holderName: receipt.holderName || "" } : null,
  };
}

async function recordLessonCash({ actor, values = {} }) {
  const who = cashActor(actor);
  const key = lessonCashKey(values);
  const ref = db.collection("cashLedger").doc(key.receiptId);
  const nowIso = new Date().toISOString();
  return db.runTransaction(async transaction => {
    const context = await readLessonCashContext(transaction, key);
    const holderSnap = await transaction.get(db.collection("users").doc(who.uid));
    if (context.receipt && context.receipt.status !== "void") {
      if (context.receipt.createdBy?.uid !== who.uid && !who.isAdmin) throw httpError(409, "Selle tunni sularaha on juba märgitud.");
      return { entry: context.receipt, idempotent: true };
    }
    // the lesson leaves the monthly invoice (its flag): never in a closed period; an invoice of that month already made
    // is not edited, the receipt names it („makstud sularahas pärast arvet”)
    await assertFinancialDateOpen(transaction, key.occurrenceDate);
    const [ownInvoices, sharedInvoices] = await Promise.all([
      transaction.get(db.collection("invoices").where("studentId", "==", key.studentId)),
      transaction.get(db.collection("invoices").where("studentIds", "array-contains", key.studentId)),
    ]);
    const invoicedBefore = cashCore.invoicesCoveringLesson([...ownInvoices.docs, ...sharedInvoices.docs].map(doc => ({ id: doc.id, ...doc.data() })), key);
    const holder = { uid: who.uid, name: (holderSnap.exists && (holderSnap.data().displayName || holderSnap.data().email)) || who.name };
    const entry = cashCore.lessonCashEntry({
      actor: who, isAdmin: who.isAdmin, values: { ...values, scheduleId: key.scheduleId, occurrenceDate: key.occurrenceDate },
      entry: context.entry, occurs: context.occurs, lesson: context.lesson, lessonId: key.lessonId, studentId: key.studentId,
      student: context.student, issuer: context.issuer, holder, invoicedBefore, nowIso,
      // owner 2026-11-11: always the card's price for this subject and length — a typed amount is ignored; the admin
      // corrects it in Kassa (/cash/lesson/amount)
      amountCents: context.priceCents,
    });
    // marked again after a void: same id, next round (the void stays in financialAudit)
    const revision = context.receipt ? (Number(context.receipt.revision) || 1) + 1 : 1;
    transaction.set(ref, { ...entry, revision, requestId: ref.id });
    // the flag monthly billing reads (crm-v2 finance/monthlyBilling.js isChargeable); clients cannot write it (rules)
    transaction.set(db.collection("lessons").doc(key.lessonId), { cashPaid: cashCore.lessonCashFlag(ref.id, entry, nowIso) }, { merge: true });
    transaction.create(db.collection("financialAudit").doc(`cashbox_${ref.id}${revision > 1 ? `_r${revision}` : ""}`.slice(0, 150)), {
      entityType: "cash", entityId: ref.id, action: "cash.lesson_receipt", amountCents: entry.amountCents, amount: centsToAmount(entry.amountCents),
      studentId: key.studentId, lessonId: key.lessonId, holderUid: holder.uid, actor: actorSnapshot(actor),
      reason: entry.note || "Tund makstud sularahas", createdAt: nowIso, requestId: ref.id,
    });
    transaction.create(db.collection("activityLog").doc(), {
      type: "lesson.cash_paid", label: `${entry.studentName || "Õpilane"}: tund makstud sularahas`, studentId: key.studentId, studentName: entry.studentName,
      byUid: who.uid, byName: who.name, createdAt: nowIso, date: key.occurrenceDate, meta: { lessonId: key.lessonId, scheduleId: key.scheduleId, receiptId: ref.id },
    });
    return { entry: { id: ref.id, ...entry, revision }, idempotent: false };
  });
}

async function undoLessonCash({ actor, values = {} }) {
  const who = cashActor(actor);
  const key = lessonCashKey(values);
  const ref = db.collection("cashLedger").doc(key.receiptId);
  const nowIso = new Date().toISOString();
  return db.runTransaction(async transaction => {
    const [snap, ledgerSnap, lessonSnap] = await Promise.all([transaction.get(ref), transaction.get(db.collection("cashLedger")), transaction.get(db.collection("lessons").doc(key.lessonId))]);
    if (!snap.exists) throw httpError(404, "Märget ei leitud.");
    const entry = snap.data();
    if (entry.status === "void") return { entryId: ref.id, idempotent: true };
    // „Minu kassa” (2026-11-11): the teacher undoes only while none of it is in a hand-over (pending or confirmed)
    const position = cashCore.cashPosition(ledgerSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })), entry.holderUid);
    const refusal = cashCore.lessonCashUndoRefusal({ actor: who, isAdmin: who.isAdmin, entry, balanceCents: position.availableCents, remainingCents: position.remaining[ref.id] || 0, nowIso });
    if (refusal) throw httpError(refusal === "Märget ei leitud." ? 404 : 409, refusal);
    const reason = cleanText(values.reason) || "Õpetaja võttis märke tagasi";
    transaction.set(ref, { status: "void", voidedAt: nowIso, voidedBy: actorSnapshot(actor), voidReason: reason }, { merge: true });
    // the lesson is billable again
    if (lessonSnap.exists && lessonSnap.data().cashPaid?.receiptId === ref.id) transaction.update(lessonSnap.ref, { cashPaid: FieldValue.delete() });
    const round = Number(entry.revision) > 1 ? `_r${Number(entry.revision)}` : "";
    transaction.create(db.collection("financialAudit").doc(`cashbox_void_${ref.id}${round}`.slice(0, 150)), {
      entityType: "cash", entityId: ref.id, action: "cash.voided", amountCents: entry.amountCents, amount: centsToAmount(entry.amountCents),
      lessonId: key.lessonId, actor: actorSnapshot(actor), reason, createdAt: nowIso,
    });
    return { entryId: ref.id, idempotent: false };
  });
}

// a teacher's own lesson-cash marks for the marking screens (lessonId → mark), no amounts of anyone else
async function lessonCashMine({ actor }) {
  const who = cashActor(actor);
  const nowIso = new Date().toISOString();
  const snap = await db.collection("cashLedger").get();
  const all = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  const position = cashCore.cashPosition(all, who.uid);
  return {
    marks: cashCore.lessonCashMarks(cashCore.visibleEntries(all, who), { uid: who.uid, isAdmin: who.isAdmin, balanceCents: position.availableCents, remaining: position.remaining, nowIso }),
    payers: await lessonCashPayers(who),
  };
}

// „Maksab sularahas” cards (owner 2026-11-11) the actor marks lessons for: studentId → { all, subjects, mainSubject,
// main, prices } (cash-core lessonCashPayer). A teacher gets only the cards they teach (the price of their own students'
// lessons, which the lesson's own cash mark shows anyway); an admin every card.
async function lessonCashPayers(who) {
  const plansSnap = await db.collection("studentRevenuePlans").select("cashSubjects", "lessonPriceCents", "lessonMinutes", "subjectPrices", "validFrom", "priceHistory").get();
  const plans = plansSnap.docs.filter(doc => cashCore.cashSubjectsOf(doc.data().cashSubjects).length);
  if (!plans.length) return {};
  const cards = await db.getAll(...plans.map(doc => db.collection("students").doc(doc.id)));
  const out = {};
  plans.forEach((doc, index) => {
    const card = cards[index].exists ? cards[index].data() : null;
    if (!card || card.active === false || card.mergedInto) return;
    if (!who.isAdmin && !cashCore.studentTeacherUids(card).includes(who.uid)) return;
    // the price shown on the teacher's button: the plan in force today (a plan starting later is not shown yet)
    const payer = cashCore.lessonCashPayer(priceListCore.planAt(doc.data(), appToday(new Date().toISOString())), mainSubject(card));
    if (payer) out[doc.id] = payer;
  });
  return out;
}

// Kassa (admin): the amount of a lesson's cash mark is corrected — the receipt and the lesson's flag change together,
// with an audit line. Only an open receipt (not voided, never linked to an invoice: lesson cash never is).
async function correctLessonCashAmount({ actor, values = {} }) {
  const who = cashActor(actor);
  if (!who.isAdmin) throw httpError(403, "Summat parandab ainult administraator.");
  const ref = db.collection("cashLedger").doc(String(values.entryId || ""));
  let amountCents;
  try {
    amountCents = cashCore.amountToCents(values.amount);
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  const reason = cleanText(values.reason) || "Summa parandatud";
  const nowIso = new Date().toISOString();
  return db.runTransaction(async transaction => {
    const snap = await transaction.get(ref);
    if (!snap.exists || snap.data().source !== "lesson") throw httpError(404, "Tunni sularaha kirjet ei leitud.");
    const entry = snap.data();
    if (entry.status !== "open") throw httpError(409, "Kirje on tühistatud — märgi tund uuesti.");
    const lessonSnap = entry.lessonId ? await transaction.get(db.collection("lessons").doc(String(entry.lessonId))) : null;
    if (amountCents === entry.amountCents) return { entryId: ref.id, amountCents, idempotent: true };
    transaction.set(ref, { amountCents, amountCorrectedAt: nowIso, amountCorrectedBy: actorSnapshot(actor), previousAmountCents: entry.amountCents }, { merge: true });
    if (lessonSnap?.exists && lessonSnap.data().cashPaid?.receiptId === ref.id) transaction.update(lessonSnap.ref, { "cashPaid.amountCents": amountCents });
    transaction.create(db.collection("financialAudit").doc(), {
      entityType: "cash", entityId: ref.id, action: "cash.amount_corrected", amountCents, amount: centsToAmount(amountCents),
      previousAmountCents: entry.amountCents, lessonId: entry.lessonId || "", actor: actorSnapshot(actor), reason, createdAt: nowIso,
    });
    return { entryId: ref.id, amountCents, idempotent: false };
  });
}

// ---- „Arve väljastaja” settings (owner only; docs/ACCOUNTING.md „FIE arved”) ----
// invoiceIssuers/fie { name, iban, ownerUid } — the owner's FIE: only the name and the account (owner 2026-11-09);
// studentInvoiceIssuers/<card> { issuer: "company" | "fie" } — the card's default (absent = company).
async function fieSettings({ actor, save = null }) {
  const ref = db.collection("invoiceIssuers").doc(issuerCore.FIE_SETTINGS_ID);
  if (save) {
    let clean;
    try {
      clean = issuerCore.cleanFieSettings(save);
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    const nowIso = new Date().toISOString();
    const actorData = actorSnapshot(actor);
    await db.runTransaction(async transaction => {
      const before = await transaction.get(ref);
      transaction.set(ref, { ...clean, ownerUid: actor.decoded.uid, updatedAt: nowIso, updatedBy: actorData });
      transaction.create(db.collection("fieAudit").doc(), {
        entityType: "invoiceIssuer", entityId: "fie", action: "fie.settings_saved",
        before: before.exists ? { name: before.data().name || "", iban: before.data().iban || "" } : null,
        after: clean, actor: actorData, createdAt: nowIso,
      });
    });
  }
  const [snap, cards] = await Promise.all([ref.get(), db.collection("studentInvoiceIssuers").get()]);
  const settings = snap.exists ? snap.data() : {};
  return {
    settings: { name: String(settings.name || ""), iban: String(settings.iban || ""), updatedAt: String(settings.updatedAt || "") },
    ready: issuerCore.fieReady(settings),
    prefix: issuerCore.FIE_PREFIX,
    students: cards.docs.map(doc => ({ studentId: doc.id, issuer: doc.data().issuer === "fie" ? "fie" : "company" })),
  };
}

async function setStudentInvoiceIssuer({ actor, studentId, issuer }) {
  const cleanStudentId = cleanText(studentId, 180);
  if (!cleanStudentId) throw httpError(400, "studentId required");
  if (!issuerCore.ISSUERS.includes(issuer)) throw httpError(400, "Arve väljastaja peab olema company või fie.");
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const ref = db.collection("studentInvoiceIssuers").doc(cleanStudentId);
  return db.runTransaction(async transaction => {
    const [studentSnap, context, beforeSnap] = await Promise.all([
      transaction.get(db.collection("students").doc(cleanStudentId)),
      invoiceIssuer.readIssuerContext(transaction, db, []),
      transaction.get(ref),
    ]);
    if (!studentSnap.exists) throw httpError(404, "Student not found");
    if (issuer === "fie") {
      if (!context.ready) throw httpError(409, issuerCore.FIE_NOT_READY);
      const line = invoiceIssuer.subjectLine(context, studentSnap.data(), cleanStudentId, "");
      if (!line.ownerTeachesAny) throw httpError(409, "FIE on võimalik ainult õpilasele, keda õpetab omanik ise.");
    }
    const before = beforeSnap.exists && beforeSnap.data().issuer === "fie" ? "fie" : "company";
    transaction.set(ref, { issuer, updatedAt: nowIso, updatedByUid: actor.decoded.uid });
    transaction.create(db.collection("fieAudit").doc(), {
      entityType: "studentInvoiceIssuer", entityId: cleanStudentId, action: "fie.student_issuer_set",
      studentId: cleanStudentId, studentName: studentSnap.data().name || "", before, after: issuer, actor: actorData, createdAt: nowIso,
    });
    return { studentId: cleanStudentId, issuer };
  });
}

// an FIE invoice's payment (fiePayments, owner only): no bank line, advance or cash box behind it, so only the payment
// and the invoice's totals change; the audit stays owner-only (fieAudit)
async function voidFiePayment({ actor, paymentId, reason, requestId }) {
  if (!actorIsOwner(actor)) throw httpError(404, "Payment not found");
  const mutationId = cleanRequestId(requestId);
  const paymentRef = db.collection("fiePayments").doc(paymentId);
  const auditRef = db.collection("fieAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const existingAudit = await transaction.get(auditRef);
    if (existingAudit.exists) {
      if (existingAudit.data().action !== "payment.voided" || existingAudit.data().paymentId !== paymentId) throw httpError(409, "requestId already used for a different financial mutation");
      return { paymentId, idempotent: true };
    }
    const paymentSnap = await transaction.get(paymentRef);
    if (!paymentSnap.exists) throw httpError(404, "Payment not found");
    const payment = paymentSnap.data();
    if (payment.status === "voided") throw httpError(409, "Payment is already voided");
    const invoiceRef = db.collection("invoices").doc(String(payment.invoiceId || ""));
    const invoiceSnap = await transaction.get(invoiceRef);
    if (!invoiceSnap.exists) throw httpError(404, "Invoice not found");
    const invoice = invoiceSnap.data();
    const invoicePayments = await activeInvoicePayments(transaction, invoiceRef.id, "fie");
    await assertFinancialDateOpen(transaction, String(payment.paidAt || payment.createdAt || nowIso).slice(0, 10));
    const invoicePatch = invoiceFinancialPatch(invoice, invoicePayments.map(item => (item.id === paymentId ? { ...item, status: "voided" } : item)), nowIso);
    transaction.set(paymentRef, { status: "voided", voidedAt: nowIso, voidedBy: actorData, voidReason: reason, voidRequestId: mutationId }, { merge: true });
    transaction.set(invoiceRef, { ...invoicePatch, ...(invoicePatch.paidAt ? {} : { paidAt: FieldValue.delete() }) }, { merge: true });
    transaction.create(auditRef, {
      entityType: "payment", entityId: paymentId, paymentId, invoiceId: invoiceRef.id, invoiceNum: invoice.num || "",
      action: "payment.voided", amountCents: Number(payment.amountCents) || 0, actor: actorData, reason, createdAt: nowIso, requestId: mutationId,
    });
    return { payment: { id: paymentId, ...payment, status: "voided" }, invoice: { id: invoiceRef.id, ...invoice, ...invoicePatch }, idempotent: false };
  });
}

async function voidSinglePayment({ actor, paymentId, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanPaymentId = String(paymentId || "").trim();
  if (!cleanPaymentId) throw httpError(400, "paymentId required");
  const cleanReason = cleanText(reason);
  if (!cleanReason) throw httpError(400, "Reason required");
  if (!(await db.collection("payments").doc(cleanPaymentId).get()).exists
    && (await db.collection("fiePayments").doc(cleanPaymentId).get()).exists) {
    return voidFiePayment({ actor, paymentId: cleanPaymentId, reason: cleanReason, requestId: mutationId });
  }
  const paymentRef = db.collection("payments").doc(cleanPaymentId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const existingAudit = await transaction.get(auditRef);
    if (existingAudit.exists) {
      const existingData = existingAudit.data();
      if (
        !["payment.voided", "direct_lesson_payment.voided"].includes(existingData.action)
        || existingData.paymentId !== paymentRef.id
      ) {
        throw httpError(409, "requestId already used for a different financial mutation");
      }
      return { paymentId: paymentRef.id, idempotent: true };
    }
    const paymentSnap = await transaction.get(paymentRef);
    if (!paymentSnap.exists) throw httpError(404, "Payment not found");
    const payment = paymentSnap.data();
    if (payment.status === "voided") throw httpError(409, "Payment is already voided");
    const cashReceiptRef = payment.cashReceiptId ? db.collection("cashLedger").doc(String(payment.cashReceiptId)) : null;
    const cashReceiptSnap = cashReceiptRef ? await transaction.get(cashReceiptRef) : null;
    if (payment.kind === "direct_lesson") {
      const lessonRef = db.collection("lessons").doc(String(payment.lessonId || ""));
      const lessonSnap = await transaction.get(lessonRef);
      if (!lessonSnap.exists) throw httpError(404, "Directly paid lesson not found");
      const lesson = lessonSnap.data();
      if (String(lesson.directPaymentId || "") !== paymentRef.id) {
        throw httpError(409, "Lesson is linked to another direct payment");
      }
      const amountCents = paymentNetAmountCents(payment);
      if (amountCents <= 0) throw httpError(409, "Payment amount is invalid");
      let sourceCreditRef = null;
      let sourceCredit = null;
      let sourceCreditExists = false;
      let applicationRef = null;
      let application = null;
      let bankRef = null;
      let bankTransaction = null;
      if (payment.sourceCreditId) {
        sourceCreditRef = db.collection("payerCredits").doc(String(payment.sourceCreditId));
        applicationRef = payment.creditApplicationId
          ? db.collection("creditApplications").doc(String(payment.creditApplicationId))
          : null;
        const [creditSnap, applicationSnap] = await Promise.all([
          transaction.get(sourceCreditRef),
          applicationRef ? transaction.get(applicationRef) : Promise.resolve(null),
        ]);
        if (!creditSnap.exists) throw httpError(409, "Source payer credit not found");
        sourceCredit = creditSnap.data();
        sourceCreditExists = true;
        application = applicationSnap?.exists ? applicationSnap.data() : null;
      } else if (payment.bankTransactionId) {
        bankRef = db.collection("bankTransactions").doc(String(payment.bankTransactionId));
        sourceCreditRef = db.collection("payerCredits").doc(String(payment.bankTransactionId));
        const [bankSnap, creditSnap] = await Promise.all([
          transaction.get(bankRef),
          transaction.get(sourceCreditRef),
        ]);
        if (!bankSnap.exists) throw httpError(409, "Source bank transaction not found");
        bankTransaction = bankSnap.data();
        sourceCreditExists = creditSnap.exists;
        sourceCredit = creditSnap.exists ? creditSnap.data() : {
          payerKey: bankTransaction.payerKey || "",
          payerName: bankTransaction.payerName || payment.payerName || "",
          studentId: payment.studentId || bankTransaction.creditStudentId || "",
          studentName: payment.studentName || bankTransaction.creditStudentName || "",
          bankTransactionId: bankRef.id,
          originalAmountCents: amountCents,
          originalAmount: centsToAmount(amountCents),
          availableAmountCents: 0,
          availableAmount: 0,
          appliedAmountCents: 0,
          appliedAmount: 0,
          status: "open",
          createdAt: nowIso,
          createdBy: actorData,
        };
      }
      const restoredCreditPatch = sourceCreditRef && sourceCredit
        ? creditAfterRestoration(
          sourceCredit,
          amountCents,
          nowIso,
          { reverseApplication: Boolean(payment.sourceCreditId) },
        )
        : null;
      if (bankRef && restoredCreditPatch) {
        const originalAmountCents = sourceCreditExists
          ? (Number(sourceCredit.originalAmountCents) || 0) + amountCents
          : amountCents;
        restoredCreditPatch.originalAmountCents = originalAmountCents;
        restoredCreditPatch.originalAmount = centsToAmount(restoredCreditPatch.originalAmountCents);
      }
      await assertFinancialDateOpen(
        transaction,
        String(payment.paidAt || payment.createdAt || lesson.date || nowIso).slice(0, 10),
      );
      await assertFinancialDateOpen(transaction, lesson.date);
      transaction.set(paymentRef, {
        status: "voided",
        voidedAt: nowIso,
        voidedBy: actorData,
        voidReason: cleanReason,
        voidRequestId: mutationId,
      }, { merge: true });
      transaction.set(lessonRef, {
        billingStatus: "unbilled",
        directPaymentId: FieldValue.delete(),
        directPaymentAmountCents: FieldValue.delete(),
        directPaymentAmount: FieldValue.delete(),
        directPaidAt: FieldValue.delete(),
        bankTransactionId: FieldValue.delete(),
        sourceCreditId: FieldValue.delete(),
        financialUpdatedAt: nowIso,
      }, { merge: true });
      if (sourceCreditRef && sourceCredit && restoredCreditPatch) {
        transaction.set(sourceCreditRef, {
          ...sourceCredit,
          ...restoredCreditPatch,
        }, { merge: true });
      }
      if (applicationRef && application) {
        const remainingAmountCents = Math.max(0, (Number(application.amountCents) || 0) - amountCents);
        transaction.set(applicationRef, {
          amountCents: remainingAmountCents,
          amount: centsToAmount(remainingAmountCents),
          activePaymentCount: Math.max(
            0,
            (Number(application.activePaymentCount) || application.paymentIds?.length || 0) - 1,
          ),
          status: remainingAmountCents === 0 ? "voided" : "partially_voided",
          voidedPaymentIds: FieldValue.arrayUnion(paymentRef.id),
          updatedAt: nowIso,
        }, { merge: true });
      }
      if (bankRef && bankTransaction) {
        const allocatedAmountCents = Math.max(
          0,
          (Number(bankTransaction.allocatedAmountCents) || 0) - amountCents,
        );
        const lessonAllocatedAmountCents = Math.max(
          0,
          (Number(bankTransaction.lessonAllocatedAmountCents) || 0) - amountCents,
        );
        const unappliedAmountCents = Math.max(
          0,
          (Number(bankTransaction.unappliedAmountCents) || 0) + amountCents,
        );
        transaction.set(bankRef, {
          allocatedAmountCents,
          allocatedAmount: centsToAmount(allocatedAmountCents),
          lessonAllocatedAmountCents,
          lessonAllocatedAmount: centsToAmount(lessonAllocatedAmountCents),
          unappliedAmountCents,
          unappliedAmount: centsToAmount(unappliedAmountCents),
          activeAllocationCount: Math.max(
            0,
            (Number(bankTransaction.activeAllocationCount) || bankTransaction.allocationCount || 0) - 1,
          ),
          activeLessonAllocationCount: Math.max(
            0,
            (
              Number(bankTransaction.activeLessonAllocationCount)
              || bankTransaction.lessonAllocationCount
              || 0
            ) - 1,
          ),
          status: allocatedAmountCents === 0 ? "unapplied" : "partially_allocated",
          updatedAt: nowIso,
        }, { merge: true });
      }
      transaction.create(auditRef, {
        entityType: "payment",
        entityId: paymentRef.id,
        action: "direct_lesson_payment.voided",
        paymentId: paymentRef.id,
        lessonId: lessonRef.id,
        studentId: payment.studentId || lesson.studentId || "",
        bankTransactionId: payment.bankTransactionId || "",
        sourceCreditId: payment.sourceCreditId || "",
        creditApplicationId: payment.creditApplicationId || "",
        amount: centsToAmount(amountCents),
        restoredCreditAmount: restoredCreditPatch?.availableAmount ?? null,
        actor: actorData,
        reason: cleanReason,
        createdAt: nowIso,
        requestId: mutationId,
      });
      return {
        payment: { id: paymentRef.id, ...payment, status: "voided" },
        lesson: { id: lessonRef.id, ...lesson, billingStatus: "unbilled" },
        restoredCredit: restoredCreditPatch
          ? { id: sourceCreditRef.id, ...sourceCredit, ...restoredCreditPatch }
          : null,
        idempotent: false,
      };
    }
    const invoiceRef = db.collection("invoices").doc(String(payment.invoiceId || ""));
    const invoiceSnap = await transaction.get(invoiceRef);
    if (!invoiceSnap.exists) throw httpError(404, "Invoice not found");
    const invoice = invoiceSnap.data();
    const invoicePayments = await activeInvoicePayments(transaction, invoiceRef.id);

    let sourceCreditRef = null;
    let sourceCredit = null;
    let applicationRef = null;
    let application = null;
    let bankRef = null;
    let bankTransaction = null;
    if (payment.sourceCreditId) {
      sourceCreditRef = db.collection("payerCredits").doc(String(payment.sourceCreditId));
      const creditSnap = await transaction.get(sourceCreditRef);
      if (!creditSnap.exists) throw httpError(409, "Source payer credit not found");
      sourceCredit = creditSnap.data();
      if (payment.creditApplicationId) {
        applicationRef = db.collection("creditApplications").doc(String(payment.creditApplicationId));
        const applicationSnap = await transaction.get(applicationRef);
        if (!applicationSnap.exists) throw httpError(409, "Credit application not found");
        application = applicationSnap.data();
      }
    } else if (payment.bankTransactionId) {
      bankRef = db.collection("bankTransactions").doc(String(payment.bankTransactionId));
      sourceCreditRef = db.collection("payerCredits").doc(String(payment.bankTransactionId));
      const [bankSnap, creditSnap] = await Promise.all([
        transaction.get(bankRef),
        transaction.get(sourceCreditRef),
      ]);
      if (!bankSnap.exists) throw httpError(409, "Source bank transaction not found");
      bankTransaction = bankSnap.data();
      sourceCredit = creditSnap.exists ? creditSnap.data() : {
        payerKey: bankTransaction.payerKey || "",
        payerName: bankTransaction.payerName || payment.payerName || "",
        bankTransactionId: bankRef.id,
        originalAmountCents: Number(payment.amountCents) || Math.round((Number(payment.amount) || 0) * 100),
        originalAmount: Number(payment.amount) || centsToAmount(Number(payment.amountCents) || 0),
        availableAmountCents: 0,
        availableAmount: 0,
        appliedAmountCents: 0,
        appliedAmount: 0,
        status: "open",
        createdAt: nowIso,
        createdBy: actorData,
      };
    }

    const amountCents = paymentNetAmountCents(payment);
    if (amountCents <= 0) throw httpError(409, "Payment amount is invalid");
    await assertFinancialDateOpen(
      transaction,
      String(payment.paidAt || payment.createdAt || nowIso).slice(0, 10),
    );
    const voidedPayment = {
      ...payment,
      status: "voided",
      voidedAt: nowIso,
      voidedBy: actorData,
      voidReason: cleanReason,
      voidRequestId: mutationId,
    };
    const recalculatedPayments = invoicePayments.map(item =>
      item.id === paymentRef.id ? { ...item, status: "voided" } : item,
    );
    const invoicePatch = invoiceFinancialPatch(invoice, recalculatedPayments, nowIso);
    transaction.set(paymentRef, {
      status: "voided",
      voidedAt: nowIso,
      voidedBy: actorData,
      voidReason: cleanReason,
      voidRequestId: mutationId,
    }, { merge: true });
    transaction.set(invoiceRef, {
      ...invoicePatch,
      ...(invoicePatch.paidAt ? {} : { paidAt: FieldValue.delete() }),
    }, { merge: true });

    let restoredCreditPatch = null;
    if (sourceCreditRef && sourceCredit) {
      restoredCreditPatch = creditAfterRestoration(
        sourceCredit,
        amountCents,
        nowIso,
        { reverseApplication: Boolean(payment.sourceCreditId) },
      );
      transaction.set(sourceCreditRef, {
        ...sourceCredit,
        ...restoredCreditPatch,
      }, { merge: true });
    }
    if (applicationRef && application) {
      const remainingAmountCents = Math.max(0, (Number(application.amountCents) || 0) - amountCents);
      transaction.set(applicationRef, {
        amountCents: remainingAmountCents,
        amount: centsToAmount(remainingAmountCents),
        activePaymentCount: Math.max(0, (Number(application.activePaymentCount) || application.paymentIds?.length || 0) - 1),
        status: remainingAmountCents === 0 ? "voided" : "partially_voided",
        voidedPaymentIds: FieldValue.arrayUnion(paymentRef.id),
        updatedAt: nowIso,
      }, { merge: true });
    }
    if (bankRef && bankTransaction) {
      const allocatedAmountCents = Math.max(0, (Number(bankTransaction.allocatedAmountCents) || 0) - amountCents);
      const unappliedAmountCents = Math.max(0, (Number(bankTransaction.unappliedAmountCents) || 0) + amountCents);
      transaction.set(bankRef, {
        allocatedAmountCents,
        allocatedAmount: centsToAmount(allocatedAmountCents),
        unappliedAmountCents,
        unappliedAmount: centsToAmount(unappliedAmountCents),
        activeAllocationCount: Math.max(0, (Number(bankTransaction.activeAllocationCount) || bankTransaction.allocationCount || 0) - 1),
        status: allocatedAmountCents === 0 ? "unapplied" : "partially_allocated",
        updatedAt: nowIso,
      }, { merge: true });
    }

    if (cashReceiptSnap?.exists) {
      transaction.set(cashReceiptRef, { status: "open", invoiceId: null, paymentId: null, reopenedAt: nowIso, reopenedReason: cleanReason }, { merge: true });
    }
    transaction.create(auditRef, {
      entityType: "payment",
      entityId: paymentRef.id,
      action: "payment.voided",
      paymentId: paymentRef.id,
      invoiceId: invoiceRef.id,
      invoiceNum: invoice.num || payment.invoiceNum || "",
      bankTransactionId: payment.bankTransactionId || "",
      sourceCreditId: payment.sourceCreditId || "",
      creditApplicationId: payment.creditApplicationId || "",
      amount: centsToAmount(amountCents),
      before: {
        paymentStatus: payment.status || "active",
        invoicePaidAmount: Number(invoice.paidAmount) || 0,
        invoiceBalanceDue: invoice.balanceDue ?? (Number(invoice.amount) || 0),
      },
      after: {
        paymentStatus: voidedPayment.status,
        invoicePaidAmount: invoicePatch.paidAmount,
        invoiceBalanceDue: invoicePatch.balanceDue,
        restoredCreditAmount: restoredCreditPatch?.availableAmount ?? null,
      },
      actor: actorData,
      reason: cleanReason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return {
      payment: { id: paymentRef.id, ...voidedPayment },
      invoice: { id: invoiceRef.id, ...invoice, ...invoicePatch },
      restoredCredit: restoredCreditPatch
        ? { id: sourceCreditRef.id, ...sourceCredit, ...restoredCreditPatch }
        : null,
      idempotent: false,
    };
  });
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  }[ch]));
}

function money(value) {
  const n = Number(value) || 0;
  return Number.isInteger(n) ? String(n) : n.toFixed(2).replace(/\.?0+$/, "");
}

function formatEtDate(isoDate) {
  if (!isoDate) return "—";
  return new Date(`${String(isoDate).slice(0, 10)}T12:00:00`).toLocaleDateString("et-EE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: APP_TIME_ZONE,
  });
}

function parseIsoDate(isoDate) {
  const [year, month, day] = String(isoDate || "").slice(0, 10).split("-").map(Number);
  if (!year || !month || !day) return null;
  return Date.UTC(year, month - 1, day);
}

function daysBetweenIso(startIso, endIso) {
  const start = parseIsoDate(startIso);
  const end = parseIsoDate(endIso);
  if (start == null || end == null) return Infinity;
  return Math.floor((end - start) / 86400000);
}

function monthKey(isoDate) {
  return String(isoDate || "").slice(0, 7);
}

// fallback for an invoice without `due`: the next due day (the 10th — due-day-core.js)
function invoiceDueDate(baseDate = new Date()) {
  return dueDayCore.nextDueDate(localDate(baseDate, APP_TIME_ZONE));
}

function parseAddress(address) {
  const match = String(address || "").match(/^\s*(.*?)\s*<([^>]+)>\s*$/);
  if (!match) return { email: String(address || "").trim() };
  return { name: match[1].replace(/^"|"$/g, "").trim(), email: match[2].trim() };
}

const firstEmail = invoicePayer.firstEmail;

async function loadInvoice(invoiceId) {
  if (!invoiceId) throw httpError(400, "invoiceId required");
  const ref = db.collection("invoices").doc(String(invoiceId));
  const snap = await ref.get();
  if (!snap.exists) throw httpError(404, "Invoice not found");
  return { id: snap.id, ref, ...snap.data() };
}

async function loadCreditNote(creditNoteId) {
  if (!creditNoteId) throw httpError(400, "creditNoteId required");
  const ref = db.collection("creditNotes").doc(String(creditNoteId));
  const snap = await ref.get();
  if (!snap.exists) throw httpError(404, "Credit note not found");
  return { id: snap.id, ref, ...snap.data() };
}

async function loadInvoiceStudent(invoice) {
  if (!invoice.studentId) return null;
  const snap = await db.collection("students").doc(String(invoice.studentId)).get();
  return snap.exists ? { id: snap.id, ...snap.data() } : null;
}

// the invoice's own snapshot first, then the card by the same resolution a new invoice stores (invoice-payer-core)
function invoiceRecipient(invoice, student) {
  return invoicePayer.invoiceRecipient(invoice, student);
}

// the parent account linked to the invoice or the student card (Lapsevanemad), when no e-mail is on the card
async function linkedParentEmail(invoice, student) {
  const ids = [...new Set([invoice?.parentUid, invoice?.linkedParentId, invoice?.guardianUid, student?.linkedParentId, student?.parentUid, student?.guardianUid].filter(Boolean).map(String))];
  for (const id of ids) {
    const snap = await db.collection("users").doc(id).get();
    const email = snap.exists ? firstEmail(snap.data().email) : "";
    if (email) return email;
  }
  return "";
}

function invoiceIsParentTarget(invoice) {
  return invoice?.invoiceTargetType === "parent" || (!invoice?.studentId && Boolean(invoice?.parentUid || invoice?.linkedParentId || invoice?.parentName || invoice?.parentEmail || invoice?.payerName || invoice?.payerEmail));
}

function invoicePartyLabel(invoice, student) {
  if (invoiceIsParentTarget(invoice)) {
    return invoice.parentName || invoice.payerName || invoice.parentEmail || invoice.payerEmail || "lapsevanem";
  }
  return invoice.studentName || student?.name || "õpilane";
}

// who is paid: the company, or for an FIE invoice the owner's FIE as stored on the invoice (name + IBAN only)
function invoicePayee(invoice = {}) {
  if (!issuerCore.isFieInvoice(invoice)) return { company: PAYMENT_DETAILS.company, iban: PAYMENT_DETAILS.iban, bank: PAYMENT_DETAILS.bank, swift: PAYMENT_DETAILS.swift };
  const details = invoice.issuerDetails || {};
  return { company: String(details.name || ""), iban: issuerCore.formatIban(details.iban), bank: "", swift: "" };
}

function composeInvoiceEmail(invoice, student, type = "invoice", payUrl = "") {
  const payee = invoicePayee(invoice);
  if (issuerCore.isFieInvoice(invoice)) payUrl = "";
  const due = invoice.due || invoiceDueDate();
  const reference = invoice.paymentReference || invoice.num || "";
  const partyKind = invoiceIsParentTarget(invoice) ? "Lapsevanem" : "Õpilane";
  const partyName = invoicePartyLabel(invoice, student);
  const desc = invoice.desc || "Keeletunnid";
  const isReminder = type === "reminder" || type === "due10";
  const effectiveAmount = Number(invoice.effectiveAmount ?? invoice.amount) || 0;
  const payableAmount = isReminder
    ? Number(invoice.balanceDue ?? effectiveAmount) || 0
    : effectiveAmount;
  const amount = money(payableAmount);
  const creditedAmount = Number(invoice.creditedAmount) || 0;
  const previousNumber = Array.isArray(invoice.previousInvoiceNumbers)
    ? invoice.previousInvoiceNumbers.at(-1) || ""
    : "";
  // payment reminders go in two languages, Estonian first, then Russian (owner 2026-12-10); the invoice letter below is unchanged
  if (isReminder) {
    return invoiceReminderEmail.composeReminderEmail({
      num: invoice.num || "",
      isParent: invoiceIsParentTarget(invoice),
      partyName,
      desc,
      previousNumber,
      creditedText: creditedAmount > 0 ? money(creditedAmount) : "",
      amountText: amount,
      due,
      dueText: formatEtDate(due),
      reference,
      payee,
      payUrl,
      today: localDate(new Date(), APP_TIME_ZONE),
      appBaseUrl: APP_BASE_URL,
    });
  }
  const subject = isReminder
    ? `Meeldetuletus: arve ${invoice.num || ""} tasumine`
    : `${previousNumber ? "Parandatud " : ""}arve ${invoice.num || ""} - KeeleSepp`;
  const intro = type === "due10"
    ? `Tuletame meelde, et arve tasumise tähtaeg on ${dueDayCore.dueDayOfDate(due)}. kuupäeval.`
    : isReminder
      ? "Tuletame meelde, et arve on veel tasumata."
      : "Saadame Teile KeeleSepp arve.";
  const lines = [
    "Tere!",
    "",
    intro,
    "",
    `Arve: ${invoice.num || ""}`,
    previousNumber ? `Eelmine arvenumber: ${previousNumber}` : "",
    `${partyKind}: ${partyName}`,
    `Kirjeldus: ${desc}`,
    creditedAmount > 0 ? `Parandused: -${money(creditedAmount)} EUR` : "",
    `${isReminder ? "Tasuda" : "Summa"}: ${amount} EUR`,
    `Tähtaeg: ${formatEtDate(due)}`,
    `Makse selgitus: ${reference}`,
    "",
    `Saaja: ${payee.company}`,
    `IBAN: ${payee.iban}`,
    payee.bank ? `Pank: ${payee.bank}` : "",
    payee.swift ? `SWIFT: ${payee.swift}` : "",
    "",
    ...(payUrl ? [`Maksa kaardi või pangalingiga: ${payUrl}`, ""] : []),
    "Aitäh!",
    "KeeleSepp",
  ];
  const correctionRow = creditedAmount > 0
    ? `<tr><td style="padding:8px;border:1px solid #e5e7eb;font-weight:700">Parandused</td><td style="padding:8px;border:1px solid #e5e7eb">-${escapeHtml(money(creditedAmount))} EUR</td></tr>`
    : "";
  const numberingRow = previousNumber
    ? `<tr><td style="padding:8px;border:1px solid #e5e7eb;font-weight:700">Eelmine arvenumber</td><td style="padding:8px;border:1px solid #e5e7eb">${escapeHtml(previousNumber)}</td></tr>`
    : "";
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#1C2B3A;line-height:1.5;max-width:640px">
      <h2 style="margin:0 0 12px;color:#1C2B3A">${escapeHtml(subject)}</h2>
      <p>${escapeHtml(intro)}</p>
      <table style="border-collapse:collapse;width:100%;margin:16px 0;background:#fff">
        <tr><td style="padding:8px;border:1px solid #e5e7eb;font-weight:700">Arve</td><td style="padding:8px;border:1px solid #e5e7eb">${escapeHtml(invoice.num || "")}</td></tr>
        <tr><td style="padding:8px;border:1px solid #e5e7eb;font-weight:700">${escapeHtml(partyKind)}</td><td style="padding:8px;border:1px solid #e5e7eb">${escapeHtml(partyName)}</td></tr>
        <tr><td style="padding:8px;border:1px solid #e5e7eb;font-weight:700">Kirjeldus</td><td style="padding:8px;border:1px solid #e5e7eb">${escapeHtml(desc)}</td></tr>
        ${numberingRow}
        ${correctionRow}
        <tr><td style="padding:8px;border:1px solid #e5e7eb;font-weight:700">${isReminder ? "Tasuda" : "Summa"}</td><td style="padding:8px;border:1px solid #e5e7eb">${escapeHtml(amount)} EUR</td></tr>
        <tr><td style="padding:8px;border:1px solid #e5e7eb;font-weight:700">Tähtaeg</td><td style="padding:8px;border:1px solid #e5e7eb">${escapeHtml(formatEtDate(due))}</td></tr>
        <tr><td style="padding:8px;border:1px solid #e5e7eb;font-weight:700">Makse selgitus</td><td style="padding:8px;border:1px solid #e5e7eb">${escapeHtml(reference)}</td></tr>
      </table>
      ${payUrl ? `<p style="margin:0 0 16px"><a href="${escapeHtml(payUrl)}" style="display:inline-block;padding:12px 22px;background:#0f766e;color:#fff;border-radius:10px;text-decoration:none;font-weight:700">Maksa arve</a> <span style="color:#667085">kaardi või pangalingiga</span></p>` : ""}
      <div style="padding:14px 16px;background:#F9F8F6;border:1px solid #e5e7eb;border-radius:10px">
        <strong>${escapeHtml(payee.company)}</strong><br>
        IBAN: ${escapeHtml(payee.iban)}${payee.bank ? `<br>
        ${escapeHtml(payee.bank)} · SWIFT: ${escapeHtml(payee.swift)}` : ""}
      </div>
      <p style="margin-top:18px"><a href="${escapeHtml(APP_BASE_URL)}" style="display:inline-block;background:#2F5D50;color:#fff;text-decoration:none;padding:10px 14px;border-radius:8px;font-weight:700">Ava KeeleSepp kabinet</a></p>
      <p style="font-size:12px;color:#64748b">Kui makse on juba tehtud, võib seda kirja ignoreerida.</p>
    </div>`;
  return { subject, html, text: lines.join("\n") };
}

async function postJson(url, headers, body) {
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", ...headers },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  let data = {};
  try { data = text ? JSON.parse(text) : {}; } catch (e) { data = { raw: text }; }
  if (!response.ok) {
    throw new Error(`${response.status}: ${text.slice(0, 300)}`);
  }
  return data;
}

async function deliverEmail(message, context = {}) {
  // made-up addresses (123@123.com …) are never mailed: they only bounce (email-address-core.js, owner 2026-10-26)
  const { realRecipients } = require("./email-address-core");
  const to = realRecipients(message.to);
  if (!(Array.isArray(to) ? to.length : to)) {
    console.log("email skipped: only made-up recipients", context.kind || "");
    return { status: "skipped", reason: "placeholder-recipient" };
  }
  message = { ...message, to };
  const resendKey = process.env.RESEND_API_KEY;
  const sendgridKey = process.env.SENDGRID_API_KEY;
  const smtpHost = configValue(process.env.SMTP_HOST, SMTP_DEFAULTS.host);
  const smtpUser = configValue(process.env.SMTP_USER, SMTP_DEFAULTS.user);
  const smtpPass = process.env.SMTP_PASS;
  const smtpPortRaw = configValue(process.env.SMTP_PORT, SMTP_DEFAULTS.port);
  const smtpSecureRaw = configValue(process.env.SMTP_SECURE, SMTP_DEFAULTS.secure);
  const smtpSecure = configBool(smtpSecureRaw, Number(smtpPortRaw || 0) === 465);
  const smtpPort = Number(smtpPortRaw || (smtpSecure ? 465 : 587));
  const hasSmtp = Boolean(smtpHost && smtpUser && smtpPass);
  const provider = hasSmtp ? "smtp" : resendKey ? "resend" : sendgridKey ? "sendgrid" : "firestore";
  const from = process.env.MAIL_FROM || SMTP_DEFAULTS.from || MAIL_FROM;
  const replyTo = message.replyTo || MAIL_REPLY_TO;
  const attachments = (Array.isArray(message.attachments) ? message.attachments : []).map(attachment => {
    const content = Buffer.isBuffer(attachment.content)
      ? attachment.content
      : Buffer.from(String(attachment.content || ""), "base64");
    return {
      filename: String(attachment.filename || "attachment"),
      contentType: String(attachment.contentType || "application/octet-stream"),
      content,
      contentBase64: content.toString("base64"),
      size: content.length,
      // an inline picture (<img src="cid:…">): the parent summary's speech chart
      ...(attachment.cid ? { cid: String(attachment.cid).slice(0, 100) } : {}),
    };
  });
  const attachmentBytes = attachments.reduce((sum, attachment) => sum + attachment.size, 0);
  if (attachmentBytes > 600000) {
    throw httpError(413, "Email attachments are too large for the delivery queue");
  }
  // an FIE invoice's e-mail (PDF, amounts) is logged in the owner-only fieEmailQueue, never in emailQueue that the
  // administrators and the bookkeeper read
  const ref = db.collection(issuerCore.collectionFor("emailQueue", context.issuer === "fie" ? "fie" : "company")).doc();
  const queueBase = {
    ...context,
    to: message.to,
    from,
    replyTo,
    subject: message.subject,
    html: message.html,
    text: message.text,
    attachments: attachments.map(attachment => ({
      filename: attachment.filename,
      contentType: attachment.contentType,
      contentBase64: attachment.contentBase64,
      size: attachment.size,
    })),
    status: "queued",
    createdAt: FieldValue.serverTimestamp(),
  };

  if (provider === "firestore") {
    await ref.set({ ...queueBase, provider: "firestore" });
    return { status: "queued", provider: "firestore", queueId: ref.id };
  }

  await ref.set({ ...queueBase, status: "sending", provider });
  try {
    let providerId = "";
    if (provider === "smtp") {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpSecure,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 20000,
        auth: { user: smtpUser, pass: smtpPass },
      });
      const info = await transporter.sendMail({
        from,
        to: message.to,
        replyTo,
        subject: message.subject,
        html: message.html,
        text: message.text,
        // learner e-mails carry List-Unsubscribe (one click in Gmail / Outlook); invoices have none
        ...(message.headers && typeof message.headers === "object" ? { headers: message.headers } : {}),
        attachments: attachments.map(attachment => ({
          filename: attachment.filename,
          content: attachment.content,
          contentType: attachment.contentType,
          ...(attachment.cid ? { cid: attachment.cid } : {}),
        })),
      });
      providerId = info.messageId || "";
      await ref.update({ status: "sent", provider: "smtp", providerId, sentAt: FieldValue.serverTimestamp() });
      return { status: "sent", provider: "smtp", queueId: ref.id, providerId };
    }

    if (provider === "resend") {
      const data = await postJson("https://api.resend.com/emails", {
        Authorization: `Bearer ${resendKey}`,
      }, {
        from,
        to: [message.to],
        reply_to: replyTo,
        subject: message.subject,
        html: message.html,
        text: message.text,
        attachments: attachments.map(attachment => ({
          filename: attachment.filename,
          content: attachment.contentBase64,
        })),
      });
      providerId = data.id || "";
      await ref.update({ status: "sent", provider: "resend", providerId, sentAt: FieldValue.serverTimestamp() });
      return { status: "sent", provider: "resend", queueId: ref.id, providerId };
    }

    const parsedFrom = parseAddress(from);
    const data = await postJson("https://api.sendgrid.com/v3/mail/send", {
      Authorization: `Bearer ${sendgridKey}`,
    }, {
      personalizations: [{ to: [{ email: message.to }] }],
      from: parsedFrom,
      reply_to: parseAddress(replyTo),
      subject: message.subject,
      content: [
        { type: "text/plain", value: message.text },
        { type: "text/html", value: message.html },
      ],
      attachments: attachments.map(attachment => ({
        content: attachment.contentBase64,
        type: attachment.contentType,
        filename: attachment.filename,
        disposition: "attachment",
      })),
    });
    providerId = data.id || "";
    await ref.update({ status: "sent", provider: "sendgrid", providerId, sentAt: FieldValue.serverTimestamp() });
    return { status: "sent", provider: "sendgrid", queueId: ref.id, providerId };
  } catch (e) {
    // the provider's answer (e.g. „535 authentication failed”) without credentials, so the cause can be read
    const detail = [e.code, e.responseCode, e.message || e].filter(Boolean).join(" · ").slice(0, 500);
    console.error("email delivery failed", { provider, host: provider === "smtp" ? smtpHost : "", user: provider === "smtp" ? smtpUser : "", detail });
    await ref.update({
      status: "failed",
      error: detail,
      failedAt: FieldValue.serverTimestamp(),
    });
    const failure = httpError(502, "Email provider error");
    failure.detail = detail;
    throw failure;
  }
}

async function sendInvoiceMessage(invoiceId, { type = "invoice", actor = null } = {}) {
  const invoice = await loadInvoice(invoiceId);
  if (actor) assertInvoiceVisible(actor, invoice);
  if (invoice.status === "Tühistatud") throw httpError(409, "Cancelled invoice cannot be sent");
  if (type !== "invoice" && invoice.status === "Makstud") {
    throw httpError(400, "Invoice is already paid");
  }
  const student = await loadInvoiceStudent(invoice);
  // a teacher sends only the invoices of their own students (or ones they made); the administrator any
  if (actor && !lessonActorCanWrite(actor, { student: student || {} })
    && String(invoice.createdByUid || invoice.createdBy?.uid || "") !== String(actor.decoded.uid || "")) {
    throw httpError(403, "This invoice belongs to another teacher's student");
  }
  const to = invoiceRecipient(invoice, student) || await linkedParentEmail(invoice, student);
  if (!to) throw httpError(400, "Recipient email is missing");
  const payUrl = await invoicePayUrl(invoice.ref, invoice).catch(() => "");
  const payload = composeInvoiceEmail(invoice, student, type, payUrl);
  const nowIso = new Date().toISOString();

  await db.runTransaction(async transaction => {
    const current = await transaction.get(invoice.ref);
    if (!current.exists || current.data().status === "Tühistatud") throw httpError(409, "Cancelled invoice cannot be sent");
    // the mark expires after 10 minutes: a send that died half-way must not block the invoice for ever
    if (invoiceEmailSendLocked(current.data(), nowIso)) throw httpError(409, "Invoice email is already being sent");
    transaction.update(invoice.ref, { emailStatus: "sending", emailUpdatedAt: nowIso, emailLastType: type });
  });

  let delivery;
  try {
    delivery = await deliverEmail({ ...payload, to }, {
      type,
      invoiceId: invoice.id,
      invoiceNum: invoice.num || "",
      studentId: invoice.studentId || "",
      studentName: invoice.studentName || student?.name || "",
      invoiceTargetType: invoice.invoiceTargetType || (invoiceIsParentTarget(invoice) ? "parent" : "student"),
      parentUid: invoice.parentUid || invoice.linkedParentId || "",
      parentName: invoice.parentName || invoice.payerName || "",
      parentEmail: invoice.parentEmail || invoice.payerEmail || "",
      createdByUid: actor?.decoded?.uid || "system",
      createdByEmail: actor?.decoded?.email || "system",
      ...(issuerCore.isFieInvoice(invoice) ? { issuer: "fie" } : {}),
    });
  } catch (e) {
    await invoice.ref.update({
      emailStatus: "failed",
      emailLastError: String(e.message || e).slice(0, 300),
      emailUpdatedAt: nowIso,
      emailLastType: type,
    });
    throw e;
  }

  const patch = {
    emailRecipient: to,
    emailStatus: delivery.status,
    emailLastType: type,
    emailUpdatedAt: nowIso,
  };
  if (delivery.status === "sent") patch.emailSentAt = nowIso;
  if (delivery.status === "queued") patch.emailQueuedAt = nowIso;
  if (type === "invoice") patch.invoiceEmailSentAt = nowIso;
  if (type === "invoice" && invoice.correctedInvoiceDeliveryRequired) {
    patch.correctedInvoiceDeliveryRequired = false;
    patch.correctedInvoiceDeliveredAt = nowIso;
  }
  if (type !== "invoice") {
    patch.lastReminderSentAt = nowIso;
    patch.reminderCount = FieldValue.increment(1);
    if (type === "due10") patch.due10ReminderMonth = monthKey(invoice.due || invoiceDueDate());
  }
  await invoice.ref.update(patch);
  return { ...delivery, to, invoiceId: invoice.id };
}

async function creditNoteDocumentData(creditNoteId) {
  const creditNote = await loadCreditNote(creditNoteId);
  const invoice = await loadInvoice(creditNote.invoiceId);
  const student = await loadInvoiceStudent(invoice);
  return { creditNote, invoice, student };
}

// ── LHV LinkPay (docs/LINKPAY_INTEGRATION.md) ───────────────
// financeSettings/linkpay { enabled, environment: 'sandbox' | 'production', linkpayToken }; the API secret and username
// live only in Secret Manager (LINKPAY_SANDBOX_*), never in Firestore, responses or logs.
async function loadLinkpayConfig() {
  const snap = await db.collection("financeSettings").doc("linkpay").get();
  const data = snap.exists ? snap.data() : {};
  const environment = data.environment === "production" ? "production" : "sandbox";
  return { enabled: data.enabled === true, environment, linkpayToken: String(data.linkpayToken || ""), ...linkpay.ENVIRONMENTS[environment] };
}

function linkpayCredentials(environment) {
  // production keys are added with the production switch (separate PR + owner's permission)
  if (environment !== "sandbox") throw httpError(503, "LinkPay production is not configured");
  const username = String(process.env.LINKPAY_SANDBOX_USERNAME || "").trim();
  const secret = String(process.env.LINKPAY_SANDBOX_SECRET || "").trim();
  if (!username || !secret) throw httpError(503, "LinkPay keys are not configured");
  return { username, secret };
}

// the stable CRM link printed on the PDF and in the e-mail; "" when LinkPay is off or the invoice is not payable
async function invoicePayUrl(invoiceRef, invoice) {
  const config = await loadLinkpayConfig();
  if (!config.enabled || linkpay.unpayableReason(invoice)) return "";
  let code = invoice.payCode;
  if (!code) {
    code = linkpay.newPayCode();
    await invoiceRef.set({ payCode: code }, { merge: true });
  }
  return `${CRM_ORIGIN}/maksa/${encodeURIComponent(invoiceRef.id)}?k=${encodeURIComponent(code)}`;
}

const LINKPAY_ACTOR = { decoded: { uid: "system:linkpay", email: "" }, profile: { displayName: "LHV LinkPay" }, roles: new Set(["system"]) };

// a new attempt with the invoice's current open balance → the signed bank URL
async function startLinkpayAttempt({ invoiceId, source, actorUid = "" }) {
  const config = await loadLinkpayConfig();
  const invoiceRef = db.collection("invoices").doc(String(invoiceId || ""));
  const snap = await invoiceRef.get();
  const invoice = snap.exists ? snap.data() : null;
  const reason = linkpay.unpayableReason(invoice);
  if (reason) throw httpError(409, reason);
  if (!config.linkpayToken) throw httpError(503, "LinkPay link is not configured");
  const { secret } = linkpayCredentials(config.environment);
  const amountCents = linkpay.openBalanceCents(invoice);
  const orderReference = linkpay.orderReference(invoice);
  await db.collection("paymentAttempts").doc(orderReference).create({
    orderReference, invoiceId: invoiceRef.id, invoiceNum: invoice.num || "", studentId: invoice.studentId || "",
    amountCents, currency: "EUR", environment: config.environment, status: "created", source, createdBy: actorUid,
    createdAt: new Date().toISOString(),
  });
  const url = linkpay.signedLinkpayUrl({
    prefix: config.prefix, linkpayToken: config.linkpayToken, secret,
    params: {
      transaction_amount: linkpay.amountString(amountCents),
      invoice_number: invoice.num || "",
      customer_name: String(invoice.payerName || invoice.parentName || invoice.studentName || "").slice(0, 100),
      customer_email: invoice.payerEmail || invoice.parentEmail || "",
      order_reference: orderReference,
    },
  });
  return { url, orderReference, amountCents };
}

// the bank's own record decides; repeated callbacks / returns are harmless (attempt state + payment requestId)
async function settleLinkpayPayment({ paymentReference, orderReference }) {
  const ref = String(paymentReference || "").trim();
  const order = String(orderReference || "").trim();
  if (!/^[A-Za-z0-9_-]{6,120}$/.test(ref) || !/^[A-Za-z0-9-]{3,80}$/.test(order)) throw httpError(400, "payment_reference and order_reference required");
  const attemptRef = db.collection("paymentAttempts").doc(order);
  const attemptSnap = await attemptRef.get();
  if (!attemptSnap.exists) throw httpError(404, "Unknown payment attempt");
  const attempt = attemptSnap.data();
  const config = await loadLinkpayConfig();
  if (attempt.environment !== config.environment) throw httpError(409, "Payment attempt belongs to another environment");
  const { username, secret } = linkpayCredentials(attempt.environment);
  const response = await fetch(`${config.apiBase}/payments/${encodeURIComponent(ref)}?api_username=${encodeURIComponent(username)}`, {
    headers: { Authorization: `Basic ${Buffer.from(`${username}:${secret}`).toString("base64")}`, Accept: "application/json" },
  });
  if (!response.ok) throw httpError(502, `LinkPay status check failed (${response.status})`);
  const payment = await response.json();
  const verdict = linkpay.paymentVerdict(payment, attempt);
  const nowIso = new Date().toISOString();
  let status = verdict.status;
  let paymentId = "";
  if (verdict.status === "settled") {
    try {
      const result = await recordInvoicePayment({
        actor: LINKPAY_ACTOR, invoiceId: attempt.invoiceId, amount: verdict.amountCents / 100, paidAt: appToday(nowIso),
        method: "linkpay", reference: ref, note: `LHV LinkPay ${order}`, requestId: linkpay.paymentRequestId(ref), entryGuards: false,
      });
      paymentId = result.payment.id;
    } catch (error) {
      console.error("LinkPay payment could not be recorded", { order, status: error.status, message: error.message });
      status = "needs_review";
    }
  }
  await attemptRef.set({ status, paymentReference: ref, bankState: verdict.state, problems: verdict.problems || [], paymentId, checkedAt: nowIso }, { merge: true });
  await db.collection("paymentProviderEvents").doc(linkpay.paymentRequestId(ref)).set({
    provider: "linkpay", paymentReference: ref, orderReference: order, invoiceId: attempt.invoiceId,
    bankState: verdict.state, status, paymentId, checkedAt: nowIso,
  }, { merge: true });
  const invoiceSnap = await db.collection("invoices").doc(attempt.invoiceId).get();
  const invoice = invoiceSnap.data() || {};
  return { status, invoiceNum: invoice.num || attempt.invoiceNum || "", invoiceStatus: invoice.status || "", balanceCents: linkpay.openBalanceCents(invoice) };
}

async function invoicePdf(invoiceId, actor = null) {
  const invoice = await loadInvoice(invoiceId);
  if (actor) assertInvoiceVisible(actor, invoice);
  if (invoice.status === "Tühistatud") throw httpError(409, "Cancelled invoice has no active PDF");
  const student = await loadInvoiceStudent(invoice);
  const payUrl = await invoicePayUrl(invoice.ref, invoice).catch(() => "");
  const content = await buildInvoicePdf({
    invoice,
    student,
    paymentDetails: PAYMENT_DETAILS,
    payUrl,
  });
  return {
    invoice,
    content,
    filename: invoiceFileName(invoice),
  };
}

async function creditNotePdf(creditNoteId) {
  const data = await creditNoteDocumentData(creditNoteId);
  const content = await buildCreditNotePdf({
    ...data,
    paymentDetails: {
      ...PAYMENT_DETAILS,
      ...(data.creditNote.issuer || {}),
    },
  });
  return {
    ...data,
    content,
    filename: creditNoteFileName(data.creditNote),
  };
}

async function sendCreditNoteMessage(creditNoteId, { actor = null } = {}) {
  const data = await creditNotePdf(creditNoteId);
  const payload = composeCreditNoteEmail({
    creditNote: data.creditNote,
    invoice: data.invoice,
    student: data.student,
    appBaseUrl: APP_BASE_URL,
  });
  const to = firstEmail(payload.to);
  if (!to) throw httpError(400, "Recipient email is missing");
  const nowIso = new Date().toISOString();

  let delivery;
  try {
    delivery = await deliverEmail({
      ...payload,
      to,
      attachments: [{
        filename: data.filename,
        contentType: "application/pdf",
        content: data.content,
      }],
    }, {
      type: "credit_note",
      creditNoteId: data.creditNote.id,
      creditNoteNum: data.creditNote.num || "",
      invoiceId: data.invoice.id,
      invoiceNum: data.invoice.num || "",
      studentId: data.invoice.studentId || "",
      studentName: data.invoice.studentName || data.student?.name || "",
      createdByUid: actor?.decoded?.uid || "system",
      createdByEmail: actor?.decoded?.email || "system",
    });
  } catch (error) {
    await data.creditNote.ref.update({
      emailStatus: "failed",
      emailLastError: String(error.message || error).slice(0, 300),
      emailUpdatedAt: nowIso,
    });
    throw error;
  }

  const patch = {
    emailRecipient: to,
    emailStatus: delivery.status,
    emailUpdatedAt: nowIso,
  };
  if (delivery.status === "sent") patch.emailSentAt = nowIso;
  if (delivery.status === "queued") patch.emailQueuedAt = nowIso;
  await data.creditNote.ref.update(patch);
  return {
    ...delivery,
    to,
    creditNoteId: data.creditNote.id,
    filename: data.filename,
  };
}

function shouldSendDue10Reminder(invoice, todayIso, force = false) {
  if (invoice.status === "Makstud") return false;
  // a credited invoice is never reminded, even one a payment put back to „Ootel” before the Д6 fix
  if (invoiceIsFullyCredited(invoice)) return false;
  if (force) return true;
  // due this month on the month's due day: from the 1st to the 10th, from 2027-01 from the 3rd to the 5th
  return dueDayCore.inPreDueWindow(invoice, todayIso);
}

function shouldSendOverdueReminder(invoice, todayIso, force = false) {
  if (invoice.status === "Makstud") return false;
  if (invoiceIsFullyCredited(invoice)) return false;
  if (force) return true;
  const due = String(invoice.due || "");
  if (!due || due >= todayIso) return false;
  const last = String(invoice.lastReminderSentAt || "").slice(0, 10);
  return !last || daysBetweenIso(last, todayIso) >= INVOICE_REMINDER_INTERVAL_DAYS;
}

async function sendInvoiceBatch({ type, force = false, actor = null } = {}) {
  const todayIso = localDate(new Date(), APP_TIME_ZONE);
  const snap = await db.collection("invoices").where("status", "==", "Ootel").get();
  // a lesson-package invoice is never e-mailed by a batch (Oleksiy 2026-11-06): invoice-reminder-batch-core.js
  return runInvoiceReminderBatch({
    // the scheduled run (no actor) and the owner also remind FIE invoices; another administrator only company ones
    invoices: (actor && !actorIsOwner(actor) ? issuerCore.companyOnly : (list) => list)(snap.docs.map((doc) => ({ id: doc.id, ...doc.data() }))),
    shouldSend: (invoice) => (type === "due10"
      ? shouldSendDue10Reminder(invoice, todayIso, force)
      : shouldSendOverdueReminder(invoice, todayIso, force)),
    send: (invoiceId) => sendInvoiceMessage(invoiceId, { type, actor }),
  });
}

function formatInTimeZone(date, timeZone, fields) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone, ...fields })
    .formatToParts(date)
    .reduce((acc, part) => ({ ...acc, [part.type]: part.value }), {});
  return parts;
}

function localDate(date, timeZone) {
  const parts = formatInTimeZone(date, timeZone, { year: "numeric", month: "2-digit", day: "2-digit" });
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function localTime(date, timeZone) {
  const parts = formatInTimeZone(date, timeZone, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return `${parts.hour}:${parts.minute}`;
}

// (findStudentByName удалена: поиск по имени теперь идёт по кэшу,
// собираемому один раз за прогон в syncTeacherCalendar)

function stripKeeleSeppCalendarMetadata(description) {
  return String(description || "")
    .split(/\r?\n/)
    .filter(line => !/^student:/i.test(line) && !/^KeeleSepp schedule:/i.test(line))
    .join("\n")
    .trim();
}

function googleRecurrenceDay(event) {
  const rrule = (event.recurrence || []).find(item => /^RRULE:/i.test(item)) || "";
  const match = rrule.match(/(?:^|;)BYDAY=(MO|TU|WE|TH|FR|SA|SU)(?:;|$)/i);
  return {
    MO: "Mon",
    TU: "Tue",
    WE: "Wed",
    TH: "Thu",
    FR: "Fri",
    SA: "Sat",
    SU: "Sun",
  }[String(match?.[1] || "").toUpperCase()] || "";
}

// Convert Google Calendar event to KeeleSepp schedule format
function gcalEventToSchedule(event, teacher, studentId, studentName, teacherUid) {
  const start = event.start?.dateTime || event.start?.date;
  const end   = event.end?.dateTime   || event.end?.date;
  if (!start) return null;

  const startDate = new Date(start);
  const timeZone = event.start?.timeZone || event.end?.timeZone || APP_TIME_ZONE;
  const date = event.start?.date || localDate(startDate, timeZone);
  const time = event.start?.dateTime
    ? localTime(startDate, timeZone)
    : "";

  // Duration in minutes
  let duration = 60;
  if (event.end?.dateTime) {
    duration = Math.round((new Date(end) - startDate) / 60000);
  }

  const managedByKeeleSepp = isKeeleSeppManagedGoogleEvent(event);
  const recurrenceDay = managedByKeeleSepp ? googleRecurrenceDay(event) : "";
  const excludedDates = recurrenceDay ? googleRecurrenceExcludedDates(event) : [];
  return {
    gcalEventId:  event.id,
    gcalCalId:    event.calendarId || "primary",
    gcalEtag:     event.etag || "",
    title:        event.summary || "",
    studentId:    studentId || "",
    studentName:  studentName || extractCalendarStudentName(event.summary) || "",
    teacher:      teacher || "",
    teacherFull:  teacher || "",
    teacherUid:   teacherUid || "",
    date:         recurrenceDay ? "" : date,
    startDate:    recurrenceDay ? date : "",
    day:          recurrenceDay,
    recurring:    Boolean(recurrenceDay),
    ...(excludedDates.length ? { excludedDates } : {}),
    time,
    duration,
    notes:        managedByKeeleSepp
      ? stripKeeleSeppCalendarMetadata(event.description)
      : event.description || "",
    status:       "Planeeritud",
    source:       managedByKeeleSepp ? "keelesepp" : "gcal",
    gcalSyncStatus: "synced",
    gcalSyncedAt: new Date().toISOString(),
    updatedAt:    new Date().toISOString(),
  };
}

// ── STAFF TIME AND OWNER ASSISTANT ───────────────────────────
const openWorkSessionRef = uid => db.collection("workSessionOpen").doc(uid);
const staffProgramPresenceRef = uid => db.collection("staffProgramPresence").doc(uid);

function workTimeAuditPayload({ action, actor, sessionId, staffUid, before = null, after = null, reason = "" }) {
  return {
    action,
    sessionId,
    staffUid,
    actor: actorSnapshot(actor),
    before,
    after,
    reason: cleanText(reason, 500),
    createdAt: new Date().toISOString(),
  };
}

async function clockInStaff({ actor, note = "" }) {
  const staff = actorSnapshot(actor);
  const pointerRef = openWorkSessionRef(staff.uid);
  const sessionRef = db.collection("workSessions").doc();
  const auditRef = db.collection("workTimeAudit").doc();
  const now = new Date();
  const nowIso = now.toISOString();
  const startedDate = localDate(now, APP_TIME_ZONE);

  return db.runTransaction(async transaction => {
    const pointerSnap = await transaction.get(pointerRef);
    if (pointerSnap.exists) {
      const existingId = pointerSnap.data()?.sessionId;
      if (existingId) {
        const existingSnap = await transaction.get(db.collection("workSessions").doc(existingId));
        if (existingSnap.exists && existingSnap.data()?.status === "open") {
          return { idempotent: true, session: { id: existingSnap.id, ...existingSnap.data() } };
        }
      }
    }

    const session = {
      staffUid: staff.uid,
      staffName: staff.name,
      staffRole: staff.role,
      startedAt: nowIso,
      startedDate,
      endedAt: "",
      status: "open",
      breakMinutes: 0,
      durationMinutes: 0,
      note: cleanText(note, 500),
      source: "manual",
      approvalStatus: "open",
      hourlyRateCents: 0,
      payAmountCents: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    transaction.set(sessionRef, session);
    transaction.set(pointerRef, { sessionId: sessionRef.id, staffUid: staff.uid, startedAt: nowIso });
    transaction.set(auditRef, workTimeAuditPayload({
      action: "clock_in",
      actor,
      sessionId: sessionRef.id,
      staffUid: staff.uid,
      after: session,
    }));
    return { idempotent: false, session: { id: sessionRef.id, ...session } };
  });
}

async function clockOutStaff({ actor, breakMinutes = 0, note = "" }) {
  const staff = actorSnapshot(actor);
  const pointerRef = openWorkSessionRef(staff.uid);
  const auditRef = db.collection("workTimeAudit").doc();
  const nowIso = new Date().toISOString();

  return db.runTransaction(async transaction => {
    const pointerSnap = await transaction.get(pointerRef);
    if (!pointerSnap.exists || !pointerSnap.data()?.sessionId) {
      throw httpError(409, "No open work session");
    }
    const sessionRef = db.collection("workSessions").doc(pointerSnap.data().sessionId);
    const sessionSnap = await transaction.get(sessionRef);
    if (!sessionSnap.exists || sessionSnap.data()?.status !== "open") {
      transaction.delete(pointerRef);
      throw httpError(409, "Open work session is inconsistent");
    }
    const before = sessionSnap.data();
    if (before.staffUid !== staff.uid) throw httpError(403, "Work session does not belong to user");
    const cleanBreakMinutes = Number(breakMinutes || 0);
    let durationMinutes;
    try {
      durationMinutes = workDurationMinutes({
        ...before,
        endedAt: nowIso,
        breakMinutes: cleanBreakMinutes,
      });
    } catch (error) {
      throw httpError(400, error.message);
    }
    const after = {
      ...before,
      endedAt: nowIso,
      status: "closed",
      breakMinutes: cleanBreakMinutes,
      durationMinutes,
      note: cleanText(note || before.note, 500),
      approvalStatus: "pending",
      updatedAt: nowIso,
    };
    transaction.set(sessionRef, after);
    transaction.delete(pointerRef);
    transaction.set(auditRef, workTimeAuditPayload({
      action: "clock_out",
      actor,
      sessionId: sessionRef.id,
      staffUid: staff.uid,
      before,
      after,
    }));
    return { idempotent: false, session: { id: sessionRef.id, ...after } };
  });
}

async function setStaffHourlyRate({ actor, staffUid, hourlyRate, groupHourlyRate }) {
  const cleanUid = String(staffUid || "").trim();
  if (!cleanUid) throw httpError(400, "Staff user required");
  let rateCents;
  try {
    rateCents = hourlyRateCents(hourlyRate, { allowZero: true });
  } catch (error) {
    throw httpError(400, error.message);
  }
  // the rate of a group hour (owner 2026-12-02): optional; empty or 0 = a group hour is paid at the teacher's rate
  const hasGroupRate = groupHourlyRate !== undefined;
  let groupRateCents = 0;
  if (hasGroupRate && String(groupHourlyRate ?? "").trim()) {
    try {
      groupRateCents = hourlyRateCents(groupHourlyRate, { allowZero: true });
    } catch (error) {
      throw httpError(400, error.message);
    }
  }
  const userRef = db.collection("users").doc(cleanUid);
  const auditRef = db.collection("workTimeAudit").doc();
  const nowIso = new Date().toISOString();
  await db.runTransaction(async transaction => {
    const userSnap = await transaction.get(userRef);
    if (!userSnap.exists) throw httpError(404, "Staff user not found");
    const target = userSnap.data() || {};
    const targetRoles = collectTrustedRoles(target, {});
    const targetEmail = String(target.email || "").trim().toLowerCase();
    if (![...targetRoles].some(role => STAFF_ROLES.has(role)) && !SUPER_ADMIN_EMAILS.has(targetEmail)) {
      throw httpError(409, "Hourly rate can be assigned only to staff");
    }
    const before = Number(target.workHourlyRateCents || 0);
    const groupBefore = Number(target.workGroupHourlyRateCents || 0);
    transaction.set(userRef, {
      workHourlyRateCents: rateCents,
      ...(hasGroupRate ? { workGroupHourlyRateCents: groupRateCents } : {}),
      workHourlyRateUpdatedAt: nowIso,
      workHourlyRateUpdatedBy: actorSnapshot(actor),
    }, { merge: true });
    transaction.set(auditRef, workTimeAuditPayload({
      action: "rate_updated",
      actor,
      sessionId: "",
      staffUid: cleanUid,
      before: { hourlyRateCents: before, ...(hasGroupRate ? { groupHourlyRateCents: groupBefore } : {}) },
      after: { hourlyRateCents: rateCents, ...(hasGroupRate ? { groupHourlyRateCents: groupRateCents } : {}) },
    }));
  });
  return { staffUid: cleanUid, hourlyRateCents: rateCents, ...(hasGroupRate ? { groupHourlyRateCents: groupRateCents } : {}) };
}

async function reviewWorkSession({ actor, sessionId, decision, reason = "", hourlyRate }) {
  const cleanId = String(sessionId || "").trim();
  if (!cleanId) throw httpError(400, "Work session required");
  if (!["approve", "reject"].includes(decision)) throw httpError(400, "Valid decision required");
  const sessionRef = db.collection("workSessions").doc(cleanId);
  const auditRef = db.collection("workTimeAudit").doc();
  const nowIso = new Date().toISOString();

  return db.runTransaction(async transaction => {
    const sessionSnap = await transaction.get(sessionRef);
    if (!sessionSnap.exists) throw httpError(404, "Work session not found");
    const before = sessionSnap.data();
    if (before.status !== "closed") throw httpError(409, "Only closed sessions can be reviewed");
    if (before.approvalStatus !== "pending") {
      throw httpError(409, "Session was already reviewed; adjust it before a new review");
    }
    await assertFinancialDateOpen(transaction, before.startedDate || before.startedAt);

    let rateCents = Number(before.hourlyRateCents || 0);
    if (decision === "approve") {
      if (String(hourlyRate ?? "").trim()) {
        try {
          rateCents = hourlyRateCents(hourlyRate);
        } catch (error) {
          throw httpError(400, error.message);
        }
      } else if (!rateCents) {
        const userSnap = await transaction.get(db.collection("users").doc(before.staffUid));
        rateCents = Number(userSnap.data()?.workHourlyRateCents || 0);
      }
      if (!rateCents) throw httpError(409, "Set an hourly rate before approval");
    }

    const after = {
      ...before,
      approvalStatus: decision === "approve" ? "approved" : "rejected",
      approvalReason: cleanText(reason, 500),
      reviewedAt: nowIso,
      reviewedBy: actorSnapshot(actor),
      hourlyRateCents: decision === "approve" ? rateCents : 0,
      payAmountCents: decision === "approve"
        ? payAmountCents(Number(before.durationMinutes || 0), rateCents)
        : 0,
      updatedAt: nowIso,
    };
    transaction.set(sessionRef, after);
    transaction.set(auditRef, workTimeAuditPayload({
      action: decision === "approve" ? "session_approved" : "session_rejected",
      actor,
      sessionId: cleanId,
      staffUid: before.staffUid,
      before,
      after,
      reason,
    }));
    return { session: { id: cleanId, ...after } };
  });
}

async function adjustWorkSession({ actor, sessionId, startedAt, endedAt, breakMinutes = 0, note = "", reason = "" }) {
  const cleanId = String(sessionId || "").trim();
  if (!cleanId) throw httpError(400, "Work session required");
  if (!cleanText(reason, 500)) throw httpError(400, "Adjustment reason required");
  const sessionRef = db.collection("workSessions").doc(cleanId);
  const auditRef = db.collection("workTimeAudit").doc();
  const nowIso = new Date().toISOString();
  return db.runTransaction(async transaction => {
    const sessionSnap = await transaction.get(sessionRef);
    if (!sessionSnap.exists) throw httpError(404, "Work session not found");
    const before = sessionSnap.data();
    await assertFinancialDateOpen(transaction, before.startedDate || before.startedAt);
    let openPointerSnap = null;
    if (before.status === "open") {
      openPointerSnap = await transaction.get(openWorkSessionRef(before.staffUid));
    }
    const nextStart = String(startedAt || before.startedAt || "");
    const nextEnd = String(endedAt || before.endedAt || "");
    if (!nextEnd) throw httpError(400, "End time required");
    let durationMinutes;
    try {
      durationMinutes = workDurationMinutes({
        startedAt: nextStart,
        endedAt: nextEnd,
        breakMinutes: Number(breakMinutes || 0),
      });
    } catch (error) {
      throw httpError(400, error.message);
    }
    const after = {
      ...before,
      startedAt: new Date(nextStart).toISOString(),
      startedDate: localDate(new Date(nextStart), APP_TIME_ZONE),
      endedAt: new Date(nextEnd).toISOString(),
      status: "closed",
      breakMinutes: Number(breakMinutes || 0),
      durationMinutes,
      note: cleanText(note || before.note, 500),
      approvalStatus: "pending",
      approvalReason: "",
      hourlyRateCents: 0,
      payAmountCents: 0,
      reviewedAt: "",
      reviewedBy: null,
      updatedAt: nowIso,
    };
    transaction.set(sessionRef, after);
    if (openPointerSnap?.data()?.sessionId === cleanId) {
      transaction.delete(openWorkSessionRef(before.staffUid));
    }
    transaction.set(auditRef, workTimeAuditPayload({
      action: "session_adjusted",
      actor,
      sessionId: cleanId,
      staffUid: before.staffUid,
      before,
      after,
      reason,
    }));
    return { session: { id: cleanId, ...after } };
  });
}

async function commitInChunks(writes, chunkSize = 400) {
  for (let index = 0; index < writes.length; index += chunkSize) {
    const batch = db.batch();
    writes.slice(index, index + chunkSize).forEach(write => {
      if (write.type === "set") batch.set(write.ref, write.data, write.options || {});
      if (write.type === "update") batch.update(write.ref, write.data);
      if (write.type === "delete") batch.delete(write.ref);
    });
    await batch.commit();
  }
}

const teacherScopeMigrationRef = () => db.collection("securityMigrations").doc("teacherUidV1");

async function teacherScopeMigrationPlan() {
  const [usersSnap, studentsSnap, lessonsSnap, scheduleSnap] = await Promise.all([
    db.collection("users").get(),
    db.collection("students").get(),
    db.collection("lessons").get(),
    db.collection("schedule").get(),
  ]);
  const records = snapshot => snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
  return planTeacherScopeBackfill({
    users: records(usersSnap),
    students: records(studentsSnap),
    lessons: records(lessonsSnap),
    schedule: records(scheduleSnap),
  });
}

function publicTeacherScopePlan(plan) {
  return {
    readyToApply: plan.readyToApply,
    summary: plan.summary,
    directoryConflicts: plan.directoryConflicts,
    unresolved: Object.fromEntries(Object.entries(plan.unresolved).map(([name, records]) => [name, records.slice(0, 100)])),
    unresolvedTruncated: Object.fromEntries(Object.entries(plan.unresolved).map(([name, records]) => [name, records.length > 100])),
    unassigned: Object.fromEntries(Object.entries(plan.unassigned).map(([name, records]) => [name, records.slice(0, 100)])),
    unassignedTruncated: Object.fromEntries(Object.entries(plan.unassigned).map(([name, records]) => [name, records.length > 100])),
  };
}

async function applyTeacherScopeBackfill({ actor }) {
  const currentSnapshot = await teacherScopeMigrationRef().get();
  if (currentSnapshot.exists && currentSnapshot.data()?.readEnforced === true) {
    throw httpError(409, "Roll back teacher scope enforcement before applying the backfill again");
  }
  const plan = await teacherScopeMigrationPlan();
  if (!plan.readyToApply) {
    const error = httpError(409, "Teacher UID migration has unresolved or ambiguous records");
    error.details = publicTeacherScopePlan(plan);
    throw error;
  }
  const nowIso = new Date().toISOString();
  const writes = [];
  Object.entries(plan.patches).forEach(([collectionName, patches]) => {
    patches.forEach(patch => writes.push({
      type: "set",
      ref: db.collection(collectionName).doc(patch.id),
      data: {
        ...patch.data,
        teacherUidMigrationVersion: 1,
        teacherUidMigratedAt: nowIso,
      },
      options: { merge: true },
    }));
  });
  await commitInChunks(writes);
  const actorData = actorSnapshot(actor);
  await db.collection("securityConfig").doc("teacherDirectoryV1").set({
    version: 1,
    teachers: plan.teacherDirectory,
    updatedAt: nowIso,
    updatedBy: actorData,
  });
  await teacherScopeMigrationRef().set({
    version: 1,
    status: "backfilled",
    backfillComplete: true,
    readEnforced: false,
    summary: plan.summary,
    appliedWrites: writes.length,
    appliedAt: nowIso,
    appliedBy: actorData,
    updatedAt: nowIso,
  }, { merge: true });
  return { ...publicTeacherScopePlan(plan), appliedWrites: writes.length, readEnforced: false };
}

async function setTeacherScopeReadEnforcement({ actor, enabled }) {
  const nowIso = new Date().toISOString();
  const currentSnapshot = await teacherScopeMigrationRef().get();
  const current = currentSnapshot.exists ? currentSnapshot.data() : {};
  if (enabled) {
    const directorySnapshot = await db.collection("securityConfig").doc("teacherDirectoryV1").get();
    if (current.backfillComplete !== true || !directorySnapshot.exists) {
      throw httpError(409, "Teacher UID backfill must be applied before read enforcement");
    }
    const plan = await teacherScopeMigrationPlan();
    const patchCount = Object.values(plan.patches).reduce((sum, patches) => sum + patches.length, 0);
    if (!plan.readyToApply || patchCount > 0) {
      const error = httpError(409, "Teacher UID backfill must be complete before read enforcement");
      error.details = publicTeacherScopePlan(plan);
      throw error;
    }
  }
  if (!enabled && current.readEnforced !== true) {
    return { readEnforced: false, updatedAt: current.updatedAt || "", changed: false };
  }
  const backfillComplete = enabled ? true : current.backfillComplete === true;
  const actorData = actorSnapshot(actor);
  await teacherScopeMigrationRef().set({
    version: 1,
    status: enabled ? "enforced" : (backfillComplete ? "backfilled" : "not_started"),
    backfillComplete,
    readEnforced: Boolean(enabled),
    updatedAt: nowIso,
    updatedBy: actorData,
    ...(enabled
      ? { enforcedAt: nowIso, enforcedBy: actorData }
      : { rolledBackAt: nowIso, rolledBackBy: actorData }),
  }, { merge: true });
  return { readEnforced: Boolean(enabled), updatedAt: nowIso, changed: true };
}

async function recordStaffProgramHeartbeat({ actor, pageInstanceId = "", area = "" }) {
  const staff = actorSnapshot(actor);
  const cleanInstanceId = cleanText(pageInstanceId, 120);
  if (!cleanInstanceId || !/^[A-Za-z0-9_-]+$/.test(cleanInstanceId)) {
    throw httpError(400, "Valid page instance required");
  }
  const now = new Date();
  const nowIso = now.toISOString();
  const date = localDate(now, APP_TIME_ZONE);
  const dayRef = db.collection("staffProgramDays").doc(`${staff.uid}_${date}`);
  const presenceRef = staffProgramPresenceRef(staff.uid);

  return db.runTransaction(async transaction => {
    const [presenceSnap, daySnap] = await Promise.all([
      transaction.get(presenceRef),
      transaction.get(dayRef),
    ]);
    const previous = presenceSnap.exists ? presenceSnap.data() : {};
    const existingDay = daySnap.exists ? daySnap.data() : {};
    const creditedSeconds = previous.date === date
      ? heartbeatDeltaSeconds(previous.lastHeartbeatAt, nowIso)
      : 0;
    const activeSeconds = Math.max(0, Number(existingDay.activeSeconds) || 0) + creditedSeconds;
    const heartbeatCount = Math.max(0, Number(existingDay.heartbeatCount) || 0) + 1;

    transaction.set(dayRef, {
      staffUid: staff.uid,
      staffName: staff.name,
      staffRole: staff.role,
      date,
      activeSeconds,
      heartbeatCount,
      firstActiveAt: existingDay.firstActiveAt || nowIso,
      lastActiveAt: nowIso,
      updatedAt: nowIso,
    }, { merge: true });
    transaction.set(presenceRef, {
      staffUid: staff.uid,
      date,
      lastHeartbeatAt: nowIso,
      lastPageInstanceId: cleanInstanceId,
      lastArea: cleanText(area, 120),
      updatedAt: nowIso,
    });

    return {
      date,
      activeSeconds,
      creditedSeconds,
      heartbeatCount,
    };
  });
}

async function refreshOperationalAlerts({ actor = null } = {}) {
  const now = new Date();
  const nowIso = now.toISOString();
  const todayIso = localDate(now, APP_TIME_ZONE);
  const [invoiceSnap, taskSnap, sessionSnap, userSnap, existingSnap] = await Promise.all([
    db.collection("invoices").get(),
    db.collection("tasks").get(),
    db.collection("workSessions").get(),
    db.collection("users").get(),
    db.collection("assistantAlerts").get(),
  ]);
  const mapDocs = snap => snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  const alerts = buildOperationalAlerts({
    // the bell is read by every administrator: FIE invoices stay the owner's own
    invoices: issuerCore.companyOnly(mapDocs(invoiceSnap)),
    tasks: mapDocs(taskSnap),
    workSessions: mapDocs(sessionSnap),
    users: mapDocs(userSnap),
    nowIso,
    todayIso,
  });
  const activeIds = new Set(alerts.map(alert => alert.id));
  const existingById = new Map(existingSnap.docs.map(doc => [doc.id, doc.data()]));
  const writes = alerts.map(alert => ({
    type: "set",
    ref: db.collection("assistantAlerts").doc(alert.id),
    data: {
      ...alert,
      active: true,
      firstDetectedAt: existingById.get(alert.id)?.firstDetectedAt || nowIso,
      lastDetectedAt: nowIso,
      refreshedAt: nowIso,
      refreshedBy: actor ? actorSnapshot(actor) : { uid: "system", role: "system" },
      resolvedAt: "",
    },
    options: { merge: true },
  }));
  existingSnap.docs.forEach(doc => {
    if (doc.data()?.active && !activeIds.has(doc.id)) {
      writes.push({
        type: "update",
        ref: doc.ref,
        data: { active: false, resolvedAt: nowIso, refreshedAt: nowIso },
      });
    }
  });
  if (writes.length) await commitInChunks(writes);
  return {
    activeCount: alerts.length,
    criticalCount: alerts.filter(alert => alert.severity === "critical").length,
    refreshedAt: nowIso,
  };
}

const STUDENT_REFERENCE_COLLECTIONS = [
  "lessons",
  "homework",
  "schedule",
  "messages",
  "worksheetAssignments",
  "exerciseResults",
  "invoices",
  "liveClassrooms",
  "studentPackages",
  "studentTariffAssignments",
  "payments",
  "paymentLineAllocations",
  "payerCredits",
  "lessonRecordings",
  "liveLessonInvitations",
];
const STUDENT_ID_DOCUMENT_COLLECTIONS = [
  "studentInitialAssessments",
  "studentRevenuePlans",
];

async function getStudentMergeCandidates(input) {
  let normalized;
  try {
    normalized = normalizedStudentMergeInput(input);
  } catch (error) {
    throw httpError(400, error.message);
  }
  const ids = [normalized.primaryStudentId, ...normalized.duplicateStudentIds];
  const snapshots = await db.getAll(...ids.map(id => db.collection("students").doc(id)));
  const missingIds = snapshots.filter(snapshot => !snapshot.exists).map(snapshot => snapshot.id);
  if (missingIds.length) {
    const error = httpError(404, "Student profile not found");
    error.details = { missingIds };
    throw error;
  }
  const students = snapshots.map(snapshot => ({ id: snapshot.id, ...snapshot.data() }));
  const primary = students[0];
  if (primary.active === false && primary.mergedIntoStudentId) {
    throw httpError(409, "The selected primary profile is already archived");
  }
  const invalidDuplicates = students.slice(1).filter(student =>
    student.mergedIntoStudentId && student.mergedIntoStudentId !== primary.id
  );
  if (invalidDuplicates.length) {
    const error = httpError(409, "A duplicate is already linked to another primary profile");
    error.details = { duplicateIds: invalidDuplicates.map(student => student.id) };
    throw error;
  }
  const userSnapshots = await db.getAll(...ids.map(id => db.collection("users").doc(id)));
  const userDocumentIds = userSnapshots.filter(snapshot => snapshot.exists).map(snapshot => snapshot.id);
  return { ...normalized, students, primary, duplicates: students.slice(1), userDocumentIds };
}

async function studentMergePlan(input) {
  const candidates = await getStudentMergeCandidates(input);
  const duplicateIds = candidates.duplicateStudentIds;
  const ownership = studentMergeOwnership(candidates.students, candidates.userDocumentIds);
  const profileData = mergeStudentProfileData(candidates.primary, candidates.duplicates);
  const documents = [];
  for (const collectionName of STUDENT_REFERENCE_COLLECTIONS) {
    for (let index = 0; index < duplicateIds.length; index += 10) {
      const ids = duplicateIds.slice(index, index + 10);
      const snapshot = await db.collection(collectionName).where("studentId", "in", ids).get();
      snapshot.docs.forEach(doc => documents.push({ collectionName, id: doc.id }));
    }
  }
  const groupsById = new Map();
  for (const duplicateId of duplicateIds) {
    const snapshot = await db.collection("groups").where("students", "array-contains", duplicateId).get();
    snapshot.docs.forEach(doc => groupsById.set(doc.id, { id: doc.id, ...doc.data() }));
  }
  const singletonDocuments = [];
  for (const collectionName of STUDENT_ID_DOCUMENT_COLLECTIONS) {
    const primarySnapshot = await db.collection(collectionName).doc(candidates.primaryStudentId).get();
    let primaryWillExist = primarySnapshot.exists;
    for (const duplicateId of duplicateIds) {
      const sourceSnapshot = await db.collection(collectionName).doc(duplicateId).get();
      if (sourceSnapshot.exists) {
        singletonDocuments.push({
          collectionName,
          sourceId: duplicateId,
          copyToPrimary: !primaryWillExist,
          conflict: primaryWillExist,
        });
        primaryWillExist = true;
      }
    }
  }
  const counts = documents.reduce((result, document) => {
    result[document.collectionName] = (result[document.collectionName] || 0) + 1;
    return result;
  }, {});
  return {
    ...candidates,
    ownership,
    documents,
    groups: [...groupsById.values()],
    singletonDocuments,
    publicPlan: {
      primary: {
        id: candidates.primary.id,
        name: candidates.primary.name || "",
        email: candidates.primary.email || candidates.primary.parentEmail || "",
      },
      duplicates: candidates.duplicates.map(student => ({
        id: student.id,
        name: student.name || "",
        email: student.email || student.parentEmail || "",
      })),
      linkedStudentAccountCount: ownership.linkedUserIds.length,
      linkedParentAccountCount: ownership.linkedParentIds.length,
      dependentDocumentCounts: counts,
      groupCount: groupsById.size,
      copiedProfileDocumentCount: singletonDocuments.filter(item => item.copyToPrimary).length,
      profileConflictCount: singletonDocuments.filter(item => item.conflict).length,
      preservedProfileCount: profileData.snapshots.length,
      profileConflicts: profileData.conflicts,
      preservedAliases: {
        names: profileData.patch.nameAliases,
        emails: profileData.patch.emailAliases,
        phones: profileData.patch.phoneAliases,
      },
      totalReferenceCount: documents.length + groupsById.size + singletonDocuments.length,
    },
    profileData,
  };
}

async function previewStudentMerge(input) {
  const plan = await studentMergePlan(input);
  return plan.publicPlan;
}

// Finance v2 §1: move lesson prices off the student cards (readable by teachers and parents) into the
// admin/finance-only revenue plans. Preview first; apply is safe to repeat.
async function studentPricePrivacy({ actor, apply }) {
  const [studentsSnap, plansSnap] = await Promise.all([
    db.collection("students").get(),
    db.collection("studentRevenuePlans").get(),
  ]);
  const plan = planPricePrivacy(
    studentsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })),
    plansSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })),
  );
  if (!apply || !plan.actions.length) return { ...plan, applied: false };
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  for (let start = 0; start < plan.actions.length; start += 200) {
    const batch = db.batch();
    for (const action of plan.actions.slice(start, start + 200)) {
      if (action.createPlan) {
        batch.set(db.collection("studentRevenuePlans").doc(action.studentId), {
          studentId: action.studentId,
          studentName: action.studentName,
          lessonPriceCents: action.studentPriceCents,
          weeklyLessons: action.weeklyLessons,
          currency: "EUR",
          active: true,
          lessonMinutes: 60,
          billingMode: "current",
          chargeNoShow: true,
          validFrom: appToday(nowIso),
          priceHistory: [],
          updatedAt: nowIso,
          updatedBy: actorData.name || "",
          updatedByUid: actorData.uid,
        }, { merge: true });
      }
      batch.update(db.collection("students").doc(action.studentId),
        Object.fromEntries(action.fields.map(field => [field, FieldValue.delete()])));
    }
    await batch.commit();
  }
  await db.collection("activityLog").add({
    type: "finance.price_privacy_applied",
    label: `Tunnihinnad viidi ${plan.summary.students} õpilase kaardilt privaatsesse plaani`,
    byUid: actorData.uid,
    byName: actorData.name || "Administraator",
    createdAt: nowIso,
    date: appToday(nowIso),
    meta: plan.summary,
  });
  return { ...plan, applied: true };
}

// permanent: the duplicate cards (and their per-student singleton documents) are deleted after everything has been
// moved to the main card; the admin confirms by typing the main card's name. Otherwise they are only archived.
// Cards merged earlier were only archived (active: false, mergedIntoStudentId). Finish them: move anything still
// pointing at them to their main card and delete them. Preview lists them; apply runs the permanent merge per card.
async function purgeArchivedDuplicates({ actor, apply = false }) {
  const snapshot = await db.collection("students").where("mergedIntoStudentId", ">", "").get();
  const items = [];
  for (const doc of snapshot.docs) {
    const data = doc.data();
    const main = await db.collection("students").doc(data.mergedIntoStudentId).get();
    items.push({ id: doc.id, name: data.name || "", mainId: data.mergedIntoStudentId, mainName: main.exists ? main.data().name || "" : "", mainExists: main.exists });
  }
  const ready = items.filter(item => item.mainExists && item.mainId !== item.id);
  if (!apply) return { items, ready: ready.length, applied: false };
  const done = [];
  for (const item of ready) {
    await applyStudentMerge({ actor, primaryStudentId: item.mainId, duplicateStudentIds: [item.id], requestId: `purge-${item.id}`, permanent: true, confirmed: true });
    done.push(item.id);
  }
  return { items, ready: ready.length, deleted: done.length, applied: true };
}

function sameConfirmName(typed, name) {
  const norm = value => String(value || "").normalize("NFKC").trim().replace(/\s+/g, " ").toLocaleLowerCase("et");
  return Boolean(norm(name)) && norm(typed) === norm(name);
}

async function applyStudentMerge({ actor, primaryStudentId, duplicateStudentIds, requestId, permanent = false, confirmName = "", confirmed = false }) {
  const mutationId = cleanRequestId(requestId);
  let normalizedInput;
  try {
    normalizedInput = normalizedStudentMergeInput({ primaryStudentId, duplicateStudentIds });
  } catch (error) {
    throw httpError(400, error.message);
  }
  const operationRef = db.collection("studentMergeOperations").doc(mutationId);
  const existing = await operationRef.get();
  if (existing.exists) {
    const data = existing.data();
    if (data.primaryStudentId !== normalizedInput.primaryStudentId
      || JSON.stringify(data.duplicateStudentIds || []) !== JSON.stringify(normalizedInput.duplicateStudentIds)) {
      throw httpError(409, "requestId already used for another student merge");
    }
    if (data.status === "complete") return { ...data.result, idempotent: true };
  }

  const plan = await studentMergePlan(normalizedInput);
  if (permanent && !confirmed && !sameConfirmName(confirmName, plan.primary.name)) {
    throw httpError(400, "Kinnitamiseks kirjuta põhikaardi nimi täpselt");
  }
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  await operationRef.set({
    status: "running",
    primaryStudentId: plan.primaryStudentId,
    duplicateStudentIds: plan.duplicateStudentIds,
    preview: plan.publicPlan,
    startedAt: existing.exists ? existing.data().startedAt || nowIso : nowIso,
    updatedAt: nowIso,
    actor: actorData,
  }, { merge: true });

  try {
    const writes = plan.documents.map(document => ({
      type: "set",
      ref: db.collection(document.collectionName).doc(document.id),
      data: {
        studentId: plan.primaryStudentId,
        studentName: plan.primary.name || "",
        mergedFromStudentIds: FieldValue.arrayUnion(...plan.duplicateStudentIds),
        mergedStudentAt: nowIso,
        mergedStudentBy: actorData,
      },
      options: { merge: true },
    }));
    plan.groups.forEach(group => {
      writes.push({
        type: "set",
        ref: db.collection("groups").doc(group.id),
        data: {
          ...mergeGroupStudentReferences(group, plan.primaryStudentId, plan.duplicateStudentIds),
          mergedStudentAt: nowIso,
        },
        options: { merge: true },
      });
    });
    for (const item of plan.singletonDocuments.filter(document => document.copyToPrimary)) {
      const source = await db.collection(item.collectionName).doc(item.sourceId).get();
      if (!source.exists) continue;
      writes.push({
        type: "set",
        ref: db.collection(item.collectionName).doc(plan.primaryStudentId),
        data: {
          ...source.data(),
          studentId: plan.primaryStudentId,
          copiedFromStudentId: item.sourceId,
          mergedStudentAt: nowIso,
        },
        options: { merge: true },
      });
    }
    if (writes.length) await commitInChunks(writes);

    const primaryRef = db.collection("students").doc(plan.primaryStudentId);
    await db.runTransaction(async transaction => {
      const operationSnapshot = await transaction.get(operationRef);
      if (operationSnapshot.data()?.status === "complete") return;
      transaction.set(primaryRef, {
        ...plan.profileData.patch,
        linkedUserIds: plan.ownership.linkedUserIds,
        linkedParentIds: plan.ownership.linkedParentIds,
        profileConflictFields: plan.profileData.conflicts.map(conflict => conflict.field),
        mergedDuplicateIds: FieldValue.arrayUnion(...plan.duplicateStudentIds),
        active: true,
        mergedAt: nowIso,
        mergedBy: actorData,
        updatedAt: nowIso,
      }, { merge: true });
      plan.duplicates.forEach(duplicate => {
        if (permanent) {
          transaction.delete(db.collection("students").doc(duplicate.id));
          return;
        }
        transaction.set(db.collection("students").doc(duplicate.id), {
          active: false,
          mergedIntoStudentId: plan.primaryStudentId,
          mergedIntoStudentName: plan.primary.name || "",
          mergedAt: nowIso,
          mergedBy: actorData,
          updatedAt: nowIso,
        }, { merge: true });
      });
      const result = {
        ...plan.publicPlan,
        operationId: mutationId,
        completedAt: nowIso,
      };
      transaction.set(operationRef, {
        status: "complete",
        result,
        completedAt: nowIso,
        updatedAt: nowIso,
      }, { merge: true });
      transaction.set(db.collection("activityLog").doc(`student-merge-${mutationId}`), {
        type: "student.duplicates_merged",
        action: "student.duplicates_merged",
        studentId: plan.primaryStudentId,
        studentName: plan.primary.name || "",
        duplicateStudentIds: plan.duplicateStudentIds,
        duplicateStudentNames: plan.duplicates.map(duplicate => duplicate.name || ""),
        permanent: Boolean(permanent),
        linkedUserIds: plan.ownership.linkedUserIds,
        linkedParentIds: plan.ownership.linkedParentIds,
        actor: actorData,
        createdAt: nowIso,
        operationId: mutationId,
      });
    });
    if (permanent) {
      // per-student documents keyed by the duplicate id were copied to the main card above (or the main card had
      // its own); the duplicate's copies go away with the card
      const leftovers = plan.singletonDocuments.map(item => ({ type: "delete", ref: db.collection(item.collectionName).doc(item.sourceId) }));
      if (leftovers.length) await commitInChunks(leftovers);
    }
    return { ...plan.publicPlan, operationId: mutationId, completedAt: nowIso, idempotent: false };
  } catch (error) {
    await operationRef.set({ status: "failed", error: cleanText(error.message, 500), updatedAt: new Date().toISOString() }, { merge: true });
    throw error;
  }
}

async function mergeParentAccounts({ actor, primaryParentId, duplicateParentIds, requestId, preview = false }) {
  const primaryId = cleanText(primaryParentId, 180);
  const duplicateIds = uniqueIds(duplicateParentIds).filter(id => id !== primaryId);
  if (!primaryId || !duplicateIds.length) throw httpError(400, "Primary parent and duplicate accounts required");
  const allParentIds = [primaryId, ...duplicateIds];
  const userSnapshots = await db.getAll(...allParentIds.map(id => db.collection("users").doc(id)));
  const missingIds = userSnapshots.filter(snapshot => !snapshot.exists).map(snapshot => snapshot.id);
  if (missingIds.length) {
    const error = httpError(404, "Parent account not found");
    error.details = { missingIds };
    throw error;
  }
  const studentsById = new Map();
  for (const parentId of allParentIds) {
    for (const field of ["linkedParentId", "parentUid", "guardianUid"]) {
      const snapshot = await db.collection("students").where(field, "==", parentId).get();
      snapshot.docs.forEach(doc => studentsById.set(doc.id, { id: doc.id, ...doc.data() }));
    }
    const arraySnapshot = await db.collection("students").where("linkedParentIds", "array-contains", parentId).get();
    arraySnapshot.docs.forEach(doc => studentsById.set(doc.id, { id: doc.id, ...doc.data() }));
  }
  const publicPlan = { primaryParentId: primaryId, duplicateParentIds: duplicateIds, studentProfileCount: studentsById.size };
  if (preview) return publicPlan;
  const mutationId = cleanRequestId(requestId);
  const operationRef = db.collection("parentMergeOperations").doc(mutationId);
  const previous = await operationRef.get();
  if (previous.exists) {
    const previousData = previous.data() || {};
    if (previousData.primaryParentId !== primaryId
      || JSON.stringify(previousData.duplicateParentIds || []) !== JSON.stringify(duplicateIds)) {
      throw httpError(409, "requestId already used for another parent merge");
    }
    if (previousData.status === "complete") return { ...previousData.result, idempotent: true };
  }
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const writes = [...studentsById.values()].map(student => ({
    type: "set",
    ref: db.collection("students").doc(student.id),
    data: {
      linkedParentId: primaryId,
      parentUid: primaryId,
      linkedParentIds: uniqueIds([parentAccountIds(student), allParentIds]),
      updatedAt: nowIso,
    },
    options: { merge: true },
  }));
  duplicateIds.forEach(parentId => writes.push({
    type: "set",
    ref: db.collection("users").doc(parentId),
    data: { active: false, mergedIntoParentId: primaryId, parentMergedAt: nowIso, parentMergedBy: actorData },
    options: { merge: true },
  }));
  writes.push({
    type: "set",
    ref: db.collection("users").doc(primaryId),
    data: { mergedDuplicateParentIds: FieldValue.arrayUnion(...duplicateIds), parentMergedAt: nowIso, parentMergedBy: actorData },
    options: { merge: true },
  });
  await operationRef.set({ status: "running", ...publicPlan, actor: actorData, startedAt: nowIso });
  await commitInChunks(writes);
  const result = { ...publicPlan, operationId: mutationId, completedAt: nowIso };
  await operationRef.set({ status: "complete", result, completedAt: nowIso, updatedAt: nowIso }, { merge: true });
  return { ...result, idempotent: false };
}

async function studentOwnershipBackfill({ actor, apply = false }) {
  const [studentSnapshot, userSnapshot] = await Promise.all([
    db.collection("students").get(),
    db.collection("users").get(),
  ]);
  const userIds = new Set(userSnapshot.docs.map(doc => doc.id));
  const students = new Map(studentSnapshot.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() }]));
  const ownershipByPrimary = new Map();
  const unresolved = [];
  const targetFor = student => {
    if (!student.mergedIntoStudentId) return student.id;
    const target = students.get(student.mergedIntoStudentId);
    if (!target) {
      unresolved.push({ studentId: student.id, missingPrimaryStudentId: student.mergedIntoStudentId });
      return "";
    }
    return target.id;
  };
  students.forEach(student => {
    const targetId = targetFor(student);
    if (!targetId) return;
    const current = ownershipByPrimary.get(targetId) || { linkedUserIds: [], linkedParentIds: [] };
    current.linkedUserIds = uniqueIds([
      current.linkedUserIds,
      studentAccountIds(student),
      userIds.has(student.id) ? student.id : "",
    ]);
    current.linkedParentIds = uniqueIds([current.linkedParentIds, parentAccountIds(student)]);
    ownershipByPrimary.set(targetId, current);
  });
  const patches = [];
  ownershipByPrimary.forEach((ownership, studentId) => {
    const student = students.get(studentId) || {};
    const sameUsers = JSON.stringify(uniqueIds(student.linkedUserIds).sort()) === JSON.stringify([...ownership.linkedUserIds].sort());
    const sameParents = JSON.stringify(uniqueIds(student.linkedParentIds).sort()) === JSON.stringify([...ownership.linkedParentIds].sort());
    if (!sameUsers || !sameParents) patches.push({ studentId, ...ownership });
  });
  const result = {
    studentCount: students.size,
    patchCount: patches.length,
    unresolvedCount: unresolved.length,
    unresolved: unresolved.slice(0, 100),
    patches: apply ? undefined : patches.slice(0, 100),
  };
  if (!apply || !patches.length) return result;
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  await commitInChunks(patches.map(patch => ({
    type: "set",
    ref: db.collection("students").doc(patch.studentId),
    data: {
      linkedUserIds: patch.linkedUserIds,
      linkedParentIds: patch.linkedParentIds,
      ownershipBackfilledAt: nowIso,
      ownershipBackfilledBy: actorData,
      updatedAt: nowIso,
    },
    options: { merge: true },
  })));
  await db.collection("securityMigrations").doc("studentOwnershipV2").set({
    version: 2,
    status: unresolved.length ? "applied_with_warnings" : "complete",
    appliedAt: nowIso,
    appliedBy: actorData,
    patchCount: patches.length,
    unresolved,
  }, { merge: true });
  return { ...result, appliedAt: nowIso };
}

async function listFirebaseAuthUsers() {
  const users = [];
  let pageToken;
  do {
    const page = await admin.auth().listUsers(1000, pageToken);
    users.push(...page.users);
    pageToken = page.pageToken;
  } while (pageToken);
  return users;
}

function accountBootstrapKey(...values) {
  return crypto.createHash("sha256").update(values.map(value => String(value || "")).join("\n")).digest("hex").slice(0, 24);
}

function accountChildNames(value) {
  return [...new Set(String(value || "").split(/[,\n;|]+/).map(name => name.trim()).filter(Boolean))];
}

// A new student card for a self-registered account: the student's own card ("student") or a child card of a
// parent ("parent"). Used by the automatic bootstrap and by the administrator's „Loo uus kaart” on a link review.
function bootstrapStudentCardData({
  relationship, uid, email, displayName, student = {}, childName = "", isParent = false,
  preferredTeacher = "", teacherUid = "", source = "", nowIso,
}) {
  return {
    ...(relationship === "student" ? {
      linkedUserId: uid,
      studentUid: uid,
      linkedUserIds: [uid],
      isSelfStudent: true,
      name: student.name || displayName,
      email,
      targetLevel: "B1",
      grade: isParent ? "Täiskasvanu" : "",
      registrationSource: isParent ? "parent-as-student" : "self-service-server",
    } : {
      linkedParentId: uid,
      parentUid: uid,
      linkedParentIds: [uid],
      parentName: displayName,
      parentEmail: email,
      name: student.name || childName || "Õpilane",
      email: "",
      targetLevel: "A2",
      grade: "",
      registrationSource: "parent-self-service-server",
    }),
    phone: "",
    level: "A1",
    teacher: preferredTeacher,
    teacherUid,
    active: true,
    packageTotal: 0,
    packageUsed: 0,
    subject: "Eesti keel",
    group: "",
    profileStatus: "new",
    contactStatus: "new",
    contactOwner: preferredTeacher,
    contactLastAt: "",
    contactNotes: "Loodud kaitstud konto sidumise käigus",
    accountLinkSource: source,
    accountLinkedAt: nowIso,
    createdAt: appToday(nowIso),
    updatedAt: nowIso,
  };
}

const LINK_REVIEW_REASONS = {
  uid_multiple_students: "Konto on seotud mitme õpilase kaardiga",
  email_multiple_students: "Sama e-postiga on mitu õpilase kaarti",
  email_not_verified: "Sama e-postiga kaart on olemas, kuid konto e-post ei ole kinnitatud",
  student_has_another_login: "Sama e-postiga kaardil on juba teine konto",
  parent_uid_multiple_children_with_same_name: "Lapsevanemal on mitu sama nimega last",
  parent_child_name_variant: "Lapse nimi sarnaneb olemasoleva kaardiga",
  parent_email_not_verified: "Lapse kaart on olemas, kuid vanema e-post ei ole kinnitatud",
  parent_email_and_name_multiple_students: "Mitu sobivat lapse kaarti",
  parent_email_without_child_name: "Lapse nime ei sisestatud, kuid vanema e-postiga on lapse kaart",
  parent_email_other_child_name: "Vanema e-postiga on teise nimega lapse kaart",
  email_on_child_card: "Sama e-post on lapse kaardil: kas see on lapsevanema konto? Siis seo lapsevanemana",
  possible_existing_card: "Sarnane kaart on juba olemas (ka mitteaktiivne): kas see on sama inimene?",
  possible_existing_card_created: "Uus konto võib kuuluda olemasolevale kaardile: uus kaart on loodud, ava ühendamine, kui see on sama inimene",
};

// Administrator: registrations the automatic linking did not decide (possible duplicates). Shown in „Uued kontod”.
async function listAccountLinkReviews() {
  const snap = await db.collection("accountLinkReviews").where("status", "==", "pending").get();
  const reviews = snap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  const uids = [...new Set(reviews.map(review => review.uid).filter(Boolean))];
  const profiles = new Map((await Promise.all(uids.map(uid => db.collection("users").doc(uid).get())))
    .filter(doc => doc.exists).map(doc => [doc.id, doc.data()]));
  // a notice about a created card that was merged away or removed meanwhile (merged in „Õpilased”) is no longer shown
  const createdIds = [...new Set(reviews.map(review => review.createdStudentId).filter(Boolean))];
  const createdCards = new Map((await Promise.all(createdIds.map(id => db.collection("students").doc(id).get())))
    .map(doc => [doc.id, doc.exists ? doc.data() : null]));
  const settled = review => {
    if (!review.createdStudentId) return false;
    const card = createdCards.get(review.createdStudentId);
    return !card || Boolean(card.mergedIntoStudentId || card.mergedInto || card.deletedAt || card.purgedAt);
  };
  return reviews.filter(review => !settled(review)).map(review => {
    const profile = profiles.get(review.uid) || {};
    return {
      id: review.id,
      uid: review.uid,
      displayName: profile.displayName || review.displayName || review.email || "",
      email: review.email || profile.email || "",
      approvalStatus: profile.approvalStatus || "",
      relationship: review.relationship,
      childName: review.childName || "",
      reason: review.reason || "",
      reasonText: LINK_REVIEW_REASONS[review.reason] || review.reason || "",
      candidates: Array.isArray(review.candidates) ? review.candidates : [],
      createdStudentId: review.createdStudentId || "",
      createdStudentName: review.createdStudentName || "",
      detectedAt: review.lastDetectedAt || review.firstDetectedAt || "",
    };
  }).sort((a, b) => String(b.detectedAt).localeCompare(String(a.detectedAt)));
}

// „Loo uus kaart”: the administrator decided the registration is a new person (not a duplicate).
async function createStudentForLinkReview({ actor, reviewId }) {
  const cleanReviewId = cleanText(reviewId, 300);
  if (!cleanReviewId) throw httpError(400, "Review id required");
  const reviewRef = db.collection("accountLinkReviews").doc(cleanReviewId);
  const reviewSnap = await reviewRef.get();
  if (!reviewSnap.exists) throw httpError(404, "Review not found");
  const review = reviewSnap.data();
  if (review.status !== "pending") throw httpError(409, "Review already decided");
  const uid = cleanText(review.uid, 180);
  const relationship = review.relationship === "parent" ? "parent" : "student";
  let authUser;
  try { authUser = await admin.auth().getUser(uid); } catch (error) { throw httpError(404, "Firebase account not found"); }
  const profileSnap = await db.collection("users").doc(uid).get();
  const profile = profileSnap.exists ? profileSnap.data() : {};
  const roles = collectTrustedRoles(profile, { uid });
  const isParent = roles.has("parent");
  const email = normalizeAccountEmail(authUser.email || profile.email || review.email || "");
  const displayName = cleanText(profile.displayName || authUser.displayName || email || "Õpilane", 180);
  const childName = cleanText(review.childName, 180);
  if (relationship === "parent" && !childName) throw httpError(400, "Child name missing");
  const { name: preferredTeacher, uid: teacherUid } = accountCardTeacher(profile);
  const studentId = relationship === "student"
    ? `self_${uid}`
    : `parent_${uid}_${accountBootstrapKey(childName).slice(0, 12)}`;
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const batch = db.batch();
  batch.set(db.collection("students").doc(studentId), {
    ...bootstrapStudentCardData({
      relationship, uid, email, displayName, student: {}, childName, isParent,
      preferredTeacher, teacherUid, source: "admin_review_new_card", nowIso,
    }),
    accountLinkedBy: actorData,
  }, { merge: true });
  batch.set(db.collection("users").doc(uid), {
    linkedStudentIds: FieldValue.arrayUnion(studentId),
    accountLinkStatus: "linked",
    updatedAt: nowIso,
  }, { merge: true });
  batch.set(reviewRef, {
    status: "resolved", resolution: "admin_new_card", resolvedAt: nowIso, resolvedBy: actorData,
    resolvedStudentId: studentId, updatedAt: nowIso,
  }, { merge: true });
  batch.set(db.collection("activityLog").doc(), {
    type: "account.review_new_card", action: "account.review_new_card", uid, studentId, relationship,
    reviewId: cleanReviewId, actor: actorData, createdAt: nowIso,
  });
  await batch.commit();
  return { reviewId: cleanReviewId, uid, studentId, relationship, created: true };
}

async function dismissAccountLinkReview({ actor, reviewId }) {
  const cleanReviewId = cleanText(reviewId, 300);
  if (!cleanReviewId) throw httpError(400, "Review id required");
  const reviewRef = db.collection("accountLinkReviews").doc(cleanReviewId);
  const reviewSnap = await reviewRef.get();
  if (!reviewSnap.exists) throw httpError(404, "Review not found");
  const nowIso = new Date().toISOString();
  await reviewRef.set({ status: "dismissed", resolvedAt: nowIso, resolvedBy: actorSnapshot(actor), updatedAt: nowIso }, { merge: true });
  return { reviewId: cleanReviewId, dismissed: true };
}

async function bootstrapCurrentAccount({ decoded, profile, includeSelfStudent = false }) {
  if (isDisabledProfile(profile)) throw httpError(403, "Account disabled");
  const roles = collectTrustedRoles(profile, decoded);
  const isStudent = roles.has("student");
  const isParent = roles.has("parent");
  if (!isStudent && !isParent) return { status: "not_required", linkedStudentIds: [], reviews: [] };
  // a parent card merged into another one (functions/parent-merge.js): its login stays, but sign-in must not link the
  // children back to the archived card by e-mail or child name
  if (profile.mergedIntoParentId) return { status: "merged", linkedStudentIds: [], reviews: [] };
  const shouldBootstrapStudent = isStudent || (isParent && includeSelfStudent === true);

  const uid = decoded.uid;
  const email = normalizeAccountEmail(decoded.email || profile.email || "");
  const emailVerified = decoded.email_verified === true;
  const displayName = cleanText(profile.displayName || decoded.name || email || "Õpilane", 180);
  const childNames = accountChildNames(profile.childName);
  const phone = cleanText(profile.phone || "", 40);
  const [studentSnap, accountReviewSnap] = await Promise.all([
    db.collection("students").get(),
    db.collection("accountLinkReviews").where("uid", "==", uid).get(),
  ]);
  const students = studentSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  const existingReviews = new Map(accountReviewSnap.docs.map(doc => [doc.id, doc.data()]));
  const { name: preferredTeacher, uid: teacherUid } = accountCardTeacher(profile);
  const plans = [];
  if (shouldBootstrapStudent) plans.push({ relationship: "student", ...planStudentAccountBootstrap({ uid, email, emailVerified, displayName, phone, students }) });
  if (isParent) planParentChildBootstrap({ uid, email, emailVerified, displayName, phone, childNames, students, decidedChildNames: decidedReviewChildNames([...existingReviews.values()]) }).forEach(plan => plans.push({ relationship: "parent", ...plan }));

  const fingerprint = accountBootstrapKey(uid, [...roles].sort().join(","), childNames.map(name => name.toLowerCase()).sort().join("|"), email, includeSelfStudent ? "self" : "family");
  const auditRef = db.collection("activityLog").doc(`account-bootstrap-${fingerprint}`);
  const nowIso = new Date().toISOString();
  const linkedStudentIds = [];
  const createdStudentIds = [];
  const reviews = [];
  // created cards that may belong to an existing card: the administrator's notice, not a block (2026-11-09)
  const notices = [];
  const batch = db.batch();

  plans.forEach(plan => {
    if (plan.status === "review") {
      const reviewId = accountBootstrapKey(uid, plan.relationship, plan.childName || "", plan.reason);
      if (reviewAlreadyDecided(existingReviews.get(reviewId), plan)) return;
      reviews.push({ id: reviewId, relationship: plan.relationship, reason: plan.reason, childName: plan.childName || "", candidates: plan.candidates || [] });
      batch.set(db.collection("accountLinkReviews").doc(reviewId), {
        uid,
        email,
        displayName,
        relationship: plan.relationship,
        childName: plan.childName || "",
        reason: plan.reason,
        candidates: plan.candidates || [],
        candidateStudentIds: (plan.candidates || []).map(candidate => candidate.id),
        status: "pending",
        firstDetectedAt: nowIso,
        lastDetectedAt: nowIso,
        updatedAt: nowIso,
      }, { merge: true });
      return;
    }

    let studentId = plan.studentId || "";
    if (plan.status === "create") {
      studentId = plan.relationship === "student"
        ? `self_${uid}`
        : `parent_${uid}_${accountBootstrapKey(plan.childName || plan.student?.name).slice(0, 12)}`;
      const student = plan.student || {};
      const notice = possibleExistingNotice(plan, studentId);
      batch.set(db.collection("students").doc(studentId), {
        ...bootstrapStudentCardData({
          relationship: plan.relationship, uid, email, displayName, student, childName: plan.childName,
          isParent, preferredTeacher, teacherUid, source: plan.source, nowIso,
        }),
        // read by „Võimalikud topeltkaardid” (duplicateCandidates.js) and the „Vajab otsust” notice
        ...(notice ? { possibleExistingCardIds: notice.candidateStudentIds, possibleExistingCheckedAt: nowIso } : {}),
      }, { merge: true });
      createdStudentIds.push(studentId);
      if (notice) {
        const reviewId = accountBootstrapKey(uid, notice.relationship, notice.childName, notice.reason);
        if (!existingReviews.get(reviewId)?.resolvedBy) {
          notices.push({ id: reviewId, studentId, candidateCount: notice.candidates.length });
          batch.set(db.collection("accountLinkReviews").doc(reviewId), {
            uid, email, displayName, ...notice, status: "pending",
            firstDetectedAt: nowIso, lastDetectedAt: nowIso, updatedAt: nowIso,
          }, { merge: true });
        }
      }
    } else if (plan.status === "link") {
      batch.set(db.collection("students").doc(studentId), plan.relationship === "student" ? {
        linkedUserId: uid,
        studentUid: uid,
        linkedUserIds: FieldValue.arrayUnion(uid),
        ...(email ? { email } : {}),
        accountLinkSource: plan.source,
        accountLinkedAt: nowIso,
        updatedAt: nowIso,
      } : {
        linkedParentId: uid,
        parentUid: uid,
        linkedParentIds: FieldValue.arrayUnion(uid),
        parentName: displayName,
        parentEmail: email,
        accountLinkSource: plan.source,
        accountLinkedAt: nowIso,
        updatedAt: nowIso,
      }, { merge: true });
    }
    if (studentId) linkedStudentIds.push(studentId);
  });

  const uniqueStudentIds = uniqueIds(linkedStudentIds);
  batch.set(db.collection("users").doc(uid), {
    ...(uniqueStudentIds.length ? { linkedStudentIds: FieldValue.arrayUnion(...uniqueStudentIds) } : {}),
    accountLinkStatus: reviews.length ? "pending_review" : "linked",
    accountLinkReviewCount: reviews.length,
    accountBootstrapAt: nowIso,
    updatedAt: nowIso,
  }, { merge: true });
  batch.set(auditRef, {
    type: "account.bootstrap",
    action: "account.bootstrap",
    uid,
    email,
    roles: [...roles].sort(),
    linkedStudentIds: uniqueStudentIds,
    createdStudentIds,
    reviewIds: reviews.map(review => review.id),
    possibleExistingNoticeIds: notices.map(notice => notice.id),
    createdAt: nowIso,
    fingerprint,
  }, { merge: false });
  await batch.commit();
  const pendingReviewSnap = await db.collection("accountLinkReviews").where("uid", "==", uid).get();
  const linkedPlans = plans.filter(plan => plan.status !== "review" && plan.studentId || plan.status === "create");
  const linkedIds = new Set(uniqueStudentIds);
  const resolvedAt = new Date().toISOString();
  const reviewBatch = db.batch();
  let resolvedReviewCount = 0;
  pendingReviewSnap.docs.forEach(doc => {
    const review = doc.data();
    if (review.status !== "pending" || !reviewClosedByBootstrap(review)) return;
    const candidateMatch = (review.candidateStudentIds || []).some(id => linkedIds.has(id));
    const studentLinked = review.relationship === "student" && linkedPlans.some(plan => plan.relationship === "student");
    const parentNameLinked = review.relationship === "parent" && linkedPlans.some(plan =>
      plan.relationship === "parent" && normalizeAccountName(plan.childName) === normalizeAccountName(review.childName)
    );
    if (!candidateMatch && !studentLinked && !parentNameLinked) return;
    resolvedReviewCount += 1;
    reviewBatch.set(doc.ref, {
      status: "resolved",
      resolution: "bootstrap_exact_match",
      resolvedAt,
      resolvedStudentIds: uniqueStudentIds,
      updatedAt: resolvedAt,
    }, { merge: true });
  });
  if (resolvedReviewCount) await reviewBatch.commit();
  return {
    status: reviews.length ? "pending_review" : "linked",
    linkedStudentIds: uniqueStudentIds,
    createdStudentIds,
    reviews,
    // only a count: the candidate cards (other people's names) are for the administrator, never in this response
    possibleExistingCount: notices.length,
    resolvedReviewCount,
  };
}

async function previewDataQuality() {
  const [studentSnap, lessonSnap, invoiceSnap, groupSnap, userSnap, homeworkSnap, worksheetAssignmentSnap, accountReviewSnap, authUsers] = await Promise.all([
    db.collection("students").get(),
    db.collection("lessons").get(),
    db.collection("invoices").get(),
    db.collection("groups").get(),
    db.collection("users").get(),
    db.collection("homework").get(),
    db.collection("worksheetAssignments").get(),
    db.collection("accountLinkReviews").where("status", "==", "pending").get(),
    listFirebaseAuthUsers(),
  ]);
  const records = snapshot => snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  const students = records(studentSnap);
  // „Andmete kvaliteet” is shared by the administrators: FIE invoices stay the owner's own
  const lessons = records(lessonSnap);
  const invoices = issuerCore.companyOnly(records(invoiceSnap));
  const groups = records(groupSnap);
  const userProfileRecords = records(userSnap);
  const userProfiles = new Map(userProfileRecords.map(profile => [profile.id, profile]));
  const studentIds = new Set(students.map(student => student.id));
  const accountLinks = new Map();
  students.forEach(student => {
    studentAccountIds(student).forEach(uid => {
      const links = accountLinks.get(uid) || [];
      links.push({ studentId: student.id, studentName: student.name || "", relationship: "student" });
      accountLinks.set(uid, links);
    });
    parentAccountIds(student).forEach(uid => {
      const links = accountLinks.get(uid) || [];
      links.push({ studentId: student.id, studentName: student.name || "", relationship: "parent" });
      accountLinks.set(uid, links);
    });
  });
  const lessonQuality = classifyLessonDataQuality({ lessons, students, groups });
  const lessonSummary = lesson => ({
    id: lesson.id,
    studentId: lesson.studentId || "",
    studentName: lesson.studentName || lesson.name || "",
    groupId: lesson.groupId || "",
    groupName: lesson.groupName || "",
    date: lesson.date || lesson.lessonDate || "",
    teacher: lesson.teacher || "",
    status: lesson.status || "",
  });
  const orphanLessons = lessonQuality.orphanLessons.map(lessonSummary);
  const groupLessonsNeedingLink = lessonQuality.groupLessonsNeedingLink.map(lesson => ({
    ...lessonSummary(lesson),
    suggestedGroupId: lesson.suggestedGroupId || "",
    suggestedGroupName: lesson.suggestedGroupName || "",
    exactGroupMatch: lesson.exactGroupMatch === true,
    groupMatchCount: lesson.groupMatchCount || 0,
  }));
  const orphanInvoices = invoices.filter(invoice => {
    if (invoice.invoiceTargetType === "parent") return false;
    return !invoice.studentId || !studentIds.has(invoice.studentId);
  }).map(invoice => ({
    id: invoice.id,
    number: invoice.num || invoice.number || "",
    studentId: invoice.studentId || "",
    studentName: invoice.studentName || "",
    date: invoice.date || "",
    due: invoice.due || "",
    amount: Number(invoice.amount) || (Number(invoice.amountCents) || 0) / 100,
    status: invoice.status || "",
  }));
  const invalidInvoiceDates = invoices.filter(invoice =>
    /^\d{4}-\d{2}-\d{2}$/.test(String(invoice.date || ""))
      && /^\d{4}-\d{2}-\d{2}$/.test(String(invoice.due || ""))
      && invoice.due < invoice.date
  ).map(invoice => ({
    id: invoice.id,
    number: invoice.num || invoice.number || "",
    studentId: invoice.studentId || "",
    studentName: invoice.studentName || "",
    date: invoice.date,
    due: invoice.due,
  }));
  const orphanHomework = classifyStudentOwnedRecords({ records: records(homeworkSnap), students }).map(item => ({
    id: item.id,
    studentId: item.studentId || "",
    studentName: item.studentName || "",
    date: item.date || item.createdAt || "",
    due: item.due || "",
    title: item.task || item.title || "",
    status: item.status || "",
  }));
  const orphanWorksheetAssignments = classifyStudentOwnedRecords({ records: records(worksheetAssignmentSnap), students }).map(item => ({
    id: item.id,
    studentId: item.studentId || "",
    studentName: item.studentName || "",
    date: item.assignedAt || item.createdAt || "",
    title: item.title || item.worksheetTitle || item.materialTitle || "",
    status: item.status || "",
  }));
  const accountIntegrity = classifyAccountIntegrity({
    students,
    userProfiles: userProfileRecords,
    authUsers: authUsers.map(user => ({ uid: user.uid, email: user.email || "" })),
  });
  const accounts = authUsers.map(authUser => {
    const profile = userProfiles.get(authUser.uid) || {};
    const roles = [...collectTrustedRoles(profile, authUser.customClaims || {})];
    return {
      uid: authUser.uid,
      email: authUser.email || profile.email || "",
      displayName: authUser.displayName || profile.displayName || profile.name || "",
      disabled: authUser.disabled === true || profile.disabled === true,
      role: profile.role || "",
      roles: uniqueIds([roles, profile.roles]),
      financeAccess: roles.includes("admin") || SUPER_ADMIN_EMAILS.has(String(authUser.email || "").toLowerCase()),
      links: accountLinks.get(authUser.uid) || [],
      createdAt: authUser.metadata?.creationTime || "",
      lastSignInAt: authUser.metadata?.lastSignInTime || "",
    };
  });
  const unlinkedAccounts = accounts.filter(account => {
    if (account.links.length || account.disabled) return false;
    if (account.roles.some(role => STAFF_ROLES.has(role))) return false;
    return account.role === "student" || account.role === "parent" || account.roles.includes("student") || account.roles.includes("parent");
  });
  const duplicateGroups = findStudentDuplicateGroups(students);
  const pendingAccountReviews = records(accountReviewSnap);
  return {
    generatedAt: new Date().toISOString(),
    students: students.filter(student => student.active !== false).map(student => ({
      id: student.id,
      name: student.name || "",
      email: student.email || student.contactEmail || "",
      linkedUserIds: studentAccountIds(student),
      linkedParentIds: parentAccountIds(student),
    })),
    groups: groups.filter(group => group.active !== false).map(group => ({
      id: group.id,
      name: group.name || "",
      teacher: group.teacher || "",
      studentCount: Array.isArray(group.students) ? group.students.length : 0,
    })),
    orphanLessons,
    groupLessonsNeedingLink,
    orphanInvoices,
    orphanHomework,
    orphanWorksheetAssignments,
    invalidInvoiceDates,
    unlinkedAccounts,
    accounts,
    duplicateGroups,
    pendingAccountReviews,
    ...accountIntegrity,
    summary: {
      orphanLessonCount: orphanLessons.length,
      groupLessonLinkCount: groupLessonsNeedingLink.length,
      linkedGroupLessonCount: lessonQuality.linkedGroupLessonCount,
      orphanInvoiceCount: orphanInvoices.length,
      orphanHomeworkCount: orphanHomework.length,
      orphanWorksheetAssignmentCount: orphanWorksheetAssignments.length,
      invalidInvoiceDateCount: invalidInvoiceDates.length,
      unlinkedAccountCount: unlinkedAccounts.length,
      duplicateGroupCount: duplicateGroups.length,
      missingAuthLinkCount: accountIntegrity.missingAuthLinks.length,
      studentAccountConflictCount: accountIntegrity.studentAccountConflicts.length,
      orphanUserProfileCount: accountIntegrity.orphanUserProfiles.length,
      brokenProfileStudentLinkCount: accountIntegrity.brokenProfileStudentLinks.length,
      pendingAccountReviewCount: pendingAccountReviews.length,
    },
  };
}

async function linkDataQualityGroupLesson({ actor, lessonId, groupId, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanLessonId = cleanText(lessonId, 180);
  const cleanGroupId = cleanText(groupId, 180);
  if (!cleanLessonId || !cleanGroupId) throw httpError(400, "Exact lesson and group IDs required");
  const lessonRef = db.collection("lessons").doc(cleanLessonId);
  const groupRef = db.collection("groups").doc(cleanGroupId);
  const auditRef = db.collection("activityLog").doc(`group-lesson-link-${mutationId}`);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const [existingAudit, lessonSnap, groupSnap] = await Promise.all([
      transaction.get(auditRef),
      transaction.get(lessonRef),
      transaction.get(groupRef),
    ]);
    if (existingAudit.exists) return { idempotent: true, lessonId: cleanLessonId, groupId: cleanGroupId };
    if (!lessonSnap.exists) throw httpError(404, "Lesson not found");
    if (!groupSnap.exists || groupSnap.data().active === false) throw httpError(404, "Active group not found");
    const lesson = lessonSnap.data();
    const group = groupSnap.data();
    const currentGroupId = String(lesson.groupId || "").trim();
    if (currentGroupId && currentGroupId !== cleanGroupId) throw httpError(409, "Lesson is already linked to another group");
    const lessonGroupName = lesson.groupName || lesson.studentName || lesson.name || "";
    if (normalizedIdentity(lessonGroupName) !== normalizedIdentity(group.name)) {
      throw httpError(409, "Lesson and group names must match exactly");
    }
    if (lesson.date) await assertFinancialDateOpen(transaction, lesson.date);
    transaction.set(lessonRef, {
      groupId: cleanGroupId,
      groupName: group.name || "",
      isGroup: true,
      lessonAudienceType: "group",
      groupLinkCorrectedAt: nowIso,
      groupLinkCorrectedBy: actorData,
      groupLinkCorrectionId: mutationId,
      previousGroupId: currentGroupId,
      updatedAt: nowIso,
    }, { merge: true });
    transaction.create(auditRef, {
      type: "lesson.group_link_corrected",
      action: "lesson.group_link_corrected",
      entityType: "lesson",
      entityId: cleanLessonId,
      previousGroupId: currentGroupId,
      groupId: cleanGroupId,
      groupName: group.name || "",
      actor: actorData,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { idempotent: false, lessonId: cleanLessonId, groupId: cleanGroupId, groupName: group.name || "" };
  });
}

async function relinkDataQualityRecord({ actor, entityType, entityId, studentId, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const type = String(entityType || "").trim();
  const collectionName = {
    lesson: "lessons",
    invoice: "invoices",
    homework: "homework",
    worksheetAssignment: "worksheetAssignments",
  }[type] || "";
  if (!collectionName) throw httpError(400, "Valid entityType required");
  const cleanEntityId = cleanText(entityId, 180);
  const cleanStudentId = cleanText(studentId, 180);
  if (!cleanEntityId || !cleanStudentId) throw httpError(400, "Exact entity and student IDs required");
  const entityRef = db.collection(collectionName).doc(cleanEntityId);
  const studentRef = db.collection("students").doc(cleanStudentId);
  const auditRef = db.collection("activityLog").doc(`data-link-${mutationId}`);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const [existingAudit, entitySnap, studentSnap] = await Promise.all([
      transaction.get(auditRef),
      transaction.get(entityRef),
      transaction.get(studentRef),
    ]);
    if (existingAudit.exists) return { idempotent: true, entityId: cleanEntityId, studentId: cleanStudentId };
    if (!entitySnap.exists) throw httpError(404, "Record not found");
    // a record moves only to an active card, never to one in the trash or merged away (linkCardRefusal as "student")
    const refusal = require("./parent-invite-core").linkCardRefusal(studentSnap.exists ? { id: studentSnap.id, ...studentSnap.data() } : null, "student");
    if (refusal) throw httpError(refusal.status, refusal.message);
    const entity = entitySnap.data();
    if (type === "lesson" && entity.date) await assertFinancialDateOpen(transaction, entity.date);
    if (type === "invoice" && entity.date) await assertFinancialDateOpen(transaction, entity.date);
    const previousStudentId = entity.studentId || "";
    transaction.set(entityRef, {
      studentId: cleanStudentId,
      studentName: studentSnap.data().name || "",
      dataLinkCorrectedAt: nowIso,
      dataLinkCorrectedBy: actorData,
      dataLinkCorrectionId: mutationId,
      previousStudentId,
      updatedAt: nowIso,
    }, { merge: true });
    transaction.create(auditRef, {
      type: `${type}.student_link_corrected`,
      action: `${type}.student_link_corrected`,
      entityType: type,
      entityId: cleanEntityId,
      previousStudentId,
      studentId: cleanStudentId,
      studentName: studentSnap.data().name || "",
      actor: actorData,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { idempotent: false, entityId: cleanEntityId, studentId: cleanStudentId };
  });
}

async function correctInvoiceDueDate({ actor, invoiceId, due, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanInvoiceId = cleanText(invoiceId, 180);
  const cleanDue = validIsoDate(due, "due");
  const cleanReason = cleanText(reason, 500);
  if (!cleanInvoiceId || !cleanReason) throw httpError(400, "Invoice and correction reason required");
  const invoiceRef = db.collection("invoices").doc(cleanInvoiceId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const [auditSnap, invoiceSnap] = await Promise.all([transaction.get(auditRef), transaction.get(invoiceRef)]);
    if (auditSnap.exists) return { invoice: { id: invoiceSnap.id, ...invoiceSnap.data() }, idempotent: true };
    if (!invoiceSnap.exists) throw httpError(404, "Invoice not found");
    const invoice = invoiceSnap.data();
    assertInvoiceVisible(actor, invoice);
    if (invoice.status === "Tühistatud") throw httpError(409, "Cancelled invoice cannot be corrected");
    await assertFinancialDateOpen(transaction, invoice.date || cleanDue);
    if (invoice.date && cleanDue < invoice.date) throw httpError(400, "Due date cannot be before invoice date");
    const history = [...(Array.isArray(invoice.dueDateHistory) ? invoice.dueDateHistory : []), {
      from: invoice.due || "",
      to: cleanDue,
      reason: cleanReason,
      correctedAt: nowIso,
      correctedBy: actorData,
      requestId: mutationId,
    }].slice(-20);
    transaction.update(invoiceRef, { due: cleanDue, dueDateHistory: history, updatedAt: nowIso });
    transaction.create(issuerCore.isFieInvoice(invoice) ? db.collection("fieAudit").doc(mutationId) : auditRef, {
      entityType: "invoice",
      entityId: cleanInvoiceId,
      action: "invoice.due_date_corrected",
      previousDue: invoice.due || "",
      due: cleanDue,
      actor: actorData,
      reason: cleanReason,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { invoice: { id: cleanInvoiceId, ...invoice, due: cleanDue, dueDateHistory: history }, idempotent: false };
  });
}

async function linkAccountToStudent({ actor, uid, studentId, relationship, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanUid = cleanText(uid, 180);
  const cleanStudentId = cleanText(studentId, 180);
  const cleanRelationship = String(relationship || "").trim();
  if (!cleanUid || !cleanStudentId || !["student", "parent"].includes(cleanRelationship)) {
    throw httpError(400, "Exact account, student, and relationship required");
  }
  let authUser;
  try { authUser = await admin.auth().getUser(cleanUid); } catch (error) { throw httpError(404, "Firebase account not found"); }
  const studentRef = db.collection("students").doc(cleanStudentId);
  const userRef = db.collection("users").doc(cleanUid);
  const auditRef = db.collection("activityLog").doc(`account-link-${mutationId}`);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const result = await db.runTransaction(async transaction => {
    const [auditSnap, studentSnap, userSnap] = await Promise.all([
      transaction.get(auditRef), transaction.get(studentRef), transaction.get(userRef),
    ]);
    if (auditSnap.exists) return { uid: cleanUid, studentId: cleanStudentId, relationship: cleanRelationship, idempotent: true };
    // a parent may be linked to an archived card, never to one in the trash or merged away; a student's own login
    // only to an active card (parent-invite-core.js linkCardRefusal, Oleksiy 2026-11-06)
    const refusal = require("./parent-invite-core").linkCardRefusal(studentSnap.exists ? { id: studentSnap.id, ...studentSnap.data() } : null, cleanRelationship);
    if (refusal) throw httpError(refusal.status, refusal.message);
    const student = studentSnap.data();
    const profile = userSnap.exists ? userSnap.data() : {};
    const existingRole = String(profile.role || "").toLowerCase();
    // keep the roles the account already has (a student who is also a parent keeps both)
    const profileRoles = uniqueIds([...(Array.isArray(profile.roles) ? profile.roles : []), existingRole, profile.studentRole === true ? "student" : "", cleanRelationship]);
    const nextRole = STAFF_ROLES.has(existingRole) ? existingRole : existingRole || cleanRelationship;
    const studentPatch = cleanRelationship === "student" ? {
      linkedUserIds: uniqueIds([studentAccountIds(student), cleanUid]),
      linkedUserId: student.linkedUserId || cleanUid,
      studentUid: student.studentUid || cleanUid,
    } : {
      linkedParentIds: uniqueIds([parentAccountIds(student), cleanUid]),
      linkedParentId: student.linkedParentId || cleanUid,
      parentUid: student.parentUid || cleanUid,
    };
    transaction.set(studentRef, { ...studentPatch, accountLinkedAt: nowIso, accountLinkedBy: actorData, updatedAt: nowIso }, { merge: true });
    transaction.set(userRef, {
      uid: cleanUid,
      email: authUser.email || profile.email || "",
      displayName: authUser.displayName || profile.displayName || profile.name || "",
      role: nextRole,
      roles: profileRoles,
      linkedStudentIds: FieldValue.arrayUnion(cleanStudentId),
      accountLinkedAt: nowIso,
      accountLinkedBy: actorData,
      updatedAt: nowIso,
    }, { merge: true });
    transaction.create(auditRef, {
      type: "account.student_linked",
      action: "account.student_linked",
      uid: cleanUid,
      email: authUser.email || "",
      studentId: cleanStudentId,
      studentName: student.name || "",
      relationship: cleanRelationship,
      actor: actorData,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { uid: cleanUid, studentId: cleanStudentId, studentName: student.name || "", relationship: cleanRelationship, idempotent: false, roles: profileRoles };
  });
  // a second role (a student who is also a parent) only counts when it is signed: the client and the server read
  // multi-role access from custom claims, never from the client-readable profile (owner 2026-10-14, Helena Kovalchuk)
  const signedRoles = (result.roles || []).filter(role => role === "student" || role === "parent");
  if (!result.idempotent && signedRoles.length > 1) {
    const claims = authUser.customClaims || {};
    const merged = uniqueIds([Array.isArray(claims.roles) ? claims.roles : [], signedRoles]);
    if (merged.length !== (claims.roles || []).length) await admin.auth().setCustomUserClaims(cleanUid, { ...claims, roles: merged });
  }
  const pendingReviews = await db.collection("accountLinkReviews").where("uid", "==", cleanUid).get();
  const resolvedAt = new Date().toISOString();
  const reviewBatch = db.batch();
  let resolvedReviewCount = 0;
  pendingReviews.docs.forEach(doc => {
    const review = doc.data();
    if (review.status !== "pending" || review.relationship !== cleanRelationship) return;
    const candidateMatch = (review.candidateStudentIds || []).includes(cleanStudentId);
    const nameMatch = cleanRelationship === "parent"
      && String(review.childName || "").trim().toLowerCase() === String(result.studentName || "").trim().toLowerCase();
    if (cleanRelationship === "student" || candidateMatch || nameMatch) {
      resolvedReviewCount += 1;
      reviewBatch.set(doc.ref, {
        status: "resolved",
        resolvedAt,
        resolvedBy: actorData,
        resolvedStudentId: cleanStudentId,
        resolutionRequestId: mutationId,
        updatedAt: resolvedAt,
      }, { merge: true });
    }
  });
  if (resolvedReviewCount) await reviewBatch.commit();
  const remainingReviewCount = pendingReviews.docs.filter(doc => {
    const review = doc.data();
    if (review.status !== "pending") return false;
    if (review.relationship !== cleanRelationship) return true;
    const candidateMatch = (review.candidateStudentIds || []).includes(cleanStudentId);
    const nameMatch = cleanRelationship === "parent"
      && String(review.childName || "").trim().toLowerCase() === String(result.studentName || "").trim().toLowerCase();
    return !(cleanRelationship === "student" || candidateMatch || nameMatch);
  }).length;
  await userRef.set({
    accountLinkStatus: remainingReviewCount ? "pending_review" : "linked",
    accountLinkReviewCount: remainingReviewCount,
    updatedAt: resolvedAt,
  }, { merge: true });
  return { ...result, resolvedReviewCount };
}

async function setAccountDisabled({ actor, uid, disabled, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanUid = cleanText(uid, 180);
  const nextDisabled = disabled === true;
  const cleanReason = cleanText(reason, 500);
  if (!cleanUid || !cleanReason) throw httpError(400, "Account and reason required");
  if (cleanUid === actor.decoded.uid) throw httpError(409, "You cannot disable your own account");
  const auditRef = db.collection("activityLog").doc(`account-status-${mutationId}`);
  const existingAudit = await auditRef.get();
  if (existingAudit.exists) {
    const data = existingAudit.data();
    if (data.uid !== cleanUid || data.disabled !== nextDisabled) throw httpError(409, "requestId already used for another account change");
    return { uid: cleanUid, disabled: nextDisabled, idempotent: true };
  }
  let authUser;
  try { authUser = await admin.auth().getUser(cleanUid); } catch (error) { throw httpError(404, "Firebase account not found"); }
  if (SUPER_ADMIN_EMAILS.has(String(authUser.email || "").toLowerCase())) throw httpError(409, "Super administrator account cannot be disabled here");
  await admin.auth().updateUser(cleanUid, { disabled: nextDisabled });
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  await db.collection("users").doc(cleanUid).set({
    disabled: nextDisabled,
    active: !nextDisabled,
    accountStatusChangedAt: nowIso,
    accountStatusChangedBy: actorData,
    accountStatusReason: cleanReason,
    updatedAt: nowIso,
  }, { merge: true });
  await auditRef.create({
    type: nextDisabled ? "account.disabled" : "account.enabled",
    action: nextDisabled ? "account.disabled" : "account.enabled",
    uid: cleanUid,
    email: authUser.email || "",
    disabled: nextDisabled,
    actor: actorData,
    reason: cleanReason,
    createdAt: nowIso,
    requestId: mutationId,
  });
  return { uid: cleanUid, disabled: nextDisabled, idempotent: false };
}

async function teacherFutureScheduleClearPlan({ actor, fromDate, operationId = "preview", includeExternalGoogle = false }) {
  const cleanFromDate = validIsoDate(fromDate, "fromDate");
  const actorData = actorSnapshot(actor);
  const [scheduleSnap, groupsSnap] = await Promise.all([
    db.collection("schedule").get(),
    db.collection("groups").get(),
  ]);
  const records = snapshot => snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  return planTeacherFutureScheduleClear({
    schedule: records(scheduleSnap),
    groups: records(groupsSnap),
    teacherUid: actorData.uid,
    teacherName: actorData.name,
    fromDate: cleanFromDate,
    nowIso: new Date().toISOString(),
    operationId,
    includeExternalGoogle,
  });
}

function publicTeacherFutureScheduleClearPlan(plan) {
  return {
    fromDate: plan.fromDate,
    teacherName: plan.teacherName,
    summary: plan.summary,
  };
}

async function applyTeacherFutureScheduleClear({ actor, fromDate, requestId, confirmed, includeExternalGoogle = false }) {
  if (confirmed !== true) throw httpError(400, "Explicit confirmation required");
  const mutationId = cleanRequestId(requestId);
  const cleanFromDate = validIsoDate(fromDate, "fromDate");
  const actorData = actorSnapshot(actor);
  const auditRef = db.collection("activityLog").doc(`schedule-future-clear-${mutationId}`);
  const existingAudit = await auditRef.get();
  if (existingAudit.exists) {
    const audit = existingAudit.data();
    if (audit.fromDate !== cleanFromDate || audit.actor?.uid !== actorData.uid) {
      throw httpError(409, "requestId already used for another schedule operation");
    }
    return { ...(audit.result || {}), idempotent: true };
  }

  const preview = await teacherFutureScheduleClearPlan({
    actor,
    fromDate: cleanFromDate,
    operationId: mutationId,
    includeExternalGoogle,
  });
  const nowIso = new Date().toISOString();
  const actualKinds = { cancel_single: 0, cancel_series: 0, truncate_series: 0, cancel_external_google: 0 };
  let scheduleCount = 0;
  let groupLessonCount = 0;
  let groupDocumentCount = 0;

  const applyScheduleRecord = async item => db.runTransaction(async transaction => {
    const ref = db.collection("schedule").doc(item.id);
    const snap = await transaction.get(ref);
    if (!snap.exists) return null;
    const currentPlan = planTeacherFutureScheduleClear({
      schedule: [{ id: snap.id, ...snap.data() }],
      groups: [],
      teacherUid: actorData.uid,
      teacherName: actorData.name,
      fromDate: cleanFromDate,
      nowIso,
      operationId: mutationId,
      includeExternalGoogle,
    });
    const current = currentPlan.schedulePatches[0];
    if (!current) return null;
    transaction.update(ref, current.patch);
    return { kind: current.kind, schedule: { id: snap.id, ...snap.data() } };
  });
  for (let index = 0; index < preview.schedulePatches.length; index += 10) {
    const changes = await Promise.all(preview.schedulePatches.slice(index, index + 10).map(applyScheduleRecord));
    for (const change of changes.filter(Boolean)) {
      scheduleCount += 1;
      actualKinds[change.kind] = (actualKinds[change.kind] || 0) + 1;
      if (change.kind === "cancel_external_google") {
        await queueGoogleEventDeletion(change.schedule.id, change.schedule, "Teacher cleared future schedule in KeeleSepp");
      }
    }
  }

  for (const item of preview.groupPatches) {
    const changed = await db.runTransaction(async transaction => {
      const ref = db.collection("groups").doc(item.id);
      const snap = await transaction.get(ref);
      if (!snap.exists) return 0;
      const currentPlan = planTeacherFutureScheduleClear({
        schedule: [],
        groups: [{ id: snap.id, ...snap.data() }],
        teacherUid: actorData.uid,
        teacherName: actorData.name,
        fromDate: cleanFromDate,
        nowIso,
        operationId: mutationId,
      });
      const current = currentPlan.groupPatches[0];
      if (!current) return 0;
      transaction.update(ref, {
        lessons: current.lessons,
        futureScheduleClearedAt: nowIso,
        futureScheduleClearedFrom: cleanFromDate,
        futureScheduleClearedByUid: actorData.uid,
        futureScheduleClearOperationId: mutationId,
        updatedAt: nowIso,
      });
      return current.changedLessonCount;
    });
    if (changed > 0) {
      groupDocumentCount += 1;
      groupLessonCount += changed;
    }
  }

  const summary = {
    scheduleCount,
    groupLessonCount,
    groupDocumentCount,
    totalCount: scheduleCount + groupLessonCount,
    externalGoogleCount: preview.summary.externalGoogleCount,
    cancelledSingleCount: actualKinds.cancel_single || 0,
    cancelledSeriesCount: actualKinds.cancel_series || 0,
    truncatedSeriesCount: actualKinds.truncate_series || 0,
    cancelledExternalGoogleCount: actualKinds.cancel_external_google || 0,
  };
  let googleDeletion = { deleted: 0, failed: 0 };
  if (summary.cancelledExternalGoogleCount > 0) {
    const connection = await loadCalendarConnection(actorData.uid, { migrateLegacy: true });
    if (calendarConnectionCanWrite(connection)) {
      googleDeletion = await flushCalendarSyncOutbox(actorData.uid, connection);
    }
  }
  const result = {
    fromDate: cleanFromDate,
    teacherName: actorData.name,
    summary,
    completedAt: nowIso,
    operationId: mutationId,
    googleDeletion,
  };
  await auditRef.create({
    type: "schedule.future_cleared",
    action: "schedule.future_cleared",
    label: "Tulevane tunniplaan eemaldati alates valitud nädalast",
    fromDate: cleanFromDate,
    actor: actorData,
    summary,
    result,
    createdAt: nowIso,
    date: appToday(nowIso),
    operationId: mutationId,
  });
  return { ...result, idempotent: false };
}

function scheduleSyncRecoveryWindow(fromIso, toIso) {
  const from = new Date(String(fromIso || ""));
  const to = new Date(String(toIso || ""));
  if (Number.isNaN(from.getTime()) || Number.isNaN(to.getTime()) || to <= from) {
    throw httpError(400, "Valid recovery time window required");
  }
  if (to.getTime() - from.getTime() > 15 * 60 * 1000) {
    throw httpError(400, "Recovery time window cannot exceed 15 minutes");
  }
  return { fromIso: from.toISOString(), toIso: to.toISOString() };
}

async function previewScheduleSyncRecovery({ actor, fromIso, toIso }) {
  const window = scheduleSyncRecoveryWindow(fromIso, toIso);
  const actorData = actorSnapshot(actor);
  const snap = await db.collection("schedule").get();
  const items = snap.docs.map(doc => ({ id: doc.id, ...doc.data() })).filter(item => {
    const cancelledAt = String(item.gcalDeletedInGoogleAt || "");
    return item.status === "Tühistatud"
      && !item.gcalSyncRecoveredAt
      && cancelledAt >= window.fromIso
      && cancelledAt <= window.toIso
      && teacherOwnsRecord(item, actorData.uid, actorData.name);
  }).sort((left, right) => String(left.date || left.startDate || "").localeCompare(String(right.date || right.startDate || ""))
    || String(left.time || "").localeCompare(String(right.time || "")));
  return {
    ...window,
    teacherName: actorData.name,
    count: items.length,
    items: items.map(item => ({
      id: item.id,
      studentId: String(item.studentId || ""),
      studentName: String(item.studentName || ""),
      date: String(item.date || item.startDate || ""),
      day: String(item.day || ""),
      time: String(item.time || ""),
      recurring: Boolean(item.recurring),
      cancelledAt: String(item.gcalDeletedInGoogleAt || ""),
    })),
  };
}

async function previewLatestScheduleSyncRecovery({ actor }) {
  const actorData = actorSnapshot(actor);
  const cutoffIso = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const snap = await db.collection("schedule").get();
  const cancelledTimes = snap.docs.map(doc => doc.data()).filter(item =>
    item.status === "Tühistatud"
      && !item.gcalSyncRecoveredAt
      && String(item.gcalDeletedInGoogleAt || "") >= cutoffIso
      && teacherOwnsRecord(item, actorData.uid, actorData.name)
  ).map(item => new Date(String(item.gcalDeletedInGoogleAt || "")).getTime())
    .filter(Number.isFinite).sort((left, right) => left - right);
  if (!cancelledTimes.length) {
    return {
      fromIso: "",
      toIso: "",
      teacherName: actorData.name,
      count: 0,
      items: [],
    };
  }
  const clusters = [];
  cancelledTimes.forEach(time => {
    const current = clusters[clusters.length - 1];
    if (!current || time - current[current.length - 1] > 90 * 1000) clusters.push([time]);
    else current.push(time);
  });
  const incident = clusters.sort((left, right) => right.length - left.length
    || right[right.length - 1] - left[left.length - 1])[0];
  return previewScheduleSyncRecovery({
    actor,
    fromIso: new Date(incident[0] - 5 * 1000).toISOString(),
    toIso: new Date(incident[incident.length - 1] + 5 * 1000).toISOString(),
  });
}

async function applyScheduleSyncRecovery({ actor, fromIso, toIso, requestId, confirmed }) {
  if (confirmed !== true) throw httpError(400, "Explicit confirmation required");
  const mutationId = cleanRequestId(requestId);
  const actorData = actorSnapshot(actor);
  const auditRef = db.collection("activityLog").doc(`schedule-sync-recovery-${mutationId}`);
  const existingAudit = await auditRef.get();
  if (existingAudit.exists) return { ...(existingAudit.data().result || {}), idempotent: true };
  const preview = await previewScheduleSyncRecovery({ actor, fromIso, toIso });
  const recoveredAt = new Date().toISOString();
  for (let offset = 0; offset < preview.items.length; offset += 300) {
    const batch = db.batch();
    preview.items.slice(offset, offset + 300).forEach(item => {
      batch.set(db.collection("schedule").doc(item.id), {
        status: "Planeeritud",
        gcalEventId: FieldValue.delete(),
        gcalEtag: FieldValue.delete(),
        gcalSyncHash: FieldValue.delete(),
        gcalSyncAttemptHash: FieldValue.delete(),
        gcalDeletedInGoogleAt: FieldValue.delete(),
        gcalSyncStatus: "queued",
        gcalSyncError: "",
        gcalSyncRecoveredAt: recoveredAt,
        gcalSyncRecoveredByUid: actorData.uid,
        gcalSyncRecoveryOperationId: mutationId,
        updatedAtIso: recoveredAt,
      }, { merge: true });
    });
    await batch.commit();
  }
  const result = {
    fromIso: preview.fromIso,
    toIso: preview.toIso,
    count: preview.count,
    items: preview.items,
    recoveredAt,
    operationId: mutationId,
  };
  await auditRef.create({
    type: "schedule.sync_recovered",
    action: "schedule.sync_recovered",
    label: "Google Calendar sünkroonimisel ekslikult tühistatud tunnid taastati",
    actor: actorData,
    result,
    createdAt: recoveredAt,
    date: recoveredAt.slice(0, 10),
    operationId: mutationId,
  });
  return { ...result, idempotent: false };
}

// Course enquiries from the public website form (replaces the old mailto: link that lost enquiries).
// Public endpoint: honeypot + per-IP hourly limit; stores the enquiry and e-mails info@epkoolitus.ee.
exports.websiteLeadApi = functions.runWith({ secrets: ["SMTP_PASS"] }).https.onRequest(async (req, res) => {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.status(204).send(""); return; }
  if (req.method !== "POST") { res.status(405).json({ error: "POST required" }); return; }
  try {
    const { normalizeWebsiteLead, throttleAllows, clientIpForThrottle, composeWebsiteLeadEmail } = require("./website-lead-core");
    const result = normalizeWebsiteLead(req.body || {});
    if (result.spam) { res.status(200).json({ ok: true }); return; }
    if (result.errors) { res.status(400).json({ error: "invalid", fields: result.errors }); return; }
    const ip = clientIpForThrottle(req.get("x-forwarded-for"), req.ip);
    const ipKey = require("crypto").createHash("sha256").update(`website-lead:${ip}`).digest("hex").slice(0, 32);
    const throttleRef = db.collection("websiteLeadThrottle").doc(ipKey);
    const nowMs = Date.now();
    const allowed = await db.runTransaction(async tx => {
      const snap = await tx.get(throttleRef);
      const recent = (snap.exists ? snap.data().times || [] : []).filter(t => t > nowMs - 60 * 60 * 1000);
      if (!throttleAllows(recent, nowMs)) return false;
      tx.set(throttleRef, { times: [...recent, nowMs], updatedAt: FieldValue.serverTimestamp() });
      return true;
    });
    if (!allowed) { res.status(429).json({ error: "too_many" }); return; }
    const leadRef = db.collection("websiteLeads").doc();
    await leadRef.set({ ...result.lead, status: "new", createdAt: FieldValue.serverTimestamp() });
    try {
      await deliverEmail(composeWebsiteLeadEmail(result.lead), { kind: "website-lead", leadId: leadRef.id });
    } catch (mailError) {
      // the enquiry is stored; a mail problem must not make the visitor think it failed
      console.error("website lead e-mail failed", leadRef.id, mailError);
      await leadRef.update({ mailError: String(mailError.message || mailError).slice(0, 300) });
    }
    res.status(201).json({ ok: true });
  } catch (error) {
    console.error("websiteLeadApi", error);
    res.status(500).json({ error: "failed" });
  }
});

// Approval e-mail is sent before the HTTP response (work after the response is not guaranteed on Cloud Functions),
// but never longer than this, so a slow SMTP server can no longer make the browser see "Failed to fetch".
let APPROVAL_MAIL_LIMIT_MS = 30000;
async function deliverApprovalEmailWithin(message, context) {
  let timer;
  const limit = new Promise((resolve) => { timer = setTimeout(() => resolve("timeout"), APPROVAL_MAIL_LIMIT_MS); });
  try {
    const outcome = await Promise.race([deliverEmail(message, context).then(() => "sent"), limit]);
    if (outcome === "timeout") console.error("approval e-mail failed", context.uid, new Error(`SMTP did not finish within ${APPROVAL_MAIL_LIMIT_MS} ms`));
    return outcome === "sent";
  } catch (mailError) {
    console.error("approval e-mail failed", context.uid, mailError);
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function testStudentSession({ actor, studentId = "" }) {
  const cards = await db.collection("students").where("testStudent", "==", true).limit(20).get();
  const wanted = String(studentId || "").trim();
  const card = cards.docs.find((item) => (!wanted || item.id === wanted) && String(item.data().studentUid || "").trim());
  if (!card) throw httpError(404, "Testõpilast ei leitud (õpilase kaardil peab olema testStudent ja seotud konto).");
  const uid = String(card.data().studentUid).trim();
  const profile = await db.collection("users").doc(uid).get();
  if (!profile.exists || profile.data().role !== "student") throw httpError(409, "Testõpilase konto ei ole õpilase roll.");
  let token;
  try {
    token = await admin.auth().createCustomToken(uid, { testSession: true });
  } catch (error) {
    // the functions service account needs „Service Account Token Creator” (iam.serviceAccounts.signBlob)
    if (String(error?.code || "").includes("insufficient-permission")) throw httpError(503, "Serveril puudub õigus sisselogimisvõtit luua: anna teenusekontole keelesepp-5136b@appspot.gserviceaccount.com roll „Service Account Token Creator” (Google Cloud → IAM).");
    throw error;
  }
  console.info("test-student-session", { by: actor.decoded.uid, uid, studentId: card.id });
  return { token, studentId: card.id, studentName: card.data().name || "Testõpilane" };
}

// „See e-post on juba teise konto oma” (owner 2026-12-22): whose account has the e-mail — for the administrator, so
// the dialog can name the other card and offer „Ühenda kaardid…” (functions/parent-merge.js). Read only.
async function accountOwningEmail(email, ownUid) {
  let other = null;
  try { other = await admin.auth().getUserByEmail(email); } catch (error) { other = null; }
  if (!other || other.uid === ownUid) return null;
  const profile = (await db.collection("users").doc(other.uid).get()).data() || {};
  const roles = new Set([profile.role, ...(Array.isArray(profile.roles) ? profile.roles : []), ...(Array.isArray(other.customClaims?.roles) ? other.customClaims.roles : [])].filter(Boolean));
  const linked = new Set();
  if (roles.has("parent")) {
    const snaps = await Promise.all([
      db.collection("students").where("linkedParentIds", "array-contains", other.uid).get(),
      db.collection("students").where("parentUid", "==", other.uid).get(),
      db.collection("students").where("linkedParentId", "==", other.uid).get(),
    ]);
    snaps.forEach((snap) => snap.docs.forEach((doc) => { if (doc.data().active !== false) linked.add(doc.id); }));
  }
  return {
    uid: other.uid,
    displayName: profile.displayName || other.displayName || other.email || "",
    isParent: roles.has("parent"),
    role: roles.has("parent") ? "parent" : roles.has("student") ? "student" : roles.has("teacher") || roles.has("admin") ? "staff" : [...roles][0] || "",
    childCount: linked.size,
    createdAt: other.metadata?.creationTime || "",
    lastSignInAt: other.metadata?.lastSignInTime || "",
    merged: Boolean(profile.mergedIntoParentId),
  };
}

function emailTakenError(other, { noLogin = false } = {}) {
  const name = other.displayName || "teine konto";
  const message = noLogin
    ? `Sellel kaardil pole kontot. E-post kuulub kasutajale ${name}${other.isParent ? " — ühenda kaardid." : "."}`
    : other.isParent
      ? `See e-post on juba teisel lapsevanema kontol: ${name}.`
      : `See e-post on juba teise konto oma: ${name}${other.role === "student" ? " (õpilane)" : other.role === "staff" ? " (töötaja)" : ""}.`;
  const error = httpError(409, message);
  // the staff route answers only administrators; a staff account is named but never offered for merging
  error.details = { code: "email_taken", noLogin, other: other.role === "staff" ? { uid: other.uid, displayName: name, role: "staff" } : other };
  return error;
}

// Administrator edits a parent's name, e-mail and phone (functions/parent-profile-core.js): the account (login e-mail —
// the password stays), users/{uid} and, when asked, the children's cards that still show the old values (new invoices
// go there). Issued invoices are not changed.
async function updateParentProfile({ actor, uid, displayName, email, phone, applyToCards = true }) {
  const { parentProfileInput, cardPatch } = require("./parent-profile-core");
  const cleanUid = cleanText(uid, 180);
  if (!cleanUid) throw httpError(400, "Lapsevanema konto puudub.");
  let next;
  try { next = parentProfileInput({ displayName, email, phone }); } catch (error) { throw httpError(error.status || 400, error.message); }
  let authUser;
  try { authUser = await admin.auth().getUser(cleanUid); } catch (error) { authUser = null; }
  const userRef = db.collection("users").doc(cleanUid);
  const profile = (await userRef.get()).data() || {};
  if (!authUser) {
    // a card without a login: when the e-mail is another account's, say whose and offer „Ühenda kaardid…”
    const other = await accountOwningEmail(next.email, cleanUid);
    if (other) throw emailTakenError(other, { noLogin: true });
    throw httpError(404, "Lapsevanema kontot ei leitud.");
  }
  const roles = new Set([profile.role, ...(Array.isArray(profile.roles) ? profile.roles : []), ...(Array.isArray(authUser.customClaims?.roles) ? authUser.customClaims.roles : [])]);
  if (!roles.has("parent")) throw httpError(409, "See konto ei ole lapsevanema konto.");
  if (SUPER_ADMIN_EMAILS.has(String(authUser.email || "").toLowerCase())) throw httpError(409, "Administraatori kontot siin ei muudeta.");
  const before = { displayName: profile.displayName || authUser.displayName || "", email: String(authUser.email || profile.email || "").toLowerCase(), phone: profile.phone || "" };
  const emailChanged = next.email !== before.email;
  if (emailChanged) {
    const other = await accountOwningEmail(next.email, cleanUid);
    if (other) throw emailTakenError(other);
  }
  await admin.auth().updateUser(cleanUid, { displayName: next.displayName, ...(emailChanged ? { email: next.email } : {}) });
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  await userRef.set({ displayName: next.displayName, email: next.email, phone: next.phone, parentProfileUpdatedAt: nowIso, parentProfileUpdatedBy: actorData, updatedAt: nowIso }, { merge: true });
  const cardDocs = new Map();
  if (applyToCards) {
    const queries = [
      db.collection("students").where("parentUid", "==", cleanUid).get(),
      db.collection("students").where("linkedParentId", "==", cleanUid).get(),
      db.collection("students").where("linkedParentIds", "array-contains", cleanUid).get(),
    ];
    (await Promise.all(queries)).forEach((snap) => snap.docs.forEach((doc) => cardDocs.set(doc.id, doc)));
  }
  const cards = [];
  const batch = db.batch();
  cardDocs.forEach((doc) => {
    const patch = cardPatch(doc.data(), before, next);
    if (!Object.keys(patch).length) return;
    batch.set(doc.ref, { ...patch, updatedAt: nowIso }, { merge: true });
    cards.push({ id: doc.id, name: doc.data().name || "", fields: Object.keys(patch) });
  });
  batch.set(db.collection("activityLog").doc(), {
    type: "parent.profile_updated", action: "parent.profile_updated", label: `${next.displayName}: lapsevanema andmed muudetud`,
    targetUid: cleanUid, before, after: next, loginEmailChanged: emailChanged, cards,
    byUid: actorData.uid, byName: actorData.name, byRole: "admin", actor: actorData, createdAt: nowIso, date: nowIso.slice(0, 10),
  });
  await batch.commit();
  return { uid: cleanUid, ...next, loginEmailChanged: emailChanged, cards };
}

// „Saada kutse” on the student card (functions/student-invite-core.js): an account without a password, linked to the
// card as the student, and an e-mail with a link to set the password. On a card that already has this student's
// account the same call sends a new password link (a student who forgot the password).
async function inviteStudentAccount({ actor, studentId, email, requestId }) {
  const { inviteEmailAddress, invitePlan, composeInviteEmail, CRM_URL } = require("./student-invite-core");
  const cleanStudentId = cleanText(studentId, 180);
  if (!cleanStudentId) throw httpError(400, "Õpilase kaart puudub.");
  const studentSnap = await db.collection("students").doc(cleanStudentId).get();
  const student = studentSnap.exists ? studentSnap.data() : null;
  const studentIds = student ? studentAccountIds(student) : [];
  let address = String(email || "").trim();
  // „Saada parooli link” on a linked card: the student's own account e-mail
  if (!address && studentIds.length) {
    try { address = (await admin.auth().getUser(studentIds[0])).email || ""; } catch (error) { address = ""; }
  }
  let plan;
  let cleanEmail;
  try {
    cleanEmail = inviteEmailAddress(address);
    let existing = null;
    try { existing = await admin.auth().getUserByEmail(cleanEmail); } catch (error) { existing = null; }
    plan = invitePlan({ student, email: cleanEmail, existing, studentIds, parentIds: student ? parentAccountIds(student) : [] });
  } catch (error) { throw error.status ? httpError(error.status, error.message) : error; }
  let uid = plan.uid || "";
  if (plan.action === "create") {
    const created = await admin.auth().createUser({ email: cleanEmail, emailVerified: false, displayName: cleanText(student.name, 160) || undefined });
    uid = created.uid;
    const nowIso = new Date().toISOString();
    await db.collection("users").doc(uid).set({
      uid, role: "student", displayName: cleanText(student.name, 160), email: cleanEmail,
      createdAt: nowIso.slice(0, 10), approvalStatus: "approved", approvalDecidedAt: nowIso, approvalDecidedBy: actorSnapshot(actor),
      invitedAt: nowIso, invitedBy: actorSnapshot(actor), registrationSource: "invite", updatedAt: nowIso,
    }, { merge: true });
    await linkAccountToStudent({ actor, uid, studentId: cleanStudentId, relationship: "student", requestId: requestId || `invite-${uid}` });
    if (!student.email) await studentSnap.ref.set({ email: cleanEmail, updatedAt: nowIso }, { merge: true });
  }
  const link = await admin.auth().generatePasswordResetLink(cleanEmail, { url: `${CRM_URL}/login` });
  let timer;
  const limit = new Promise((resolve) => { timer = setTimeout(() => resolve({ status: "timeout" }), APPROVAL_MAIL_LIMIT_MS); });
  const mail = await Promise.race([
    deliverEmail(composeInviteEmail({ name: student.name || "", email: cleanEmail, link, resend: plan.action === "resend" }), { kind: "student-invite", uid, studentId: cleanStudentId })
      .catch((error) => { console.error("invite e-mail failed", uid, error); return { status: "failed" }; }),
    limit,
  ]).finally(() => clearTimeout(timer));
  await db.collection("activityLog").add({
    action: plan.action === "create" ? "account_invited" : "account_password_link", targetUid: uid, studentId: cleanStudentId,
    studentName: student.name || "", email: cleanEmail, mail: mail.status || "", actor: actorSnapshot(actor), createdAt: FieldValue.serverTimestamp(),
  });
  // the link is returned too: the administrator can pass it on another way when the e-mail does not arrive
  return { uid, studentId: cleanStudentId, email: cleanEmail, created: plan.action === "create", mailed: mail.status === "sent", mailStatus: mail.status || "", link };
}

// „Saada parooli link” on the parent's card (Lapsevanemad, 2026-11-04): the same route as the student card
// (/accounts/invite, body { parentUid }), the same e-mail and the same audit entry. Only a parent account, only to
// that account's own login e-mail (functions/parent-account-core.js); nothing is created or linked.
async function sendParentPasswordLink({ actor, parentUid }) {
  const { parentPasswordLinkPlan } = require("./parent-account-core");
  const { composeInviteEmail, CRM_URL } = require("./student-invite-core");
  const cleanUid = cleanText(parentUid, 180);
  if (!cleanUid) throw httpError(400, "Lapsevanema konto puudub.");
  let authUser = null;
  try { authUser = await admin.auth().getUser(cleanUid); } catch (error) { authUser = null; }
  const profile = authUser ? ((await db.collection("users").doc(cleanUid).get()).data() || {}) : {};
  let plan;
  try { plan = parentPasswordLinkPlan({ authUser, profile, superAdminEmails: SUPER_ADMIN_EMAILS }); } catch (error) { throw error.status ? httpError(error.status, error.message) : error; }
  const cardDocs = new Map();
  (await Promise.all([
    db.collection("students").where("parentUid", "==", plan.uid).get(),
    db.collection("students").where("linkedParentId", "==", plan.uid).get(),
    db.collection("students").where("linkedParentIds", "array-contains", plan.uid).get(),
  ])).forEach((snap) => snap.docs.forEach((doc) => cardDocs.set(doc.id, doc.data())));
  const children = [...new Set([...cardDocs.values()].filter(card => card.active !== false && !card.mergedInto).map(card => cleanText(card.name, 160)).filter(Boolean))];
  const link = await admin.auth().generatePasswordResetLink(plan.email, { url: `${CRM_URL}/login` });
  let timer;
  const limit = new Promise((resolve) => { timer = setTimeout(() => resolve({ status: "timeout" }), APPROVAL_MAIL_LIMIT_MS); });
  const mail = await Promise.race([
    deliverEmail(composeInviteEmail({ name: plan.name, email: plan.email, link, resend: true, children }), { kind: "parent-invite", uid: plan.uid })
      .catch((error) => { console.error("parent password e-mail failed", plan.uid, error); return { status: "failed" }; }),
    limit,
  ]).finally(() => clearTimeout(timer));
  await db.collection("activityLog").add({
    action: "account_password_link", targetUid: plan.uid, relationship: "parent", displayName: plan.name,
    email: plan.email, mail: mail.status || "", actor: actorSnapshot(actor), createdAt: FieldValue.serverTimestamp(),
  });
  return { uid: plan.uid, email: plan.email, created: false, mailed: mail.status === "sent", mailStatus: mail.status || "", link };
}

// The parent's „Konto” block: sign-in facts that are only in Firebase Auth (read-only, admin only, ≤ 10 accounts).
async function accountAuthInfo({ uids }) {
  const { authInfoUids, authInfoOf } = require("./parent-account-core");
  let clean;
  try { clean = authInfoUids(uids); } catch (error) { throw httpError(error.status, error.message); }
  const result = await admin.auth().getUsers(clean.map(uid => ({ uid })));
  const byUid = new Map((result.users || []).map(user => [user.uid, authInfoOf(user)]));
  return { accounts: clean.map(uid => byUid.get(uid) || { uid, found: false }) };
}

// „Lisa lapsevanem” (owner 2026-10-15): a parent's login without a password, linked to the children's cards, and an
// e-mail with the password link (functions/parent-invite-core.js). An e-mail that already has a parent login links
// that login to the cards and sends a new password link; staff logins and a child's own login are refused.
async function inviteParentAccount({ actor, email, displayName, phone, studentIds, requestId }) {
  const { parentInviteInput, parentInvitePlan, parentCardPatch } = require("./parent-invite-core");
  const { composeInviteEmail, CRM_URL } = require("./student-invite-core");
  let input;
  let plan;
  const snaps = [];
  try {
    input = parentInviteInput({ email, displayName, phone, studentIds });
    for (const id of input.studentIds) snaps.push(await db.collection("students").doc(id).get());
    const cards = snaps.map((snap) => (snap.exists ? { id: snap.id, ...snap.data() } : null));
    let existing = null;
    try { existing = await admin.auth().getUserByEmail(input.email); } catch (error) { existing = null; }
    const existingProfile = existing ? ((await db.collection("users").doc(existing.uid).get()).data() || {}) : {};
    plan = parentInvitePlan({ cards, existing, existingProfile });
  } catch (error) { throw error.status ? httpError(error.status, error.message) : error; }
  const nowIso = new Date().toISOString();
  let uid = plan.uid || "";
  if (plan.action === "create") {
    const created = await admin.auth().createUser({ email: input.email, emailVerified: false, displayName: input.displayName });
    uid = created.uid;
    await db.collection("users").doc(uid).set({
      uid, role: "parent", roles: ["parent"], displayName: input.displayName, email: input.email, ...(input.phone ? { phone: input.phone } : {}),
      createdAt: nowIso.slice(0, 10), approvalStatus: "approved", approvalDecidedAt: nowIso, approvalDecidedBy: actorSnapshot(actor),
      invitedAt: nowIso, invitedBy: actorSnapshot(actor), registrationSource: "invite", updatedAt: nowIso,
    }, { merge: true });
  }
  const base = cleanRequestId(requestId || `invite-parent-${uid}-${Date.now()}`).slice(0, 80);
  for (const studentId of plan.link) {
    await linkAccountToStudent({ actor, uid, studentId, relationship: "parent", requestId: `${base}-${studentId}`.replace(/[^A-Za-z0-9_-]/g, "").slice(0, 120) });
  }
  for (const snap of snaps) {
    const patch = parentCardPatch(snap.data(), input);
    if (Object.keys(patch).length) await snap.ref.set({ ...patch, updatedAt: nowIso }, { merge: true });
  }
  const children = snaps.map((snap) => cleanText(snap.data().name, 160)).filter(Boolean);
  const link = await admin.auth().generatePasswordResetLink(input.email, { url: `${CRM_URL}/login` });
  let timer;
  const limit = new Promise((resolve) => { timer = setTimeout(() => resolve({ status: "timeout" }), APPROVAL_MAIL_LIMIT_MS); });
  const mail = await Promise.race([
    deliverEmail(composeInviteEmail({ name: input.displayName, email: input.email, link, resend: plan.action !== "create", children }), { kind: "parent-invite", uid })
      .catch((error) => { console.error("parent invite e-mail failed", uid, error); return { status: "failed" }; }),
    limit,
  ]).finally(() => clearTimeout(timer));
  await db.collection("activityLog").add({
    action: plan.action === "create" ? "parent_account_invited" : "parent_account_linked", targetUid: uid, studentIds: input.studentIds,
    email: input.email, displayName: input.displayName, mail: mail.status || "", actor: actorSnapshot(actor), createdAt: FieldValue.serverTimestamp(),
  });
  return { uid, email: input.email, created: plan.action === "create", linkedStudentIds: plan.link, mailed: mail.status === "sent", mailStatus: mail.status || "", link };
}

// „See on õpilane” (Lapsevanemad): a parent account that is really the learner becomes the learner's own login on
// that card (functions/parent-to-student-core.js). Old values are kept in the audit entry.
async function convertParentToStudent({ actor, uid, studentId, requestId }) {
  const { parentToStudentPlan } = require("./parent-to-student-core");
  const mutationId = cleanRequestId(requestId);
  const cleanUid = cleanText(uid, 180);
  const cleanStudentId = cleanText(studentId, 180);
  if (!cleanUid || !cleanStudentId) throw httpError(400, "Konto ja õpilase kaart on vajalikud.");
  let authUser;
  try { authUser = await admin.auth().getUser(cleanUid); } catch (error) { throw httpError(404, "Kontot ei leitud."); }
  if (SUPER_ADMIN_EMAILS.has(String(authUser.email || "").toLowerCase())) throw httpError(409, "Administraatori kontot siin ei muudeta.");
  const otherCards = await db.collection("students").where("linkedParentIds", "array-contains", cleanUid).get();
  const otherChildren = otherCards.docs.filter(doc => doc.id !== cleanStudentId && doc.data().active !== false && !doc.data().mergedInto).length;
  const studentRef = db.collection("students").doc(cleanStudentId);
  const userRef = db.collection("users").doc(cleanUid);
  const auditRef = db.collection("activityLog").doc(`parent-to-student-${mutationId}`);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const asWrite = patch => Object.fromEntries(Object.entries(patch).filter(([, value]) => value !== undefined)
    .map(([key, value]) => [key, value === null ? FieldValue.delete() : value]));
  const result = await db.runTransaction(async transaction => {
    const [auditSnap, studentSnap, userSnap] = await Promise.all([transaction.get(auditRef), transaction.get(studentRef), transaction.get(userRef)]);
    if (auditSnap.exists) return { uid: cleanUid, studentId: cleanStudentId, idempotent: true, keepParent: auditSnap.data().keepParent === true };
    if (!studentSnap.exists) throw httpError(404, "Õpilase kaarti ei leitud.");
    const student = { id: cleanStudentId, ...studentSnap.data() };
    const profile = userSnap.exists ? userSnap.data() : {};
    let plan;
    try {
      plan = parentToStudentPlan({ uid: cleanUid, student, profile, email: authUser.email || profile.email || "", otherChildren, staffRoles: [...STAFF_ROLES] });
    } catch (error) { throw httpError(error.status || 400, error.message); }
    transaction.set(studentRef, { ...asWrite(plan.studentPatch), accountLinkedAt: nowIso, accountLinkedBy: actorData, updatedAt: nowIso }, { merge: true });
    transaction.set(userRef, { ...asWrite(plan.userPatch), uid: cleanUid, accountLinkedAt: nowIso, accountLinkedBy: actorData, updatedAt: nowIso }, { merge: true });
    transaction.create(auditRef, {
      type: "account.parent_to_student", action: "account.parent_to_student", uid: cleanUid, email: authUser.email || "",
      studentId: cleanStudentId, studentName: student.name || "", keepParent: plan.keepParent,
      before: {
        role: profile.role || "", roles: Array.isArray(profile.roles) ? profile.roles : [], childName: profile.childName || "",
        linkedParentIds: parentAccountIds(student), linkedUserIds: studentAccountIds(student),
      },
      actor: actorData, createdAt: nowIso, requestId: mutationId,
    });
    return { uid: cleanUid, studentId: cleanStudentId, studentName: student.name || "", idempotent: false, keepParent: plan.keepParent };
  });
  // signed roles follow the profile: the parent role goes away unless the account still has other children
  if (!result.idempotent) {
    const claims = authUser.customClaims || {};
    const before = Array.isArray(claims.roles) ? claims.roles : [];
    const next = result.keepParent ? uniqueIds([before, "parent", "student"]) : uniqueIds([before.filter(role => role !== "parent"), "student"]);
    if (JSON.stringify(before) !== JSON.stringify(next)) await admin.auth().setCustomUserClaims(cleanUid, { ...claims, roles: next });
  }
  return result;
}

exports.staffOperationsApi = functions.runWith({ secrets: ["SMTP_PASS"], timeoutSeconds: 120, memory: "1GB" }).https.onRequest(async (req, res) => {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.status(204).send(""); return; }
  // „Süsteemi olek” (systemHealthTick): the function is deployed and starts; reads nothing, needs no sign-in
  if (req.method === "GET" && req.path === "/health") { res.set("Cache-Control", "no-store"); res.status(200).json({ ok: true }); return; }
  if (req.method !== "POST") {
    res.status(405).json({ error: "POST required" });
    return;
  }
  try {
    if (req.path === "/accounts/bootstrap") {
      const decoded = await requireFirebaseUser(req);
      const profileSnap = await db.collection("users").doc(decoded.uid).get();
      if (!profileSnap.exists) throw httpError(409, "Account profile is not ready");
      const result = await bootstrapCurrentAccount({ decoded, profile: profileSnap.data(), includeSelfStudent: req.body?.includeSelfStudent === true });
      // the learner / parent never gets the review candidates (other people's cards): own ids and counts only
      res.status(result.createdStudentIds?.length ? 201 : 200).json(publicBootstrapResult(result));
      return;
    }
    // Admin switches to a test student (owner, 2026-10-10): a one-time sign-in token for a student account whose card is
    // marked testStudent: true — never a real student. No password is stored or sent.
    // Live Classroom guest link (functions/live-guest.js): the teacher makes a link for a student without a login …
    if (req.path === "/live/guest-link") {
      const actor = await requireStaffUser(req);
      const { createGuestLink } = require("./live-guest");
      res.json(await createGuestLink({
        db, Timestamp: admin.firestore.Timestamp, FieldValue: admin.firestore.FieldValue,
        actor: { uid: actor.decoded.uid, name: actor.profile.displayName || actor.decoded.name || "", isAdmin: isSuperAdmin(actor.decoded) || actor.roles.has("admin") },
        studentId: req.body?.studentId, title: req.body?.title, origin: req.get("Origin") || req.body?.origin || "",
        originAllowed: (origin) => originAllowed(origin, allowedCorsOrigins()),
      }));
      return;
    }
    // … a parent of a card without the child's own login joins the child's lesson as the child (owner 2026-12-22)
    if (req.path === "/live/parent-join") {
      const decoded = await requireActiveUser(req);
      const { joinAsParent } = require("./live-guest");
      res.json(await joinAsParent({ db, FieldValue: admin.firestore.FieldValue, uid: decoded.uid, studentId: req.body?.studentId, invitationId: req.body?.invitationId || "" }));
      return;
    }
    // … and whoever opens it joins that one lesson (no account; an earlier guest sign-in on this browser keeps its uid)
    if (req.path === "/live/guest-join") {
      const { joinGuestLink } = require("./live-guest");
      let guestUid = "";
      const header = req.get("Authorization") || "";
      if (/^Bearer\s+/i.test(header)) {
        try {
          const decoded = await admin.auth().verifyIdToken(header.replace(/^Bearer\s+/i, ""), true);
          if (decoded.liveGuest === true) guestUid = decoded.uid;
        } catch { /* a stale guest token just means a fresh guest */ }
      }
      try {
        res.json(await joinGuestLink({ db, Timestamp: admin.firestore.Timestamp, FieldValue: admin.firestore.FieldValue, auth: admin.auth(), token: req.body?.token, guestUid }));
      } catch (error) {
        if (String(error?.code || "").includes("insufficient-permission")) throw httpError(503, "Serveril puudub õigus sisselogimisvõtit luua: anna teenusekontole keelesepp-5136b@appspot.gserviceaccount.com roll „Service Account Token Creator” (Google Cloud → IAM).");
        throw error;
      }
      return;
    }
    // A learner's own copy of an assigned sheet (functions/worksheet-assignment.js, V7 pair tasks: her own role card
    // only): the hand-in is checked here against the full sheet in the staff-only key doc
    if (req.path === "/worksheet/submit") {
      const decoded = await requireFirebaseUser(req);
      const { submitAssignment } = require("./worksheet-assignment");
      res.json(await submitAssignment({ db, decoded, assignmentId: req.body?.assignmentId, answers: req.body?.answers, bucketName: admin.storage().bucket().name }));
      return;
    }
    // „Link õpilasele” (functions/sheet-link.js, docs/SHEET_LINK.md): staff make / cancel the shared link of a course
    // lesson's published sheet and see it with its number of works …
    if (req.path.startsWith("/sheet-link/staff/")) {
      const actor = await requireStaffUser(req);
      const sheetLink = require("./sheet-link");
      const staff = { uid: actor.decoded.uid, name: actor.profile.displayName || actor.decoded.name || "", isAdmin: isSuperAdmin(actor.decoded) || actor.roles.has("admin") };
      const base = { db, Timestamp: admin.firestore.Timestamp, FieldValue: admin.firestore.FieldValue, actor: staff };
      const body = req.body || {};
      const action = req.path.slice("/sheet-link/staff/".length);
      if (action === "create") res.json(await sheetLink.createSheetLink({ ...base, lessonId: body.lessonId, phase: body.phase, origin: req.get("Origin") || body.origin || "", originAllowed: (origin) => originAllowed(origin, allowedCorsOrigins()) }));
      else if (action === "cancel") res.json(await sheetLink.cancelSheetLink({ ...base, lessonId: body.lessonId, phase: body.phase }));
      else if (action === "status") res.json(await sheetLink.sheetLinkStatus({ db, lessonId: body.lessonId }));
      else res.status(404).json({ error: "Not found" });
      return;
    }
    // … and whoever has the link (no account): the token opens the sheet, the work secret on the device opens one work.
    // Bodies are never logged (sendError logs only server errors, not the request).
    if (req.path.startsWith("/sheet-link/guest/")) {
      res.set("Cache-Control", "no-store");
      const sheetLink = require("./sheet-link");
      const body = req.body || {};
      const bucket = () => admin.storage().bucket();
      const recordingPrefix = (workId) => sheetLink.recordingPrefixOf(bucket().name, workId);
      const work = { db, token: body.token, workId: String(body.workId || ""), secret: String(body.secret || "") };
      const action = req.path.slice("/sheet-link/guest/".length);
      if (action === "open") res.json(await sheetLink.openSheetLink(work));
      else if (action === "start") res.json(await sheetLink.startGuestWork({ db, FieldValue: admin.firestore.FieldValue, token: body.token, name: body.name }));
      else if (action === "save") res.json(await sheetLink.saveGuestWork({ ...work, answers: body.answers, recordingPrefix }));
      else if (action === "submit") res.json(await sheetLink.submitGuestWork({ ...work, answers: body.answers, recordingPrefix }));
      else if (action === "assess") res.json(await sheetLink.assessGuestWork({ ...work, difficulty: body.difficulty, comment: body.comment }));
      else if (action === "recording") res.json(await sheetLink.uploadGuestRecording({ ...work, bucket: bucket(), blockId: body.blockId, contentType: body.contentType, data: body.data }));
      else res.status(404).json({ error: "Not found" });
      return;
    }
    // „Saada link” (functions/worksheet-link.js): staff send a constructor sheet as a link (optionally for a card), see
    // its children's answers and the bell's new hand-ins …
    if (req.path.startsWith("/worksheet-link/staff/")) {
      const actor = await requireStaffUser(req);
      const worksheetLink = require("./worksheet-link");
      const staff = { uid: actor.decoded.uid, name: actor.profile.displayName || actor.decoded.name || "", isAdmin: isSuperAdmin(actor.decoded) || actor.roles.has("admin") };
      const body = req.body || {};
      const action = req.path.slice("/worksheet-link/staff/".length);
      if (action === "create") {
        res.json(await worksheetLink.createWorksheetLink({
          db, Timestamp: admin.firestore.Timestamp, FieldValue: admin.firestore.FieldValue, actor: staff,
          worksheetDoc: body.worksheetDoc, title: body.title, subject: body.subject, level: body.level, lessonId: body.lessonId, phase: body.phase,
          sheetKey: body.sheetKey, studentId: body.studentId, days: body.days, note: body.note,
          origin: req.get("Origin") || body.origin || "", originAllowed: (origin) => originAllowed(origin, allowedCorsOrigins()),
        }));
      } else if (action === "list") res.json(await worksheetLink.listWorksheetLinks({ db, actor: staff, sheetKey: body.sheetKey }));
      else if (action === "attempts") res.json(await worksheetLink.worksheetLinkAttempts({ db, actor: staff, linkId: body.linkId }));
      else if (action === "seen") res.json(await worksheetLink.markAttemptSeen({ db, actor: staff, attemptId: body.attemptId }));
      else if (action === "inbox") res.json(await worksheetLink.worksheetLinkInbox({ db, actor: staff }));
      else res.status(404).json({ error: "Not found" });
      return;
    }
    // … and the child who has the link (no account): the token opens the sheet, the attempt secret on the device one work.
    // Bodies are never logged (sendError logs only server errors, not the request).
    if (req.path.startsWith("/worksheet-link/guest/")) {
      res.set("Cache-Control", "no-store");
      const worksheetLink = require("./worksheet-link");
      const body = req.body || {};
      const attempt = { db, token: body.token, attemptId: String(body.attemptId || ""), secret: String(body.secret || "") };
      const bucket = () => admin.storage().bucket();
      const recordingPrefix = (attemptId) => worksheetLink.recordingPrefixOf(bucket().name, attemptId);
      const action = req.path.slice("/worksheet-link/guest/".length);
      if (action === "open") res.json(await worksheetLink.openWorksheetLink({ ...attempt, FieldValue: admin.firestore.FieldValue }));
      else if (action === "save") res.json(await worksheetLink.saveWorksheetLinkAttempt({ ...attempt, answers: body.answers, childName: body.childName, recordingPrefix }));
      else if (action === "submit") res.json(await worksheetLink.submitWorksheetLinkAttempt({ ...attempt, answers: body.answers, childName: body.childName, recordingPrefix }));
      else if (action === "assess") res.json(await worksheetLink.assessWorksheetLinkAttempt({ ...attempt, difficulty: body.difficulty, comment: body.comment }));
      else if (action === "recording") res.json(await worksheetLink.uploadWorksheetLinkRecording({ ...attempt, bucket: bucket(), blockId: body.blockId, contentType: body.contentType, data: body.data }));
      else res.status(404).json({ error: "Not found" });
      return;
    }
    // E-mails to students and parents (functions/learner-email-service.js, docs/EMAIL_NOTIFICATIONS.md). The recipient's
    // own page /e-kirjad/<token> (no login: the signed link is the permission, one address only) and the one-click
    // unsubscribe that mail programs POST to (List-Unsubscribe-Post). Invoices and payment reminders are not affected.
    if (req.path === "/email-preferences/status" || req.path === "/email-preferences/save" || req.path === "/email-preferences/one-click") {
      res.set("Cache-Control", "no-store");
      const service = learnerEmails();
      if (req.path === "/email-preferences/one-click") {
        await service.savePreferences(String(req.query?.t || req.body?.t || ""), { optOut: true }, "one-click");
        res.json({ ok: true });
      } else if (req.path === "/email-preferences/status") {
        res.json(await service.preferenceStatus(String(req.body?.token || "")));
      } else {
        res.json(await service.savePreferences(String(req.body?.token || ""), { optOut: req.body?.optOut === true, language: req.body?.language }, "page"));
      }
      return;
    }
    // „Kokkuvõte vanemale” → „Saada vanemale” (owner 2026-12-09, functions/parent-report-mail.js): admins only, sent only
    // by this button (no trigger, no schedule), only to the card's parent addresses that did not opt out
    if (req.path === "/parent-report/recipients" || req.path === "/parent-report/send") {
      const actor = await requireAdminUser(req);
      res.set("Cache-Control", "no-store");
      const service = require("./parent-report-mail").createParentReportMail({ db, deliver: deliverEmail, tokenKey: () => learnerEmails().tokenKey() });
      if (req.path === "/parent-report/recipients") res.json(await service.recipients(req.body?.studentId));
      else res.json(await service.send({ actor: { uid: actor.decoded.uid, name: actor.profile.displayName || actor.decoded.name || actor.decoded.email || "" }, body: req.body || {} }));
      return;
    }
    // Seaded → E-kirjad: preview with sample data (unsaved texts included) and one test e-mail to the administrator
    if (req.path === "/learner-emails/preview" || req.path === "/learner-emails/test") {
      const actor = await requireAdminUser(req);
      res.set("Cache-Control", "no-store");
      const type = String(req.body?.type || "");
      const options = { language: req.body?.language, overrides: req.body?.settings && typeof req.body.settings === "object" ? req.body.settings : null };
      if (req.path === "/learner-emails/preview") res.json(await learnerEmails().preview(type, options));
      else res.json(await learnerEmails().sendTest(type, actor.decoded.email || actor.profile.email || "", options));
      return;
    }
    // Seaded → „Õpetajatele iganädalane märkimata tundide kiri”: on/off (the browser cannot write emailSettings/
    // teacherDigest, only this route) and a test copy of one teacher's e-mail to the administrator's own address
    if (req.path === "/teacher-digest/settings" || req.path === "/teacher-digest/test") {
      const actor = await requireAdminUser(req);
      res.set("Cache-Control", "no-store");
      if (req.path === "/teacher-digest/settings") {
        if (typeof req.body?.weeklyUnmarked !== "boolean") throw httpError(400, "weeklyUnmarked must be true or false");
        res.json(await teacherDigest().saveSettings({ weeklyUnmarked: req.body.weeklyUnmarked }, { uid: actor.decoded.uid, name: actor.profile.displayName || actor.decoded.name || actor.decoded.email || "" }));
      } else {
        res.json(await teacherDigest().sendTest(actor.decoded.email || actor.profile.email || "", { teacherUid: String(req.body?.teacherUid || "").slice(0, 128) }));
      }
      return;
    }
    // Kasutustingimuste versioonid (functions/terms-service.js, docs/TERMS_VERSIONS.md): the confirmation e-mail switch
    // (the browser cannot write emailSettings/terms), a test copy to the administrator, and which version a card's
    // accounts accepted — administrator only
    if (req.path === "/terms/settings" || req.path === "/terms/test" || req.path === "/terms/status") {
      const actor = await requireAdminUser(req);
      res.set("Cache-Control", "no-store");
      const terms = require("./terms-service");
      try {
        if (req.path === "/terms/settings") res.json(await terms.saveSettings(db, { confirmationEnabled: req.body?.confirmationEnabled }, { uid: actor.decoded.uid, name: actor.profile.displayName || actor.decoded.email || "" }, { FieldValue }));
        else if (req.path === "/terms/test") res.json(await terms.sendTest(actor.decoded.email || actor.profile.email || "", { deliverEmail }));
        else res.json(await terms.status(db, req.body || {}));
      } catch (error) {
        throw error.status ? httpError(error.status, error.message) : error;
      }
      return;
    }
    // „Teated” (functions/announcements-service.js): a learner / parent gets only their own announcements and answers
    // once; the administrator sees who answered. Announcements are never readable by learners in Firestore.
    if (req.path === "/announcements/mine" || req.path === "/announcements/respond") {
      const decoded = await requireFirebaseUser(req);
      const snap = await db.collection("users").doc(decoded.uid).get();
      const profile = snap.exists ? snap.data() : {};
      if (isDisabledProfile(profile)) throw httpError(403, "Account disabled");
      const actor = { decoded, profile, roles: collectTrustedRoles(profile, decoded) };
      const announcements = require("./announcements-service");
      res.set("Cache-Control", "no-store");
      if (req.path === "/announcements/mine") res.json(await announcements.mine(db, actor));
      else {
        const { consentAgreed, announcementTitle, ...answer } = await announcements.respond(db, actor, req.body || {}, { FieldValue });
        // „Nõustun” on a consent announcement = acceptance of the current terms version (docs/TERMS_VERSIONS.md);
        // a failed log or e-mail never fails the answer
        if (consentAgreed) {
          try {
            await require("./terms-service").recordAcceptance(db, { uid: decoded.uid, profile, version: require("./terms-core").CURRENT, source: "announcement", announcementId: answer.announcementId, announcementTitle, updateProfile: true }, { FieldValue, deliverEmail });
          } catch (error) {
            console.error("terms acceptance log failed", decoded.uid, error.message);
          }
        }
        res.json(answer);
      }
      return;
    }
    if (req.path === "/announcements/report") {
      await requireAdminUser(req);
      res.set("Cache-Control", "no-store");
      res.json(await require("./announcements-service").report(db, req.body || {}));
      return;
    }
    // „Puuduvad andmed” (functions/missing-data-service.js): after „Teated” a student / parent fills only what is
    // missing on their own card(s); only missing fields are written, with an audit record. The admin gets the list.
    if (req.path === "/missing-data/mine" || req.path === "/missing-data/save") {
      const decoded = await requireFirebaseUser(req);
      const snap = await db.collection("users").doc(decoded.uid).get();
      const profile = snap.exists ? snap.data() : {};
      if (isDisabledProfile(profile)) throw httpError(403, "Account disabled");
      const actor = { decoded, profile, roles: collectTrustedRoles(profile, decoded) };
      const missingData = require("./missing-data-service");
      res.set("Cache-Control", "no-store");
      if (req.path === "/missing-data/mine") res.json(await missingData.mine(db, actor));
      else res.json(await missingData.save(db, actor, req.body || {}, { FieldValue }));
      return;
    }
    if (req.path === "/missing-data/report") {
      await requireAdminUser(req);
      res.set("Cache-Control", "no-store");
      res.json(await require("./missing-data-service").report(db));
      return;
    }
    if (req.path === "/accounts/test-student-session") {
      const actor = await requireAdminUser(req);
      res.json(await testStudentSession({ actor, studentId: req.body?.studentId }));
      return;
    }
    if (req.path === "/clock-in") {
      const actor = await requireStaffUser(req);
      const result = await clockInStaff({ actor, note: req.body?.note });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/clock-out") {
      const actor = await requireStaffUser(req);
      const result = await clockOutStaff({
        actor,
        breakMinutes: req.body?.breakMinutes,
        note: req.body?.note,
      });
      res.json(result);
      return;
    }
    if (req.path === "/activity/heartbeat") {
      const actor = await requireStaffUser(req);
      res.json(await recordStaffProgramHeartbeat({
        actor,
        pageInstanceId: req.body?.pageInstanceId,
        area: req.body?.area,
      }));
      return;
    }
    if (req.path === "/schedule/clear-future/preview") {
      const actor = await requireStaffUser(req);
      const plan = await teacherFutureScheduleClearPlan({
        actor,
        fromDate: req.body?.fromDate,
        includeExternalGoogle: req.body?.includeExternalGoogle === true,
      });
      res.json(publicTeacherFutureScheduleClearPlan(plan));
      return;
    }
    if (req.path === "/schedule/clear-future/apply") {
      const actor = await requireStaffUser(req);
      const result = await applyTeacherFutureScheduleClear({
        actor,
        fromDate: req.body?.fromDate,
        requestId: req.body?.requestId,
        confirmed: req.body?.confirmed,
        includeExternalGoogle: req.body?.includeExternalGoogle === true,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/schedule/sync-recovery/preview") {
      const actor = await requireStaffUser(req);
      res.json(await previewScheduleSyncRecovery({
        actor,
        fromIso: req.body?.fromIso,
        toIso: req.body?.toIso,
      }));
      return;
    }
    if (req.path === "/schedule/sync-recovery/latest-preview") {
      const actor = await requireStaffUser(req);
      res.json(await previewLatestScheduleSyncRecovery({ actor }));
      return;
    }
    if (req.path === "/schedule/sync-recovery/apply") {
      const actor = await requireStaffUser(req);
      const result = await applyScheduleSyncRecovery({
        actor,
        fromIso: req.body?.fromIso,
        toIso: req.body?.toIso,
        requestId: req.body?.requestId,
        confirmed: req.body?.confirmed,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    const actor = await requireAdminUser(req);
    if (req.path === "/rates") {
      res.json(await setStaffHourlyRate({
        actor,
        staffUid: req.body?.staffUid,
        hourlyRate: req.body?.hourlyRate,
        groupHourlyRate: req.body?.groupHourlyRate,
      }));
      return;
    }
    if (req.path === "/sessions/approve" || req.path === "/sessions/reject") {
      res.json(await reviewWorkSession({
        actor,
        sessionId: req.body?.sessionId,
        decision: req.path.endsWith("/approve") ? "approve" : "reject",
        reason: req.body?.reason,
        hourlyRate: req.body?.hourlyRate,
      }));
      return;
    }
    if (req.path === "/sessions/adjust") {
      res.json(await adjustWorkSession({
        actor,
        sessionId: req.body?.sessionId,
        startedAt: req.body?.startedAt,
        endedAt: req.body?.endedAt,
        breakMinutes: req.body?.breakMinutes,
        note: req.body?.note,
        reason: req.body?.reason,
      }));
      return;
    }
    if (req.path === "/assistant/refresh") {
      res.json(await refreshOperationalAlerts({ actor }));
      return;
    }
    if (req.path === "/students/merge/preview") {
      res.json(await previewStudentMerge({
        primaryStudentId: req.body?.primaryStudentId,
        duplicateStudentIds: req.body?.duplicateStudentIds,
      }));
      return;
    }
    if (req.path === "/students/merge") {
      // cards are never deleted any more (owner 2026-10-24): „Liida kaardid” (/students/merge-cards) archives the
      // other card as a tombstone. The old permanent merge is refused.
      if (req.body?.permanent === true) throw httpError(410, "Kaarte ei kustutata. Kasuta „Liida kaardid” (teine kaart arhiveeritakse).");
      const result = await applyStudentMerge({
        actor,
        primaryStudentId: req.body?.primaryStudentId,
        duplicateStudentIds: req.body?.duplicateStudentIds,
        requestId: req.body?.requestId,
        permanent: req.body?.permanent === true,
        confirmName: req.body?.confirmName,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/students/merged/purge") throw httpError(410, "Arhiveeritud kaarte ei kustutata (2026-10-24).");
    if (req.path === "/students/merged/purge/preview") {
      res.json(await purgeArchivedDuplicates({ actor, apply: req.path.endsWith("/purge") }));
      return;
    }
    if (req.path === "/parents/merge/preview") {
      res.json(await mergeParentAccounts({
        actor,
        primaryParentId: req.body?.primaryParentId,
        duplicateParentIds: req.body?.duplicateParentIds,
        preview: true,
      }));
      return;
    }
    if (req.path === "/parents/merge") {
      const result = await mergeParentAccounts({
        actor,
        primaryParentId: req.body?.primaryParentId,
        duplicateParentIds: req.body?.duplicateParentIds,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    // „Ühenda teise vanemaga” (owner 2026-12-22, functions/parent-merge.js): preview, then apply with confirmed: true;
    // the archived card's undo record is parentMergeOperations/{operationId}. Administrators only (requireAdminUser above).
    if (req.path === "/parents/merge-cards" || req.path === "/parents/unmerge-cards" || req.path === "/parents/not-duplicate") {
      const parentMerge = require("./parent-merge");
      res.set("Cache-Control", "no-store");
      try {
        if (req.path === "/parents/merge-cards") {
          res.json(await parentMerge.mergeParentCards(db, {
            auth: admin.auth(), keepId: cleanText(req.body?.keepId, 180), sourceId: cleanText(req.body?.sourceId, 180),
            operationId: cleanText(req.body?.operationId, 120), actor: actorSnapshot(actor), isOwner: actorIsOwner(actor),
            apply: req.body?.apply === true, confirmed: req.body?.confirmed === true,
          }));
        } else if (req.path === "/parents/unmerge-cards") {
          res.json(await parentMerge.unmergeParentCards(db, {
            FieldValue, sourceId: cleanText(req.body?.sourceId, 180), actor: actorSnapshot(actor),
            apply: req.body?.apply === true, confirmed: req.body?.confirmed === true,
          }));
        } else {
          res.json(await parentMerge.markNotDuplicate(db, { FieldValue, aId: cleanText(req.body?.aId, 180), bId: cleanText(req.body?.bId, 180), actor: actorSnapshot(actor) }));
        }
      } catch (error) {
        if (!error.status) throw error;
        res.status(error.status).json({ error: error.message, ...(error.code ? { code: error.code } : {}) });
      }
      return;
    }
    if (req.path === "/students/ownership/preview") {
      res.json(await studentOwnershipBackfill({ actor, apply: false }));
      return;
    }
    if (req.path === "/students/ownership/apply") {
      res.json(await studentOwnershipBackfill({ actor, apply: true }));
      return;
    }
    if (req.path === "/data-quality/preview") {
      res.json(await previewDataQuality());
      return;
    }
    if (req.path === "/data-quality/relink") {
      const result = await relinkDataQualityRecord({
        actor,
        entityType: req.body?.entityType,
        entityId: req.body?.entityId,
        studentId: req.body?.studentId,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/data-quality/group-lesson") {
      const result = await linkDataQualityGroupLesson({
        actor,
        lessonId: req.body?.lessonId,
        groupId: req.body?.groupId,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/data-quality/invoice-due") {
      const result = await correctInvoiceDueDate({
        actor,
        invoiceId: req.body?.invoiceId,
        due: req.body?.due,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounts/parent-profile") {
      res.json(await updateParentProfile({ actor, uid: req.body?.uid, displayName: req.body?.displayName, email: req.body?.email, phone: req.body?.phone, applyToCards: req.body?.applyToCards !== false }));
      return;
    }
    if (req.path === "/accounts/auth-info") {
      res.set("Cache-Control", "no-store");
      res.json(await accountAuthInfo({ uids: req.body?.uids }));
      return;
    }
    if (req.path === "/accounts/invite") {
      // the parent's card sends { parentUid }: a new password link to that parent account's own e-mail
      const result = req.body?.parentUid
        ? await sendParentPasswordLink({ actor, parentUid: req.body.parentUid })
        : await inviteStudentAccount({ actor, studentId: req.body?.studentId, email: req.body?.email, requestId: req.body?.requestId });
      res.status(result.created ? 201 : 200).json(result);
      return;
    }
    if (req.path === "/accounts/invite-parent") {
      const result = await inviteParentAccount({ actor, email: req.body?.email, displayName: req.body?.displayName, phone: req.body?.phone, studentIds: req.body?.studentIds, requestId: req.body?.requestId });
      res.status(result.created ? 201 : 200).json(result);
      return;
    }
    if (req.path === "/accounts/parent-to-student") {
      const result = await convertParentToStudent({ actor, uid: req.body?.uid, studentId: req.body?.studentId, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounts/link") {
      const result = await linkAccountToStudent({
        actor,
        uid: req.body?.uid,
        studentId: req.body?.studentId,
        relationship: req.body?.relationship,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    // two cards of one learner: preview, then merge (functions/student-merge.js). Its own path: "/students/merge"
    // above is the finance duplicate merge (requestId required), which answered first (owner 2026-10-17:
    // „Liida kaardid” showed "Valid requestId required").
    // „Prügikast” (administrator 2026-11-03, functions/card-trash.js, ARCHITECTURE.md „Card trash”): a student or teacher
    // card goes to the trash for 7 days (refused while it has lessons ahead), „Taasta” brings it back; the scheduled
    // purgeCardTrash deletes or anonymises it afterwards. /cards/purge-due runs that purge now (same rules).
    // /cards/trash-preview (2026-11-06) only reads: blockers, lessons / groups to move first, linked records, outcome.
    if (req.path === "/cards/trash" || req.path === "/cards/trash-preview" || req.path === "/cards/restore" || req.path === "/cards/purge-due") {
      const cardTrash = require("./card-trash");
      res.set("Cache-Control", "no-store");
      try {
        if (req.path === "/cards/trash-preview") res.json(await cardTrash.previewTrash(db, { kind: cleanText(req.body?.kind, 20), id: cleanText(req.body?.id, 180), actor: actorSnapshot(actor) }));
        else if (req.path === "/cards/trash") res.json(await cardTrash.trashCard(db, { kind: cleanText(req.body?.kind, 20), id: cleanText(req.body?.id, 180), actor: actorSnapshot(actor) }));
        else if (req.path === "/cards/restore") res.json(await cardTrash.restoreCard(db, { kind: cleanText(req.body?.kind, 20), id: cleanText(req.body?.id, 180), actor: actorSnapshot(actor), FieldValue }));
        else res.json(await cardTrash.purgeDueCards(db, { FieldValue }));
      } catch (error) { throw error.status ? httpError(error.status, error.message) : error; }
      return;
    }
    if (req.path === "/students/merge-cards") {
      const { mergeStudentCards } = require("./student-merge");
      try {
        res.json(await mergeStudentCards(db, {
          FieldValue, keepId: cleanText(req.body?.keepId, 180), sourceId: cleanText(req.body?.sourceId, 180), keepName: cleanText(req.body?.keepName, 200), actor: actorSnapshot(actor), ...(typeof req.body?.keepActive === "boolean" ? { keepActive: req.body.keepActive } : {}),
          // everything moves (owner 2026-10-24); finance / schedule can still be left out explicitly
          apply: req.body?.apply === true, confirmed: req.body?.confirmed === true, includeFinance: req.body?.includeFinance !== false, includeSchedule: req.body?.includeSchedule !== false,
          // „Kinnitan, et see on sama laps” (2026-11-09): required when the preview lists differentPerson signals
          confirmedDifferences: req.body?.confirmedDifferences === true,
        }));
      } catch (error) { throw error.status ? httpError(error.status, error.message) : error; }
      return;
    }
    // „Võta ühendamine tagasi” (2026-11-09, functions/student-merge.js unmergeStudentCards): preview, then apply with
    // confirmed: true; reverses a merge from its record, deletes nothing. Administrators only (requireAdminUser above).
    if (req.path === "/students/unmerge-cards") {
      const { unmergeStudentCards } = require("./student-merge");
      res.set("Cache-Control", "no-store");
      try {
        res.json(await unmergeStudentCards(db, {
          FieldValue, sourceId: cleanText(req.body?.sourceId, 180), keepId: cleanText(req.body?.keepId, 180), actor: actorSnapshot(actor),
          apply: req.body?.apply === true, confirmed: req.body?.confirmed === true,
        }));
      } catch (error) {
        if (!error.status) throw error;
        res.status(error.status).json({ error: error.message, ...(error.code ? { code: error.code } : {}) });
      }
      return;
    }
    if (req.path === "/accounts/reviews") {
      res.json({ reviews: await listAccountLinkReviews() });
      return;
    }
    if (req.path === "/accounts/reviews/create-card") {
      res.status(201).json(await createStudentForLinkReview({ actor, reviewId: req.body?.reviewId }));
      return;
    }
    if (req.path === "/accounts/reviews/dismiss") {
      res.json(await dismissAccountLinkReview({ actor, reviewId: req.body?.reviewId }));
      return;
    }
    // Administrator approves or rejects a self-registered account. Approval links the student card(s) at once
    // and tells the person by e-mail; until then the account has no access (rules + isDisabledProfile).
    if (req.path === "/accounts/approval") {
      const { approvalUpdate, assignedTeacherFields, composeApprovedEmail } = require("./account-approval-core");
      const targetUid = cleanText(req.body?.uid, 180);
      if (!targetUid) throw httpError(400, "Account uid required");
      const profileRef = db.collection("users").doc(targetUid);
      const profileSnap = await profileRef.get();
      if (!profileSnap.exists) throw httpError(404, "Account profile not found");
      const nowIso = new Date().toISOString();
      let update;
      try {
        update = approvalUpdate({ decision: req.body?.decision, actor: actorSnapshot(actor), nowIso, reason: req.body?.reason });
      } catch (error) { throw httpError(400, error.message); }
      const assignedTeacherUid = update.approvalStatus === "approved" ? cleanText(req.body?.teacherUid, 180) : "";
      if (assignedTeacherUid) {
        const teacherSnap = await db.collection("users").doc(assignedTeacherUid).get();
        try {
          Object.assign(update, assignedTeacherFields(assignedTeacherUid, teacherSnap.exists ? teacherSnap.data() : null));
        } catch (error) { throw httpError(400, error.message); }
      }
      await profileRef.update(update);
      const profile = { ...profileSnap.data(), ...update };
      let linked = null;
      let sendApprovalEmail = false;
      if (update.approvalStatus === "approved") {
        let authUser = null;
        try { authUser = await admin.auth().getUser(targetUid); } catch (error) { authUser = null; }
        if (authUser) {
          linked = await bootstrapCurrentAccount({
            decoded: { uid: targetUid, email: authUser.email || "", email_verified: authUser.emailVerified === true, name: authUser.displayName || "", ...(authUser.customClaims || {}) },
            profile,
          });
        }
        if (profile.email && profileSnap.data().approvalStatus !== "approved") {
          sendApprovalEmail = true;
        }
      }
      await db.collection("activityLog").add({
        action: `account_${update.approvalStatus}`, targetUid, actor: actorSnapshot(actor), createdAt: FieldValue.serverTimestamp(),
      });
      // The decision and bootstrap are committed first. The e-mail is attempted before replying (bounded by
      // APPROVAL_MAIL_LIMIT_MS) because Cloud Functions may stop the instance right after the response.
      // mailed=false means the e-mail was not confirmed (failed or timed out), never that the approval failed.
      const mailed = sendApprovalEmail
        ? await deliverApprovalEmailWithin(composeApprovedEmail(profile), { kind: "account-approved", uid: targetUid })
        : false;
      res.json({ uid: targetUid, approvalStatus: update.approvalStatus, linkedStudentIds: linked?.linkedStudentIds || [], createdStudentIds: linked?.createdStudentIds || [], reviewCount: linked?.reviews?.length || 0, possibleExistingCount: linked?.possibleExistingCount || 0, mailed, mailPending: false });
      return;
    }
    if (req.path === "/accounts/bootstrap-admin") {
      const targetUid = cleanText(req.body?.uid, 180);
      if (!targetUid) throw httpError(400, "Account uid required");
      let authUser;
      try { authUser = await admin.auth().getUser(targetUid); } catch (error) { throw httpError(404, "Firebase account not found"); }
      const profileSnap = await db.collection("users").doc(targetUid).get();
      if (!profileSnap.exists) throw httpError(404, "Account profile not found");
      const result = await bootstrapCurrentAccount({
        decoded: {
          uid: targetUid,
          email: authUser.email || "",
          email_verified: authUser.emailVerified === true,
          name: authUser.displayName || "",
          ...(authUser.customClaims || {}),
        },
        profile: profileSnap.data(),
        includeSelfStudent: req.body?.includeSelfStudent === true,
      });
      res.status(result.createdStudentIds?.length ? 201 : 200).json(result);
      return;
    }
    if (req.path === "/accounts/status") {
      res.json(await setAccountDisabled({
        actor,
        uid: req.body?.uid,
        disabled: req.body?.disabled === true,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      }));
      return;
    }
    res.status(404).json({ error: "Not found" });
  } catch (error) {
    sendError(res, error);
  }
});

exports.teacherScopeMigrationApi = functions.https.onRequest(async (req, res) => {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.status(204).send(""); return; }
  if (req.method !== "POST") {
    res.status(405).json({ error: "POST required" });
    return;
  }
  try {
    const actor = await requireAdminUser(req);
    if (req.path === "/preview") {
      res.json(publicTeacherScopePlan(await teacherScopeMigrationPlan()));
      return;
    }
    if (req.path === "/apply") {
      res.json(await applyTeacherScopeBackfill({ actor }));
      return;
    }
    if (req.path === "/enforce") {
      res.json(await setTeacherScopeReadEnforcement({ actor, enabled: true }));
      return;
    }
    if (req.path === "/rollback") {
      res.json(await setTeacherScopeReadEnforcement({ actor, enabled: false }));
      return;
    }
    if (req.path === "/status") {
      const snapshot = await teacherScopeMigrationRef().get();
      res.json(snapshot.exists ? snapshot.data() : {
        version: 1,
        status: "not_started",
        backfillComplete: false,
        readEnforced: false,
      });
      return;
    }
    res.status(404).json({ error: "Not found" });
  } catch (error) {
    sendError(res, error);
  }
});

// ── API: Live Classroom TURN relay credentials ──────────────
// POST /ice { invitationId } → { configured, iceServers, ttl }. Only the teacher and the student of an accepted
// invitation get short-lived Cloudflare TURN credentials; the long-term key never leaves Secret Manager.
exports.liveTurnApi = functions
  .runWith({ secrets: ["CLOUDFLARE_TURN_KEY_ID", "CLOUDFLARE_TURN_API_TOKEN"], timeoutSeconds: 20 })
  .https.onRequest(async (req, res) => {
    applyCors(req, res);
    if (req.method === "OPTIONS") { res.status(204).send(""); return; }
    // the room's warm-up call only wakes the function (no credentials, no 404 in the log)
    if (req.method === "POST" && req.path === "/ping") { res.status(204).send(""); return; }
    if (req.method !== "POST" || req.path !== "/ice") {
      res.status(404).json({ error: "Not found" });
      return;
    }
    try {
      const decoded = await requireFirebaseUser(req);
      const invitationId = String(req.body?.invitationId || "").trim();
      if (!/^[A-Za-z0-9_-]{1,128}$/.test(invitationId)) throw httpError(400, "invitationId required");
      const snapshot = await db.collection("liveLessonInvitations").doc(invitationId).get();
      const invitation = snapshot.exists ? snapshot.data() : null;
      let observer = false;
      if (invitation && invitation.teacherUid !== decoded.uid && invitation.studentUid !== decoded.uid) {
        const profile = (await db.collection("users").doc(decoded.uid).get()).data() || {};
        observer = !isDisabledProfile(profile) && (isSuperAdmin(decoded) || profile.role === "admin");
      }
      const decision = liveTurnCore.turnAccessDecision(invitation, decoded.uid, { observer });
      if (!decision.allowed) throw httpError(decision.status, decision.reason);
      const result = await liveTurnCore.fetchCloudflareIceServers({
        keyId: String(process.env.CLOUDFLARE_TURN_KEY_ID || "").trim(),
        apiToken: String(process.env.CLOUDFLARE_TURN_API_TOKEN || "").trim(),
      });
      res.set("Cache-Control", "no-store");
      res.json(result);
    } catch (error) {
      sendError(res, error);
    }
  });

// ── API: invoice emails and reminders ────────────────────────
// ── LHV LinkPay: pay links, the bank's notification and the return page (docs/LINKPAY_INTEGRATION.md) ──
exports.linkpayApi = functions
  .runWith({ secrets: ["LINKPAY_SANDBOX_USERNAME", "LINKPAY_SANDBOX_SECRET"], timeoutSeconds: 30, memory: "1GB" })
  .https.onRequest(async (req, res) => {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.status(204).send(""); return; }
  const path = req.path;
  const input = { ...(req.query || {}), ...(req.body && typeof req.body === "object" ? req.body : {}) };
  try {
    // the bank's notification (GET or POST): only references; the status comes from the bank's API
    if (path === "/callback") {
      const result = await settleLinkpayPayment({ paymentReference: input.payment_reference, orderReference: input.order_reference });
      res.json({ ok: true, status: result.status });
      return;
    }
    if (req.method !== "POST") { res.status(405).json({ error: "POST required" }); return; }
    if (path === "/config") {
      const config = await loadLinkpayConfig();
      res.json({ enabled: config.enabled, environment: config.environment });
      return;
    }
    // the customer came back from the bank (Customer URL): check the same way as the notification
    if (path === "/return") {
      res.json(await settleLinkpayPayment({ paymentReference: input.payment_reference, orderReference: input.order_reference }));
      return;
    }
    if (path === "/start") {
      const invoiceId = String(input.invoiceId || "");
      const config = await loadLinkpayConfig();
      let source = "";
      let actorUid = "";
      if (input.k) {
        // the link from the PDF / e-mail: the code stored on the invoice, no login needed
        const snap = await db.collection("invoices").doc(invoiceId).get();
        if (!snap.exists || !linkpay.payCodeMatches(snap.data().payCode, input.k)) throw httpError(404, "Arvet ei leitud.");
        source = "link";
      } else {
        const decoded = await requireFirebaseUser(req);
        const profileSnap = await db.collection("users").doc(decoded.uid).get();
        const profile = profileSnap.exists ? profileSnap.data() : {};
        if (isDisabledProfile(profile)) throw httpError(403, "Account disabled");
        const roles = collectTrustedRoles(profile, decoded);
        const staff = isSuperAdmin(decoded) || [...roles].some(role => STAFF_ROLES.has(role));
        const snap = await db.collection("invoices").doc(invoiceId).get();
        const owner = snap.exists && linkpay.ownsInvoice(snap.data(), {
          uid: decoded.uid, email: decoded.email, emailVerified: decoded.email_verified === true,
          linkedStudentIds: Array.isArray(profile.linkedStudentIds) ? profile.linkedStudentIds : [],
        });
        if (!staff && !owner) throw httpError(404, "Arvet ei leitud.");
        source = staff ? "staff" : "cabinet";
        actorUid = decoded.uid;
      }
      // switched off: only staff may try it (sandbox testing before the switch)
      if (!config.enabled && source !== "staff") throw httpError(409, "Kaardimakse ei ole veel avatud.");
      const result = await startLinkpayAttempt({ invoiceId, source, actorUid });
      res.json({ url: result.url, amountCents: result.amountCents });
      return;
    }
    if (path === "/settings") {
      await requireAdminUser(req);
      const ref = db.collection("financeSettings").doc("linkpay");
      if (input.save) {
        const environment = input.environment === "production" ? "production" : "sandbox";
        const linkpayToken = String(input.linkpayToken || "").trim();
        if (linkpayToken && !/^[A-Za-z0-9]{4,40}$/.test(linkpayToken)) throw httpError(400, "Invalid LinkPay token");
        await ref.set({ enabled: input.enabled === true, environment, linkpayToken, updatedAt: new Date().toISOString() }, { merge: true });
      }
      const config = await loadLinkpayConfig();
      res.json({ enabled: config.enabled, environment: config.environment, linkpayToken: config.linkpayToken });
      return;
    }
    res.status(404).json({ error: "Not found" });
  } catch (e) {
    sendError(res, e);
  }
  });

// finance functions run on 1 GB (≈1.4 GHz instead of the 256 MB default's ≈0.4 GHz): an action took 3–9 s (owner
// 2026-10-21); the few calls a day stay inside the free tier
exports.invoiceApi = functions
  .runWith({ secrets: ["SMTP_PASS"], memory: "1GB" })
  .https.onRequest(async (req, res) => {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.status(204).send(""); return; }

  const path = req.path;
  if (req.method !== "POST") {
    res.status(405).json({ error: "POST required" });
    return;
  }

  try {
    if (path === "/pdf") {
      // the administrator, or (owner 2026-11-09) the parent / student who owns the invoice — the same PDF as e-mailed
      await requireInvoiceDocumentReader(req, req.body?.invoiceId);
      const result = await invoicePdf(req.body?.invoiceId);
      res.json({
        invoiceId: result.invoice.id,
        filename: result.filename,
        contentType: "application/pdf",
        contentBase64: result.content.toString("base64"),
      });
      return;
    }
    if (path === "/credit-note/pdf" || path === "/credit-note/send") {
      const actor = await requireAdminUser(req);
      if (path === "/credit-note/pdf") {
        const result = await creditNotePdf(req.body?.creditNoteId);
        res.json({
          creditNoteId: result.creditNote.id,
          filename: result.filename,
          contentType: "application/pdf",
          contentBase64: result.content.toString("base64"),
        });
        return;
      }
      const result = await sendCreditNoteMessage(req.body?.creditNoteId, { actor });
      res.json(result);
      return;
    }

    // admin: read or switch the automatic daily payment reminders
    if (path === "/reminder-settings") {
      const admin = await requireAdminUser(req);
      if (typeof req.body?.autoEnabled === "boolean") {
        await reminderSettingsRef().set({
          autoEnabled: req.body.autoEnabled,
          updatedAt: new Date().toISOString(),
          updatedByUid: admin.decoded.uid,
          updatedByEmail: String(admin.decoded.email || "").toLowerCase(),
        }, { merge: true });
      }
      res.json({ autoEnabled: await autoRemindersEnabled() });
      return;
    }

    // admin: one test e-mail to the admin's own address; returns the provider's error text when it fails
    if (path === "/email-test") {
      const admin = await requireAdminUser(req);
      const to = firstEmail(admin.decoded.email);
      if (!to) throw httpError(400, "Recipient email is missing");
      try {
        const delivery = await deliverEmail({
          to,
          subject: "KeeleSepp: e-posti test",
          text: "See on KeeleSepa testkiri. Kui see kiri jõudis kohale, töötab arvete ja meeldetuletuste saatmine.",
          html: "<p>See on KeeleSepa testkiri.</p><p>Kui see kiri jõudis kohale, töötab arvete ja meeldetuletuste saatmine.</p>",
        }, { type: "test", createdByUid: admin.decoded.uid, createdByEmail: to });
        res.json({ ok: true, to, status: delivery.status, provider: delivery.provider });
      } catch (e) {
        res.json({ ok: false, to, error: e.detail || e.message || "Email provider error" });
      }
      return;
    }

    // sending invoices and reminders is finance work: administrator only, never a teacher (owner decision 2026-10-11)
    const actor = await requireAdminUser(req);

    if (path === "/send") {
      const result = await sendInvoiceMessage(req.body?.invoiceId, { type: "invoice", actor });
      res.json(result);
      return;
    }

    if (path === "/remind") {
      const result = await sendInvoiceMessage(req.body?.invoiceId, { type: "reminder", actor });
      res.json(result);
      return;
    }

    // batch e-mails go to every unpaid invoice of the school: an administrator decision
    if (path === "/monthly-reminders") {
      await requireAdminUser(req);
      const result = await sendInvoiceBatch({ type: "due10", force: Boolean(req.body?.force), actor });
      res.json(result);
      return;
    }

    if (path === "/overdue-reminders") {
      await requireAdminUser(req);
      const result = await sendInvoiceBatch({ type: "reminder", force: Boolean(req.body?.force), actor });
      res.json(result);
      return;
    }

    res.status(404).json({ error: "Not found" });
  } catch (e) {
    sendError(res, e);
  }
  });

// ---------- bookkeeping (functions/accounting-core.js) ----------
// accountingAccounts/{code}: the chart (seeded from DEFAULT_ACCOUNTS); accountingEntries/{id}: numbered entries;
// meta/accountingCounter_<year>: the next entry number of a year.
async function accountingAccounts() {
  const snap = await db.collection("accountingAccounts").get();
  if (!snap.empty) return snap.docs.map(doc => ({ code: doc.id, ...doc.data() }));
  return DEFAULT_ACCOUNTS.map(account => ({ ...account, active: true }));
}

async function seedAccountingAccounts(actor) {
  const snap = await db.collection("accountingAccounts").limit(1).get();
  if (!snap.empty) return false;
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  for (let i = 0; i < DEFAULT_ACCOUNTS.length; i += 400) {
    const batch = db.batch();
    DEFAULT_ACCOUNTS.slice(i, i + 400).forEach(account => {
      batch.set(db.collection("accountingAccounts").doc(account.code), { ...account, active: true, source: "merit-aktiva", createdAt: nowIso, createdBy: actorData });
    });
    await batch.commit();
  }
  return true;
}

// numbers a group of new entries of one year inside a transaction and writes them
async function writeNumberedEntries(transaction, entries, { actorData, nowIso }) {
  const byYear = new Map();
  entries.forEach(item => {
    const year = Number(item.entry.date.slice(0, 4));
    byYear.set(year, [...(byYear.get(year) || []), item]);
  });
  const counters = await Promise.all([...byYear.keys()].map(year => transaction.get(db.collection("meta").doc(`accountingCounter_${year}`))));
  const written = [];
  [...byYear.entries()].forEach(([year, items], index) => {
    let next = Number(counters[index].exists ? counters[index].data().next : 1) || 1;
    items.forEach(({ ref, entry }) => {
      const record = {
        ...entry,
        number: accountingCore.entryNumber(year, next),
        year,
        sequence: next,
        totalCents: entry.totalCents || entry.lines.reduce((sum, item) => sum + item.debitCents, 0),
        createdAt: nowIso,
        createdBy: actorData,
      };
      next += 1;
      transaction.create(ref, record);
      written.push({ id: ref.id, ...record });
    });
    transaction.set(db.collection("meta").doc(`accountingCounter_${year}`), { next, updatedAt: nowIso }, { merge: true });
  });
  return written;
}

const accountingSourceCollections = ["invoices", "creditNotes", "payments", "payerCredits", "refunds", "expenses", "bankTransactions", "bankStatementLines"];

// Pangapõhine raamatupidamine (docs/ACCOUNTING.md): accountingSettings/bankBooks { since: "YYYY-MM-DD" | "" } — from that
// date on only money linked to the company's bank enters the books (accounting-core bankBooksRule). "" = off (every
// document is booked as before).
const bankBooksRef = () => db.collection("accountingSettings").doc("bankBooks");
async function readBankBooksSince() {
  const snap = await bankBooksRef().get();
  return snap.exists ? String(snap.get("since") || "") : "";
}

async function setBankBooksSince({ actor, since, reason }) {
  const date = String(since || "").trim();
  if (date) {
    validIsoDate(date, "since");
    if (date < accountingCore.ACCOUNTING_START_DATE) throw httpError(400, `Kuupäev ei saa olla enne ${accountingCore.ACCOUNTING_START_DATE}.`);
  }
  const cleanReason = cleanText(reason, 300);
  if (!cleanReason) throw httpError(400, "Põhjus on kohustuslik.");
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const snap = await transaction.get(bankBooksRef());
    const before = snap.exists ? String(snap.get("since") || "") : "";
    const record = { since: date, reason: cleanReason, updatedAt: nowIso, updatedBy: actorData };
    transaction.set(bankBooksRef(), record);
    transaction.create(db.collection("financialAudit").doc(), { entityType: "accountingSettings", entityId: "bankBooks", action: "accounting.bank_books.changed", before, after: date, reason: cleanReason, createdAt: nowIso, createdBy: actorData });
    return { bankBooks: record };
  });
}

let bankStatementService;
function bankStatement() {
  if (!bankStatementService) {
    bankStatementService = require("./bank-statement").createBankStatementService({
      db, httpError, actorSnapshot, cleanRequestId, allocateBankTransaction, assertAccountingDatesOpen, readAccountingLock, accountingAccounts,
    });
  }
  return bankStatementService;
}

async function accountingSources() {
  const snaps = await Promise.all(accountingSourceCollections.map(name => db.collection(name).get()));
  const sources = Object.fromEntries(accountingSourceCollections.map((name, index) => [name, snaps[index].docs.map(doc => ({ id: doc.id, ...doc.data() }))]));
  // FIE invoices are the owner's own, never the company's books (their payments live in fiePayments)
  return { ...sources, invoices: issuerCore.companyOnly(sources.invoices) };
}

// read-only: what the bank rule would not have booked among the existing automatic entries (migration of Jan–Oct 2026)
async function bankBooksReview({ from, to }) {
  const [sources, entriesSnap] = await Promise.all([accountingSources(), db.collection("accountingEntries").where("origin", "==", "auto").get()]);
  const entries = entriesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  return accountingCore.bankBooksMigration(sources, entries, { from: String(from || ""), to: String(to || "") });
}

// creates the automatic entries that are still missing; existing entries are never changed
async function syncAccountingEntries({ actor }) {
  await seedAccountingAccounts(actor);
  const sources = await accountingSources();
  const existing = await db.collection("accountingEntries").where("origin", "==", "auto").select("sourceKey", "deleted").get();
  const known = new Set(existing.docs.map(doc => doc.get("sourceKey")));
  // live automatic entries: a document already in the books keeps its credit notes, cancellations and voids booked
  const inBooks = new Set(existing.docs.filter(doc => !doc.get("deleted")).map(doc => doc.get("sourceKey")));
  const [bankBooksSince, lockedThrough] = await Promise.all([readBankBooksSince(), readAccountingLock()]);
  const desired = accountingCore.automaticEntries(sources, { bankBooksSince, inBooks, lockedThrough });
  const missing = desired.filter(entry => !known.has(entry.sourceKey));
  const actorData = actorSnapshot(actor);
  let created = 0;
  for (let i = 0; i < missing.length; i += 150) {
    const chunk = missing.slice(i, i + 150);
    const nowIso = new Date().toISOString();
    created += await db.runTransaction(async transaction => {
      const refs = chunk.map(entry => db.collection("accountingEntries").doc(accountingCore.autoEntryId(entry.sourceKey)));
      const current = await Promise.all(refs.map(ref => transaction.get(ref)));
      const fresh = chunk.map((entry, index) => ({ ref: refs[index], entry })).filter((item, index) => !current[index].exists);
      if (!fresh.length) return 0;
      await writeNumberedEntries(transaction, fresh, { actorData, nowIso });
      return fresh.length;
    });
  }
  if (created) {
    await db.collection("financialAudit").add({ entityType: "accounting", action: "accounting.synced", createdEntries: created, createdAt: new Date().toISOString(), createdBy: actorData });
  }
  // what waits for the bank (bank rule on): typed payments without a bank line, invoices without a booked payment
  const waiting = bankBooksSince ? accountingCore.bankBooksRule(sources, { since: bankBooksSince, inBooks }).waiting : null;
  return { created, total: desired.length, exclusionConflicts: accountingCore.exclusionBookConflicts(sources), bankBooksSince, waiting };
}

// the supplier and „other” partner cards named on the lines of an entry (accounting-core validateEntry checks they exist;
// a customer is kept with its name — Ostjad are derived from the invoices)
async function partnerCardsOf(lines, type, collection) {
  const ids = [...new Set((Array.isArray(lines) ? lines : [])
    .map(line => (line?.partner?.type === type ? String(line.partner.id || "").trim() : ""))
    .filter(id => /^[A-Za-z0-9_-]{1,160}$/.test(id)))].slice(0, 200);
  if (!ids.length) return new Map();
  const snaps = await db.getAll(...ids.map(id => db.collection(collection).doc(id)));
  return new Map(snaps.filter(snap => snap.exists).map(snap => [snap.id, { id: snap.id, ...snap.data() }]));
}
async function partnerCards(lines) {
  const [suppliers, others] = await Promise.all([partnerCardsOf(lines, "supplier", "suppliers"), partnerCardsOf(lines, "other", "accountingPartners")]);
  return { suppliers, others };
}

async function createAccountingEntry({ actor, values, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const accounts = await accountingAccounts();
  let normalized;
  try {
    // a new manual entry: a line on a supplier account (2110, 1350) needs its supplier (the accountant 2026-10-24)
    // a supplier account line may stay without a partner: the bookkeeper links partners herself later (owner 2026-10-26)
    normalized = accountingCore.validateEntry(values, accounts, await partnerCards(values?.lines));
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  const ref = db.collection("accountingEntries").doc(`manual_${mutationId}`);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const existing = await transaction.get(ref);
    if (existing.exists) return { entry: { id: existing.id, ...existing.data() }, idempotent: true };
    await assertAccountingDatesOpen(transaction, [normalized.date], await readAccountingLock(transaction));
    const [entry] = await writeNumberedEntries(transaction, [{ ref, entry: { ...normalized, origin: "manual", documentType: cleanText(values?.documentType, 40) || "other", requestId: mutationId } }], { actorData, nowIso });
    transaction.create(db.collection("financialAudit").doc(mutationId), { entityType: "accountingEntry", entityId: ref.id, action: "accounting.entry.created", number: entry.number, date: entry.date, totalCents: entry.totalCents, createdAt: nowIso, createdBy: actorData });
    return { entry };
  });
}

async function reverseAccountingEntry({ actor, entryId, date, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const sourceRef = db.collection("accountingEntries").doc(String(entryId || "").trim() || "-");
  const ref = db.collection("accountingEntries").doc(`reversal_${mutationId}`);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const reversalDate = validIsoDate(String(date || appToday(nowIso)).slice(0, 10), "date");
  return db.runTransaction(async transaction => {
    const existing = await transaction.get(ref);
    if (existing.exists) return { entry: { id: existing.id, ...existing.data() }, idempotent: true };
    const sourceSnap = await transaction.get(sourceRef);
    if (!sourceSnap.exists) throw httpError(404, "Kannet ei leitud.");
    const source = { id: sourceSnap.id, ...sourceSnap.data() };
    if (source.deleted) throw httpError(409, "Kanne on kustutatud.");
    if (source.origin === "auto") throw httpError(409, "Automaatkannet parandatakse ridade muutmisega (Muuda) või dokumendi kaudu: kreeditarve, arve tühistamine või makse tühistamine.");
    if (reversalDate < source.date) throw httpError(400, "Storno kuupäev ei saa olla varasem kui kande kuupäev.");
    let storno;
    try {
      storno = accountingCore.reversalOf(source, { date: reversalDate, reason });
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    await assertAccountingDatesOpen(transaction, [reversalDate], await readAccountingLock(transaction));
    const [entry] = await writeNumberedEntries(transaction, [{ ref, entry: { ...storno, requestId: mutationId } }], { actorData, nowIso });
    transaction.update(sourceRef, { reversedBy: ref.id, reversedByNumber: entry.number, reversedAt: nowIso });
    transaction.create(db.collection("financialAudit").doc(mutationId), { entityType: "accountingEntry", entityId: source.id, action: "accounting.entry.reversed", number: source.number, reversalNumber: entry.number, reason: storno.reason, createdAt: nowIso, createdBy: actorData });
    return { entry };
  });
}

async function setAccountingOpening({ actor, balances, requestId }) {
  const mutationId = cleanRequestId(requestId);
  await seedAccountingAccounts(actor);
  const accounts = await accountingAccounts();
  let normalized;
  try {
    normalized = accountingCore.openingEntry(Array.isArray(balances) ? balances : [], accounts);
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const active = await db.collection("accountingEntries").where("origin", "==", "opening").get();
  if (active.docs.some(doc => !doc.get("reversedBy"))) throw httpError(409, "Algsaldod on juba sisestatud. Tühista enne vana algsaldode kanne (storno).");
  const ref = db.collection("accountingEntries").doc(`opening_${mutationId}`);
  return db.runTransaction(async transaction => {
    const existing = await transaction.get(ref);
    if (existing.exists) return { entry: { id: existing.id, ...existing.data() }, idempotent: true };
    const [entry] = await writeNumberedEntries(transaction, [{ ref, entry: { ...normalized, origin: "opening", documentType: "opening", requestId: mutationId } }], { actorData, nowIso });
    transaction.create(db.collection("financialAudit").doc(mutationId), { entityType: "accountingEntry", entityId: ref.id, action: "accounting.opening.created", number: entry.number, totalCents: entry.totalCents, createdAt: nowIso, createdBy: actorData });
    return { entry };
  });
}

// a new account, or a rename / close of an existing one; an account with entries is closed, never deleted
async function saveAccountingAccount({ actor, values }) {
  await seedAccountingAccounts(actor);
  const code = String(values?.code || "").trim();
  if (!/^\d{3,6}$/.test(code)) throw httpError(400, "Konto number on 3–6 numbrit.");
  const name = cleanText(values?.name, 160);
  if (!name) throw httpError(400, "Konto nimetus on kohustuslik.");
  const type = String(values?.type || "");
  if (!["asset", "liability", "equity", "income", "expense"].includes(type)) throw httpError(400, "Vali konto liik.");
  const ref = db.collection("accountingAccounts").doc(code);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const snap = await transaction.get(ref);
    const account = { code, name, type, reportLine: cleanText(values?.reportLine, 160), active: values?.active !== false, updatedAt: nowIso, updatedBy: actorData };
    if (snap.exists && snap.data().type !== type) throw httpError(409, "Olemasoleva konto liiki ei saa muuta; ava uus konto.");
    transaction.set(ref, snap.exists ? account : { ...account, createdAt: nowIso, createdBy: actorData }, { merge: true });
    transaction.create(db.collection("financialAudit").doc(), { entityType: "accountingAccount", entityId: code, action: snap.exists ? "accounting.account.updated" : "accounting.account.created", before: snap.exists ? snap.data() : null, after: account, createdAt: nowIso, createdBy: actorData });
    return { account };
  });
}

// ---------- corrections and the accounting lock (the accountant 2026-10-23, docs/ACCOUNTING.md „Parandamine”) ----------
// accountingSettings/lock: { lockedThrough: "YYYY-MM-DD" | "" } — „Sulge periood kuni …”. A date on or before it, or in a
// closed finance month (financialLockedDates), cannot be booked, edited or deleted; only a storno / correcting entry
// dated after it.
const accountingLockRef = () => db.collection("accountingSettings").doc("lock");
const accountingEntryRef = (id) => db.collection("accountingEntries").doc(String(id || "").trim() || "-");

async function readAccountingLock(transaction) {
  const snap = transaction ? await transaction.get(accountingLockRef()) : await accountingLockRef().get();
  return snap.exists ? String(snap.get("lockedThrough") || "") : "";
}

async function assertAccountingDatesOpen(transaction, dates, lockedThrough) {
  for (const date of [...new Set(dates.filter(Boolean).map(d => String(d).slice(0, 10)))]) {
    if (accountingCore.isLocked(date, lockedThrough)) {
      throw httpError(409, `Periood on suletud kuni ${lockedThrough.split("-").reverse().join(".")}. Paranda uue kandega (storno või parandav kanne).`);
    }
    await assertFinancialDateOpen(transaction, date);
  }
}

const historyItem = ({ action, reason, before, after, nowIso, actorData }) => ({ at: nowIso, by: actorData, action, reason: reason || "", before: before || null, after: after || null });

// the update of a corrected entry: its new content, a history item and, for an automatic entry, the override (the
// source document's own lines stay in `original`)
function correctionPatch(entry, corrected, { reason, nowIso, actorData }) {
  const action = entry.origin === "manual" ? "edit" : "override";
  const patch = {
    ...corrected.after,
    totalCents: corrected.totalCents,
    history: [...(Array.isArray(entry.history) ? entry.history : []), historyItem({ action, reason, before: corrected.before, after: corrected.after, nowIso, actorData })],
    updatedAt: nowIso,
    updatedBy: actorData,
  };
  if (entry.origin !== "manual") {
    // the source document stays linked; its own lines are kept in `original`, the override is what is booked
    patch.original = entry.original || { description: corrected.before.description, lines: corrected.before.lines };
    patch.override = { description: corrected.after.description, lines: corrected.after.lines, reason, at: nowIso, by: actorData };
  }
  return { action, patch };
}

async function updateAccountingEntry({ actor, entryId, values, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const accounts = await accountingAccounts();
  const ref = accountingEntryRef(entryId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const cleanReason = cleanText(reason, 300);
  const cards = await partnerCards(values?.lines);
  return db.runTransaction(async transaction => {
    const [auditSnap, snap, lockedThrough] = await Promise.all([transaction.get(auditRef), transaction.get(ref), readAccountingLock(transaction)]);
    if (auditSnap.exists) return { entry: { id: snap.id, ...snap.data() }, idempotent: true };
    if (!snap.exists) throw httpError(404, "Kannet ei leitud.");
    const entry = { id: snap.id, ...snap.data() };
    let corrected;
    try {
      corrected = accountingCore.correctedEntry(entry, values || {}, accounts, cards);
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    await assertAccountingDatesOpen(transaction, [entry.date, corrected.after.date], lockedThrough);
    // no reason needed (owner 2026-10-30): who, when, before and after are in the history
    const { action, patch } = correctionPatch(entry, corrected, { reason: cleanReason, nowIso, actorData });
    transaction.update(ref, patch);
    transaction.create(auditRef, { entityType: "accountingEntry", entityId: ref.id, action: `accounting.entry.${action}`, number: entry.number, reason: cleanReason, before: corrected.before, after: corrected.after, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
    return { entry: { ...entry, ...patch } };
  });
}

// „Asenda konto” (the accountant 2026-10-23, docs/ACCOUNTING.md „Päevaraamat kui tabel”): the lines of one account in
// the chosen entries move to another account. Each entry gets the same correction as /accounting/entries/update
// (correctedEntry: D = K, open accounts, its number and document stay) with a history item and one financialAudit
// record `<requestId>_<entryId>`, so a repeated request changes nothing twice. Before anything is written every entry
// is checked: one entry in a locked period or a closed month refuses the whole request. The entries are written in
// transactions of BATCH_CHUNK entries (an update and an audit record each, within Firestore's 500 writes).
async function replaceAccountInEntries({ actor, fromAccount, toAccount, entryIds, targets, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanReason = cleanText(reason, 300);
  const from = String(fromAccount || "").trim();
  const to = String(toAccount || "").trim();
  if (!from || !to) throw httpError(400, "Sisesta mõlemad kontod.");
  if (from === to) throw httpError(400, "Kontod on samad.");
  let list;
  try {
    list = accountingCore.batchTargets({ entryIds, targets });
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  const accounts = await accountingAccounts();
  const target = accounts.find(account => String(account.code) === to);
  if (!target) throw httpError(400, `Kontot ${to} pole kontoplaanis.`);
  if (target.active === false) throw httpError(400, `Konto ${to} on suletud.`);
  const auditRefOf = (entryId) => db.collection("financialAudit").doc(`${mutationId}_${entryId}`.slice(0, 700));
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);

  // the check before any write: every entry exists and can be corrected, and its date is open
  const lockedThrough = await readAccountingLock();
  const snaps = [];
  for (const part of accountingCore.chunked(list, 300)) snaps.push(...await db.getAll(...part.map(t => accountingEntryRef(t.entryId))));
  const problems = [];
  const dates = new Set();
  snaps.forEach((snap, index) => {
    if (!snap.exists) { problems.push(`${list[index].entryId} (ei leitud)`); return; }
    const entry = { id: snap.id, ...snap.data() };
    if (!accountingCore.replaceAccountValues(entry, from, to, list[index].lineIndexes)) return;
    if (entry.deleted || entry.reversedBy || entry.origin === "reversal") problems.push(`${entry.number} (kustutatud, storno või tühistatud)`);
    else if (accountingCore.isLocked(entry.date, lockedThrough)) problems.push(`${entry.number} (periood suletud kuni ${lockedThrough.split("-").reverse().join(".")})`);
    else dates.add(String(entry.date).slice(0, 10));
  });
  const closedDays = [...dates].length ? (await db.getAll(...[...dates].map(date => db.collection("financialLockedDates").doc(date)))).filter(snap => snap.exists).map(snap => snap.id) : [];
  snaps.forEach(snap => {
    if (snap.exists && closedDays.includes(String(snap.get("date")).slice(0, 10)) && accountingCore.replaceAccountValues({ id: snap.id, ...snap.data() }, from, to)) problems.push(`${snap.get("number")} (kuu on suletud)`);
  });
  if (problems.length) throw httpError(409, `Asendust ei tehtud. Neid kandeid ei saa muuta: ${problems.slice(0, 10).join(", ")}${problems.length > 10 ? ` ja veel ${problems.length - 10}` : ""}.`);

  const changed = [];
  const unchanged = [];
  let idempotent = 0;
  for (const part of accountingCore.chunked(list)) {
    const result = await db.runTransaction(async transaction => {
      const done = { changed: [], unchanged: [], idempotent: 0 };
      const lockedNow = await readAccountingLock(transaction);
      const entrySnaps = await Promise.all(part.map(t => transaction.get(accountingEntryRef(t.entryId))));
      const auditSnaps = await Promise.all(part.map(t => transaction.get(auditRefOf(t.entryId))));
      const planned = [];
      part.forEach((t, index) => {
        const snap = entrySnaps[index];
        if (auditSnaps[index].exists) {
          done.idempotent += 1;
          done.changed.push({ entryId: t.entryId, number: snap.get("number"), lineIndexes: auditSnaps[index].get("lineIndexes") || [] });
          return;
        }
        if (!snap.exists) throw httpError(404, `Kannet ${t.entryId} ei leitud.`);
        const entry = { id: snap.id, ...snap.data() };
        const replaced = accountingCore.replaceAccountValues(entry, from, to, t.lineIndexes);
        if (!replaced) { done.unchanged.push(t.entryId); return; }
        let corrected;
        try {
          corrected = accountingCore.correctedEntry(entry, replaced.values, accounts);
        } catch (error) {
          throw httpError(error.status || 400, `Kanne ${entry.number}: ${error.message}`);
        }
        planned.push({ t, entry, corrected, lineIndexes: replaced.lineIndexes });
      });
      await assertAccountingDatesOpen(transaction, planned.map(p => p.entry.date), lockedNow);
      planned.forEach(({ t, entry, corrected, lineIndexes }) => {
        const { action, patch } = correctionPatch(entry, corrected, { reason: cleanReason, nowIso, actorData });
        transaction.update(accountingEntryRef(t.entryId), patch);
        transaction.create(auditRefOf(t.entryId), {
          entityType: "accountingEntry", entityId: entry.id, action: `accounting.entry.${action}`, batch: "replace-account",
          fromAccount: from, toAccount: to, lineIndexes, number: entry.number, reason: cleanReason,
          before: corrected.before, after: corrected.after, createdAt: nowIso, createdBy: actorData, requestId: mutationId,
        });
        done.changed.push({ entryId: entry.id, number: entry.number, lineIndexes });
      });
      return done;
    });
    changed.push(...result.changed);
    unchanged.push(...result.unchanged);
    idempotent += result.idempotent;
  }
  return { changed, unchanged, idempotent: idempotent > 0 && idempotent === changed.length, fromAccount: from, toAccount: to };
}

async function deleteAccountingEntry({ actor, entryId, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanReason = cleanText(reason, 300);
  const ref = accountingEntryRef(entryId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const [auditSnap, snap, lockedThrough] = await Promise.all([transaction.get(auditRef), transaction.get(ref), readAccountingLock(transaction)]);
    if (auditSnap.exists) return { entry: { id: snap.id, ...snap.data() }, idempotent: true };
    if (!snap.exists) throw httpError(404, "Kannet ei leitud.");
    const entry = { id: snap.id, ...snap.data() };
    try {
      accountingCore.assertDeletable(entry);
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    await assertAccountingDatesOpen(transaction, [entry.date], lockedThrough);
    const before = accountingCore.snapshotOf(entry);
    // a tombstone: the number is never reused and the content stays readable in the history (RPS § 10, § 12)
    const patch = {
      deleted: true, deletedAt: nowIso, deletedBy: actorData, deleteReason: cleanReason,
      history: [...(Array.isArray(entry.history) ? entry.history : []), historyItem({ action: "delete", reason: cleanReason, before, nowIso, actorData })],
      updatedAt: nowIso, updatedBy: actorData,
    };
    transaction.update(ref, patch);
    transaction.create(auditRef, { entityType: "accountingEntry", entityId: ref.id, action: "accounting.entry.deleted", number: entry.number, reason: cleanReason, before, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
    return { entry: { ...entry, ...patch } };
  });
}

// „Tühista ekslik storno”: the storno becomes a tombstone, its original entry is live again (accounting-core.js
// assertStornoUndoable); both get a history item and the audit keeps one record
async function restoreAccountingEntry({ actor, entryId, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const ref = accountingEntryRef(entryId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const [auditSnap, snap, lockedThrough] = await Promise.all([transaction.get(auditRef), transaction.get(ref), readAccountingLock(transaction)]);
    if (auditSnap.exists) return { entry: { id: snap.id, ...snap.data() }, idempotent: true };
    if (!snap.exists) throw httpError(404, "Kannet ei leitud.");
    const entry = { id: snap.id, ...snap.data() };
    try {
      accountingCore.assertRestorable(entry);
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    await assertAccountingDatesOpen(transaction, [entry.date], lockedThrough);
    const patch = {
      deleted: false, deletedAt: FieldValue.delete(), deletedBy: FieldValue.delete(), deleteReason: FieldValue.delete(),
      history: [...(Array.isArray(entry.history) ? entry.history : []), historyItem({ action: "restore", reason: "", nowIso, actorData })],
      updatedAt: nowIso, updatedBy: actorData,
    };
    transaction.update(ref, patch);
    transaction.create(auditRef, { entityType: "accountingEntry", entityId: ref.id, action: "accounting.entry.restored", number: entry.number, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
    return { entry: { ...entry, deleted: false, history: patch.history } };
  });
}

async function undoAccountingStorno({ actor, entryId, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanReason = cleanText(reason, 300);
  if (!cleanReason) throw httpError(400, "Tühistamise põhjus on kohustuslik.");
  const ref = accountingEntryRef(entryId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const [auditSnap, snap, lockedThrough] = await Promise.all([transaction.get(auditRef), transaction.get(ref), readAccountingLock(transaction)]);
    if (auditSnap.exists) return { entry: { id: snap.id, ...snap.data() }, idempotent: true };
    if (!snap.exists) throw httpError(404, "Kannet ei leitud.");
    const storno = { id: snap.id, ...snap.data() };
    const originalRef = storno.reversalOf ? accountingEntryRef(storno.reversalOf) : null;
    const originalSnap = originalRef ? await transaction.get(originalRef) : null;
    const original = originalSnap?.exists ? { id: originalSnap.id, ...originalSnap.data() } : null;
    try {
      accountingCore.assertStornoUndoable(storno, original);
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    await assertAccountingDatesOpen(transaction, [storno.date, original.date], lockedThrough);
    const before = accountingCore.snapshotOf(storno);
    const patch = {
      deleted: true, deletedAt: nowIso, deletedBy: actorData, deleteReason: cleanReason,
      history: [...(Array.isArray(storno.history) ? storno.history : []), historyItem({ action: "undo-storno", reason: cleanReason, before, nowIso, actorData })],
      updatedAt: nowIso, updatedBy: actorData,
    };
    transaction.update(ref, patch);
    transaction.update(originalRef, {
      reversedBy: FieldValue.delete(), reversedByNumber: FieldValue.delete(), reversedAt: FieldValue.delete(),
      history: [...(Array.isArray(original.history) ? original.history : []), historyItem({ action: "storno-undone", reason: `Storno ${storno.number} tühistati: ${cleanReason}`, nowIso, actorData })],
      updatedAt: nowIso, updatedBy: actorData,
    });
    transaction.create(auditRef, { entityType: "accountingEntry", entityId: ref.id, action: "accounting.entry.storno-undone", number: storno.number, originalId: original.id, originalNumber: original.number, reason: cleanReason, before, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
    return { entry: { ...storno, ...patch }, original: { id: original.id, number: original.number } };
  });
}

// „Ei kuulu raamatupidamisse” (docs/ACCOUNTING.md): the mark on an invoice, and its entries become tombstones (`deleted`,
// history action `excluded`, number never reused, „Näita kustutatud” shows them). Refused in a locked period. The invoice
// keeps its money fields and the student's balance does not change. automaticEntries then skips the invoice on every sync.
async function excludeInvoiceFromAccounting({ actor, invoiceId, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanReason = cleanText(reason, 300);
  if (!cleanReason) throw httpError(400, "Põhjus on kohustuslik.");
  const invoiceRef = db.collection("invoices").doc(String(invoiceId || "").trim() || "-");
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const [auditSnap, invoiceSnap, lockedThrough] = await Promise.all([transaction.get(auditRef), transaction.get(invoiceRef), readAccountingLock(transaction)]);
    if (auditSnap.exists) return { invoiceId: invoiceRef.id, ...auditSnap.data().result, idempotent: true };
    if (!invoiceSnap.exists) throw httpError(404, "Arvet ei leitud.");
    const invoice = { id: invoiceSnap.id, ...invoiceSnap.data() };
    assertCompanyInvoice(actor, invoice, "FIE arve ei ole kunagi ettevõtte raamatupidamises.");
    const [paymentSnap, noteSnap] = await Promise.all([
      transaction.get(db.collection("payments").where("invoiceId", "==", invoice.id)),
      transaction.get(db.collection("creditNotes").where("invoiceId", "==", invoice.id)),
    ]);
    const withId = doc => ({ id: doc.id, ...doc.data() });
    const payments = paymentSnap.docs.map(withId);
    const creditNotes = noteSnap.docs.map(withId);
    const payerCredits = [];
    for (const part of accountingCore.chunked(payments.map(payment => payment.id), 30)) {
      const creditSnap = await transaction.get(db.collection("payerCredits").where("sourcePaymentId", "in", part));
      payerCredits.push(...creditSnap.docs.map(withId));
    }
    const scope = accountingCore.exclusionScope(invoice, { payments, creditNotes, payerCredits });
    try {
      accountingCore.assertExcludable(invoice, scope);
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    const entrySnaps = await Promise.all(scope.sourceKeys.map(key => transaction.get(accountingEntryRef(accountingCore.autoEntryId(key)))));
    const entries = entrySnaps.filter(snap => snap.exists && !snap.get("deleted")).map(withId);
    await assertAccountingDatesOpen(transaction, [invoice.date, ...entries.map(entry => entry.date)], lockedThrough);
    entries.forEach(entry => transaction.update(accountingEntryRef(entry.id), {
      deleted: true, deletedAt: nowIso, deletedBy: actorData, deleteReason: cleanReason, excludedInvoiceId: invoice.id,
      history: [...(Array.isArray(entry.history) ? entry.history : []), historyItem({ action: "excluded", reason: cleanReason, before: accountingCore.snapshotOf(entry), nowIso, actorData })],
      updatedAt: nowIso, updatedBy: actorData,
    }));
    transaction.update(invoiceRef, { accountingExcluded: true, accountingExcludedReason: cleanReason, accountingExcludedAt: nowIso, accountingExcludedBy: actorData });
    // a corrected invoice and its replacement are two documents: the other one stays as it is, so say so
    const relatedInvoices = [
      invoice.correctedBy?.invoiceId ? { id: invoice.correctedBy.invoiceId, num: invoice.correctedBy.invoiceNum || "" } : null,
      invoice.correctionOf ? { id: String(invoice.correctionOf.invoiceId || invoice.correctionOf), num: invoice.correctionOf.invoiceNum || "" } : null,
    ].filter(Boolean);
    const result = { excluded: true, entries: entries.map(entry => ({ id: entry.id, number: entry.number })), relatedInvoices };
    transaction.create(auditRef, { entityType: "invoice", entityId: invoice.id, action: "invoice.accounting_excluded", invoiceNum: invoice.num || "", studentId: invoice.studentId || "", reason: cleanReason, result, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
    return { invoiceId: invoice.id, ...result };
  });
}

// the mark removed: the tombstones made by it are live again (same number, history action `included`); documents that
// have no entry yet get one from the next sync
async function includeInvoiceInAccounting({ actor, invoiceId, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanReason = cleanText(reason, 300);
  if (!cleanReason) throw httpError(400, "Põhjus on kohustuslik.");
  const invoiceRef = db.collection("invoices").doc(String(invoiceId || "").trim() || "-");
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const [auditSnap, invoiceSnap, lockedThrough] = await Promise.all([transaction.get(auditRef), transaction.get(invoiceRef), readAccountingLock(transaction)]);
    if (auditSnap.exists) return { invoiceId: invoiceRef.id, ...auditSnap.data().result, idempotent: true };
    if (!invoiceSnap.exists) throw httpError(404, "Arvet ei leitud.");
    const invoice = { id: invoiceSnap.id, ...invoiceSnap.data() };
    assertCompanyInvoice(actor, invoice, "FIE arve ei ole kunagi ettevõtte raamatupidamises.");
    if (invoice.accountingExcluded !== true) throw httpError(409, "Arve ei ole raamatupidamisest väljas.");
    const entrySnap = await transaction.get(db.collection("accountingEntries").where("excludedInvoiceId", "==", invoice.id));
    const entries = entrySnap.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    await assertAccountingDatesOpen(transaction, [invoice.date, ...entries.map(entry => entry.date)], lockedThrough);
    entries.forEach(entry => transaction.update(accountingEntryRef(entry.id), {
      deleted: FieldValue.delete(), deletedAt: FieldValue.delete(), deletedBy: FieldValue.delete(), deleteReason: FieldValue.delete(), excludedInvoiceId: FieldValue.delete(),
      history: [...(Array.isArray(entry.history) ? entry.history : []), historyItem({ action: "included", reason: cleanReason, after: accountingCore.snapshotOf(entry), nowIso, actorData })],
      updatedAt: nowIso, updatedBy: actorData,
    }));
    transaction.update(invoiceRef, { accountingExcluded: FieldValue.delete(), accountingExcludedReason: FieldValue.delete(), accountingExcludedAt: FieldValue.delete(), accountingExcludedBy: FieldValue.delete() });
    const result = { excluded: false, entries: entries.map(entry => ({ id: entry.id, number: entry.number })) };
    transaction.create(auditRef, { entityType: "invoice", entityId: invoice.id, action: "invoice.accounting_included", invoiceNum: invoice.num || "", studentId: invoice.studentId || "", reason: cleanReason, previousReason: invoice.accountingExcludedReason || "", result, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
    return { invoiceId: invoice.id, ...result };
  });
}

async function setAccountingLock({ actor, lockedThrough, reason }) {
  const date = String(lockedThrough || "").trim();
  if (date) validIsoDate(date, "lockedThrough");
  const cleanReason = cleanText(reason, 300);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const previous = await readAccountingLock(transaction);
    if (previous === date) return { lockedThrough: date };
    if (previous && (!date || date < previous) && !cleanReason) throw httpError(400, "Perioodi uuesti avamiseks on põhjus kohustuslik.");
    transaction.set(accountingLockRef(), { lockedThrough: date, updatedAt: nowIso, updatedBy: actorData, reason: cleanReason });
    transaction.create(db.collection("financialAudit").doc(), { entityType: "accounting", entityId: "lock", action: !previous || (date && date > previous) ? "accounting.period.locked" : "accounting.period.reopened", before: previous, after: date, reason: cleanReason, createdAt: nowIso, createdBy: actorData });
    return { lockedThrough: date };
  });
}

// ---------- Tarnijad and ostuarved (functions/purchases-core.js, docs/ACCOUNTING.md) ----------
async function saveSupplier({ actor, supplierId, values, requestId }) {
  const accounts = await accountingAccounts();
  let record;
  try {
    record = purchasesCore.supplierRecord(values || {}, accounts);
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  const existingId = String(supplierId || "").trim();
  const ref = existingId ? db.collection("suppliers").doc(existingId) : db.collection("suppliers").doc(cleanRequestId(requestId));
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  // the same registry code, or the same name without a different code, is a duplicate (purchases-core supplierDuplicate)
  const all = await db.collection("suppliers").get();
  const duplicate = purchasesCore.supplierDuplicate(record, all.docs.map(doc => ({ id: doc.id, ...doc.data() })), ref.id);
  if (duplicate) throw httpError(409, purchasesCore.duplicateMessage(record, duplicate));
  return db.runTransaction(async transaction => {
    const snap = await transaction.get(ref);
    if (existingId && !snap.exists) throw httpError(404, "Tarnijat ei leitud.");
    if (!existingId && snap.exists) return { supplier: { id: snap.id, ...snap.data() }, idempotent: true };
    const supplier = snap.exists ? { ...record, updatedAt: nowIso, updatedBy: actorData } : { ...record, createdAt: nowIso, createdBy: actorData, updatedAt: nowIso };
    transaction.set(ref, supplier, { merge: true });
    transaction.create(db.collection("financialAudit").doc(), { entityType: "supplier", entityId: ref.id, action: snap.exists ? "supplier.updated" : "supplier.created", before: snap.exists ? snap.data() : null, after: record, createdAt: nowIso, createdBy: actorData });
    return { supplier: { id: ref.id, ...(snap.exists ? snap.data() : {}), ...supplier } };
  });
}

// Tarnijad from Excel (the accountant 2026-10-24): all rows or none — an invalid row or a duplicate (of a saved
// supplier or of another row) refuses the import with the row numbers. One write per supplier and one audit record.
async function importSuppliers({ actor, rows, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const accounts = await accountingAccounts();
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const done = await auditRef.get();
  if (done.exists) return { created: done.get("supplierIds") || [], idempotent: true };
  const all = await db.collection("suppliers").get();
  let plan;
  try {
    plan = purchasesCore.supplierImportPlan(rows, all.docs.map(doc => ({ id: doc.id, ...doc.data() })), accounts);
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  if (plan.problems.length) {
    throw httpError(409, `Importi ei tehtud. ${plan.problems.slice(0, 10).map(p => `Rida ${p.row}: ${p.message}`).join(" ")}${plan.problems.length > 10 ? ` Ja veel ${plan.problems.length - 10} rida.` : ""}`);
  }
  const batch = db.batch();
  const ids = plan.records.map((record, index) => {
    const ref = db.collection("suppliers").doc(`${mutationId}_${index + 1}`.slice(0, 160));
    batch.create(ref, { ...record, createdAt: nowIso, createdBy: actorData, updatedAt: nowIso, importId: mutationId });
    return ref.id;
  });
  batch.create(auditRef, { entityType: "supplier", action: "supplier.imported", count: ids.length, supplierIds: ids, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
  await batch.commit();
  return { created: ids };
}

// Partnerid „Muu” (docs/ACCOUNTING.md „Partnerid”): accountingPartners/{id} — Maksu- ja Tolliamet, Töötukassa, osanik,
// töötaja, pank … A duplicate (the same code, or the same name without a different code) is refused like a supplier.
async function saveAccountingPartner({ actor, partnerId, values, requestId }) {
  let record;
  try {
    record = accountingPartnersCore.otherPartnerRecord(values || {});
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  const existingId = String(partnerId || "").trim();
  if (existingId && !/^[A-Za-z0-9_-]{1,160}$/.test(existingId)) throw httpError(400, "Partneri id on vigane.");
  const ref = db.collection("accountingPartners").doc(existingId || cleanRequestId(requestId));
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const all = await db.collection("accountingPartners").get();
  const duplicate = purchasesCore.supplierDuplicate(record, all.docs.map(doc => ({ id: doc.id, ...doc.data() })), ref.id);
  if (duplicate) throw httpError(409, accountingPartnersCore.partnerDuplicateMessage(record, duplicate));
  return db.runTransaction(async transaction => {
    const snap = await transaction.get(ref);
    if (existingId && !snap.exists) throw httpError(404, "Partnerit ei leitud.");
    if (!existingId && snap.exists) return { partner: { id: snap.id, ...snap.data() }, idempotent: true };
    const partner = snap.exists ? { ...record, updatedAt: nowIso, updatedBy: actorData } : { ...record, createdAt: nowIso, createdBy: actorData, updatedAt: nowIso };
    transaction.set(ref, partner, { merge: true });
    transaction.create(db.collection("financialAudit").doc(), { entityType: "accountingPartner", entityId: ref.id, action: snap.exists ? "accounting.partner.updated" : "accounting.partner.created", before: snap.exists ? snap.data() : null, after: record, createdAt: nowIso, createdBy: actorData });
    return { partner: { id: ref.id, ...(snap.exists ? snap.data() : {}), ...partner } };
  });
}

async function importAccountingPartners({ actor, rows, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const done = await auditRef.get();
  if (done.exists) return { created: done.get("partnerIds") || [], idempotent: true };
  const all = await db.collection("accountingPartners").get();
  let plan;
  try {
    plan = accountingPartnersCore.otherPartnerImportPlan(rows, all.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  if (plan.problems.length) {
    throw httpError(409, `Importi ei tehtud. ${plan.problems.slice(0, 10).map(p => `Rida ${p.row}: ${p.message}`).join(" ")}${plan.problems.length > 10 ? ` Ja veel ${plan.problems.length - 10} rida.` : ""}`);
  }
  const batch = db.batch();
  const ids = plan.records.map((record, index) => {
    const ref = db.collection("accountingPartners").doc(`${mutationId}_${index + 1}`.slice(0, 160));
    batch.create(ref, { ...record, createdAt: nowIso, createdBy: actorData, updatedAt: nowIso, importId: mutationId });
    return ref.id;
  });
  batch.create(auditRef, { entityType: "accountingPartner", action: "accounting.partner.imported", count: ids.length, partnerIds: ids, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
  await batch.commit();
  return { created: ids };
}

// Ostjad: derived from the company's invoices on every call (nothing stored); only name, registry code (companies),
// invoice count and the last invoice date leave the server — no e-mail, address, personal code or student data
async function accountingCustomers() {
  const snap = await db.collection("invoices").get();
  return { customers: accountingPartnersCore.customersFromInvoices(issuerCore.companyOnly(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })))) };
}

const purchaseEntryRef = (sourceKey) => db.collection("accountingEntries").doc(purchasesCore.entryIdOf(sourceKey));

async function savePurchaseInvoice({ actor, purchaseInvoiceId, values, paidNow, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  await seedAccountingAccounts(actor);
  const accounts = await accountingAccounts();
  const existingId = String(purchaseInvoiceId || "").trim();
  const ref = db.collection("purchaseInvoices").doc(existingId || mutationId);
  const supplierRef = db.collection("suppliers").doc(String(values?.supplierId || "").trim() || "-");
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const cleanReason = cleanText(reason, 300);
  return db.runTransaction(async transaction => {
    const [auditSnap, snap, supplierSnap, lockedThrough] = await Promise.all([transaction.get(auditRef), transaction.get(ref), transaction.get(supplierRef), readAccountingLock(transaction)]);
    if (auditSnap.exists || (!existingId && snap.exists)) return { purchaseInvoice: { id: snap.id, ...snap.data() }, idempotent: true };
    if (existingId && !snap.exists) throw httpError(404, "Ostuarvet ei leitud.");
    if (!supplierSnap.exists) throw httpError(400, "Vali tarnija.");
    let record;
    try {
      record = purchasesCore.purchaseInvoiceRecord(values || {}, { accounts, supplier: { id: supplierSnap.id, ...supplierSnap.data() } });
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    const duplicates = await transaction.get(db.collection("purchaseInvoices").where("supplierId", "==", record.supplierId).where("documentNumber", "==", record.documentNumber));
    if (duplicates.docs.some(doc => doc.id !== ref.id && doc.get("status") !== "voided")) throw httpError(409, `Tarnija ${record.supplierName} arve ${record.documentNumber} on juba sisestatud.`);
    const entrySourceKey = purchasesCore.sourceKeyOfInvoice(ref.id);
    const entryRef = purchaseEntryRef(entrySourceKey);
    const newEntry = purchasesCore.purchaseInvoiceEntry(ref.id, record);

    if (existingId) {
      // a correction of the document while its period is open: the invoice and its OA entry change together
      const previous = snap.data();
      if (previous.status === "voided") throw httpError(409, "Tühistatud arvet ei muudeta.");
      const entrySnap = await transaction.get(entryRef);
      await assertAccountingDatesOpen(transaction, [previous.date, record.date], lockedThrough);
      const paidCents = Number(previous.paidCents || 0);
      if (record.totalCents < paidCents) throw httpError(409, "Arve summa ei saa olla väiksem kui juba tasutud summa.");
      if (record.date.slice(0, 4) !== String(previous.date).slice(0, 4)) throw httpError(400, "Aastat ei saa muuta. Tühista arve ja sisesta uuesti.");
      if (record.date > (previous.payments || []).reduce((min, p) => (p.date < min ? p.date : min), "9999-12-31")) throw httpError(400, "Arve kuupäev ei saa olla hilisem kui tasumine.");
      const invoicePatch = { ...record, status: purchasesCore.statusOf(record.totalCents, paidCents), updatedAt: nowIso, updatedBy: actorData };
      if (entrySnap.exists && !entrySnap.get("deleted")) {
        const entry = { id: entrySnap.id, ...entrySnap.data() };
        const before = accountingCore.snapshotOf(entry);
        const after = accountingCore.snapshotOf(newEntry);
        transaction.update(entryRef, {
          date: newEntry.date, description: newEntry.description, documentRef: newEntry.documentRef, lines: newEntry.lines, totalCents: newEntry.totalCents,
          override: FieldValue.delete(),
          history: [...(Array.isArray(entry.history) ? entry.history : []), historyItem({ action: "document", reason: cleanReason || "Ostuarve parandus", before, after, nowIso, actorData })],
          updatedAt: nowIso, updatedBy: actorData,
        });
      }
      transaction.update(ref, invoicePatch);
      transaction.create(auditRef, { entityType: "purchaseInvoice", entityId: ref.id, action: "purchase_invoice.updated", reason: cleanReason, before: { supplierId: previous.supplierId, documentNumber: previous.documentNumber, date: previous.date, dueDate: previous.dueDate, lines: previous.lines, totalCents: previous.totalCents }, after: record, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
      return { purchaseInvoice: { id: ref.id, ...previous, ...invoicePatch } };
    }

    const payments = [];
    let paymentEntry = null;
    if (paidNow) {
      let payment;
      try {
        payment = { id: `p_${mutationId}`, ...purchasesCore.paymentRecord({ date: paidNow.date || record.date, method: paidNow.method, reference: paidNow.reference }, { ...record, paidCents: 0 }) };
      } catch (error) {
        throw httpError(error.status || 400, error.message);
      }
      paymentEntry = purchasesCore.supplierPaymentEntry(ref.id, record, payment);
      payments.push({ ...payment, entryId: purchaseEntryRef(paymentEntry.sourceKey).id, createdAt: nowIso, createdBy: actorData });
    }
    await assertAccountingDatesOpen(transaction, [record.date, ...payments.map(p => p.date)], lockedThrough);
    const items = [{ ref: entryRef, entry: newEntry }];
    if (paymentEntry) items.push({ ref: purchaseEntryRef(paymentEntry.sourceKey), entry: paymentEntry });
    const written = await writeNumberedEntries(transaction, items, { actorData, nowIso });
    const paidCents = payments.reduce((sum, p) => sum + p.amountCents, 0);
    const invoice = {
      ...record, paidCents, payments, status: purchasesCore.statusOf(record.totalCents, paidCents), currency: "EUR",
      documents: [], documentCount: 0, entryId: entryRef.id, entryNumber: written[0].number,
      createdAt: nowIso, createdBy: actorData, updatedAt: nowIso, requestId: mutationId,
    };
    transaction.create(ref, invoice);
    transaction.create(auditRef, { entityType: "purchaseInvoice", entityId: ref.id, action: "purchase_invoice.created", after: record, entryNumbers: written.map(e => e.number), createdAt: nowIso, createdBy: actorData, requestId: mutationId });
    return { purchaseInvoice: { id: ref.id, ...invoice }, entries: written };
  });
}

async function payPurchaseInvoice({ actor, purchaseInvoiceId, payment, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const ref = db.collection("purchaseInvoices").doc(String(purchaseInvoiceId || "").trim() || "-");
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const paymentId = `p_${mutationId}`;
  return db.runTransaction(async transaction => {
    const [snap, lockedThrough] = await Promise.all([transaction.get(ref), readAccountingLock(transaction)]);
    if (!snap.exists) throw httpError(404, "Ostuarvet ei leitud.");
    const invoice = snap.data();
    if ((invoice.payments || []).some(p => p.id === paymentId)) return { purchaseInvoice: { id: snap.id, ...invoice }, idempotent: true };
    if (invoice.status === "voided") throw httpError(409, "Tühistatud arvet ei tasuta.");
    let record;
    try {
      record = { id: paymentId, ...purchasesCore.paymentRecord(payment || {}, invoice) };
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    await assertAccountingDatesOpen(transaction, [record.date], lockedThrough);
    const entry = purchasesCore.supplierPaymentEntry(ref.id, invoice, record);
    const entryRef = purchaseEntryRef(entry.sourceKey);
    const [written] = await writeNumberedEntries(transaction, [{ ref: entryRef, entry }], { actorData, nowIso });
    const payments = [...(invoice.payments || []), { ...record, entryId: entryRef.id, entryNumber: written.number, createdAt: nowIso, createdBy: actorData }];
    const paidCents = payments.reduce((sum, p) => sum + p.amountCents, 0);
    const patch = { payments, paidCents, status: purchasesCore.statusOf(invoice.totalCents, paidCents), updatedAt: nowIso, updatedBy: actorData };
    transaction.update(ref, patch);
    transaction.create(db.collection("financialAudit").doc(mutationId), { entityType: "purchaseInvoice", entityId: ref.id, action: "purchase_invoice.paid", payment: record, entryNumber: written.number, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
    return { purchaseInvoice: { id: ref.id, ...invoice, ...patch }, entry: written };
  });
}

// a payment recorded by mistake, while its date is open: the payment leaves the invoice, its VM entry becomes a
// tombstone with the history
async function removePurchasePayment({ actor, purchaseInvoiceId, paymentId, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanReason = cleanText(reason, 300);
  if (!cleanReason) throw httpError(400, "Põhjus on kohustuslik.");
  const ref = db.collection("purchaseInvoices").doc(String(purchaseInvoiceId || "").trim() || "-");
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const [auditSnap, snap, lockedThrough] = await Promise.all([transaction.get(auditRef), transaction.get(ref), readAccountingLock(transaction)]);
    if (auditSnap.exists) return { purchaseInvoice: { id: snap.id, ...snap.data() }, idempotent: true };
    if (!snap.exists) throw httpError(404, "Ostuarvet ei leitud.");
    const invoice = snap.data();
    const payment = (invoice.payments || []).find(p => p.id === paymentId);
    if (!payment) throw httpError(404, "Tasumist ei leitud.");
    const entryRef = accountingEntryRef(payment.entryId);
    const entrySnap = await transaction.get(entryRef);
    await assertAccountingDatesOpen(transaction, [payment.date], lockedThrough);
    if (entrySnap.exists && !entrySnap.get("deleted")) {
      const entry = { id: entrySnap.id, ...entrySnap.data() };
      if (entry.reversedBy) throw httpError(409, "Tasumise kanne on stornoga tühistatud.");
      transaction.update(entryRef, {
        deleted: true, deletedAt: nowIso, deletedBy: actorData, deleteReason: cleanReason,
        history: [...(Array.isArray(entry.history) ? entry.history : []), historyItem({ action: "delete", reason: cleanReason, before: accountingCore.snapshotOf(entry), nowIso, actorData })],
        updatedAt: nowIso, updatedBy: actorData,
      });
    }
    const payments = (invoice.payments || []).filter(p => p.id !== paymentId);
    const paidCents = payments.reduce((sum, p) => sum + p.amountCents, 0);
    const patch = { payments, paidCents, status: purchasesCore.statusOf(invoice.totalCents, paidCents), removedPayments: [...(invoice.removedPayments || []), { ...payment, removedAt: nowIso, removedBy: actorData, reason: cleanReason }], updatedAt: nowIso, updatedBy: actorData };
    transaction.update(ref, patch);
    transaction.create(auditRef, { entityType: "purchaseInvoice", entityId: ref.id, action: "purchase_invoice.payment_removed", payment, reason: cleanReason, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
    return { purchaseInvoice: { id: ref.id, ...invoice, ...patch } };
  });
}

// void an unpaid invoice: while its date is open the OA entry becomes a tombstone, after the lock a storno is booked
// today
async function voidPurchaseInvoice({ actor, purchaseInvoiceId, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanReason = cleanText(reason, 300);
  if (!cleanReason) throw httpError(400, "Tühistamise põhjus on kohustuslik.");
  const ref = db.collection("purchaseInvoices").doc(String(purchaseInvoiceId || "").trim() || "-");
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const nowIso = new Date().toISOString();
  const actorData = actorSnapshot(actor);
  const today = appToday(nowIso);
  return db.runTransaction(async transaction => {
    const [auditSnap, snap, lockedThrough] = await Promise.all([transaction.get(auditRef), transaction.get(ref), readAccountingLock(transaction)]);
    if (auditSnap.exists) return { purchaseInvoice: { id: snap.id, ...snap.data() }, idempotent: true };
    if (!snap.exists) throw httpError(404, "Ostuarvet ei leitud.");
    const invoice = snap.data();
    if (invoice.status === "voided") throw httpError(409, "Arve on juba tühistatud.");
    if (Number(invoice.paidCents || 0) > 0) throw httpError(409, "Arvel on tasumisi. Eemalda enne tasumised.");
    const entryRef = accountingEntryRef(invoice.entryId);
    const entrySnap = await transaction.get(entryRef);
    const entry = entrySnap.exists ? { id: entrySnap.id, ...entrySnap.data() } : null;
    const open = !accountingCore.isLocked(invoice.date, lockedThrough) && !(await transaction.get(db.collection("financialLockedDates").doc(invoice.date))).exists;
    let storno = null;
    if (entry && !entry.deleted && !entry.reversedBy) {
      if (open) {
        transaction.update(entryRef, {
          deleted: true, deletedAt: nowIso, deletedBy: actorData, deleteReason: `Ostuarve tühistatud: ${cleanReason}`,
          history: [...(Array.isArray(entry.history) ? entry.history : []), historyItem({ action: "delete", reason: `Ostuarve tühistatud: ${cleanReason}`, before: accountingCore.snapshotOf(entry), nowIso, actorData })],
          updatedAt: nowIso, updatedBy: actorData,
        });
      } else {
        await assertAccountingDatesOpen(transaction, [today], lockedThrough);
        const reversal = accountingCore.reversalOf(entry, { date: today, reason: `Ostuarve tühistatud: ${cleanReason}` });
        const stornoRef = db.collection("accountingEntries").doc(`reversal_${mutationId}`);
        [storno] = await writeNumberedEntries(transaction, [{ ref: stornoRef, entry: { ...reversal, requestId: mutationId } }], { actorData, nowIso });
        transaction.update(entryRef, { reversedBy: stornoRef.id, reversedByNumber: storno.number, reversedAt: nowIso });
      }
    }
    const patch = { status: "voided", voidedAt: nowIso, voidedBy: actorData, voidReason: cleanReason, updatedAt: nowIso };
    transaction.update(ref, patch);
    transaction.create(auditRef, { entityType: "purchaseInvoice", entityId: ref.id, action: "purchase_invoice.voided", reason: cleanReason, stornoNumber: storno?.number || "", createdAt: nowIso, createdBy: actorData, requestId: mutationId });
    return { purchaseInvoice: { id: ref.id, ...invoice, ...patch }, storno };
  });
}

async function attachPurchaseDocument({ actor, purchaseInvoiceId, document, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const nowIso = new Date().toISOString();
  let normalized;
  try {
    normalized = purchasesCore.purchaseDocumentRecord({ purchaseInvoiceId, documentId: mutationId, ...document, uploadedAt: nowIso });
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  const ref = db.collection("purchaseInvoices").doc(normalized.purchaseInvoiceId);
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const snap = await transaction.get(ref);
    if (!snap.exists) throw httpError(404, "Ostuarvet ei leitud.");
    const documents = Array.isArray(snap.get("documents")) ? snap.get("documents") : [];
    if (documents.some(item => item.id === mutationId)) return { purchaseInvoice: { id: snap.id, ...snap.data() }, idempotent: true };
    if (documents.length >= 20) throw httpError(409, "Arvel on juba 20 faili.");
    const next = [...documents, { ...normalized, uploadedBy: actorData }];
    transaction.update(ref, { documents: next, documentCount: next.length, updatedAt: nowIso });
    transaction.create(db.collection("financialAudit").doc(mutationId), { entityType: "purchaseInvoice", entityId: ref.id, action: "purchase_invoice.document_attached", document: normalized, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
    return { purchaseInvoice: { id: ref.id, ...snap.data(), documents: next, documentCount: next.length }, document: normalized };
  });
}

// a source document (the supplier's invoice, a receipt) on any accounting entry, manual or automatic (the accountant
// 2026-11-19, docs/ACCOUNTING.md „Fail kandele”). The file is uploaded by the client to
// financial/accounting-entries/{entryId}/{documentId} (storage.rules); here only its metadata joins the entry's
// `documents`. No figure changes, so a closed period (accountingSettings/lock, a closed finance month) does not stop it.
async function attachAccountingEntryDocument({ actor, entryId, document, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const nowIso = new Date().toISOString();
  let normalized;
  try {
    normalized = accountingCore.entryDocumentRecord({ entryId, documentId: mutationId, ...document, uploadedAt: nowIso });
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  const ref = accountingEntryRef(normalized.entryId);
  const actorData = actorSnapshot(actor);
  return db.runTransaction(async transaction => {
    const snap = await transaction.get(ref);
    const entry = snap.exists ? { id: snap.id, ...snap.data() } : null;
    let patch;
    try {
      patch = accountingCore.entryDocumentPatch(entry, normalized, { actorData, nowIso });
    } catch (error) {
      throw httpError(error.status || 400, error.message);
    }
    if (!patch) return { entry, idempotent: true };
    transaction.update(ref, patch);
    transaction.create(db.collection("financialAudit").doc(mutationId), { entityType: "accountingEntry", entityId: ref.id, action: "accounting.entry.document_attached", number: entry.number || "", document: normalized, createdAt: nowIso, createdBy: actorData, requestId: mutationId });
    return { entry: { ...entry, ...patch }, document: normalized };
  });
}

// ---------- INF 3: training costs paid by private persons (functions/inf3-core.js, docs/INF3.md) ----------
// taxIdentities/{studentId}: { studentCode, payerName, payerCode, trainingType, source: "admin" | "form", updatedAt }
// — personal codes, admin-only (teachers can read student cards, so the codes are kept apart).
// taxFormTokens/{token}: { studentId, expiresAt, createdAt, createdBy, submitCount } — a parent's one-time form link.
const TAX_FORM_DAYS = 60;

async function saveTaxIdentity({ actor, studentId, values, source = "admin" }) {
  const id = String(studentId || "").trim();
  if (!/^[A-Za-z0-9_-]{1,160}$/.test(id)) throw httpError(400, "Õpilane puudub.");
  let identity;
  try {
    identity = inf3Core.cleanIdentity(values);
  } catch (error) {
    throw httpError(error.status || 400, error.message);
  }
  const studentSnap = await db.collection("students").doc(id).get();
  if (!studentSnap.exists) throw httpError(404, "Õpilast ei leitud.");
  const nowIso = new Date().toISOString();
  const record = { ...identity, studentId: id, studentName: studentSnap.get("name") || "", source, updatedAt: nowIso, updatedBy: actor ? actorSnapshot(actor) : { role: "parent-form" } };
  // the training type is the school's decision; a parent's form never changes it
  if (source === "form") delete record.trainingType;
  await db.collection("taxIdentities").doc(id).set(record, { merge: true });
  // the payer is usually the parent: their code is kept once and used for all their children (and new ones)
  const payerKey = inf3Core.payerKeyOf(studentSnap.data());
  if (payerKey && identity.payerCode) {
    await db.collection("taxPayers").doc(payerKey).set({ payerName: identity.payerName, payerCode: identity.payerCode, source, updatedAt: nowIso, updatedBy: record.updatedBy, lastStudentId: id }, { merge: true });
  }
  // the audit keeps that a change happened, never the codes themselves
  await db.collection("financialAudit").add({ entityType: "taxIdentity", entityId: id, action: `tax.identity.${source}`, hasStudentCode: Boolean(identity.studentCode), hasPayerCode: Boolean(identity.payerCode), trainingType: identity.trainingType, createdAt: nowIso, createdBy: record.updatedBy });
  return { identity: record };
}

async function createTaxFormLink({ actor, studentId }) {
  const id = String(studentId || "").trim();
  const studentSnap = await db.collection("students").doc(id || "-").get();
  if (!studentSnap.exists) throw httpError(404, "Õpilast ei leitud.");
  const token = crypto.randomBytes(24).toString("base64url");
  const now = new Date();
  await db.collection("taxFormTokens").doc(token).set({ studentId: id, createdAt: now.toISOString(), expiresAt: new Date(now.getTime() + TAX_FORM_DAYS * 86400000).toISOString(), createdBy: actorSnapshot(actor), submitCount: 0 });
  return { url: `${APP_BASE_URL.replace(/\/$/, "")}/maksuandmed/${token}`, expiresInDays: TAX_FORM_DAYS };
}

async function inf3Report({ year }) {
  const y = Number(year);
  if (!Number.isInteger(y) || y < 2020 || y > 2100) throw httpError(400, "Vali aasta.");
  const names = ["invoices", "payments", "payerCredits", "refunds", "bankTransactions", "taxIdentities", "taxPayers", "students"];
  const snaps = await Promise.all(names.map(name => db.collection(name).get()));
  const data = Object.fromEntries(names.map((name, index) => [name, snaps[index].docs.map(doc => ({ id: doc.id, ...doc.data() }))]));
  // the company's INF 3: FIE invoices (the owner's own sole proprietorship) are not the company's training fees
  data.invoices = issuerCore.companyOnly(data.invoices);
  const report = inf3Core.inf3Rows({ year: y, ...data, identities: data.taxIdentities, payers: data.taxPayers, students: data.students.map(s => ({ id: s.id, name: s.name, parentName: s.parentName, payerRegCode: s.payerRegCode, linkedParentId: s.linkedParentId, parentUid: s.parentUid, guardianUid: s.guardianUid, linkedParentIds: s.linkedParentIds, parentEmail: s.parentEmail })) });
  let xml = "";
  if (report.rows.some(row => row.ready)) xml = inf3Core.inf3Xml({ regCode: PAYMENT_DETAILS.regCode, year: y, rows: report.rows });
  return { year: y, regCode: PAYMENT_DETAILS.regCode, ...report, xml };
}

exports.taxFormApi = functions.https.onRequest(async (req, res) => {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.status(204).send(""); return; }
  if (req.method !== "POST") { res.status(405).json({ error: "POST required" }); return; }
  try {
    const token = String(req.body?.token || "");
    if (!/^[A-Za-z0-9_-]{20,80}$/.test(token)) { res.status(404).json({ error: "Link ei kehti." }); return; }
    const tokenRef = db.collection("taxFormTokens").doc(token);
    const tokenSnap = await tokenRef.get();
    const link = tokenSnap.exists ? tokenSnap.data() : null;
    if (!link || link.expiresAt < new Date().toISOString() || Number(link.submitCount || 0) >= 10) { res.status(404).json({ error: "Link ei kehti enam. Palun küsi koolilt uus link." }); return; }
    const studentSnap = await db.collection("students").doc(link.studentId).get();
    const firstName = String(studentSnap.get("name") || "").split(/\s+/)[0];
    if (req.path === "/info") {
      const identity = await db.collection("taxIdentities").doc(link.studentId).get();
      res.json({ studentFirstName: firstName, school: PAYMENT_DETAILS.company, submitted: identity.exists && identity.get("source") === "form" });
      return;
    }
    if (req.path === "/submit") {
      if (req.body?.consent !== true) { res.status(400).json({ error: "Kinnita, et andmed on õiged ja et oled koolituse eest tasunud isik." }); return; }
      await saveTaxIdentity({ actor: null, studentId: link.studentId, values: { studentCode: req.body?.studentCode, payerCode: req.body?.payerCode, payerName: req.body?.payerName, trainingType: inf3Core.DEFAULT_TRAINING_TYPE }, source: "form" });
      await tokenRef.update({ submitCount: FieldValue.increment(1), lastSubmittedAt: new Date().toISOString() });
      res.status(201).json({ ok: true });
      return;
    }
    res.status(404).json({ error: "Not found" });
  } catch (error) {
    res.status(error.status || 500).json({ error: error.status ? error.message : "Salvestamine ebaõnnestus." });
  }
});

async function createExpense({ actor, values, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const normalized = expenseRecord(values);
  const signature = crypto.createHash("sha256").update(JSON.stringify(normalized)).digest("hex");
  const expenseRef = db.collection("expenses").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const actorData = actorSnapshot(actor);
  const nowIso = new Date().toISOString();

  return db.runTransaction(async transaction => {
    const existing = await transaction.get(expenseRef);
    if (existing.exists) {
      if (existing.data().creationSignature !== signature) {
        throw httpError(409, "requestId already used for a different expense");
      }
      return { expense: { id: existing.id, ...existing.data() }, idempotent: true };
    }
    await assertFinancialDateOpen(transaction, normalized.expenseDate);
    const expense = {
      ...normalized,
      currency: "EUR",
      status: "active",
      documents: [],
      documentCount: 0,
      creationSignature: signature,
      createdAt: nowIso,
      createdBy: actorData,
      updatedAt: nowIso,
      requestId: mutationId,
    };
    transaction.create(expenseRef, expense);
    transaction.create(auditRef, {
      entityType: "expense",
      entityId: expenseRef.id,
      action: "expense.created",
      expenseId: expenseRef.id,
      expenseDate: normalized.expenseDate,
      category: normalized.category,
      amountCents: normalized.amountCents,
      amount: normalized.amount,
      vatAmountCents: normalized.vatAmountCents,
      vatAmount: normalized.vatAmount,
      actor: actorData,
      reason: normalized.description,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { expense: { id: expenseRef.id, ...expense }, idempotent: false };
  });
}

async function correctExpense({ actor, expenseId, values, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const sourceId = String(expenseId || "").trim();
  if (!sourceId) throw httpError(400, "expenseId required");
  const cleanReason = cleanText(reason, 500);
  if (!cleanReason) throw httpError(400, "Correction reason required");
  const normalized = expenseRecord(values);
  const signature = crypto.createHash("sha256").update(JSON.stringify({ sourceId, normalized, reason: cleanReason })).digest("hex");
  const sourceRef = db.collection("expenses").doc(sourceId);
  const replacementRef = db.collection("expenses").doc(mutationId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const actorData = actorSnapshot(actor);
  const nowIso = new Date().toISOString();

  return db.runTransaction(async transaction => {
    const [existingReplacement, sourceSnap] = await Promise.all([
      transaction.get(replacementRef),
      transaction.get(sourceRef),
    ]);
    if (existingReplacement.exists) {
      if (existingReplacement.data().creationSignature !== signature || existingReplacement.data().correctsExpenseId !== sourceId) {
        throw httpError(409, "requestId already used for a different expense correction");
      }
      return { expense: { id: existingReplacement.id, ...existingReplacement.data() }, idempotent: true };
    }
    if (!sourceSnap.exists) throw httpError(404, "Expense not found");
    const source = sourceSnap.data();
    if (source.status !== "active") throw httpError(409, "Only an active expense can be corrected");
    await assertFinancialDateOpen(transaction, source.expenseDate);
    if (normalized.expenseDate !== source.expenseDate) await assertFinancialDateOpen(transaction, normalized.expenseDate);

    const replacement = {
      ...normalized,
      currency: "EUR",
      status: "active",
      documents: [],
      documentCount: 0,
      correctsExpenseId: sourceId,
      correctionReason: cleanReason,
      creationSignature: signature,
      createdAt: nowIso,
      createdBy: actorData,
      updatedAt: nowIso,
      requestId: mutationId,
    };
    transaction.update(sourceRef, {
      status: "corrected",
      correctedAt: nowIso,
      correctedBy: actorData,
      correctedByExpenseId: mutationId,
      correctionReason: cleanReason,
      updatedAt: nowIso,
    });
    transaction.create(replacementRef, replacement);
    transaction.create(auditRef, {
      entityType: "expense",
      entityId: sourceId,
      action: "expense.corrected",
      expenseId: sourceId,
      replacementExpenseId: mutationId,
      previous: {
        expenseDate: source.expenseDate || "",
        category: source.category || "",
        description: source.description || "",
        amountCents: Number(source.amountCents) || 0,
        vatAmountCents: Number(source.vatAmountCents) || 0,
      },
      current: normalized,
      actor: actorData,
      reason: cleanReason,
      signature,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { expense: { id: replacementRef.id, ...replacement }, idempotent: false };
  });
}

async function voidExpense({ actor, expenseId, reason, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanExpenseId = String(expenseId || "").trim();
  if (!cleanExpenseId) throw httpError(400, "expenseId required");
  const cleanReason = cleanText(reason, 500);
  if (!cleanReason) throw httpError(400, "Void reason required");
  const signature = crypto.createHash("sha256").update(JSON.stringify({ expenseId: cleanExpenseId, reason: cleanReason })).digest("hex");
  const expenseRef = db.collection("expenses").doc(cleanExpenseId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const actorData = actorSnapshot(actor);
  const nowIso = new Date().toISOString();

  return db.runTransaction(async transaction => {
    const [auditSnap, expenseSnap] = await Promise.all([
      transaction.get(auditRef),
      transaction.get(expenseRef),
    ]);
    if (auditSnap.exists) {
      if (auditSnap.data().signature !== signature || auditSnap.data().action !== "expense.voided") {
        throw httpError(409, "requestId already used for a different financial mutation");
      }
      return { expense: { id: expenseSnap.id, ...expenseSnap.data() }, idempotent: true };
    }
    if (!expenseSnap.exists) throw httpError(404, "Expense not found");
    if (expenseSnap.data().status !== "active") throw httpError(409, "Only an active expense can be voided");
    await assertFinancialDateOpen(transaction, expenseSnap.data().expenseDate);
    transaction.update(expenseRef, {
      status: "voided",
      voidedAt: nowIso,
      voidedBy: actorData,
      voidReason: cleanReason,
      updatedAt: nowIso,
    });
    transaction.create(auditRef, {
      entityType: "expense",
      entityId: cleanExpenseId,
      action: "expense.voided",
      expenseId: cleanExpenseId,
      actor: actorData,
      reason: cleanReason,
      signature,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { expense: { id: expenseSnap.id, ...expenseSnap.data(), status: "voided", voidedAt: nowIso, voidedBy: actorData, voidReason: cleanReason, updatedAt: nowIso }, idempotent: false };
  });
}

async function attachExpenseDocument({ actor, expenseId, document, requestId }) {
  const mutationId = cleanRequestId(requestId);
  const cleanExpenseId = String(expenseId || "").trim();
  const nowIso = new Date().toISOString();
  const normalized = expenseDocumentRecord({
    expenseId: cleanExpenseId,
    documentId: mutationId,
    ...document,
    uploadedAt: nowIso,
  });
  const signature = crypto.createHash("sha256").update(JSON.stringify(normalized)).digest("hex");
  const expenseRef = db.collection("expenses").doc(cleanExpenseId);
  const auditRef = db.collection("financialAudit").doc(mutationId);
  const actorData = actorSnapshot(actor);

  return db.runTransaction(async transaction => {
    const [auditSnap, expenseSnap] = await Promise.all([
      transaction.get(auditRef),
      transaction.get(expenseRef),
    ]);
    if (auditSnap.exists) {
      if (auditSnap.data().signature !== signature || auditSnap.data().action !== "expense.document_attached") {
        throw httpError(409, "requestId already used for a different expense document");
      }
      return { expense: { id: expenseSnap.id, ...expenseSnap.data() }, document: normalized, idempotent: true };
    }
    if (!expenseSnap.exists) throw httpError(404, "Expense not found");
    const expense = expenseSnap.data();
    if (expense.status !== "active") throw httpError(409, "Documents can only be added to an active expense");
    await assertFinancialDateOpen(transaction, expense.expenseDate);
    const documents = Array.isArray(expense.documents) ? expense.documents : [];
    if (documents.length >= 20) throw httpError(409, "Expense already has the maximum number of documents");
    if (documents.some(item => item.id === mutationId)) throw httpError(409, "Document already attached");
    const nextDocuments = [...documents, { ...normalized, uploadedBy: actorData }];
    transaction.update(expenseRef, {
      documents: nextDocuments,
      documentCount: nextDocuments.length,
      updatedAt: nowIso,
    });
    transaction.create(auditRef, {
      entityType: "expense",
      entityId: cleanExpenseId,
      action: "expense.document_attached",
      expenseId: cleanExpenseId,
      document: normalized,
      actor: actorData,
      reason: normalized.fileName,
      signature,
      createdAt: nowIso,
      requestId: mutationId,
    });
    return { expense: { id: expenseSnap.id, ...expense, documents: nextDocuments, documentCount: nextDocuments.length, updatedAt: nowIso }, document: normalized, idempotent: false };
  });
}

// ── API: transactional payment register ──────────────────────
// Payment and invoice aggregates are changed in one transaction. Every
// mutation also creates an immutable financialAudit document.
exports.financeApi = functions.runWith({ memory: "1GB" }).https.onRequest(async (req, res) => {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.status(204).send(""); return; }
  // „Süsteemi olek” (systemHealthTick): the function is deployed and starts; reads nothing, needs no sign-in
  if (req.method === "GET" && req.path === "/health") { res.set("Cache-Control", "no-store"); res.status(200).json({ ok: true }); return; }
  if (req.method !== "POST") {
    res.status(405).json({ error: "POST required" });
    return;
  }

  try {
    if (req.path === "/lessons/journal") {
      const actor = await requireStaffUser(req);
      const result = await saveLessonJournal({
        actor,
        lessonId: req.body?.lessonId,
        scheduleId: req.body?.scheduleId,
        sourceKey: req.body?.sourceKey,
        values: req.body?.lesson,
        completion: req.body?.completion,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/lessons/journal/delete") {
      const actor = await requireStaffUser(req);
      const result = await deleteLessonJournal({
        actor,
        lessonId: req.body?.lessonId,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/lessons/package-consumption/sync") {
      const actor = await requireStaffUser(req);
      const result = await syncLessonPackageConsumption({
        actor,
        lessonId: req.body?.lessonId,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounting/invoices/exclude" || req.path === "/accounting/invoices/include") {
      const service = req.path.endsWith("/exclude") ? excludeInvoiceFromAccounting : includeInvoiceInAccounting;
      const result = await service({ actor: await requireAccountingUser(req), invoiceId: req.body?.invoiceId, reason: req.body?.reason, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/price-list") {
      // „Hinnakiri”: the administrator and the bookkeeper read it, only an administrator saves it
      res.json(await priceListSettings({ actor: await requireAccountingUser(req) }));
      return;
    }
    if (req.path === "/price-list/save") {
      res.json(await priceListSettings({ actor: await requireAdminUser(req), save: req.body?.save || {} }));
      return;
    }
    if (req.path === "/cash/summary") {
      // owner 2026-11-11: Kassa = admin + accountant (finance role, read only); a teacher gets 403
      res.json(await cashSummary({ actor: await requireAccountingUser(req) }));
      return;
    }
    if (req.path === "/cash/receipts") {
      const result = await recordCashReceipt({ actor: await requireStaffUser(req), values: req.body, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/cash/handover") {
      const result = await recordCashHandover({ actor: await requireStaffUser(req), values: req.body, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    // „Maksin välja” (owner 2026-12-14): a payout from the cash box — an admin only
    if (req.path === "/cash/payout") {
      const result = await recordCashPayout({ actor: await requireAdminUser(req), values: req.body || {}, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    // „Minu kassa” (owner 2026-11-11): every staff member's own cash and hand-overs to a cash receiver — checked inside
    if (req.path === "/cash/mine") {
      res.json(await myCash({ actor: await requireStaffUser(req) }));
      return;
    }
    if (req.path === "/cash/handover/request") {
      const result = await requestCashHandover({ actor: await requireStaffUser(req), values: req.body, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    // „Sain sularaha” (owner 2026-11-26): own cash from own student / another payer; create, edit, void — checked inside
    if (req.path === "/cash/teacher-receipt") {
      const result = await teacherCashReceipt({ actor: await requireStaffUser(req), values: req.body || {} });
      res.status(result.idempotent === false && String(req.body?.action || "create") === "create" ? 201 : 200).json(result);
      return;
    }
    if (req.path === "/cash/handover/answer") {
      res.json(await answerCashHandover({ actor: await requireStaffUser(req), values: req.body }));
      return;
    }
    if (req.path === "/cash/handover/cancel") {
      res.json(await cancelCashHandover({ actor: await requireStaffUser(req), values: req.body }));
      return;
    }
    // „Makstud sularahas” on a lesson (owner 2026-11-10): the lesson's teacher (or an admin) only — checked inside
    if (req.path === "/cash/lesson/info") {
      res.json(await lessonCashInfo({ actor: await requireStaffUser(req), values: req.body }));
      return;
    }
    if (req.path === "/cash/lesson/mine") {
      res.json(await lessonCashMine({ actor: await requireStaffUser(req) }));
      return;
    }
    if (req.path === "/cash/lesson") {
      const result = await recordLessonCash({ actor: await requireStaffUser(req), values: req.body });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/cash/lesson/undo") {
      res.json(await undoLessonCash({ actor: await requireStaffUser(req), values: req.body }));
      return;
    }
    if (req.path === "/cash/lesson/amount") {
      res.json(await correctLessonCashAmount({ actor: await requireAdminUser(req), values: req.body }));
      return;
    }
    const actor = await requireAdminUser(req);
    // „Arve väljastaja”: the FIE is the owner's own — another administrator gets the same 404 as an unknown route
    if (req.path.startsWith("/fie/")) {
      if (!actorIsOwner(actor)) throw httpError(404, "Not found");
      if (req.path === "/fie/settings") {
        res.json(await fieSettings({ actor, save: req.body?.save || null }));
      } else if (req.path === "/fie/student-issuer") {
        res.json(await setStudentInvoiceIssuer({ actor, studentId: req.body?.studentId, issuer: req.body?.issuer }));
      } else {
        throw httpError(404, "Not found");
      }
      return;
    }
    if (req.path === "/students/price-privacy/preview" || req.path === "/students/price-privacy/apply") {
      res.json(await studentPricePrivacy({ actor, apply: req.path.endsWith("/apply") }));
      return;
    }
    if (req.path === "/accounting/sync") {
      res.json(await syncAccountingEntries({ actor }));
      return;
    }
    // Pangapõhine raamatupidamine (owner 2026-11-03, functions/bank-statement.js, docs/ACCOUNTING.md)
    if (req.path === "/accounting/bank-books") {
      res.json(await setBankBooksSince({ actor, since: req.body?.since, reason: req.body?.reason }));
      return;
    }
    if (req.path === "/accounting/bank-books/review") {
      res.json(await bankBooksReview({ from: req.body?.from, to: req.body?.to }));
      return;
    }
    if (req.path.startsWith("/bank-statement/")) {
      const service = bankStatement();
      const body = req.body || {};
      if (req.path === "/bank-statement/import") {
        const result = await service.importStatement({ actor, csv: body.csv, fileName: body.fileName, requestId: body.requestId });
        res.status(result.idempotent ? 200 : 201).json(result);
      } else if (req.path === "/bank-statement/confirm") {
        res.json(await service.confirmLine({ actor, lineId: body.lineId, choice: body.choice, requestId: body.requestId }));
      } else if (req.path === "/bank-statement/dismiss") {
        res.json(await service.dismissLine({ lineId: body.lineId }));
      } else if (req.path === "/bank-statement/categorize") {
        res.json(await service.categorizeLine({ actor, lineId: body.lineId, account: body.account, label: body.label, note: body.note, rule: body.rule, requestId: body.requestId }));
      } else if (req.path === "/bank-statement/uncategorize") {
        res.json(await service.uncategorizeLine({ actor, lineId: body.lineId, reason: body.reason }));
      } else if (req.path === "/bank-statement/rules") {
        res.json(await service.saveRule({ actor, ruleId: body.ruleId, rule: body.rule }));
      } else if (req.path === "/bank-statement/balance") {
        res.json(await service.setClosingBalance({ actor, month: body.month, closingCents: body.closingCents }));
      } else if (req.path === "/bank-statement/rematch") {
        res.json(await service.rematch({ actor }));
      } else {
        throw httpError(404, "Not found");
      }
      return;
    }
    if (req.path === "/accounting/entries") {
      const result = await createAccountingEntry({ actor, values: req.body?.entry, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounting/entries/reverse") {
      const result = await reverseAccountingEntry({ actor, entryId: req.body?.entryId, date: req.body?.date, reason: req.body?.reason, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounting/entries/update") {
      const result = await updateAccountingEntry({ actor, entryId: req.body?.entryId, values: req.body?.entry, reason: req.body?.reason, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounting/entries/replace-account") {
      const result = await replaceAccountInEntries({ actor, fromAccount: req.body?.fromAccount, toAccount: req.body?.toAccount, entryIds: req.body?.entryIds, targets: req.body?.targets, reason: req.body?.reason, requestId: req.body?.requestId });
      res.status(result.changed.length && !result.idempotent ? 201 : 200).json(result);
      return;
    }
    if (req.path === "/accounting/entries/delete") {
      const result = await deleteAccountingEntry({ actor, entryId: req.body?.entryId, reason: req.body?.reason, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounting/entries/restore") {
      res.status(201).json(await restoreAccountingEntry({ actor, entryId: req.body?.entryId, requestId: req.body?.requestId }));
      return;
    }
    if (req.path === "/accounting/entries/documents") {
      const result = await attachAccountingEntryDocument({ actor, entryId: req.body?.entryId, document: { storagePath: req.body?.storagePath, fileName: req.body?.fileName, contentType: req.body?.contentType, size: req.body?.size }, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounting/entries/undo-storno") {
      const result = await undoAccountingStorno({ actor, entryId: req.body?.entryId, reason: req.body?.reason, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounting/lock") {
      res.json(await setAccountingLock({ actor, lockedThrough: req.body?.lockedThrough, reason: req.body?.reason }));
      return;
    }
    if (req.path === "/suppliers") {
      const result = await saveSupplier({ actor, supplierId: req.body?.supplierId, values: req.body?.supplier, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/suppliers/import") {
      const result = await importSuppliers({ actor, rows: req.body?.rows, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounting/partners") {
      const result = await saveAccountingPartner({ actor, partnerId: req.body?.partnerId, values: req.body?.partner, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounting/partners/import") {
      const result = await importAccountingPartners({ actor, rows: req.body?.rows, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounting/partners/customers") {
      res.json(await accountingCustomers());
      return;
    }
    if (req.path === "/purchase-invoices") {
      const result = await savePurchaseInvoice({ actor, purchaseInvoiceId: req.body?.purchaseInvoiceId, values: req.body?.purchaseInvoice, paidNow: req.body?.paidNow, reason: req.body?.reason, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/purchase-invoices/pay") {
      const result = await payPurchaseInvoice({ actor, purchaseInvoiceId: req.body?.purchaseInvoiceId, payment: req.body?.payment, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/purchase-invoices/payment/remove") {
      const result = await removePurchasePayment({ actor, purchaseInvoiceId: req.body?.purchaseInvoiceId, paymentId: req.body?.paymentId, reason: req.body?.reason, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/purchase-invoices/void") {
      const result = await voidPurchaseInvoice({ actor, purchaseInvoiceId: req.body?.purchaseInvoiceId, reason: req.body?.reason, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/purchase-invoices/documents") {
      const result = await attachPurchaseDocument({ actor, purchaseInvoiceId: req.body?.purchaseInvoiceId, document: { storagePath: req.body?.storagePath, fileName: req.body?.fileName, contentType: req.body?.contentType, size: req.body?.size }, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounting/opening") {
      const result = await setAccountingOpening({ actor, balances: req.body?.balances, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/accounting/accounts") {
      res.json(await saveAccountingAccount({ actor, values: req.body?.account }));
      return;
    }
    if (req.path === "/tax/identity") {
      res.json(await saveTaxIdentity({ actor, studentId: req.body?.studentId, values: req.body?.identity || {} }));
      return;
    }
    if (req.path === "/tax/form-link") {
      res.status(201).json(await createTaxFormLink({ actor, studentId: req.body?.studentId }));
      return;
    }
    if (req.path === "/tax/inf3") {
      res.json(await inf3Report({ year: req.body?.year }));
      return;
    }
    if (req.path === "/expenses") {
      const result = await createExpense({ actor, values: req.body, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/expenses/correct") {
      const result = await correctExpense({
        actor,
        expenseId: req.body?.expenseId,
        values: req.body,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/expenses/void") {
      const result = await voidExpense({
        actor,
        expenseId: req.body?.expenseId,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/expenses/documents") {
      const result = await attachExpenseDocument({
        actor,
        expenseId: req.body?.expenseId,
        document: {
          storagePath: req.body?.storagePath,
          fileName: req.body?.fileName,
          contentType: req.body?.contentType,
          size: req.body?.size,
        },
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/tariffs") {
      const result = await createTariffVersion({
        actor,
        name: req.body?.name,
        unitPrice: req.body?.unitPrice,
        effectiveFrom: req.body?.effectiveFrom,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/students/tariff-assignments") {
      const result = await assignStudentTariff({
        actor,
        studentId: req.body?.studentId,
        tariffId: req.body?.tariffId,
        effectiveFrom: req.body?.effectiveFrom,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/package-products") {
      const result = await createPackageProduct({
        actor,
        name: req.body?.name,
        lessonCredits: req.body?.lessonCredits,
        totalPrice: req.body?.totalPrice,
        effectiveFrom: req.body?.effectiveFrom,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/student-packages") {
      const result = await issueStudentPackage({
        actor,
        studentId: req.body?.studentId,
        packageProductId: req.body?.packageProductId,
        issuedAt: req.body?.issuedAt,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/invoices/tokens/credit") {
      const result = await creditInvoiceTokens({ actor, invoiceId: req.body?.invoiceId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/student-packages/adjust") {
      const result = await adjustStudentPackage({
        actor,
        studentPackageId: req.body?.studentPackageId,
        creditsDelta: req.body?.creditsDelta,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/invoices/from-lessons") {
      const result = await createLessonInvoice({
        actor,
        studentId: req.body?.studentId,
        lessonIds: req.body?.lessonIds,
        due: req.body?.due,
        description: req.body?.description,
        paymentReference: req.body?.paymentReference,
        requestId: req.body?.requestId,
        issuer: req.body?.issuer,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/lessons/billing-disposition") {
      const result = await setLessonBillingDisposition({
        actor,
        lessonId: req.body?.lessonId,
        billingStatus: req.body?.billingStatus,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/invoices/credit-lesson-line") {
      const result = await createInvoiceLessonCreditNote({
        actor,
        invoiceId: req.body?.invoiceId,
        lessonId: req.body?.lessonId,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/invoices/credit-full") {
      const result = await creditInvoiceInFull({
        actor,
        invoiceId: req.body?.invoiceId,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/invoices/correct") {
      const result = await correctIssuedInvoice({
        actor,
        invoiceId: req.body?.invoiceId,
        amount: req.body?.amount,
        amountCents: req.body?.amountCents,
        payer: req.body?.payer,
        due: req.body?.due,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/cash/allocate") {
      const result = await allocateCashReceipt({ actor, receiptId: req.body?.receiptId, invoiceId: req.body?.invoiceId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/cash/void") {
      res.json(await voidCashEntry({ actor, entryId: req.body?.entryId, reason: req.body?.reason }));
      return;
    }
    if (req.path === "/cash/settings") {
      res.json(await cashReceiverSettings({ actor, save: req.body?.save || null }));
      return;
    }
    if (req.path === "/payments") {
      const result = await recordInvoicePayment({
        actor,
        invoiceId: req.body?.invoiceId,
        amount: req.body?.amount,
        paidAt: req.body?.paidAt,
        method: req.body?.method,
        reference: req.body?.reference,
        note: req.body?.note,
        requestId: req.body?.requestId,
        receivedByUid: req.body?.receivedByUid,
        allowOverpayment: req.body?.allowOverpayment === true,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/payments/line-allocations") {
      const result = await savePaymentLineAllocation({
        actor,
        paymentId: req.body?.paymentId,
        allocations: req.body?.allocations,
        effectiveDate: req.body?.effectiveDate,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/payments/documents") {
      const result = await attachPaymentDocument({
        actor,
        paymentId: req.body?.paymentId,
        storagePath: req.body?.storagePath,
        fileName: req.body?.fileName,
        contentType: req.body?.contentType,
        size: req.body?.size,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/invoices/numbering/preview") {
      res.json(await previewInvoiceNumbering());
      return;
    }
    if (req.path === "/invoices/numbering/repair") {
      const result = await repairInvoiceNumbering({
        actor,
        reason: req.body?.reason,
        expectedFingerprint: req.body?.expectedFingerprint,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/financial-periods/preview") {
      const result = await previewFinancialPeriod({ month: req.body?.month });
      res.json(result);
      return;
    }
    if (req.path === "/financial-analytics/preview") {
      res.json(await previewFinancialAnalytics({ month: req.body?.month }));
      return;
    }
    if (req.path === "/financial-periods/review") {
      const result = await reviewFinancialPeriod({
        actor,
        month: req.body?.month,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/financial-periods/export") {
      const result = await generateFinancialPeriodExport({
        actor,
        month: req.body?.month,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/financial-periods/close") {
      const result = await closeFinancialPeriod({
        actor,
        month: req.body?.month,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
        unmarkedCheck: req.body?.unmarkedCheck,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/financial-periods/corrections") {
      const result = await createFinancialPeriodCorrection({
        actor,
        sourceMonth: req.body?.sourceMonth,
        effectiveDate: req.body?.effectiveDate,
        type: req.body?.type,
        description: req.body?.description,
        amountDelta: req.body?.amountDelta,
        vatDelta: req.body?.vatDelta,
        sourceEntityId: req.body?.sourceEntityId,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/reset-invoice-payments") {
      const result = await resetInvoicePayments({
        actor,
        invoiceId: req.body?.invoiceId,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.json(result);
      return;
    }
    if (req.path === "/bank-transactions/allocate") {
      const result = await allocateBankTransaction({
        actor,
        requestId: req.body?.requestId,
        externalId: req.body?.externalId,
        paidAt: req.body?.paidAt,
        payerName: req.body?.payerName,
        payerAccount: req.body?.payerAccount,
        creditStudentId: req.body?.creditStudentId,
        reference: req.body?.reference,
        amount: req.body?.amount,
        allocations: req.body?.allocations,
        lessonAllocations: req.body?.lessonAllocations,
        note: req.body?.note,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/payer-credits/apply") {
      const result = await applyPayerCredit({
        actor,
        creditId: req.body?.creditId,
        allocations: req.body?.allocations,
        lessonAllocations: req.body?.lessonAllocations,
        note: req.body?.note,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/invoices/resolve-overpayment") {
      const result = await transferInvoiceOverpayment({
        actor,
        invoiceId: req.body?.invoiceId,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/students/leave/settle") {
      const result = await settleStudentLeave({ actor, values: req.body, requestId: req.body?.requestId });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/payer-credits/refund") {
      const result = await refundPayerCredit({
        actor,
        creditId: req.body?.creditId,
        amount: req.body?.amount,
        refundedAt: req.body?.refundedAt,
        method: req.body?.method,
        reference: req.body?.reference,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.status(result.idempotent ? 200 : 201).json(result);
      return;
    }
    if (req.path === "/payments/void") {
      const result = await voidSinglePayment({
        actor,
        paymentId: req.body?.paymentId,
        reason: req.body?.reason,
        requestId: req.body?.requestId,
      });
      res.json(result);
      return;
    }
    res.status(404).json({ error: "Not found" });
  } catch (e) {
    console.warn("financeApi request rejected", {
      path: req.path,
      status: e.status || 500,
      error: String(e.message || e).slice(0, 500),
    });
    sendError(res, e);
  }
});

// Meta Messenger + Instagram adapter. Webhook writes use deterministic IDs,
// so provider retries cannot duplicate a message. Replies require an admin.
exports.metaMessagingApi = functions
  .runWith({ secrets: ["META_PAGE_ACCESS_TOKEN", "META_INSTAGRAM_ACCESS_TOKEN", "META_VERIFY_TOKEN", "META_APP_SECRET"] })
  .https.onRequest(async (req, res) => {
    applyCors(req, res);
    if (req.method === "OPTIONS") { res.status(204).send(""); return; }

    if (req.method === "GET" && req.path === "/webhook") {
      const mode = String(req.query["hub.mode"] || "");
      const token = String(req.query["hub.verify_token"] || "");
      const challenge = String(req.query["hub.challenge"] || "");
      if (mode === "subscribe" && token && token === process.env.META_VERIFY_TOKEN) {
        res.status(200).send(challenge);
      } else {
        res.status(403).send("Forbidden");
      }
      return;
    }

    if (req.method === "POST" && req.path === "/webhook") {
      const signature = req.get("X-Hub-Signature-256") || "";
      if (!verifyMetaSignature({ rawBody: req.rawBody, signature, appSecret: process.env.META_APP_SECRET })) {
        res.status(401).json({ error: "Invalid Meta signature" });
        return;
      }
      const messages = webhookMessages(req.body);
      functions.logger.info("meta webhook", { ...webhookSummary(req.body), stored: messages.length });
      let created = 0;
      for (const message of messages) {
        try {
          await db.collection("messages").doc(message.id).create(message);
          created += 1;
        } catch (error) {
          if (Number(error.code) !== 6 && error.code !== "already-exists") throw error;
        }
      }
      res.status(200).json({ received: messages.length, created });
      return;
    }

    if (req.method === "POST" && req.path === "/reply") {
      try {
        const actor = await requireAdminUser(req);
        const input = normalizeMetaReply(req.body);

        // Fail closed: the browser may only reply to a conversation that was
        // previously ingested and bound by the signed Meta webhook.
        const conversationSnap = await db.collection("messages")
          .where("conversationId", "==", input.conversationId)
          .limit(100)
          .get();
        const boundConversation = conversationSnap.docs
          .map(doc => doc.data())
          .some(message => replyMatchesConversation(message, input));
        if (!boundConversation) throw httpError(409, "Meta conversation is not bound to this recipient");

        const requestConfig = metaSendRequest({
          channel: input.channel,
          recipientId: input.recipientId,
          text: input.text,
          facebookPageId: process.env.META_FACEBOOK_PAGE_ID || "571647362697524",
          instagramAccountId: process.env.META_INSTAGRAM_ACCOUNT_ID || "17841474277841669",
          graphVersion: process.env.META_GRAPH_VERSION || "v26.0",
        });
        const accessToken = process.env[requestConfig.tokenEnv];
        if (!accessToken) throw httpError(503, `${input.channel} messaging is not configured`);

        const response = await fetch(requestConfig.url, {
          method: "POST",
          headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
          body: JSON.stringify(requestConfig.body),
        });
        const provider = await response.json().catch(() => ({}));
        if (!response.ok || !provider.message_id) throw httpError(502, "Meta rejected the reply");
        if (provider.recipient_id && String(provider.recipient_id) !== input.recipientId) {
          throw httpError(502, "Meta returned an unexpected recipient");
        }

        const now = new Date().toISOString();
        const reference = db.collection("messages").doc();
        const actorData = actorSnapshot(actor);
        const message = {
          channel: input.channel,
          conversationId: input.conversationId,
          externalThreadId: input.recipientId,
          externalMessageId: provider.message_id,
          externalSenderId: input.recipientId,
          studentId: "",
          studentName: input.channel === "instagram" ? "Instagrami vestlus" : "Facebooki vestlus",
          teacher: actorData.name,
          text: input.text,
          fromUid: actorData.uid,
          fromName: actorData.name || actorData.email,
          fromRole: "admin",
          createdAt: now,
          date: now.slice(0, 10),
          read: true,
          provider: "meta",
        };
        await reference.create(message);
        res.status(201).json({ id: reference.id, ...message });
      } catch (error) {
        sendError(res, error);
      }
      return;
    }

    res.status(404).json({ error: "Not found" });
  });

// ── API: GET /api/gcal/auth-url ───────────────────────────────
// people wait on these functions: 1 GB (faster CPU) like the finance ones, owner 2026-10-21
exports.gcalApi = functions.runWith({ memory: "1GB" }).https.onRequest(async (req, res) => {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.status(204).send(""); return; }

  const path = req.path;

  // ── GET /gcal/auth-url ──────────────────────────────────────
  if (path === "/gcal/auth-url" && req.method === "GET") {
    const uid = req.query.uid;
    if (!uid) { res.status(400).json({ error: "uid required" }); return; }
    try {
      await requireCalendarOwner(req, uid);
      const oauth2 = getOAuthClient();
      const state = crypto.randomBytes(24).toString("hex");
      await db.collection("oauthStates").doc(state).set({
        uid,
        provider: "gcal",
        requestedWriteAccess: true,
        returnTo: safeCalendarReturnUrl(req.query.returnTo, allowedCorsOrigins(), ""),
        createdAt: FieldValue.serverTimestamp(),
      });
      const url = oauth2.generateAuthUrl({
        access_type: "offline",
        prompt: "consent",
        scope: [GOOGLE_SCOPE_EVENTS_OWNED],
        state,
      });
      res.json({ url });
    } catch (e) {
      sendError(res, e);
    }
    return;
  }

  // ── GET /gcal/callback ──────────────────────────────────────
  if (path === "/gcal/callback" && req.method === "GET") {
    const { code, state } = req.query;
    if (!code || !state) { res.status(400).send("Missing code or state"); return; }
    let returnTo = "";
    try {
      const stateRef = db.collection("oauthStates").doc(String(state));
      const stateSnap = await stateRef.get();
      if (!stateSnap.exists || stateSnap.data().provider !== "gcal") {
        res.status(400).send("Invalid OAuth state");
        return;
      }
      const stateData = stateSnap.data();
      const { uid } = stateData;
      returnTo = stateData.returnTo || "";
      await stateRef.delete();
      const oauth2 = getOAuthClient();
      const { tokens } = await oauth2.getToken(code);
      const existing = await loadCalendarConnection(uid, { migrateLegacy: true });
      const grantedScopes = tokens.scope
        || (stateData.requestedWriteAccess ? GOOGLE_SCOPE_EVENTS_OWNED : existing?.grantedScopes)
        || "";
      const connection = await saveCalendarConnection(uid, {
        connected: true,
        accessToken: tokens.access_token || existing?.accessToken || "",
        refreshToken: tokens.refresh_token || existing?.refreshToken || "",
        expiryDate: tokens.expiry_date || existing?.expiryDate || null,
        grantedScopes,
        writeEnabled: hasCalendarWriteScope(grantedScopes),
        connectedAt: new Date().toISOString(),
        lastSyncAt: null,
        lastSyncCount: 0,
        lastSyncSkipped: 0,
        lastSyncRemoved: 0,
        lastSyncCancelled: 0,
        lastSyncExceptions: 0,
        lastSyncError: "",
        lastPushAt: null,
        lastPushError: "",
      });
      // Trigger initial sync (KeeleSepp → Google only; Google events are not imported)
      if (GOOGLE_IMPORT_ENABLED) await syncTeacherCalendar(uid, connection);
      await flushCalendarSyncOutbox(uid, connection);
      await backfillScheduleToGoogle(uid, connection);
      await syncTeacherGroupsToGoogle(uid, connection);
      // Redirect back to app
      res.redirect(calendarReturnUrl("connected", returnTo));
    } catch (e) {
      console.error("OAuth callback error:", e);
      res.redirect(calendarReturnUrl("error", returnTo));
    }
    return;
  }

  // ── POST /gcal/sync ─────────────────────────────────────────
  if (path === "/gcal/sync" && req.method === "POST") {
    const { uid } = req.body;
    if (!uid) { res.status(400).json({ error: "uid required" }); return; }
    try {
      await requireCalendarOwner(req, uid);
      const connection = await loadCalendarConnection(uid, { migrateLegacy: true });
      if (!connection?.refreshToken) {
        res.status(404).json({ error: "Google Calendar not connected" });
        return;
      }
      const outbox = calendarConnectionCanWrite(connection)
        ? await flushCalendarSyncOutbox(uid, connection)
        : { deleted: 0, failed: 0 };
      // v1 sends no flags and keeps the full re-push; v2 asks for a light sync (only changed or failed lessons).
      const force = req.body.force !== false;
      const pushed = calendarConnectionCanWrite(connection)
        ? await backfillScheduleToGoogle(uid, connection, { force, retryErrors: true })
        : { synced: 0, skipped: 0, failed: 0 };
      const groups = await syncTeacherGroupsToGoogle(uid, connection);
      const result = GOOGLE_IMPORT_ENABLED
        ? await syncTeacherCalendar(uid, connection)
        : { synced: 0, skipped: 0, removed: 0, cancelled: 0, exceptions: 0 };
      res.json({
        importEnabled: GOOGLE_IMPORT_ENABLED,
        success: true,
        synced: result.synced,
        skipped: result.skipped,
        removed: result.removed,
        cancelled: result.cancelled,
        exceptions: result.exceptions,
        pushed: pushed.synced,
        pushFailed: pushed.failed + outbox.failed + groups.failed,
        deferredDeleted: outbox.deleted,
        groupsPushed: groups.synced,
        groupsRemoved: groups.removed,
      });
    } catch (e) {
      console.error("Sync error:", e);
      const message=String(e.message||"Sync failed").slice(0,500);
      try {
        await calendarConnectionRef(uid).set({
          lastSyncError:message,
          updatedAt:new Date().toISOString(),
        },{merge:true});
        await db.collection("users").doc(uid).set({
          gcal: { lastSyncError: message },
        },{merge:true});
      } catch (statusError) {
        console.error("Could not persist Google Calendar sync error:",statusError);
      }
      sendError(res, e);
    }
    return;
  }

  // ── POST /gcal/disconnect ────────────────────────────────────
  if (path === "/gcal/disconnect" && req.method === "POST") {
    const { uid } = req.body;
    if (!uid) { res.status(400).json({ error: "uid required" }); return; }
    try {
      const { profile } = await requireCalendarOwner(req, uid);
      await calendarConnectionRef(uid).delete();
      await db.collection("users").doc(uid).update({
        gcal: FieldValue.delete(),
      });
      // With the Google import off, lessons that once came from Google are KeeleSepp lessons: they stay.
      if (GOOGLE_IMPORT_ENABLED) {
        const teacherName = (profile.displayName || "").split(" ")[0] || profile.displayName || "";
        const byUidSnap = await db.collection("schedule")
          .where("source", "==", "gcal")
          .where("teacherUid", "==", uid)
          .get();
        const byNameSnap = teacherName
          ? await db.collection("schedule").where("source", "==", "gcal").where("teacher", "==", teacherName).get()
          : { docs: [] };
        // Imported lessons that already took place stay as history; only today's and future ones go.
        const today = localDate(new Date(), APP_TIME_ZONE);
        const batch = db.batch();
        const seen = new Set();
        let removed = 0;
        let kept = 0;
        [...byUidSnap.docs, ...byNameSnap.docs].forEach(d => {
          if (seen.has(d.id)) return;
          seen.add(d.id);
          const data = d.data() || {};
          const date = String(data.date || data.startDate || "");
          if (!data.recurring && date && date < today) { kept++; return; }
          batch.delete(d.ref);
          removed++;
        });
        await batch.commit();
        res.json({ success: true, removed, kept });
        return;
      }
      res.json({ success: true, removed: 0, kept: 0, importEnabled: false });
    } catch (e) {
      sendError(res, e);
    }
    return;
  }

  // ── GET /gcal/status ─────────────────────────────────────────
  if (path === "/gcal/status" && req.method === "GET") {
    const uid = req.query.uid;
    if (!uid) { res.status(400).json({ error: "uid required" }); return; }
    try {
      await requireCalendarOwner(req, uid);
      const connection = await loadCalendarConnection(uid, { migrateLegacy: true });
      const gcal = publicCalendarMetadata(connection || {});
      res.json({
        connected: !!gcal.connected,
        connectedAt: gcal.connectedAt || null,
        direction: gcal.direction,
        writeEnabled: gcal.writeEnabled,
        requiresWriteConsent: gcal.requiresWriteConsent,
        lastSyncAt: gcal.lastSyncAt || null,
        lastSyncCount: gcal.lastSyncCount || 0,
        lastSyncSkipped: gcal.lastSyncSkipped || 0,
        lastSyncRemoved: gcal.lastSyncRemoved || 0,
        lastSyncCancelled: gcal.lastSyncCancelled || 0,
        lastSyncExceptions: gcal.lastSyncExceptions || 0,
        lastSyncDeduplicated: gcal.lastSyncDeduplicated || 0,
        lastSyncDeduplicationFailed: gcal.lastSyncDeduplicationFailed || 0,
        lastSyncError: gcal.lastSyncError || "",
        lastPushAt: gcal.lastPushAt || null,
        lastPushError: gcal.lastPushError || "",
        syncGroups: gcal.syncGroups,
        lastGroupPushAt: gcal.lastGroupPushAt || null,
        lastGroupPushError: gcal.lastGroupPushError || "",
      });
    } catch (e) {
      sendError(res, e);
    }
    return;
  }

  // ── POST /gcal/settings ──────────────────────────────────────
  // Teacher's own choice whether group lessons go to their Google Calendar. Turning it off removes the
  // group events KeeleSepp created there.
  if (path === "/gcal/settings" && req.method === "POST") {
    const { uid } = req.body || {};
    if (!uid) { res.status(400).json({ error: "uid required" }); return; }
    try {
      await requireCalendarOwner(req, uid);
      const connection = await loadCalendarConnection(uid, { migrateLegacy: true });
      if (!connection?.refreshToken) {
        res.status(404).json({ error: "Google Calendar not connected" });
        return;
      }
      const syncGroups = req.body.syncGroups !== false;
      const next = await saveCalendarConnection(uid, { syncGroups });
      const groups = await syncTeacherGroupsToGoogle(uid, next);
      res.json({ success: true, syncGroups, groupsPushed: groups.synced, groupsRemoved: groups.removed, groupsFailed: groups.failed });
    } catch (e) {
      sendError(res, e);
    }
    return;
  }

  res.status(404).json({ error: "Not found" });
});

// ── CORE SYNC FUNCTION ────────────────────────────────────────
async function listGoogleCalendarEvents(calendar, params, maxPages = 10) {
  const items = [];
  let pageToken = "";
  for (let page = 0; page < maxPages; page++) {
    const response = await calendar.events.list({
      ...params,
      ...(pageToken ? { pageToken } : {}),
    });
    items.push(...(response.data.items || []));
    pageToken = response.data.nextPageToken || "";
    if (!pageToken) break;
  }
  if (pageToken) {
    throw new Error("Google Calendar sync exceeded the safe pagination limit");
  }
  return items;
}

async function syncTeacherCalendar(uid, tokens) {
  const calendar = await authorizedGoogleCalendar(uid, tokens);

  // Get teacher name from Firestore
  const userDoc = await db.collection("users").doc(uid).get();
  const fullName = userDoc.data()?.displayName || "";
  // Use first name only to match KeeleSepp teacher format (e.g. "Pavel" not "Pavel Zakutailo")
  const teacherName = fullName.split(" ")[0] || fullName;

  // Fetch events: now → 60 days ahead
  const timeMin = new Date().toISOString();
  const timeMax = new Date(Date.now() + 60 * 24 * 60 * 60 * 1000).toISOString();
  const exceptionTimeMin = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const exceptionTimeMax = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString();

  const expandedEvents = await listGoogleCalendarEvents(calendar, {
    calendarId: "primary",
    timeMin,
    timeMax,
    singleEvents: true,
    orderBy: "startTime",
    maxResults: 500,
  });
  // With singleEvents=false Google returns recurring masters and only their
  // exceptional instances, not every ordinary occurrence.
  const compactEvents = await listGoogleCalendarEvents(calendar, {
    calendarId: "primary",
    timeMin: exceptionTimeMin,
    timeMax: exceptionTimeMax,
    singleEvents: false,
    showDeleted: true,
    maxResults: 500,
  });
  const deletedGoogleEventIds = explicitlyDeletedGoogleEventIds(compactEvents);

  const recurringMastersByGoogleId = new Map();
  compactEvents
    .filter(event => event.recurrence && isKeeleSeppManagedGoogleEvent(event))
    .forEach(event => recurringMastersByGoogleId.set(event.id, {
      ...event,
      calendarId: "primary",
    }));
  const managedRecurringIds = [...new Set([
    ...expandedEvents
      .filter(event => event.recurringEventId && isKeeleSeppManagedGoogleEvent(event))
      .map(event => event.recurringEventId),
    ...compactEvents
      .filter(event => event.recurringEventId && isKeeleSeppManagedGoogleEvent(event))
      .map(event => event.recurringEventId),
  ])];
  const missingMasterIds = managedRecurringIds.filter(id => !recurringMastersByGoogleId.has(id));
  if (missingMasterIds.length) {
    const recurringMasters = (await Promise.all(missingMasterIds.map(async eventId => {
      try {
        const response = await calendar.events.get({ calendarId: "primary", eventId });
        return { ...response.data, calendarId: "primary" };
      } catch (error) {
        if (!isGoogleGoneError(error)) {
          console.warn(`Could not load recurring Google event ${eventId}:`, error.message);
        }
        return null;
      }
    }))).filter(Boolean);
    recurringMasters
      .filter(isKeeleSeppManagedGoogleEvent)
      .forEach(event => recurringMastersByGoogleId.set(event.id, event));
  }
  const nativeOccurrenceExceptions = compactEvents.filter(event =>
    event.recurringEventId
    && recurringMastersByGoogleId.has(event.recurringEventId)
    && googleOriginalOccurrenceDate(event, APP_TIME_ZONE)
  );
  let events = [...new Map([
    ...expandedEvents.filter(event => !(
      event.recurringEventId && recurringMastersByGoogleId.has(event.recurringEventId)
    )),
    ...recurringMastersByGoogleId.values(),
    ...compactEvents.filter(event =>
      !event.recurringEventId
        && !event.recurrence
        && event.status !== "cancelled"
        && isKeeleSeppManagedGoogleEvent(event)
    ),
  ].filter(event => event?.id).map(event => [String(event.id), event])).values()];
  // Group lessons pushed by KeeleSepp are not student lessons; they are managed from groups/{id}.
  events = events.filter(event => !isKeeleSeppGroupGoogleEvent(event));
  let synced = 0;
  let skipped = 0;
  let exceptions = 0;

  // Один запрос студентов на весь прогон вместо чтения на каждое событие
  // (раньше: doc.get() на каждый student:ID + полный скан коллекции на каждый
  // фолбэк по имени — до ~500 событий за прогон).
  const [studentsSnap, currentScheduleSnap, pendingDeletionSnap] = await Promise.all([
    db.collection("students").get(),
    db.collection("schedule").where("teacherUid", "==", uid).get(),
    db.collection("calendarSyncOutbox").where("teacherUid", "==", uid).get(),
  ]);
  // lessons deleted in KeeleSepp whose Google event is not removed yet (e.g. no write consent): never re-import
  const pendingDeletionEventIds = new Set(pendingDeletionSnap.docs
    .map(doc => doc.data())
    .filter(entry => entry.action === "delete" && entry.eventId)
    .map(entry => String(entry.eventId)));
  const currentScheduleById = new Map(
    currentScheduleSnap.docs.map(doc => [doc.id, { id: doc.id, ...doc.data() }]),
  );
  const currentScheduleByGoogleId = new Map(
    currentScheduleSnap.docs
      .map(doc => ({ id: doc.id, ...doc.data() }))
      .filter(item => item.gcalEventId)
      .map(item => [String(item.gcalEventId), item]),
  );
  let deduplicated = 0;
  let deduplicationFailed = 0;
  if (calendarConnectionCanWrite(tokens)) {
    const managedEventsByScheduleId = new Map();
    const dedupeCandidates = [...new Map([
      ...events,
      ...compactEvents.filter(event =>
        !event.recurringEventId
          && !event.recurrence
          && event.status !== "cancelled"
          && isKeeleSeppManagedGoogleEvent(event)
      ),
    ].filter(event => event?.id).map(event => [String(event.id), event])).values()];
    dedupeCandidates.forEach(event => {
      const scheduleId = managedGoogleScheduleId(event);
      if (!scheduleId) return;
      if (!managedEventsByScheduleId.has(scheduleId)) managedEventsByScheduleId.set(scheduleId, []);
      managedEventsByScheduleId.get(scheduleId).push(event);
    });
    const removedDuplicateEventIds = new Set();
    for (const [scheduleId, candidates] of managedEventsByScheduleId.entries()) {
      if (candidates.length < 2) continue;
      const linkedGoogleId = String(currentScheduleById.get(scheduleId)?.gcalEventId || "");
      const keep = candidates.find(event => String(event.id || "") === linkedGoogleId)
        || [...candidates].sort((left, right) => String(left.id || "").localeCompare(String(right.id || "")))[0];
      for (const duplicate of candidates) {
        if (duplicate === keep || !duplicate.id) continue;
        try {
          await calendar.events.delete({ calendarId: "primary", eventId: duplicate.id });
          removedDuplicateEventIds.add(String(duplicate.id));
          deduplicated++;
        } catch (error) {
          if (isGoogleGoneError(error)) {
            removedDuplicateEventIds.add(String(duplicate.id));
            deduplicated++;
          } else {
            deduplicationFailed++;
            console.warn(`Could not remove duplicate Google event ${duplicate.id} for ${scheduleId}:`, error.message);
          }
        }
      }
    }
    if (removedDuplicateEventIds.size) {
      events = events.filter(event => !removedDuplicateEventIds.has(String(event.id || "")));
    }
  }
  const studentsById = new Map();
  const studentsByName = new Map(); // normalizedName -> [{...student}]
  for (const doc of studentsSnap.docs) {
    const s = { id: doc.id, ...doc.data() };
    studentsById.set(doc.id, s);
    [...new Set([s.name, ...(Array.isArray(s.nameAliases) ? s.nameAliases : [])]
      .map(normalizeCalendarName).filter(Boolean))].forEach(key => {
        if (!studentsByName.has(key)) studentsByName.set(key, []);
        studentsByName.get(key).push(s);
      });
  }
  const findCachedStudentByName = (name) => {
    const candidates = studentsByName.get(normalizeCalendarName(name)) || [];
    if (!candidates.length) return null;
    const normTeacher = normalizeCalendarName(teacherName);
    const teacherMatches = candidates.filter(s =>
      normTeacher && normalizeCalendarName(s.teacher || "") === normTeacher
    );
    if (teacherMatches.length === 1) return teacherMatches[0];
    if (teacherMatches.length > 1) return null;
    return candidates.length === 1 ? candidates[0] : null;
  };

  const nativeDatesBySeries = new Map();
  nativeOccurrenceExceptions.forEach(event => {
    const master = recurringMastersByGoogleId.get(event.recurringEventId);
    const seriesId = managedGoogleScheduleId(master);
    const originalDate = googleOriginalOccurrenceDate(event, APP_TIME_ZONE);
    if (!seriesId || !originalDate) return;
    if (!nativeDatesBySeries.has(seriesId)) nativeDatesBySeries.set(seriesId, new Set());
    nativeDatesBySeries.get(seriesId).add(originalDate);
  });
  const parentScheduleById = new Map();
  const scheduleWrites = [];
  const nowIso = new Date().toISOString();
  const nativeWindowStart = localDate(new Date(exceptionTimeMin), APP_TIME_ZONE);
  const nativeWindowEnd = localDate(new Date(exceptionTimeMax), APP_TIME_ZONE);

  for (const event of events) {
    const managedScheduleId = managedGoogleScheduleId(event);
    const targetScheduleId = managedScheduleId || `gcal_${event.id}`;
    const existingSchedule = currentScheduleById.get(targetScheduleId)
      || currentScheduleByGoogleId.get(String(event.id || ""));
    if (existingSchedule?.gcalImportSuppressed || pendingDeletionEventIds.has(String(event.id || ""))) {
      skipped++;
      continue;
    }
    // Try to find student ID in event description
    // Format: student:STUDENT_ID anywhere in description
    const description = event.description || "";
    const idMatch = description.match(/student[:\s]+([a-zA-Z0-9]+)/i);
    const studentIdFromDesc = idMatch ? idMatch[1].trim() : null;

    let student = null;

    if (studentIdFromDesc) {
      // Primary: look up by ID from description
      student = studentsById.get(studentIdFromDesc) || null;
    }

    // Preserve a previously verified link even when the event title was later
    // shortened, translated or otherwise changed in Google Calendar.
    if (!student && existingSchedule?.studentId) {
      student = studentsById.get(String(existingSchedule.studentId)) || null;
    }

    // Fallback: try to extract name from title (legacy support)
    if (!student) {
      const studentName = extractCalendarStudentName(event.summary || "");
      if (studentName) {
        student = findCachedStudentByName(studentName);
      }
    }

    // Skip if no student found
    if (!student) { skipped++; continue; }

    let scheduleData = gcalEventToSchedule(
      { ...event, calendarId: "primary" },
      teacherName,
      student.id,
      student.name,
      uid,
    );
    if (!scheduleData?.time) { skipped++; continue; }

    scheduleData = preserveLessonResultDuringGoogleImport(scheduleData, existingSchedule || {});

    const docRef = db.collection("schedule").doc(
      targetScheduleId,
    );
    if (managedScheduleId) {
      if (scheduleData.recurring) {
        const previous = currentScheduleById.get(managedScheduleId) || {};
        const exclusionState = googleNativeExclusionState({
          previousExcludedDates: previous.excludedDates,
          previousNativeDates: previous.gcalNativeExcludedDates,
          currentNativeDates: [...(nativeDatesBySeries.get(managedScheduleId) || [])],
          googleExcludedDates: scheduleData.excludedDates,
          windowStart: nativeWindowStart,
          windowEnd: nativeWindowEnd,
        });
        scheduleData.excludedDates = exclusionState.excludedDates;
        scheduleData.gcalNativeExcludedDates = exclusionState.nativeDates;
      }
      scheduleData.gcalSyncHash = scheduleSyncFingerprint(
        managedScheduleId,
        scheduleData,
        APP_TIME_ZONE,
      );
      scheduleData.gcalLastImportedAt = nowIso;
      if (scheduleData.recurring) {
        parentScheduleById.set(managedScheduleId, scheduleData);
      }
    }
    scheduleWrites.push({ ref: docRef, data: scheduleData });
    synced++;
  }

  for (const event of nativeOccurrenceExceptions) {
    const master = recurringMastersByGoogleId.get(event.recurringEventId);
    const seriesId = managedGoogleScheduleId(master);
    const parent = parentScheduleById.get(seriesId) || currentScheduleById.get(seriesId);
    let scheduleData = googleOccurrenceExceptionSchedule(
      seriesId,
      parent,
      {
        ...event,
        calendarId: "primary",
        description: stripKeeleSeppCalendarMetadata(event.description),
      },
      APP_TIME_ZONE,
      nowIso,
    );
    const exceptionId = managedGoogleOccurrenceExceptionId(seriesId, event.id);
    if (!scheduleData || !exceptionId) {
      skipped++;
      continue;
    }
    scheduleData = preserveLessonResultDuringGoogleImport(
      scheduleData,
      currentScheduleById.get(exceptionId) || {},
    );
    const docRef = db.collection("schedule").doc(exceptionId);
    scheduleWrites.push({ ref: docRef, data: scheduleData });
    synced++;
    exceptions++;
  }

  for (let offset = 0; offset < scheduleWrites.length; offset += 400) {
    const batch = db.batch();
    scheduleWrites.slice(offset, offset + 400).forEach(write => {
      batch.set(write.ref, write.data, { merge: true });
    });
    await batch.commit();
  }

  // Reconcile only explicit Google cancellation tombstones. An event missing
  // from this import can be unmatched, outside the page/window or temporarily
  // unavailable; absence alone must never delete a KeeleSepp record.
  // The tombstone query deliberately looks seven days back. Reconcile the
  // same window: otherwise an event deleted after it happened (for example,
  // yesterday's lesson) is returned by Google but ignored as "before today".
  // Lessons with a recorded result are never removed (calendar-sync-core).
  const syncWindowStart = nativeWindowStart;
  const syncWindowEnd = localDate(new Date(timeMax), APP_TIME_ZONE);
  const activeManagedScheduleIds = new Set(
    events.map(managedGoogleScheduleId).filter(Boolean),
  );
  const importedSnap = await db.collection("schedule").where("teacherUid", "==", uid).get();
  const staleDocs = importedSnap.docs.filter(doc => {
    const event = doc.data();
    return event.source === "gcal"
      && !event.gcalImportSuppressed
      && shouldApplyExplicitGoogleDeletion(event, deletedGoogleEventIds, {
        windowStart: syncWindowStart,
        windowEnd: syncWindowEnd,
        nativeWindowStart,
        nativeWindowEnd,
      });
  });
  for (let offset = 0; offset < staleDocs.length; offset += 400) {
    const deleteBatch = db.batch();
    staleDocs.slice(offset, offset + 400).forEach(doc => deleteBatch.delete(doc.ref));
    await deleteBatch.commit();
  }
  const removed = staleDocs.length;
  const managedStaleDocs = importedSnap.docs.filter(doc => {
    const event = doc.data();
    return event.source === "keelesepp"
      && !activeManagedScheduleIds.has(doc.id)
      && shouldApplyExplicitGoogleDeletion(event, deletedGoogleEventIds, {
        windowStart: syncWindowStart,
        windowEnd: syncWindowEnd,
        nativeWindowStart,
        nativeWindowEnd,
      });
  });
  for (let offset = 0; offset < managedStaleDocs.length; offset += 400) {
    const cancelBatch = db.batch();
    managedStaleDocs.slice(offset, offset + 400).forEach(doc => {
      const cancelled = { ...doc.data(), status: "Tühistatud" };
      cancelBatch.set(doc.ref, {
        status: "Tühistatud",
        gcalEventId: FieldValue.delete(),
        gcalEtag: FieldValue.delete(),
        gcalSyncStatus: "deleted_in_google",
        gcalSyncHash: scheduleSyncFingerprint(doc.id, cancelled, APP_TIME_ZONE),
        gcalDeletedInGoogleAt: new Date().toISOString(),
        updatedAtIso: new Date().toISOString(),
      }, { merge: true });
    });
    await cancelBatch.commit();
  }
  const cancelled = managedStaleDocs.length;

  const syncMetadata = {
    connected: true,
    connectedAt: tokens.connectedAt || null,
    lastSyncAt: new Date().toISOString(),
    lastSyncCount: synced,
    lastSyncSkipped: skipped,
    lastSyncRemoved: removed,
    lastSyncCancelled: cancelled,
    lastSyncExceptions: exceptions,
    lastSyncDeduplicated: deduplicated,
    lastSyncDeduplicationFailed: deduplicationFailed,
    lastSyncError: "",
  };
  await saveCalendarConnection(uid, syncMetadata);

  console.log(`Synced ${synced} events for teacher ${teacherName}, including ${exceptions} native exceptions, skipped ${skipped}, explicitly removed ${removed}, explicitly cancelled ${cancelled}, deduplicated ${deduplicated}, duplicate cleanup failures ${deduplicationFailed}`);
  return { synced, skipped, removed, cancelled, exceptions, deduplicated, deduplicationFailed };
}

async function updateCalendarPushMetadata(uid, { error = "" } = {}) {
  const nowIso = new Date().toISOString();
  const patch = {
    lastPushError: String(error || "").slice(0, 500),
    updatedAt: nowIso,
  };
  if (!error) patch.lastPushAt = nowIso;
  await calendarConnectionRef(uid).set(patch, { merge: true });
  const publicGcalPatch = {
    lastPushError: patch.lastPushError,
  };
  if (!error) publicGcalPatch.lastPushAt = nowIso;
  await db.collection("users").doc(uid).set({
    gcal: publicGcalPatch,
  }, { merge: true });
}

function calendarConnectionCanWrite(connection) {
  return Boolean(
    connection?.connected
    && connection?.refreshToken
    && (connection.writeEnabled || hasCalendarWriteScope(connection.grantedScopes)),
  );
}

async function queueGoogleEventDeletion(scheduleId, schedule, reason) {
  if (!schedule?.gcalEventId || !schedule?.teacherUid) return;
  await db.collection("calendarSyncOutbox").add({
    action: "delete",
    scheduleId,
    teacherUid: schedule.teacherUid,
    calendarId: schedule.gcalCalId || "primary",
    eventId: schedule.gcalEventId,
    reason: String(reason || "Deferred Google Calendar deletion").slice(0, 300),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
}

async function flushCalendarSyncOutbox(uid, connection, calendarOverride = null) {
  if (!calendarConnectionCanWrite(connection)) return { deleted: 0, failed: 0 };
  const snap = await db.collection("calendarSyncOutbox")
    .where("teacherUid", "==", uid)
    .get();
  if (snap.empty) return { deleted: 0, failed: 0 };
  const calendar = calendarOverride || await authorizedGoogleCalendar(uid, connection);
  let deleted = 0;
  let failed = 0;
  for (const doc of snap.docs) {
    const entry = doc.data();
    if (entry.action !== "delete" || !entry.eventId) continue;

    // Verify current schedule state to prevent stale deletion (race condition fix)
    let shouldDefer = false;
    if (entry.scheduleId) {
      const scheduleSnap = await db.collection("schedule").doc(entry.scheduleId).get();
      if (scheduleSnap.exists) {
        const scheduleData = scheduleSnap.data();
        if (scheduleData.status !== "Tühistatud") {
          // The lesson is active again.
          if (scheduleData.gcalEventId === entry.eventId) {
            // Scenario A: current schedule uses THIS event.
            // DO NOT delete from Google, but remove the stale outbox job.
            await doc.ref.delete();
            continue;
          } else if (scheduleData.gcalEventId) {
            // Scenario B: current schedule uses a DIFFERENT event.
            // This queued event is an obsolete orphan. It SHOULD be deleted.
          } else {
            // Scenario C: current schedule has no gcalEventId yet.
            // Sync may be in progress. Defer this outbox job.
            shouldDefer = true;
          }
        }
      }
    }

    if (shouldDefer) continue;

    let successfulDeletion = false;
    try {
      await calendar.events.delete({
        calendarId: entry.calendarId || "primary",
        eventId: entry.eventId,
      });
      successfulDeletion = true;
    } catch (error) {
      if (isGoogleGoneError(error)) {
        successfulDeletion = true;
      } else if (isGoogleRejectedError(error)) {
        // a refused deletion never succeeds on retry: drop the job
        console.warn(`Google refused to delete queued event ${entry.eventId}:`, error.message || error);
        await doc.ref.delete();
        failed++;
        continue;
      } else {
        failed++;
        await doc.ref.set({
          lastError: String(error.message || error).slice(0, 500),
          lastAttemptAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        }, { merge: true });
      }
    }

    if (successfulDeletion) {
      await doc.ref.delete();
      deleted++;

      // Scenario D: Check-then-delete race
      // Ensure the lesson wasn't restored between our initial read and the successful deletion.
      if (entry.scheduleId) {
        const postDeleteSnap = await db.collection("schedule").doc(entry.scheduleId).get();
        if (postDeleteSnap.exists) {
          const postDeleteData = postDeleteSnap.data();
          if (postDeleteData.status !== "Tühistatud" && postDeleteData.gcalEventId === entry.eventId) {
            // The event we just deleted is actively linked. We must mark it for re-sync.
            await postDeleteSnap.ref.set({
              gcalEventId: FieldValue.delete(),
              gcalSyncHash: FieldValue.delete(), // Invalidate hash to force a new sync
              gcalSyncStatus: "queued",
              gcalSyncUpdatedAt: new Date().toISOString(),
            }, { merge: true });
          }
        }
      }
    }
  }
  return { deleted, failed };
}

// Owner decision 2026-10-05: lessons go from KeeleSepp to Google Calendar only. Google events are no longer imported
// (no new lessons from Google, no deletions because an event was removed in Google). Lessons imported earlier are
// now ordinary KeeleSepp lessons: a change in the CRM updates their Google event.
const GOOGLE_IMPORT_ENABLED = false;

async function syncScheduleRecordToGoogle(
  scheduleId,
  before,
  after,
  { force = false, retryErrors = false, connectionOverride = null, calendarOverride = null } = {},
) {
  const schedule = after || before;
  // lessons imported from Google: only deletion/cancellation (and a later re-planning) go back to Google
  const importedAction = importedLessonGoogleAction(before, after, { importEnabled: GOOGLE_IMPORT_ENABLED });
  if (!schedule || schedule.isGroup || importedAction === "skip") {
    return { skipped: "external_or_group" };
  }
  const uid = String(schedule.teacherUid || "").trim();
  if (!uid) return { skipped: "missing_teacher_uid" };
  const connection = connectionOverride
    || await loadCalendarConnection(uid, { migrateLegacy: true });

  if (!after) {
    if (!schedule.gcalEventId) return { skipped: "not_linked" };
    if (!calendarConnectionCanWrite(connection)) {
      await queueGoogleEventDeletion(scheduleId, schedule, "Calendar write consent unavailable");
      return { queued: true };
    }
    try {
      const calendar = calendarOverride || await authorizedGoogleCalendar(uid, connection);
      await calendar.events.delete({
        calendarId: schedule.gcalCalId || "primary",
        eventId: schedule.gcalEventId,
      });
      const staleOutboxSnap = await db.collection("calendarSyncOutbox")
        .where("scheduleId", "==", scheduleId)
        .where("eventId", "==", schedule.gcalEventId)
        .get();
      if (!staleOutboxSnap.empty) {
        const batch = db.batch();
        staleOutboxSnap.docs.forEach(doc => batch.delete(doc.ref));
        await batch.commit();
      }
      await updateCalendarPushMetadata(uid);
      return { deleted: true };
    } catch (error) {
      if (isGoogleGoneError(error)) return { deleted: true, alreadyGone: true };
      if (isGoogleRejectedError(error)) {
        // not retried and not shown as a sync failure: the event stays in Google, the teacher removes it there
        console.warn(`Google refused to delete event ${schedule.gcalEventId} of ${scheduleId}:`, error.message || error);
        return { rejected: true };
      }
      await queueGoogleEventDeletion(scheduleId, schedule, error.message || "Google deletion failed");
      await updateCalendarPushMetadata(uid, { error: error.message || "Google deletion failed" });
      return { queued: true, error: error.message || String(error) };
    }
  }

  const syncHash = scheduleSyncFingerprint(scheduleId, after, APP_TIME_ZONE);
  const isErrorMatch = after.gcalSyncAttemptHash === syncHash && after.gcalSyncStatus === "error";
  if (!force) {
    if (after.gcalSyncHash === syncHash && after.gcalSyncStatus !== "error") return { skipped: "already_synchronized" };
    if (isErrorMatch && !retryErrors) return { skipped: "already_synchronized" };
  }
  const scheduleRef = db.collection("schedule").doc(scheduleId);
  if (!calendarConnectionCanWrite(connection)) {
    // a cancelled imported lesson stays cancelled even before Google can be written; the event goes later
    if (importedAction === "cancel") {
      await queueGoogleEventDeletion(scheduleId, after, "Calendar write consent unavailable");
      await scheduleRef.set({
        gcalImportSuppressed: true,
        gcalSyncStatus: "cancelled",
        gcalSyncUpdatedAt: new Date().toISOString(),
      }, { merge: true });
      return { queued: true, cancelled: true };
    }
    return { skipped: "write_consent_required" };
  }

  const requestBody = scheduleToGoogleEvent(scheduleId, after, APP_TIME_ZONE);
  if (!requestBody && after.status !== "Tühistatud") {
    await scheduleRef.set({
      gcalSyncHash: syncHash,
      gcalSyncAttemptHash: syncHash,
      gcalSyncStatus: "skipped",
      gcalSyncError: "Tunnil puudub Google Calendariga sünkroonimiseks vajalik seos, kuupäev või kellaaeg.",
      gcalSyncUpdatedAt: new Date().toISOString(),
    }, { merge: true });
    return { skipped: "invalid_schedule" };
  }

  try {
    const calendar = calendarOverride || await authorizedGoogleCalendar(uid, connection);
    if (after.status === "Tühistatud") {
      if (after.gcalEventId) {
        try {
          await calendar.events.delete({
            calendarId: after.gcalCalId || "primary",
            eventId: after.gcalEventId,
          });
        } catch (error) {
          if (isGoogleRejectedError(error)) {
            console.warn(`Google refused to delete event ${after.gcalEventId} of cancelled ${scheduleId}:`, error.message || error);
          } else if (!isGoogleGoneError(error)) {
            await queueGoogleEventDeletion(scheduleId, after, error.message || "Google deletion failed during cancellation");
          }
        }
      }
      await scheduleRef.set({
        gcalEventId: FieldValue.delete(),
        gcalEtag: FieldValue.delete(),
        // an imported lesson stays cancelled: the next Google import must not bring it back
        ...(after.source === "gcal" ? { gcalImportSuppressed: true } : {}),
        gcalSyncHash: syncHash,
        gcalSyncAttemptHash: syncHash,
        gcalSyncStatus: "cancelled",
        gcalSyncError: "",
        gcalSyncedAt: new Date().toISOString(),
      }, { merge: true });
      await updateCalendarPushMetadata(uid);
      return { cancelled: true };
    }

    let googleEvent;
    if (after.gcalEventId) {
      try {
        const response = await calendar.events.patch({
          calendarId: after.gcalCalId || "primary",
          eventId: after.gcalEventId,
          requestBody,
        });
        googleEvent = response.data;
      } catch (error) {
        if (!isGoogleGoneError(error)) throw error;
      }
    }
    if (!googleEvent) {
      const existingManagedEvents = await listGoogleCalendarEvents(calendar, {
        calendarId: "primary",
        privateExtendedProperty: `keeleseppScheduleId=${scheduleId}`,
        showDeleted: false,
        singleEvents: false,
        maxResults: 25,
      }, 1);
      const existingManagedEvent = existingManagedEvents.find(event =>
        managedGoogleScheduleId(event) === scheduleId
      );
      if (existingManagedEvent?.id) {
        const response = await calendar.events.patch({
          calendarId: "primary",
          eventId: existingManagedEvent.id,
          requestBody,
        });
        googleEvent = response.data;
      } else {
        const response = await calendar.events.insert({
          calendarId: "primary",
          requestBody,
        });
        googleEvent = response.data;
      }
    }

    await scheduleRef.set({
      gcalEventId: googleEvent.id,
      gcalCalId: "primary",
      gcalEtag: googleEvent.etag || "",
      gcalSyncHash: syncHash,
      gcalSyncAttemptHash: syncHash,
      gcalSyncStatus: "synced",
      gcalSyncError: "",
      gcalSyncedAt: new Date().toISOString(),
      source: "keelesepp",
      ...(after.gcalImportSuppressed ? { gcalImportSuppressed: FieldValue.delete() } : {}),
    }, { merge: true });
    await updateCalendarPushMetadata(uid);
    return { synced: true, eventId: googleEvent.id };
  } catch (error) {
    const message = String(error.message || error).slice(0, 500);
    await scheduleRef.set({
      gcalSyncAttemptHash: syncHash,
      gcalSyncStatus: "error",
      gcalSyncError: message,
      gcalSyncUpdatedAt: new Date().toISOString(),
    }, { merge: true });
    await updateCalendarPushMetadata(uid, { error: message });
    return { error: message };
  }
}

function calendarTeacherKey(value) {
  const first = normalizeCalendarName(value).split(/\s+/)[0] || "";
  return {
    yelyzaveta: "elizaveta",
    elizaveta: "elizaveta",
    anhelina: "angelina",
    angelina: "angelina",
    elena: "jelena",
    jelena: "jelena",
  }[first] || first;
}

async function backfillScheduleToGoogle(uid, connection, { force = false, retryErrors = false } = {}) {
  if (!calendarConnectionCanWrite(connection)) return { synced: 0, skipped: 0, failed: 0 };
  const [scheduleSnap, userSnap] = await Promise.all([
    db.collection("schedule").get(),
    db.collection("users").doc(uid).get(),
  ]);
  const teacherKey = calendarTeacherKey(userSnap.data()?.displayName || "");
  const candidateDocs = scheduleSnap.docs.filter(doc => {
    const schedule = doc.data();
    if (schedule.teacherUid === uid) return true;
    return !schedule.teacherUid
      && teacherKey
      && calendarTeacherKey(schedule.teacherFull || schedule.teacher) === teacherKey;
  });
  const calendar = await authorizedGoogleCalendar(uid, connection);
  let synced = 0;
  let skipped = 0;
  let failed = 0;
  for (const doc of candidateDocs) {
    const schedule = doc.data();
    const scheduleDate = schedule.date || schedule.startDate || "";
    if (schedule.source === "gcal" || (!schedule.recurring && scheduleDate < localDate(new Date(), APP_TIME_ZONE))) {
      skipped++;
      continue;
    }
    if (!schedule.teacherUid) {
      await doc.ref.set({
        teacherUid: uid,
        teacherFull: schedule.teacherFull || userSnap.data()?.displayName || schedule.teacher || "",
        gcalSyncStatus: "queued",
        gcalSyncUpdatedAt: new Date().toISOString(),
      }, { merge: true });
      skipped++;
      continue;
    }
    const result = await syncScheduleRecordToGoogle(
      doc.id,
      null,
      schedule,
      { force, retryErrors, connectionOverride: connection, calendarOverride: calendar },
    );
    if (result.synced || result.cancelled) synced++;
    else if (result.error) failed++;
    else skipped++;
  }
  return { synced, skipped, failed };
}

// ── E-mails to students and parents (owner 2026-10-25; docs/EMAIL_NOTIFICATIONS.md) ──────────────────────────────
// Triggers only queue a job (learnerEmailJobs); the 5-minute tick sends. Every type is off until the administrator
// switches it on in Seaded → E-kirjad (emailSettings/learner).
let learnerEmailService = null;
function learnerEmails() {
  if (!learnerEmailService) learnerEmailService = require("./learner-email-service").createLearnerEmailService({ db, deliver: deliverEmail });
  return learnerEmailService;
}

exports.learnerEmailsTick = functions
  .runWith({ secrets: ["SMTP_PASS"], timeoutSeconds: 300, memory: "512MB" })
  .pubsub
  .schedule("every 5 minutes")
  .timeZone(APP_TIME_ZONE)
  .onRun(async () => {
    const result = await learnerEmails().tick();
    if (!result.off) console.log("Learner e-mails", JSON.stringify(result));
    return null;
  });

// a lesson moved / cancelled by staff, or written by the planner („Kinnita ajakava”, plannerBatchId)
exports.queueLearnerScheduleEmail = functions
  .firestore
  .document("schedule/{scheduleId}")
  .onWrite(async (change, context) => {
    try {
      await learnerEmails().onScheduleWrite(context.params.scheduleId, change.before.exists ? change.before.data() : null, change.after.exists ? change.after.data() : null);
    } catch (error) {
      console.error("learner e-mail queue (schedule) failed", context.params.scheduleId, error);
    }
    return null;
  });

// a handed-in worksheet / exercise reviewed by the teacher for the first time („Töö on kontrollitud”)
exports.queueLearnerWorksheetReviewEmail = functions
  .firestore
  .document("worksheetAssignments/{docId}")
  .onUpdate(async (change, context) => {
    try {
      await learnerEmails().onReviewWrite("worksheetAssignments", context.params.docId, change.before.data(), change.after.data());
    } catch (error) {
      console.error("learner e-mail queue (worksheet review) failed", context.params.docId, error);
    }
    return null;
  });

exports.queueLearnerExerciseReviewEmail = functions
  .firestore
  .document("exerciseResults/{docId}")
  .onUpdate(async (change, context) => {
    try {
      await learnerEmails().onReviewWrite("exerciseResults", context.params.docId, change.before.data(), change.after.data());
    } catch (error) {
      console.error("learner e-mail queue (exercise review) failed", context.params.docId, error);
    }
    return null;
  });

// A parent or student registered themselves: tell the school so an administrator can approve the account.
exports.notifyPendingAccount = functions
  .runWith({ secrets: ["SMTP_PASS"] })
  .firestore
  .document("users/{uid}")
  .onCreate(async (snap, context) => {
    const profile = snap.data() || {};
    if (profile.approvalStatus !== "pending") return null;
    const { composePendingAccountEmail } = require("./account-approval-core");
    try {
      await deliverEmail(composePendingAccountEmail(profile), { kind: "account-pending", uid: context.params.uid });
    } catch (error) {
      console.error("pending account e-mail failed", context.params.uid, error);
    }
    return null;
  });

// A new account accepted the terms at registration (users doc with termsVersion, incl. trial accounts): log the
// acceptance and, when switched on in Seaded, e-mail the accepted text (functions/terms-service.js, docs/TERMS_VERSIONS.md).
exports.recordTermsOnRegistration = functions
  .runWith({ secrets: ["SMTP_PASS"] })
  .firestore
  .document("users/{uid}")
  .onCreate(async (snap, context) => {
    const profile = snap.data() || {};
    if (!profile.termsVersion && !profile.termsAcceptedAt) return null;
    try {
      const { acceptedVersion } = require("./terms-core");
      await require("./terms-service").recordAcceptance(db, {
        uid: context.params.uid, profile, version: acceptedVersion(profile).id, acceptedAt: profile.termsAcceptedAt,
        source: profile.role === "trial" ? "trial" : "registration",
      }, { FieldValue, deliverEmail });
    } catch (error) {
      console.error("terms acceptance on registration failed", context.params.uid, error.message);
    }
    return null;
  });

// New homework (CRM „Kodutööd”, Live Classroom „Anna kodutöö”): e-mail the student and the parent(s).
// Imports and older records stay silent (shouldAnnounceHomework); a failed e-mail never blocks the homework.
exports.notifyHomeworkCreated = functions
  .runWith({ secrets: ["SMTP_PASS"] })
  .firestore
  .document("homework/{homeworkId}")
  .onCreate(async (snap, context) => {
    const { shouldAnnounceHomework, homeworkRecipients, composeHomeworkEmail } = require("./homework-mail-core");
    const homework = snap.data() || {};
    if (!shouldAnnounceHomework(homework, { today: localDate(new Date(), APP_TIME_ZONE) })) return null;
    try {
      const studentSnap = await db.collection("students").doc(String(homework.studentId)).get();
      if (!studentSnap.exists) return null;
      const student = studentSnap.data() || {};
      const accountEmails = async (ids) => (await Promise.all([...new Set(ids.filter(Boolean).map(String))].slice(0, 10)
        .map(async (uid) => { const user = await db.collection("users").doc(uid).get(); return user.exists ? user.data().email || "" : ""; })))
        .filter(Boolean);
      const listed = homeworkRecipients(student, {
        studentAccountEmails: await accountEmails(studentAccountIds(student)),
        parentAccountEmails: await accountEmails(parentAccountIds(student)),
      });
      // an address that turned learner e-mails off on /e-kirjad/<token> gets no homework e-mail either
      const { emailHash } = require("./learner-email-core");
      const all = [...listed.student, ...listed.parents];
      const prefs = all.length ? await db.getAll(...all.map((email) => db.collection("emailPreferences").doc(emailHash(email)))) : [];
      const optedOut = new Set(all.filter((email, index) => prefs[index]?.exists && prefs[index].data().optOut === true));
      const recipients = { student: listed.student.filter((email) => !optedOut.has(email)), parents: listed.parents.filter((email) => !optedOut.has(email)) };
      let sent = 0;
      if (recipients.student.length) {
        await deliverEmail(composeHomeworkEmail({ homework, student, to: recipients.student, audience: "student" }), { kind: "homework-student", homeworkId: context.params.homeworkId });
        sent += recipients.student.length;
      }
      if (recipients.parents.length) {
        await deliverEmail(composeHomeworkEmail({ homework, student, to: recipients.parents, audience: "parent" }), { kind: "homework-parent", homeworkId: context.params.homeworkId });
        sent += recipients.parents.length;
      }
      await snap.ref.set({ notifiedAt: new Date().toISOString(), notifiedCount: sent }, { merge: true });
    } catch (error) {
      console.error("homework e-mail failed", context.params.homeworkId, error);
    }
    return null;
  });

// ── Word tools: translation (TartuNLP / Neurotõlge) and Estonian word forms (EKI Ekilex) ──
// Staff only. Only the word or short phrase is sent out — never names or student data. Answers are cached in the
// server-only collection `languageCache` so a word is asked once. Without the Ekilex key (secret EKILEX_API_KEY, may be
// "none") the forms are simply unavailable; the CRM works as before.
const TARTUNLP_URL = process.env.TARTUNLP_URL || "https://api.tartunlp.ai/translation/v2";
const EKILEX_URL = (process.env.EKILEX_URL || "https://ekilex.ee/api/").replace(/\/?$/, "/");
const LANGUAGE_TIMEOUT_MS = 8000;
// A caller with a time budget (the own-word card) runs its upstream calls inside `languageBudget.run({ until, trace })`:
// each call then stops at `until` (never later than LANGUAGE_TIMEOUT_MS) and a failure is counted in `trace.failed`, so
// an answer built over a failed call is not cached as if it were complete.
const { AsyncLocalStorage } = require("node:async_hooks");
const languageBudget = new AsyncLocalStorage();

async function fetchJsonWithin(url, options = {}) {
  const budget = languageBudget.getStore();
  const cap = budget?.requestMs ? Math.min(LANGUAGE_TIMEOUT_MS, budget.requestMs) : LANGUAGE_TIMEOUT_MS;
  const left = budget?.until ? budget.until - Date.now() : cap;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), Math.max(1, Math.min(cap, left)));
  // a caller that no longer needs the answer (the forms lookup decided on another candidate) cancels it
  const stop = () => controller.abort();
  budget?.signal?.addEventListener?.("abort", stop);
  try {
    if (left <= 0 || budget?.signal?.aborted) throw Object.assign(new Error("No time left"), { name: "AbortError" });
    const response = await fetch(url, { ...options, signal: controller.signal });
    if (!response.ok) throw httpError(502, `Language service answered ${response.status}`);
    return await response.json();
  } catch (error) {
    if (budget?.trace) budget.trace.failed += 1;
    if (error.status) throw error;
    throw httpError(502, error.name === "AbortError" ? "Language service did not answer in time" : "Language service unavailable");
  } finally {
    clearTimeout(timer);
    budget?.signal?.removeEventListener?.("abort", stop);
  }
}

async function cachedLanguageAnswer(key, compute) {
  const ref = db.collection("languageCache").doc(key);
  const cached = await ref.get();
  if (cached.exists) return { ...cached.data().value, cached: true };
  const value = await compute();
  await ref.set({ value, createdAt: new Date().toISOString() });
  return value;
}

async function translateText(input) {
  const { translationRequest, cacheKey } = require("./language-core");
  const body = translationRequest(input);
  return cachedLanguageAnswer(cacheKey("tr", body.src, body.tgt, body.text.toLocaleLowerCase("et")), async () => {
    const data = await fetchJsonWithin(TARTUNLP_URL, {
      method: "POST", headers: { "Content-Type": "application/json", "x-api-key": "public" }, body: JSON.stringify(body),
    });
    const result = String(data?.result || "").trim().slice(0, 1000);
    if (!result) throw httpError(502, "Empty translation");
    return { text: body.text, src: body.src, tgt: body.tgt, result, source: "TartuNLP Neurotõlge" };
  });
}

// Timing of /forms and /word (owner 2026-11-10, „kaua” took many seconds): the headword candidates (kaua → kaua, kau,
// ka) were tried one after another, each an Ekilex search + paradigm with 8 s timeouts. Now up to `concurrency`
// candidates run side by side (the first candidate in the old order with the clicked form still wins), each request
// stops after `requestMs`, the whole lookup after `totalMs`, and at most `ekilexSlots` Ekilex requests run at once in
// one instance. „No forms” is cached for `negativeDays`; a lookup that failed or ran out of time is remembered for
// `failMinutes` so a repeated click answers at once (with the same error) instead of waiting again.
const FORMS_TIMING = { concurrency: 4, requestMs: 4500, totalMs: 7000, ekilexSlots: 8, negativeDays: 30, failMinutes: 10 };
let ekilexLimiter = null;
function ekilexSlot(task) {
  if (!ekilexLimiter) ekilexLimiter = require("./language-core").createLimiter(FORMS_TIMING.ekilexSlots);
  return ekilexLimiter(task);
}

async function estonianWordForms(input) {
  const { cleanTerm, cacheKey, keyFormsFromParadigms, pickEkilexWord, formsLine, headwordCandidates, paradigmHasForm, isProperFor, firstInOrder, cacheEntryFresh } = require("./language-core");
  const term = cleanTerm(input?.word, 80);
  if (!term || /\s/.test(term)) throw httpError(400, "One Estonian word required");
  const apiKey = String(process.env.EKILEX_API_KEY || "").trim();
  if (!/^[0-9a-fA-F]{32}$/.test(apiKey)) return { word: term, available: false, forms: [], line: "" };
  // same key as before PR agent/forms-lookup-parallel, so every word already looked up stays cached
  const ref = db.collection("languageCache").doc(cacheKey("forms2", term.toLocaleLowerCase("et")));
  const cached = await ref.get();
  if (cached.exists && cacheEntryFresh(cached.data())) {
    const entry = cached.data();
    if (entry.failed) throw httpError(504, "Language service did not answer in time");
    return { ...entry.value, cached: true };
  }
  const outer = languageBudget.getStore();
  const started = Date.now();
  const until = Math.min(outer?.until || Infinity, started + FORMS_TIMING.totalMs);
  const stop = new AbortController();
  const trace = { failed: 0 };
  const headers = { "ekilex-api-key": apiKey };
  const ekilex = (path) => ekilexSlot(() => fetchJsonWithin(`${EKILEX_URL}${path}`, { headers }));
  // the clicked word may be inflected: the first likely headword whose paradigm contains the clicked form
  const lookup = await languageBudget.run({ until, requestMs: FORMS_TIMING.requestMs, signal: stop.signal, trace }, () =>
    firstInOrder(headwordCandidates(term), async (candidate) => {
      const search = await ekilex(`word/search/${encodeURIComponent(candidate)}/eki`);
      const hit = pickEkilexWord(search?.words, candidate);
      if (!hit?.wordId || isProperFor(hit, term)) return null;
      const details = await ekilex(`paradigm/details/${encodeURIComponent(hit.wordId)}`);
      return paradigmHasForm(details, term) ? { word: hit, paradigms: details } : null;
    }, { concurrency: FORMS_TIMING.concurrency }));
  stop.abort(); // the candidates still running are not needed any more
  const now = new Date();
  const log = (outcome) => console.log("forms answered", JSON.stringify({ ms: Date.now() - started, outcome, candidate: lookup.index, failed: lookup.failedBefore }));
  if (lookup.failed && outer?.trace) outer.trace.failed += 1;
  if (!lookup.value) {
    if (lookup.failed) {
      // EKI did not answer for some candidate: not „no forms” — remembered briefly (only when the lookup had its own
      // full time, not a caller's shorter budget), then asked again
      log("failed");
      if (until === started + FORMS_TIMING.totalMs) await ref.set({ failed: true, createdAt: now.toISOString(), expiresAt: new Date(now.getTime() + FORMS_TIMING.failMinutes * 60000).toISOString() })
        .catch((error) => console.warn("forms cache write failed", error.message));
      throw httpError(504, "Language service did not answer in time");
    }
    const value = { word: term, available: true, found: false, forms: [], line: "" };
    log("none");
    await ref.set({ value, createdAt: now.toISOString(), expiresAt: new Date(now.getTime() + FORMS_TIMING.negativeDays * 86400000).toISOString() })
      .catch((error) => console.warn("forms cache write failed", error.message));
    return value;
  }
  const { word, paradigms } = lookup.value;
  const picked = keyFormsFromParadigms(paradigms);
  const value = { word: term, headword: word.wordValue || term, available: true, found: picked.forms.length > 0, ...picked, line: formsLine(picked.forms), source: "EKI Ekilex (CC BY 4.0)" };
  log("found");
  // an earlier, preferred candidate did not answer: the answer is shown but not kept
  if (!lookup.failed) await ref.set({ value, createdAt: now.toISOString() }).catch((error) => console.warn("forms cache write failed", error.message));
  return value;
}

// Estonian speech for the constructor's listening tasks: the text goes to TartuNLP Neurokõne, the WAV comes back to the
// teacher's browser, which saves it into the worksheet like an uploaded audio file (no copy is kept here).
const TARTUNLP_TTS_URL = process.env.TARTUNLP_TTS_URL || "https://api.tartunlp.ai/text-to-speech/v2";
const SPEECH_TIMEOUT_MS = 25000;

async function synthesizeSpeech(input) {
  const { speechRequest } = require("./language-core");
  const body = speechRequest(input);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SPEECH_TIMEOUT_MS);
  try {
    const response = await fetch(TARTUNLP_TTS_URL, {
      method: "POST", headers: { "Content-Type": "application/json", "x-api-key": "public" }, body: JSON.stringify(body), signal: controller.signal,
    });
    if (!response.ok) throw httpError(502, `Speech service answered ${response.status}`);
    const audio = Buffer.from(await response.arrayBuffer());
    if (audio.length < 44 || audio.toString("ascii", 0, 4) !== "RIFF") throw httpError(502, "Speech service sent no audio");
    return audio;
  } catch (error) {
    if (error.status) throw error;
    throw httpError(502, error.name === "AbortError" ? "Speech service did not answer in time" : "Speech service unavailable");
  } finally {
    clearTimeout(timer);
  }
}

// One word for the student's own list: the caller must own the student card (the student or a linked parent). The word
// card is looked up like /word and stored in studentWords once (the student may not create words under the rules).
async function studentWordLookup({ decoded, studentId = "", word = "", tgt = "ru" }) {
  const { cleanTerm } = require("./language-core");
  const id = String(studentId || "").trim();
  const term = cleanTerm(String(word || "").replace(/^[^\p{L}]+|[^\p{L}]+$/gu, ""), 80);
  if (!id || !term || /\s/.test(term)) throw httpError(400, "One word and the student are required");
  const card = await db.collection("students").doc(id).get();
  if (!card.exists) throw httpError(404, "Student not found");
  const c = card.data();
  const uid = decoded.uid;
  const owns = id === uid || [c.studentUid, c.linkedUserId, c.linkedParentId, c.parentUid].includes(uid)
    || (Array.isArray(c.linkedUserIds) && c.linkedUserIds.includes(uid));
  if (!owns) throw httpError(403, "This is not your student card");
  const target = ["ru", "en", "uk", "fi", "de", "lv", "lt"].includes(tgt) ? tgt : "ru";
  // forms first: the headword (ärkan → ärkama) is what is translated and saved
  const formData = await estonianWordForms({ word: term }).catch(() => ({ available: false, forms: [], line: "" }));
  const headword = String((formData.found && formData.headword) || term).slice(0, 120);
  const [translation] = await Promise.allSettled([translateText({ text: headword, src: "et", tgt: target })]);
  const result = {
    word: headword,
    asked: term,
    translation: translation.status === "fulfilled" ? String(translation.value.result || "").slice(0, 200) : "",
    forms: formData,
  };
  const existing = await db.collection("studentWords").where("studentId", "==", id).where("word", "==", headword).limit(1).get();
  if (!existing.empty) return { ...result, saved: false, already: true, wordId: existing.docs[0].id };
  const now = new Date().toISOString();
  const formItems = (formData.forms || []).slice(0, 8).map((f) => ({ code: String(f.code || "").slice(0, 20), label: String(f.label || "").slice(0, 40), value: String(f.value || "").slice(0, 60) })).filter((f) => f.code && f.label && f.value);
  const ref = db.collection("studentWords").doc();
  await ref.set({
    studentId: id, invitationId: "", word: headword, translation: result.translation, example: "",
    forms: String(formData.line || "").slice(0, 200), ...(formItems.length ? { formItems } : {}),
    createdByUid: uid, createdByName: String(decoded.name || decoded.email || "").slice(0, 160),
    createdAt: now, updatedAt: now, box: 0, dueAt: now, source: "double-click",
  });
  return { ...result, saved: true, wordId: ref.id };
}

// ── „Lisa oma sõna” (owner 2026-11-04): the student types a word or a short phrase; the server checks the spelling,
// gives the base form and a translation. Nothing is saved here: the student edits everything and saves it himself.
// Only the typed text leaves the server (EKI etLex, EKI Ekilex, TartuNLP — all free); answers are cached; each user
// has a quota (server-only `languageQuotas/{uid}`).
async function takeLanguageQuota(uid) {
  const { nextQuota } = require("./language-core");
  const ref = db.collection("languageQuotas").doc(String(uid));
  const verdict = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const result = nextQuota(snap.exists ? snap.data() : {}, new Date());
    if (result.allowed) tx.set(ref, result.next);
    return result;
  });
  if (!verdict.allowed) throw httpError(429, verdict.reason === "day" ? "Daily limit reached, try again tomorrow" : "Too many checks, wait a minute");
}

async function etlexEvaluate(text) {
  const { cacheKey, etlexWords } = require("./language-core");
  return cachedLanguageAnswer(cacheKey("etlexw", text), async () => {
    const data = await fetchJsonWithin("https://etlex.eki.ee/etLex/api/v1.0/projects/etLex/evaluation", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }),
    });
    return { words: etlexWords(data) };
  }).then((answer) => answer.words || []);
}

// Ekilex headword search (exact or with * wildcards): the Estonian headwords, or null without the key
async function ekilexHeadwords(pattern) {
  const { cacheKey } = require("./language-core");
  const apiKey = String(process.env.EKILEX_API_KEY || "").trim();
  if (!/^[0-9a-fA-F]{32}$/.test(apiKey)) return null;
  const answer = await cachedLanguageAnswer(cacheKey("ekw", pattern.toLocaleLowerCase("et")), async () => {
    const data = await fetchJsonWithin(`${EKILEX_URL}word/search/${encodeURIComponent(pattern).replace(/%2A/g, "*")}/eki`, { headers: { "ekilex-api-key": apiKey } });
    const words = (Array.isArray(data?.words) ? data.words : []).filter((word) => word && (word.lang === "est" || !word.lang))
      .map((word) => String(word.wordValue || "").slice(0, 80)).filter(Boolean);
    return { words: [...new Set(words)].slice(0, 400) };
  });
  return answer.words || [];
}

async function checkEstonianWord(text, analysed = {}) {
  const { rankSuggestions, suggestionSearches } = require("./language-core");
  const lemma = analysed.lemma || text;
  const out = { text, lemma, known: null, suggestions: [] };
  const sameAs = (list, value) => (list || []).some((word) => word.toLocaleLowerCase("et") === value.toLocaleLowerCase("et"));
  const exact = await ekilexHeadwords(text).catch(() => undefined);
  if (exact === null) {
    // no Ekilex key: the learner vocabulary of etLex still knows the common words
    if (analysed.level) out.known = true;
    return out;
  }
  if (exact && sameAs(exact, text)) { out.known = true; return out; }
  if (lemma.toLocaleLowerCase("et") !== text.toLocaleLowerCase("et")) {
    const byLemma = await ekilexHeadwords(lemma).catch(() => undefined);
    if (byLemma && sameAs(byLemma, lemma)) { out.known = true; return out; }
  }
  if (analysed.level) { out.known = true; return out; }
  if (exact === undefined) return out;
  const searches = await Promise.allSettled(suggestionSearches(text).map((pattern) => ekilexHeadwords(pattern)));
  const candidates = searches.flatMap((answer) => (answer.status === "fulfilled" && answer.value ? answer.value : []));
  out.suggestions = rankSuggestions(text, candidates, 3);
  // a compound Vabamorf could split (kooli_raamat) is often missing from the dictionary: not a mistake unless
  // something close exists
  out.known = out.suggestions.length || !analysed.compound ? false : null;
  if (analysed.compound && !out.suggestions.length) out.compound = true;
  return out;
}

// Timing of /own-word (production log 2026-11-05: 9–13 s per word, ~20 s and no translation during a live lesson when
// both services were slow). The spelling chain (etLex → Ekilex) and the translation run side by side, each stops after
// `upstreamMs`; the answer leaves after `totalMs` at the latest with what has arrived (`partial: true`, `missing`).
const OWN_WORD_TIMING = { upstreamMs: 4500, totalMs: 5000, lemmaMinMs: 700, cacheDays: 90 };

// the promise's value, or `fallback` when it fails or `until` passes first (a late promise goes on unobserved)
function settleBy(promise, until, fallback) {
  let timer;
  const late = new Promise((resolve) => { timer = setTimeout(() => resolve(fallback), Math.max(0, until - Date.now())); });
  return Promise.race([promise.catch(() => fallback), late]).finally(() => clearTimeout(timer));
}

// Whole /own-word answers: `languageCache/ownword1_<hash of lang, tgt, lowercased text>` = { value, createdAt, expiresAt }
// (server-only collection, admin SDK). Only complete answers are kept (no failed or late upstream call), for 90 days.
function ownWordCacheRef(input) {
  const { cacheKey } = require("./language-core");
  return db.collection("languageCache").doc(cacheKey("ownword1", input.lang, input.tgt, input.text.toLocaleLowerCase("et")));
}

async function readOwnWordCache(input) {
  try {
    const snap = await ownWordCacheRef(input).get();
    if (!snap.exists) return null;
    const data = snap.data() || {};
    if (!data.value || !data.expiresAt || !(Date.parse(data.expiresAt) > Date.now())) return null;
    return data.value;
  } catch (error) {
    console.warn("own-word cache read failed", error.message);
    return null;
  }
}

async function checkOwnWord({ decoded, quotaKey = "", body }) {
  const { ownWordRequest, spellVerdict, correctedText } = require("./language-core");
  const input = ownWordRequest(body || {});
  // the quota counts every check, as before; the cache is read meanwhile
  const [, cachedAnswer] = await Promise.all([takeLanguageQuota(quotaKey || decoded.uid), readOwnWordCache(input)]);
  if (cachedAnswer) return { ...cachedAnswer, text: input.text, partial: false, missing: [], cached: true };

  const timing = OWN_WORD_TIMING;
  const started = Date.now();
  const deadline = started + timing.totalMs;
  const upstreamUntil = Math.min(deadline, started + timing.upstreamMs);
  const trace = { failed: 0 };
  const single = input.words.length === 1;
  const estonian = input.lang === "et";
  const sameWord = (a, b) => String(a || "").toLocaleLowerCase("et") === String(b || "").toLocaleLowerCase("et");
  const translate = (text, until) => languageBudget.run({ until, trace }, () => translateText({ text, src: input.lang, tgt: input.tgt }))
    .then((answer) => String(answer.result || "").slice(0, 200));

  // the typed text is translated at once; the base form of one word too, as soon as one is known and time is left
  const surface = translate(input.text, upstreamUntil);
  surface.catch((error) => console.warn("own-word translation failed", error.message));
  const lemmaTranslations = new Map();
  const translateLemma = (lemma) => {
    if (!single || !lemma || sameWord(lemma, input.text) || lemmaTranslations.has(lemma)) return;
    if (deadline - Date.now() < timing.lemmaMinMs) return;
    const pending = translate(lemma, Math.min(deadline, Date.now() + timing.upstreamMs));
    pending.catch(() => {});
    lemmaTranslations.set(lemma, pending);
  };

  // spelling, base form and forms (Estonian only), filled step by step: a late chain still gives what has arrived
  const spell = { checked: !estonian, formsDone: !estonian || !single, words: [], status: "unchecked", suggestion: "", lemma: "", forms: { line: "", forms: [] }, sources: [] };
  const spelling = !estonian ? Promise.resolve() : languageBudget.run({ until: upstreamUntil, trace }, async () => {
    try {
      const analysed = await etlexEvaluate(input.text);
      const byToken = new Map(analysed.map((item) => [item.token.toLocaleLowerCase("et"), item]));
      if (single) translateLemma(byToken.get(input.words[0].toLocaleLowerCase("et"))?.lemma);
      const words = await Promise.all(input.words.map((word) => checkEstonianWord(word, byToken.get(word.toLocaleLowerCase("et")) || {})));
      spell.words = words;
      spell.status = spellVerdict(words);
      spell.suggestion = correctedText(input.text, words);
      spell.sources.push("EKI etLex");
      if (process.env.EKILEX_API_KEY) spell.sources.push("EKI Ekilex");
      spell.checked = true;
    } catch (error) {
      trace.failed += 1;
      console.warn("own-word spelling check failed", error.message);
    }
    if (single) {
      const first = spell.words[0];
      spell.lemma = first && first.known !== false ? first.lemma : "";
      translateLemma(spell.lemma);
      const forms = await estonianWordForms({ word: spell.lemma || input.text }).catch(() => null);
      if (forms?.found) {
        spell.lemma = forms.headword || spell.lemma;
        spell.forms = { line: forms.line || "", forms: (forms.forms || []).slice(0, 8) };
        translateLemma(spell.lemma);
      }
      spell.formsDone = Boolean(forms);
    }
  });

  const [, surfaceText] = await Promise.all([settleBy(spelling, upstreamUntil, undefined), settleBy(surface, upstreamUntil, "")]);
  const snapshot = JSON.parse(JSON.stringify(spell));

  // the base form of one word is translated (ärkan → ärkama → просыпаться) when that answer is in by the deadline;
  // otherwise the typed form's translation stands in
  const lemma = single && snapshot.lemma && !sameWord(snapshot.lemma, input.text) ? snapshot.lemma : "";
  const lemmaText = lemma && lemmaTranslations.has(lemma) ? await settleBy(lemmaTranslations.get(lemma), deadline, "") : "";
  const translation = lemmaText || surfaceText;
  const missing = [];
  if (!snapshot.checked) missing.push("spelling");
  if (!snapshot.formsDone) missing.push("forms");
  if (!translation) missing.push("translation");

  const result = {
    text: input.text, lang: input.lang, tgt: input.tgt,
    status: snapshot.status, words: snapshot.words, suggestion: snapshot.suggestion, lemma: snapshot.lemma,
    translation, translationOf: lemmaText ? lemma : surfaceText ? input.text : "", forms: snapshot.forms,
    sources: [...snapshot.sources, ...(translation ? ["TartuNLP Neurotõlge"] : [])],
    partial: missing.length > 0,
    missing,
  };
  // kept only when nothing failed or came late (a base form shown with the typed form's translation is not kept either)
  const complete = !missing.length && !trace.failed && !(lemma && !lemmaText);
  if (complete) {
    const now = new Date();
    await ownWordCacheRef(input).set({ value: result, createdAt: now.toISOString(), expiresAt: new Date(now.getTime() + timing.cacheDays * 86400000).toISOString() })
      .catch((error) => console.warn("own-word cache write failed", error.message));
  }
  console.log("own-word answered", JSON.stringify({ ms: Date.now() - started, missing, failed: trace.failed, kept: complete }));
  return result;
}

// One sentence → words with base form, part of speech and form (EKI etLex), multi-word verbs, a gloss per word and the
// translation of the sentence (TartuNLP). Each translation may fail alone; the morphology must answer.
async function analyzeSentence(input) {
  const { analysisRequest, tokensFromEvaluation, findExpressions, glossLemmas } = require("./sentence-core");
  const { cacheKey } = require("./language-core");
  const { text } = analysisRequest(input);
  const tgt = ["ru", "en", "uk"].includes(input?.tgt) ? input.tgt : "ru";
  return cachedLanguageAnswer(cacheKey("sentence", tgt, text), async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    let data;
    try {
      const response = await fetch("https://etlex.eki.ee/etLex/api/v1.0/projects/etLex/evaluation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text }), signal: controller.signal });
      if (!response.ok) throw httpError(502, "EKI morphology unavailable");
      data = await response.json();
    } catch (error) {
      throw error.status ? error : httpError(502, error.name === "AbortError" ? "EKI morphology did not answer in time" : "EKI morphology unavailable");
    } finally {
      clearTimeout(timer);
    }
    const tokens = tokensFromEvaluation(data);
    const lemmas = glossLemmas(tokens);
    const [sentence, ...glosses] = await Promise.allSettled([
      translateText({ text, src: "et", tgt }),
      ...lemmas.map(lemma => translateText({ text: lemma, src: "et", tgt })),
    ]);
    const gloss = Object.fromEntries(lemmas.map((lemma, i) => [lemma, glosses[i].status === "fulfilled" ? glosses[i].value.result : ""]));
    return {
      text, tgt,
      translation: sentence.status === "fulfilled" ? sentence.value.result : "",
      tokens: tokens.map(t => ({ ...t, gloss: gloss[t.lemma] || "" })),
      expressions: findExpressions(tokens),
      source: "EKI etLex, TartuNLP Neurotõlge",
    };
  });
}

exports.languageApi = functions.runWith({ secrets: ["EKILEX_API_KEY"], timeoutSeconds: 60, memory: "1GB" }).https.onRequest(async (req, res) => {
  applyCors(req, res);
  if (req.method === "OPTIONS") { res.status(204).send(""); return; }
  if (req.method !== "POST") { res.status(405).json({ error: "POST required" }); return; }
  try {
    // the student double-clicks a word on a worksheet (owner, 2026-10-10): forms + translation, saved to their Sõnad
    if (req.path === "/key-forms") {
      // the three key forms of the words on a student's cards (any active school account; EKI answers are cached)
      await requireActiveUser(req);
      const { keyFormsRequest, threeKeyForms } = require("./language-core");
      const words = keyFormsRequest(req.body || {});
      const forms = {};
      for (let i = 0; i < words.length; i += 5) {
        const answers = await Promise.allSettled(words.slice(i, i + 5).map(word => estonianWordForms({ word })));
        answers.forEach((answer, j) => {
          const three = answer.status === "fulfilled" ? threeKeyForms(answer.value.forms) : [];
          if (three.length) forms[words[i + j].toLocaleLowerCase("et")] = three;
        });
      }
      res.json({ forms });
      return;
    }
    if (req.path === "/analyze") {
      // „Lause lahti” (owner 2026-10-19): any signed-in user; only the sentence is sent out (EKI etLex morphology and
      // TartuNLP translation, both public); the whole answer is cached by the sentence. Active school accounts only.
      await requireActiveUser(req);
      res.json(await analyzeSentence(req.body || {}));
      return;
    }
    if (req.path === "/own-word") {
      // „Lisa oma sõna” / „Puuduta sõna”: any active school account (the student, a parent, staff), and also a student
      // or a link guest who is in a lesson now (functions/own-word-access.js); quota per user (a guest: per invitation)
      const { decoded, quotaKey } = await requireOwnWordCaller(req);
      res.json(await checkOwnWord({ decoded, quotaKey, body: req.body }));
      return;
    }
    if (req.path === "/student-word") {
      const decoded = await requireActiveUser(req);
      res.json(await studentWordLookup({ decoded, studentId: req.body?.studentId, word: req.body?.word, tgt: req.body?.tgt }));
      return;
    }
    await requireStaffUser(req);
    if (req.path === "/translate") { res.json(await translateText(req.body || {})); return; }
    if (req.path === "/forms") { res.json(await estonianWordForms(req.body || {})); return; }
    if (req.path === "/speak") {
      const audio = await synthesizeSpeech(req.body || {});
      res.set("Content-Type", "audio/wav").set("Cache-Control", "no-store").send(audio);
      return;
    }
    if (req.path === "/evaluate") {
      // EKI „Õppeteksti hindamine”: the level of the sheet's words and grammatical forms (public etLex API)
      const { evaluationRequest, summarizeEvaluation } = require("./language-core");
      const body = evaluationRequest(req.body || {});
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 40000);
      try {
        const response = await fetch("https://etlex.eki.ee/etLex/api/v1.0/projects/etLex/evaluation", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: controller.signal });
        if (!response.ok) throw httpError(502, "EKI text evaluation unavailable");
        res.json(summarizeEvaluation(await response.json(), req.body?.level));
      } catch (error) {
        throw error.status ? error : httpError(502, error.name === "AbortError" ? "EKI text evaluation did not answer in time" : "EKI text evaluation unavailable");
      } finally {
        clearTimeout(timer);
      }
      return;
    }
    if (req.path === "/word") {
      // one call for the word card: translation into the student's language + Estonian forms (each may fail alone)
      const word = String(req.body?.word || "");
      const [translation, forms] = await Promise.allSettled([
        translateText({ text: word, src: "et", tgt: req.body?.tgt || "ru" }),
        estonianWordForms({ word }),
      ]);
      res.json({
        word,
        translation: translation.status === "fulfilled" ? translation.value.result : "",
        forms: forms.status === "fulfilled" ? forms.value : { available: false, forms: [], line: "" },
      });
      return;
    }
    res.status(404).json({ error: "Not found" });
  } catch (error) {
    sendError(res, error);
  }
});

// ── Group lessons → Google Calendar ──────────────────────────
// Group lessons live inside groups/{groupId}.lessons[]. Each one becomes its own event in the group
// teacher's primary Google Calendar. The server-only collection calendarGroupEventLinks remembers
// which Google event belongs to which lesson and in whose calendar it lives, so a group document is
// never written back by the sync (no trigger loop) and a lesson moved to another teacher is removed
// from the old calendar.
const calendarGroupLinkRef = linkId => db.collection("calendarGroupEventLinks").doc(linkId);

async function updateCalendarGroupPushMetadata(uid, { error = "" } = {}) {
  const nowIso = new Date().toISOString();
  const patch = { lastGroupPushError: String(error || "").slice(0, 500), updatedAt: nowIso };
  if (!error) patch.lastGroupPushAt = nowIso;
  await calendarConnectionRef(uid).set(patch, { merge: true });
  const publicPatch = { lastGroupPushError: patch.lastGroupPushError };
  if (!error) publicPatch.lastGroupPushAt = nowIso;
  await db.collection("users").doc(uid).set({ gcal: publicPatch }, { merge: true });
}

// Only what reaches Google: attendance marks and other bookkeeping on the group do not start a sync.
function groupCalendarSignature(group) {
  if (!group) return "";
  return JSON.stringify({
    active: group.active !== false,
    teacherUid: String(group.teacherUid || ""),
    name: String(group.name || ""),
    subject: String(group.subject || ""),
    level: String(group.level || ""),
    lessons: (Array.isArray(group.lessons) ? group.lessons : []).map(lesson => {
      const { attendance, ...rest } = lesson || {};
      return rest;
    }),
  });
}

async function syncGroupToGoogle(groupId, group, { connections = new Map(), calendars = new Map() } = {}) {
  const result = { synced: 0, removed: 0, skipped: 0, failed: 0, errors: [] };
  const nowIso = new Date().toISOString();
  const connectionFor = async uid => {
    if (!uid) return null;
    if (!connections.has(uid)) connections.set(uid, await loadCalendarConnection(uid, { migrateLegacy: false }));
    return connections.get(uid);
  };
  const calendarFor = async (uid, connection) => {
    if (!calendars.has(uid)) calendars.set(uid, await authorizedGoogleCalendar(uid, connection));
    return calendars.get(uid);
  };
  const linksSnap = await db.collection("calendarGroupEventLinks").where("groupId", "==", groupId).get();
  const links = new Map(linksSnap.docs.map(doc => [doc.id, { ref: doc.ref, ...doc.data() }]));
  const teacherUid = String(group?.teacherUid || "").trim();
  const teacherConnection = await connectionFor(teacherUid);
  const pushAllowed = calendarConnectionCanWrite(teacherConnection) && teacherConnection.syncGroups !== false;
  const wanted = new Map();
  if (pushAllowed) {
    eligibleGroupLessons(group).forEach((lesson, lessonId) => {
      const linkId = groupLessonLinkId(groupId, lessonId);
      if (linkId) wanted.set(linkId, lesson);
    });
  }
  const fail = (message) => {
    result.failed++;
    result.errors.push(String(message || "Google Calendar error").slice(0, 300));
  };

  // 1. Events whose lesson is gone, cancelled, inactive, handed to another teacher or switched off.
  for (const [linkId, link] of [...links.entries()]) {
    if (wanted.has(linkId) && link.teacherUid === teacherUid) continue;
    if (!link.eventId) {
      await link.ref.delete();
      links.delete(linkId);
      continue;
    }
    const ownerConnection = await connectionFor(link.teacherUid);
    // Without write access the link stays and the removal is retried when the teacher reconnects.
    if (!calendarConnectionCanWrite(ownerConnection)) { result.skipped++; continue; }
    try {
      const calendar = await calendarFor(link.teacherUid, ownerConnection);
      await calendar.events.delete({ calendarId: "primary", eventId: link.eventId });
    } catch (error) {
      if (!isGoogleGoneError(error)) {
        fail(error.message);
        await link.ref.set({ status: "error", error: String(error.message || "").slice(0, 500), updatedAt: nowIso }, { merge: true });
        continue;
      }
    }
    await link.ref.delete();
    links.delete(linkId);
    result.removed++;
  }

  // 2. Create or update the wanted events.
  for (const [linkId, lesson] of wanted.entries()) {
    const link = links.get(linkId);
    if (link && link.teacherUid !== teacherUid) {
      fail("Previous teacher's Google event could not be removed yet");
      continue;
    }
    const anchorDate = link?.anchorDate || localDate(new Date(), APP_TIME_ZONE);
    const requestBody = groupLessonToGoogleEvent(groupId, group, lesson, { anchorDate, timeZone: APP_TIME_ZONE });
    if (!requestBody) { result.skipped++; continue; }
    const hash = groupLessonSyncFingerprint(requestBody);
    if (link?.eventId && link.hash === hash && link.status === "synced") { result.skipped++; continue; }
    const base = { groupId, lessonId: String(lesson.id), teacherUid, anchorDate };
    try {
      const calendar = await calendarFor(teacherUid, teacherConnection);
      let googleEvent = null;
      if (link?.eventId) {
        try {
          googleEvent = (await calendar.events.patch({ calendarId: "primary", eventId: link.eventId, requestBody })).data;
        } catch (error) {
          if (!isGoogleGoneError(error)) throw error;
        }
      }
      if (!googleEvent) {
        // A lost link must not create a second copy: look for our own event first.
        const existing = await listGoogleCalendarEvents(calendar, {
          calendarId: "primary",
          privateExtendedProperty: `keeleseppGroupLessonId=${lesson.id}`,
          showDeleted: false,
          singleEvents: false,
          maxResults: 25,
        }, 1);
        const own = existing.find(event => event?.extendedProperties?.private?.keeleseppGroupId === String(groupId));
        googleEvent = own?.id
          ? (await calendar.events.patch({ calendarId: "primary", eventId: own.id, requestBody })).data
          : (await calendar.events.insert({ calendarId: "primary", requestBody })).data;
      }
      await calendarGroupLinkRef(linkId).set({
        ...base,
        eventId: googleEvent.id,
        hash,
        status: "synced",
        error: "",
        syncedAt: nowIso,
        updatedAt: nowIso,
      });
      result.synced++;
    } catch (error) {
      fail(error.message);
      await calendarGroupLinkRef(linkId).set({
        ...base,
        eventId: link?.eventId || "",
        hash: link?.hash || "",
        status: "error",
        error: String(error.message || "").slice(0, 500),
        updatedAt: nowIso,
      }, { merge: true });
    }
  }
  return result;
}

// All groups of one teacher, plus groups whose events still sit in this teacher's calendar
// (the group was deleted, deactivated or handed to someone else).
async function syncTeacherGroupsToGoogle(uid, connection) {
  const total = { synced: 0, removed: 0, skipped: 0, failed: 0 };
  if (!calendarConnectionCanWrite(connection)) return total;
  const connections = new Map([[uid, connection]]);
  const calendars = new Map();
  const [groupsSnap, linksSnap] = await Promise.all([
    db.collection("groups").where("teacherUid", "==", uid).get(),
    db.collection("calendarGroupEventLinks").where("teacherUid", "==", uid).get(),
  ]);
  const groups = new Map(groupsSnap.docs.map(doc => [doc.id, doc.data()]));
  const orphanGroupIds = [...new Set(linksSnap.docs.map(doc => String(doc.data().groupId || "")))]
    .filter(groupId => groupId && !groups.has(groupId));
  for (const groupId of orphanGroupIds) {
    const snap = await db.collection("groups").doc(groupId).get();
    groups.set(groupId, snap.exists ? snap.data() : null);
  }
  const errors = [];
  for (const [groupId, group] of groups.entries()) {
    try {
      const result = await syncGroupToGoogle(groupId, group, { connections, calendars });
      total.synced += result.synced;
      total.removed += result.removed;
      total.skipped += result.skipped;
      total.failed += result.failed;
      errors.push(...result.errors);
    } catch (error) {
      total.failed++;
      errors.push(String(error.message || error));
    }
  }
  await updateCalendarGroupPushMetadata(uid, { error: errors[0] || "" });
  return total;
}

// Lesson tokens: every change of a lesson's mark (held, no-show, corrected, removed) moves the card's package credits
// through the existing ledger (syncLessonPackageConsumption). Runs only for cards that have a package or for a lesson
// that took a credit, and only when the mark itself changed (its own package fields never re-trigger it).
exports.syncLessonTokens = functions.firestore
  .document("lessons/{lessonId}")
  .onWrite(async (change, context) => {
    const before = change.before.exists ? change.before.data() : null;
    const after = change.after.exists ? change.after.data() : null;
    // „Kooli kulul” (billingStatus school_covered) changes whether the lesson takes a credit, so it is part of the mark
    // the length decides how many credits it takes (lesson-tokens-core lessonTokenCost)
    // paid in cash at the lesson (cashPaid, written only by the server) takes no credit: marking it gives the credit back,
    // undoing it takes the credit again (lesson-tokens-core lessonTakesToken, review D1 2026-11-11)
    const markOf = (lesson) => (lesson ? JSON.stringify([lesson.status || "", lesson.studentId || "", lesson.date || "", Boolean(lesson.billingWaived), lesson.billingStatus === "school_covered", Number(lesson.duration) || 0, Boolean(lesson.cashPaid && lesson.cashPaid.receiptId)]) : "deleted");
    if (markOf(before) === markOf(after)) return null;
    // only CRM v2 marks (calendar / lesson panel); the server lesson journal syncs packages itself
    if ((after || before)?.accountingSource !== "crm_v2") return null;
    const lessonId = context.params.lessonId;
    // a temporary error is tried again (idempotent by requestId); a sync that still fails is not lost: it lands in
    // „Vead” (clientErrors → the admin's page and the 07:00 digest), audit 2026-11-28 (lesson-tokens-retry-core.js)
    const tokensRetry = require("./lesson-tokens-retry-core");
    try {
     await tokensRetry.runTokenSyncWithRetry(async () => {
      const stateSnap = await db.collection("lessonPackageStates").doc(lessonId).get();
      const consumed = stateSnap.exists && stateSnap.data().status === "consumed";
      const owed = stateSnap.exists && stateSnap.data().status === "needs_attention";
      if (!consumed && !owed) {
        const studentId = String(after?.studentId || "").trim();
        if (!after || !studentId) return null;
        const packages = await db.collection("studentPackages").where("studentId", "==", studentId).limit(1).get();
        // no package yet: a card billed by packages owes the lesson at once and the first paid package pays it (Oleksiy
        // 2026-12-31); a card billed by monthly invoice has nothing to do with packages, as before
        if (packages.empty) {
          const planSnap = await db.collection("studentRevenuePlans").doc(studentId).get();
          let plan = planSnap.exists ? planSnap.data() : {};
          if (hasSubjectBilling(plan)) {
            const cardSnap = await db.collection("students").doc(studentId).get();
            const card = cardSnap.exists ? cardSnap.data() : {};
            plan = planForSubjectBilling(plan, lessonSubject(after, card), mainSubject(card));
          }
          if (!owedWithoutPackage(after, plan.billingMode)) return null;
        }
      }
      const first = await syncLessonPackageConsumption({ actor: LESSON_TOKENS_ACTOR, lessonId, requestId: `lesson-tokens-${context.eventId}`.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 120) });
      // a restore of a lesson that still exists (its length changed): take the credits again with the new length
      if (after && first?.status === "restored" && first.changed) {
        await syncLessonPackageConsumption({ actor: LESSON_TOKENS_ACTOR, lessonId, requestId: `lesson-tokens-${context.eventId}-again`.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 120) });
      }
      return null;
     });
    } catch (error) {
      console.error(`Lesson tokens sync failed for ${lessonId}:`, error.message);
      try {
        const failure = tokensRetry.tokenSyncFailureRecord({ lessonId, error });
        const ref = db.collection("clientErrors").doc(failure.id);
        const known = await ref.get();
        const stamp = admin.firestore.FieldValue.serverTimestamp();
        await ref.set({
          ...failure.data,
          count: Math.min(1000, (known.exists ? Number(known.data().count) || 0 : 0) + 1),
          firstAt: known.exists && known.data().firstAt ? known.data().firstAt : stamp,
          lastAt: stamp,
        });
      } catch (recordError) {
        console.error(`Lesson tokens failure not recorded for ${lessonId}:`, recordError.message);
      }
    }
    return null;
  });

// users/{uid}.staffUids (2026-12-18, staff-uids-core.js): the teachers of every card linked to the account; the rules
// let a teacher read a student / parent account only through it. A card write that changes its linked accounts or
// teachers, and an account write that changes linkedStudentIds, recompute the lists of the accounts involved.
exports.syncStaffUidsFromStudent = functions.firestore
  .document("students/{studentId}")
  .onWrite(async (change, context) => {
    try {
      await require("./staff-uids").onStudentWrite(db, context.params.studentId, change.before.exists ? change.before.data() : null, change.after.exists ? change.after.data() : null);
    } catch (error) {
      console.error("staffUids sync (student) failed", context.params.studentId, error.message);
    }
    return null;
  });

exports.syncStaffUidsFromUser = functions.firestore
  .document("users/{userId}")
  .onWrite(async (change, context) => {
    try {
      await require("./staff-uids").onUserWrite(db, context.params.userId, change.before.exists ? change.before.data() : null, change.after.exists ? change.after.data() : null);
    } catch (error) {
      console.error("staffUids sync (user) failed", context.params.userId, error.message);
    }
    return null;
  });

exports.syncGroupToGoogleCalendar = functions.firestore
  .document("groups/{groupId}")
  .onWrite(async (change, context) => {
    const before = change.before.exists ? change.before.data() : null;
    const after = change.after.exists ? change.after.data() : null;
    if (groupCalendarSignature(before) === groupCalendarSignature(after)) return null;
    try {
      const result = await syncGroupToGoogle(context.params.groupId, after);
      const teacherUid = String(after?.teacherUid || before?.teacherUid || "").trim();
      if (teacherUid && (result.synced || result.removed || result.failed)
        && calendarConnectionCanWrite(await loadCalendarConnection(teacherUid, { migrateLegacy: false }))) {
        await updateCalendarGroupPushMetadata(teacherUid, { error: result.errors[0] || "" });
      }
    } catch (error) {
      console.error(`Google Calendar group push failed for ${context.params.groupId}:`, error.message);
    }
    return null;
  });

exports.syncScheduleToGoogle = functions.firestore
  .document("schedule/{scheduleId}")
  .onWrite(async (change, context) => {
    const before = change.before.exists ? change.before.data() : null;
    const after = change.after.exists ? change.after.data() : null;
    const result = await syncScheduleRecordToGoogle(
      context.params.scheduleId,
      before,
      after,
    );
    if (result.error) {
      console.error(`Google Calendar push failed for ${context.params.scheduleId}:`, result.error);
    }
    return null;
  });

// Rooms: every schedule write keeps its room booking in step (functions/room-booking-core.js)
exports.syncRoomBooking = functions.firestore
  .document("schedule/{scheduleId}")
  .onWrite(async (change, context) => {
    const { roomBookingFor } = require("./room-booking-core");
    const booking = roomBookingFor(context.params.scheduleId, change.after.exists ? change.after.data() : null);
    const ref = db.collection("roomBookings").doc(context.params.scheduleId);
    if (booking) await ref.set({ ...booking, updatedAt: new Date().toISOString() });
    else if (change.before.exists && change.before.data()?.roomId) await ref.delete();
    return null;
  });

// ── SCHEDULED: sync all connected teachers every hour ─────────
exports.syncAllCalendars = functions.pubsub
  .schedule("every 60 minutes")
  .timeZone(APP_TIME_ZONE)
  .onRun(async () => {
    const connectionsSnap = await db.collection("calendarConnections")
      .where("connected", "==", true)
      .get();
    const legacySnap = await db.collection("users")
      .where("gcal.connected", "==", true)
      .get();
    const connected = new Map();
    connectionsSnap.docs.forEach(doc => connected.set(doc.id, doc.data()));
    for (const doc of legacySnap.docs) {
      if (connected.has(doc.id)) continue;
      const migrated = await loadCalendarConnection(doc.id, { migrateLegacy: true });
      if (migrated) connected.set(doc.id, migrated);
    }

    console.log(`Syncing ${connected.size} connected teachers`);
    for (const [uid, connection] of connected.entries()) {
      try {
        if (calendarConnectionCanWrite(connection)) {
          await flushCalendarSyncOutbox(uid, connection);
          await backfillScheduleToGoogle(uid, connection, { retryErrors: true });
        }
        await syncTeacherGroupsToGoogle(uid, connection);
        if (GOOGLE_IMPORT_ENABLED) await syncTeacherCalendar(uid, connection);
      } catch (e) {
        console.error(`Sync failed for ${uid}:`, e.message);
        const message = String(e.message || "Sync failed").slice(0, 500);
        await calendarConnectionRef(uid).set({
          lastSyncError: message,
          updatedAt: new Date().toISOString(),
        }, { merge: true });
        await db.collection("users").doc(uid).set({
          gcal: { lastSyncError: message },
        }, { merge: true });
      }
    }
    return null;
  });

// Automatic payment reminders run only when an admin has switched them on (Finantsid → Täpsem → E-kirjad).
// No settings document = off: the owner decided on 2026-10-07 that the admin sends invoices and reminders by hand.
const reminderSettingsRef = () => db.collection("financeSettings").doc("reminders");
async function autoRemindersEnabled() {
  const snap = await reminderSettingsRef().get();
  return snap.exists && snap.data().autoEnabled === true;
}

// ── SCHEDULED: invoice payment reminders ─────────────────────
exports.sendInvoicePaymentReminders = functions
  .runWith({ secrets: ["SMTP_PASS"] })
  .pubsub
  .schedule("0 9 * * *")
  .timeZone(APP_TIME_ZONE)
  .onRun(async () => {
    if (!await autoRemindersEnabled()) {
      console.log("Invoice reminders paused (financeSettings/reminders.autoEnabled is not true)");
      return null;
    }
    const due10 = await sendInvoiceBatch({ type: "due10", force: false });
    const overdue = await sendInvoiceBatch({ type: "reminder", force: false });
    console.log("Invoice reminders", { due10, overdue });
    return null;
  });

// ── SCHEDULED: rule-based owner assistant ───────────────────
// This monitor deliberately does not call an external AI provider. It keeps
// student, payroll and finance data inside the Firebase project.
exports.refreshSchoolAssistant = functions
  .pubsub
  .schedule("15 * * * *")
  .timeZone(APP_TIME_ZONE)
  .onRun(async () => {
    const result = await refreshOperationalAlerts();
    console.log("School assistant refreshed", result);
    return null;
  });

// ── SCHEDULED: „Prügikast” — cards whose week in the trash is over ─
// Deletes a card only when nothing refers to it; a card with history (lessons, invoices, payments, homework, pay …)
// is anonymised and keeps its id; a card with lessons ahead stays in the trash. Firebase Auth users are not touched.
// functions/card-trash.js, ARCHITECTURE.md „Card trash”.
exports.purgeCardTrash = functions
  .runWith({ timeoutSeconds: 540, memory: "512MB" })
  .pubsub
  .schedule("40 3 * * *")
  .timeZone(APP_TIME_ZONE)
  .onRun(async () => {
    const result = await require("./card-trash").purgeDueCards(db, { FieldValue });
    console.log("Card trash purged", { deleted: result.deleted, anonymised: result.anonymised, blocked: result.blocked, errors: result.errors });
    return null;
  });

// ── SCHEDULED: „Süsteemi olek” — the admin learns about a breakage before the teachers do ─
// Every 10 min: the CRM, the website and two main HTTP functions (GET /health). Result in `systemHealth/current`
// (admin reads, only the server writes); 2 failed checks in a row open an incident, one answer from all closes it.
// The CRM bell shows one admin notice per incident (crm-v2 notificationModel `systemHealthNotifications`). Nothing is
// e-mailed. Pure logic: functions/system-health-core.js.
exports.systemHealthTick = functions
  .runWith({ timeoutSeconds: 60, memory: "256MB" })
  .pubsub
  .schedule("every 10 minutes")
  .timeZone(APP_TIME_ZONE)
  .onRun(async () => {
    const health = require("./system-health-core");
    const targets = health.healthTargets(process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT || "keelesepp-5136b");
    const probed = await Promise.all(targets.map((target) => health.probeTarget(target)));
    const results = Object.fromEntries(targets.map((target, index) => [target.id, probed[index]]));
    const labels = Object.fromEntries(targets.map((target) => [target.id, target.label]));
    const ref = db.collection("systemHealth").doc("current");
    const before = await ref.get();
    const { state, event } = health.nextHealthState(before.exists ? before.data() : null, results, new Date().toISOString(), labels);
    await ref.set(state);
    if (event) console.warn("System health changed", JSON.stringify({ event, failing: state.incident?.failingLabels || [] }));
    return null;
  });

// 07:00: the last 24 h of „Vead” (`clientErrors`) → `systemHealth/digest`; the bell shows „Eile N viga — vaata Vead”
// that day when N > 0. Failed function runs are not recorded in Firestore by this repo, so only client errors count.
exports.systemHealthDigest = functions
  .runWith({ timeoutSeconds: 120, memory: "256MB" })
  .pubsub
  .schedule("0 7 * * *")
  .timeZone(APP_TIME_ZONE)
  .onRun(async () => {
    const health = require("./system-health-core");
    const now = new Date();
    const { since } = health.digestWindow(now);
    const snap = await db.collection("clientErrors").where("lastAt", ">=", admin.firestore.Timestamp.fromDate(since)).get();
    const digest = health.digestClientErrors(snap.docs.map((doc) => doc.data()));
    await db.collection("systemHealth").doc("digest").set({
      date: localDate(now, APP_TIME_ZONE),
      generatedAt: now.toISOString(),
      since: since.toISOString(),
      ...digest,
    });
    console.log("System health digest", { total: digest.total, occurrences: digest.occurrences });
    return null;
  });

// ── SCHEDULED: „Märkimata tunnid” weekly e-mail to every teacher (owner 2026-11-09) ─
// Mondays 08:00 Tallinn: each teacher with past unmarked lessons (last 60 days, the CRM page's own definition) gets one
// e-mail with the list + a bell notice (teacherUnmarkedDigests/{uid}_{week}); once per ISO week per teacher. Off in
// Seaded (emailSettings/teacherDigest.weeklyUnmarked; no document = OFF until the admin switches it on). Never to learners or parents.
// functions/teacher-unmarked-digest-core.js, -service.js; docs/EMAIL_NOTIFICATIONS.md „Õpetajate nädalakiri”.
let teacherDigestService = null;
function teacherDigest() {
  if (!teacherDigestService) teacherDigestService = require("./teacher-unmarked-digest-service").createTeacherDigestService({ db, auth: admin.auth(), deliver: deliverEmail });
  return teacherDigestService;
}

exports.weeklyUnmarkedLessonsDigest = functions
  .runWith({ secrets: ["SMTP_PASS"], timeoutSeconds: 300, memory: "512MB" })
  .pubsub
  .schedule("0 8 * * 1")
  .timeZone(APP_TIME_ZONE)
  .onRun(async () => {
    const result = await teacherDigest().run();
    const { preview: _preview, ...counts } = result;
    console.log("Weekly unmarked-lessons digest", JSON.stringify(counts));
    return null;
  });

// ChatGPT worksheet connector (functions/sheet-builder-api.js, docs/GPT_SHEET_BUILDER.md): a Custom GPT with its own key
// reads the rules and blocks, checks a sheet and saves it as a lesson sheet's draft; an administrator manages the keys.
// `cors: false`: the handler sets its own CORS headers (`*` for the public MCP / OAuth routes, the allow-list
// elsewhere). firebase-functions 7.4 (not 7.2.5) wraps v1 onRequest in the `cors` middleware whenever the emulator turns on
// its debug feature `enableCors` (it then answers preflights with the reflected origin and never reaches the
// handler); `false` keeps the handler in charge there too. In production nothing changes (origin false = pass through).
exports.sheetBuilderApi = functions.runWith({ timeoutSeconds: 60, memory: "512MB" }).https.onRequest(
  { cors: false },
  require("./sheet-builder-api").createHandler({ db, requireAdminUser, actorSnapshot, applyCors }),
);
