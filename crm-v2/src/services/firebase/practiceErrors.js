import { collection, deleteDoc, doc, getDoc, getDocs, query, setDoc, where } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytesResumable } from 'firebase/storage';
import './storageClient.js';
import { requireFirebaseClient } from './client.js';
import { LOOP_FIELDS } from '../../features/practice/engine/errorLoop.js';

// „Vea ring” (features/practice/engine/errorLoop.js, docs/PRACTICE_ENGINE.md): `practiceErrors/{id}` — one error the
// teacher confirmed in a lesson. The teacher of the card or an admin creates and deletes; the learner's own account reads
// it for Harjuta (never a parent); nothing is updated (firestore.rules). The learner's „Ütle valjusti” takes go to
// Storage `homework/{studentId}/vearing_<key>_<ms>.<ext>` (the student's homework folder: he and his staff only).
const clean = (id, data = {}) => ({ id, ...Object.fromEntries(LOOP_FIELDS.filter((k) => k in data).map((k) => [k, data[k]])) });

export const practiceErrorsService = {
  // `record` from loopRecord(); `id` from newLoopId() / analysisLoopId(). An existing id is not overwritten (the rules
  // allow no update): → { ...record, id, existed: true } then.
  async create(id, record) {
    const { db } = requireFirebaseClient();
    const target = doc(db, 'practiceErrors', id);
    const found = await getDoc(target).catch(() => null);
    if (found?.exists()) return { ...clean(id, found.data()), existed: true };
    await setDoc(target, record);
    return clean(id, record);
  },
  async remove(id) {
    const { db } = requireFirebaseClient();
    await deleteDoc(doc(db, 'practiceErrors', id));
  },
  // staff (Profiil, Tunni analüüs) and the learner himself: by card id (the rules check the card)
  async listForStudents(studentIds = []) {
    const ids = [...new Set(studentIds.filter(Boolean))].slice(0, 5);
    if (!ids.length) return [];
    const { db } = requireFirebaseClient();
    const lists = await Promise.all(ids.map((studentId) => getDocs(query(collection(db, 'practiceErrors'), where('studentId', '==', studentId)))));
    return lists.flatMap((snapshot) => snapshot.docs.map((d) => clean(d.id, d.data())))
      .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
  },
  listForStudent(studentId) { return practiceErrorsService.listForStudents([studentId]); },
  // the learner's „Ütle valjusti” take → its Storage path (stored in users/{uid}.practice.own[key].voice)
  async uploadVoice({ studentId, key, blob }) {
    if (!studentId || !/^[a-z0-9]{1,40}$/.test(String(key || ''))) throw new Error('Salvestust ei saa siduda.');
    const type = String(blob?.type || '').split(';')[0] || 'audio/webm';
    if (!type.startsWith('audio/')) throw new Error('Salvestus ei ole helifail.');
    if (blob.size > 5 * 1024 * 1024) throw new Error('Salvestus on liiga pikk.');
    const { storage } = requireFirebaseClient();
    const extension = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
    const path = `homework/${studentId}/vearing_${key}_${Date.now()}.${extension}`;
    await new Promise((resolve, reject) => {
      const task = uploadBytesResumable(ref(storage, path), blob, { contentType: type });
      task.on('state_changed', null, reject, resolve);
    });
    return path;
  },
  // staff: listen to a take from „Profiil”
  async voiceUrl(path) {
    const { storage } = requireFirebaseClient();
    return getDownloadURL(ref(storage, path));
  },
};
