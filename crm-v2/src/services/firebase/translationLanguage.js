import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';
import { normalizeTranslationLanguage, TRANSLATION_LANGUAGES } from '../../features/curriculum/translationLanguage.js';

// The learner's word translation language on his student card (`students/{id}.translationLanguage`, docs/TRANSLATION_LANGUAGE.md).
// Staff (admin, the student's own teacher) and the student himself (rules: his own card, only this field and updatedAt)
// change it; a card without it is Russian. One read of a card per session for the sheets that need it.
const known = new Map();

export const translationLanguageService = {
  async set(studentId, language) {
    if (!studentId) throw new Error('Õpilane puudub.');
    if (!TRANSLATION_LANGUAGES.includes(language)) throw new Error('Tundmatu tõlkekeel.');
    const { db } = requireFirebaseClient();
    await updateDoc(doc(db, 'students', studentId), { translationLanguage: language, updatedAt: new Date().toISOString().slice(0, 10) });
    known.set(studentId, Promise.resolve(language));
    return language;
  },
  // the card's language, read once; a card that cannot be read gives Russian (the sheet as before)
  get(studentId) {
    if (!studentId) return Promise.resolve('ru');
    if (!known.has(studentId)) {
      known.set(studentId, (async () => {
        try {
          const { db } = requireFirebaseClient();
          const snap = await getDoc(doc(db, 'students', studentId));
          return normalizeTranslationLanguage(snap.exists() ? snap.data()?.translationLanguage : '');
        } catch {
          known.delete(studentId);
          return 'ru';
        }
      })());
    }
    return known.get(studentId);
  },
  // each student's language: from the student object when it carries the field, else one read of the card
  async forStudents(students = []) {
    const out = new Map();
    await Promise.all(students.map(async (student) => {
      if (!student?.id) return;
      // a whole card (students.js normalizeStudent: always `enrollments`) without the field is Russian; a bare
      // { id, name } (the lesson room, the calendar) is read
      const whole = 'translationLanguage' in student || Array.isArray(student.enrollments);
      out.set(student.id, whole ? normalizeTranslationLanguage(student.translationLanguage) : await this.get(student.id));
    }));
    return out;
  },
};
