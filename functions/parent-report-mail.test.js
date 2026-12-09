"use strict";
// „Saada vanemale” (owner 2026-12-09): FICTIONAL card and addresses only (public repo), a fake Firestore, no network.
const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("./learner-email-core");
const mail = require("./parent-report-mail-core");
const { createParentReportMail } = require("./parent-report-mail");

const PNG = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.alloc(40, 1)]);
const SPEECH = { v: 1, month: "2026-11", thin: false, now: "A2+", target: "B1", months: [{ m: "2026-09", label: "A2", score: 2.2, lessons: 6, len: 6, err: 9, voc: 38 }, { m: "2026-11", label: "A2+", score: 2.5, lessons: 7, len: 8, err: 6, voc: 42, price: 25 }] };
const TEXT = "Здравствуйте, Ян!\n\nКоротко об учёбе за месяц: ноябрь 2026 — Mari Tamm.\nУроков за месяц: 7.\n\nКак растёт речь\nС сентября: A2 → A2+. Цель курса — B1 (пунктир).\n• Ошибок меньше: в сентябре 9, в ноябре 6 на 100 слов.\nОценка по записям уроков, не экзамен.";

function fakeDb(data) {
  const store = new Map(Object.entries(data));
  let n = 0;
  const docRef = (col, id) => ({ id, path: `${col}/${id}`, get: async () => ({ id, exists: store.has(`${col}/${id}`), data: () => store.get(`${col}/${id}`) }), set: async (value) => { store.set(`${col}/${id}`, value); } });
  return {
    store,
    collection: (col) => ({
      doc: (id) => docRef(col, id),
      add: async (value) => { n += 1; store.set(`${col}/auto${n}`, value); return { id: `auto${n}` }; },
      where: (field, op, value) => ({ get: async () => ({ docs: [...store].filter(([k, v]) => k.startsWith(`${col}/`) && v[field] === value).map(([k, v]) => ({ id: k.split("/")[1], data: () => v })) }) }),
    }),
    getAll: async (...refs) => Promise.all(refs.map((r) => r.get())),
  };
}
const student = { name: "Mari Tamm", email: "mari.tamm@example.com", parentEmail: "jaan.tamm@example.com", parentContacts: [{ email: "liis.tamm@example.com" }], linkedParentIds: ["p1"] };
function setup(extra = {}) {
  const db = fakeDb({ "students/s1": student, "users/p1": { email: "jaan.tamm@example.com", role: "parent" }, [`emailPreferences/${core.emailHash("liis.tamm@example.com")}`]: { optOut: true }, ...extra });
  const sent = [];
  const deliver = async (message, context) => { sent.push({ message, context }); return { status: "sent" }; };
  const service = createParentReportMail({ db, deliver, tokenKey: async () => "k".repeat(64), now: () => new Date("2026-12-09T10:42:00Z") });
  return { db, sent, service };
}
const body = (extra = {}) => ({ studentId: "s1", month: "2026-11", language: "ru", text: TEXT, to: ["jaan.tamm@example.com"], chartPng: PNG.toString("base64"), chartAlt: "Примерный уровень речи: сен A2, ноя A2+", speech: SPEECH, changes: [{ key: "err", dir: "up", text: "Ошибок меньше." }], ...extra });
const actor = { uid: "admin1", name: "Anna" };

test("recipients: only the card's parent addresses, opt-outs marked, never the student", async () => {
  const { service } = setup();
  assert.deepEqual((await service.recipients("s1")).recipients, [{ email: "jaan.tamm@example.com", optOut: false }, { email: "liis.tamm@example.com", optOut: true }]);
});

test("send: one e-mail per ticked parent with the chart inline, a log row and the cabinet's speech part", async () => {
  const { service, sent, db } = setup();
  const result = await service.send({ actor, body: body() });
  assert.deepEqual(result, { sent: ["jaan.tamm@example.com"], failed: [], sentAt: "2026-12-09T10:42:00.000Z", cabinet: true });
  assert.equal(sent.length, 1);
  const { message, context } = sent[0];
  assert.equal(message.to, "jaan.tamm@example.com");
  assert.equal(message.subject, "Mari — как прошёл ноябрь · KeeleSepp");
  assert.match(message.html, /<img src="cid:kone-kover@keelesepp" width="340" alt="Примерный уровень речи: сен A2, ноя A2\+"/);
  assert.match(message.html, /Итоги месяца · ноябрь 2026/);
  assert.match(message.html, /\/e-kirjad\//);
  assert.equal(message.attachments[0].cid, mail.CHART_CID);
  assert.ok(message.headers["List-Unsubscribe"].startsWith("<https://"));
  assert.match(message.text, /Оценка по записям уроков, не экзамен\./);
  assert.match(message.text, /Открыть KeeleSepp: https:\/\/crm\.epkoolitus\.ee\/parent/);
  assert.deepEqual(context, { kind: "parentMonthReport", studentId: "s1", month: "2026-11" });
  const log = db.store.get("parentReports/auto1");
  assert.deepEqual({ ...log, text: undefined }, { studentId: "s1", month: "2026-11", language: "ru", text: undefined, channel: "email", to: ["jaan.tamm@example.com"], sentAt: "2026-12-09T10:42:00.000Z", byUid: "admin1", byName: "Anna" });
  const cabinet = db.store.get("parentSpeech/s1");
  assert.equal(cabinet.month, "2026-11");
  assert.equal(cabinet.speech.months[1].price, undefined, "only known number keys are stored");
  assert.deepEqual(cabinet.changes, [{ key: "err", dir: "up", text: "Ошибок меньше." }]);
  assert.doesNotMatch(JSON.stringify([message, log, cabinet]), /jääk|остаток|€/);
});

test("send refuses the student's own address, an address not on the card and an opted-out parent", async () => {
  const { service, sent } = setup();
  await assert.rejects(service.send({ actor, body: body({ to: ["mari.tamm@example.com"] }) }), { status: 400 });
  await assert.rejects(service.send({ actor, body: body({ to: ["someone@example.com"] }) }), { status: 400 });
  await assert.rejects(service.send({ actor, body: body({ to: ["liis.tamm@example.com"] }) }), { status: 409 });
  assert.equal(sent.length, 0);
});

test("the same month to the same address again only after the admin confirms (again: true)", async () => {
  const { service, sent } = setup({ "parentReports/old": { studentId: "s1", month: "2026-11", channel: "email", to: ["jaan.tamm@example.com"], sentAt: "2026-12-09T09:00:00Z" } });
  assert.deepEqual(await service.send({ actor, body: body() }), { duplicate: true, sentAt: "2026-12-09T09:00:00Z", to: ["jaan.tamm@example.com"] });
  assert.equal(sent.length, 0);
  assert.deepEqual((await service.send({ actor, body: body({ again: true }) })).sent, ["jaan.tamm@example.com"]);
});

test("checkInput: month, language, text, PNG", () => {
  assert.throws(() => mail.checkInput(body({ month: "2026-1" })), /Kuu/);
  assert.throws(() => mail.checkInput(body({ language: "de" })), /keel/);
  assert.throws(() => mail.checkInput(body({ text: "" })), /tühi/);
  assert.throws(() => mail.checkInput(body({ chartPng: Buffer.from("<svg/>").toString("base64") })), /PNG/);
  assert.throws(() => mail.checkInput(body({ to: [] })), /aadress/);
  assert.equal(mail.checkInput(body({ chartPng: "" })).chart, null);
});

test("without a chart (e.g. an English letter) the text goes as it is, nothing for the cabinet", async () => {
  const { service, sent, db } = setup();
  const result = await service.send({ actor, body: body({ language: "en", text: "Hello!\n\nLessons: 7.", chartPng: "", speech: null }) });
  assert.equal(result.cabinet, false);
  assert.equal(sent[0].message.attachments.length, 0);
  assert.doesNotMatch(sent[0].message.html, /cid:/);
  assert.equal(db.store.has("parentSpeech/s1"), false);
});
