"use strict";
// firestore.rules has a hard compiled-size limit (256 000 B). Every spelled-out `request.resource.data` costs ~33 B
// more than the helper call `nd()`, every `resource.data` ~18 B more than `od()` (measured 2026-12-20 in the empty
// probe project rules-size-probe-c1939a; docs/DEPLOY_LEDGER.md „Rules size”). This guard keeps new rules on the
// short form so the headroom is not eaten back, and pins the two helpers to exactly the values they stand for.
const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { join } = require("node:path");

const rules = readFileSync(join(__dirname, "..", "firestore.rules"), "utf8");
const code = rules.split("\n").filter((line) => !line.trim().startsWith("//")).join("\n");

test("nd() / od() return exactly the written and the stored document", () => {
  assert.match(code, /function nd\(\) \{\s*return request\.resource\.data;\s*\}/);
  assert.match(code, /function od\(\) \{\s*return resource\.data;\s*\}/);
});

test("rules use nd() / od() instead of spelled-out request.resource.data / resource.data", () => {
  const helpers = code
    .replace(/function nd\(\) \{\s*return request\.resource\.data;\s*\}/, "")
    .replace(/function od\(\) \{\s*return resource\.data;\s*\}/, "");
  const lines = helpers.split("\n").filter((line) => /\bresource\.data\b/.test(line)).map((line) => line.trim());
  assert.deepEqual(lines, [], "write nd() for request.resource.data and od() for resource.data");
});

test("no other rule function is named nd or od", () => {
  assert.equal((code.match(/function nd\(/g) || []).length, 1);
  assert.equal((code.match(/function od\(/g) || []).length, 1);
});
