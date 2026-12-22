import { ROLES } from '../utils/roles.js';

export const ACCESS = Object.freeze({
  ALL_AUTHENTICATED: Object.freeze(Object.values(ROLES)),
  STAFF: Object.freeze([ROLES.ADMIN, ROLES.TEACHER]),
  ADMIN: Object.freeze([ROLES.ADMIN]),
  FINANCE: Object.freeze([ROLES.ADMIN, ROLES.FINANCE]),
  PARENT: Object.freeze([ROLES.PARENT]),
  STUDENT: Object.freeze([ROLES.STUDENT]),
  LIVE_CLASSROOM: Object.freeze([ROLES.ADMIN, ROLES.TEACHER, ROLES.STUDENT]),
  // the room itself also opens for a parent who joins a child's lesson (a child without a login, owner 2026-12-22);
  // the menu item stays LIVE_CLASSROOM — a parent comes in only from „Liitu tunniga”
  LIVE_ROOM: Object.freeze([ROLES.ADMIN, ROLES.TEACHER, ROLES.STUDENT, ROLES.PARENT]),
  DASHBOARD: Object.freeze([ROLES.ADMIN, ROLES.TEACHER, ROLES.FINANCE]),
  HOMEWORK: Object.freeze([ROLES.ADMIN, ROLES.TEACHER, ROLES.STUDENT, ROLES.PARENT]),
  MESSAGES: Object.freeze([ROLES.ADMIN, ROLES.TEACHER, ROLES.STUDENT, ROLES.PARENT]),
  BOARD: Object.freeze([ROLES.STUDENT, ROLES.PARENT]),
  LEADS: Object.freeze([ROLES.ADMIN, ROLES.TEACHER]),
});

export const ROUTE_ACCESS = Object.freeze({
  '/': ACCESS.DASHBOARD,
  '/guide': ACCESS.STAFF,
  '/uuendused': ACCESS.STAFF,
  '/students': ACCESS.STAFF,
  '/tasks': ACCESS.STAFF,
  '/students/:studentId': ACCESS.STAFF,
  '/students/:studentId/worksheets/:lessonId': ACCESS.STAFF,
  '/calendar': ACCESS.STAFF,
  '/calendar/markimata': ACCESS.STAFF,
  '/groups': ACCESS.STAFF,
  '/library': ACCESS.STAFF,
  '/library/raamatukogu': ACCESS.STAFF,
  '/library/courses/:courseId': ACCESS.STAFF,
  '/library/worksheet-generator': ACCESS.STAFF,
  '/library/harjutused': ACCESS.STAFF,
  '/library/worksheet-generator/avasta-module-1': ACCESS.ADMIN,
  '/library/worksheet-generator/module-1-three-phase': ACCESS.ADMIN,
  '/library/worksheet-generator/course': ACCESS.ADMIN,
  '/library/worksheet-generator/health': ACCESS.ADMIN,
  '/library/worksheets/convert': ACCESS.STAFF,
  '/library/worksheets/book': ACCESS.STAFF,
  '/library/worksheets/live/:assignmentId': ACCESS.STAFF,
  '/library/lessons/:lessonId/worksheets': ACCESS.STAFF,
  '/library/lessons/:lessonId/worksheets/:worksheetId': ACCESS.STAFF,
  '/library/worksheets/:lessonId': ACCESS.STAFF,
  '/library/lingid/:linkId': ACCESS.STAFF,
  '/parents': ACCESS.STAFF,
  // owner 2026-11-11: Kassa only for the admin and the accountant (finance role, read only)
  '/kassa': ACCESS.FINANCE,
  // „Minu kassa” (owner 2026-11-11): every teacher's own cash (server and rules return only their own)
  '/kassa/minu': ACCESS.STAFF,
  // „Tunni tagasiside õpetajale” (owner 2026-12-20): storage.rules let only the lesson's teacher and the owner read
  '/tagasiside': ACCESS.STAFF,
  '/tagasiside/:recordingId': ACCESS.STAFF,
  // „Kõnevigade märgistus” (2026-12-21): admins label the school's newest lessons, a teacher the own ones
  '/margistus': ACCESS.STAFF,
  // „Kõnetuvastuse kuldkogum” (2026-12-22): the recogniser's eval clips; storage.rules asrReview/ = admins only
  '/margistus/asr': ACCESS.ADMIN,
  '/live-classroom': ACCESS.LIVE_ROOM,
  '/live-classroom/vaatle/:invitationId': ACCESS.ADMIN,
  '/teachers': ACCESS.ADMIN,
  '/accounts': ACCESS.ADMIN,
  '/teachers/koormus': ACCESS.ADMIN,
  '/teachers/:teacherId': ACCESS.ADMIN,
  '/trash': ACCESS.ADMIN,
  // „Proovijad” (owner 2026-12-22, docs/PROOVIMOODUL.md): trial learners — admins only
  '/proovijad': ACCESS.ADMIN,
  '/vead': ACCESS.ADMIN,
  '/settings': ACCESS.ALL_AUTHENTICATED,
  // „Uudised” (owner 2026-12-13): a learner's own news (matched on the server); staff see article previews
  '/uudised': ACCESS.ALL_AUTHENTICATED,
  '/uudised/:id': ACCESS.ALL_AUTHENTICATED,
  '/homework': ACCESS.HOMEWORK,
  '/messages': ACCESS.MESSAGES,
  '/messages/teated': ACCESS.ADMIN,
  '/kampaaniad': ACCESS.ADMIN,
  '/taienduskoolitus': ACCESS.ADMIN,
  // „Puuduvad andmed” (owner 2026-12-22): admin only — personal codes, the family contact log; teachers are not involved
  '/puuduvad-andmed': ACCESS.ADMIN,
  '/board': ACCESS.BOARD,
  '/board/:studentId': ACCESS.STAFF,
  '/leads': ACCESS.LEADS,
  '/parent': ACCESS.PARENT,
  '/student': ACCESS.STUDENT,
  '/student/areng': ACCESS.STUDENT,
  '/student/sonavara': ACCESS.STUDENT,
  '/student/lemmik': ACCESS.STUDENT,
  '/student/kursus': ACCESS.STUDENT,
  '/student/vead': ACCESS.STUDENT,
  '/student/harjuta': ACCESS.STUDENT,
  '/student/monoloog': ACCESS.STUDENT,
  '/finance': ACCESS.FINANCE,
  '/finance/seaded': ACCESS.FINANCE,
  '/finance/vana': ACCESS.FINANCE,
  '/finance/payroll': ACCESS.ADMIN,
  '/finance/expenses': ACCESS.ADMIN,
  '/finance/raamatupidamine': ACCESS.ADMIN,
  '/finance/ostuarved': ACCESS.ADMIN,
  '/finance/inf3': ACCESS.ADMIN,
  // „Kuu võrdlus” (owner 2026-11-26): the month's money against invoices, lessons and cash — admin only
  '/kuu-vordlus': ACCESS.ADMIN,
  // „Firma kuu” (owner 2026-12-04): the owner alone — the route needs admin, the page itself checks the owner's e-mail
  '/firma-kuu': ACCESS.ADMIN,
  // the pedagogy pilot (owner OK 2026-12-18): the admin runs it; a rater's page is for staff (the rules check the set)
  '/piloot': ACCESS.ADMIN,
  '/pimehindamine': ACCESS.STAFF,
  '/ai/connect': ACCESS.ADMIN,
});

export function rolesForRoute(path) {
  return ROUTE_ACCESS[path] || Object.freeze([]);
}
