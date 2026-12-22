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
// v2 (owner 2026-12-22 „если ученик зашел на урок через сайт, то урок бы отмечался”): a room is held when the teacher
// ticked „märgi” (endMark 'held') OR, without any end mark, the accepted call lasted 20…180 min (respondedAt → closedAt);
// 'skip' always wins. Linking: (a) the room's scheduleId, (b) the student's one planned lesson with this teacher ±3 h,
// (c) a one-off lesson with this teacher ±3 h already „Toimunud” in the calendar but never written to `lessons` (so
// never billed), (d) no lesson of this student with this teacher on that date at all → a one-off calendar entry
// `schedule/live_<invitationId>` (liveAdHoc) is created with the record. (c)/(d)/call-length marks leave an activityLog
// `lesson.auto_marked_live` for the teacher (there is no server-side Telegram outbox for teachers).
// Pure: the trigger (live-auto-mark.js) reads Firestore and hands the data in.

const TIME_ZONE = "Europe/Tallinn";
const WINDOW_MINUTES = 180;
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

/**
 * Did the closed 1:1 room count as a lesson? → { held: true, byCall, minutes } | { held: false, reason }
 * `minutes`: the accepted call's length (respondedAt → closedAt, or `now` when closedAt is not there yet), or null.
 */
function heldDecision({ after = {}, now = new Date() }) {
  if (after.endMark === "skip") return { held: false, reason: "teacher-skipped" };
  const responded = toDate(after.respondedAt);
  const closed = toDate(after.closedAt) || toDate(now);
  const minutes = responded && closed ? Math.round((closed.getTime() - responded.getTime()) / 60000) : null;
  if (after.endMark === "held") return { held: true, byCall: false, minutes };
  if (minutes === null) return { held: false, reason: "no-end-mark" };
  if (minutes < MIN_CALL_MINUTES) return { held: false, reason: "short-call" };
  if (minutes > MAX_CALL_MINUTES) return { held: false, reason: "stale-room" };
  return { held: true, byCall: true, minutes };
}

// the length written on an ad-hoc calendar entry: the call rounded to 15 min, 30…120
function adHocDuration(minutes) {
  const rounded = Math.round((Number(minutes) || 0) / 15) * 15;
  return Math.min(120, Math.max(30, rounded));
}

const near = (entry, startMinutes) => {
  const lessonMinutes = minutesOf(entry.time);
  return lessonMinutes === null || startMinutes === null || Math.abs(lessonMinutes - startMinutes) <= WINDOW_MINUTES;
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
 * → { ok: true, entry, occurrenceDate, via, byCall, minutes } | { ok: true, adHoc: true, occurrenceDate, time, duration, via: 'ad-hoc', byCall, minutes }
 *   | { ok: false, reason }
 * `via`: 'schedule' (a), 'window' (b), 'marked-unbilled' (c), 'ad-hoc' (d). `entries`: the student's schedule entries.
 */
function resolveOccurrence({ invitationId, before = {}, after = {}, entries = [], now = new Date() }) {
  if (after.status !== "closed" || before.status === "closed") return { ok: false, reason: "not-closing" };
  if (after.roomKey && after.roomKey !== invitationId) return { ok: false, reason: "group" };
  const held = heldDecision({ after, now });
  if (!held.held) return { ok: false, reason: held.reason };
  const extra = { byCall: held.byCall, minutes: held.minutes };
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
    if (markedOneOff(entry, after.occurrenceDate)) return { ok: true, entry, occurrenceDate: after.occurrenceDate, via: "marked-unbilled", ...extra };
    return { ok: false, reason: "not-planned" };
  }
  // (b) a room started from the Live Classroom page: the student's one planned lesson with this teacher within ±3 h
  const responded = toDate(after.respondedAt);
  const started = tallinnLocal(responded || toDate(after.createdAt) || after.createdAtIso);
  if (!started) return { ok: false, reason: "no-link" };
  const startMinutes = minutesOf(started.time);
  const mine = entries.filter((entry) => own(entry) && entry.teacherUid === after.teacherUid);
  const planned = mine.filter((entry) => plannedOn(entry, started.date) && near(entry, startMinutes));
  if (planned.length > 1) return { ok: false, reason: "ambiguous" };
  if (planned.length === 1) return { ok: true, entry: planned[0], occurrenceDate: started.date, via: "window", ...extra };
  // (c) a one-off lesson already „Toimunud” but never written to `lessons` (the transaction checks the record)
  const marked = mine.filter((entry) => markedOneOff(entry, started.date) && near(entry, startMinutes));
  if (marked.length > 1) return { ok: false, reason: "ambiguous" };
  if (marked.length === 1) return { ok: true, entry: marked[0], occurrenceDate: started.date, via: "marked-unbilled", ...extra };
  // (d) no lesson of this student with this teacher on that date at all (any time, any status — a cancelled, absent,
  // excluded or far-off one stops it: that is a moved / extra lesson for the calendar, not a guess): an ad-hoc one-off
  // entry, dated by the moment the student came in (respondedAt only — never a guessed start)
  if (mine.some((entry) => onDateAnyStatus(entry, started.date))) return { ok: false, reason: "no-link" };
  if (!responded || held.minutes === null) return { ok: false, reason: "no-link" };
  return { ok: true, adHoc: true, occurrenceDate: started.date, time: started.time, duration: adHocDuration(held.minutes), via: "ad-hoc", ...extra };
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
function adHocEntry({ invitationId, invitation = {}, student = {}, found, nowIso }) {
  const date = found.occurrenceDate;
  const subject = subjectFromStudent(student, invitation.teacherUid);
  return {
    id: adHocScheduleId(invitationId),
    studentId: invitation.studentId,
    studentName: clean(student.name || invitation.studentName, 160),
    teacher: clean(invitation.teacherName || student.teacher, 160),
    teacherUid: invitation.teacherUid,
    ...(subject ? { subject } : {}),
    date,
    day: DAY_IDS[new Date(`${date}T12:00:00Z`).getUTCDay()],
    time: found.time,
    duration: found.duration,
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

module.exports = { WINDOW_MINUTES, MIN_CALL_MINUTES, MAX_CALL_MINUTES, heldDecision, adHocDuration, adHocScheduleId, adHocEntry, teachesStudent, subjectFromStudent, needsNotice, noticeText, noticeRecord, lessonDocumentId, tallinnLocal, occursOn, statusOn, plannedOn, resolveOccurrence, alreadyMarked, lessonRecord, activityRecord };
