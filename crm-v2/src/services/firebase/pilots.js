import { addDoc, collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, updateDoc, where } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';

// The pilot (docs/PEDAGOGY_PILOT.md „Piloot”) and its blind rating („Pimehindamine”). Staff only:
// `pilots/{id}` and `ratingKeys/{setId}` — admin; `ratingSets/{setId}` (+ `clips/{code}`) — admin writes, the two
// raters read; `ratingSets/{setId}/ratings/{uid}` — each rater writes their own while the set is open; the other
// rater's only after the admin reveals. Learners and families never read any of it (firestore.rules).
const all = (snapshot) => snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));

export const pilotsService = {
  async list() {
    const { db } = requireFirebaseClient();
    return all(await getDocs(collection(db, 'pilots')));
  },
  async create(pilot) {
    const { db } = requireFirebaseClient();
    return (await addDoc(collection(db, 'pilots'), pilot)).id;
  },
  async update(id, patch) {
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'pilots', id), patch);
  },
};

export const ratingSetsService = {
  // the admin: every set; a rater: the sets they are in
  async list({ raterUid = '' } = {}) {
    const { db } = requireFirebaseClient();
    const reference = collection(db, 'ratingSets');
    return all(await getDocs(raterUid ? query(reference, where('raterUids', 'array-contains', raterUid)) : reference));
  },
  async create({ set, key, clips = {} }) {
    const { db } = requireFirebaseClient();
    const reference = await addDoc(collection(db, 'ratingSets'), set);
    await setDoc(doc(db, 'ratingKeys', reference.id), key);
    await Promise.all(Object.entries(clips).map(([code, audio]) => setDoc(doc(db, 'ratingSets', reference.id, 'clips', code), { audio })));
    return reference.id;
  },
  async key(setId) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, 'ratingKeys', setId));
    return snapshot.exists() ? snapshot.data() : null;
  },
  async clip(setId, code) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, 'ratingSets', setId, 'clips', code));
    return snapshot.exists() ? snapshot.data().audio || '' : '';
  },
  async ratings(setId) {
    const { db } = requireFirebaseClient();
    return all(await getDocs(collection(db, 'ratingSets', setId, 'ratings')));
  },
  async myRating(setId, uid) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, 'ratingSets', setId, 'ratings', uid));
    return snapshot.exists() ? snapshot.data() : null;
  },
  async saveRating(setId, uid, { marks, doneAt = '' }) {
    const { db } = requireFirebaseClient();
    await setDoc(doc(db, 'ratingSets', setId, 'ratings', uid), { marks, doneAt, updatedAt: new Date().toISOString() });
  },
  // the clips' codes of a set (admin), for the deletion count
  async clipCodes(setId) {
    const { db } = requireFirebaseClient();
    return (await getDocs(collection(db, 'ratingSets', setId, 'clips'))).docs.map((d) => d.id);
  },
  // after the pilot (owner 2026-12-18): the learners' voices go; ratings and the summary stay
  async removeClips(setId, codes) {
    const { db } = requireFirebaseClient();
    await Promise.all(codes.map((code) => deleteDoc(doc(db, 'ratingSets', setId, 'clips', code))));
  },
  // is this staff member a rater of any set (the menu item „Pimehindamine”)
  async isRater(uid) {
    if (!uid) return false;
    const { db } = requireFirebaseClient();
    return !(await getDocs(query(collection(db, 'ratingSets'), where('raterUids', 'array-contains', uid)))).empty;
  },
  async reveal(setId) {
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'ratingSets', setId), { status: 'revealed' });
  },
};
