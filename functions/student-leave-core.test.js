"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("./student-leave-core");

const base = {
  lastDay: "2026-12-24",
  reason: "Pere lõpetab õppe aasta lõpus",
  studentIds: ["card-a", "card-b"],
  items: [
    { invoiceId: "inv-1", studentId: "card-a", subject: "Eesti keel", studentPackageId: "tokens_inv-1_0", credits: 2, lessons: 2, amountCents: 5000 },
    { invoiceId: "inv-1", studentId: "card-b", subject: "Eesti keel", studentPackageId: "tokens_inv-1_1", credits: 1, lessons: 1, amountCents: 0 },
  ],
};

test("leaveSettlementInput accepts a family settlement and keeps item order", () => {
  const input = core.leaveSettlementInput(base);
  assert.equal(input.lastDay, "2026-12-24");
  assert.deepEqual(input.studentIds, ["card-a", "card-b"]);
  assert.equal(input.items.length, 2);
  assert.equal(input.items[1].index, 1);
  assert.equal(input.items[1].amountCents, 0);
  assert.equal(input.items[1].credits, 1);
});

test("leaveSettlementInput refuses what cannot be settled", () => {
  assert.throws(() => core.leaveSettlementInput({ ...base, lastDay: "2026-02-30" }), /Viimane päev/);
  assert.throws(() => core.leaveSettlementInput({ ...base, reason: "lühike" }), /Põhjus/);
  assert.throws(() => core.leaveSettlementInput({ ...base, studentIds: [] }), /vähemalt üks/);
  assert.throws(() => core.leaveSettlementInput({ ...base, items: [{ ...base.items[0], studentId: "other" }] }), /pole valitud/);
  assert.throws(() => core.leaveSettlementInput({ ...base, items: [{ ...base.items[0], amountCents: -1 }] }), /summa/);
  assert.throws(() => core.leaveSettlementInput({ ...base, items: [{ ...base.items[0], amountCents: 0, credits: 0 }] }), /pole midagi/);
  assert.throws(() => core.leaveSettlementInput({ ...base, items: [{ ...base.items[0], invoiceId: "" }] }), /arve puudub/);
  assert.throws(() => core.leaveSettlementInput({ ...base, items: [{ ...base.items[0], studentPackageId: "" }] }), /pakett puudub/);
  assert.throws(() => core.leaveSettlementInput({ ...base, items: [base.items[0], { ...base.items[1], studentPackageId: "tokens_inv-1_0" }] }), /Sama pakett/);
});

test("the signature and sub-request ids are stable", () => {
  const a = core.leaveSettlementInput(base);
  const b = core.leaveSettlementInput({ ...base, studentIds: ["card-b", "card-a"] });
  assert.equal(core.leaveSignature(a), core.leaveSignature(b));
  assert.notEqual(core.leaveSignature(a), core.leaveSignature({ ...a, items: [{ ...a.items[0], amountCents: 4000 }, a.items[1]] }));
  assert.equal(core.leaveItemRequestId("leave-x", 2), "leave-x_i2");
  assert.equal(core.leaveOverpaymentRequestId("leave-x", "inv-1"), core.leaveOverpaymentRequestId("leave-x", "inv-1"));
  assert.notEqual(core.leaveOverpaymentRequestId("leave-x", "inv-1"), core.leaveOverpaymentRequestId("leave-x", "inv-2"));
});

test("leaveCreditError allows at most the open amount of a live invoice", () => {
  const invoice = { num: "KS-2026-310", amountCents: 40000, creditedAmountCents: 5000 };
  assert.equal(core.leaveCreditError(invoice, 35000), "");
  assert.match(core.leaveCreditError(invoice, 35001), /kuni 350\.00/);
  assert.match(core.leaveCreditError({ ...invoice, status: "Tühistatud" }, 100), /tühistatud/);
  assert.match(core.leaveCreditError({ ...invoice, correctedBy: { invoiceId: "x" } }, 100), /parandatud/);
  assert.match(core.leaveCreditError(null, 100), /ei leitud/);
});

test("invoiceAfterLeaveCredit lowers the effective amount and never below zero", () => {
  const patch = core.invoiceAfterLeaveCredit({ amountCents: 40000, creditedAmountCents: 5000 }, 7500);
  assert.equal(patch.creditedAmountCents, 12500);
  assert.equal(patch.effectiveAmountCents, 27500);
  assert.equal(patch.effectiveAmount, 275);
  assert.throws(() => core.invoiceAfterLeaveCredit({ amountCents: 1000 }, 1001), /ületab/);
});

test("leaveCreditNoteRecord is one minus line with the lessons and subject", () => {
  const item = core.leaveSettlementInput(base).items[0];
  const note = core.leaveCreditNoteRecord({
    invoice: { num: "KS-2026-310", amountCents: 40000, payerName: "Maksja Näide", studentName: "Laps Näide" },
    invoiceId: "inv-1", item, creditNoteNum: "KN-2026-009", todayIso: "2026-12-27", nowIso: "2026-12-27T10:00:00.000Z",
    lastDay: "2026-12-24", reason: base.reason, actor: { uid: "admin" }, requestId: "leave-x_i0", signature: "s", issuer: { company: "Kool" },
  });
  assert.equal(note.type, "leave_credit");
  assert.equal(note.amountCents, 5000);
  assert.equal(note.lines.length, 1);
  assert.equal(note.lines[0].amountCents, -5000);
  assert.equal(note.lines[0].description, "Õppe lõpetamine 24.12.2026: 2 kasutamata tundi (Eesti keel)");
  assert.equal(note.effectiveInvoiceAmountCents, 35000);
  assert.equal(note.leave.credits, 2);
  assert.equal(note.payerName, "Maksja Näide");
});
