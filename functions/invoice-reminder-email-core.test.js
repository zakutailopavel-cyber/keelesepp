"use strict";

// Bilingual payment reminders (owner 2026-12-10). composeInvoiceEmail is run straight from index.js source in a
// sandbox, so the tests cover the real wiring: reminders are ET + RU, the invoice letter itself stays as it was.

const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const crypto = require("crypto");
const core = require("./invoice-reminder-email-core");

const SOURCE = fs.readFileSync(path.join(__dirname, "index.js"), "utf8");
function sourceOf(name) {
  const start = SOURCE.indexOf(`\nfunction ${name}(`);
  assert.ok(start >= 0, `function ${name} not found in index.js`);
  return SOURCE.slice(start, SOURCE.indexOf("\n}\n", start) + 3);
}

function composer(today) {
  const ctx = {
    APP_TIME_ZONE: "Europe/Tallinn",
    APP_BASE_URL: "https://crm.example.test/",
    PAYMENT_DETAILS: { company: "Kool OÜ", iban: "EE00 TEST", bank: "Pank", swift: "SWFT" },
    issuerCore: require("./invoice-issuer-core"),
    dueDayCore: require("./due-day-core"),
    invoiceReminderEmail: core,
    invoiceDueDate: () => "2026-12-10",
    localDate: () => today,
  };
  vm.createContext(ctx);
  vm.runInContext(["escapeHtml", "money", "formatEtDate", "invoiceIsParentTarget", "invoicePartyLabel", "invoicePayee", "composeInvoiceEmail"].map(sourceOf).join("\n"), ctx);
  return ctx.composeInvoiceEmail;
}

const INVOICE = { num: "2026-0001", studentName: "Mari Tamm", desc: "Keeletunnid", amount: 100, due: "2026-12-10", paymentReference: "REF1" };
const PAY = "https://pay.example.test/x";

test("month names: Estonian and Russian genitive", () => {
  assert.equal(core.etDayMonth("2026-12-10"), "10. detsember");
  assert.equal(core.ruDayMonth("2026-12-10"), "10 декабря");
  assert.equal(core.ruDayMonth("2027-03-05"), "5 марта");
  assert.equal(core.RU_MONTHS_GEN.length, 12);
});

test("timing against today's Tallinn date", () => {
  assert.equal(core.reminderTiming("2026-12-10", "2026-12-10"), "today");
  assert.equal(core.reminderTiming("2026-12-10", "2026-12-05"), "before");
  assert.equal(core.reminderTiming("2026-12-10", "2026-12-11"), "after");
});

test("due today: both languages, today's wording", () => {
  const mail = composer("2026-12-10")(INVOICE, null, "due10", PAY);
  assert.equal(mail.subject, "Meeldetuletus: arve 2026-0001 tasumine / Напоминание об оплате счёта 2026-0001");
  for (const body of [mail.text, mail.html]) {
    assert.ok(body.includes("Tuletame sõbralikult meelde, et arve tasumise tähtaeg on täna, 10. detsember."));
    assert.ok(body.includes("Дружески напоминаем, что сегодня, 10 декабря, срок оплаты счёта."));
  }
  assert.ok(mail.text.indexOf("Tuletame") < mail.text.indexOf("Дружески"), "Estonian block comes first");
  assert.ok(mail.html.indexOf("Tuletame") < mail.html.indexOf("Дружески"), "Estonian block comes first in HTML");
});

test("due10 before the due date", () => {
  const mail = composer("2026-12-05")(INVOICE, null, "due10", PAY);
  assert.ok(mail.text.includes("Tuletame sõbralikult meelde, et arve tasumise tähtaeg on 10. detsember."));
  assert.ok(mail.text.includes("Дружески напоминаем, что срок оплаты счёта — 10 декабря."));
});

test("overdue reminder", () => {
  const mail = composer("2026-12-15")(INVOICE, null, "reminder", PAY);
  assert.ok(mail.text.includes("Tuletame meelde, et arve on veel tasumata."));
  assert.ok(mail.text.includes("Напоминаем, что счёт ещё не оплачен."));
  assert.ok(!mail.text.includes("sõbralikult"));
});

test("table labels and closing line are bilingual (text and HTML)", () => {
  const mail = composer("2026-12-15")({ ...INVOICE, balanceDue: 60 }, null, "reminder", PAY);
  for (const label of ["Arve / Счёт", "Tasuda / К оплате", "Tähtaeg / Срок", "Makse selgitus / Пояснение к платежу", "Õpilane / Ученик"]) {
    assert.ok(mail.text.includes(`${label}:`), `text has ${label}`);
    assert.ok(mail.html.includes(`>${label}<`), `html has ${label}`);
  }
  assert.ok(mail.text.includes("Tasuda / К оплате: 60 EUR"));
  assert.ok(mail.text.includes("Kui makse on juba tehtud, võib seda kirja ignoreerida. / Если вы уже оплатили, просто не обращайте внимания на это письмо.\nAitäh! / Спасибо!"));
  assert.ok(mail.html.includes("Aitäh! / Спасибо!"));
  assert.ok(!/\n\n\n/.test(mail.text), "no double blank lines");
});

test("parent invoice shows Lapsevanem / Родитель", () => {
  const mail = composer("2026-12-15")({ ...INVOICE, studentName: "", invoiceTargetType: "parent", parentName: "Jaan Kask" }, null, "reminder", PAY);
  assert.ok(mail.text.includes("Lapsevanem / Родитель: Jaan Kask"));
});

test("FIE reminder: FIE payee, no card link, as before", () => {
  const fie = { ...INVOICE, issuer: "fie", issuerDetails: { name: "Jaan Kask FIE", iban: "EE123456789012345678" } };
  const mail = composer("2026-12-15")(fie, null, "reminder", PAY);
  assert.ok(mail.text.includes("Saaja / Получатель: Jaan Kask FIE"));
  assert.ok(!mail.text.includes(PAY));
  assert.ok(!mail.html.includes(PAY));
  assert.ok(!mail.text.includes("Kool OÜ"));
});

test("invoice letter (type invoice) is unchanged", () => {
  const mail = composer("2026-12-15")(INVOICE, null, "invoice", PAY);
  assert.equal(mail.subject, "arve 2026-0001 - KeeleSepp");
  assert.equal(mail.text, "Tere!\n\nSaadame Teile KeeleSepp arve.\n\nArve: 2026-0001\n\nÕpilane: Mari Tamm\nKirjeldus: Keeletunnid\n\nSumma: 100 EUR\nTähtaeg: 10.12.2026\nMakse selgitus: REF1\n\nSaaja: Kool OÜ\nIBAN: EE00 TEST\nPank: Pank\nSWIFT: SWFT\n\nMaksa kaardi või pangalingiga: https://pay.example.test/x\n\nAitäh!\nKeeleSepp");
  // HTML fingerprint taken from origin/main 7c73dd6 before this change
  assert.equal(crypto.createHash("sha256").update(mail.html).digest("hex"), "6e9667a54b4e812a4975bfb2d17fe67a5bc07dff155dbef1cf2693013fa065ef");
  assert.ok(!mail.text.includes("Здравствуйте"));
});
