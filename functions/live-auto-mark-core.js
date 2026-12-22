"use strict";

// Live Classroom → server-side „Tund toimus” (owner 2026-11-09: marks failed silently when the teacher's tab closed or
// the calendar was opened on another device — the old path only handed the mark to the same browser's calendar,
// crm-v2/src/features/live-classroom/lessonHandoff.js, which stays as the fallback).
//
// When a 1:1 room is closed with the teacher's „märgi toimunuks” (invitation `endMark: 'held'`), the server writes the
// very record the calendar's „Tund toimus” writes (crm-v2 services/firebase/lessons.js completeFromSchedule): the same
// document id `schedule_<scheduleId>_<date>_<studentId>`, `accountingSource: 'crm_v2'`, status „Toimunud”, the schedule
// status of a one-off lesson, an activityLog entry — so syncLessonTokens, invoices and payroll see it like a manual mark.
// Never for a group room, never in a closed financial period, never twice, never „Puudus_eta” (an absence stays the
// teacher's own mark in the calendar).
//
// v2 (owner 2026-12-22 „если ученик зашел на урок через сайт, то урок бы отмечался”, tightened after a second-opinion
// review). Rooms of the same student + teacher less than 30 min apart are one session (reconnects); its length is the
// overlap of the teacher's and the student's presence (createdAt…closedAt ∩ respondedAt…closedAt), summed over the
// session. 'skip' always wins.
// - The teacher's „märgi” (endMark 'held'): (a) the room's scheduleId, (b) the student's one planned lesson with this
//   teacher ±3 h, (c) a one-off lesson with this teacher ±3 h already „Toimunud” in the calendar but never written to
//   `lessons` (never billed), (d) no lesson of this student with this teacher on that date at all → a one-off calendar
//   entry `schedule/live_<first room of the session>` (liveAdHoc) with the record.
// - No end mark (tab closed) and a session of 20…180 min: only an unambiguous link — (a) planned, or exactly one planned
//   lesson with this teacher ±90 min. Nothing in the calendar that day → no entry is invented; the teacher is asked
//   (activityLog `lesson.auto_mark_needs_confirm`).
// Call-length / (c) / (d) marks leave an activityLog `lesson.auto_marked_live` for the teacher (there is no server-side
// Telegram outbox for teachers). One session never gets two marks (same lesson id / ad-hoc id from the first room).
// Pure: the trigger (live-auto-mark.js) reads Firestore and hands the data in.

const TIME_ZONE = "Europe/Tallinn";
const WINDOW_MINUTES = 180;
// the no-button path (call length only) links a planned lesson only this close to the session's start
const CALL_WINDOW_MINUTES = 90;
// rooms of the same student + teacher this close together are one session (reconnects)
const SESSION_GAP_MINUTES = 30;
// a call without the teacher's end mark counts as a lesson from 20 min; over 3 h the room was left open (closed later)
const MIN_CALL_MINUTES = 20;
const MAX_CALL_MINUTES = 180;
const DAY_IDS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const RESULT_STATUSES = new Set(["Toimunud", "Puudus_eta", "Puudus_p"]);
const isoDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(String(value || ""));

// the same id as the client's accountingLessonId(`schedule_${id}`, date, studentId)
function lessonDocumentId(scheduleId, occurrenceDate, studentId) {
  return `schedule_${scheduleId}_${occurrenceDate}_${studentId}`.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 240);
}

// UTC instant → the school's local { date, time }
function tallinnLocal(value) {
  const at = value instanceof Date ? value : new Date(value || "");
  if (Number.isNaN(at.getTime())) return null;
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", { timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
    .formatToParts(at).map((part) => [part.type, part.value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, time: `${parts.hour === "24" ? "00" : parts.hour}:${parts.minute}` };
}
const minutesOf = (time) => {
  const match = /^(\d{1,2}):(\d{2})/.exec(String(time || ""));
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};

// crm-v2 features/calendar/calendarView.js eventOccursOn + occurrenceStatus, for one entry and one date
function occursOn(event, date) {
  if (!event || event.status === "Tühistatud") return false;
  if (!event.recurring) return (event.date || "") === date;
  const start = event.startDate || event.date;
  if (!start || date < start || (event.endDate && date > event.endDate)) return false;
  if ((event.excludedDates || []).includes(date)) return false;
  const weekday = (value) => new Date(`${value}T12:00:00Z`).getUTCDay();
  return (event.day || DAY_IDS[weekday(start)]) === DAY_IDS[weekday(date)];
}
function statusOn(event, date) {
  const occurrence = event.occurrenceStatuses?.[date];
  if (occurrence?.status) return occurrence.status;
  if (!event.recurring || !RESULT_STATUSES.has(event.status)) return event.status || "Planeeritud";
  return (event.lessonOccurrenceDate || event.date) === date ? event.status : "Planeeritud";
}
const plannedOn = (event, date) => occursOn(event, date) && statusOn(event, date) === "Planeeritud";

// a timestamp-like value (Firestore Timestamp, Date, ISO string, millis) → Date or null
function toDate(value) {
  if (!value) return null;
  if (typeof value.toDate === "function") return value.toDate();
  if (typeof value === "object" && Number.isFinite(value.seconds)) return new Date(value.seconds * 1000);
  const at = new Date(value);
  return Number.isNaN(at.getTime()) ? null : at;
}

const millisOf = (value) => toDate(value)?.getTime() ?? null;
const oneToOne = (invitation) => !invitation.roomKey || invitation.roomKey === invitation.id;

/**
 * The session the closing room belongs to: the student's 1:1 rooms with this teacher whose presence overlaps are less
 * than 30 min apart. A room's presence = teacher (createdAt…closedAt) ∩ student (respondedAt…closedAt); the closing room
 * without closedAt yet ends at `now`.
 * → { firstId, ids, start: Date | null, minutes: number | null, marks: { [id]: endMark }, markedIds }
 * `invitations`: the student's invitations (id + data); the closing one is taken from `after`.
 */
function sessionOf({ invitationId, after = {}, invitations = [], now = new Date() }) {
  const current = { ...after, id: invitationId };
  const all = [current, ...invitations.filter((item) => item.id !== invitationId)];
  const interval = (item) => {
    const start = Math.max(millisOf(item.respondedAt) ?? NaN, millisOf(item.createdAt) ?? millisOf(item.createdAtIso) ?? -Infinity);
    const end = millisOf(item.closedAt) ?? (item.id === invitationId ? millisOf(now) : null);
    return Number.isFinite(start) && Number.isFinite(end) && end > start ? { id: item.id, start, end, endMark: item.endMark || "", autoMarked: item.autoMark?.status === "marked" } : null;
  };
  const mine = interval(current);
  if (!mine) return { firstId: invitationId, ids: [invitationId], start: toDate(after.respondedAt), minutes: null, marks: { [invitationId]: after.endMark || "" }, markedIds: [] };
  const rooms = all
    .filter((item) => item.id === invitationId || (item.status === "closed" && item.teacherUid === after.teacherUid && item.studentId === after.studentId && oneToOne(item)))
    .map(interval).filter(Boolean).sort((left, right) => left.start - right.start);
  // chains: the next room starts within 30 min of the end of everything before it
  let chain = [];
  let chainEnd = -Infinity;
  let found = null;
  for (const room of rooms) {
    if (chain.length && room.start - chainEnd > SESSION_GAP_MINUTES * 60000) {
      if (chain.some((item) => item.id === invitationId)) { found = chain; break; }
      chain = [];
      chainEnd = -Infinity;
    }
    chain.push(room);
    chainEnd = Math.max(chainEnd, room.end);
  }
  if (!found) found = chain;
  // the union of the presences (overlapping rooms count once)
  let total = 0;
  let cursor = -Infinity;
  for (const room of found) {
    const from = Math.max(room.start, cursor);
    if (room.end > from) total += room.end - from;
    cursor = Math.max(cursor, room.end);
  }
  return {
    firstId: found[0].id,
    ids: found.map((room) => room.id),
    start: new Date(found[0].start),
    minutes: Math.round(total / 60000),
    marks: Object.fromEntries(found.map((room) => [room.id, room.endMark])),
    // rooms of the session the server already marked a lesson for
    markedIds: found.filter((room) => room.autoMarked && room.id !== invitationId).map((room) => room.id),
  };
}

/**
 * Did the closed 1:1 room count as a lesson? → { held: true, byCall, minutes } | { held: false, reason }
 * 'skip' (on this room or, without a mark here, any room of the session) always wins; 'held' on this room is the
 * teacher's word; else the session's presence must be 20…180 min, and a session another room of which was ticked
 * 'held' or already auto-marked was decided there.
 */
function heldDecision({ after = {}, session = null, invitationId = "", now = new Date() }) {
  const own = session || sessionOf({ invitationId, after, now });
  if (after.endMark === "skip") return { held: false, reason: "teacher-skipped" };
  if (after.endMark === "held") return { held: true, byCall: false, minutes: own.minutes };
  const others = Object.entries(own.marks || {}).filter(([id]) => id !== invitationId).map(([, mark]) => mark);
  if (others.includes("skip")) return { held: false, reason: "teacher-skipped" };
  if (others.includes("held") || (own.markedIds || []).length) return { held: false, reason: "session-marked" };
  if (own.minutes === null) return { held: false, reason: "no-end-mark" };
  if (own.minutes < MIN_CALL_MINUTES) return { held: false, reason: "short-call" };
  if (own.minutes > MAX_CALL_MINUTES) return { held: false, reason: "stale-room" };
  return { held: true, byCall: true, minutes: own.minutes };
}

// the length written on an ad-hoc calendar entry: the card's standard lesson (studentRevenuePlans.lessonMinutes, else
// 60) — never the call's length, so a long call is not billed as a 75- or 120-minute lesson (owner 2026-12-23)
function adHocDuration(plan) {
  const minutes = Math.round(Number(plan?.lessonMinutes) || 0);
  return minutes >= 5 && minutes <= 240 ? minutes : 60;
}

const near = (entry, startMinutes, window = WINDOW_MINUTES) => {
  const lessonMinutes = minutesOf(entry.time);
  return lessonMinutes === null || startMinutes === null || Math.abs(lessonMinutes - startMinutes) <= window;
};
// a one-off lesson already „Toimunud” in the calendar on that date (the status was set, the record never written)
const markedOneOff = (entry, date) => !entry.recurring && (entry.date || "") === date && entry.status === "Toimunud";
// any lesson of the entry on that date, whatever its status (cancelled too): then no ad-hoc entry is invented
function onDateAnyStatus(event, date) {
  if (!event) return false;
  if (!event.recurring) return (event.date || "") === date;
  return occursOn({ ...event, status: "" }, date) || Boolean(event.occurrenceStatuses?.[date]) || (event.excludedDates || []).includes(date);
}

/**
 * Which calendar occurrence the closed room belongs to, or why none.
 * → { ok: true, entry, occurrenceDate, via, byCall, minutes, session }
 *   | { ok: true, adHoc: true, occurrenceDate, time, via: 'ad-hoc', byCall: false, minutes, session }
 *   | { ok: false, reason, confirm? } — `confirm` ({ occurrenceDate, time, minutes, session }) when a call without the
 *     teacher's mark had no calendar lesson at all: the teacher is asked, nothing is written.
 * `via`: 'schedule' (a), 'window' (b), 'marked-unbilled' (c), 'ad-hoc' (d). `entries`: the student's schedule entries;
 * `invitations`: the student's other Live Classroom invitations (for the session).
 */
function resolveOccurrence({ invitationId, before = {}, after = {}, entries = [], invitations = [], now = new Date() }) {
  if (after.status !== "closed" || before.status === "closed") return { ok: false, reason: "not-closing" };
  if (after.roomKey && after.roomKey !== invitationId) return { ok: false, reason: "group" };
  const session = sessionOf({ invitationId, after, invitations, now });
  const held = heldDecision({ after, session, invitationId, now });
  if (!held.held) return { ok: false, reason: held.reason };
  const byCall = held.byCall;
  const extra = { byCall, minutes: held.minutes, session };
  if (!after.studentId || !after.teacherUid) return { ok: false, reason: "no-link" };
  const own = (entry) => entry && !entry.isGroup && entry.studentId === after.studentId;
  // (a) the lesson the room was started from (calendar „Alusta tundi”)
  if (after.scheduleId) {
    const entry = entries.find((item) => item.id === after.scheduleId);
    if (!own(entry) || !isoDate(after.occurrenceDate)) return { ok: false, reason: "no-link" };
    // only the teacher's own calendar lesson (security audit 2026-12-01: a co-teacher of the card could link another
    // teacher's scheduleId and get that lesson marked held and billed); a substitute marks it in the calendar by hand
    if (!entry.teacherUid || entry.teacherUid !== after.teacherUid) return { ok: false, reason: "other-teacher" };
    if (plannedOn(entry, after.occurrenceDate)) return { ok: true, entry, occurrenceDate: after.occurrenceDate, via: "schedule", ...extra };
    if (!byCall && markedOneOff(entry, after.occurrenceDate)) return { ok: true, entry, occurrenceDate: after.occurrenceDate, via: "marked-unbilled", ...extra };
    return { ok: false, reason: "not-planned" };
  }
  // (b) a room started from the Live Classroom page: the student's one planned lesson with this teacher near the start
  // of the session (±3 h after the teacher's „märgi”, ±90 min on the call length alone)
  const responded = toDate(after.respondedAt);
  const startAt = session.start || responded || toDate(after.createdAt) || toDate(after.createdAtIso);
  const started = tallinnLocal(startAt);
  if (!started) return { ok: false, reason: "no-link" };
  const startMinutes = minutesOf(started.time);
  const window = byCall ? CALL_WINDOW_MINUTES : WINDOW_MINUTES;
  const mine = entries.filter((entry) => own(entry) && entry.teacherUid === after.teacherUid);
  const planned = mine.filter((entry) => plannedOn(entry, started.date) && near(entry, startMinutes, window));
  if (planned.length > 1) return { ok: false, reason: "ambiguous" };
  if (planned.length === 1) return { ok: true, entry: planned[0], occurrenceDate: started.date, via: "window", ...extra };
  const nothingThatDay = !mine.some((entry) => onDateAnyStatus(entry, started.date));
  // without the teacher's „märgi” only a planned lesson is linked; an empty day is asked, never invented
  if (byCall) {
    if (nothingThatDay && responded) return { ok: false, reason: "needs-confirm", confirm: { occurrenceDate: started.date, time: started.time, minutes: held.minutes, session } };
    return { ok: false, reason: "no-link" };
  }
  // (c) a one-off lesson already „Toimunud” but never written to `lessons` (the transaction checks the record)
  const marked = mine.filter((entry) => markedOneOff(entry, started.date) && near(entry, startMinutes));
  if (marked.length > 1) return { ok: false, reason: "ambiguous" };
  if (marked.length === 1) return { ok: true, entry: marked[0], occurrenceDate: started.date, via: "marked-unbilled", ...extra };
  // (d) no lesson of this student with this teacher on that date at all (any time, any status — a cancelled, absent,
  // excluded or far-off one stops it: that is a moved / extra lesson for the calendar, not a guess): an ad-hoc one-off
  // entry, dated by the moment the student came in (respondedAt only — never a guessed start)
  if (!nothingThatDay) return { ok: false, reason: "no-link" };
  if (!responded || held.minutes === null) return { ok: false, reason: "no-link" };
  return { ok: true, adHoc: true, occurrenceDate: started.date, time: started.time, via: "ad-hoc", ...extra };
}

const adHocScheduleId = (invitationId) => `live_${invitationId}`.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 200);

// does this teacher teach the card (firestore.rules staffCanAccessStudent: teacherUid / teacherUids)
const teachesStudent = (student = {}, teacherUid = "") => Boolean(teacherUid)
  && (student.teacherUid === teacherUid || (Array.isArray(student.teacherUids) && student.teacherUids.includes(teacherUid)));

// crm-v2 features/calendar/calendarView.js lessonSubjectOf, for a lesson without its own subject
function subjectFromStudent(student = {}, teacherUid = "") {
  const tracks = (student.enrollments || []).filter((track) => track && track.active !== false && track.subject);
  return tracks.find((track) => track.teacherUid && track.teacherUid === teacherUid)?.subject
    || (tracks.length === 1 ? tracks[0].subject : "")
    || String(student.subject || "");
}

/**
 * (d) the one-off calendar entry for a lesson held in Live Classroom without one — the field shape of the calendar's
 * own create (crm-v2 services/firebase/schedule.js payload + create), plus who made it and why.
 */
function adHocEntry({ invitationId, invitation = {}, student = {}, plan = null, found, nowIso }) {
  const date = found.occurrenceDate;
  const subject = subjectFromStudent(student, invitation.teacherUid);
  return {
    id: adHocScheduleId(found.session?.firstId || invitationId),
    studentId: invitation.studentId,
    studentName: clean(student.name || invitation.studentName, 160),
    teacher: clean(invitation.teacherName || student.teacher, 160),
    teacherUid: invitation.teacherUid,
    ...(subject ? { subject } : {}),
    date,
    day: DAY_IDS[new Date(`${date}T12:00:00Z`).getUTCDay()],
    time: found.time,
    duration: adHocDuration(plan),
    recurring: false,
    online: true,
    roomId: "",
    status: "Toimunud",
    source: "live-classroom",
    scheduleVersion: 2,
    createdAt: date,
    createdAtIso: nowIso,
    updatedAtIso: nowIso,
    createdBy: "server",
    liveAdHoc: true,
    liveInvitationId: invitationId,
  };
}

// another record already says what happened to this lesson (any id: an older journal entry of that student that day
// with this schedule id, or with this teacher at about this time)
function alreadyMarked({ entry, occurrenceDate, records = [] }) {
  const lessonMinutes = minutesOf(entry.time);
  return records.some((record) => {
    const date = record.occurrenceDate || record.date;
    if (date !== occurrenceDate || record.studentId !== entry.studentId) return false;
    if (record.scheduleId) return record.scheduleId === entry.id;
    if (record.teacherUid && entry.teacherUid && record.teacherUid !== entry.teacherUid) return false;
    const recordMinutes = minutesOf(record.time);
    return recordMinutes === null || lessonMinutes === null || Math.abs(recordMinutes - lessonMinutes) <= 15;
  });
}

const clean = (value, max) => String(value ?? "").trim().slice(0, max);

/**
 * The lesson record, exactly the fields of completeFromSchedule's „Tund toimus” (+ liveAutoMarked / liveInvitationId).
 */
function lessonRecord({ entry, occurrenceDate, invitationId, invitation = {}, note = "", nowIso }) {
  return {
    scheduleId: entry.id,
    occurrenceDate,
    studentId: entry.studentId,
    studentName: clean(entry.studentName || invitation.studentName, 160),
    teacher: clean(entry.teacher || invitation.teacherName, 160),
    teacherUid: entry.teacherUid || invitation.teacherUid || "",
    subject: entry.subject || "Eesti keel",
    topic: "",
    topicLevel: "",
    topicModule: "",
    topicLessonId: "",
    notes: clean(note, 1000),
    date: occurrenceDate,
    time: entry.time || "",
    duration: Math.max(5, Number(entry.duration) || 60),
    status: "Toimunud",
    accountingSource: "crm_v2",
    createdAt: nowIso,
    createdByUid: invitation.teacherUid || "",
    createdByName: clean(invitation.teacherName, 160),
    liveAutoMarked: true,
    liveInvitationId: invitationId,
  };
}

function activityRecord({ record, lessonId, nowIso }) {
  return {
    type: "lesson.completed",
    label: `${record.studentName || "Õpilane"} tund märgitud toimunuks (Live Classroom)`,
    studentId: record.studentId,
    studentName: record.studentName || "",
    byUid: record.createdByUid,
    byName: record.createdByName,
    byRole: "system",
    createdAt: nowIso,
    date: record.date,
    meta: { lessonId, scheduleId: record.scheduleId, invitationId: record.liveInvitationId, auto: true },
  };
}

const dotted = (date) => (isoDate(date) ? `${date.slice(8, 10)}.${date.slice(5, 7)}.${date.slice(0, 4)}` : String(date || ""));

// the teacher's notice (owner 2026-12-22) when the server marked a lesson the teacher did not tick (call length) or
// one it had to find or create itself (c)/(d); there is no server-side Telegram outbox for teachers, so it goes to the
// activity log, addressed by teacherUid
function noticeText({ record, minutes }) {
  const length = Number.isFinite(minutes) ? `, ${minutes} мин` : "";
  return `✅ Отметил урок с ${record.studentName || "учеником"} ${dotted(record.date)} ${record.time || ""} (по звонку на сайте${length}). Если урока не было — сними отметку в календаре.`.replace(/\s+\(/, " (");
}
const needsNotice = (found) => Boolean(found && (found.byCall || found.via === "marked-unbilled" || found.via === "ad-hoc"));
function noticeRecord({ record, lessonId, found, nowIso }) {
  return {
    type: "lesson.auto_marked_live",
    label: noticeText({ record, minutes: found.minutes }),
    studentId: record.studentId,
    studentName: record.studentName || "",
    teacherUid: record.teacherUid || "",
    byUid: "",
    byName: "Live Classroom",
    byRole: "system",
    createdAt: nowIso,
    date: record.date,
    meta: { lessonId, scheduleId: record.scheduleId, invitationId: record.liveInvitationId, via: found.via, byCall: Boolean(found.byCall), minutes: Number.isFinite(found.minutes) ? found.minutes : null, adHoc: found.via === "ad-hoc", auto: true },
  };
}

// a call without the teacher's mark and without any calendar lesson that day: the teacher decides (one notice per
// session — the id is the session's first room, a reconnect rewrites it)
const confirmNoticeId = (session, invitationId) => `liveConfirm_${session?.firstId || invitationId}`.replace(/[^A-Za-z0-9_-]/g, "_").slice(0, 200);
function confirmNoticeRecord({ invitationId, invitation = {}, confirm, nowIso }) {
  const minutes = Number.isFinite(confirm.minutes) ? confirm.minutes : null;
  return {
    type: "lesson.auto_mark_needs_confirm",
    label: `Был звонок с ${clean(invitation.studentName, 160) || "учеником"} ${dotted(confirm.occurrenceDate)} ${confirm.time}${minutes === null ? "" : ` (${minutes} мин)`}, урока нет в календаре — отметь, если урок был.`,
    studentId: invitation.studentId || "",
    studentName: clean(invitation.studentName, 160),
    teacherUid: invitation.teacherUid || "",
    byUid: "",
    byName: "Live Classroom",
    byRole: "system",
    createdAt: nowIso,
    date: confirm.occurrenceDate,
    meta: { invitationId, invitationIds: confirm.session?.ids || [invitationId], minutes, time: confirm.time, auto: true },
  };
}

module.exports = { WINDOW_MINUTES, CALL_WINDOW_MINUTES, SESSION_GAP_MINUTES, sessionOf, confirmNoticeId, confirmNoticeRecord, MIN_CALL_MINUTES, MAX_CALL_MINUTES, heldDecision, adHocDuration, adHocScheduleId, adHocEntry, teachesStudent, subjectFromStudent, needsNotice, noticeText, noticeRecord, lessonDocumentId, tallinnLocal, occursOn, statusOn, plannedOn, resolveOccurrence, alreadyMarked, lessonRecord, activityRecord };
