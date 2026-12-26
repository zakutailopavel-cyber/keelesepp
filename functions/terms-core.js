"use strict";

// Versions of the public terms (tingimused.html) and who accepted which (docs/TERMS_VERSIONS.md). Pure rules: the
// version in force on a day, the version an account really accepted, the confirmation e-mail (VÕS § 55: the contract
// terms on a durable medium) and the rows staff see on the student / parent card. Firestore lives in terms-service.js.
const { versions } = require("./terms-versions.json");

const VERSIONS = versions.map(({ id, effectiveFrom, summary, sha256 }) => ({ id, effectiveFrom, summary, sha256 }));
const CURRENT = VERSIONS[VERSIONS.length - 1].id;
// registration wrote this constant until the 2026-12-27 release even after the text changed on 2026-12-22
const LEGACY_CONSTANT = "2025-08-10";
const TZ = "Europe/Tallinn";
const ID = /^\d{4}-\d{2}-\d{2}$/;

const clean = (value, max = 200) => String(value ?? "").trim().slice(0, max);
const escapeHtml = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[char]));

function tallinnDay(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-CA", { timeZone: TZ, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

function tallinnWhen(iso) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return { day: "", time: "" };
  const parts = Object.fromEntries(new Intl.DateTimeFormat("et-EE", { timeZone: TZ, day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(date).map((part) => [part.type, part.value]));
  return { day: `${parts.day}.${parts.month}.${parts.year}`, time: `${parts.hour}:${parts.minute}` };
}

const estDate = (id) => (ID.test(id || "") ? `${id.slice(8, 10)}.${id.slice(5, 7)}.${id.slice(0, 4)}` : "");

// the version in force on a „YYYY-MM-DD” day (the first one for days before it)
function versionOn(day) {
  const found = [...VERSIONS].reverse().find((item) => item.effectiveFrom <= day);
  return (found || VERSIONS[0]).id;
}

function versionById(id) {
  return VERSIONS.find((item) => item.id === id) || null;
}

// { id, derived } — what the account accepted. An old stored constant is read as the version in force that day.
function acceptedVersion(profile = {}) {
  const stored = clean(profile.termsVersion, 20);
  const at = clean(profile.termsAcceptedAt, 40);
  if (!stored && !at) return { id: "", derived: false };
  if (stored === LEGACY_CONSTANT && at) {
    const id = versionOn(tallinnDay(at));
    return { id, derived: id !== stored };
  }
  return { id: stored || versionOn(tallinnDay(at)), derived: !stored };
}

function textOf(id) {
  return versions.find((item) => item.id === id)?.text || "";
}

// one acceptance per account, version and source (registration | announcement id)
function acceptanceId(uid, version, source, announcementId = "") {
  const tail = source === "announcement" ? `a-${clean(announcementId, 100)}` : clean(source, 30);
  return `${clean(uid, 128)}__${version}__${tail}`.replace(/[^A-Za-z0-9_-]/g, "-");
}

const SOURCE_LABEL = { registration: "registreerimine", announcement: "„Nõustun” teates", trial: "proovikonto" };

function composeConfirmationEmail({ name = "", email, version, acceptedAt }) {
  const entry = versionById(version) || versionById(CURRENT);
  const { day, time } = tallinnWhen(acceptedAt);
  const from = estDate(entry.effectiveFrom);
  const text = textOf(entry.id);
  const hello = clean(name, 120) ? `Tere, ${clean(name, 120)}!` : "Tere!";
  const subject = `KeeleSepp: kinnitus — kasutustingimused (versioon ${entry.id})`;
  const et = [
    hello,
    `Kinnitame: ${day} kell ${time} nõustusite KeeleSepa kasutustingimustega, versioon ${entry.id} (kehtib alates ${from}). Need tingimused on osa õppelepingust.`,
    "Kinnitatud tingimuste tekst on selle kirja lõpus. Kehtiv versioon on alati aadressil https://www.epkoolitus.ee/tingimused/.",
    "Küsimused: info@epkoolitus.ee · +372 5434 4155",
  ];
  const ru = [
    "Здравствуйте!",
    `Подтверждаем: ${day} в ${time} вы согласились с условиями KeeleSepp, версия ${entry.id} (действует с ${from}). Эти условия — часть договора об обучении. Текст условий (на эстонском) — в конце письма.`,
  ];
  const plain = [...et, "", ...ru, "", "—".repeat(20), text].join("\n\n").replace(/\n{3,}/g, "\n\n");
  const para = (line) => `<p style="margin:0 0 12px">${escapeHtml(line)}</p>`;
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.5;color:#1f2937;width:100%;max-width:600px">`
    + et.map(para).join("")
    + `<div style="border-top:1px solid #e5e7eb;margin:16px 0 12px"></div>`
    + ru.map(para).join("")
    + `<div style="border-left:3px solid #3859ff;background:#fafbff;padding:10px 14px;margin-top:16px;font-size:13px;color:#4b5563;white-space:pre-wrap;word-wrap:break-word">${escapeHtml(text)}</div>`
    + `</div>`;
  return { to: email, subject, text: plain, html };
}

// staff rows: one per account (name, role, accepted version, is it the current one, history newest last)
function statusRow({ uid, profile = {}, role = "", acceptances = [] }) {
  const accepted = acceptedVersion(profile);
  const history = acceptances
    .map((item) => ({ version: clean(item.version, 20), at: clean(item.acceptedAt, 40), source: clean(item.source, 30), label: SOURCE_LABEL[item.source] || clean(item.source, 30), announcementTitle: clean(item.announcementTitle, 160), email: clean(item.emailStatus, 20) }))
    .sort((a, b) => a.at.localeCompare(b.at));
  // an account registered before the log existed: its registration from the users doc
  if (accepted.id && !history.some((item) => item.source === "registration" || item.source === "trial")) {
    history.unshift({ version: accepted.id, at: clean(profile.termsAcceptedAt, 40), source: "registration", label: SOURCE_LABEL.registration, announcementTitle: "", email: "", fromProfile: true, derived: accepted.derived });
  }
  const latest = history.length ? history[history.length - 1].version : accepted.id;
  return {
    uid,
    name: clean(profile.displayName || profile.name || profile.email, 160),
    email: clean(profile.email, 200),
    role,
    version: latest,
    current: latest === CURRENT,
    derived: accepted.derived && history.length === 1,
    history,
  };
}

module.exports = {
  VERSIONS, CURRENT, LEGACY_CONSTANT, versionOn, versionById, acceptedVersion, textOf, acceptanceId, tallinnDay,
  composeConfirmationEmail, statusRow, estDate,
};
