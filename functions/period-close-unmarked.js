"use strict";

// „Märkimata tunnid: N” at the month close (2026-12-25). The CRM's close dialog checks the month's unmarked lessons
// (crm-v2 features/calendar/unmarkedLessons.js: 1:1 and group, per teacher) and sends the result as `unmarkedCheck`;
// the server keeps it with the closure and in financialAudit. With unmarked lessons the close needs the admin's
// override reason. The server does not count again (the calendar expansion lives in crm-v2; see docs/LESSON_MARKING.md
// „Finance gate”). No student names: counts and teachers only.
const MIN_REASON = 5;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const text = (value, max) => String(value ?? "").trim().slice(0, max);
const count = (value) => Math.max(0, Math.min(100000, Math.floor(Number(value) || 0)));

// → { check } (null when the client sent none: an older CRM) or { error }
function cleanUnmarkedCheck(raw) {
  if (raw === undefined || raw === null) return { check: null };
  if (typeof raw !== "object" || Array.isArray(raw)) return { error: "Invalid unmarked lessons check" };
  const total = count(raw.count);
  const checkFailed = raw.checkFailed === true;
  const reason = text(raw.overrideReason, 500);
  const needsReason = total > 0 || checkFailed;
  if (needsReason && (raw.override !== true || reason.length < MIN_REASON)) {
    return { error: "Unmarked lessons in the period: mark them or give an override reason" };
  }
  const teachers = (Array.isArray(raw.teachers) ? raw.teachers : []).slice(0, 30)
    .filter((row) => row && typeof row === "object")
    .map((row) => ({ teacherUid: text(row.teacherUid, 128), teacher: text(row.teacher, 160), count: count(row.count) }));
  return {
    check: {
      count: total,
      groupCount: count(raw.groupCount),
      from: ISO_DATE.test(String(raw.from || "")) ? raw.from : "",
      to: ISO_DATE.test(String(raw.to || "")) ? raw.to : "",
      checkFailed,
      teachers,
      override: needsReason,
      overrideReason: needsReason ? reason : "",
    },
  };
}

module.exports = { cleanUnmarkedCheck, MIN_REASON };
