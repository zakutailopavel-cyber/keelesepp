import { doc, getDoc } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';

// `learnerVocabWheel/{studentId}` (docs/VOCAB_WHEEL.md): the learner's vocabulary wheel, written once a night by the
// lesson transcriber on the Mac (tools/lesson-transcriber/vocab-wheel.js). Read only, staff only (admin + the card's
// teachers, firestore.rules); the learner and the family never read it. Missing or no access → null.
export const learnerVocabWheelService = {
  async get(studentId) {
    if (!studentId) return null;
    try {
      const { db } = requireFirebaseClient();
      const snap = await getDoc(doc(db, 'learnerVocabWheel', studentId));
      return snap.exists() ? snap.data() : null;
    } catch {
      return null;
    }
  },
};
