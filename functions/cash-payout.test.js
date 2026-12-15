const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("./cash-core");

// „Maksin välja” (owner 2026-12-14): a payout takes cash out of the box for good — salary, purchase, rent, other.
const nowIso = "2026-12-14T10:00:00.000Z";
const admin = { uid: "a1", name: "Jaan Kask" };
const receipt = (id, cents, extra = {}) => ({ id, type: "receipt", holderUid: "a1", holderName: "Jaan Kask", amountCents: cents, receivedAt: "2026-12-01", status: "open", createdAt: "2026-12-01T10:00:00.000Z", ...extra });
const payout = (id, cents, extra = {}) => ({ id, type: "payout", fromUid: "a1", fromName: "Jaan Kask", toUid: "t1", toName: "Mari Tamm", category: "palk", forMonth: "2026-11", amountCents: cents, paidAt: "2026-12-14", status: "active", createdAt: "2026-12-14T09:00:00.000Z", ...extra });
const make = (values, extra = {}) => core.payoutEntry({ actor: admin, isAdmin: true, values, from: admin, to: { uid: "t1", name: "Mari Tamm" }, availableCents: 52400, nowIso, ...extra });

test("a salary payout: payer, payee, category, the month it is for, the day it left the box", () => {
  const entry = make({ category: "palk", forMonth: "2026-11", amount: "420,00", paidAt: "2026-12-14", note: "  44 tundi × 10 €  " });
  assert.deepEqual(entry, {
    type: "payout", fromUid: "a1", fromName: "Jaan Kask", toUid: "t1", toName: "Mari Tamm", category: "palk", forMonth: "2026-11",
    amountCents: 42000, paidAt: "2026-12-14", note: "44 tundi × 10 €", status: "active", createdAt: nowIso, createdBy: { uid: "a1", name: "Jaan Kask" },
  });
  assert.equal(core.isOffBooks(entry), true);
  assert.equal(core.withOffBooks(entry).offBooks, true);
});

test("a purchase: a typed payee (or none), never a salary month", () => {
  const entry = make({ category: "ost", toName: "Kontoritarbed OÜ", forMonth: "2026-11", amount: 12.5 }, { to: null });
  assert.equal(entry.toUid, null);
  assert.equal(entry.toName, "Kontoritarbed OÜ");
  assert.equal(entry.forMonth, null);
  assert.equal(entry.paidAt, "2026-12-14");
  assert.equal(make({ category: "uur", amount: 5 }, { to: null }).toName, "");
});

test("only an admin; a teacher never records a payout", () => {
  assert.throws(() => core.payoutEntry({ actor: { uid: "t1", name: "Mari Tamm" }, isAdmin: false, values: { category: "muu", amount: 1 }, from: { uid: "t1", name: "Mari Tamm" }, availableCents: 5000, nowIso }),
    (error) => error.status === 403 && /ainult administraator/.test(error.message));
});

test("validation: category, payee and month of a salary, amount, day, never more than is in the box", () => {
  assert.throws(() => make({ category: "kingitus", amount: 1 }), /mille eest/);
  assert.throws(() => make({ category: "palk", forMonth: "2026-11", amount: 1 }, { to: null }), /kellele palk/);
  assert.throws(() => make({ category: "palk", amount: 1 }), /mis kuu eest/);
  assert.throws(() => make({ category: "palk", forMonth: "2027-01", amount: 1 }), /tulevikus/);
  assert.throws(() => make({ category: "palk", forMonth: "2024-11", amount: 1 }), /liiga vana/);
  assert.throws(() => make({ category: "palk", forMonth: "2026-13", amount: 1 }), /mis kuu eest/);
  assert.equal(make({ category: "palk", forMonth: "2026-12", amount: 1 }).forMonth, "2026-12");
  assert.throws(() => make({ category: "ost", amount: 0 }), /positiivne/);
  assert.throws(() => make({ category: "ost", amount: "1,005" }), /kaks kohta/);
  assert.throws(() => make({ category: "ost", amount: 1, paidAt: "2026-12-15" }), /tulevikus/);
  assert.throws(() => make({ category: "ost", amount: 524.01 }), (error) => error.status === 409 && /ainult 524.00 €/.test(error.message));
  assert.equal(make({ category: "ost", amount: 524 }).amountCents, 52400);
  assert.throws(() => core.payoutEntry({ actor: admin, isAdmin: true, values: { category: "ost", amount: 1 }, from: null, availableCents: 100, nowIso }), /kelle käest/);
});

test("balance: in hand = got + handed to me − handed on − paid out; a void payout gives the money back", () => {
  const entries = [
    receipt("r1", 50400),
    { id: "h1", type: "handover", fromUid: "t2", fromName: "Liis", toUid: "a1", toName: "Jaan Kask", amountCents: 2000, handedAt: "2026-12-11", status: "active", createdAt: "2026-12-11T10:00:00.000Z" },
    receipt("r9", 2000, { holderUid: "t2", holderName: "Liis" }),
    payout("p1", 42000),
  ];
  assert.equal(core.cashBalances(entries).a1.cents, 10400);
  // the payee's balance is not touched: the money left the box
  assert.equal(core.cashBalances(entries).t1, undefined);
  assert.equal(core.cashBalances(entries).t2.cents, 0);
  let position = core.cashPosition(entries, "a1");
  assert.equal(position.onHandCents, 10400);
  assert.equal(position.availableCents, 10400);
  assert.equal(position.gotCents, 52400);
  assert.equal(position.paidOutCents, 42000);
  // the oldest money goes first
  assert.equal(position.remaining.r1, 8400);
  assert.equal(position.remaining.h1, 2000);
  const voided = entries.map((entry) => (entry.id === "p1" ? { ...entry, status: "void" } : entry));
  assert.equal(core.cashBalances(voided).a1.cents, 52400);
  position = core.cashPosition(voided, "a1");
  assert.equal(position.onHandCents, 52400);
  assert.equal(position.paidOutCents, 0);
  assert.equal(position.remaining.r1, 50400);
});

test("a pending hand-over still limits what can be paid out", () => {
  const entries = [receipt("r1", 10000), { id: "h1", type: "handover", fromUid: "a1", toUid: "a2", amountCents: 6000, status: "pending", createdAt: "2026-12-02T10:00:00.000Z" }, payout("p1", 3000)];
  const position = core.cashPosition(entries, "a1");
  assert.equal(position.onHandCents, 7000);
  assert.equal(position.pendingOutCents, 6000);
  assert.equal(position.availableCents, 1000);
});

test("the payee does not get a cash box from a payout: no „ever”, nothing in „Minu kassa”", () => {
  const entries = [payout("p1", 42000)];
  assert.equal(core.cashPosition(entries, "t1").ever, false);
  assert.equal(core.cashPosition(entries, "t1").onHandCents, 0);
  const view = core.myCashView(entries, "t1");
  assert.equal(view.ever, false);
  assert.equal(view.onHandCents, 0);
  assert.deepEqual(view.items, []);
  // the payer's own view carries the two numbers of the calculation line
  const mine = core.myCashView([receipt("r1", 52400), ...entries], "a1");
  assert.equal(mine.gotCents, 52400);
  assert.equal(mine.paidOutCents, 42000);
  assert.equal(mine.onHandCents, 10400);
  assert.equal(mine.handovers.length, 0);
});

test("month totals for the Kassa tile and the month pages: by the day paid, by category, void left out", () => {
  const entries = [
    payout("p1", 42000),
    payout("p2", 70000, { toUid: null, toName: "Kati", forMonth: "2026-11", paidAt: "2026-12-02" }),
    payout("p3", 1250, { category: "ost", forMonth: null, toUid: null, toName: "Kontoritarbed OÜ", paidAt: "2026-12-03" }),
    payout("p4", 9000, { category: "uur", forMonth: null, paidAt: "2026-11-30" }),
    payout("p5", 500, { category: "muu", forMonth: null, paidAt: "2026-12-05", status: "void" }),
    payout("p6", 300, { category: "tundmatu", forMonth: null, paidAt: "2026-12-06" }),
    receipt("r1", 99900),
  ];
  const months = core.payoutTotalsByMonth(entries);
  assert.deepEqual(months["2026-12"], { totalCents: 113550, palkCents: 112000, ostCents: 1250, uurCents: 0, muuCents: 300, count: 4 });
  assert.deepEqual(months["2026-11"], { totalCents: 9000, palkCents: 0, ostCents: 0, uurCents: 9000, muuCents: 0, count: 1 });
  assert.deepEqual(core.payoutSalariesByForMonth(entries), { "2026-11": { totalCents: 112000, people: { t1: 42000, Kati: 70000 } } });
  assert.deepEqual(core.payoutTotalsByMonth([]), {});
});

test("older code paths keep working: receipts and hand-overs are not payouts", () => {
  assert.equal(core.payoutCounts(receipt("r1", 100)), false);
  assert.equal(core.payoutCounts(payout("p1", 100)), true);
  assert.equal(core.payoutCounts(payout("p1", 100, { status: "void" })), false);
  assert.equal(core.handoverCounts(payout("p1", 100)), false);
  assert.equal(core.isOffBooks(receipt("r1", 100)), false);
  assert.deepEqual(core.visibleEntries([payout("p1", 100)], { uid: "x", isAdmin: true }).map((entry) => entry.id), ["p1"]);
});
