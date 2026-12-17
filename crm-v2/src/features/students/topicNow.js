// Design 2.0 prototype (ASTRA Design 2.0 §4): under the next step — the current topic and ONE concrete result.
// The result is shown only when there is evidence: a „Kasuta” (transfer) sheet of a lesson that the student finished
// and the teacher reviewed (grade ≥ 4; without a grade ≥ 80 %). Until the teacher confirms the GOAL itself, the line
// says „Õpetaja vaatas töö üle”, not „confirmed” (Astra 17.12). Without evidence the card says what will appear after the first
// lessons. Teacher's private notes are never read here. A V7 lesson (id b1v7-*) after the first one adds „Meenuta oma
// otsust”: the carry-over of decisions is manual for now, with a fallback for a learner who missed the lesson.
const canDoOf = (sheet) => String(sheet?.worksheetDoc?.meta?.canDo || '').trim();
const time = (value) => (value ? new Date(value).getTime() || 0 : 0);

export function topicNow({ sheets = [], submissions = [] } = {}) {
  const byLesson = new Map();
  for (const sheet of sheets) {
    if (!sheet.lessonId) continue;
    const entry = byLesson.get(sheet.lessonId) || { lessonId: sheet.lessonId, title: sheet.lessonTitle || '', canDo: '', assignedAt: 0, sheets: [] };
    entry.sheets.push(sheet);
    entry.canDo = entry.canDo || canDoOf(sheet);
    entry.assignedAt = Math.max(entry.assignedAt, time(sheet.assignedAt));
    byLesson.set(sheet.lessonId, entry);
  }
  const lessons = [...byLesson.values()].sort((a, b) => b.assignedAt - a.assignedAt);
  const current = lessons[0] || null;
  // a worksheet submission IS the assignment document: match by its id only (never by a title — two lessons can share one)
  const reviewed = (sheet) => submissions.find((item) => item.id === sheet.id) || (sheet.reviewStatus ? sheet : null);
  const proof = lessons
    .map((lesson) => {
      const transfer = lesson.sheets.find((sheet) => sheet.phase === 'transfer' && sheet.status === 'done');
      const review = transfer ? reviewed(transfer) : null;
      // the teacher's grade decides when there is one (a 2 with 80 % is NOT good); only without a grade the score counts
      const graded = review && review.teacherGrade != null && review.teacherGrade !== '';
      const good = review && review.reviewStatus === 'reviewed' && (graded ? Number(review.teacherGrade) >= 4 : Number(review.percentage) >= 80);
      return good && lesson.canDo ? { lessonId: lesson.lessonId, canDo: lesson.canDo, at: time(review.reviewedAt || review.completedAt) } : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.at - a.at)[0] || null;
  const v7 = current && /^b1v7-0*(\d+)$/.exec(current.lessonId);
  const recall = v7 && Number(v7[1]) > 1 ? { lesson: Number(v7[1]) - 1 } : null;
  return { current, proof, recall };
}

// Design 2.0 „B”: the teacher's latest written comment on a reviewed work, shown under the next step for two weeks.
// Only what the student already sees on the work itself (teacherFeedback of a reviewed submission) — nothing new is opened.
export function latestTeacherNote(submissions = [], today = '', days = 14) {
  const since = today ? new Date(new Date(`${today}T12:00:00Z`).getTime() - days * 86400000).toISOString() : '';
  const item = submissions
    .filter((entry) => entry?.reviewStatus === 'reviewed' && String(entry.teacherFeedback || '').trim() && String(entry.reviewedAt || '') >= since)
    .sort((a, b) => String(b.reviewedAt).localeCompare(String(a.reviewedAt)))[0];
  if (!item) return null;
  const text = String(item.teacherFeedback).trim();
  return { text: text.length > 160 ? `${text.slice(0, 157).trimEnd()}…` : text, title: String(item.title || item.worksheetTitle || 'Tööleht') };
}
