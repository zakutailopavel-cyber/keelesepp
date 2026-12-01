"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { collectTrustedRoles, isDisabledProfile } = require("./auth-core");

test("client profile privilege aliases never grant staff access", () => {
  const roles = collectTrustedRoles({
    role: "student",
    roles: ["admin"],
    isAdmin: true,
    teacherRole: true,
    isTeacher: true,
  });
  assert.deepEqual([...roles], ["student"]);
});

test("signed custom claims can provide trusted multi-role access", () => {
  const roles = collectTrustedRoles(
    { role: "parent", roles: ["admin"] },
    { roles: ["teacher", "finance"] },
  );
  assert.deepEqual([...roles], ["parent", "teacher", "finance"]);
});

test("only an explicit boolean disabled flag blocks the profile", () => {
  assert.equal(isDisabledProfile({ disabled: true }), true);
  assert.equal(isDisabledProfile({ disabled: false }), false);
  assert.equal(isDisabledProfile({ disabled: "true" }), false);
});

test("self-registered accounts stay blocked until an administrator approves them", () => {
  const { isPendingApproval } = require("./auth-core");
  assert.equal(isDisabledProfile({ role: "parent", approvalStatus: "pending" }), true);
  assert.equal(isDisabledProfile({ role: "parent", approvalStatus: "rejected" }), true);
  assert.equal(isDisabledProfile({ role: "parent", approvalStatus: "approved" }), false);
  // accounts from before the approval step (no field) keep working
  assert.equal(isDisabledProfile({ role: "student" }), false);
  assert.equal(isPendingApproval({ approvalStatus: "pending" }), true);
  assert.equal(isPendingApproval({}), false);
});

test("language routes need an existing, active profile (not a bare Auth sign-up)", () => {
  const { hasActiveProfile } = require("./auth-core");
  assert.equal(hasActiveProfile(false, {}), false);
  assert.equal(hasActiveProfile(true, { approvalStatus: "pending" }), false);
  assert.equal(hasActiveProfile(true, { approvalStatus: "rejected" }), false);
  assert.equal(hasActiveProfile(true, { disabled: true }), false);
  assert.equal(hasActiveProfile(true, { role: "student" }), true);
  assert.equal(hasActiveProfile(true, { role: "parent", approvalStatus: "approved" }), true);
});
