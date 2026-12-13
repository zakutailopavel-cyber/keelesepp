// Errors that count (kontrollija 2026-12-10, before the new analyser goes on the school Mac): the Mac marks an error
// `unsure` when the sentence had words the transcriber was unsure of, when its second look found the correction
// doubtful, or when the GEC guard sent it to a person (`guard` = the reason, always with `unsure: true`). The teacher
// still sees such an error („kontrolli salvestisest”), but it never enters a number: percentages, levels, trends,
// topic counts, the parent's month report. Every place in the CRM that counts the analysis errors uses
// `countableErrors()`; every place that turns errors into homework or practice uses `isUnsureError()` to leave them out.

/** true for an error the Mac was not sure of (`unsure: true`, a non-empty list of unsure word indexes, or a guard mark) */
export function isUnsureError(error) {
  if (!error || typeof error !== 'object') return false;
  if (error.unsure === true) return true;
  if (Array.isArray(error.unsure) && error.unsure.length > 0) return true;
  return Boolean(error.guard);
}

/** the errors that count in percentages, levels, trends and topic counts: the list without unsure ones */
export function countableErrors(errors) {
  return (Array.isArray(errors) ? errors : []).filter((e) => e && !isUnsureError(e));
}
