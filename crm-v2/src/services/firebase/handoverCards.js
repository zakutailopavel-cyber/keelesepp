import { Timestamp, collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';

// `handoverCards/{scheduleId}_{date}`: „Üleandmiskaart” (docs/HANDOVER_CARD.md, features/learner/handoverCard.js).
// The admin and the card's teachers read and write it; the substitute of that lesson reads a confirmed card until
// `expiresAt` while the schedule entry is still theirs and writes only `result` / `enough` (firestore.rules). The
// learner and the family never read it.
const toDate = (v) => (v && typeof v.toDate === 'function' ? v.toDate() : v);
const normalize = (id, data = {}) => ({ id, ...data, expiresAt: toDate(data.expiresAt) || null });

export const handoverCardsService = {
  async get(id) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, 'handoverCards', id));
    return snapshot.exists() ? normalize(snapshot.id, snapshot.data()) : null;
  },
  // the card's own staff: all cards of one learner
  async listForStudent(studentId) {
    if (!studentId) return [];
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(query(collection(db, 'handoverCards'), where('studentId', '==', studentId)));
    return snapshot.docs.map((d) => normalize(d.id, d.data()));
  },
  // the substitute opens a card only by its id (the lesson + date): a query would not prove the lesson check
  async save(id, card) {
    const { db } = requireFirebaseClient();
    const { id: _ignored, ...data } = card;
    await setDoc(doc(db, 'handoverCards', id), { ...data, expiresAt: Timestamp.fromDate(new Date(card.expiresAt)) });
  },
  // the substitute's tap (and the own staff's sync mark): only these fields change
  async update(id, patch) {
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'handoverCards', id), patch);
  },
  async remove(id) {
    const { db } = requireFirebaseClient();
    await deleteDoc(doc(db, 'handoverCards', id));
  },
};
