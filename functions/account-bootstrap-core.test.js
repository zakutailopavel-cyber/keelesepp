"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const {
  accountCardTeacher,
  decidedReviewChildNames,
  reviewAlreadyDecided,
  planParentChildBootstrap,
  planStudentAccountBootstrap,
} = require("./account-bootstrap-core");

test("student bootstrap is idempotent by exact uid", () => {
  const result = planStudentAccountBootstrap({
    uid: "auth-1",
    email: "new@example.com",
    students: [{ id: "student-1", name: "Yana", linkedUserIds: ["auth-1"] }],
  });
  assert.deepEqual(result, { status: "linked", studentId: "student-1", source: "uid" });
});

test("student bootstrap links one exact normalized email but never guesses a name", () => {
  const linked = planStudentAccountBootstrap({
    uid: "auth-1",
    email: " YANA@EXAMPLE.COM ",
    emailVerified: true,
    displayName: "Different spelling",
    students: [{ id: "student-1", name: "Yana", email: "yana@example.com" }],
  });
  assert.equal(linked.status, "link");
  assert.equal(linked.studentId, "student-1");

  const created = planStudentAccountBootstrap({
    uid: "auth-2",
    email: "other@example.com",
    displayName: "Yana",
    students: [{ id: "student-1", name: "Yana", email: "yana@example.com" }],
  });
  assert.equal(created.status, "create");
});

test("ambiguous email or an existing different login requires review", () => {
  const duplicateEmail = planStudentAccountBootstrap({
    uid: "auth-1",
    email: "marek@example.com",
    emailVerified: true,
    students: [
      { id: "a", name: "Marek", email: "marek@example.com" },
      { id: "b", name: "Marek Kask", contactEmail: "marek@example.com" },
    ],
  });
  assert.equal(duplicateEmail.status, "review");
  assert.equal(duplicateEmail.candidates.length, 2);

  const occupied = planStudentAccountBootstrap({
    uid: "new-auth",
    email: "yana@example.com",
    emailVerified: true,
    students: [{ id: "yana", email: "yana@example.com", studentUid: "old-auth" }],
  });
  assert.equal(occupied.reason, "student_has_another_login");
});

test("parent can own multiple children without duplicate cards", () => {
  const result = planParentChildBootstrap({
    uid: "parent-1",
    email: "parent@example.com",
    emailVerified: true,
    childNames: ["Nora Petrova", "Maksim Petrov"],
    students: [
      { id: "nicole", name: "Nora Petrova", linkedParentIds: ["parent-1"] },
      { id: "maksim", name: "Maksim Petrov", parentEmail: "PARENT@example.com" },
    ],
  });
  assert.deepEqual(result.map(item => item.status), ["linked", "link"]);
  assert.deepEqual(result.map(item => item.studentId), ["nicole", "maksim"]);
});

test("parent child name supports non-latin text and ambiguous exact matches require review", () => {
  const result = planParentChildBootstrap({
    uid: "parent-1",
    email: "parent@example.com",
    emailVerified: true,
    childNames: ["Милана"],
    students: [
      { id: "a", name: "Милана", parentEmail: "parent@example.com" },
      { id: "b", name: "Милана", guardianEmail: "parent@example.com" },
    ],
  });
  assert.equal(result[0].status, "review");
  assert.equal(result[0].candidates.length, 2);
});

test("unverified email never takes over an existing card automatically", () => {
  const result = planStudentAccountBootstrap({
    uid: "new-auth",
    email: "yana@example.com",
    emailVerified: false,
    students: [{ id: "yana", email: "yana@example.com" }],
  });
  assert.equal(result.status, "review");
  assert.equal(result.reason, "email_not_verified");
});

test("parent short and full child name variants are reviewed instead of duplicated", () => {
  const result = planParentChildBootstrap({
    uid: "parent-1",
    email: "parent@example.com",
    childNames: ["Marek Kask"],
    students: [{ id: "Marek", name: "Marek", linkedParentId: "parent-1" }],
  });
  assert.equal(result[0].status, "review");
  assert.equal(result[0].reason, "parent_child_name_variant");
});

// owner 2026-10-14: Helena Kovalchuk (mother) was linked to her daughter Lana's card as the student, and a second card
// „Olena” was created next to the teacher's „Elena” card
test("a parent's e-mail on a child's card goes to review instead of linking the parent as the student", () => {
  const plan = planStudentAccountBootstrap({
    uid: "olena", email: "helena.kovalchuk@example.com", emailVerified: true, displayName: "Helena Kovalchuk",
    students: [{ id: "lana", name: "Lena Kovalšuk", email: "helena.kovalchuk@example.com", grade: "1. klass", parentName: "Helena Kovalšuk" }],
  });
  assert.equal(plan.status, "review");
  assert.equal(plan.reason, "email_on_child_card");
  assert.deepEqual(plan.candidates.map(c => c.id), ["lana"]);

  // the same e-mail and a spelling of the same name is still the student herself (Uljana / Ulyana Jaska, 10. klass)
  const self = planStudentAccountBootstrap({
    uid: "u", email: "u@example.com", emailVerified: true, displayName: "Ulyana Jaska",
    students: [{ id: "uljana", name: "Uljana Jaska", email: "u@example.com", grade: "10. klass" }],
  });
  assert.equal(self.status, "link");
});

test("no silent duplicate: an inactive card, a child card with this e-mail or the same full name is reviewed", () => {
  const inactive = planStudentAccountBootstrap({
    uid: "olena", email: "helena.kovalchuk@example.com", emailVerified: true, displayName: "Helena Kovalchuk",
    students: [{ id: "elena", name: "Helena Kovalchuk", email: "helena.kovalchuk@example.com", active: false }],
  });
  assert.equal(inactive.status, "review");
  assert.equal(inactive.reason, "possible_existing_card");

  const parentOfChild = planStudentAccountBootstrap({
    uid: "olena", email: "helena.kovalchuk@example.com", displayName: "Helena Kovalchuk",
    students: [{ id: "lana", name: "Lena Kovalšuk", parentEmail: "helena.kovalchuk@example.com" }],
  });
  assert.equal(parentOfChild.reason, "possible_existing_card");

  const sameFullName = planStudentAccountBootstrap({
    uid: "x", email: "new@example.com", displayName: "Marek Dubrov",
    students: [{ id: "m", name: "Marek Dubrov", email: "old@example.com" }],
  });
  assert.equal(sameFullName.reason, "possible_existing_card");

  const oldLogin = planStudentAccountBootstrap({
    uid: "k", email: "k@example.com", displayName: "Konstantin",
    students: [{ id: "old", name: "Konstantin", active: false, studentUid: "k" }],
  });
  assert.equal(oldLogin.reason, "possible_existing_card");

  // a first name alone is too common to stop a registration
  const firstNameOnly = planStudentAccountBootstrap({
    uid: "y", email: "other@example.com", displayName: "Yana",
    students: [{ id: "student-1", name: "Yana", email: "yana@example.com" }],
  });
  assert.equal(firstNameOnly.status, "create");
});

test("a parent's inactive child card is reviewed instead of duplicated", () => {
  const plans = planParentChildBootstrap({
    uid: "p", email: "p@example.com", emailVerified: true, childNames: ["Lena Kovalšuk"],
    students: [{ id: "lana", name: "Lena Kovalšuk", parentEmail: "p@example.com", active: false }],
  });
  assert.equal(plans[0].status, "review");
  assert.equal(plans[0].reason, "possible_existing_card");
});

test("a second parent kept as a contact on the card is linked by e-mail at registration", () => {
  const result = planParentChildBootstrap({
    uid: "dad-1",
    email: "dad@example.com",
    emailVerified: true,
    childNames: ["Maksim Petrov"],
    students: [{ id: "maksim", name: "Maksim Petrov", parentEmail: "mum@example.com", linkedParentIds: ["mum-1"], parentContacts: [{ name: "Isa", email: "Dad@Example.com" }] }],
  });
  assert.deepEqual(result.map(item => [item.status, item.studentId]), [["link", "maksim"]]);
});

test("parent without a child name gets a review of the cards that carry the parent's e-mail", () => {
  const result = planParentChildBootstrap({
    uid: "parent-1",
    email: "olga@example.com",
    childNames: [],
    students: [
      { id: "mark", name: "Mark Ilves", parentEmail: "OLGA@example.com" },
      { id: "sofia", name: "Sofia Ivanova", parentEmail: "olga@example.com" },
      { id: "linked", name: "Juba seotud", parentEmail: "olga@example.com", linkedParentIds: ["parent-1"] },
      { id: "other", name: "Karl", parentEmail: "liis@example.com" },
    ],
  });
  assert.equal(result.length, 1);
  assert.equal(result[0].reason, "parent_email_without_child_name");
  assert.deepEqual(result[0].candidates.map(item => item.id), ["mark", "sofia"]);
  assert.deepEqual(planParentChildBootstrap({ uid: "parent-2", email: "new@example.com", childNames: [], students: [] }), []);
});

test("a new child name makes no duplicate next to an unlinked card with the parent's e-mail", () => {
  const students = [{ id: "mark", name: "Mark Ilves", parentEmail: "olga@example.com" }];
  const result = planParentChildBootstrap({ uid: "parent-1", email: "olga@example.com", emailVerified: true, childNames: ["Markus"], students });
  assert.equal(result[0].status, "review");
  assert.equal(result[0].reason, "parent_email_other_child_name");
  const fresh = planParentChildBootstrap({ uid: "parent-1", email: "olga@example.com", emailVerified: true, childNames: ["Lena"], students: [] });
  assert.equal(fresh[0].status, "create");
});

test("two children in one registration: a sibling's card does not stop the new child", () => {
  const result = planParentChildBootstrap({
    uid: "parent-1",
    email: "olga@example.com",
    emailVerified: true,
    childNames: ["Mark Ilves", "Sofia"],
    students: [{ id: "mark", name: "Mark Ilves", parentEmail: "olga@example.com" }],
  });
  assert.deepEqual(result.map(plan => plan.status), ["link", "create"]);
});

test("after the administrator decided, the next sign-in neither repeats the question nor makes a duplicate", () => {
  const decided = decidedReviewChildNames([
    { childName: "Markus", relationship: "parent", status: "resolved", resolvedBy: { uid: "admin" } },
    { childName: "Lena", relationship: "parent", status: "resolved", resolution: "bootstrap_exact_match" },
    { childName: "Kati", relationship: "parent", status: "pending" },
  ]);
  assert.deepEqual(decided, ["Markus"]);
  const students = [{ id: "mark", name: "Mark Ilves", parentEmail: "olga@example.com", linkedParentIds: ["parent-1"] }];
  assert.deepEqual(planParentChildBootstrap({ uid: "parent-1", email: "olga@example.com", emailVerified: true, childNames: ["Markus"], students, decidedChildNames: decided }), []);
  // an exact card is still linked even if an older review on that name was decided
  const exact = planParentChildBootstrap({ uid: "parent-1", email: "olga@example.com", emailVerified: true, childNames: ["Lena"], students: [{ id: "lena", name: "Lena", parentEmail: "olga@example.com" }], decidedChildNames: ["Lena"] });
  assert.equal(exact[0].status, "link");
});

test("a decided review stays decided", () => {
  const by = { uid: "admin" };
  const plan = { reason: "parent_email_other_child_name", candidates: [{ id: "a" }] };
  assert.equal(reviewAlreadyDecided(null, plan), false);
  assert.equal(reviewAlreadyDecided({ status: "pending" }, plan), false);
  assert.equal(reviewAlreadyDecided({ status: "resolved", resolution: "bootstrap_exact_match" }, plan), false);
  assert.equal(reviewAlreadyDecided({ status: "dismissed", resolvedBy: by, candidateStudentIds: ["a"] }, plan), true);
  assert.equal(reviewAlreadyDecided({ status: "dismissed", resolvedBy: by, candidateStudentIds: [] }, plan), false, "a new card is a new question");
  assert.equal(reviewAlreadyDecided({ status: "resolved", resolvedBy: by }, plan), true);
  assert.equal(reviewAlreadyDecided({ status: "resolved", resolvedBy: by }, { reason: "parent_email_without_child_name", candidates: [{ id: "b" }] }), false, "the other child's card is still open");
});

test("a card gets only the teacher the administrator assigned", () => {
  assert.deepEqual(accountCardTeacher({ preferredTeacher: "Pavel", teacher: "Jelena" }), { name: "", uid: "" });
  assert.deepEqual(accountCardTeacher({ assignedTeacherUid: "t1", assignedTeacher: "Mari Tamm", preferredTeacher: "Pavel" }), { name: "Mari Tamm", uid: "t1" });
});
