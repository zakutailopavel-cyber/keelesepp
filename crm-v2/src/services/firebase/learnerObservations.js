import { addDoc, collection, deleteDoc, doc, onSnapshot, query, updateDoc, where } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';

// `learnerObservations/{id}`: the teacher's observations and goals for one learner (pedagogy pilot P2–P5,
// features/learner/observationModel.js). Staff only: admin + the card's teachers (firestore.rules); the learner and
// the family never read it.
const normalize = (id, data = {}) => ({ id, ...data, checks: Array.isArray(data.checks) ? data.checks : [] });

export const learnerObservationsService = {
  subscribeForStudent(studentId, onData, onError) {
    if (!studentId) { onData([]); return () => {}; }
    const { db } = requireFirebaseClient();
    return onSnapshot(query(collection(db, 'learnerObservations'), where('studentId', '==', studentId)),
      (snapshot) => onData(snapshot.docs.map((d) => normalize(d.id, d.data()))), (error) => onError?.(error));
  },
  async add(record) {
    const { db } = requireFirebaseClient();
    const ref = await addDoc(collection(db, 'learnerObservations'), record);
    return ref.id;
  },
  async update(id, patch) {
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'learnerObservations', id), patch);
  },
  async remove(id) {
    const { db } = requireFirebaseClient();
    await deleteDoc(doc(db, 'learnerObservations', id));
  },
};
