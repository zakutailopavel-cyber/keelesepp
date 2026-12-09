import { doc, getDoc, setDoc } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';

// `parentSpeech/{studentId}`: the speech part of the last „Kokkuvõte vanemale” the administrator sent (owner 2026-12-09,
// mockup docs/review/vanema-kokkuvote-2026-12/) — plain numbers only (the level month by month and three lines), the
// „Mis muutus” sentences as sent, the month and the language. The family's cabinet reads it; it changes only when the
// admin sends the next summary (never on its own). Never lessons left, prices or recordings.
// Rules: only the card's parent and admins read; only an admin writes (firestore.rules `parentSpeech`).
export function parentSpeechRecord({ studentId, month, language, speech, changes = [], user, now = new Date().toISOString() }) {
  return {
    studentId: String(studentId || ''), month: String(month || ''), language: language === 'et' ? 'et' : 'ru',
    speech, changes: (Array.isArray(changes) ? changes : []).filter((c) => String(c?.text || '').trim()).slice(0, 3)
      .map((c) => ({ key: String(c.key || ''), dir: ['up', 'same', 'down'].includes(c.dir) ? c.dir : 'same', text: String(c.text).trim().slice(0, 240) })),
    sentAt: now, byUid: user?.uid || '', byName: String(user?.displayName || user?.email || '').slice(0, 160),
  };
}

export const parentSpeechService = {
  // the admin sent the summary: the family's cabinet now shows this one (the next summary replaces it)
  async publish(input) {
    const record = parentSpeechRecord(input);
    if (!record.studentId || !/^\d{4}-\d{2}$/.test(record.month) || !record.speech) throw new Error('Õpilane, kuu või kõne osa puudub.');
    const { db } = requireFirebaseClient();
    await setDoc(doc(db, 'parentSpeech', record.studentId), record);
    return record;
  },
  // the newest of the child's card ids (a child may have several cards: one per subject)
  async latestForStudents(studentIds = []) {
    const ids = [...new Set((studentIds || []).filter(Boolean))].slice(0, 10);
    if (!ids.length) return null;
    const { db } = requireFirebaseClient();
    const docs = await Promise.all(ids.map((id) => getDoc(doc(db, 'parentSpeech', id)).then((d) => (d.exists() ? { id: d.id, ...d.data() } : null)).catch(() => null)));
    return docs.filter(Boolean).sort((a, b) => String(b.sentAt || '').localeCompare(String(a.sentAt || '')))[0] || null;
  },
};
