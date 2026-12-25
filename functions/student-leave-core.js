"use strict";

// „Lõpeta õpe” (end of studies, docs/ACCOUNTING.md „Õppe lõpetamine”): a family leaves; for every source invoice the
// unused prepaid lessons are credited with ONE credit note for an amount (not per lesson line), the lessons left in a
// lesson package are taken off the package, and the money that is then over the invoice becomes the payer's advance
// (payerCredits, the existing /invoices/resolve-overpayment) — from there the refund is recorded as for any advance
// (/payer-credits/refund). Pure functions; the route is financeApi /students/leave/settle (functions/index.js).

const crypto = require("crypto");
const { centsToAmount, invoiceOriginalAmountCents } = require("./finance-core");

const MIN_REASON = 10;
const MAX_ITEMS = 40;

function leaveError(message, status = 400) {
  return Object.assign(new Error(message), { status });
}

const cleanText = (value, max = 300) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const isIsoDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value)
  && new Date(`${value}T12:00:00.000Z`).toISOString().slice(0, 10) === value;

// what is still not credited on the invoice (its original amount minus earlier credit notes)
function openCreditCents(invoice = {}) {
  return Math.max(0, invoiceOriginalAmountCents(invoice) - (Number(invoice.creditedAmountCents) || 0));
}

// the request: { studentIds, lastDay, reason, items: [{ invoiceId, studentId, subject, studentPackageId, credits,
// lessons, amountCents }] }. An item credits money (amountCents > 0), takes lessons off a package (credits > 0), or both.
function leaveSettlementInput(values = {}) {
  const lastDay = cleanText(values.lastDay, 10);
  if (!isIsoDate(lastDay)) throw leaveError("Viimane päev on vigane.");
  const reason = cleanText(values.reason, 500);
  if (reason.length < MIN_REASON) throw leaveError(`Põhjus peab olema vähemalt ${MIN_REASON} märki.`);
  const studentIds = [...new Set((Array.isArray(values.studentIds) ? values.studentIds : []).map((id) => cleanText(id, 180)).filter(Boolean))];
  if (!studentIds.length) throw leaveError("Vali vähemalt üks õpilane.");
  if (studentIds.length > 12) throw leaveError("Korraga kuni 12 kaarti.");
  const rawItems = Array.isArray(values.items) ? values.items : [];
  if (rawItems.length > MAX_ITEMS) throw leaveError(`Korraga kuni ${MAX_ITEMS} rida.`);
  const items = rawItems.map((item, index) => {
    const invoiceId = cleanText(item?.invoiceId, 180);
    const studentId = cleanText(item?.studentId, 180);
    const studentPackageId = cleanText(item?.studentPackageId, 180);
    const amountCents = Number(item?.amountCents || 0);
    const credits = Number(item?.credits || 0);
    if (!Number.isInteger(amountCents) || amountCents < 0 || amountCents > 10000000) throw leaveError(`Rida ${index + 1}: summa on vigane.`);
    if (!Number.isInteger(credits) || credits < 0 || credits > 500) throw leaveError(`Rida ${index + 1}: tundide arv on vigane.`);
    if (!amountCents && !credits) throw leaveError(`Rida ${index + 1}: pole midagi tasaarveldada.`);
    if (amountCents && !invoiceId) throw leaveError(`Rida ${index + 1}: arve puudub.`);
    if (credits && !studentPackageId) throw leaveError(`Rida ${index + 1}: pakett puudub.`);
    if (!studentIds.includes(studentId)) throw leaveError(`Rida ${index + 1}: õpilane pole valitud kaartide hulgas.`);
    const lessons = Math.round(Number(item?.lessons || 0) * 100) / 100;
    return {
      index,
      invoiceId,
      studentId,
      subject: cleanText(item?.subject, 80),
      studentPackageId,
      credits,
      lessons: Number.isFinite(lessons) && lessons >= 0 && lessons <= 500 ? lessons : 0,
      amountCents,
      note: cleanText(item?.note, 300),
    };
  });
  const seen = new Set();
  items.forEach((item) => {
    if (!item.studentPackageId) return;
    if (seen.has(item.studentPackageId)) throw leaveError("Sama pakett on kahel real.");
    seen.add(item.studentPackageId);
  });
  return { lastDay, reason, studentIds, items };
}

function leaveSignature(input) {
  return crypto.createHash("sha256").update(JSON.stringify({
    lastDay: input.lastDay,
    reason: input.reason,
    studentIds: [...input.studentIds].sort(),
    items: input.items.map(({ invoiceId, studentId, subject, studentPackageId, credits, amountCents }) => ({ invoiceId, studentId, subject, studentPackageId, credits, amountCents })),
  })).digest("hex");
}

// deterministic sub-request ids, so a retry of the whole settlement repeats nothing
const leaveItemRequestId = (requestId, index) => `${requestId}_i${index}`.slice(0, 160);
const leaveOverpaymentRequestId = (requestId, invoiceId) => `${requestId}_o${crypto.createHash("sha256").update(String(invoiceId)).digest("hex").slice(0, 16)}`.slice(0, 160);

// why the amount cannot be credited on this invoice ('' = it can)
function leaveCreditError(invoice, amountCents) {
  if (!invoice) return "Arvet ei leitud.";
  if (invoice.status === "Tühistatud") return `Arve ${invoice.num || ""} on tühistatud.`;
  if (invoice.correctedBy?.invoiceId) return `Arve ${invoice.num || ""} on parandatud uue arvega — vali uus arve.`;
  const open = openCreditCents(invoice);
  if (amountCents > open) return `Arve ${invoice.num || ""}: krediteerida saab kuni ${centsToAmount(open).toFixed(2)} €.`;
  return "";
}

// the invoice after a credit of amountCents (earlier credits stay; the payments are counted by invoiceFinancialPatch)
function invoiceAfterLeaveCredit(invoice = {}, amountCents) {
  const originalAmountCents = invoiceOriginalAmountCents(invoice);
  const creditedAmountCents = (Number(invoice.creditedAmountCents) || 0) + amountCents;
  const effectiveAmountCents = originalAmountCents - creditedAmountCents;
  if (effectiveAmountCents < 0) throw leaveError("Krediit ületab arve summa.", 409);
  return {
    creditedAmountCents,
    creditedAmount: centsToAmount(creditedAmountCents),
    effectiveAmountCents,
    effectiveAmount: centsToAmount(effectiveAmountCents),
  };
}

const num = (value) => String(value).replace(".", ",");

// the credit note of one item: one line „Õppe lõpetamine <date>: N kasutamata tundi (aine)”
function leaveCreditNoteRecord({ invoice, invoiceId, item, creditNoteNum, todayIso, nowIso, lastDay, reason, actor, requestId, signature, issuer }) {
  const originalInvoiceAmountCents = invoiceOriginalAmountCents(invoice);
  const effectiveInvoiceAmountCents = originalInvoiceAmountCents - (Number(invoice.creditedAmountCents) || 0) - item.amountCents;
  const date = lastDay.split("-").reverse().join(".");
  const description = `Õppe lõpetamine ${date}${item.lessons ? `: ${num(item.lessons)} kasutamata ${item.lessons === 1 ? "tund" : "tundi"}` : ""}${item.subject ? ` (${item.subject})` : ""}`;
  return {
    num: creditNoteNum,
    status: "issued",
    type: "leave_credit",
    date: todayIso,
    invoiceId,
    invoiceNum: invoice.num || "",
    studentId: item.studentId || invoice.studentId || "",
    studentName: invoice.studentName || "",
    payerName: invoice.payerName || invoice.parentName || invoice.studentName || "",
    payerEmail: invoice.payerEmail || invoice.parentEmail || "",
    payerRegCode: invoice.payerRegCode || "",
    payerAddress: invoice.payerAddress || invoice.parentAddress || "",
    issuer,
    amountCents: item.amountCents,
    amount: centsToAmount(item.amountCents),
    lines: [{
      type: "leave_credit",
      description,
      studentId: item.studentId || "",
      subject: item.subject || "",
      quantity: item.lessons || 0,
      amountCents: -item.amountCents,
      amount: -centsToAmount(item.amountCents),
    }],
    originalInvoiceAmountCents,
    originalInvoiceAmount: centsToAmount(originalInvoiceAmountCents),
    effectiveInvoiceAmountCents,
    effectiveInvoiceAmount: centsToAmount(effectiveInvoiceAmountCents),
    leave: { lastDay, studentPackageId: item.studentPackageId || "", credits: item.credits || 0, lessons: item.lessons || 0 },
    reason,
    signature,
    createdAt: nowIso,
    createdBy: actor,
    requestId,
  };
}

module.exports = {
  MIN_REASON,
  leaveSettlementInput,
  leaveSignature,
  leaveItemRequestId,
  leaveOverpaymentRequestId,
  leaveCreditError,
  invoiceAfterLeaveCredit,
  leaveCreditNoteRecord,
  openCreditCents,
};
