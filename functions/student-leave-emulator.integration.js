"use strict";
// „Lõpeta õpe” (docs/ACCOUNTING.md „Õppe lõpetamine”) end to end on the functions + Firestore emulators, fake data only:
// (a) a lesson package with its invoice, (b) a monthly invoice, (c) one package invoice for two children where one
// leaves, (d) the same settlement again (idempotent) and a second settlement refused, (e) an FIE invoice refused.
// Checked: credit notes, the payer's advance, the refund, the package ledger against the package balance, the card's
// „Tunde alles” (crm-v2 monthlyBilling / lessonTokens rules) and the automatic bookkeeping entries.
const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("path");
const { pathToFileURL } = require("url");
const admin = require("firebase-admin");
const accountingCore = require("./accounting-core");

const PROJECT = "demo-keelesepp-finance";
const AUTH = process.env.FIREBASE_AUTH_EMULATOR_HOST;
const DB = process.env.FIRESTORE_EMULATOR_HOST;
const FN = process.env.FUNCTIONS_EMULATOR_HOST || "127.0.0.1:5001";
const OWNER_EMAIL = "zakutailo.pavel@gmail.com";

function safe() {
  assert.equal(process.env.GCLOUD_PROJECT || process.env.GOOGLE_CLOUD_PROJECT, PROJECT);
  for (const host of [AUTH, DB]) assert.match(host || "", /^(127\.0\.0\.1|localhost):\d+$/);
}

async function ownerToken() {
  const body = JSON.stringify({ email: OWNER_EMAIL, password: "emulator-only-password", returnSecureToken: true });
  const opts = { method: "POST", headers: { "Content-Type": "application/json" }, body };
  let b = await (await fetch(`http://${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signUp?key=demo`, opts)).json();
  if (!b.idToken) b = await (await fetch(`http://${AUTH}/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=demo`, opts)).json();
  assert.ok(b.idToken, JSON.stringify(b));
  const uid = JSON.parse(Buffer.from(b.idToken.split(".")[1], "base64url")).sub;
  await admin.firestore().doc(`users/${uid}`).set({ roles: ["admin"], role: "admin", email: OWNER_EMAIL, displayName: "Omanik" }, { merge: true });
  return b.idToken;
}

const crm = (file) => import(pathToFileURL(path.join(__dirname, "../crm-v2/src", file)).href);

test("„Lõpeta õpe”: package, monthly invoice, shared invoice, idempotency, FIE refused", async (t) => {
  safe();
  if (!admin.apps.length) admin.initializeApp({ projectId: PROJECT });
  const db = admin.firestore();
  const token = await ownerToken();
  const post = (fn, route, body) => fetch(`http://${FN}/${PROJECT}/us-central1/${fn}${route}`, {
    method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json", Origin: "https://crm.epkoolitus.ee" }, body: JSON.stringify(body),
  }).then(async (response) => ({ status: response.status, body: await response.json().catch(() => ({})) }));
  const waitFor = async (read, check, label) => {
    for (let i = 0; i < 80; i += 1) {
      const value = await read();
      if (check(value)) return value;
      await new Promise((resolve) => setTimeout(resolve, 250));
    }
    throw new Error(`timed out: ${label}`);
  };
  const stamp = Date.now().toString(36);
  const today = new Date().toISOString().slice(0, 10);
  const month = today.slice(0, 7);
  const counterBefore = await db.doc("meta/invoiceCounter").get();
  t.after(() => (counterBefore.exists ? db.doc("meta/invoiceCounter").set(counterBefore.data()) : db.doc("meta/invoiceCounter").delete()));
  const docs = async (name, field, value) => (await db.collection(name).where(field, "==", value).get()).docs.map((doc) => ({ id: doc.id, ...doc.data() }));
  const invoiceOf = async (id) => ({ id, ...(await db.doc(`invoices/${id}`).get()).data() });
  const pay = async (invoiceId, amount) => {
    const paid = await post("financeApi", "/payments", { invoiceId, amount, paidAt: today, method: "bank", reference: "emulaator", requestId: `pay_${invoiceId}` });
    assert.equal(paid.status, 201, JSON.stringify(paid.body));
  };
  const plan = (studentId, extra = {}) => db.doc(`studentRevenuePlans/${studentId}`).set({ studentId, lessonPriceCents: 2500, lessonMinutes: 60, weeklyLessons: 1, billingMode: "package", currency: "EUR", active: true, updatedAt: "2026-09-01T00:00:00.000Z", updatedByUid: "seed", ...extra });
  const card = (studentId, extra = {}) => db.doc(`students/${studentId}`).set({ name: `Laps ${studentId.slice(-4)}`, subject: "Eesti keel", active: true, parentName: "Maksja Näide", parentEmail: `pere-${stamp}@example.com`, ...extra });
  const held = (id, studentId, date) => db.doc(`lessons/${id}`).set({ studentId, studentName: "Laps", date, status: "Toimunud", teacherUid: "t1", accountingSource: "crm_v2" });
  const ledgerSum = async (packageId) => (await docs("packageLedger", "studentPackageId", packageId)).reduce((n, entry) => n + (Number(entry.creditsDelta) || 0), 0);
  const { studentLessonBalances } = await crm("features/finance/monthlyBilling.js");

  // ── (a) a lesson package with its invoice: 4 lessons bought, 1 held, 3 come back ─────────────────────────────────────
  const pkgCard = `leave-a-${stamp}`;
  await Promise.all([card(pkgCard), plan(pkgCard)]);
  const tokensInvoice = `leave-a-inv-${stamp}`;
  const created = await post("manualInvoiceApi", "/create-tokens", { studentId: pkgCard, lessons: 4, due: "2099-12-10", requestId: tokensInvoice });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  await pay(tokensInvoice, 100);
  assert.equal((await post("financeApi", "/invoices/tokens/credit", { invoiceId: tokensInvoice })).status, 201);
  const packageId = `tokens_${tokensInvoice}`;
  await held(`leave-a-l1-${stamp}`, pkgCard, today);
  await waitFor(async () => (await db.doc(`studentPackages/${packageId}`).get()).data().balanceCredits, (b) => b === 3, "one lesson taken");

  const settleA = { studentIds: [pkgCard], lastDay: today, reason: "Õppe lõpetamine (emulaator)", requestId: `leave-a-${stamp}`,
    items: [{ invoiceId: tokensInvoice, studentId: pkgCard, subject: "Eesti keel", studentPackageId: packageId, credits: 3, lessons: 3, amountCents: 7500 }] };
  const a = await post("financeApi", "/students/leave/settle", settleA);
  assert.equal(a.status, 201, JSON.stringify(a.body));
  assert.equal(a.body.totalCents, 7500);
  assert.equal(a.body.advanceCents, 7500);
  assert.equal(a.body.items[0].credits, 3);
  const notesA = await docs("creditNotes", "invoiceId", tokensInvoice);
  assert.equal(notesA.length, 1);
  assert.deepEqual([notesA[0].type, notesA[0].amountCents, notesA[0].lines[0].amountCents], ["leave_credit", 7500, -7500]);
  assert.match(notesA[0].num, /^KN-\d{4}-\d{3}$/);
  const invA = await invoiceOf(tokensInvoice);
  assert.deepEqual([invA.creditedAmountCents, invA.effectiveAmountCents, invA.correctionStatus], [7500, 2500, "partially_credited"]);
  assert.equal(Number(invA.overpaidAmountCents || 0), 0, "the overpayment moved to the advance");
  assert.equal(Number(invA.balanceDueCents || 0), 0);
  const creditsA = await docs("payerCredits", "sourceInvoiceId", tokensInvoice);
  assert.equal(creditsA.length, 1);
  assert.deepEqual([creditsA[0].availableAmountCents, creditsA[0].status], [7500, "open"]);
  const pkgA = (await db.doc(`studentPackages/${packageId}`).get()).data();
  assert.equal(pkgA.balanceCredits, 0);
  assert.equal(await ledgerSum(packageId), 0, "ledger: grant 4 − lesson 1 − leave 3 = the package balance 0");
  const leaveEntries = (await docs("packageLedger", "studentPackageId", packageId)).filter((entry) => entry.sourceType === "leave_settlement");
  assert.deepEqual(leaveEntries.map((entry) => entry.creditsDelta), [-3]);
  // the card's „Tunnipakett” (crm-v2 lessonTokens.js tokenAccount) reads granted / consumed / balance: bought 4, held 1, left 0
  assert.deepEqual([pkgA.grantedCredits, pkgA.consumedCredits, pkgA.balanceCredits], [4, 1, 0], "the card shows nothing left");
  assert.equal((await db.doc(`students/${pkgCard}`).get()).data().studiesEnded.settlementId, settleA.requestId);
  assert.equal((await db.doc(`activityLog/leave-settlement-${settleA.requestId}`).get()).data().type, "finance.student_leave_settled");
  // the refund through the existing route
  const refund = await post("financeApi", "/payer-credits/refund", { creditId: creditsA[0].id, amount: 75, refundedAt: today, method: "bank", reference: "tagastus", reason: "Õppe lõpetamine: tagastus perele", requestId: `refund-a-${stamp}` });
  assert.equal(refund.status, 201, JSON.stringify(refund.body));
  const creditAfter = (await db.doc(`payerCredits/${creditsA[0].id}`).get()).data();
  assert.deepEqual([creditAfter.availableAmountCents, creditAfter.refundedAmountCents], [0, 7500]);
  // books: 3000 nets to the lesson held (25 €), 2500 nets to zero, the bank shows 100 in and 75 out
  const entries = accountingCore.automaticEntries({
    invoices: [invA], creditNotes: notesA, payments: await docs("payments", "invoiceId", tokensInvoice), payerCredits: [{ id: creditsA[0].id, ...creditAfter }], refunds: await docs("refunds", "creditId", creditsA[0].id),
  }, { startDate: "2000-01-01" });
  const net = (account) => entries.flatMap((entry) => entry.lines).filter((line) => line.account === account).reduce((n, line) => n + (line.debitCents || 0) - (line.creditCents || 0), 0);
  assert.equal(net("3000"), -2500, "revenue = one held lesson");
  assert.equal(net("2500"), 0, "advance opened and refunded");
  assert.equal(net("1200"), 0, "nothing left to collect");
  assert.equal(net("1010"), 2500, "bank: 100 in, 75 back");

  // ── (d) the same request again changes nothing; a new settlement of the same card is refused ────────────────────────
  const repeat = await post("financeApi", "/students/leave/settle", settleA);
  assert.equal(repeat.status, 200, JSON.stringify(repeat.body));
  assert.equal(repeat.body.idempotent, true);
  assert.equal((await docs("creditNotes", "invoiceId", tokensInvoice)).length, 1);
  assert.equal((await docs("payerCredits", "sourceInvoiceId", tokensInvoice)).length, 1);
  assert.equal(await ledgerSum(packageId), 0);
  const second = await post("financeApi", "/students/leave/settle", { ...settleA, requestId: `leave-a2-${stamp}`, items: [{ ...settleA.items[0], studentPackageId: "", credits: 0, amountCents: 1000 }] });
  assert.equal(second.status, 409, JSON.stringify(second.body));
  assert.match(second.body.error, /juba lõpetatud/);
  assert.equal((await docs("creditNotes", "invoiceId", tokensInvoice)).length, 1);

  // ── (b) a monthly invoice: 8 lessons paid, 6 held, 2 come back; „Tunde alles” goes 2 → 0 ──────────────────────────
  const monthlyCard = `leave-b-${stamp}`;
  const monthlyPlan = { lessonPriceCents: 3000, billingMode: "current" };
  await Promise.all([card(monthlyCard, { parentEmail: `pere-b-${stamp}@example.com` }), plan(monthlyCard, monthlyPlan)]);
  const monthlyInvoice = `leave-b-inv-${stamp}`;
  await db.doc(`invoices/${monthlyInvoice}`).set({ num: `KS-EMU-${stamp}`, studentId: monthlyCard, studentName: "Laps", payerName: "Maksja Näide", planMonth: month, plannedUnits: 8, correctionUnits: 0, amountCents: 24000, amount: 240, balanceDueCents: 24000, balanceDue: 240, status: "Saadetud", date: today, due: "2099-12-10", lines: [{ type: "monthly_planned_lessons", description: "Keeletunnid", quantity: 8, unitPriceCents: 3000, amountCents: 24000, amount: 240 }] });
  await pay(monthlyInvoice, 240);
  const monthlyLessons = Array.from({ length: 6 }, (_, index) => ({ id: `leave-b-l${index}-${stamp}`, studentId: monthlyCard, date: `${month}-0${index + 1}`, status: "Toimunud" }));
  const balance = async () => studentLessonBalances({ student: { id: monthlyCard, subject: "Eesti keel" }, plan: { ...monthlyPlan, lessonMinutes: 60 }, invoices: [await invoiceOf(monthlyInvoice)], lessons: monthlyLessons, month })[0].left;
  assert.equal(await balance(), 2);
  const b = await post("financeApi", "/students/leave/settle", { studentIds: [monthlyCard], lastDay: today, reason: "Õppe lõpetamine (emulaator)", requestId: `leave-b-${stamp}`,
    items: [{ invoiceId: monthlyInvoice, studentId: monthlyCard, subject: "", credits: 0, lessons: 2, amountCents: 6000 }] });
  assert.equal(b.status, 201, JSON.stringify(b.body));
  assert.equal(b.body.advanceCents, 6000);
  const invB = await invoiceOf(monthlyInvoice);
  assert.deepEqual([invB.effectiveAmountCents, invB.leaveCredits[0].lessons], [18000, 2]);
  assert.equal((await docs("payerCredits", "sourceInvoiceId", monthlyInvoice))[0].availableAmountCents, 6000);
  assert.equal(await balance(), 0, "the card's „Tunde alles” no longer counts the refunded lessons");

  // ── (c) one package invoice for two children, only one leaves ──────────────────────────────────────────────────────
  const [stay, leave] = [`leave-c1-${stamp}`, `leave-c2-${stamp}`];
  const family = { parentEmail: `pere-c-${stamp}@example.com` };
  await Promise.all([card(stay, family), card(leave, family), plan(stay), plan(leave)]);
  const shared = `leave-c-inv-${stamp}`;
  const combined = await post("manualInvoiceApi", "/create-tokens-combined", { due: "2099-12-10", items: [{ studentId: stay, lessons: 4 }, { studentId: leave, lessons: 4 }], requestId: shared });
  assert.equal(combined.status, 201, JSON.stringify(combined.body));
  await pay(shared, 200);
  assert.equal((await post("financeApi", "/invoices/tokens/credit", { invoiceId: shared })).status, 201);
  const c = await post("financeApi", "/students/leave/settle", { studentIds: [leave], lastDay: today, reason: "Õppe lõpetamine (emulaator)", requestId: `leave-c-${stamp}`,
    items: [{ invoiceId: shared, studentId: leave, subject: "Eesti keel", studentPackageId: `tokens_${shared}_1`, credits: 4, lessons: 4, amountCents: 10000 }] });
  assert.equal(c.status, 201, JSON.stringify(c.body));
  assert.equal(c.body.advanceCents, 10000);
  const invC = await invoiceOf(shared);
  assert.deepEqual([invC.effectiveAmountCents, invC.correctionStatus], [10000, "partially_credited"]);
  assert.equal((await db.doc(`studentPackages/tokens_${shared}_0`).get()).data().balanceCredits, 4, "the child who stays keeps the package");
  assert.equal((await db.doc(`studentPackages/tokens_${shared}_1`).get()).data().balanceCredits, 0);
  assert.equal(await ledgerSum(`tokens_${shared}_1`), 0);
  assert.equal((await db.doc(`students/${stay}`).get()).data().studiesEnded, undefined);
  // the child who stays is not a card of this settlement: an item for it is refused
  const wrong = await post("financeApi", "/students/leave/settle", { studentIds: [leave], lastDay: today, reason: "Õppe lõpetamine (emulaator)", requestId: `leave-c3-${stamp}`, again: true,
    items: [{ invoiceId: shared, studentId: stay, studentPackageId: `tokens_${shared}_0`, credits: 4, amountCents: 0 }] });
  assert.equal(wrong.status, 400, JSON.stringify(wrong.body));

  // ── (e) an FIE invoice is refused before anything is written, also next to a valid item ─────────────────────────────
  const fieCard = `leave-e-${stamp}`;
  await card(fieCard, { parentEmail: `pere-e-${stamp}@example.com` });
  const fieInvoice = `leave-e-fie-${stamp}`;
  const okInvoice = `leave-e-ok-${stamp}`;
  await db.doc(`invoices/${fieInvoice}`).set({ num: `FIE-EMU-${stamp}`, issuer: "fie", studentId: fieCard, amountCents: 5000, amount: 50, status: "Makstud", date: today });
  await db.doc(`invoices/${okInvoice}`).set({ num: `KS-EMU2-${stamp}`, studentId: fieCard, amountCents: 5000, amount: 50, balanceDueCents: 5000, status: "Saadetud", date: today });
  const e = await post("financeApi", "/students/leave/settle", { studentIds: [fieCard], lastDay: today, reason: "Õppe lõpetamine (emulaator)", requestId: `leave-e-${stamp}`,
    items: [{ invoiceId: okInvoice, studentId: fieCard, amountCents: 1000, lessons: 1 }, { invoiceId: fieInvoice, studentId: fieCard, amountCents: 1000, lessons: 1 }] });
  assert.equal(e.status, 409, JSON.stringify(e.body));
  assert.match(e.body.error, /FIE/);
  assert.equal((await docs("creditNotes", "invoiceId", okInvoice)).length, 0, "the valid item was not written either");
  assert.equal((await docs("creditNotes", "invoiceId", fieInvoice)).length, 0);
  assert.equal((await db.doc(`students/${fieCard}`).get()).data().studiesEnded, undefined);

  console.log(JSON.stringify({
    a: { creditNote: notesA[0].num, advanceCents: creditsA[0].availableAmountCents, refundedCents: creditAfter.refundedAmountCents, packageBalance: pkgA.balanceCredits, ledgerSum: 0, books: { 3000: net("3000"), 2500: net("2500"), 1200: net("1200"), 1010: net("1010") } },
    b: { advanceCents: b.body.advanceCents, effective: invB.effectiveAmountCents, balanceAfter: 0 },
    c: { advanceCents: c.body.advanceCents, effective: invC.effectiveAmountCents, stayBalance: 4, leaveBalance: 0 },
    d: { repeatStatus: repeat.status, idempotent: repeat.body.idempotent, secondStatus: second.status },
    e: { status: e.status, error: e.body.error },
  }));
});
