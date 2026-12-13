"use strict";

// Payment reminder e-mail in two languages (owner 2026-12-10: „да, сделай на двух языках”): one letter, the Estonian
// block first, then the Russian one; table labels and the closing line carry both languages. Used by
// composeInvoiceEmail (index.js) for type "reminder" and "due10" only — the invoice letter itself stays Estonian.
// The intro depends on the due date against today's Tallinn date: due today / due later / overdue.

const ET_MONTHS = ["jaanuar", "veebruar", "märts", "aprill", "mai", "juuni", "juuli", "august", "september", "oktoober", "november", "detsember"];
// Russian month names in the genitive („10 декабря”)
const RU_MONTHS_GEN = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, ch => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "\"": "&quot;",
    "'": "&#39;",
  }[ch]));
}

function isoParts(isoDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(isoDate || ""));
  if (!match) return null;
  return { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
}

// „10. detsember” / „10 декабря”
function etDayMonth(isoDate) {
  const p = isoParts(isoDate);
  return p ? `${p.day}. ${ET_MONTHS[p.month - 1]}` : "";
}

function ruDayMonth(isoDate) {
  const p = isoParts(isoDate);
  return p ? `${p.day} ${RU_MONTHS_GEN[p.month - 1]}` : "";
}

// "today" | "before" | "after" — the due date against today's date (both YYYY-MM-DD, Tallinn)
function reminderTiming(due, today) {
  const d = String(due || "").slice(0, 10);
  const t = String(today || "").slice(0, 10);
  if (!isoParts(d) || !isoParts(t)) return "after";
  if (d === t) return "today";
  return d > t ? "before" : "after";
}

function reminderIntro(due, today) {
  const timing = reminderTiming(due, today);
  if (timing === "today") {
    return {
      timing,
      et: `Tuletame sõbralikult meelde, et arve tasumise tähtaeg on täna, ${etDayMonth(due)}.`,
      ru: `Дружески напоминаем, что сегодня, ${ruDayMonth(due)}, срок оплаты счёта.`,
    };
  }
  if (timing === "before") {
    return {
      timing,
      et: `Tuletame sõbralikult meelde, et arve tasumise tähtaeg on ${etDayMonth(due)}.`,
      ru: `Дружески напоминаем, что срок оплаты счёта — ${ruDayMonth(due)}.`,
    };
  }
  return {
    timing,
    et: "Tuletame meelde, et arve on veel tasumata.",
    ru: "Напоминаем, что счёт ещё не оплачен.",
  };
}

const LABELS = Object.freeze({
  invoice: "Arve / Счёт",
  previousNumber: "Eelmine arvenumber / Предыдущий номер счёта",
  parent: "Lapsevanem / Родитель",
  student: "Õpilane / Ученик",
  desc: "Kirjeldus / Описание",
  credited: "Parandused / Корректировки",
  amount: "Tasuda / К оплате",
  due: "Tähtaeg / Срок",
  reference: "Makse selgitus / Пояснение к платежу",
  payee: "Saaja / Получатель",
  bank: "Pank / Банк",
});

const CLOSING = "Kui makse on juba tehtud, võib seda kirja ignoreerida. / Если вы уже оплатили, просто не обращайте внимания на это письмо.";
const THANKS = "Aitäh! / Спасибо!";

function reminderSubject(num) {
  const n = String(num || "");
  return `Meeldetuletus: arve ${n} tasumine / Напоминание об оплате счёта ${n}`;
}

// input: invoice number, party (parent/student) + name, description, credited and payable amount (already formatted),
// due (ISO) + dueText (dd.mm.yyyy), payment reference, payee {company, iban, bank, swift}, payUrl ("" for FIE),
// today (ISO, Tallinn), appBaseUrl
function composeReminderEmail(input = {}) {
  const {
    num = "",
    isParent = false,
    partyName = "",
    desc = "",
    previousNumber = "",
    creditedText = "",
    amountText = "0",
    due = "",
    dueText = "",
    reference = "",
    payee = {},
    payUrl = "",
    today = "",
    appBaseUrl = "",
  } = input;
  const subject = reminderSubject(num);
  const intro = reminderIntro(due, today);
  const partyLabel = isParent ? LABELS.parent : LABELS.student;
  const rows = [
    [LABELS.invoice, num],
    previousNumber ? [LABELS.previousNumber, previousNumber] : null,
    [partyLabel, partyName],
    [LABELS.desc, desc],
    creditedText ? [LABELS.credited, `-${creditedText} EUR`] : null,
    [LABELS.amount, `${amountText} EUR`],
    [LABELS.due, dueText],
    [LABELS.reference, reference],
  ].filter(Boolean);

  const lines = [
    "Tere!",
    "",
    intro.et,
    "",
    "Здравствуйте!",
    "",
    intro.ru,
    "",
    ...rows.map(([label, value]) => `${label}: ${value}`),
    "",
    `${LABELS.payee}: ${payee.company || ""}`,
    `IBAN: ${payee.iban || ""}`,
    payee.bank ? `${LABELS.bank}: ${payee.bank}` : "",
    payee.swift ? `SWIFT: ${payee.swift}` : "",
    "",
    ...(payUrl ? [`Maksa kaardi või pangalingiga / Оплатить картой или через банк: ${payUrl}`, ""] : []),
    CLOSING,
    THANKS,
    "KeeleSepp",
  ].filter((line, i, all) => line !== "" || all[i - 1] !== "");

  const cell = "padding:8px;border:1px solid #e5e7eb";
  const tableRows = rows
    .map(([label, value]) => `<tr><td style="${cell};font-weight:700">${escapeHtml(label)}</td><td style="${cell}">${escapeHtml(value)}</td></tr>`)
    .join("\n        ");
  const html = `
    <div style="font-family:Arial,Helvetica,sans-serif;color:#1C2B3A;line-height:1.5;max-width:640px">
      <h2 style="margin:0 0 12px;color:#1C2B3A">${escapeHtml(subject)}</h2>
      <div lang="et">
        <p style="margin:0 0 4px">Tere!</p>
        <p style="margin:0 0 12px">${escapeHtml(intro.et)}</p>
      </div>
      <div lang="ru">
        <p style="margin:0 0 4px">Здравствуйте!</p>
        <p style="margin:0 0 12px">${escapeHtml(intro.ru)}</p>
      </div>
      <table style="border-collapse:collapse;width:100%;margin:16px 0;background:#fff">
        ${tableRows}
      </table>
      ${payUrl ? `<p style="margin:0 0 16px"><a href="${escapeHtml(payUrl)}" style="display:inline-block;padding:12px 22px;background:#0f766e;color:#fff;border-radius:10px;text-decoration:none;font-weight:700">Maksa arve / Оплатить счёт</a> <span style="color:#667085">kaardi või pangalingiga / картой или через банк</span></p>` : ""}
      <div style="padding:14px 16px;background:#F9F8F6;border:1px solid #e5e7eb;border-radius:10px">
        <strong>${escapeHtml(payee.company || "")}</strong><br>
        IBAN: ${escapeHtml(payee.iban || "")}${payee.bank ? `<br>
        ${escapeHtml(payee.bank)} · SWIFT: ${escapeHtml(payee.swift || "")}` : ""}
      </div>
      ${appBaseUrl ? `<p style="margin-top:18px"><a href="${escapeHtml(appBaseUrl)}" style="display:inline-block;background:#2F5D50;color:#fff;text-decoration:none;padding:10px 14px;border-radius:8px;font-weight:700">Ava KeeleSepp kabinet / Открыть кабинет KeeleSepp</a></p>` : ""}
      <p style="font-size:12px;color:#64748b">${escapeHtml(CLOSING)}<br>${escapeHtml(THANKS)}</p>
    </div>`;
  return { subject, html, text: lines.join("\n") };
}

module.exports = {
  ET_MONTHS,
  RU_MONTHS_GEN,
  etDayMonth,
  ruDayMonth,
  reminderTiming,
  reminderIntro,
  reminderSubject,
  composeReminderEmail,
};
