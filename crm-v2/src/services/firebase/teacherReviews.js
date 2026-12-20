import { doc, getDoc } from 'firebase/firestore';
import { getBytes, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import './storageClient.js';
import { requireFirebaseClient } from './client.js';
import { normalizeRecording } from './lessonRecordings.js';

// „Tunni tagasiside õpetajale” (owner 2026-12-20, docs/TEACHER_LESSON_REVIEW.md). Storage only — firestore.rules is at
// its compiled-size limit. The school Mac (tools/lesson-transcriber/teacherReview.js) writes:
//   lessonRecordings/{recordingId}/teacher-review.json   the review (custom metadata teacherUid)
//   teacherReviews/{teacherUid}/index.json               the teacher's own list
//   teacherReviews/index.json                            the owner's list of every teacher
// The teacher writes the answer lessonRecordings/{recordingId}/teacher-review-response.json (custom metadata
// teacherUid). storage.rules: the lesson's teacher and the owner only — not other admins, never learners or parents.
export const REVIEW_FILE = 'teacher-review.json';
export const RESPONSE_FILE = 'teacher-review-response.json';
export const reviewPath = (recordingId) => `lessonRecordings/${recordingId}/${REVIEW_FILE}`;
export const responsePath = (recordingId) => `lessonRecordings/${recordingId}/${RESPONSE_FILE}`;
export const teacherIndexPath = (uid) => `teacherReviews/${uid}/index.json`;
export const OWNER_INDEX_PATH = 'teacherReviews/index.json';
const MAX_TEXT = 1000;

const missing = (error) => error?.code === 'storage/object-not-found';
async function readJson(path) {
  const { storage } = requireFirebaseClient();
  try {
    return JSON.parse(new globalThis.TextDecoder().decode(await getBytes(ref(storage, path))));
  } catch (error) {
    if (missing(error)) return null;
    throw error;
  }
}

/** the answer the teacher saves: status 'read' | 'disagree' (+ the teacher's short text) */
export function responseEntry({ status, text = '', user, now = new Date() }) {
  const disagree = status === 'disagree';
  const clean = String(text || '').replace(/\s+/g, ' ').trim().slice(0, MAX_TEXT);
  if (disagree && !clean) throw new Error('Kirjuta lühidalt, miks sa ei ole nõus.');
  return { v: 1, status: disagree ? 'disagree' : 'read', ...(disagree ? { text: clean } : {}), at: now.toISOString(), byUid: user?.uid || '', byName: String(user?.displayName || '').slice(0, 120) };
}

export const teacherReviewsService = {
  myIndex: async (uid) => (uid ? (await readJson(teacherIndexPath(uid)))?.items || [] : []),
  ownerIndex: async () => (await readJson(OWNER_INDEX_PATH))?.items || [],
  review: (recordingId) => readJson(reviewPath(recordingId)),
  response: (recordingId) => readJson(responsePath(recordingId)),
  async saveResponse({ recordingId, status, text = '', user }) {
    if (!recordingId || !user?.uid) throw new Error('Tund puudub.');
    const entry = responseEntry({ status, text, user });
    const { storage } = requireFirebaseClient();
    const blob = new globalThis.Blob([JSON.stringify(entry)], { type: 'application/json' });
    await uploadBytes(ref(storage, responsePath(recordingId)), blob, { contentType: 'application/json', customMetadata: { teacherUid: user.uid } });
    return entry;
  },
  // „Ava tunni tekst”: the recording parts themselves (Firestore: the lesson's teacher or an admin may read them)
  async recordingParts(ids = []) {
    const { db } = requireFirebaseClient();
    const found = await Promise.all(ids.filter(Boolean).slice(0, 12).map(async (id) => {
      const snapshot = await getDoc(doc(db, 'lessonRecordings', id));
      return snapshot.exists() ? normalizeRecording(snapshot.id, snapshot.data()) : null;
    }));
    return found.filter(Boolean);
  },
  async audioUrl(path) {
    const { storage } = requireFirebaseClient();
    return getDownloadURL(ref(storage, path));
  },
};
