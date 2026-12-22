// Who is learning and what Liis knows about him (docs/RAAGI_APP.md „Profiil”): the learner's own card (level), whether
// the card is in the pilot (raagiPilot), the last error his teacher confirmed in a lesson that he can already see in
// Harjuta (practiceErrors, `visibleFrom` passed — nothing staff-only), and his own sessions of today. Admins without a
// pilot card get a demo: everything works, nothing is saved.
import { studentsService } from '../../../services/firebase/students.js';
import { practiceErrorsService } from '../../../services/firebase/practiceErrors.js';
import { tutorPilotService, tutorSessionsService } from '../../../services/firebase/tutorSessions.js';
import { tutorTurnsService } from '../../../services/firebase/tutorTurns.js';

export const todayKey = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const dayKeyOf = (iso) => (iso ? todayKey(Date.parse(iso)) : '');

// the last confirmed lesson error the learner may see (Harjuta shows it from `visibleFrom`)
export function lastLessonNote(errors = [], now = Date.now()) {
  const seen = errors.filter((e) => e.said && e.corrected && (!e.visibleFrom || Date.parse(e.visibleFrom) <= now));
  const e = seen.sort((a, b) => String(b.date || b.createdAt || '').localeCompare(String(a.date || a.createdAt || '')))[0];
  if (!e) return null;
  const yesterday = todayKey(now - 86400000);
  const label = e.date === todayKey(now) ? 'Tänane tund' : e.date === yesterday ? 'Eilne tund' : 'Viimane tund';
  return { label, said: e.said, corrected: e.corrected, span: e.span || null };
}

// the day's sessions on this device (also the admin's demo, which is not saved)
const storeKey = (uid, day) => `raagi.day.${uid}.${day}`;
export function localDay(uid, day = todayKey(), storage = globalThis.localStorage) {
  try { return JSON.parse(storage?.getItem(storeKey(uid, day)) || '[]'); } catch { return []; }
}
export function rememberLocal(uid, record, storage = globalThis.localStorage) {
  const day = dayKeyOf(record.startedAt) || todayKey();
  const list = localDay(uid, day, storage).filter((r) => r.startedAt !== record.startedAt);
  try { storage?.setItem(storeKey(uid, day), JSON.stringify([...list, record].slice(-20))); } catch { /* private mode */ }
}

export async function loadProfile(user, api = { students: studentsService, pilot: tutorPilotService, sessions: tutorSessionsService, errors: practiceErrorsService, turns: tutorTurnsService }) {
  const roles = user?.roles || [];
  const isAdmin = roles.includes('admin');
  const cards = roles.includes('parent') ? [] : await api.students.listSelf(user.uid).catch(() => []);
  let card = null;
  for (const c of cards) { if (await api.pilot.isOn(c.id).catch(() => false)) { card = c; break; } }
  if (!card && !isAdmin) return { allowed: false };
  const [errors, sessions, mac] = card
    ? await Promise.all([api.errors.listForStudent(card.id).catch(() => []), api.sessions.listForStudent(card.id).catch(() => []), api.turns.macAlive().catch(() => false)])
    : [[], [], false];
  const today = todayKey();
  const saved = sessions.filter((s) => dayKeyOf(s.startedAt) === today);
  const local = localDay(user.uid, today).filter((l) => !saved.some((s) => s.startedAt === l.startedAt));
  const note = lastLessonNote(errors) || (() => {
    const e = sessions.flatMap((s) => s.errors || []).find((x) => !x.fixed);
    return e ? { label: 'Eelmine kord', said: e.said, corrected: e.corrected, span: e.span } : null;
  })();
  return {
    allowed: true, demo: !card, isAdmin, uid: user.uid, name: card?.name || user.displayName || '',
    studentId: card?.id || '', level: String(card?.level || 'A2').toUpperCase().slice(0, 2), note,
    today: [...saved, ...local], mac,
  };
}
