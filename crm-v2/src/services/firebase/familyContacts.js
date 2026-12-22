import { addDoc, collection, doc, getDoc, getDocs, setDoc } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { birthDateFromIsikukood, isikukoodError } from '../../utils/isikukood.js';
import { contactEntry } from '../../features/family-contacts/familyContactsModel.js';

// „Puuduvad andmed” (owner 2026-12-22). Two admin-only collections (firestore.rules: read/write isAdmin() — the
// administrators and the owner; not teachers, the accountant, parents or students):
//   studentPrivate/{studentId}  EHIS data: isikukood, birthDate, noIsikukood, updatedAt, updatedByUid
//                               (never on the students doc, which teachers read)
//   familyContacts/{autoId}     the contact log: studentId, kind 'sent'|'answered', template, language, at, byUid, byName
//                               (append-only: the rules allow no update or delete)
const isAdmin = (user) => Boolean(user?.roles?.includes('admin'));
const clean = (value) => String(value ?? '').trim();

export function ehisRecord(values = {}, user, at = new Date().toISOString()) {
  const isikukood = clean(values.isikukood);
  const error = isikukoodError(isikukood);
  if (error) throw new Error(error);
  const typedBirth = clean(values.birthDate);
  if (typedBirth && !/^\d{4}-\d{2}-\d{2}$/.test(typedBirth)) throw new Error('Sünniaeg kujul AAAA-KK-PP.');
  // the code decides the birth date; a learner without an Estonian code has only the typed date
  const birthDate = isikukood ? birthDateFromIsikukood(isikukood) : typedBirth;
  return { isikukood, birthDate, noIsikukood: !isikukood && Boolean(values.noIsikukood), updatedAt: at, updatedByUid: clean(user?.uid) };
}

export const familyContactsService = {
  async ehisAll() {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(collection(db, 'studentPrivate'));
    return Object.fromEntries(snapshot.docs.map((item) => [item.id, item.data()]));
  },
  async ehisOf(studentId) {
    const { db } = requireFirebaseClient();
    const snapshot = await getDoc(doc(db, 'studentPrivate', studentId));
    return snapshot.exists() ? snapshot.data() : null;
  },
  async saveEhis(studentId, values, user) {
    if (!isAdmin(user)) throw new Error('EHIS andmeid muudab administraator.');
    const { db } = requireFirebaseClient();
    const record = ehisRecord(values, user);
    await setDoc(doc(db, 'studentPrivate', studentId), record);
    return record;
  },
  async log() {
    const { db } = requireFirebaseClient();
    const snapshot = await getDocs(collection(db, 'familyContacts'));
    return snapshot.docs.map((item) => ({ id: item.id, ...item.data() }));
  },
  async mark(input, user) {
    if (!isAdmin(user)) throw new Error('Märgib administraator.');
    const { db } = requireFirebaseClient();
    const entry = contactEntry({ ...input, user });
    const reference = await addDoc(collection(db, 'familyContacts'), entry);
    return { id: reference.id, ...entry };
  },
};
