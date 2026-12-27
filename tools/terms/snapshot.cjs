// Adds (or refreshes) a version of the public terms in functions/terms-versions.json from tingimused.html
// (docs/TERMS_VERSIONS.md). Run after every change of the terms text:
//   node tools/terms/snapshot.cjs <YYYY-MM-DD> "<what changed>" [path/to/tingimused.html]
// then copy id / effectiveFrom / summary to crm-v2/src/features/terms/termsVersions.js (a test checks they match).
const fs = require('fs');
const path = require('path');
const { termsTextFromHtml, sha256 } = require('../../functions/terms-text-core');

const [id, summary, file = path.join(__dirname, '../../tingimused.html')] = process.argv.slice(2);
if (!/^\d{4}-\d{2}-\d{2}$/.test(id || '') || !summary) {
  console.error('usage: node tools/terms/snapshot.cjs YYYY-MM-DD "what changed" [tingimused.html]');
  process.exit(1);
}
const target = path.join(__dirname, '../../functions/terms-versions.json');
const data = fs.existsSync(target) ? JSON.parse(fs.readFileSync(target, 'utf8')) : { versions: [] };
const text = termsTextFromHtml(fs.readFileSync(file, 'utf8'));
const entry = { id, effectiveFrom: id, summary, sha256: sha256(text), text };
data.versions = [...data.versions.filter((item) => item.id !== id), entry].sort((a, b) => a.id.localeCompare(b.id));
fs.writeFileSync(target, `${JSON.stringify(data, null, 2)}\n`);
console.log(`${id}: ${entry.sha256.slice(0, 12)} (${text.length} chars), ${data.versions.length} versions`);
