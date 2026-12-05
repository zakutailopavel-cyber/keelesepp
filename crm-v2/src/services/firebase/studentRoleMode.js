// „Vaheta roll” (owner 2026-11-30): a staff member with his own student card studies as that student in the same
// account. The server cannot tell from the ID token which role the person chose, so the calls that differ by role
// (interactiveLessonApi) ask for the student side with `asStudent: true`; the server then grants only a student's rights
// on the cards linked to this account (never more than the signed role).
let active = false;

export function setStudentRoleRequests(on) {
  active = Boolean(on);
}

export function studentRoleRequests() {
  return active;
}
