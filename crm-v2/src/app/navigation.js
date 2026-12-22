import { Award, ContactRound, FlaskConical, Headphones, Bell, ClipboardCheck, Landmark, Dumbbell, BookOpen, BookOpenCheck, PawPrint, SpellCheck, CalendarDays, CircleDollarSign, GraduationCap, HandCoins, HeartHandshake, Inbox, Languages, Layers3, TrendingUp, LayoutDashboard, LibraryBig, ListTodo, Megaphone, MessageSquareText, PenLine, Settings, Sprout, Trash2, UserRoundCog, UserRoundPlus, Users, Video, Wallet } from 'lucide-react';
import { ACCESS } from './accessPolicy.js';

// Grouped so the menu stays short on a laptop screen: own pages first, then teaching, people, communication and money.
export const navigation = [
  { to: '/', label: 'Ülevaade', icon: LayoutDashboard, end: true, roles: ACCESS.DASHBOARD },
  { to: '/parent', label: 'Minu pere', icon: HeartHandshake, roles: ACCESS.PARENT },
  { to: '/student', label: 'Minu õpingud', icon: GraduationCap, roles: ACCESS.STUDENT, end: true },
  { to: '/student/sonavara', label: 'Sõnavara', icon: Languages, roles: ACCESS.STUDENT },
  { to: '/calendar', label: 'Kalender', icon: CalendarDays, roles: ACCESS.STAFF, group: 'Õppetöö' },
  { to: '/live-classroom', label: 'Live Classroom', icon: Video, roles: ACCESS.LIVE_CLASSROOM, group: 'Õppetöö' },
  { to: '/homework', label: 'Kodutööd', icon: BookOpen, roles: ACCESS.HOMEWORK, group: 'Õppetöö' },
  { to: '/library', label: 'Õppevara', icon: LibraryBig, roles: ACCESS.STAFF, group: 'Õppetöö' },
  { to: '/board', label: 'Tahvel', icon: PenLine, roles: ACCESS.BOARD, group: 'Õppetöö' },
  { to: '/tasks', label: 'Ülesanded', icon: ListTodo, roles: ACCESS.STAFF, group: 'Õppetöö' },
  // the pedagogy pilot (owner 2026-12-18): admin only; „Pimehindamine” also for a teacher who is a rater of a set
  { to: '/piloot', label: 'Piloot', icon: FlaskConical, roles: ACCESS.ADMIN, group: 'Õppetöö' },
  { to: '/pimehindamine', label: 'Pimehindamine', icon: Headphones, roles: ACCESS.STAFF, group: 'Õppetöö', onlyWith: 'rater' },
  { to: '/students', label: 'Õpilased', icon: Users, roles: ACCESS.STAFF, group: 'Inimesed' },
  { to: '/parents', label: 'Lapsevanemad', icon: HeartHandshake, roles: ACCESS.STAFF, group: 'Inimesed' },
  { to: '/groups', label: 'Grupid', icon: Layers3, roles: ACCESS.STAFF, group: 'Inimesed' },
  { to: '/teachers', label: 'Õpetajad', icon: UserRoundCog, roles: ACCESS.ADMIN, group: 'Inimesed' },
  // „Kursused ja EHIS” (owner 2026-11-27): continuing-education course runs, certificates and the yearly EHIS figures
  { to: '/taienduskoolitus', label: 'Kursused ja EHIS', icon: Award, roles: ACCESS.ADMIN, group: 'Inimesed' },
  // „Puuduvad andmed” (owner 2026-12-22): which families miss an e-mail, a phone, a parent account or the EHIS data
  { to: '/puuduvad-andmed', label: 'Puuduvad andmed', icon: ContactRound, roles: ACCESS.ADMIN, group: 'Inimesed' },
  { to: '/accounts', label: 'Uued kontod', icon: UserRoundPlus, roles: ACCESS.ADMIN, group: 'Inimesed' },
  // „Proovijad” (owner 2026-12-22): who tries the trial module on their own — admins only (docs/PROOVIMOODUL.md)
  { to: '/proovijad', label: 'Proovijad', icon: Sprout, roles: ACCESS.ADMIN, group: 'Inimesed' },
  { to: '/trash', label: 'Prügikast', icon: Trash2, roles: ACCESS.ADMIN, group: 'Inimesed' },
  { to: '/messages', label: 'Suhtlus', icon: MessageSquareText, roles: ACCESS.MESSAGES, group: 'Suhtlus ja raha', end: true },
  // owner 2026-12-13: admins reach „Teated” (announcements, news) straight from the menu, not via „Suhtlus”
  { to: '/messages/teated', label: 'Teated', icon: Bell, roles: ACCESS.ADMIN, group: 'Suhtlus ja raha' },
  { to: '/leads', label: 'Päringud', icon: Inbox, roles: ACCESS.LEADS, group: 'Suhtlus ja raha' },
  { to: '/kampaaniad', label: 'Kampaaniad', icon: Megaphone, roles: ACCESS.ADMIN, group: 'Suhtlus ja raha' },
  { to: '/finance', label: 'Finantsid', icon: CircleDollarSign, roles: ACCESS.FINANCE, group: 'Suhtlus ja raha' },
  { to: '/kassa', label: 'Kassa', icon: Wallet, roles: ACCESS.FINANCE, group: 'Suhtlus ja raha' },
  // „Kuu võrdlus” (owner 2026-11-26): is the month's money in? — admin only
  { to: '/kuu-vordlus', label: 'Kuu võrdlus', icon: ClipboardCheck, roles: ACCESS.ADMIN, group: 'Suhtlus ja raha' },
  // „Firma kuu” (owner 2026-12-04): „эта вкладка только для меня и никого больше” — shown to the owner's e-mail only
  { to: '/firma-kuu', label: 'Firma kuu', icon: Landmark, roles: ACCESS.ADMIN, group: 'Suhtlus ja raha', onlyWith: 'owner' },
  // „Minu kassa”: every teacher (AppShell `onlyWith`; since 2026-11-26 the teacher records cash there too); an admin has Kassa
  { to: '/kassa/minu', label: 'Minu kassa', icon: HandCoins, roles: ACCESS.STAFF, group: 'Suhtlus ja raha', onlyWith: 'myCash' },
];

// A student's own short menu (owner 2026-11-01: the cabinet was overloaded): what he does every day first; the board,
// his mistakes, his progress and the pet under a quieter group. The lesson invitation pops up on every page, so the
// lesson room needs no menu item. Parents and staff keep the menu above.
export const studentNavigation = [
  { to: '/student', label: 'Täna', icon: GraduationCap, roles: ACCESS.STUDENT, end: true, hint: 'mida täna teha' },
  // „Harjuta” (owner 2026-11-09): the day's practice in one flow — homework, words, sentences and grammar, the pet's reward
  { to: '/student/harjuta', label: 'Harjuta', icon: Dumbbell, roles: ACCESS.STUDENT, hint: 'tänane harjutus' },
  { to: '/homework', label: 'Ülesanded', icon: ListTodo, roles: ACCESS.STUDENT, hint: 'mida õpetaja andis' },
  { to: '/student/kursus', label: 'Kursus', icon: BookOpenCheck, roles: ACCESS.STUDENT, hint: 'kogu kursuse kaart' },
  { to: '/student/sonavara', label: 'Sõnad', icon: Languages, roles: ACCESS.STUDENT, hint: 'õpi sõnu kaartidega' },
  { to: '/messages', label: 'Suhtlus', icon: MessageSquareText, roles: ACCESS.STUDENT, hint: 'kirjuta õpetajale' },
  { to: '/board', label: 'Tahvel', icon: PenLine, roles: ACCESS.STUDENT, group: 'Veel', hint: 'tundide lehed, joonista ise' },
  { to: '/student/vead', label: 'Minu vead', icon: SpellCheck, roles: ACCESS.STUDENT, group: 'Veel', hint: 'harjuta oma lauseid' },
  { to: '/student/areng', label: 'Minu areng', icon: TrendingUp, roles: ACCESS.STUDENT, group: 'Veel', hint: 'vaata, kuidas läheb' },
  { to: '/student/lemmik', label: 'Lemmik', icon: PawPrint, roles: ACCESS.STUDENT, group: 'Veel', hint: 'sinu õppesõber' },
];

// A parent's menu (owner 2026-11-01): the same pages, the word a parent understands. „Ülesanded” is „Kodutööd” for staff only.
export const parentNavigation = [
  { to: '/parent', label: 'Minu pere', icon: HeartHandshake, roles: ACCESS.PARENT, hint: 'kuidas lapsel läheb' },
  { to: '/homework', label: 'Ülesanded', icon: ListTodo, roles: ACCESS.PARENT, hint: 'mida õpetaja andis' },
  { to: '/messages', label: 'Suhtlus', icon: MessageSquareText, roles: ACCESS.PARENT, hint: 'kirjuta õpetajale' },
  { to: '/board', label: 'Tahvel', icon: PenLine, roles: ACCESS.PARENT, hint: 'lapse tahvlilehed' },
];

const OTHER_ROLES = ['admin', 'teacher', 'finance'];
// a pure student account (not also staff or a parent) gets the short menu; a pure parent his own
export const navigationFor = (roles = []) => {
  if (roles.some((role) => OTHER_ROLES.includes(role))) return navigation;
  if (roles.includes('student')) return roles.includes('parent') ? navigation : studentNavigation;
  return roles.includes('parent') ? parentNavigation : navigation;
};

export const settingsNavigation = { to: '/settings', label: 'Seaded', icon: Settings, roles: ACCESS.ALL_AUTHENTICATED };
