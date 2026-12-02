"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  dueDayFor, defaultDueFor, dueRuleFor, nextDueDate, dueDayOfDate, reminderFromDay, inPreDueWindow,
} = require("./due-day-core");
const { buildInvoicePdf, paymentTermText } = require("./invoice-document");

test("due day: the 10th until December 2026, the 5th from January 2027 (owner 2026-12-02)", () => {
  assert.equal(dueDayFor("2026-11"), 10);
  assert.equal(dueDayFor("2026-12"), 10);
  assert.equal(dueDayFor("2026-12-31"), 10);
  assert.equal(dueDayFor("2027-01"), 5);
  assert.equal(dueDayFor("2031-09"), 5);
  assert.equal(defaultDueFor("2026-12"), "2026-12-10");
  assert.equal(defaultDueFor("2027-01"), "2027-01-05");
  assert.equal(dueRuleFor("2026-12-10"), "monthly_10");
  assert.equal(dueRuleFor("2027-01-05"), "monthly_5");
});

test("next due date from a day: this month's due day, or next month's once it has passed", () => {
  assert.equal(nextDueDate("2026-12-02"), "2026-12-10");
  assert.equal(nextDueDate("2026-12-10"), "2026-12-10");
  assert.equal(nextDueDate("2026-12-11"), "2027-01-05");
  assert.equal(nextDueDate("2027-01-05"), "2027-01-05");
  assert.equal(nextDueDate("2027-01-06"), "2027-02-05");
  assert.equal(nextDueDate("2027-12-20"), "2028-01-05");
});

test("the invoice's own due day is used in texts", () => {
  assert.equal(dueDayOfDate("2027-01-05"), 5);
  assert.equal(dueDayOfDate("2026-12-10"), 10);
  assert.equal(dueDayOfDate("2027-01-20"), 20);
  assert.equal(dueDayOfDate(""), 10);
  assert.equal(dueDayOfDate(undefined, 7), 7);
});

test("pre-due reminder: from the 1st to the 10th for a 10th due date (unchanged)", () => {
  const invoice = { due: "2026-12-10", due10ReminderMonth: "" };
  assert.equal(reminderFromDay("2026-12"), 1);
  assert.equal(inPreDueWindow(invoice, "2026-12-01"), true);
  assert.equal(inPreDueWindow(invoice, "2026-12-10"), true);
  assert.equal(inPreDueWindow(invoice, "2026-12-11"), false);
  assert.equal(inPreDueWindow({ ...invoice, due10ReminderMonth: "2026-12" }, "2026-12-02"), false);
  assert.equal(inPreDueWindow({ due: "2026-12-15" }, "2026-12-02"), false);
  assert.equal(inPreDueWindow(invoice, "2026-11-30"), false);
});

test("pre-due reminder: from the 3rd to the 5th for a 5th due date", () => {
  const invoice = { due: "2027-01-05", due10ReminderMonth: "" };
  assert.equal(reminderFromDay("2027-01"), 3);
  assert.equal(inPreDueWindow(invoice, "2027-01-01"), false);
  assert.equal(inPreDueWindow(invoice, "2027-01-02"), false);
  assert.equal(inPreDueWindow(invoice, "2027-01-03"), true);
  assert.equal(inPreDueWindow(invoice, "2027-01-05"), true);
  assert.equal(inPreDueWindow(invoice, "2027-01-06"), false);
  assert.equal(inPreDueWindow({ ...invoice, due10ReminderMonth: "2027-01" }, "2027-01-04"), false);
  // an invoice made with a 10th due date in January is not a standard one: no pre-due reminder
  assert.equal(inPreDueWindow({ due: "2027-01-10" }, "2027-01-04"), false);
});

test("PDF payment term reads the invoice's own due day", async () => {
  assert.equal(paymentTermText({ due: "2027-01-05" }, { paymentDueDay: 10 }), "Maksetingimus: tasumine kuni 5. kuupäevani");
  assert.equal(paymentTermText({ due: "2026-12-10" }, { paymentDueDay: 10 }), "Maksetingimus: tasumine kuni 10. kuupäevani");
  assert.equal(paymentTermText({ dueDate: "2027-02-05" }, {}), "Maksetingimus: tasumine kuni 5. kuupäevani");
  assert.equal(paymentTermText({}, {}), "Maksetingimus: tasumine kuni 10. kuupäevani");
  const pdf = await buildInvoicePdf({
    invoice: { num: "KS-2027-001", date: "2026-12-24", due: "2027-01-05", payerName: "Test Pere", amount: 50, lines: [{ description: "Keeletund", date: "2027-01-07", amount: 50 }] },
    paymentDetails: { company: "Test OÜ", iban: "EE000000000000000000", bank: "Test Pank", paymentDueDay: 10 },
  });
  assert.equal(pdf.subarray(0, 5).toString("ascii"), "%PDF-");
});
