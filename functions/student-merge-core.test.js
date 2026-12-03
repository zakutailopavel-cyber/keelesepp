"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  findStudentDuplicateGroups,
  mergeStudentProfileData,
  mergeGroupStudentReferences,
  normalizedStudentMergeInput,
  studentMergeOwnership,
} = require("./student-merge-core");

test("duplicate finder explains strong account matches and short/full name variants", () => {
  const groups = findStudentDuplicateGroups([
    { id: "marek-short", name: "Marek", teacher: "Pavel", subject: "Eesti keel", level: "A1" },
    { id: "marek-full", name: "Marek Kask", teacher: "Pavel", subject: "Eesti keel", level: "A1" },
    { id: "marek-full-2", name: "Marek Kask", linkedUserId: "auth-marek" },
    { id: "marek-account", name: "M. Kask", linkedUserId: "auth-marek" },
    { id: "another", name: "Marek Petrov", teacher: "Elena", subject: "Inglise keel", level: "B1" },
  ]);
  assert.equal(groups.length, 1);
  assert.deepEqual(groups[0].students.map(student => student.id).sort(), [
    "marek-account", "marek-full", "marek-full-2", "marek-short",
  ]);
  assert.equal(groups[0].confidence, "high");
  assert.ok(groups[0].reasons.some(reason => reason.code === "student_account"));
  assert.ok(groups[0].reasons.some(reason => reason.code === "name_variant"));
});

test("siblings sharing only a parent are never proposed as duplicates", () => {
  assert.deepEqual(findStudentDuplicateGroups([
    { id: "child-a", name: "Anna Petrova", linkedParentId: "parent-one" },
    { id: "child-b", name: "Nora Petrova", linkedParentId: "parent-one" },
  ]), []);
});

test("duplicate finder keeps Cyrillic names searchable", () => {
  const groups = findStudentDuplicateGroups([
    { id: "short", name: "Марек", teacher: "Pavel", subject: "Eesti keel", level: "A1" },
    { id: "full", name: "Марек Каск", teacher: "Pavel", subject: "Eesti keel", level: "A1" },
  ]);
  assert.equal(groups.length, 1);
  assert.ok(groups[0].reasons.some(reason => reason.code === "name_variant"));
});

test("profile merge fills blank contacts and preserves every differing value as history", () => {
  const merged = mergeStudentProfileData({
    id: "primary",
    name: "Marek Kask",
    email: "",
    phone: "+372 500 0001",
    level: "A1",
    contactNotes: "Põhikaardi märkus",
  }, [{
    id: "duplicate",
    name: "Marek",
    email: "marek@example.com",
    phone: "+372 500 0002",
    level: "A2",
    packageTotal: 10,
    packageUsed: 3,
    contactNotes: "Duplikaadi märkus",
  }]);
  assert.equal(merged.patch.email, "marek@example.com");
  assert.deepEqual(merged.patch.nameAliases, ["Marek Kask", "Marek"]);
  assert.deepEqual(merged.patch.phoneAliases, ["+372 500 0001", "+372 500 0002"]);
  assert.deepEqual(merged.patch.mergedContactNotes, ["Põhikaardi märkus", "Duplikaadi märkus"]);
  assert.equal(merged.patch.mergedProfileSnapshots[0].packageTotal, 10);
  assert.ok(merged.conflicts.some(conflict => conflict.field === "level"));
  assert.ok(merged.conflicts.some(conflict => conflict.field === "phone"));
});

test("student merge preserves every explicitly linked student and parent account", () => {
  assert.deepEqual(studentMergeOwnership([
    { linkedUserId: "student-a", linkedParentIds: ["parent-a", "parent-b"] },
    { studentUid: "student-b", linkedUserIds: ["student-c"], parentUid: "parent-c" },
  ], ["document-id-auth-user"]), {
    linkedUserIds: ["student-a", "student-c", "student-b", "document-id-auth-user"],
    linkedParentIds: ["parent-a", "parent-b", "parent-c"],
  });
});

test("student merge input removes the primary and repeated duplicate ids", () => {
  assert.deepEqual(normalizedStudentMergeInput({
    primaryStudentId: "student-a",
    duplicateStudentIds: ["student-b", "student-a", "student-b"],
  }), {
    primaryStudentId: "student-a",
    duplicateStudentIds: ["student-b"],
  });
});

test("group references are moved by id and lesson assignments are combined", () => {
  assert.deepEqual(mergeGroupStudentReferences({
    students: ["student-a", "student-b", "student-c"],
    studentLessonMap: {
      "student-a": ["lesson-1"],
      "student-b": ["lesson-2", "lesson-1"],
      "student-c": ["lesson-3"],
    },
  }, "student-a", ["student-b"]), {
    students: ["student-a", "student-c"],
    studentLessonMap: {
      "student-a": ["lesson-1", "lesson-2"],
      "student-c": ["lesson-3"],
    },
  });
});
