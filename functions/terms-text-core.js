"use strict";

// Plain text of the public terms page (tingimused.html <main>) — the same function makes the snapshot in
// functions/terms-versions.json (tools/terms/snapshot.cjs) and checks it in the tests, so a changed page without a new
// version fails CI (docs/TERMS_VERSIONS.md).
const crypto = require("crypto");

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " " };

function termsTextFromHtml(html) {
  const main = String(html || "").match(/<main[\s\S]*?<\/main>/i);
  if (!main) throw new Error("tingimused.html: <main> not found");
  return main[0]
    .replace(/<(style|script)[\s\S]*?<\/\1>/gi, "")
    .replace(/<li[^>]*>/gi, "\n• ")
    .replace(/<\/(p|h1|h2|h3|li|ul|section|div)>/gi, "\n")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#\d+|[a-z]+);/gi, (all, name) => name[0] === "#" ? String.fromCharCode(Number(name.slice(1))) : (ENTITIES[name.toLowerCase()] ?? all))
    .split("\n").map((line) => line.replace(/\s+/g, " ").trim()).filter(Boolean)
    .join("\n");
}

const sha256 = (text) => crypto.createHash("sha256").update(String(text), "utf8").digest("hex");

module.exports = { termsTextFromHtml, sha256 };
