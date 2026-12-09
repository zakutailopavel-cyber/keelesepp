"use strict";
// „Kokkuvõte vanemale” by e-mail (owner 2026-12-09: „да”, mockup docs/review/vanema-kokkuvote-2026-12/ on PR 1639).
// Pure functions: the admin's input checked, the addresses a summary may go to (the card's parent addresses, not the
// student's, not opted out), and the e-mail itself — the admin's own text (he read and edited it), the speech chart as
// one PNG attached with a cid (Gmail / Outlook show no SVG or data: images), every number also in the text. Sent only
// when the admin presses „Saada vanemale”: there is no trigger, no schedule. Never lessons left, prices or invoices.
const core = require("./learner-email-core");

const LANGUAGES = ["et", "ru", "en", "uk"];
const MAX_TEXT = 4000;
const MAX_PNG = 300000;
const CHART_CID = "kone-kover@keelesepp";
const MONTHS = {
  et: ["jaanuar", "veebruar", "märts", "aprill", "mai", "juuni", "juuli", "august", "september", "oktoober", "november", "detsember"],
  ru: ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
  uk: ["січень", "лютий", "березень", "квітень", "травень", "червень", "липень", "серпень", "вересень", "жовтень", "листопад", "грудень"],
};
const T = {
  et: { eyebrow: "Kuu kokkuvõte", subject: (name, month) => `${name} — kuidas läks ${month}`, footer: "Küsimused — vasta lihtsalt sellele kirjale.", prefs: "Loobu neist kirjadest", open: "Ava KeeleSepp", speech: "Kuidas kõne areneb" },
  ru: { eyebrow: "Итоги месяца", subject: (name, month) => `${name} — как прошёл ${month}`, footer: "Вопросы — просто ответьте на это письмо.", prefs: "Отписаться", open: "Открыть KeeleSepp", speech: "Как растёт речь" },
  en: { eyebrow: "Monthly summary", subject: (name, month) => `${name} — how ${month} went`, footer: "Questions? Just reply to this e-mail.", prefs: "Unsubscribe", open: "Open KeeleSepp", speech: "" },
  uk: { eyebrow: "Підсумки місяця", subject: (name, month) => `${name} — як минув ${month}`, footer: "Питання — просто дайте відповідь на цей лист.", prefs: "Відписатися", open: "Відкрити KeeleSepp", speech: "" },
};

const clean = (value, max = 200) => String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const esc = (value) => String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const bad = (message) => Object.assign(new Error(message), { status: 400 });

function monthName(month, language) {
  const m = Number(String(month).slice(5, 7)) - 1;
  return `${(MONTHS[language] || MONTHS.et)[m] || ""} ${String(month).slice(0, 4)}`.trim();
}

/** the admin's request → a clean object, or throws (status 400) */
function checkInput(body = {}) {
  const studentId = clean(body.studentId, 200);
  const month = clean(body.month, 7);
  const language = clean(body.language, 2);
  const text = String(body.text ?? "").replace(/\r\n/g, "\n").trim();
  if (!studentId || studentId.includes("/")) throw bad("Õpilane puudub.");
  if (!/^\d{4}-\d{2}$/.test(month)) throw bad("Kuu puudub.");
  if (!LANGUAGES.includes(language)) throw bad("Tundmatu keel.");
  if (!text || text.length > MAX_TEXT) throw bad("Kirja tekst on tühi või liiga pikk.");
  const to = [...new Set((Array.isArray(body.to) ? body.to : []).map(core.normEmail).filter(core.validEmail))].slice(0, 5);
  if (!to.length) throw bad("Vali vähemalt üks vanema aadress.");
  let chart = null;
  if (body.chartPng) {
    const buffer = Buffer.from(String(body.chartPng).replace(/^data:image\/png;base64,/, ""), "base64");
    const png = buffer.length > 8 && buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
    if (!png || buffer.length > MAX_PNG) throw bad("Graafiku pilt ei sobi (PNG, kuni 300 kB).");
    chart = buffer;
  }
  const chartAlt = clean(body.chartAlt, 600);
  const speech = body.speech && typeof body.speech === "object" && !Array.isArray(body.speech) ? body.speech : null;
  const changes = (Array.isArray(body.changes) ? body.changes : []).filter((c) => clean(c?.text, 240)).slice(0, 3)
    .map((c) => ({ key: clean(c.key, 10), dir: ["up", "same", "down"].includes(c.dir) ? c.dir : "same", text: clean(c.text, 240) }));
  return { studentId, month, language, text, to, chart, chartAlt, speech, changes, again: body.again === true };
}

/** a stored speech snapshot reduced to its known keys and plain numbers (the same contract as firestore.rules) */
function cleanSpeech(speech) {
  if (!speech || typeof speech !== "object") return null;
  const num = (v) => (Number.isFinite(Number(v)) ? Math.round(Number(v) * 100) / 100 : null);
  if (speech.thin === true) return { v: 1, month: clean(speech.month, 7), thin: true, lessons: num(speech.lessons) || 0 };
  const months = (Array.isArray(speech.months) ? speech.months : []).slice(-6)
    .filter((p) => /^\d{4}-\d{2}$/.test(String(p?.m)) && num(p?.score) !== null)
    .map((p) => ({ m: String(p.m), label: clean(p.label, 4), score: num(p.score), lessons: num(p.lessons) || 0, len: num(p.len), err: num(p.err), voc: num(p.voc) }));
  if (!months.length) return null;
  return { v: 1, month: clean(speech.month, 7), thin: false, now: clean(speech.now, 4), target: ["A2", "B1", "B2"].includes(speech.target) ? speech.target : null, months };
}

/** the card's PARENT addresses (card fields, contacts, linked parent accounts) with their opt-out; never the student's */
function parentRecipients(student, accounts = new Map(), prefs = new Map()) {
  return core.cardRecipients(student, accounts).filter((r) => r.audience === "parent")
    .map((r) => ({ email: r.email, optOut: prefs.get(r.email)?.optOut === true }));
}

/** the e-mail for one parent address → { subject, text, html, headers, attachments } */
function composeParentReport({ studentName = "", month, language = "ru", text, chart = null, chartAlt = "", prefsUrl = "", oneClickUrl = "", cabinetUrl = "" }) {
  const t = T[language] || T.ru;
  const monthText = monthName(month, language);
  const first = clean(studentName, 80).split(" ")[0] || "";
  const subject = `${t.subject(first, monthText.split(" ")[0])} · KeeleSepp`.slice(0, 200);
  const paragraphs = String(text).split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const body = paragraphs.map((p, index) => {
    const line = index ? "border-top:1px solid #e2e8f0" : "";
    const lines = p.split("\n");
    // the speech part: its heading as a blue label, the lead, then the chart picture
    if (chart && t.speech && lines[0].trim() === t.speech) {
      const [, lead = "", ...rest] = lines;
      return `<div style="padding:14px 0;${line}"><div style="color:#1d4ed8;font-size:12px;font-weight:800;letter-spacing:.06em;text-transform:uppercase">${esc(t.speech)}</div>
<p style="margin:6px 0 10px">${esc(lead)}</p><img src="cid:${CHART_CID}" width="340" alt="${esc(chartAlt)}" style="display:block;width:100%;max-width:340px;height:auto;border:0">
${rest.length ? `<p style="margin:10px 0 0;white-space:pre-line">${esc(rest.join("\n"))}</p>` : ""}</div>`;
    }
    return `<p style="margin:0;padding:12px 0;${line};white-space:pre-line">${esc(p)}</p>`;
  }).join("\n");
  const html = `<div style="background:#f1f5f9;padding:16px 0"><div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;font-family:Arial,Helvetica,sans-serif;color:#0f172a;line-height:1.5;font-size:15px">
<div style="background:#0f172a;color:#ffffff;padding:16px 20px"><div style="font-size:18px;font-weight:800">KeeleSepp</div><div style="font-size:13px;color:#cbd5e1">${esc(t.eyebrow)} · ${esc(monthText)}</div></div>
<div style="padding:4px 20px 8px">${body}</div>
${cabinetUrl ? `<div style="padding:4px 20px 16px"><a href="${esc(cabinetUrl)}" style="display:inline-block;background:#2563eb;color:#ffffff;text-decoration:none;padding:10px 16px;border-radius:8px;font-weight:700">${esc(t.open)}</a></div>` : ""}
<div style="padding:14px 20px;border-top:1px solid #e2e8f0;font-size:12px;color:#64748b"><b style="color:#0f172a">KeeleSepp</b> · E&amp;P Koolitus OÜ · info@epkoolitus.ee<br>${esc(t.footer)}${prefsUrl ? ` <a href="${esc(prefsUrl)}" style="color:#1d4ed8;text-decoration:none">${esc(t.prefs)}</a>` : ""}</div>
</div></div>`;
  const plain = [String(text).trim(), "", ...(cabinetUrl ? [`${t.open}: ${cabinetUrl}`, ""] : []), "KeeleSepp · info@epkoolitus.ee", t.footer, ...(prefsUrl ? [`${t.prefs}: ${prefsUrl}`] : [])].join("\n");
  const headers = oneClickUrl ? { "List-Unsubscribe": `<${oneClickUrl}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } : undefined;
  const attachments = chart ? [{ filename: "kone-areng.png", contentType: "image/png", content: chart, cid: CHART_CID }] : [];
  return { subject, text: plain, html, ...(headers ? { headers } : {}), attachments };
}

/** an e-mail of this month already went to one of these addresses (the admin is asked before sending again) */
function earlierSend(reports = [], { month, to }) {
  return reports.filter((r) => r?.channel === "email" && r.month === month && (Array.isArray(r.to) ? r.to : []).some((email) => to.includes(email)))
    .sort((a, b) => String(b.sentAt).localeCompare(String(a.sentAt)))[0] || null;
}

module.exports = { LANGUAGES, MAX_PNG, CHART_CID, checkInput, cleanSpeech, parentRecipients, composeParentReport, earlierSend, monthName };
