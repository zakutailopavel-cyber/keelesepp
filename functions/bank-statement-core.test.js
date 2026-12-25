"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const core = require("./bank-statement-core");

// anonymised fixtures in the LHV export layouts (Russian with commas, Estonian with semicolons); no real names, accounts
// or personal codes
const ru = fs.readFileSync(path.join(__dirname, "test-fixtures/bank/lhv-statement-ru.csv"), "utf8");
const et = fs.readFileSync(path.join(__dirname, "test-fixtures/bank/lhv-statement-et.csv"), "utf8");

test("parseStatement reads the Russian LHV export: every line in and out, ids from the bank reference", () => {
  const parsed = core.parseStatement(ru);
  assert.deepEqual(parsed.errors, []);
  assert.deepEqual(parsed.accountIbans, ["EE917700771011885682"]);
  assert.equal(parsed.lines.length, 14);
  assert.equal(parsed.lines.filter((l) => l.direction === "C").length, 8);
  assert.equal(parsed.lines.filter((l) => l.direction === "D").length, 6);
  const first = parsed.lines[0];
  assert.equal(first.id, "lhv_1000000001");
  assert.equal(first.date, "2026-09-30");
  assert.equal(first.amountCents, 5000);
  assert.equal(first.direction, "D");
  assert.equal(first.archiveId, "2026093000000001");
  const card = parsed.lines.find((l) => l.counterpartyName === "APPLE.COM/BILL");
  assert.equal(card.archiveId, "", "card payments have no archive code");
  assert.equal(card.id, "lhv_1000000003");
  const tootukassa = parsed.lines.find((l) => /TÖÖTUKASSA/.test(l.counterpartyName));
  assert.equal(tootukassa.amountCents, 88452);
  assert.equal(tootukassa.counterpartyRegCode, "70000001", "a company's registry code is kept");
  const person = parsed.lines.find((l) => l.counterpartyName === "MARI MAKSJA");
  assert.equal(person.counterpartyRegCode, "", "a personal code (11 digits) is never kept");
  assert.equal(person.counterpartyAccount, "EE000000000000000201");
});

test("parseStatement reads the Estonian export: semicolons, d.m.y dates, decimal commas, quotes", () => {
  const parsed = core.parseStatement(et);
  assert.deepEqual(parsed.errors, []);
  assert.equal(parsed.lines.length, 2);
  assert.equal(parsed.lines[0].date, "2026-10-07");
  assert.equal(parsed.lines[0].id, "lhv_1000000008", "the same line as in the Russian export → the same id");
  assert.equal(parsed.lines[0].counterpartyAccount, "EE000000000000000701");
  const out = parsed.lines[1];
  assert.equal(out.direction, "D");
  assert.equal(out.amountCents, 123456);
  assert.equal(out.counterpartyName, "Näide; Firma OÜ");
  assert.equal(out.explanation, 'Arve "nr" 5');
  assert.equal(out.counterpartyRegCode, "12345678");
});

test("parseStatement: English headers, no bank reference → a stable hash id; missing columns → an error", () => {
  const csv = "Customer account no,Date,Beneficiary's name,Debit/Credit (D/C),Amount,Description,Currency\nEE917700771011885682,2026-10-05,A B,C,10.00,KS-2026-001,EUR\n";
  const a = core.parseStatement(csv);
  const b = core.parseStatement(csv);
  assert.equal(a.lines.length, 1);
  assert.match(a.lines[0].id, /^lhvh_[0-9a-f]{32}$/);
  assert.equal(a.lines[0].id, b.lines[0].id);
  assert.match(core.parseStatement("a,b\n1,2\n").errors[0], /kuupäeva ja summa/);
});

test("invoiceNumbersIn tolerates KC, spaces, „Arve”, prefixes and short numbers", () => {
  assert.deepEqual(core.invoiceNumbersIn("Timur V , Arve KS -2026-083"), ["KS-2026-083"]);
  assert.deepEqual(core.invoiceNumbersIn("KC- 2026-088"), ["KS-2026-088"]);
  assert.deepEqual(core.invoiceNumbersIn("Makse selgitus KS-2026-097"), ["KS-2026-097"]);
  assert.deepEqual(core.invoiceNumbersIn("ks 2026-85 ja KS-2026-109"), ["KS-2026-085", "KS-2026-109"]);
  assert.deepEqual(core.invoiceNumbersIn("Arve nr. 26031"), []);
  assert.deepEqual(core.invoiceNumbersIn("JT-26-21525 7-6.2/26/0856"), []);
  assert.deepEqual(core.invoiceNumbersIn("WORKS-2026-001"), [], "KS inside a word is not an invoice");
  assert.equal(core.normalizedInvoiceNum("KS-2026-85"), "KS-2026-085");
});

const line = (over = {}) => ({ id: "lhv_1", direction: "C", date: "2026-10-07", amountCents: 15000, currency: "EUR", counterpartyName: "JULIA NÄIDIS", counterpartyAccount: "EE000000000000000701", explanation: "", referenceNumber: "", archiveId: "A1", transactionRef: "1", ...over });
const invoice = (over = {}) => ({ id: "inv1", num: "KS-2026-085", studentId: "s1", studentName: "Laps", payerName: "Julia Näidis", amountCents: 15000, balanceDueCents: 15000, status: "Saadetud", date: "2026-10-01", ...over });

test("matchLine: the invoice number in the explanation → a sure new payment on that invoice", () => {
  const match = core.matchLine(line({ explanation: "KS-2026-085" }), { invoices: [invoice()] });
  assert.equal(match.kind, "allocate");
  assert.equal(match.confidence, "sure");
  assert.deepEqual(match.allocations, [{ invoiceId: "inv1", invoiceNum: "KS-2026-085", studentId: "s1", amountCents: 15000 }]);
});

test("matchLine: a payment typed by hand on the named invoice is linked (it gets the bank date), not paid twice", () => {
  const typed = { id: "p1", invoiceId: "inv1", amountCents: 15000, method: "bank", status: "active", paidAt: "2026-10-14" };
  const match = core.matchLine(line({ explanation: "Arve KS -2026-085" }), { invoices: [invoice({ balanceDueCents: 0 })], payments: [typed] });
  assert.equal(match.kind, "payments");
  assert.equal(match.confidence, "sure");
  assert.deepEqual(match.paymentIds, ["p1"]);
  // already linked to another line → not offered again
  const taken = core.matchLine(line({ explanation: "KS-2026-085" }), { invoices: [invoice({ balanceDueCents: 0 })], payments: [typed], takenPaymentIds: new Set(["p1"]) });
  assert.equal(taken.kind, "allocate");
  assert.equal(taken.confidence, "likely", "the invoice is paid: more money than open → a person decides");
  assert.equal(taken.creditStudentId, "s1");
});

test("matchLine: the bank line already recorded by the earlier CSV flow or the LHV run → linked, nothing new", () => {
  assert.deepEqual(core.matchLine(line({ explanation: "KS-2026-085" }), { invoices: [invoice()], bankTransactions: [{ id: "tx1", externalId: "A1" }] }), { kind: "bankTransaction", confidence: "sure", reason: "pangarida on CRM-is juba seotud", bankTransactionId: "tx1" });
  // the earlier flow without the archive code (Russian export): same day, amount and payer
  const noArchive = core.matchLine(line(), { bankTransactions: [{ id: "tx2", externalId: "", paidAt: "2026-10-07", amountCents: 15000, payerName: "Näidis Julia" }] });
  assert.equal(noArchive.bankTransactionId, "tx2");
  assert.equal(core.matchLine(line(), { bankTransactions: [{ id: "tx3", externalId: "", statementLineId: "other", paidAt: "2026-10-07", amountCents: 15000, payerName: "Näidis Julia" }] }).kind, "none");
  const legacy = core.matchLine(line(), { payments: [{ id: "p9", requestId: "lhv-A1", status: "active", amountCents: 15000 }] });
  assert.equal(legacy.kind, "payments");
  assert.deepEqual(legacy.paymentIds, ["p9"]);
});

test("matchLine: name + amount + open balance, the payer's memory and LinkPay are suggestions (likely)", () => {
  const byName = core.matchLine(line({ explanation: "oktoober" }), { invoices: [invoice()] });
  assert.equal(byName.kind, "allocate");
  assert.equal(byName.confidence, "likely");
  const memory = core.payerMemory({ bankTransactions: [{ id: "t", payerAccount: "EE000000000000000701", paidStudentIds: ["s2"] }] });
  const remembered = core.matchLine(line({ counterpartyName: "Keegi Teine", explanation: "x" }), { invoices: [invoice({ id: "inv2", studentId: "s2", payerName: "Muu" })], memory });
  assert.equal(remembered.confidence, "likely");
  assert.equal(remembered.allocations[0].invoiceId, "inv2");
  const linkpay = core.matchLine(line({ counterpartyName: "LHV", explanation: "LinkPay" }), { payments: [{ id: "lp", method: "linkpay", status: "active", amountCents: 15000, paidAt: "2026-10-05" }] });
  assert.equal(linkpay.kind, "payments");
  assert.equal(linkpay.confidence, "likely");
  const typed = core.matchLine(line({ explanation: "tunnid" }), { invoices: [invoice({ balanceDueCents: 0 })], payments: [{ id: "p2", invoiceId: "inv1", payerName: "Näidis Julia", amountCents: 15000, method: "bank", status: "active", paidAt: "2026-10-12" }] });
  assert.equal(typed.kind, "payments");
  assert.equal(typed.confidence, "likely");
});

test("matchLine: two invoices named, an overpayment, an unknown invoice number, money without an invoice", () => {
  const two = core.matchLine(line({ amountCents: 9100, explanation: "KS-2026-108 KS-2026-109" }), { invoices: [invoice({ id: "a", num: "KS-2026-108", balanceDueCents: 4900 }), invoice({ id: "b", num: "KS-2026-109", balanceDueCents: 4200 })] });
  assert.equal(two.confidence, "sure");
  assert.deepEqual(two.allocations.map((a) => [a.invoiceId, a.amountCents]), [["a", 4900], ["b", 4200]]);
  const over = core.matchLine(line({ amountCents: 20000, explanation: "KS-2026-085" }), { invoices: [invoice()] });
  assert.equal(over.confidence, "likely");
  assert.match(over.reason, /ülejääk ettemaksuks/);
  // an invoice number the CRM does not have: the payer's own open invoice is still offered (a person confirms), the reason
  // tells why the number did not decide; nothing of the payer → left for a person
  const unknown = core.matchLine(line({ explanation: "KS-2026-999" }), { invoices: [invoice()] });
  assert.equal(unknown.confidence, "likely");
  assert.match(unknown.reason, /CRM-is ei ole/);
  const unknownAlone = core.matchLine(line({ explanation: "KS-2026-999" }), { invoices: [invoice({ payerName: "Muu Maksja", studentName: "Muu" })] });
  assert.equal(unknownAlone.kind, "none");
  assert.match(unknownAlone.reason, /CRM-is ei ole/);
  assert.equal(core.matchLine(line({ counterpartyName: "EESTI TÖÖTUKASSA", explanation: "Juhendamistasu", amountCents: 88452 }), { invoices: [invoice()] }).kind, "none");
  assert.equal(core.matchLine(line({ currency: "USD" }), {}).kind, "none");
});

test("matchLine outgoing: a supplier payment from Ostuarved or a refund is linked; anything else waits for a category", () => {
  const purchaseInvoices = [{ id: "pi1", supplierName: "Näidis Rent OÜ", documentNumber: "2026/246", payments: [{ id: "pay1", date: "2026-10-06", amountCents: 80323, method: "bank" }] }];
  const out = core.matchLine(line({ direction: "D", amountCents: 80323, date: "2026-10-06", counterpartyName: "Näidis Rent OÜ", explanation: "Arve nr 2026/246" }), { purchaseInvoices });
  assert.deepEqual([out.kind, out.confidence, out.purchaseInvoiceId, out.purchasePaymentId], ["purchasePayment", "sure", "pi1", "pay1"]);
  const refund = core.matchLine(line({ direction: "D", amountCents: 2500 }), { refunds: [{ id: "r1", amountCents: 2500, method: "bank", refundedAt: "2026-10-08" }] });
  assert.equal(refund.kind, "refund");
  assert.equal(core.matchLine(line({ direction: "D", amountCents: 549, counterpartyName: "APPLE.COM/BILL" }), { purchaseInvoices }).kind, "none");
});

test("rules: the most specific active rule wins; a rule needs a condition and an account", () => {
  const rules = [
    { id: "r1", direction: "D", counterpartyName: "apple.com", account: "4320", label: "IT", active: true, createdAt: "1" },
    { id: "r2", direction: "D", counterpartyAccount: "EE000000000000000301", account: "1230", label: "Omanik", active: true, createdAt: "2" },
    { id: "r3", direction: "", explanation: "ulekanne", account: "4398", label: "Muu", active: true, createdAt: "0" },
    { id: "r4", direction: "C", counterpartyName: "töötukassa", account: "3530", label: "Toetus", active: false, createdAt: "0" },
  ];
  assert.equal(core.ruleFor(line({ direction: "D", counterpartyName: "APPLE.COM/BILL", counterpartyAccount: "" }), rules).id, "r1");
  assert.equal(core.ruleFor(line({ direction: "D", counterpartyAccount: "EE000000000000000301", explanation: "Ulekanne" }), rules).id, "r2");
  assert.equal(core.ruleFor(line({ direction: "C", counterpartyName: "EESTI TÖÖTUKASSA" }), rules), null, "an inactive rule is not used");
  assert.throws(() => core.cleanRule({ account: "4320" }), /vähemalt üks tingimus/);
  assert.throws(() => core.cleanRule({ counterpartyName: "x", account: "" }), /Vali konto/);
  assert.deepEqual(core.cleanRule({ counterpartyAccount: "ee00 0000", account: "4320", direction: "D" }).counterpartyAccount, "EE000000");
});

test("entryKeysOf: the entries that book a line's money", () => {
  assert.deepEqual(core.entryKeysOf({ paymentIds: ["p1"], creditIds: ["c1"] }), ["payment:p1", "credit:c1"]);
  assert.deepEqual(core.entryKeysOf({ purchase: { invoiceId: "i", paymentId: "p" } }), ["purchase-payment:i:p"]);
});

// Fable review 2026-11-11 Д6: a credited invoice never takes the money of a bank line
test("matchLine: a credited invoice named in the explanation → its replacement, only as a suggestion", () => {
  const old = invoice({ status: "Krediteeritud", correctionStatus: "corrected", balanceDueCents: 0, correctedBy: { invoiceId: "inv2", invoiceNum: "KS-2026-120" } });
  const replacement = invoice({ id: "inv2", num: "KS-2026-120", paymentReference: "KS-2026-120", status: "Ootel" });
  const match = core.matchLine(line({ explanation: "KS-2026-085" }), { invoices: [old, replacement] });
  assert.equal(match.kind, "allocate");
  assert.equal(match.confidence, "likely");
  assert.deepEqual(match.allocations.map((a) => [a.invoiceId, a.amountCents]), [["inv2", 15000]]);
  assert.equal(match.creditStudentId, "");
  assert.match(match.reason, /KS-2026-120/);
  assert.match(match.reason, /krediteeritud KS-2026-085/);
});

test("matchLine: a credited invoice without a replacement → left for a person, never an advance", () => {
  const credited = invoice({ status: "Krediteeritud", correctionStatus: "fully_credited", balanceDueCents: 0 });
  const match = core.matchLine(line({ explanation: "KS-2026-085" }), { invoices: [credited] });
  assert.equal(match.kind, "none");
  assert.match(match.reason, /krediteeritud arve KS-2026-085/);
  // also when the replacement was itself cancelled
  const corrected = invoice({ status: "Krediteeritud", correctionStatus: "corrected", correctedBy: { invoiceId: "inv2" } });
  const cancelled = invoice({ id: "inv2", num: "KS-2026-120", status: "Tühistatud" });
  assert.equal(core.matchLine(line({ explanation: "KS-2026-085" }), { invoices: [corrected, cancelled] }).kind, "none");
});

test("matchLine: a credited invoice is not a candidate by payer name and amount either", () => {
  // bad data from before the fix: a credited invoice back in „Ootel” with a balance
  const credited = invoice({ status: "Ootel", correctionStatus: "fully_credited", balanceDueCents: 15000 });
  assert.equal(core.invoiceBalanceCents(credited), 0);
  assert.equal(core.matchLine(line({ explanation: "tunnid" }), { invoices: [credited] }).kind, "none");
});

test("matchLine: a partially credited invoice is still an open invoice", () => {
  const partial = invoice({ status: "Ootel", correctionStatus: "partially_credited", balanceDueCents: 15000 });
  const match = core.matchLine(line({ explanation: "KS-2026-085" }), { invoices: [partial] });
  assert.equal(match.kind, "allocate");
  assert.equal(match.confidence, "sure");
});

// read-only audit 2026-12-20 (invented fixtures): paid company invoices stuck in „Ootab panka” because the matcher stopped
// too early or did not add payments up
const typedPayment = (over = {}) => ({ id: "p1", invoiceId: "inv1", invoiceNum: "KS-2026-085", payerName: "Julia Näidis", amountCents: 15000, method: "bank", status: "active", paidAt: "2026-10-08", ...over });

test("matchLine: a cancelled invoice's number in the explanation → the payer's own typed payment, not „unknown invoice”", () => {
  const cancelled = invoice({ id: "old", num: "KS-2099-005", status: "Tühistatud", balanceDueCents: 0 });
  const current = invoice({ id: "inv1", num: "KS-2099-006", balanceDueCents: 0 });
  const match = core.matchLine(line({ explanation: "märts KS-2099-005" }), { invoices: [cancelled, current], payments: [typedPayment({ invoiceNum: "KS-2099-006" })] });
  assert.equal(match.kind, "payments");
  assert.equal(match.confidence, "likely");
  assert.deepEqual(match.paymentIds, ["p1"]);
  assert.match(match.reason, /tühistatud arve KS-2099-005/);
  // nothing of the payer: still left for a person, with the reason
  const alone = core.matchLine(line({ explanation: "KS-2099-005" }), { invoices: [cancelled] });
  assert.equal(alone.kind, "none");
  assert.match(alone.reason, /tühistatud arve KS-2099-005/);
});

test("matchLine: the number of an already paid invoice → the payer's payment typed on the new invoice before an advance", () => {
  const paid = invoice({ id: "inv0", num: "KS-2026-020", balanceDueCents: 0 });
  const fresh = invoice({ id: "inv1", num: "KS-2026-085", balanceDueCents: 0 });
  const match = core.matchLine(line({ explanation: "KS-2026-020" }), { invoices: [paid, fresh], payments: [typedPayment()] });
  assert.equal(match.kind, "payments");
  assert.deepEqual(match.paymentIds, ["p1"]);
  assert.match(match.reason, /KS-2026-020 on juba makstud/);
  // no own payment → the advance suggestion as before
  const advance = core.matchLine(line({ explanation: "KS-2026-020" }), { invoices: [paid, fresh] });
  assert.equal(advance.kind, "allocate");
  assert.equal(advance.creditStudentId, "s1");
});

test("matchLine: 2–5 typed payments of one payer add up to one bank line", () => {
  const payments = [
    typedPayment({ id: "a", invoiceId: "i1", invoiceNum: "KS-2099-001", amountCents: 8200, paidAt: "2026-10-07" }),
    typedPayment({ id: "b", invoiceId: "i2", invoiceNum: "KS-2099-002", amountCents: 4100, paidAt: "2026-10-09" }),
    typedPayment({ id: "c", invoiceId: "i3", invoiceNum: "KS-2099-003", amountCents: 7000, paidAt: "2026-10-09", payerName: "Keegi Teine" }),
  ];
  const match = core.matchLine(line({ amountCents: 12300, explanation: "oktoober" }), { payments });
  assert.equal(match.kind, "payments");
  assert.equal(match.confidence, "likely");
  assert.deepEqual([...match.paymentIds].sort(), ["a", "b"]);
  assert.match(match.reason, /2 käsitsi sisestatud makset/);
  // three of the payer's payments (5 000 × 3)
  const three = ["x", "y", "z"].map((id) => typedPayment({ id, invoiceId: id, amountCents: 5000 }));
  assert.deepEqual([...core.matchLine(line({ amountCents: 15000 }), { payments: three }).paymentIds].sort(), ["x", "y", "z"]);
  // two different combinations give the same sum → none, the accountant chooses in the dialog
  const twoWays = [4000, 6000, 3000, 7000].map((cents, i) => typedPayment({ id: `w${i}`, invoiceId: `w${i}`, amountCents: cents }));
  const ambiguous = core.matchLine(line({ amountCents: 10000 }), { payments: twoWays });
  assert.equal(ambiguous.kind, "none");
  assert.match(ambiguous.reason, /mitu sobivat/);
  // a payment already linked elsewhere is not part of a sum
  assert.equal(core.matchLine(line({ amountCents: 12300 }), { payments, takenPaymentIds: new Set(["b"]) }).kind, "none");
});

test("matchLine: a typed payment is offered only close to the bank date (7 days before … 10 days after)", () => {
  const at = (paidAt) => core.matchLine(line({ date: "2099-05-20" }), { payments: [typedPayment({ paidAt })] }).kind;
  assert.equal(at("2099-05-20"), "payments");
  assert.equal(at("2099-05-30"), "payments", "typed 10 days after the money");
  assert.equal(at("2099-05-13"), "payments", "typed 7 days before");
  assert.equal(at("2099-05-31"), "none", "11 days after: another month's payment");
  assert.equal(at("2099-06-24"), "none", "five weeks later: another month");
  assert.equal(at("2099-05-12"), "none", "8 days before");
});

test("payer names: one CRM word is enough when it is one of the bank name's words; the child's name in the explanation", () => {
  assert.equal(core.payerNameMatches("ELE NÄIDE", "Ele"), true);
  assert.equal(core.payerNameMatches("NÄIDIS JULIA", "Julia Näidis"), true);
  assert.equal(core.payerNameMatches("JULIA NÄIDIS", "Julia Teine"), false, "one common word of two is not the same person");
  assert.equal(core.payerNameMatches("JULIA NÄIDIS", "Jo"), false, "too short");
  assert.equal(core.payerNameMatches("", "Julia"), false);
  const oneWord = core.matchLine(line({ counterpartyName: "ELE NÄIDE", amountCents: 13700 }), { payments: [typedPayment({ payerName: "Ele", amountCents: 13700 })] });
  assert.equal(oneWord.kind, "payments");
  // the parent pays under their own name and writes the child's name; the payment carries the child's name
  const child = core.matchLine(line({ counterpartyName: "JAAN NÄIDE", explanation: "Mari Test", amountCents: 8200 }), { payments: [typedPayment({ payerName: "", studentName: "Mari Test", amountCents: 8200 })] });
  assert.equal(child.kind, "payments");
});

test("matchLine: a payment of an FIE invoice is never offered for a company bank line", () => {
  const fie = invoice({ id: "f1", issuer: "fie", num: "FIE-2026-001" });
  const match = core.matchLine(line(), { invoices: [fie], payments: [typedPayment({ invoiceId: "f1" })] });
  assert.equal(match.kind, "none");
});

// audit 2026-12-25 (invented fixtures): a parent pays one transfer per child for two invoices (Estonian + English), the
// explanation has the child's initial + surname and the subjects, no invoice numbers
const PARENT = { counterpartyName: "VANEM NÄIDIS", counterpartyAccount: "EE000000000000000777", date: "2099-12-10", amountCents: 10800, explanation: "A Näidis inglise ja eesti keel, dets", archiveId: "M1", transactionRef: "m1" };
const kid = (over = {}) => invoice({ id: "e1", num: "KS-2099-101", studentId: "kidA", studentName: "Anna Näidis", subject: "Eesti keel", payerName: "", parentName: "", amountCents: 6000, balanceDueCents: 6000, date: "2099-12-01", ...over });
const kidInvoices = () => [
  kid(),
  kid({ id: "g1", num: "KS-2099-102", subject: "Inglise keel", amountCents: 4800, balanceDueCents: 4800 }),
];
const siblingInvoices = () => [
  kid({ id: "e2", num: "KS-2099-103", studentId: "kidM", studentName: "Mark Näidis" }),
  kid({ id: "g2", num: "KS-2099-104", studentId: "kidM", studentName: "Mark Näidis", subject: "Inglise keel", amountCents: 4800, balanceDueCents: 4800 }),
];
const parentMemory = (studentIds) => core.payerMemory({ bankTransactions: [{ id: "old", payerAccount: PARENT.counterpartyAccount, payerName: "Muu Nimi", paidStudentIds: studentIds }] });

test("mentionOf: first name + surname 3, initial + surname 2, one name word 1; the subject in Estonian, English or Russian", () => {
  assert.deepEqual(core.mentionOf("Anna Näidis eesti keel", { studentName: "Anna Näidis", subject: "Eesti keel" }), { name: 3, subject: 1 });
  assert.deepEqual(core.mentionOf("A Näidis inglise", { studentName: "Anna Näidis", subject: "Eesti keel" }), { name: 2, subject: 0 });
  assert.deepEqual(core.mentionOf("NÄIDIS english dec", { studentName: "Anna Näidis", subject: "Inglise keel" }), { name: 1, subject: 1 });
  assert.deepEqual(core.mentionOf("за английский", { studentName: "Anna Näidis", subject: "Inglise keel" }), { name: 0, subject: 1 });
  assert.deepEqual(core.mentionOf("õppematerjalid", { studentName: "Anna Näidis", subject: "Matemaatika" }), { name: 0, subject: 0 });
  assert.deepEqual(core.mentionOf("M Näidis", { studentName: "Anna Näidis" }), { name: 1, subject: 0 }, "another initial is only the surname");
});

test("sumCombinations: every 1–4 item combination of the exact sum, bounded", () => {
  const items = [6000, 4800, 3000, 3000, 1800].map((cents, i) => ({ id: `i${i}`, cents }));
  const { combos, overflow } = core.sumCombinations(items, (x) => x.cents, 10800);
  assert.equal(overflow, false);
  assert.deepEqual(combos.map((c) => c.map((x) => x.id).sort().join("+")).sort(), ["i0+i1", "i0+i2+i4", "i0+i3+i4", "i1+i2+i3"].sort());
  assert.deepEqual(core.sumCombinations(items, (x) => x.cents, 10800, { min: 1, max: 2 }).combos.map((c) => c.length), [2]);
  const many = Array.from({ length: 14 }, (_, i) => ({ id: `m${i}`, cents: 1000 }));
  assert.equal(core.sumCombinations(many, (x) => x.cents, 3000, { limit: 10 }).overflow, true);
});

test("payerStudentIds: the payer's account or name in the memory, the invoice's payer / parent, initial + surname in the explanation", () => {
  assert.deepEqual([...core.payerStudentIds(line(PARENT), { memory: parentMemory(["kidA"]), invoices: [] })], ["kidA"]);
  assert.deepEqual([...core.payerStudentIds(line(PARENT), { invoices: [kid({ parentName: "Vanem Näidis" })] })], ["kidA"]);
  assert.deepEqual([...core.payerStudentIds(line(PARENT), { invoices: kidInvoices() })], ["kidA"], "„A Näidis” names Anna");
  assert.deepEqual([...core.payerStudentIds(line({ ...PARENT, explanation: "dets" }), { invoices: kidInvoices() })], []);
});

test("matchLine: one transfer for a child's two open invoices (60 + 48) without numbers → one suggestion with both", () => {
  const match = core.matchLine(line(PARENT), { invoices: kidInvoices(), memory: parentMemory(["kidA"]) });
  assert.equal(match.kind, "allocate");
  assert.equal(match.confidence, "likely", "never executed without a person");
  assert.equal(match.multi, true);
  assert.equal(match.creditStudentId, "");
  assert.deepEqual(match.allocations.map((a) => [a.invoiceId, a.amountCents]), [["e1", 6000], ["g1", 4800]]);
  assert.match(match.reason, /2 avatud arvet kokku täpselt: KS-2099-101 .* \+ KS-2099-102/);
  // the parent's name on the invoices is enough without a memory; the explanation without names too
  const byParent = core.matchLine(line({ ...PARENT, explanation: "dets" }), { invoices: kidInvoices().map((inv) => ({ ...inv, parentName: "Vanem Näidis" })) });
  assert.deepEqual(byParent.allocations.map((a) => a.invoiceId), ["e1", "g1"]);
  // an unknown payer whose explanation names nobody → nothing (the accountant decides)
  assert.equal(core.matchLine(line({ ...PARENT, explanation: "dets" }), { invoices: kidInvoices() }).kind, "none");
  // an FIE invoice is never part of the sum
  const fie = kidInvoices().map((inv, i) => (i === 1 ? { ...inv, issuer: "fie" } : inv));
  assert.equal(core.matchLine(line(PARENT), { invoices: fie, memory: parentMemory(["kidA"]) }).kind, "none");
});

test("matchLine: two children with the same invoices → the person chooses; the initial and subjects make one clear", () => {
  const invoices = [...kidInvoices(), ...siblingInvoices()];
  const memory = parentMemory(["kidA", "kidM"]);
  const vague = core.matchLine(line({ ...PARENT, explanation: "Näidis dets" }), { invoices, memory });
  assert.equal(vague.kind, "choose");
  assert.equal(vague.confidence, "likely");
  assert.match(vague.reason, /4 sobivat kombinatsiooni/);
  assert.equal(vague.options.length, 4);
  vague.options.forEach((o) => {
    assert.equal(o.type, "invoices");
    assert.equal(o.allocations.reduce((n, a) => n + a.amountCents, 0), 10800);
    assert.match(o.label, /^Uus makse arvetele: /);
  });
  // „A Näidis inglise ja eesti keel” → Anna's two invoices (initial + surname + subject beat the surname alone)
  const clear = core.matchLine(line(PARENT), { invoices, memory });
  assert.equal(clear.kind, "allocate");
  assert.deepEqual(clear.allocations.map((a) => a.invoiceId), ["e1", "g1"]);
  assert.match(clear.reason, /nimi \/ aine selgituses/);
  // the first name written out → Mark
  const mark = core.matchLine(line({ ...PARENT, explanation: "Mark Näidis eesti+inglise" }), { invoices, memory });
  assert.deepEqual(mark.allocations.map((a) => a.invoiceId), ["e2", "g2"]);
});

test("matchLine: the invoices were closed by hand → „seo olemasolevate maksetega”, no new payment, no double counting", () => {
  const paidInvoices = kidInvoices().map((inv) => ({ ...inv, balanceDueCents: 0 }));
  // typed 20 days after the money by the admin, payer name not in the CRM: steps 2–6 do not see them
  const handPayments = [
    typedPayment({ id: "h1", invoiceId: "e1", invoiceNum: "KS-2099-101", studentId: "kidA", payerName: "", amountCents: 6000, paidAt: "2099-12-30" }),
    typedPayment({ id: "h2", invoiceId: "g1", invoiceNum: "KS-2099-102", studentId: "kidA", payerName: "", amountCents: 4800, paidAt: "2099-12-30" }),
  ];
  const ctx = { invoices: paidInvoices, payments: handPayments, memory: parentMemory(["kidA"]) };
  const match = core.matchLine(line(PARENT), ctx);
  assert.equal(match.kind, "payments");
  assert.equal(match.confidence, "likely");
  assert.equal(match.linkExisting, true);
  assert.deepEqual([...match.paymentIds].sort(), ["h1", "h2"]);
  assert.match(match.reason, /^seo olemasolevate maksetega: KS-2099-10[12]/);
  // one of them already linked to another line → no partial sum, nothing new either (both invoices are paid)
  assert.equal(core.matchLine(line(PARENT), { ...ctx, takenPaymentIds: new Set(["h2"]) }).kind, "none");
  // a payment linked to the bank, voided, in cash or typed long after the money → not offered
  for (const over of [{ bankTransactionId: "tx" }, { status: "voided" }, { method: "cash" }, { paidAt: "2100-02-15" }]) {
    const changed = [{ ...handPayments[0], ...over }, handPayments[1]];
    assert.equal(core.matchLine(line(PARENT), { ...ctx, payments: changed }).kind, "none", JSON.stringify(over));
  }
});

test("matchLine: hand-closed payments and open invoices both fit → choose, the existing payments offered first", () => {
  const handPayments = [
    typedPayment({ id: "h1", invoiceId: "e1", invoiceNum: "KS-2099-101", studentId: "kidA", payerName: "", amountCents: 6000, paidAt: "2099-12-20" }),
    typedPayment({ id: "h2", invoiceId: "g1", invoiceNum: "KS-2099-102", studentId: "kidA", payerName: "", amountCents: 4800, paidAt: "2099-12-20" }),
  ];
  const invoices = [...kidInvoices().map((inv) => ({ ...inv, balanceDueCents: 0 })), ...kidInvoices().map((inv) => ({ ...inv, id: `${inv.id}-jan`, num: `${inv.num}9`, date: "2100-01-01" }))];
  const match = core.matchLine(line({ ...PARENT, explanation: "Näidis" }), { invoices, payments: handPayments, memory: parentMemory(["kidA"]) });
  assert.equal(match.kind, "choose");
  assert.equal(match.options[0].type, "payments");
  assert.match(match.options[0].label, /^Seo olemasolevate maksetega: /);
  assert.deepEqual([...match.options[0].paymentIds].sort(), ["h1", "h2"]);
  assert.equal(match.options[1].type, "invoices");
});

test("matchLine: a number in the explanation still decides first; a single exact open invoice keeps its own step", () => {
  const numbered = core.matchLine(line({ ...PARENT, explanation: "KS-2099-101 KS-2099-102" }), { invoices: kidInvoices() });
  assert.equal(numbered.confidence, "sure");
  assert.equal(numbered.multi, undefined);
  const single = core.matchLine(line({ ...PARENT, amountCents: 4800 }), { invoices: kidInvoices(), memory: parentMemory(["kidA"]) });
  assert.equal(single.kind, "allocate");
  assert.deepEqual(single.allocations.map((a) => a.invoiceId), ["g1"]);
  assert.match(single.reason, /sama maksja on maksnud selle õpilase eest/);
});
