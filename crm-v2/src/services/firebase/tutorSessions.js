import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';

// „KeeleSepp · Räägi” pilot (docs/RAAGI_APP.md, firestore.rules):
// - `raagiPilot/{studentId}` { on: true, addedAt, addedBy } — the card is in the AI tutor pilot. Admins write; the
//   card's staff and the learner's own account (never a parent) read. No document = the app stays closed for him.
// - `tutorSessions/{studentId}_{startMs}` — one finished session (engine/session.js sessionRecord). The learner's
//   own account creates it (pilot cards only), nobody changes it; the card's staff and the learner read; admins delete.
export const tutorPilotService = {
  async isOn(studentId) {
    if (!studentId) return false;
    const { db } = requireFirebaseClient();
    const snap = await getDoc(doc(db, 'raagiPilot', String(studentId))).catch(() => null);
    return Boolean(snap?.exists() && snap.data()?.on === true);
  },
  async set(studentId, on, user) {
    const { db } = requireFirebaseClient();
    const ref = doc(db, 'raagiPilot', String(studentId));
    if (on) await setDoc(ref, { on: true, addedAt: new Date().toISOString(), addedBy: user.uid });
    else await deleteDoc(ref);
    return Boolean(on);
  },
};

export const tutorSessionsService = {
  // `id` from engine/session.js sessionId(); an existing session is never overwritten (rules: create only)
  async create(id, record) {
    const { db } = requireFirebaseClient();
    await setDoc(doc(db, 'tutorSessions', id), record);
    return { id, ...record };
  },
  async listForStudent(studentId) {
    if (!studentId) return [];
    const { db } = requireFirebaseClient();
    const snap = await getDocs(query(collection(db, 'tutorSessions'), where('studentId', '==', String(studentId))));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      .sort((a, b) => String(b.startedAt || '').localeCompare(String(a.startedAt || '')));
  },
};
