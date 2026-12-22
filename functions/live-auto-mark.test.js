"use strict";
// Live Classroom → server-side „Tund toimus” (live-auto-mark-core.js / live-auto-mark.js): the same record as the
// calendar's manual mark, idempotent, only a linked 1:1 occurrence, never in a closed period, never for a group.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const core = require("./live-auto-mark-core");
const { autoMarkClosedRoom } = require("./live-auto-mark");

// a tiny in-memory Firestore: doc refs, two-field equality queries, transactions (reads before writes)
function fakeDb(seed = {}) {
  const store = new Map(Object.entries(seed));
  let auto = 0;
  const docRef = (path) => ({ path, id: path.split("/").pop(), set: async (data) => { store.set(path, data); } });
  const snap = (path) => ({ exists: store.has(path), id: path.split("/").pop(), data: () => (store.has(path) ? { ...store.get(path) } : undefined) });
  const query = (name, filters = []) => ({
    where: (field, op, value) => query(name, [...filters, [field, value]]),
    get: async () => ({ docs: [...store.entries()].filter(([path, data]) => path.startsWith(`${name}/`) && path.split("/").length === 2 && filters.every(([field, value]) => data[field] === value)).map(([path]) => snap(path)) }),
    isQuery: true,
  });
  const db = {
    store,
    collection: (name) => ({ doc: (id) => docRef(`${name}/${id || `auto${++auto}`}`), where: (field, op, value) => query(name, [[field, value]]) }),
    runTransaction: async (fn) => {
      const writes = [];
      const transaction = {
        get: async (target) => (target.isQuery ? target.get() : snap(target.path)),
        set: (ref, data, options) => { writes.push([ref.path, data, options]); },
      };
      const result = await fn(transaction);
      writes.forEach(([path, data, options]) => store.set(path, options?.merge ? { ...(store.get(path) || {}), ...data } : data));
      return result;
    },
  };
  return db;
}

const DAY = "2026-11-03"; // a Tuesday
const entry = { studentId: "s1", studentName: "Mia", teacher: "Anna", teacherUid: "t1", date: DAY, time: "10:00", duration: 45, recurring: false, status: "Planeeritud", subject: "Eesti keel" };
const closing = (extra = {}) => ({
  before: { status: "accepted", studentId: "s1", teacherUid: "t1", roomKey: "inv1" },
  after: { status: "closed", endMark: "held", studentId: "s1", studentName: "Mia", teacherUid: "t1", teacherName: "Anna", roomKey: "inv1", scheduleId: "e1", occurrenceDate: DAY, respondedAt: "2026-11-03T08:02:00.000Z", ...extra },
});
const seed = (extra = {}) => ({ "schedule/e1": { ...entry }, "students/s1": { name: "Mia", active: true }, ...extra });
const NOW = new Date("2026-11-03T09:00:00.000Z");

test("marks the linked lesson with the calendar's own id and accounting fields", async () => {
  const db = fakeDb(seed({ "lessonSummaries/inv1": { note: "Tubli töö" } }));
  const result = await autoMarkClosedRoom({ db, invitationId: "inv1", ...closing(), now: NOW });
  const lessonId = "schedule_e1_2026-11-03_s1";
  assert.deepEqual(result, { status: "marked", reason: "", lessonId, adHoc: false, via: "schedule" });
  assert.equal(core.lessonDocumentId("e1", DAY, "s1"), lessonId);
  const record = db.store.get(`lessons/${lessonId}`);
  assert.deepEqual(record, {
    scheduleId: "e1", occurrenceDate: DAY, studentId: "s1", studentName: "Mia", teacher: "Anna", teacherUid: "t1", subject: "Eesti keel",
    topic: "", topicLevel: "", topicModule: "", topicLessonId: "", notes: "Tubli töö", date: DAY, time: "10:00", duration: 45,
    status: "Toimunud", accountingSource: "crm_v2", createdAt: NOW.toISOString(), createdByUid: "t1", createdByName: "Anna",
    liveAutoMarked: true, liveInvitationId: "inv1",
  });
  // a one-off lesson's calendar status follows, like completeFromSchedule
  assert.equal(db.store.get("schedule/e1").status, "Toimunud");
  const log = [...db.store.entries()].find(([path]) => path.startsWith("activityLog/"))[1];
  assert.equal(log.type, "lesson.completed");
  assert.equal(log.meta.lessonId, lessonId);
});

test("idempotent: a second run (or a manual mark first) writes nothing", async () => {
  const db = fakeDb(seed());
  await autoMarkClosedRoom({ db, invitationId: "inv1", ...closing(), now: NOW });
  const size = db.store.size;
  const again = await autoMarkClosedRoom({ db, invitationId: "inv1", ...closing(), now: NOW });
  assert.equal(again.status, "skipped");
  // the one-off lesson's calendar status is „Toimunud” now, so it is not planned any more; a series stops on the id
  assert.ok(["already-marked", "not-planned"].includes(again.reason));
  assert.equal(db.store.size, size);
  const series = fakeDb(seed({ "schedule/e1": { ...entry, recurring: true, day: "Tue", startDate: DAY } }));
  await autoMarkClosedRoom({ db: series, invitationId: "inv1", ...closing(), now: NOW });
  assert.equal((await autoMarkClosedRoom({ db: series, invitationId: "inv1", ...closing(), now: NOW })).reason, "already-marked");
  // an older record of that student that day for this lesson (another id) also counts
  const other = fakeDb(seed({ "lessons/old": { scheduleId: "e1", studentId: "s1", date: DAY, status: "Puudus_p" } }));
  assert.equal((await autoMarkClosedRoom({ db: other, invitationId: "inv1", ...closing(), now: NOW })).reason, "already-marked");
});

test("a closed financial period, an archived card: nothing is written", async () => {
  const locked = fakeDb(seed({ [`financialLockedDates/${DAY}`]: { date: DAY } }));
  assert.deepEqual(await autoMarkClosedRoom({ db: locked, invitationId: "inv1", ...closing(), now: NOW }), { status: "skipped", reason: "period-closed" });
  assert.ok(![...locked.store.keys()].some((path) => path.startsWith("lessons/")));
  const archived = fakeDb(seed({ "students/s1": { name: "Mia", active: false } }));
  assert.equal((await autoMarkClosedRoom({ db: archived, invitationId: "inv1", ...closing(), now: NOW })).reason, "student-archived");
});

test("never for a group room, never when the teacher unticked „märgi”, never outside the close", async () => {
  const db = fakeDb(seed());
  assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv1", ...closing({ roomKey: "group-room-7" }), now: NOW })).reason, "group");
  assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv1", ...closing({ endMark: "skip" }), now: NOW })).reason, "teacher-skipped");
  // without endMark and without an accepted call there is nothing to measure (v2: the call length decides)
  assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv1", ...closing({ endMark: undefined, respondedAt: undefined }), now: NOW })).reason, "no-end-mark");
  const { before, after } = closing();
  assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv1", before: after, after, now: NOW })).reason, "not-closing");
  assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv1", before, after: { ...after, status: "cancelled" }, now: NOW })).reason, "not-closing");
  // a group calendar entry is never marked even when linked
  const groupDb = fakeDb(seed({ "schedule/e1": { ...entry, isGroup: true } }));
  assert.equal((await autoMarkClosedRoom({ db: groupDb, invitationId: "inv1", ...closing(), now: NOW })).reason, "no-link");
  assert.ok(![...db.store.keys(), ...groupDb.store.keys()].some((path) => path.startsWith("lessons/")));
});

test("not linked: the student's one planned lesson with this teacher within ±3 h is found; two or none → nothing", async () => {
  const unlinked = { scheduleId: undefined, occurrenceDate: undefined };
  const db = fakeDb(seed());
  const result = await autoMarkClosedRoom({ db, invitationId: "inv1", ...closing(unlinked), now: NOW });
  assert.equal(result.status, "marked"); // 08:02Z = 10:02 in Tallinn, lesson at 10:00
  const two = fakeDb(seed({ "schedule/e2": { ...entry, time: "11:00" } }));
  assert.equal((await autoMarkClosedRoom({ db: two, invitationId: "inv1", ...closing(unlinked), now: NOW })).reason, "ambiguous");
  const far = fakeDb(seed({ "schedule/e1": { ...entry, time: "18:00" } }));
  assert.equal((await autoMarkClosedRoom({ db: far, invitationId: "inv1", ...closing(unlinked), now: NOW })).reason, "no-link");
  // another teacher's lesson does not link; the ad-hoc fallback (d) needs the card's own teacher
  const otherTeacher = fakeDb(seed({ "schedule/e1": { ...entry, teacherUid: "t2" } }));
  assert.equal((await autoMarkClosedRoom({ db: otherTeacher, invitationId: "inv1", ...closing(unlinked), now: NOW })).reason, "other-teacher");
});

test("a weekly series: the occurrence of that day, excluded dates and cancelled occurrences are not marked", async () => {
  const series = { ...entry, recurring: true, day: "Tue", startDate: "2026-10-06", date: "2026-10-06" };
  const db = fakeDb(seed({ "schedule/e1": series }));
  assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv1", ...closing(), now: NOW })).status, "marked");
  // the series' own status is not overwritten (only a one-off lesson's)
  assert.equal(db.store.get("schedule/e1").status, "Planeeritud");
  const excluded = fakeDb(seed({ "schedule/e1": { ...series, excludedDates: [DAY] } }));
  assert.equal((await autoMarkClosedRoom({ db: excluded, invitationId: "inv1", ...closing(), now: NOW })).reason, "not-planned");
  const cancelled = fakeDb(seed({ "schedule/e1": { ...series, occurrenceStatuses: { [DAY]: { status: "Tühistatud" } } } }));
  assert.equal((await autoMarkClosedRoom({ db: cancelled, invitationId: "inv1", ...closing(), now: NOW })).reason, "not-planned");
});

test("occurrence rules match the calendar's", () => {
  assert.equal(core.occursOn({ recurring: true, startDate: "2026-11-02", day: "Mon" }, "2026-11-09"), true);
  assert.equal(core.occursOn({ recurring: true, startDate: "2026-11-02", day: "Mon", endDate: "2026-11-08" }, "2026-11-09"), false);
  assert.equal(core.statusOn({ recurring: true, status: "Toimunud", lessonOccurrenceDate: "2026-11-02" }, "2026-11-09"), "Planeeritud");
  assert.deepEqual(core.tallinnLocal("2026-11-03T08:02:00.000Z"), { date: "2026-11-03", time: "10:02" });
});

test("a linked calendar lesson of another teacher (or without a teacher) is never marked", async () => {
  const other = fakeDb(seed({ "schedule/e1": { ...entry, teacherUid: "t2" } }));
  assert.equal((await autoMarkClosedRoom({ db: other, invitationId: "inv1", ...closing(), now: NOW })).reason, "other-teacher");
  const legacy = fakeDb(seed({ "schedule/e1": { ...entry, teacherUid: "" } }));
  assert.equal((await autoMarkClosedRoom({ db: legacy, invitationId: "inv1", ...closing(), now: NOW })).reason, "other-teacher");
  assert.ok(![...other.store.keys(), ...legacy.store.keys()].some((path) => path.startsWith("lessons/")));
});

// ── v2 (owner 2026-12-22, tightened after a second-opinion review) ─────────────────────────────────────────────────
const unlinked = { scheduleId: undefined, occurrenceDate: undefined };
const T0 = Date.parse("2026-11-03T08:02:00.000Z"); // 10:02 in Tallinn
const iso = (minutes) => new Date(T0 + minutes * 60000).toISOString();
// accepted at 10:02 (+ `from` min), closed `minutes` later, no end mark (tab closed)
const call = (minutes, extra = {}, from = 0) => closing({ endMark: undefined, createdAt: iso(from - 1), respondedAt: iso(from), closedAt: iso(from + minutes), ...extra });
// the same with the teacher's „märgi”
const held = (minutes, extra = {}, from = 0) => call(minutes, { endMark: "held", ...extra }, from);
// an earlier room of the same student + teacher, stored
const room = (id, from, minutes, extra = {}) => ({ [`liveLessonInvitations/${id}`]: { status: "closed", studentId: "s1", studentName: "Mia", teacherUid: "t1", roomKey: id, createdAt: iso(from - 1), respondedAt: iso(from), closedAt: iso(from + minutes), ...extra } });
const logs = (db, type) => [...db.store.entries()].filter(([path, data]) => path.startsWith("activityLog/") && data.type === type).map(([path, data]) => ({ path, ...data }));
const notices = (db) => logs(db, "lesson.auto_marked_live");
const wrote = (db) => [...db.store.keys()].some((path) => path.startsWith("lessons/") || path.startsWith("schedule/live_"));
const card = { name: "Mia", active: true, teacherUid: "t1", teacher: "Anna", enrollments: [{ subject: "Eesti keel", teacherUid: "t1" }, { subject: "Inglise keel", teacherUid: "t9" }] };
const LATE = new Date(T0 + 6 * 3600000);

test("no „märgi”: a ≥ 20 min session linked to a planned lesson is marked (with a notice); shorter, 'skip', a left-open room are not", async () => {
  const db = fakeDb(seed());
  const result = await autoMarkClosedRoom({ db, invitationId: "inv1", ...call(45), now: LATE });
  assert.equal(result.status, "marked");
  assert.equal(result.via, "schedule");
  const [notice] = notices(db);
  assert.equal(notice.teacherUid, "t1");
  assert.equal(notice.label, "✅ Отметил урок с Mia 03.11.2026 10:00 (по звонку на сайте, 45 мин). Если урока не было — сними отметку в календаре.");
  assert.deepEqual({ via: notice.meta.via, byCall: notice.meta.byCall, minutes: notice.meta.minutes, adHoc: notice.meta.adHoc }, { via: "schedule", byCall: true, minutes: 45, adHoc: false });
  // the teacher's own „märgi” on a linked planned lesson: no notice (they know)
  const ticked = fakeDb(seed());
  await autoMarkClosedRoom({ db: ticked, invitationId: "inv1", ...held(45), now: LATE });
  assert.equal(notices(ticked).length, 0);
  for (const [extra, minutes, reason] of [[{}, 19, "short-call"], [{ endMark: "skip" }, 50, "teacher-skipped"], [{}, 200, "stale-room"]]) {
    const other = fakeDb(seed());
    assert.equal((await autoMarkClosedRoom({ db: other, invitationId: "inv1", ...call(minutes, extra), now: LATE })).reason, reason);
    assert.ok(!wrote(other));
  }
  // 'skip' wins over a long call and over the teacher's earlier „märgi” in the session alike
  assert.equal(core.heldDecision({ after: { endMark: "skip" }, session: { minutes: 60, marks: {} } }).reason, "teacher-skipped");
});

test("no „märgi”: the planned lesson must be within ±90 min (the teacher's „märgi” keeps ±3 h)", async () => {
  const at = (time) => seed({ "schedule/e1": { ...entry, time } });
  const near = fakeDb(at("11:30"));
  assert.equal((await autoMarkClosedRoom({ db: near, invitationId: "inv1", ...call(40, unlinked), now: LATE })).status, "marked");
  const far = fakeDb(at("12:00"));
  assert.equal((await autoMarkClosedRoom({ db: far, invitationId: "inv1", ...call(40, unlinked), now: LATE })).reason, "no-link");
  assert.ok(!wrote(far));
  const ticked = fakeDb(at("12:00"));
  assert.equal((await autoMarkClosedRoom({ db: ticked, invitationId: "inv1", ...held(40, unlinked), now: LATE })).via, "window");
  // two planned lessons near: ambiguous, nothing
  const two = fakeDb(seed({ "schedule/e2": { ...entry, time: "11:00" } }));
  assert.equal((await autoMarkClosedRoom({ db: two, invitationId: "inv1", ...call(40, unlinked), now: LATE })).reason, "ambiguous");
});

test("no „märgi” and nothing in the calendar that day: no entry is invented, the teacher is asked once per session", async () => {
  const db = fakeDb({ "students/s1": card, ...room("inv0", -30, 12) });
  // inv0 (09:32–09:44) + inv1 (10:02–10:22): 18 min apart → one session of 32 min
  const result = await autoMarkClosedRoom({ db, invitationId: "inv1", ...call(20, unlinked), now: LATE });
  assert.deepEqual(result, { status: "skipped", reason: "needs-confirm" });
  assert.ok(!wrote(db));
  const asks = logs(db, "lesson.auto_mark_needs_confirm");
  assert.equal(asks.length, 1);
  assert.equal(asks[0].path, "activityLog/liveConfirm_inv0");
  assert.equal(asks[0].teacherUid, "t1");
  assert.equal(asks[0].label, "Был звонок с Mia 03.11.2026 09:32 (32 мин), урока нет в календаре — отметь, если урок был.");
  assert.deepEqual(asks[0].meta.invitationIds, ["inv0", "inv1"]);
  // another reconnect in the same session rewrites the same notice
  db.store.set("liveLessonInvitations/inv1", { ...call(20, unlinked).after, roomKey: "inv1" });
  await autoMarkClosedRoom({ db, invitationId: "inv2", ...call(10, { ...unlinked, roomKey: "inv2" }, 25), now: LATE });
  assert.equal(logs(db, "lesson.auto_mark_needs_confirm").length, 1);
  assert.equal(logs(db, "lesson.auto_mark_needs_confirm")[0].meta.minutes, 42);
  // a one-off already „Toimunud” without a record is not linked without „märgi” either
  const marked = fakeDb(seed({ "schedule/e1": { ...entry, status: "Toimunud" }, "students/s1": card }));
  assert.equal((await autoMarkClosedRoom({ db: marked, invitationId: "inv1", ...call(40, unlinked), now: LATE })).reason, "no-link");
  assert.ok(!marked.store.has("lessons/schedule_e1_2026-11-03_s1"));
});

test("sessions: reconnects within 30 min are summed by presence overlap; one session is never marked twice", async () => {
  // two short rooms 10 min apart: 12 + 10 = 22 min → marked once
  const db = fakeDb(seed(room("inv0", -22, 12)));
  const result = await autoMarkClosedRoom({ db, invitationId: "inv1", ...call(10), now: LATE });
  assert.equal(result.status, "marked");
  assert.equal(notices(db)[0].meta.minutes, 22);
  // the next reconnect of the same session finds the mark
  db.store.set("liveLessonInvitations/inv1", { ...call(10).after, roomKey: "inv1", autoMark: { status: "marked" } });
  const size = db.store.size;
  assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv2", ...call(15, { roomKey: "inv2" }, 15), now: LATE })).reason, "session-marked");
  assert.equal(db.store.size, size);
  // 31 min apart: two sessions, each short
  const apart = fakeDb(seed(room("inv0", -43, 12)));
  assert.equal((await autoMarkClosedRoom({ db: apart, invitationId: "inv1", ...call(10), now: LATE })).reason, "short-call");
  // overlapping rooms (two tabs) count once; the student's presence starts at respondedAt, not at the invitation
  const session = core.sessionOf({ invitationId: "b", after: { teacherUid: "t1", studentId: "s1", createdAt: iso(0), respondedAt: iso(5), closedAt: iso(30) },
    invitations: [{ id: "a", status: "closed", teacherUid: "t1", studentId: "s1", createdAt: iso(-10), respondedAt: iso(0), closedAt: iso(20) }] });
  assert.deepEqual({ firstId: session.firstId, minutes: session.minutes }, { firstId: "a", minutes: 30 });
  // another teacher's or a group room is not part of it
  const mixed = core.sessionOf({ invitationId: "b", after: { teacherUid: "t1", studentId: "s1", respondedAt: iso(0), closedAt: iso(10) },
    invitations: [{ id: "x", status: "closed", teacherUid: "t2", studentId: "s1", respondedAt: iso(-12), closedAt: iso(-2) }, { id: "g", roomKey: "grp", status: "closed", teacherUid: "t1", studentId: "s1", respondedAt: iso(-12), closedAt: iso(-2) }] });
  assert.equal(mixed.minutes, 10);
  // the session's earlier „märgi” decided it; its 'skip' wins over a long reconnect
  const markedBefore = fakeDb(seed(room("inv0", -22, 12, { endMark: "held" })));
  assert.equal((await autoMarkClosedRoom({ db: markedBefore, invitationId: "inv1", ...call(30), now: LATE })).reason, "session-marked");
  const skippedBefore = fakeDb(seed(room("inv0", -22, 12, { endMark: "skip" })));
  assert.equal((await autoMarkClosedRoom({ db: skippedBefore, invitationId: "inv1", ...call(30), now: LATE })).reason, "teacher-skipped");
});

test("a group room is never marked, not by the call length and not ad hoc", async () => {
  const db = fakeDb(seed({ "students/s1": card }));
  assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv1", ...call(60, { roomKey: "group-room-7", ...unlinked }), now: LATE })).reason, "group");
  assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv1", ...held(60, { roomKey: "group-room-7", ...unlinked }), now: LATE })).reason, "group");
  assert.ok(!wrote(db));
});

test("(c) „märgi” + a one-off already „Toimunud” in the calendar without a record: its record (same id), once", async () => {
  const db = fakeDb(seed({ "schedule/e1": { ...entry, status: "Toimunud" } }));
  const result = await autoMarkClosedRoom({ db, invitationId: "inv1", ...held(40, unlinked), now: LATE });
  assert.deepEqual(result, { status: "marked", reason: "", lessonId: "schedule_e1_2026-11-03_s1", adHoc: false, via: "marked-unbilled" });
  const record = db.store.get("lessons/schedule_e1_2026-11-03_s1");
  assert.equal(record.scheduleId, "e1");
  assert.equal(record.status, "Toimunud");
  assert.equal(record.duration, 45);
  assert.equal(notices(db).length, 1);
  assert.ok(![...db.store.keys()].some((path) => path.startsWith("schedule/live_")));
  // linked by scheduleId the same way
  const linked = fakeDb(seed({ "schedule/e1": { ...entry, status: "Toimunud" } }));
  assert.equal((await autoMarkClosedRoom({ db: linked, invitationId: "inv1", ...closing(), now: NOW })).via, "marked-unbilled");
  // a record already there (manual or ours): nothing
  const size = db.store.size;
  assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv1", ...held(40, unlinked), now: LATE })).reason, "already-marked");
  assert.equal(db.store.size, size);
  // a series' marked occurrence is not (c): only one-off entries
  const series = fakeDb(seed({ "schedule/e1": { ...entry, recurring: true, day: "Tue", startDate: "2026-10-06", occurrenceStatuses: { [DAY]: { status: "Puudus_eta" } } }, "students/s1": card }));
  assert.equal((await autoMarkClosedRoom({ db: series, invitationId: "inv1", ...held(40, unlinked), now: LATE })).reason, "no-link");
});

test("(d) „märgi” and no lesson that day: a one-off ad-hoc entry + its record in the calendar's shapes, once per session", async () => {
  // the card's standard lesson is 45 min: the entry is 45 min whatever the call's length (52 here)
  const db = fakeDb({ "students/s1": card, "studentRevenuePlans/s1": { lessonMinutes: 45, lessonPriceCents: 2000 } });
  const result = await autoMarkClosedRoom({ db, invitationId: "inv1", ...held(52, unlinked), now: LATE });
  const scheduleId = "live_inv1";
  const lessonId = `schedule_${scheduleId}_2026-11-03_s1`;
  assert.deepEqual(result, { status: "marked", reason: "", lessonId, adHoc: true, via: "ad-hoc" });
  assert.deepEqual(db.store.get(`schedule/${scheduleId}`), {
    studentId: "s1", studentName: "Mia", teacher: "Anna", teacherUid: "t1", subject: "Eesti keel", date: DAY, day: "Tue", time: "10:02", duration: 45,
    recurring: false, online: true, roomId: "", status: "Toimunud", source: "live-classroom", scheduleVersion: 2, createdAt: DAY,
    createdAtIso: LATE.toISOString(), updatedAtIso: LATE.toISOString(), createdBy: "server", liveAdHoc: true, liveInvitationId: "inv1",
  });
  assert.deepEqual(db.store.get(`lessons/${lessonId}`), {
    scheduleId, occurrenceDate: DAY, studentId: "s1", studentName: "Mia", teacher: "Anna", teacherUid: "t1", subject: "Eesti keel",
    topic: "", topicLevel: "", topicModule: "", topicLessonId: "", notes: "", date: DAY, time: "10:02", duration: 45,
    status: "Toimunud", accountingSource: "crm_v2", createdAt: LATE.toISOString(), createdByUid: "t1", createdByName: "Anna",
    liveAutoMarked: true, liveInvitationId: "inv1",
  });
  const [notice] = notices(db);
  assert.equal(notice.meta.adHoc, true);
  assert.match(notice.label, /^✅ Отметил урок с Mia 03\.11\.2026 10:02 \(по звонку на сайте, 52 мин\)/);
  // a retry, and a reconnect of the same session ticked again: nothing new
  db.store.set("liveLessonInvitations/inv1", { ...held(52, unlinked).after, roomKey: "inv1" });
  const size = db.store.size;
  assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv1", ...held(52, unlinked), now: LATE })).reason, "already-marked");
  assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv2", ...held(10, { ...unlinked, roomKey: "inv2" }, 60), now: LATE })).reason, "already-marked");
  assert.equal(db.store.size, size);
  // a session's ad-hoc entry is named after its first room
  const reconnect = fakeDb({ "students/s1": card, ...room("inv0", -20, 10) });
  assert.equal((await autoMarkClosedRoom({ db: reconnect, invitationId: "inv1", ...held(30, unlinked), now: LATE })).lessonId, "schedule_live_inv0_2026-11-03_s1");
  assert.equal(reconnect.store.get("schedule/live_inv0").time, "09:42");
  // no revenue plan: the default 60 min
  assert.equal(reconnect.store.get("schedule/live_inv0").duration, 60);
  // length = the card's lesson (studentRevenuePlans.lessonMinutes), else 60 — never the call's length
  assert.deepEqual([{ lessonMinutes: 45 }, { lessonMinutes: 90 }, {}, null, { lessonMinutes: 0 }, { lessonMinutes: 500 }].map(core.adHocDuration), [45, 90, 60, 60, 60, 60]);
  const long = fakeDb({ "students/s1": card, "studentRevenuePlans/s1": { lessonMinutes: 60 } });
  await autoMarkClosedRoom({ db: long, invitationId: "inv1", ...held(150, unlinked), now: LATE });
  assert.equal(long.store.get("schedule/live_inv1").duration, 60);
  assert.equal(long.store.get("lessons/schedule_live_inv1_2026-11-03_s1").duration, 60);
  // „märgi” on a short call still counts, with the card's length
  const short = fakeDb({ "students/s1": card });
  assert.equal((await autoMarkClosedRoom({ db: short, invitationId: "inv1", ...held(8, unlinked), now: LATE })).adHoc, true);
  assert.equal(short.store.get("schedule/live_inv1").duration, 60);
});

test("(d) is not used when the card is not the teacher's, the day has a lesson with this teacher, or there was no accepted call", async () => {
  const notMine = fakeDb({ "students/s1": { name: "Mia", active: true, teacherUid: "t2" } });
  assert.equal((await autoMarkClosedRoom({ db: notMine, invitationId: "inv1", ...held(50, unlinked), now: LATE })).reason, "other-teacher");
  const coTeacher = fakeDb({ "students/s1": { name: "Mia", active: true, teacherUid: "t2", teacherUids: ["t2", "t1"] } });
  assert.equal((await autoMarkClosedRoom({ db: coTeacher, invitationId: "inv1", ...held(50, unlinked), now: LATE })).adHoc, true);
  const own = { "students/s1": { name: "Mia", active: true, teacherUid: "t1" } };
  // a lesson with this teacher later that day, a cancelled one, an absence: the calendar decides, not a new entry
  for (const other of [{ ...entry, time: "18:00" }, { ...entry, status: "Tühistatud" }, { ...entry, status: "Puudus_eta" }]) {
    const db = fakeDb({ ...own, "schedule/e1": other });
    assert.equal((await autoMarkClosedRoom({ db, invitationId: "inv1", ...held(50, unlinked), now: LATE })).reason, "no-link");
    assert.ok(!wrote(db));
  }
  // a closed period and an archived card stop it too
  const locked = fakeDb({ ...own, [`financialLockedDates/${DAY}`]: { date: DAY } });
  assert.equal((await autoMarkClosedRoom({ db: locked, invitationId: "inv1", ...held(50, unlinked), now: LATE })).reason, "period-closed");
  assert.ok(!locked.store.has("schedule/live_inv1"));
  // the teacher's mark without respondedAt: no start time to write
  const noStart = fakeDb(own);
  assert.equal((await autoMarkClosedRoom({ db: noStart, invitationId: "inv1", ...closing({ ...unlinked, respondedAt: undefined, createdAt: "2026-11-03T08:00:00.000Z" }), now: NOW })).reason, "no-link");
});
