import { addDoc, collection, deleteDoc, doc, getDocs, query, updateDoc, where, writeBatch } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';

// `essayResults/{id}` — „Kirjandi areng” (docs/KIRJANDI_ARENG.md): one essay result of a mother-tongue learner
// (9. / 12. klass) per held lesson: words, spelling errors, Harno criteria, total, the teacher's one-line note.
// Rules: admin + the card's teachers read and write; the learner and the family read ONLY results the admin released
// (`released: true`, owner rule 2026-12-10 „families see only what we open”); only an admin releases or hides.
const normalize = (d) => ({ id: d.id, ...d.data() });

export const essayResultsService = {
  async listForStudent(studentId) {
    if (!studentId) return [];
    const { db } = requireFirebaseClient();
    const snap = await getDocs(query(collection(db, 'essayResults'), where('studentId', '==', studentId)));
    return snap.docs.map(normalize);
  },
  // the family's cabinet: only the released results of the child's cards (a child may have one card per subject)
  async listReleased(studentIds = []) {
    const ids = [...new Set((studentIds || []).filter(Boolean))].slice(0, 10);
    if (!ids.length) return [];
    const { db } = requireFirebaseClient();
    const lists = await Promise.all(ids.map((id) => getDocs(query(collection(db, 'essayResults'), where('studentId', '==', id), where('released', '==', true)))
      .then((snap) => snap.docs.map(normalize)).catch(() => [])));
    return lists.flat();
  },
  async add(record) {
    const { db } = requireFirebaseClient();
    const ref = await addDoc(collection(db, 'essayResults'), record);
    return ref.id;
  },
  async update(id, patch) {
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'essayResults', id), patch);
  },
  async remove(id) {
    const { db } = requireFirebaseClient();
    await deleteDoc(doc(db, 'essayResults', id));
  },
  // admin: open the given results to the family; the goals snapshot (texts + traffic light) goes on the newest one,
  // because the family never reads the teacher's learnerObservations
  async release(ids = [], { goals = [], newestId = '', now = new Date().toISOString() } = {}) {
    const { db } = requireFirebaseClient();
    const batch = writeBatch(db);
    ids.forEach((id) => batch.update(doc(db, 'essayResults', id), { released: true, releasedAt: now, updatedAt: now, ...(id === newestId ? { goals } : {}) }));
    await batch.commit();
  },
  async hide(id, { now = new Date().toISOString() } = {}) {
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'essayResults', id), { released: false, updatedAt: now });
  },
};
