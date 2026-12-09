import { doc, getDoc } from 'firebase/firestore';
import { requireFirebaseClient } from './client.js';

// `parentSpeech/{studentId}`: the speech part of the last „Kokkuvõte vanemale” the administrator sent (owner 2026-12-09,
// mockup docs/review/vanema-kokkuvote-2026-12/) — plain numbers only (the level month by month and three lines), the
// „Mis muutus” sentences as sent, the month and the language. The family's cabinet reads it; it changes only when the
// admin sends the next summary (never on its own). Never lessons left, prices or recordings.
// Firestore rules for it come in a separate PR (agent/vanema-kokkuvote-rules); until they are deployed the read is
// refused and the cabinet says the estimate comes with the monthly summary.
export const parentSpeechService = {
  // the newest of the child's card ids (a child may have several cards: one per subject)
  async latestForStudents(studentIds = []) {
    const ids = [...new Set((studentIds || []).filter(Boolean))].slice(0, 10);
    if (!ids.length) return null;
    const { db } = requireFirebaseClient();
    const docs = await Promise.all(ids.map((id) => getDoc(doc(db, 'parentSpeech', id)).then((d) => (d.exists() ? { id: d.id, ...d.data() } : null)).catch(() => null)));
    return docs.filter(Boolean).sort((a, b) => String(b.sentAt || '').localeCompare(String(a.sentAt || '')))[0] || null;
  },
};
