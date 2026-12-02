import { groupCalendarEvents } from '../calendar/calendarView.js';

// the card's group lessons as schedule entries (owner 2026-12-02: „у ученика, который зачислен на группу, в «Tulevased
// tunnid» должны быть прописаны эти уроки”). A group keeps its lessons in groups/{id}.lessons, not in `schedule`, so the
// card read none of them: a child who only goes to the Sunday group had an empty timetable. A lesson the child is
// not on (studentLessonMap) stays out; a teacher sees only the group lessons they teach (teacherUid).
export function studentGroupEvents(groups = [], studentId = '', { teacherUid = '' } = {}) {
  if (!studentId) return [];
  const subjectOf = new Map(groups.map((group) => [group.id, group.subject || '']));
  return groupCalendarEvents(groups.filter((group) => (group.students || []).includes(studentId)))
    .filter((event) => event.studentIds.includes(studentId) && (!teacherUid || event.teacherUid === teacherUid))
    .map((event) => ({ ...event, studentId, groupName: event.studentName, subject: subjectOf.get(event.groupId) || '' }));
}
