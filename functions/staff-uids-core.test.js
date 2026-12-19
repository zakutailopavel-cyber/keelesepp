"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("./staff-uids-core");

test("a card links its accounts through every link field and its own id", () => {
  const card = { linkedUserId: "u1", studentUid: "u1", linkedUserIds: ["u2", ""], linkedParentId: "p1", parentUid: " p2 ", guardianUid: "p3", linkedParentIds: ["p1", "p4"] };
  assert.deepEqual(core.accountsOfCard("card", card).sort(), ["card", "p1", "p2", "p3", "p4", "u1", "u2"]);
});

test("the teachers of a card: teacherUid and teacherUids", () => {
  assert.deepEqual(core.staffOfCard({ teacherUid: "t1", teacherUids: ["t1", "t2"] }).sort(), ["t1", "t2"]);
  assert.deepEqual(core.staffOfCard({}), []);
});

test("an account gets the teachers of the cards that link it and of its own linkedStudentIds", () => {
  const cards = [
    { id: "c1", data: { parentUid: "p", teacherUid: "t1" } },
    { id: "c2", data: { linkedParentIds: ["p"], teacherUids: ["t2", "t3"] } },
    { id: "c3", data: { teacherUid: "t4" } },
    { id: "c4", data: { linkedParentId: "other", teacherUid: "t5" } },
  ];
  const byAccount = core.indexCardsByAccount(cards);
  const byId = new Map(cards.map((card) => [card.id, card.data]));
  assert.deepEqual(core.staffUidsForAccount("p", { linkedStudentIds: ["c3", "missing"] }, byAccount, byId), ["t1", "t2", "t3", "t4"]);
  assert.deepEqual(core.staffUidsForAccount("nobody", {}, byAccount, byId), []);
});

test("a card write matters only when its accounts or teachers change", () => {
  const before = { name: "A", parentUid: "p", teacherUid: "t1" };
  assert.equal(core.cardLinkKey("c", before), core.cardLinkKey("c", { ...before, name: "B", level: "A2" }));
  assert.notEqual(core.cardLinkKey("c", before), core.cardLinkKey("c", { ...before, teacherUid: "t2" }));
  assert.notEqual(core.cardLinkKey("c", before), core.cardLinkKey("c", { ...before, linkedParentIds: ["q"] }));
  assert.notEqual(core.cardLinkKey("c", before), core.cardLinkKey("c", null));
  assert.equal(core.sameList(["b", "a", "a"], ["a", "b"]), true);
  assert.equal(core.sameList(undefined, []), true);
});
