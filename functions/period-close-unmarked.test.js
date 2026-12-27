"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const { cleanUnmarkedCheck } = require("./period-close-unmarked");

test("no check from an older CRM: the close goes on without one", () => {
  assert.deepEqual(cleanUnmarkedCheck(undefined), { check: null });
  assert.deepEqual(cleanUnmarkedCheck(null), { check: null });
  assert.ok(cleanUnmarkedCheck("x").error);
});

test("0 unmarked lessons: kept, no override", () => {
  const { check } = cleanUnmarkedCheck({ count: 0, from: "2026-11-01", to: "2026-11-30", teachers: [], override: true, overrideReason: "ignored" });
  assert.deepEqual(check, { count: 0, groupCount: 0, from: "2026-11-01", to: "2026-11-30", checkFailed: false, teachers: [], override: false, overrideReason: "" });
});

test("unmarked lessons need the override with a reason of at least 5 characters", () => {
  assert.ok(cleanUnmarkedCheck({ count: 3 }).error);
  assert.ok(cleanUnmarkedCheck({ count: 3, override: true, overrideReason: " abc " }).error);
  assert.ok(cleanUnmarkedCheck({ checkFailed: true, override: false }).error);
  const { check } = cleanUnmarkedCheck({ count: 3, groupCount: 1, override: true, overrideReason: "  puhkus  ", from: "bad", teachers: [{ teacherUid: "t1", teacher: "Õpetaja A", count: "3", extra: "x" }, null] });
  assert.deepEqual(check, { count: 3, groupCount: 1, from: "", to: "", checkFailed: false, teachers: [{ teacherUid: "t1", teacher: "Õpetaja A", count: 3 }], override: true, overrideReason: "puhkus" });
});
